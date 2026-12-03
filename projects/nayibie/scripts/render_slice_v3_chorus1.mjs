import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const project = fileURLToPath(new URL('../', import.meta.url));
const movie = path.join(project, 'output', 'slice_v3_chorus1_1080p.mp4');
const previewDir = path.join(project, '.previews', 'slice_v3_chorus1');
const font = path.join(project, 'fonts', 'ZhiMangXing-Regular.ttf');
const song = path.resolve(project, '../../那一别你眉轻抚/C.D,Cathy月月 - 那一别你眉轻抚.mp3');

const width = 1920, height = 1080, fps = 24;
const ticksPerSecond = 24000, frameTicks = ticksPerSecond / fps;
const duration = 12.40, frameCount = Math.ceil(duration * fps);
const lastTicks = Math.round(duration * ticksPerSecond) - (frameCount - 1) * frameTicks;
const shots = [
  { file: 'shot09_brow_caress_vertical.mp4', start: 4.00, end: 7.68 },
  { file: 'shot10_ancient_ferry_wide.mp4', start: 2.00, end: 5.87 },
  { file: 'shot11_ancient_sails_mist.mp4', start: 2.50, end: 7.90 },
];
const previews = [
  { t: 2.40, file: 'f01_shot09_t2.4s.png' },
  { t: 5.20, file: 'f02_shot10_t5.2s.png' },
  { t: 7.15, file: 'f03_xfade_t7.15s.png' },
  { t: 9.80, file: 'f04_shot11_t9.8s.png' },
];

// 1920 × 1080 authoring coordinates. Call only after the font has loaded.
function paintChorusText(dc, t) {
  const W = 1920, H = 1080;
  const ink = '#1f2d36', cinnabar = '#cf3e38';
  const ease = (value) => {
    const x = Math.max(0, Math.min(1, value));
    return x*x*(3-2*x);
  };
  const enter = (at) => ease((t-at)/0.32);
  const leave = (begin, end) => 1-ease((t-begin)/(end-begin));

  function inkBox(text, size, x, y, centered, pen = dc) {
    pen.font = size + 'px "ZhiMangXing"';
    const m = pen.measureText(text);
    const l = m.actualBoundingBoxLeft, r = m.actualBoundingBoxRight;
    const a = m.actualBoundingBoxAscent, d = m.actualBoundingBoxDescent;
    const penX = x + (centered ? (l-r)/2 : l);
    const baseline = y + (a-d)/2;
    return {penX, baseline, right:penX+r, bottom:baseline+d};
  }
  function stamp(text, cx, cy) {
    // The outline and punched gaps stay fixed to the block of seal paste.
    const tile = document.createElement('canvas');
    tile.width = tile.height = 32;
    const seal = tile.getContext('2d');
    const mark = new Path2D();
    mark.moveTo(0,.60); mark.lineTo(11.9,.20); mark.lineTo(12.8,.78);
    mark.lineTo(14.5,.25); mark.lineTo(31.4,.45); mark.lineTo(31.78,11.9);
    mark.lineTo(31.15,13.0); mark.lineTo(31.74,14.5); mark.lineTo(31.56,31.4);
    mark.lineTo(21.2,31.76); mark.lineTo(19.8,31.1); mark.lineTo(18.9,31.75);
    mark.lineTo(0,31.46); mark.lineTo(0,20.3); mark.lineTo(.81,19.1);
    mark.lineTo(0,17.9); mark.closePath();
    for (const [x,y,w,h] of [[2.4,3.5,.8,1.55],[27.2,2.8,1.35,.70],[2.7,27.3,1.2,.6],[28.4,24.1,.72,1.2]]) {
      mark.rect(x,y,w,h);
    }
    seal.fillStyle=cinnabar;
    seal.fill(mark,'evenodd');
    seal.fillStyle='#f8f5eb';
    [...text].forEach((glyph,i) => {
      const box = inkBox(glyph,15.4,16,8.6+14.5*i,true,seal);
      seal.fillText(glyph,box.penX,box.baseline);
    });
    dc.drawImage(tile,cx-16,cy-16);
  }
  function line(text, size, color, x, y, leftAligned, onset, exitAlpha, sealMode, sealText) {
    const p = enter(onset);
    if (p <= 0 || exitAlpha <= 0) return;
    dc.save();
    dc.globalAlpha *= .92*p*exitAlpha;
    dc.filter = p >= 1 ? 'none' : 'blur(' + (2.5*(1-p)) + 'px)';
    const settledY = y+8*(1-p);
    const box = inkBox(text,size,x,settledY,!leftAligned);
    dc.fillStyle=color;
    dc.fillText(text,box.penX,box.baseline);
    if (sealMode === 'below') stamp(sealText,x,box.bottom+24+16);
    // This font's final 护 leaves one clear pixel inside Skia's reported right bound.
    if (sealMode === 'after') stamp(sealText,Math.floor(box.right)-1+18+16,settledY);
    dc.restore();
  }
  dc.save();
  dc.textAlign='left';
  dc.textBaseline='alphabetic';
  if (t >= .12 && t < 3.55) {
    const exit = leave(3.28,3.55);
    [...'那一别'].forEach((c,i) => line(c,82,ink,.155*W,.20*H+i*82*1.08,false,.12,exit));
    const times = [1.41,2.10,2.36,2.62];
    [...'你眉轻抚'].forEach((c,i) => line(c,76,cinnabar,.095*W,.26*H+i*76*1.08,false,times[i],exit,
      i===3 ? 'below' : undefined,'轻抚'));
  }
  if (t >= 3.56 && t < 6.20) {
    const exit = leave(5.95,6.20);
    line('我不入蛊',82,ink,.14*W,.22*H,true,3.56,exit);
    line('谁入蛊',74,cinnabar,.24*W,.33*H,true,4.95,exit);
  }
  if (t >= 6.20 && t < 12.12) {
    const exit = leave(11.75,12.12);
    line('爱尽千帆',82,ink,.12*W,.19*H,true,6.20,exit);
    line('归来',70,'#4c8087',.24*W,.29*H,true,7.75,exit);
    line('余生以命相护',78,'#264652',.31*W,.39*H,true,8.55,exit,'after','相护');
  }
  dc.restore();
}

function ffmpeg(args) {
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-nostdin', '-y', ...args],
    {stdio: 'inherit', windowsHide: true});
}

function ffprobe(file, args) {
  return JSON.parse(execFileSync('ffprobe', ['-v', 'error', ...args, '-of', 'json', file],
    {encoding: 'utf8', windowsHide: true}));
}

async function makeTextFrames(scratch) {
  const browser = await puppeteer.launch({headless: 'shell', args: ['--no-sandbox', '--disable-setuid-sandbox']});
  try {
    const page = await browser.newPage();
    await page.setContent(`<canvas width="${width}" height="${height}"></canvas>`);
    await page.evaluate(async bytes => {
      const binary = Uint8Array.from(atob(bytes), c => c.charCodeAt(0));
      const face = new FontFace('ZhiMangXing', binary);
      await face.load();
      document.fonts.add(face);
      await document.fonts.ready;
      if (face.status !== 'loaded') throw new Error('Could not load ZhiMangXing');
    }, fs.readFileSync(font).toString('base64'));
    await page.addScriptTag({content: paintChorusText.toString()});
    for (let i = 0; i < frameCount; i++) {
      const png = await page.evaluate(t => {
        const canvas = document.querySelector('canvas');
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        paintChorusText(ctx, t);
        return canvas.toDataURL('image/png').split(',')[1];
      }, i / fps);
      fs.writeFileSync(path.join(scratch, 'ink_' + String(i).padStart(3, '0') + '.png'), Buffer.from(png, 'base64'));
    }
  } finally {
    await browser.close();
  }
}

function composite(scratch, destination) {
  // Preserve the source presentation grid while evaluating subframe edit times in 1/24000 s.
  const layers = shots.map(({start, end}, i) =>
    `[${i}:v]fps=24,settb=1/24000,trim=start=${start}:end=${end},setpts=PTS-STARTPTS,` +
    `format=yuv444p,setsar=1[s${i}]`);
  const filters = [
    ...layers,
    '[s0][s1]xfade=transition=fade:duration=0.25:offset=3.43[cut1]',
    '[cut1][s2]xfade=transition=fade:duration=0.30:offset=7.00[cut2]',
    // All three sources use the same SMPTE 170M matrix and sRGB transfer. Sharpen only the painting.
    '[cut2]settb=1/24000,setpts=N*1000,' +
      'scale=1920:1080:flags=lanczos+accurate_rnd:in_color_matrix=bt601:out_color_matrix=bt709,' +
      'format=yuv444p,unsharp=3:3:0.35:3:3:0.0,' +
      'scale=iw:ih:in_color_matrix=bt709:in_range=tv:out_range=pc,format=gbrp[painting]',
    '[3:v]format=gbrap,settb=1/24000[ink]',
    '[painting][ink]overlay=shortest=1:format=gbrp:alpha=straight,' +
      'fade=t=in:st=0:d=0.25:color=0xf4f6f2,' +
      // Sample the paper endpoint on the last visible frame (the remaining 25 ms).
      "setpts='if(eq(N,297),12.40/TB,PTS)',fade=t=out:st=12.00:d=0.40:color=0xf4f6f2," +
      'settb=1/24000,setpts=N*1000,' +
      'scale=iw:ih:flags=accurate_rnd+full_chroma_int:out_color_matrix=bt709:in_range=pc:out_range=tv,' +
      'format=yuv420p,setsar=1[v]',
    '[4:a:0]asetpts=N/SR/TB,atrim=start=59.00:end=71.40,asetpts=N/SR/TB,' +
      'afade=t=in:st=0:d=0.15,afade=t=out:st=12.05:d=0.35[a]',
  ];
  // No B-frames: packet N is also presentation frame N. Only the last sample's
  // display duration changes. Its timestamp and the 297 earlier intervals stay on the 24 Hz grid.
  const lastSample = `setts=duration=if(eq(N\\,${frameCount-1})\\,${lastTicks}\\,DURATION)`;
  ffmpeg([
    ...shots.flatMap(s => ['-i', path.join(project, 'clips', 'v3', s.file)]),
    '-framerate', String(fps), '-start_number', '0', '-i', path.join(scratch, 'ink_%03d.png'),
    '-i', song, '-filter_complex_threads', '4', '-filter_complex', filters.join(';'),
    '-map', '[v]', '-map', '[a]', '-t', String(duration),
    '-fps_mode:v', 'passthrough', '-enc_time_base:v', '1:24000',
    '-c:v', 'libx264', '-crf', '16', '-bf', '0', '-pix_fmt', 'yuv420p',
    '-bsf:v', lastSample, '-video_track_timescale', String(ticksPerSecond),
    '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'iec61966-2-1',
    '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', destination,
  ]);
}

function verifyMovie(file) {
  const result = ffprobe(file, ['-show_streams', '-show_format']);
  const [v, a] = result.streams;
  const {packets} = ffprobe(file, ['-select_streams', 'v:0', '-show_entries', 'packet=pts,duration']);
  if (result.streams.length !== 2 || v.codec_name !== 'h264' || v.pix_fmt !== 'yuv420p' ||
      v.width !== width || v.height !== height || v.r_frame_rate !== '24/1' || v.time_base !== '1/24000' ||
      packets.length !== frameCount || packets.some((p, i) => p.pts !== i * frameTicks ||
        p.duration !== (i === frameCount - 1 ? lastTicks : frameTicks)) ||
      a.codec_name !== 'aac' || +a.sample_rate !== 48000 || a.channels !== 2 ||
      [v, a, result.format].some(s => +s.start_time !== 0 || +s.duration !== duration)) {
    throw new Error('MP4 stream, timing or packet-duration verification failed: ' + JSON.stringify({
      size: [v.width,v.height], fps: v.r_frame_rate, frames: packets.length, last: packets.at(-1),
      durations: [v.duration, a.duration, result.format.duration],
    }));
  }
  return {size: [v.width, v.height], fps: v.r_frame_rate, averageFps: v.avg_frame_rate, duration: v.duration,
    audio: a.codec_name, sampleRate: a.sample_rate, channels: a.channels, audioBitrate: a.bit_rate, frames: packets.length};
}

async function main() {
  fs.mkdirSync(path.dirname(movie), {recursive: true});
  fs.mkdirSync(previewDir, {recursive: true});
  const scratch = fs.mkdtempSync(path.join(previewDir, '.render-'));
  try {
    const staged = path.join(scratch, 'slice.mp4');
    await makeTextFrames(scratch);
    console.log('Prepared 298 native 1080p calligraphy frames.');
    composite(scratch, staged);
    const report = verifyMovie(staged);
    for (const {t, file} of previews) {
      // The PNG reproduces the frame being displayed at t, without interpolation.
      const n = Math.floor(t * fps + 1e-8);
      const target = path.join(scratch, file);
      ffmpeg(['-i', staged, '-an', '-vf',
        `select='eq(n,${n})',scale=in_color_matrix=bt709:in_range=tv:out_range=pc,format=rgb24`,
        '-frames:v', '1', '-update', '1', target]);
      const png = ffprobe(target, ['-show_entries', 'stream=width,height']).streams[0];
      if (png.width !== width || png.height !== height) throw new Error('Unexpected PNG size: ' + file);
    }
    fs.renameSync(staged, movie);
    for (const {file} of previews) fs.renameSync(path.join(scratch, file), path.join(previewDir, file));
    console.log(JSON.stringify(report));
  } finally {
    fs.rmSync(scratch, {recursive: true, force: true});
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
