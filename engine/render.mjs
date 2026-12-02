import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer';
import { createStaticServer } from './serve.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const args = {
    project: '_template',
    fps: null,
    width: null,
    height: null,
    start: 0,
    end: null,
    previewT: null,
    out: null,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--project' || a === '-p') args.project = argv[++i];
    else if (a === '--fps') args.fps = Number(argv[++i]);
    else if (a === '--width' || a === '-w') args.width = Number(argv[++i]);
    else if (a === '--height' || a === '-h') args.height = Number(argv[++i]);
    else if (a === '--start') args.start = Number(argv[++i]);
    else if (a === '--end') args.end = Number(argv[++i]);
    else if (a === '--preview-t') args.previewT = Number(argv[++i]);
    else if (a === '--out') args.out = argv[++i];
  }
  return args;
}

export async function renderSingleFrame({
  project,
  t = 0,
  width = 1280,
  height = 720,
  outPath = null,
}) {
  const projectDir = path.join(ROOT, 'projects', project);
  if (!fs.existsSync(projectDir)) {
    throw new Error(`Project not found: ${project}`);
  }

  const previewDir = path.join(projectDir, '.previews');
  fs.mkdirSync(previewDir, { recursive: true });
  const targetPath = outPath || path.join(previewDir, `t_${Number(t).toFixed(2)}.png`);

  const server = createStaticServer(ROOT);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  let browser;
  try {
    browser = await puppeteer.launch({
      headless: 'shell',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader',
      ],
    });
    const page = await browser.newPage();
    await page.setViewport({ width, height, deviceScaleFactor: 1 });

    const pageErrors = [];
    page.on('pageerror', (e) => pageErrors.push(e.message));

    const url = `http://127.0.0.1:${port}/engine/studio.html?project=${encodeURIComponent(project)}&render=1&t=${t}&w=${width}&h=${height}`;
    await page.goto(url, { waitUntil: 'networkidle0', timeout: 30000 });
    await page.waitForFunction(() => window.__MV_READY__ === true || Boolean(window.__MV_ERROR__), {
      timeout: 20000,
    });

    const mvError = await page.evaluate(() => window.__MV_ERROR__ || null);
    if (mvError) throw new Error(mvError);

    await page.evaluate((tSec) => window.renderFrame(tSec), t);
    await page.screenshot({ path: targetPath, type: 'png' });

    if (pageErrors.length > 0) {
      throw new Error(`Page errors: ${pageErrors.join('; ')}`);
    }
    return targetPath;
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

async function renderFullVideo(opts) {
  const projectDir = path.join(ROOT, 'projects', opts.project);
  if (!fs.existsSync(projectDir)) {
    throw new Error(`Project not found: ${opts.project}`);
  }

  const configMod = await import(pathToFileURL(path.join(projectDir, 'config.js')).href);
  const cfg = {
    width: 1920,
    height: 1080,
    fps: 24,
    duration: 10,
    ...configMod.config,
  };
  const width = opts.width || cfg.width;
  const height = opts.height || cfg.height;
  const fps = opts.fps || cfg.fps;
  const start = opts.start ?? 0;
  const end = opts.end ?? cfg.duration;

  const framesDir = path.join(projectDir, 'frames');
  const outDir = path.join(projectDir, 'output');
  fs.rmSync(framesDir, { recursive: true, force: true });
  fs.mkdirSync(framesDir, { recursive: true });
  fs.mkdirSync(outDir, { recursive: true });

  const totalFrames = Math.max(1, Math.ceil((end - start) * fps));
  console.log(`Rendering project "${opts.project}" (${width}x${height} @ ${fps}fps, ${start}s -> ${end}s, ${totalFrames} frames)...`);

  const server = createStaticServer(ROOT);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  let browser;
  try {
    browser = await puppeteer.launch({
      headless: 'shell',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader',
      ],
    });
    const page = await browser.newPage();
    await page.setViewport({ width, height, deviceScaleFactor: 1 });

    const url = `http://127.0.0.1:${port}/engine/studio.html?project=${encodeURIComponent(opts.project)}&render=1&t=${start}&w=${width}&h=${height}`;
    await page.goto(url, { waitUntil: 'networkidle0', timeout: 30000 });
    await page.waitForFunction(() => window.__MV_READY__ === true || Boolean(window.__MV_ERROR__), {
      timeout: 20000,
    });

    const mvError = await page.evaluate(() => window.__MV_ERROR__ || null);
    if (mvError) throw new Error(mvError);

    for (let i = 0; i < totalFrames; i++) {
      const t = start + i / fps;
      await page.evaluate((tSec) => window.renderFrame(tSec), t);
      const framePath = path.join(framesDir, `frame_${String(i).padStart(6, '0')}.png`);
      await page.screenshot({ path: framePath, type: 'png' });
      if ((i + 1) % Math.max(1, Math.floor(fps)) === 0 || i === totalFrames - 1) {
        process.stdout.write(`\rRendered ${i + 1}/${totalFrames} frames (${((i + 1) / totalFrames * 100).toFixed(1)}%)`);
      }
    }
    console.log('\nFrames exported.');
  } finally {
    if (browser) await browser.close();
    server.close();
  }

  // Encode MP4 via FFmpeg
  const outPath = opts.out || path.join(outDir, `${opts.project}.mp4`);
  const ffmpegArgs = [
    '-y',
    '-framerate', String(fps),
    '-i', path.join(framesDir, 'frame_%06d.png'),
  ];

  if (cfg.audio) {
    const audioPath = cfg.audio.startsWith('/')
      ? path.join(ROOT, cfg.audio)
      : path.resolve(projectDir, cfg.audio);
    if (fs.existsSync(audioPath)) {
      ffmpegArgs.push('-ss', String(start), '-i', audioPath, '-shortest');
    }
  }

  ffmpegArgs.push(
    '-c:v', 'libx264',
    '-pix_fmt', 'yuv420p',
    '-crf', '18',
    '-c:a', 'aac',
    '-b:a', '320k',
    outPath
  );

  try {
    execFileSync('ffmpeg', ffmpegArgs, { stdio: 'inherit' });
    console.log(`Done! Output video: ${outPath}`);
  } catch (err) {
    console.error('\nFFmpeg failed or is not installed. Install via: brew install ffmpeg');
    console.error(`Frames are preserved at: ${framesDir}`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  if (args.previewT !== null) {
    renderSingleFrame({
      project: args.project,
      t: args.previewT,
      width: args.width || 1280,
      height: args.height || 720,
      outPath: args.out,
    })
      .then((p) => console.log(`Preview saved: ${p}`))
      .catch((err) => {
        console.error(err);
        process.exit(1);
      });
  } else {
    renderFullVideo(args).catch((err) => {
      console.error(err);
      process.exit(1);
    });
  }
}
