import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { randomUUID } from 'node:crypto';
import puppeteer from 'puppeteer';
import { createStaticServer } from '../../../engine/serve.mjs';
import { config } from '../config.js';

const PROJECT = fileURLToPath(new URL('../', import.meta.url));
const ROOT = path.resolve(PROJECT, '../..');
const FRAMES = path.join(PROJECT, 'frames_route3');
const PREVIEWS = path.join(PROJECT, '.previews');
const CLIPS = {
  ch05_s2_a17_to_a18b: { file: 'clips/ch05_s2_a17_to_a18b.mp4', start: 49.18, end: 54.15, mode: 'fit' },
  ch05_s3_a19: { file: 'clips/ch05_s3_a19.mp4', start: 53.60, end: 59.12, mode: 'trim' },
  ch06_s2_a20c_to_a20d: { file: 'clips/ch06_s2_a20c_to_a20d.mp4', start: 60.85, end: 65.25, mode: 'fit' },
  ch07_s1_a22_to_a22b: { file: 'clips/ch07_s1_a22_to_a22b.mp4', start: 71.13, end: 77.72, mode: 'trim' },
  ch08_s1_a24: { file: 'clips/ch08_s1_a24.mp4', start: 83.14, end: 86.62, mode: 'trim' },
  ch08_s2_a25: { file: 'clips/ch08_s2_a25.mp4', start: 86.20, end: 89.20, mode: 'trim' },
  ch08_s5_a26c: { file: 'clips/ch08_s5_a26c.mp4', start: 92.14, end: 95.15, mode: 'trim' },
  ch09_s1_a24b: { file: 'clips/ch09_s1_a24b.mp4', start: 95.15, end: 98.75, mode: 'trim' },
  ch09_s2_a27_to_a27c: { file: 'clips/ch09_s2_a27_to_a27c.mp4', start: 98.30, end: 101.75, mode: 'fit' },
};
const PREVIEW_TIMES = [
  48.60, 51.60, 56.50, 62.60, 75.50, 80.50, 85.00, 87.80, 93.20, 96.80, 100.20, 105.30, 108.90,
];
const EPSILON = 1e-8;
const frameName = (n, digits) => 'frame_' + String(n).padStart(digits, '0') + '.png';

function readOptions() {
  const defaults = {
    start: '95.15', end: '106.73', width: '1280', height: '720', fps: '24',
    out: path.join(PROJECT, 'output', 'pilot_ch09_route3_720p.mp4'),
  };
  const { values } = parseArgs({
    options: Object.fromEntries(Object.entries(defaults).map(([name, value]) =>
      [name, { type: 'string', default: value }])),
  });
  const [start, end, width, height, fps] =
    [values.start, values.end, values.width, values.height, values.fps].map(Number);
  if (!(start >= 0 && end > start && end <= config.duration)) {
    throw new Error('Expected 0 <= start < end <= ' + config.duration);
  }
  if (![width, height].every(n => Number.isSafeInteger(n) && n > 0 && n % 2 === 0) ||
      !Number.isFinite(fps) || fps <= 0) {
    throw new Error('H.264 requires positive even dimensions and a positive frame rate');
  }
  const out = path.resolve(values.out);
  const relative = path.relative(PROJECT, out);
  if (path.isAbsolute(relative) || relative.startsWith('..' + path.sep) ||
      relative.split(path.sep)[0].toLowerCase() === 'clips' || path.extname(out).toLowerCase() !== '.mp4') {
    throw new Error('--out must be an MP4 inside projects/nayibie outside its source clips');
  }
  return { start, end, width, height, fps, out };
}

function prepareClip(id, clip) {
  const file = path.join(PROJECT, clip.file);
  const stream = JSON.parse(execFileSync('ffprobe', [
    '-v', 'error', '-select_streams', 'v:0', '-count_frames',
    '-show_entries', 'stream=avg_frame_rate,nb_read_frames', '-of', 'json', file,
  ], { encoding: 'utf8', windowsHide: true })).streams[0];
  const [num, den] = (stream?.avg_frame_rate || '').split('/').map(Number);
  const rate = num / den;
  const count = Number(stream?.nb_read_frames);
  if (!Number.isFinite(rate) || rate <= 0 || !Number.isSafeInteger(count) || count < 1) {
    throw new Error('Invalid video frame count or frame rate in ' + file);
  }
  if (clip.mode === 'trim' && count < Math.ceil((clip.end - clip.start) * rate - EPSILON)) {
    throw new Error('Trim clip is shorter than its shot: ' + file);
  }
  const dir = path.join(PROJECT, '.clip_frames', id);
  fs.mkdirSync(dir, { recursive: true });
  const stamp = path.join(dir, '.source');
  const { size, mtimeMs } = fs.statSync(file);
  const signature = [size, mtimeMs, count].join(' ');
  const names = fs.readdirSync(dir).filter(n => /^frame_\d+\.png$/.test(n)).sort();
  const complete = names.length === count && names.every((n, i) =>
    n === frameName(i + 1, 4) && fs.statSync(path.join(dir, n)).size > 0);
  const validSource = fs.existsSync(stamp)
    ? fs.readFileSync(stamp, 'utf8') === signature
    : complete && names.every(n => fs.statSync(path.join(dir, n)).mtimeMs >= mtimeMs);
  if (!complete || !validSource) {
    // Invalidate first: an interrupted re-extraction can leave a mixture of old/new PNGs.
    fs.writeFileSync(stamp, 'incomplete');
    console.log('Extracting ' + id + ' (' + count + ' frames at ' + rate + ' fps)');
    execFileSync('ffmpeg', [
      '-hide_banner', '-loglevel', 'error', '-nostdin', '-y', '-i', file, '-map', '0:v:0',
      '-fps_mode', 'passthrough', '-pix_fmt', 'rgb24', '-compression_level', '3',
      '-start_number', '1', path.join(dir, 'frame_%04d.png'),
    ], { stdio: 'inherit', windowsHide: true });
    for (const name of names) {
      if (Number(name.slice(6, -4)) > count) fs.unlinkSync(path.join(dir, name));
    }
    for (let n = 1; n <= count; n++) {
      if (!fs.statSync(path.join(dir, frameName(n, 4))).size) throw new Error('Empty PNG in ' + dir);
    }
  } else {
    console.log('Reusing ' + id + ' (' + count + ' frames)');
  }
  fs.writeFileSync(stamp, signature);
  return { id, ...clip, rate, count };
}

function frameSources(clips, i, t, start, fps) {
  const sources = [];
  for (const clip of clips) {
    if (t < clip.start || t >= clip.end) continue;
    let sourceIndex;
    if (clip.mode === 'fit') {
      // Use the entire shot's sampling grid, even if only a subrange is being exported.
      const first = Math.ceil((clip.start - start) * fps - EPSILON);
      const last = Math.ceil((clip.end - start) * fps - EPSILON) - 1;
      sourceIndex = Math.round((i - first) / Math.max(1, last - first) * (clip.count - 1));
    } else {
      sourceIndex = Math.floor((t - clip.start) * clip.rate + EPSILON);
    }
    const n = 1 + Math.max(0, Math.min(clip.count - 1, sourceIndex));
    sources.push([clip.id, '/projects/nayibie/.clip_frames/' + clip.id + '/' + frameName(n, 4)]);
  }
  return sources;
}

async function renderFrames(opts, clips, total) {
  const { start, width, height, fps } = opts;
  const server = createStaticServer(ROOT);
  let browser;
  try {
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(0, '127.0.0.1', resolve);
    });
    browser = await puppeteer.launch({
      headless: 'shell',
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--use-gl=angle',
        '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    });
    const page = await browser.newPage();
    let pageError;
    page.on('pageerror', err => { pageError = err; });
    await page.setViewport({ width, height, deviceScaleFactor: 1 });
    const url = new URL('/engine/studio.html', 'http://127.0.0.1:' + server.address().port);
    url.search = new URLSearchParams({ project: 'nayibie', render: '1', t: start, w: width, h: height });
    await page.goto(url.href, { waitUntil: 'load', timeout: 90000 });
    await page.waitForFunction(() => window.__MV_READY__ || window.__MV_ERROR__, { timeout: 90000 });
    for (let i = 0; i < total; i++) {
      const t = start + i / fps;
      const sources = frameSources(clips, i, t, start, fps);
      await page.evaluate(async (t, sources) => {
        if (window.__MV_ERROR__) throw new Error(window.__MV_ERROR__);
        const previous = window.__MV_CLIP_FRAMES__ || {};
        const loaded = await Promise.all(sources.map(async ([id, src]) => {
          if (previous[id]?.getAttribute('src') === src) return [id, previous[id]];
          const image = new Image();
          image.src = src;
          await image.decode();
          if (!image.complete || !image.naturalWidth) throw new Error('Failed to load ' + src);
          return [id, image];
        }));
        window.__MV_CLIP_FRAMES__ = Object.fromEntries(loaded);
        window.renderFrame(t);
        if (window.__MV_ERROR__) throw new Error(window.__MV_ERROR__);
      }, t, sources);
      await page.screenshot({ type: 'png', path: path.join(FRAMES, frameName(i, 6)), optimizeForSpeed: true });
      if (pageError) throw pageError;
      if ((i + 1) % Math.max(1, Math.round(fps)) === 0 || i + 1 === total) {
        console.log('Rendered ' + (i + 1) + '/' + total);
      }
    }
  } finally {
    try { if (browser) await browser.close(); }
    finally { server.close(); }
  }
}

async function main() {
  const started = performance.now();
  const opts = readOptions();
  const { start, end, fps, out } = opts;
  const seconds = Number((end - start).toFixed(9));
  const total = Math.ceil(seconds * fps - EPSILON);
  const audio = path.join(ROOT, config.audio);
  fs.accessSync(audio, fs.constants.R_OK);
  fs.mkdirSync(FRAMES, { recursive: true });
  // Concurrent runs share the numbered frame sequence. Recover a lock left by a stopped process.
  const lock = path.join(FRAMES, '.render.lock');
  if (fs.existsSync(lock)) {
    const pid = Number(fs.readFileSync(lock, 'utf8'));
    try { process.kill(pid, 0); }
    catch (err) {
      if (err.code !== 'ESRCH') throw err;
      fs.unlinkSync(lock);
    }
  }
  fs.writeFileSync(lock, String(process.pid), { flag: 'wx' });
  const tempOut = path.join(path.dirname(out), '.' + randomUUID() + '.mp4');
  try {
    const clips = Object.entries(CLIPS)
      .filter(([, clip]) => start < clip.end && end > clip.start)
      .map(([id, clip]) => prepareClip(id, clip));
    await renderFrames(opts, clips, total);
    // A shorter re-render must not include the previous render's tail.
    for (const name of fs.readdirSync(FRAMES)) {
      if (/^frame_\d{6}\.png$/.test(name) && Number(name.slice(6, -4)) >= total) {
        fs.unlinkSync(path.join(FRAMES, name));
      }
    }
    fs.mkdirSync(path.dirname(out), { recursive: true });
    const fade = Math.min(0.12, seconds / 2);
    const fadeStart = Number((seconds - fade).toFixed(9));
    execFileSync('ffmpeg', [
      '-hide_banner', '-loglevel', 'error', '-nostdin', '-y',
      '-framerate', String(fps), '-start_number', '0', '-i', path.join(FRAMES, 'frame_%06d.png'),
      '-ss', String(start), '-t', String(seconds), '-i', audio,
      '-map', '0:v:0', '-map', '1:a:0',
      '-af', 'afade=t=in:st=0:d=' + fade + ',afade=t=out:st=' + fadeStart + ':d=' + fade,
      '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-c:a', 'aac', '-b:a', '320k',
      '-movflags', '+faststart', tempOut,
    ], { stdio: 'inherit', windowsHide: true });
    fs.mkdirSync(PREVIEWS, { recursive: true });
    for (const t of PREVIEW_TIMES) {
      if (t < start || t >= end) continue;
      const i = Math.min(total - 1, Math.round((t - start) * fps));
      fs.copyFileSync(path.join(FRAMES, frameName(i, 6)), path.join(PREVIEWS, 'route3_half_' + t.toFixed(2) + '.png'));
    }
    fs.renameSync(tempOut, out);
    console.log('Wrote ' + out + ' (' + total + ' frames, ' + ((performance.now() - started) / 1000).toFixed(2) + ' s elapsed)');
  } finally {
    if (fs.existsSync(tempOut)) fs.unlinkSync(tempOut);
    fs.unlinkSync(lock);
  }
}

main().catch(err => { console.error(err); process.exitCode = 1; });
