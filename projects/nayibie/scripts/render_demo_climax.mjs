import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';
import { createStaticServer } from '../../../engine/serve.mjs';

const PROJECT = fileURLToPath(new URL('../', import.meta.url));
const ROOT = path.resolve(PROJECT, '../..');
const AUDIO = path.join(ROOT, '那一别你眉轻抚', 'C.D,Cathy月月 - 那一别你眉轻抚.mp3');
const OUT = path.join(PROJECT, 'output', 'demo_cinema_29s_720p.mp4');
const CACHE_CLIPS = path.join(PROJECT, '.demo_clip_frames');
const FRAMES_DIR = path.join(PROJECT, 'frames_demo_29s');

const WIDTH = 1280;
const HEIGHT = 720;
const FPS = 24;
const START = 167.00;
const END = 196.50;
const DURATION = Number((END - START).toFixed(4));
const TOTAL_FRAMES = Math.round(DURATION * FPS);

// 11-shot 100% all-Flow climax demo (strict 1:1 native 24fps playback — zero frame-drop stutter, zero static PNGs)
const SHOTS = [
  {
    id: 's01_brow',
    file: 'clips/ch06_s2_a20c_to_a20d.mp4',
    start: 167.00, end: 170.55,
    srcStart: 1.15,
    transIn: 0.0, transType: 'none',
    zoomFrom: 1.00, zoomTo: 1.032, panXFrom: 0.0, panXTo: -0.005, panYFrom: 0.0, panYTo: -0.003,
    vignette: 0.08,
  },
  {
    id: 's02_butterflies',
    file: 'clips/ch08_s2_a25.mp4',
    start: 170.55, end: 173.15,
    srcStart: 1.00,
    transIn: 0.14, transType: 'dark-cut',
    zoomFrom: 1.01, zoomTo: 1.045, panXFrom: 0.0, panXTo: 0.0, panYFrom: 0.005, panYTo: -0.008,
    vignette: 0.16,
  },
  {
    id: 's03_corridor',
    file: 'clips/ch04_s3_g05_corridor.mp4',
    start: 173.15, end: 175.30,
    srcStart: 2.00,
    transIn: 0.18, transType: 'light-bloom',
    zoomFrom: 1.00, zoomTo: 1.032, panXFrom: -0.005, panXTo: 0.006, panYFrom: 0.0, panYTo: -0.003,
    vignette: 0.08,
  },
  {
    id: 's04_umbrella',
    file: 'clips/ch03_s3_g02_umbrella.mp4',
    start: 175.30, end: 176.95,
    srcStart: 2.50,
    transIn: 0.12, transType: 'clean',
    zoomFrom: 1.032, zoomTo: 1.004, panXFrom: 0.004, panXTo: -0.004, panYFrom: 0.0, panYTo: 0.0,
    vignette: 0.08,
  },
  {
    id: 's05_gaze',
    file: 'clips/ch08_s5_a26c.mp4',
    start: 176.95, end: 179.12,
    srcStart: 1.20,
    transIn: 0.16, transType: 'dark-cut',
    zoomFrom: 1.00, zoomTo: 1.038, panXFrom: 0.0, panXTo: 0.0, panYFrom: 0.002, panYTo: -0.004,
    vignette: 0.18,
  },
  {
    id: 's06_moon_wide',
    file: 'clips/ch08_s1_a24.mp4',
    start: 179.12, end: 181.35,
    srcStart: 1.50,
    transIn: 0.14, transType: 'dark-cut',
    zoomFrom: 1.032, zoomTo: 1.00, panXFrom: 0.0, panXTo: 0.0, panYFrom: -0.004, panYTo: 0.004,
    vignette: 0.15,
  },
  {
    id: 's07_hand_reach',
    file: 'clips/ch09_s1_a24b.mp4',
    start: 181.35, end: 182.93,
    srcStart: 0.75,
    transIn: 0.10, transType: 'clean',
    zoomFrom: 1.00, zoomTo: 1.035, panXFrom: -0.005, panXTo: 0.006, panYFrom: 0.0, panYTo: -0.003,
    vignette: 0.14,
  },
  {
    id: 's08_smile',
    file: 'clips/ch07_s1_a22_to_a22b.mp4',
    start: 182.93, end: 185.75,
    srcStart: 1.80,
    transIn: 0.16, transType: 'light-bloom',
    zoomFrom: 1.00, zoomTo: 1.028, panXFrom: 0.0, panXTo: -0.005, panYFrom: 0.002, panYTo: -0.002,
    vignette: 0.07,
  },
  {
    id: 's09_veil_mist',
    file: 'clips/ch05_s3_a19.mp4',
    start: 185.75, end: 187.48,
    srcStart: 1.80,
    transIn: 0.12, transType: 'dark-cut',
    zoomFrom: 1.00, zoomTo: 1.035, panXFrom: 0.005, panXTo: -0.005, panYFrom: 0.0, panYTo: 0.0,
    vignette: 0.16,
  },
  {
    id: 's10_petals_dissolve',
    file: 'clips/ch09_s2_a27_to_a27c.mp4',
    start: 187.48, end: 190.68,
    srcStart: 0.40,
    transIn: 0.16, transType: 'dark-cut',
    zoomFrom: 1.00, zoomTo: 1.036, panXFrom: -0.004, panXTo: 0.005, panYFrom: 0.0, panYTo: -0.003,
    vignette: 0.12,
  },
  {
    id: 's11_empty_ferry',
    file: 'clips/ch04_s1_g03_empty_ferry.mp4',
    start: 190.68, end: 196.50,
    srcStart: 0.60,
    transIn: 0.24, transType: 'light-bloom',
    zoomFrom: 1.036, zoomTo: 1.00, panXFrom: 0.005, panXTo: -0.004, panYFrom: 0.0, panYTo: 0.0,
    vignette: 0.05,
  },
];

// Crisp, phone-readable ZhiMangXing calligraphy locked to exact negative space of each shot
const LYRICS = [
  {
    start: 167.08, end: 170.50,
    theme: 'light', layout: 'vertical-left', anchorX: 0.14, anchorY: 0.19,
    seal: '轻抚', sealAt: 169.85,
    segments: [
      { text: '那一别', at: 167.12, col: 0, size: 1.12, color: '#1f2d36', charStep: 0.12 },
      { text: '你眉轻抚', at: 168.40, charAts: [168.40, 169.08, 169.34, 169.60], col: 1, size: 1.06, color: '#cf3e38' },
    ],
  },
  {
    start: 170.55, end: 173.12,
    theme: 'dark', layout: 'split',
    segments: [
      { text: '我不入蛊', at: 170.60, x: 0.20, y: 0.40, size: 1.04, color: '#f6dfa1', rot: -0.02, charStep: 0.10 },
      { text: '谁入蛊', at: 171.98, x: 0.80, y: 0.48, size: 1.08, color: '#fbfcfa', rot: 0.02, charStep: 0.10 },
    ],
  },
  {
    start: 173.15, end: 175.25,
    theme: 'light', layout: 'vertical-right', anchorX: 0.85, anchorY: 0.17,
    segments: [
      { text: '恍若隔世的梦', at: 173.20, col: 0, size: 1.04, color: '#1f2d36', charStep: 0.10 },
    ],
  },
  {
    start: 175.32, end: 176.92,
    theme: 'light', layout: 'split',
    segments: [
      { text: '回首', at: 175.38, x: 0.77, y: 0.34, size: 1.24, color: '#1f2d36', rot: -0.02, charStep: 0.14 },
    ],
  },
  {
    start: 176.95, end: 179.08,
    theme: 'dark', layout: 'split',
    seal: '凝眸', sealAt: 177.88,
    segments: [
      { text: '凝眸相顾', at: 176.98, x: 0.50, y: 0.17, size: 1.12, color: '#fbfcfa', rot: 0.0, charStep: 0.11 },
    ],
  },
  {
    start: 179.10, end: 181.32,
    theme: 'dark', layout: 'vertical-left', anchorX: 0.13, anchorY: 0.22,
    segments: [
      { text: '那一别', at: 179.16, col: 0, size: 1.12, color: '#fbfcfa', charStep: 0.12 },
    ],
  },
  {
    start: 181.35, end: 182.88,
    theme: 'dark', layout: 'vertical-right', anchorX: 0.84, anchorY: 0.22,
    segments: [
      { text: '你眉轻抚', at: 181.38, col: 0, size: 1.10, color: '#f6dfa1', charStep: 0.09 },
    ],
  },
  {
    start: 182.93, end: 185.70,
    theme: 'light', layout: 'vertical-right', anchorX: 0.81, anchorY: 0.18,
    seal: '相知', sealAt: 184.70,
    segments: [
      { text: '一眼', at: 182.98, col: 0, size: 1.04, color: '#1f2d36', charStep: 0.12 },
      { text: '相知相熟', at: 183.66, col: 1, size: 1.10, color: '#cf3e38', charStep: 0.11 },
    ],
  },
  {
    start: 185.76, end: 187.45,
    theme: 'dark', layout: 'split',
    segments: [
      { text: '宛若一叶障目', at: 185.80, x: 0.74, y: 0.28, size: 0.96, color: '#f6dfa1', rot: -0.015, charStep: 0.08 },
    ],
  },
  {
    start: 187.48, end: 190.55,
    theme: 'dark', layout: 'split',
    segments: [
      { text: '为你', at: 187.52, x: 0.62, y: 0.20, size: 0.96, color: '#c5e3e0', rot: -0.03, charStep: 0.10 },
      { text: '山重水复', at: 188.10, x: 0.75, y: 0.30, size: 1.24, color: '#fbfcfa', rot: 0.01, charStep: 0.11 },
    ],
  },
  {
    start: 190.68, end: 196.10,
    theme: 'light', layout: 'split',
    seal: '千百度', sealAt: 192.62,
    segments: [
      { text: '千百度', at: 190.77, charAts: [190.77, 191.97, 192.47], x: 0.31, y: 0.44, size: 1.62, color: '#1f2d36', rot: -0.015 },
    ],
  },
];

function extractShotFrames(shot) {
  const dir = path.join(CACHE_CLIPS, shot.id);
  fs.mkdirSync(dir, { recursive: true });
  const needFrames = Math.ceil((shot.end - shot.start) * FPS) + 6;
  const srcFile = path.join(PROJECT, shot.file);
  const metaPath = path.join(dir, '.meta');
  const sig = `${shot.file}|${shot.srcStart}|${needFrames}|${WIDTH}x${HEIGHT}`;
  if (fs.existsSync(metaPath) && fs.readFileSync(metaPath, 'utf8') === sig) {
    const existing = fs.readdirSync(dir).filter(f => /^f_\d{4}\.png$/.test(f));
    if (existing.length >= needFrames - 2) {
      return existing.length;
    }
  }
  for (const f of fs.readdirSync(dir)) fs.unlinkSync(path.join(dir, f));
  // Extract exact 1:1 native frames starting at srcStart, cleanly scaled to 1280x720 with lanczos
  execFileSync('ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-nostdin', '-y',
    '-ss', String(shot.srcStart),
    '-i', srcFile,
    '-frames:v', String(needFrames),
    '-vf', `scale=${WIDTH}:${HEIGHT}:flags=lanczos`,
    '-start_number', '1',
    path.join(dir, 'f_%04d.png'),
  ], { stdio: 'inherit', windowsHide: true });
  const count = fs.readdirSync(dir).filter(f => /^f_\d{4}\.png$/.test(f)).length;
  fs.writeFileSync(metaPath, sig);
  console.log(`Extracted ${shot.id}: ${count} native frames from ${shot.srcStart}s`);
  return count;
}

function buildHtml(shotCounts) {
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  @font-face {
    font-family: 'ZhiMangXing';
    src: url('/projects/nayibie/fonts/ZhiMangXing-Regular.ttf') format('truetype');
  }
  html, body { margin: 0; padding: 0; background: #0d192b; overflow: hidden; }
  canvas { display: block; width: ${WIDTH}px; height: ${HEIGHT}px; }
</style>
</head>
<body>
<canvas id="c" width="${WIDTH}" height="${HEIGHT}"></canvas>
<script>
const W = ${WIDTH}, H = ${HEIGHT}, S = W / 1920, FPS = ${FPS};
const SHOTS = ${JSON.stringify(SHOTS.map((s, idx) => ({ ...s, maxFrames: shotCounts[idx] })))};
const LYRICS = ${JSON.stringify(LYRICS)};
const canvas = document.getElementById('c');
const dc = canvas.getContext('2d');
const imgCache = new Map();

function clamp(v, a = 0, b = 1) { return Math.max(a, Math.min(b, v)); }
function lerp(a, b, t) { return a + (b - a) * t; }
function invLerp(a, b, v) { return clamp((v - a) / Math.max(1e-6, b - a)); }
function smoothstep(a, b, v) { const x = invLerp(a, b, v); return x * x * (3 - 2 * x); }
function easeInOutSine(x) { return -(Math.cos(Math.PI * clamp(x)) - 1) / 2; }
function hexToRgb(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

async function loadImage(url) {
  if (imgCache.has(url)) return imgCache.get(url);
  const img = new Image();
  img.src = url;
  await img.decode();
  if (imgCache.size > 40) {
    const firstKey = imgCache.keys().next().value;
    imgCache.delete(firstKey);
  }
  imgCache.set(url, img);
  return img;
}

function drawShot(img, shot, t, alpha) {
  const prog = easeInOutSine(invLerp(shot.start, shot.end, t));
  const zoom = lerp(shot.zoomFrom, shot.zoomTo, prog);
  const panX = lerp(shot.panXFrom, shot.panXTo, prog);
  const panY = lerp(shot.panYFrom, shot.panYTo, prog);
  const drawW = W * zoom;
  const drawH = H * zoom;
  const bleedX = Math.max(0, (drawW - W) * 0.5);
  const bleedY = Math.max(0, (drawH - H) * 0.5);
  const cx = W * 0.5 + clamp(panX * W, -bleedX, bleedX);
  const cy = H * 0.5 + clamp(panY * H, -bleedY, bleedY);

  dc.save();
  dc.globalAlpha = clamp(alpha);
  dc.drawImage(img, cx - drawW * 0.5, cy - drawH * 0.5, drawW, drawH);

  if (shot.vignette > 0.01) {
    const vg = dc.createRadialGradient(W * 0.5, H * 0.5, W * 0.30, W * 0.5, H * 0.5, W * 0.74);
    vg.addColorStop(0, 'rgba(10, 18, 28, 0)');
    vg.addColorStop(1, 'rgba(10, 18, 28, ' + shot.vignette.toFixed(3) + ')');
    dc.fillStyle = vg;
    dc.fillRect(0, 0, W, H);
  }
  dc.restore();
}

function drawSeal(x, y, size, text, alpha) {
  dc.save();
  dc.translate(x, y);
  const h = size * (text.length > 2 ? 1.34 : 1.06);
  const r = size * 0.14;
  dc.fillStyle = 'rgba(207, 62, 56, ' + alpha.toFixed(3) + ')';
  dc.beginPath();
  dc.roundRect(-size / 2, -h / 2, size, h, r);
  dc.fill();

  dc.strokeStyle = 'rgba(251, 252, 250, ' + (alpha * 0.88).toFixed(3) + ')';
  dc.lineWidth = Math.max(1.2, size * 0.052);
  dc.beginPath();
  dc.roundRect(-size * 0.42, -h * 0.42, size * 0.84, h * 0.84, r * 0.65);
  dc.stroke();

  dc.fillStyle = 'rgba(251, 252, 250, ' + alpha.toFixed(3) + ')';
  dc.textAlign = 'center';
  dc.textBaseline = 'middle';
  const chars = [...text];
  if (chars.length <= 2) {
    dc.font = '600 ' + Math.round(size * 0.40) + 'px "ZhiMangXing", serif';
    dc.fillText(chars[0] || '', 0, -h * 0.21);
    if (chars[1]) dc.fillText(chars[1], 0, h * 0.22);
  } else {
    dc.font = '600 ' + Math.round(size * 0.30) + 'px "ZhiMangXing", serif';
    for (let i = 0; i < chars.length; i++) {
      dc.fillText(chars[i], 0, (i - (chars.length - 1) / 2) * h * 0.28);
    }
  }
  dc.restore();
}

function drawLyrics(t) {
  const baseSize = Math.round(H * 0.104);
  for (const lyric of LYRICS) {
    if (t < lyric.start || t > lyric.end) continue;
    const fadeIn = smoothstep(lyric.start, lyric.start + 0.14, t);
    const fadeOut = 1 - smoothstep(lyric.end - 0.22, lyric.end, t);
    const fade = Math.min(fadeIn, fadeOut);
    if (fade <= 0.01) continue;

    const isDark = lyric.theme === 'dark';
    const vertical = lyric.layout === 'vertical-left' || lyric.layout === 'vertical-right';
    const anchorX = W * (lyric.anchorX ?? 0.5);
    const anchorY = H * (lyric.anchorY ?? 0.2);
    const colStep = (lyric.layout === 'vertical-left' ? 106 : -106) * S;
    const sealSize = 52 * S;
    let sealX = anchorX, sealY = anchorY;

    dc.save();
    dc.textAlign = 'center';
    dc.textBaseline = 'middle';

    lyric.segments.forEach((seg, idx) => {
      const chars = [...seg.text];
      const fontSize = Math.round(baseSize * (vertical ? 0.80 : 1.0) * (seg.size || 1));
      const [r, g, b] = hexToRgb(seg.color || (isDark ? '#fbfcfa' : '#1f2d36'));
      dc.save();
      dc.font = fontSize + 'px "ZhiMangXing", serif';
      dc.shadowColor = isDark ? 'rgba(10, 20, 34, 0.55)' : 'rgba(244, 246, 242, 0.72)';
      dc.shadowOffsetX = 0;
      dc.shadowOffsetY = isDark ? 2 * S : 0;

      let lineW = 0;
      if (vertical) {
        const col = seg.col ?? idx;
        const x = anchorX + colStep * col;
        const y = anchorY + col * 36 * S;
        dc.translate(x, y);
        sealX = x;
        sealY = Math.max(sealY, y + (chars.length - 1) * fontSize * 1.02 + 72 * S);
      } else {
        const x = W * (seg.x ?? 0.5);
        const y = H * (seg.y ?? 0.4);
        dc.translate(x, y);
        dc.rotate(seg.rot || 0);
        lineW = dc.measureText(seg.text).width;
        sealX = x + lineW * 0.5 + sealSize * 0.95;
        sealY = y + 4 * S;
      }

      let prefix = '';
      chars.forEach((ch, ci) => {
        const cStart = Array.isArray(seg.charAts) ? seg.charAts[ci] : seg.at + ci * (seg.charStep ?? 0.10);
        if (!vertical) prefix += ch;
        const cIn = smoothstep(cStart, cStart + 0.28, t);
        if (cIn <= 0.001) return;
        let x = 0;
        let y = (1 - cIn) * 11 * S;
        if (vertical) {
          y += ci * fontSize * 1.02;
        } else {
          x = dc.measureText(prefix).width - (lineW + dc.measureText(ch).width) * 0.5;
        }
        dc.shadowBlur = (isDark ? 12 : 8) * S;
        dc.fillStyle = 'rgba(' + r + ',' + g + ',' + b + ',' + (fade * cIn * 0.96).toFixed(3) + ')';
        dc.fillText(ch, x, y);
      });
      dc.restore();
    });

    if (lyric.seal && lyric.sealAt) {
      const sIn = smoothstep(lyric.sealAt, lyric.sealAt + 0.24, t);
      if (sIn > 0.01) {
        drawSeal(sealX, sealY, sealSize, lyric.seal, fade * sIn * 0.92);
      }
    }
    dc.restore();
  }
}

window.renderAt = async function(t) {
  dc.fillStyle = '#0d192b';
  dc.fillRect(0, 0, W, H);

  // Find active shot and optional outgoing shot during crisp transition
  let idx = SHOTS.findIndex(s => t >= s.start && t < s.end);
  if (idx === -1) idx = SHOTS.length - 1;
  const cur = SHOTS[idx];
  const prev = idx > 0 ? SHOTS[idx - 1] : null;
  const inTrans = prev && cur.transIn > 0 && t < cur.start + cur.transIn;

  const curFrameNum = 1 + clamp(Math.floor((t - cur.start) * FPS + 1e-6), 0, cur.maxFrames - 1);
  const curUrl = '/projects/nayibie/.demo_clip_frames/' + cur.id + '/f_' + String(curFrameNum).padStart(4, '0') + '.png';
  const curImg = await loadImage(curUrl);

  if (inTrans) {
    const p = smoothstep(cur.start, cur.start + cur.transIn, t);
    const prevFrameNum = 1 + clamp(Math.floor((t - prev.start) * FPS + 1e-6), 0, prev.maxFrames - 1);
    const prevUrl = '/projects/nayibie/.demo_clip_frames/' + prev.id + '/f_' + String(prevFrameNum).padStart(4, '0') + '.png';
    const prevImg = await loadImage(prevUrl);
    drawShot(prevImg, prev, t, 1.0);
    drawShot(curImg, cur, t, p);
    // Subtle optical breath instead of muddy fog/double-exposure
    const peak = Math.sin(p * Math.PI);
    if (cur.transType === 'light-bloom') {
      dc.fillStyle = 'rgba(246, 247, 244, ' + (peak * 0.42).toFixed(3) + ')';
      dc.fillRect(0, 0, W, H);
    } else if (cur.transType === 'dark-cut') {
      dc.fillStyle = 'rgba(13, 25, 43, ' + (peak * 0.36).toFixed(3) + ')';
      dc.fillRect(0, 0, W, H);
    }
  } else {
    drawShot(curImg, cur, t, 1.0);
  }

  // Opening celadon fade-in (0.35s)
  if (t < ${START} + 0.35) {
    const a = 1 - smoothstep(${START}, ${START} + 0.35, t);
    dc.fillStyle = 'rgba(244, 246, 242, ' + a.toFixed(3) + ')';
    dc.fillRect(0, 0, W, H);
  }

  drawLyrics(t);

  // Closing luminous paper fade-out (last 1.1s)
  if (t > ${END} - 1.10) {
    const a = smoothstep(${END} - 1.10, ${END}, t);
    dc.fillStyle = 'rgba(244, 246, 242, ' + a.toFixed(3) + ')';
    dc.fillRect(0, 0, W, H);
  }
};

document.fonts.ready.then(() => { window.__DEMO_READY__ = true; });
</script>
</body>
</html>`;
}

async function main() {
  const t0 = performance.now();
  fs.mkdirSync(CACHE_CLIPS, { recursive: true });
  fs.mkdirSync(FRAMES_DIR, { recursive: true });
  for (const f of fs.readdirSync(FRAMES_DIR)) {
    if (/^frame_\d{6}\.png$/.test(f)) fs.unlinkSync(path.join(FRAMES_DIR, f));
  }

  const shotCounts = SHOTS.map(extractShotFrames);
  const htmlPath = path.join(PROJECT, '.demo_cinema.html');
  fs.writeFileSync(htmlPath, buildHtml(shotCounts), 'utf8');

  const server = createStaticServer(ROOT);
  let browser;
  try {
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(0, '127.0.0.1', resolve);
    });
    browser = await puppeteer.launch({
      headless: 'shell',
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    const page = await browser.newPage();
    await page.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 1 });
    await page.goto(`http://127.0.0.1:${server.address().port}/projects/nayibie/.demo_cinema.html`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__DEMO_READY__, { timeout: 30000 });

    for (let i = 0; i < TOTAL_FRAMES; i++) {
      const t = START + i / FPS;
      await page.evaluate((ts) => window.renderAt(ts), t);
      const fname = path.join(FRAMES_DIR, 'frame_' + String(i).padStart(6, '0') + '.png');
      await page.screenshot({ type: 'png', path: fname, optimizeForSpeed: true });
      if ((i + 1) % 72 === 0 || i + 1 === TOTAL_FRAMES) {
        console.log(`Rendered ${i + 1}/${TOTAL_FRAMES}`);
      }
    }
  } finally {
    if (browser) await browser.close();
    server.close();
    if (fs.existsSync(htmlPath)) fs.unlinkSync(htmlPath);
  }

  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  execFileSync('ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-nostdin', '-y',
    '-framerate', String(FPS), '-start_number', '0',
    '-i', path.join(FRAMES_DIR, 'frame_%06d.png'),
    '-ss', String(START), '-t', String(DURATION), '-i', AUDIO,
    '-map', '0:v:0', '-map', '1:a:0',
    '-af', `afade=t=in:st=0:d=0.25,afade=t=out:st=${(DURATION - 1.1).toFixed(3)}:d=1.1`,
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17',
    '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart',
    OUT,
  ], { stdio: 'inherit', windowsHide: true });

  console.log(`Done: ${OUT} (${TOTAL_FRAMES} frames in ${((performance.now() - t0) / 1000).toFixed(1)}s)`);
}

main().catch((err) => { console.error(err); process.exitCode = 1; });
