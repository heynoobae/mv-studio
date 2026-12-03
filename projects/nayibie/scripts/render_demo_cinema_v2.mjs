import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';
import { createStaticServer } from '../../../engine/serve.mjs';

const PROJECT = fileURLToPath(new URL('../', import.meta.url));
const AUDIO = path.resolve(PROJECT, '../../那一别你眉轻抚/C.D,Cathy月月 - 那一别你眉轻抚.mp3');
const OUT = path.join(PROJECT, 'output', 'demo_cinema_29s_v2_720p.mp4');
const SHEET = path.join(PROJECT, '.previews', 'demo_v2_sheet.png');
const WIDTH = 1280, HEIGHT = 720, FPS = 24;
const START = 167.00, END = 196.50, TOTAL_FRAMES = Math.round((END - START) * FPS);
const LANDSCAPE_COMPLETE = 193.55;

const SHOTS = [
  {
    id: 's01_brow',
    file: 'clips/ch06_s2_a20c_to_a20d.mp4',
    start: 167.00, end: 170.55,
    srcStart: 1.15,
    zoomFrom: 1.00, zoomTo: 1.032, panXFrom: 0.0, panXTo: -0.005, panYFrom: 0.0, panYTo: -0.003,
    vignette: 0.08,
  },
  {
    id: 's02_butterflies',
    file: 'clips/ch08_s2_a25.mp4',
    start: 170.55, end: 173.15,
    srcStart: 1.00,
    zoomFrom: 1.01, zoomTo: 1.045, panXFrom: 0.0, panXTo: 0.0, panYFrom: 0.005, panYTo: -0.008,
    vignette: 0.16,
  },
  {
    id: 's03_corridor',
    file: 'clips/ch04_s3_g05_corridor.mp4',
    start: 173.15, end: 175.30,
    srcStart: 2.00,
    zoomFrom: 1.00, zoomTo: 1.032, panXFrom: -0.005, panXTo: 0.006, panYFrom: 0.0, panYTo: -0.003,
    vignette: 0.08,
  },
  {
    id: 's04_umbrella',
    file: 'clips/ch03_s3_g02_umbrella.mp4',
    start: 175.30, end: 176.95,
    srcStart: 2.50,
    zoomFrom: 1.032, zoomTo: 1.004, panXFrom: 0.004, panXTo: -0.004, panYFrom: 0.0, panYTo: 0.0,
    vignette: 0.08,
  },
  {
    id: 's05_gaze',
    file: 'clips/ch08_s5_a26c.mp4',
    start: 176.95, end: 179.12,
    srcStart: 1.20,
    zoomFrom: 1.00, zoomTo: 1.038, panXFrom: 0.0, panXTo: 0.0, panYFrom: 0.002, panYTo: -0.004,
    vignette: 0.18,
  },
  {
    id: 's06_moon_wide',
    file: 'clips/ch08_s1_a24.mp4',
    start: 179.12, end: 181.35,
    srcStart: 1.50,
    zoomFrom: 1.032, zoomTo: 1.00, panXFrom: 0.0, panXTo: 0.0, panYFrom: -0.004, panYTo: 0.004,
    vignette: 0.15,
  },
  {
    id: 's07_hand_reach',
    file: 'clips/ch09_s1_a24b.mp4',
    start: 181.35, end: 182.93,
    srcStart: 0.75,
    zoomFrom: 1.00, zoomTo: 1.035, panXFrom: -0.005, panXTo: 0.006, panYFrom: 0.0, panYTo: -0.003,
    vignette: 0.14,
  },
  {
    id: 's08_smile',
    file: 'clips/ch07_s1_a22_to_a22b.mp4',
    start: 182.93, end: 185.75,
    srcStart: 1.80,
    zoomFrom: 1.00, zoomTo: 1.028, panXFrom: 0.0, panXTo: -0.005, panYFrom: 0.002, panYTo: -0.002,
    vignette: 0.07,
  },
  {
    id: 's09_veil_mist',
    file: 'clips/ch05_s3_a19.mp4',
    start: 185.75, end: 187.48,
    srcStart: 1.80,
    flipX: true,
    zoomFrom: 1.10, zoomTo: 1.22, panXFrom: -0.02, panXTo: 0.025, panYFrom: 0.0, panYTo: 0.0,
    vignette: 0.16,
  },
  {
    id: 's10_petals_dissolve',
    file: 'clips/ch09_s2_a27_to_a27c.mp4',
    start: 187.48, end: 190.68,
    srcStart: 0.40,
    zoomFrom: 1.00, zoomTo: 1.036, panXFrom: -0.004, panXTo: 0.005, panYFrom: 0.0, panYTo: -0.003,
    vignette: 0.12,
  },
  {
    id: 's11_empty_ferry',
    file: 'clips/ch04_s1_g03_empty_ferry.mp4',
    start: 190.68, end: 196.50,
    srcStart: 0.60,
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
    theme: 'light', layout: 'vertical-right', anchorX: 0.85, anchorY: 0.13,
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
    start: 190.68, end: 196.50,
    theme: 'light', layout: 'split',
    seal: '千百度', sealAt: 192.62,
    segments: [
      { text: '千百度', at: 190.77, charAts: [190.77, 191.97, 192.47], x: 0.48, y: 0.45, size: 1.62, color: '#1f2d36', rot: -0.015 },
    ],
  },
];

function createLettering(W, H, LYRICS) {
  const S = W / 1920;
  function clamp(v, a = 0, b = 1) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function invLerp(a, b, v) { return clamp((v - a) / Math.max(1e-6, b - a)); }
  function smoothstep(a, b, v) { const x = invLerp(a, b, v); return x * x * (3 - 2 * x); }
  function hexToRgb(hex) {
    const n = parseInt(hex.replace('#', ''), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function drawSeal(dc, x, y, size, text, alpha) {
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

  function drawLyrics(dc, t) {
    const baseSize = Math.round(H * 0.104);
    for (const lyric of LYRICS) {
      if (t < lyric.start || t > lyric.end) continue;
      const fadeIn = smoothstep(lyric.start, lyric.start + 0.14, t);
      const finale = lyric.seal === '千百度';
      const fadeOut = finale ? 1 : 1 - smoothstep(lyric.end - 0.22, lyric.end, t);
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
          const settle = smoothstep(192.37, 192.80, t);
          const x = W * (finale ? lerp(0.31, seg.x, settle) : seg.x ?? 0.5);
          const y = H * (finale ? lerp(0.44, seg.y, settle) : seg.y ?? 0.4);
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
          // A translucent first impression spreads into the paper before the nib resolves.
          const wet = 1 - smoothstep(cStart, cStart + 0.23, t);
          if (wet > 0.01) {
            dc.save();
            dc.shadowColor = seg.color;
            dc.shadowBlur = (5 + 13 * wet) * S;
            dc.fillStyle = 'rgba(' + r + ',' + g + ',' + b + ',' + (0.18 * wet * cIn * fade) + ')';
            dc.fillText(ch, x, y);
            dc.restore();
          }
          dc.shadowBlur = (isDark ? 4 : 2) * S + wet * 7 * S;
          dc.fillStyle = 'rgba(' + r + ',' + g + ',' + b + ',' + (fade * cIn * 0.96).toFixed(3) + ')';
          dc.fillText(ch, x, y);
        });
        dc.restore();
      });

      if (lyric.seal && lyric.sealAt) {
        const sIn = t < lyric.sealAt ? 0 : (finale ? 0.36 : 0) + (finale ? 0.64 : 1) * smoothstep(lyric.sealAt, lyric.sealAt + 0.24, t);
        if (sIn > 0.01) {
          drawSeal(dc, sealX, sealY, sealSize, lyric.seal, fade * sIn * 0.92);
        }
      }
      dc.restore();
    }
  }
  return drawLyrics;
}


// Airborne pigment and light are painted separately to preserve screen blending on the footage.
function createAtmosphere(W, H) {
  const TAU = 2 * Math.PI, scale = W / 1280;
  const wrap = x => x - Math.floor(x);
  function rng(seed) {
    let n = seed >>> 0;
    return () => ((n = (Math.imul(1664525, n) + 1013904223) >>> 0) / 4294967296);
  }
  function surface(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }
  function rgb(hex) {
    const str = hex.slice(1);
    const n = parseInt(str.length === 3 ? [...str].map(c => c + c).join('') : str, 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  }
  function tint(hex, goal, mix, alpha) {
    const c = rgb(hex).map((v,i) => Math.round(v + (goal[i] - v) * mix));
    return 'rgba(' + c.join(',') + ',' + alpha + ')';
  }

  const petals = new Map();
  function petalStamp(color, soft) {
    const key = color + '/' + soft;
    if (petals.has(key)) return petals.get(key);
    const stamp = surface(128, 128), p = stamp.getContext('2d');
    const rand = rng(0x46dfad ^ parseInt(color.slice(1), 16));
    const tilt = (rand() - 0.5) * 5, cream = [255, 230, 214], wine = [95, 33, 59];
    p.save(); p.translate(64, 64);
    p.beginPath();
    p.moveTo(-49, 8);
    p.bezierCurveTo(-33, -2, -22, -28 + tilt, 7, -25);
    p.bezierCurveTo(22, -27, 25, -20, 30, -16);
    p.bezierCurveTo(35, -15, 43, -20, 47, -11 + tilt);
    p.bezierCurveTo(53, 4, 32, 22, 6, 24);
    p.bezierCurveTo(-15, 26, -30, 12 + tilt, -49, 8);
    p.clip();
    const wash = p.createLinearGradient(-26, 27, 20, -32);
    wash.addColorStop(0, tint(color, wine, .50, .93));
    wash.addColorStop(.36, tint(color, wine, .12, .84));
    wash.addColorStop(.7, tint(color, cream, .16, .80));
    wash.addColorStop(1, tint(color, cream, .72, .75));
    p.fillStyle = wash; p.fillRect(-54,-40,110,80);
    p.strokeStyle = tint(color, cream, .64, .32); p.lineWidth = 1.2;
    p.beginPath(); p.moveTo(-42, 9); p.bezierCurveTo(-15, 10, 6, 2, 32, -12); p.stroke();
    for (let k = 0; k < 530; k++) {
      p.fillStyle = k % 3 ? tint(color, cream, .8, .10) : tint(color, wine, .8, .14);
      const d = .4 + rand() * 1.5;
      p.fillRect(-50 + rand() * 100, -29 + rand() * 57, d, d * .7);
    }
    p.restore();
    if (!soft) { petals.set(key, stamp); return stamp; }
    const blur = surface(128,128), b = blur.getContext('2d');
    b.filter = 'blur(7px)'; b.drawImage(stamp, 0, 0);
    b.filter = 'blur(3px)'; b.globalAlpha = .37; b.drawImage(stamp, 0, 0);
    // The wash fades radially long before it reaches its rectangular atlas border.
    b.filter = 'none'; b.globalAlpha = 1; b.globalCompositeOperation = 'destination-in';
    const edge = b.createRadialGradient(63,63,18,63,63,64);
    edge.addColorStop(0,'#fff'); edge.addColorStop(.77,'rgba(255,255,255,.86)'); edge.addColorStop(1,'transparent');
    b.fillStyle = edge; b.fillRect(0,0,128,128);
    petals.set(key, blur); return blur;
  }
  function petal(dc, x, y, size, angle, flip, color, soft = false) {
    const stamp = petalStamp(color, soft), side = size * 1.28;
    dc.save(); dc.translate(x,y); dc.rotate(angle);
    dc.scale(1, (flip < 0 ? -1 : 1) * Math.max(.07, Math.abs(flip)));
    dc.drawImage(stamp, -side / 2, -side / 2, side, side);
    dc.restore();
  }

  const wings = new Map();
  function wingStamp(color) {
    if (wings.has(color)) return wings.get(color);
    const pic = surface(68, 88), p = pic.getContext('2d');
    p.translate(3,46);
    const glow = p.createRadialGradient(9,-2,2,32,-7,42);
    glow.addColorStop(0,tint(color,[126,85,67],.62,.89));
    glow.addColorStop(.54,tint(color,[255,225,151],.25,.97));
    glow.addColorStop(1,tint(color,[255,250,224],.69,.90));
    p.fillStyle = glow;
    p.beginPath(); p.moveTo(0,4); p.bezierCurveTo(4,-12,15,-31,50,-39);
    p.bezierCurveTo(60,-40,59,-20,44,-7); p.bezierCurveTo(33,2,14,5,0,4); p.fill();
    p.beginPath(); p.moveTo(1,5); p.bezierCurveTo(15,0,34,-1,40,6);
    p.bezierCurveTo(49,19,32,24,29,29); p.bezierCurveTo(23,32,21,24,16,24);
    p.bezierCurveTo(9,24,5,14,1,5); p.fill();
    p.lineWidth = 1; p.strokeStyle = tint(color,[108,75,48],.56,.64);
    for (const [x,y] of [[49,-35],[51,-25],[39,-11],[34,8],[28,20]]) {
      p.beginPath(); p.moveTo(1,5); p.quadraticCurveTo(x*.55,y*.64,x,y); p.stroke();
    }
    wings.set(color,pic); return pic;
  }
  function butterfly(dc,x,y,size,phase,color) {
    const stamp = wingStamp(color), s = size / 116;
    dc.save(); dc.translate(x,y); dc.rotate(-.32 + .24 * Math.sin(phase * .23));
    dc.scale(s,s);
    const opening = .19 + .81 * (.5 + .5 * Math.cos(phase));
    for (const sign of [-1,1]) {
      dc.save(); dc.scale(sign * opening, 1);
      dc.drawImage(stamp, -3, -46); dc.restore();
    }
    dc.fillStyle = tint(color,[104,73,46],.57,.94);
    dc.beginPath(); dc.ellipse(0,-1,2.1,12,-.06,0,TAU); dc.fill();
    dc.restore();
  }
  const mote = surface(72,72), mg = mote.getContext('2d');
  const grain = mg.createRadialGradient(36,36,.2,36,36,35);
  for (const [p,col] of [[0,'#fff8d7'],[.11,'#ffdf92'],[.24,'rgba(253,208,128,.68)'],[.46,'rgba(247,189,110,.22)'],[.77,'rgba(246,202,125,.06)'],[1,'transparent']]) grain.addColorStop(p,col);
  mg.fillStyle = grain; mg.fillRect(0,0,72,72);
  function dust(dc,x,y,r,alpha) {
    dc.save(); dc.globalAlpha *= Math.max(0, Math.min(1,alpha));
    dc.drawImage(mote,x-r,y-r,2*r,2*r); dc.restore();
  }

  function sampledTexture(w,h,hex,density) {
    const c = surface(w,h), d = c.getContext('2d'), pix = d.createImageData(w,h), channels = rgb(hex);
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) {
      const k=(j*w+i)*4, a=Math.max(0,Math.min(1,density((i+.5)/w,(j+.5)/h)));
      pix.data[k]=channels[0]; pix.data[k+1]=channels[1]; pix.data[k+2]=channels[2]; pix.data[k+3]=Math.round(a*255);
    }
    d.putImageData(pix,0,0); return c;
  }
  function beamProfile(u,v) {
    const width=.09+.105*v;
    const d=(u-.36-.20*v)/width;
    const narrow = .20 * Math.exp(-Math.pow((d+.42)*2.3,2));
    return Math.exp(-d*d*1.66)*(.78-.30*v) + narrow*(1-v);
  }
  function mistProfile(u,v) {
    const x=(u-.5)*2, y=(v-.48)*2;
    const edge = Math.pow(Math.max(0,1-x*x),2)*Math.pow(Math.max(0,1-y*y),2);
    const swell = .19*Math.sin(4.2*x + .6)+.08*Math.sin(8*x - 1.8);
    return edge*Math.exp(-Math.pow((y-swell)*2.2,2))*(.72+.17*Math.cos(7*x+2.3*y)+.08*Math.sin(11*x-3*y));
  }
  const shafts = ['#ffedda','#ffe1c0','#e9f5ff','#c2e7e9'].map(c=>sampledTexture(128,180,c,beamProfile));
  const fog = ['#e7eeed','#8bb7ca','#70a8bf'].map(c=>sampledTexture(216,84,c,mistProfile));
  const bokeh = sampledTexture(96,96,'#ffdcac',(u,v)=>{
    const r = 2*Math.hypot(u-.5,v-.5);
    return Math.pow(Math.max(0,1-r*r),3)*(.68+.24*Math.exp(-Math.pow((r-.42)*4,2)));
  });

  // Coordinates were measured on the eleven Flow shots. The ninth is in final mirrored camera space.
  const faces = [
    [[.655,.416,.146,.285]], [[.47,.53,.087,.153]], [[.292,.26,.073,.135],[.502,.38,.074,.145]],
    [[.30,.36,.085,.155],[.439,.48,.08,.15]], [[.410,.545,.135,.225],[.650,.561,.137,.219]],
    [[.49,.44,.057,.10],[.791,.34,.052,.095]], [[.321,.49,.135,.131]],
    [[.421,.415,.15,.239]], [[.644,.381,.129,.235]], [[.280,.375,.063,.111]], [[.694,.539,.042,.096]],
  ];
  const starts = [167,170.55,173.15,175.30,176.95,179.12,181.35,182.93,185.75,187.48,190.68];
  const nights = [false,true,false,false,true,true,true,false,true,true,false];
  const protect = surface(128,128), pd = protect.getContext('2d');
  const fg = pd.createRadialGradient(64,64,0,64,64,64);
  fg.addColorStop(0,'#000'); fg.addColorStop(.74,'#000'); fg.addColorStop(1,'transparent');
  pd.fillStyle = fg; pd.fillRect(0,0,128,128);
  const dayPetals = ['#d88586','#bf6472','#e4aaa7','#c76e75','#daa09b'];
  const redPetals = ['#bd4e5b','#cf6270','#a84154','#de8190','#b84a58'];
  const lights = surface(W,H), pigments = surface(W,H);
  const ld = lights.getContext('2d'), cd = pigments.getContext('2d');
  const scenes = starts.map((_,id) => {
    const pick = rng(0x83b0f016 + 997*id);
    const row = () => ({x:pick(),y:pick(),p:pick()*TAU,s:pick(),v:pick(),u:pick()});
    const rows = n => Array.from({length:n},row);
    return {beams:rows(2+id%2), flecks:rows(nights[id]?36+id%9:22),
      leaves:rows(nights[id]?15+id%4:13+id%4), wings:rows(3+(id===4?1:0)),
      near:rows(3), rain:id===3?rows(45):[]};
  });
  function draw(dc,shotId,absoluteT) {
    const j=Number(shotId.slice(1,3))-1, t=absoluteT-starts[j], n=nights[j], sc=scenes[j];
    // At the beat peak the luminosity rises by seven percent, with no camera component.
    const beat = 1+.07 * Math.pow(.5+.5*Math.cos(TAU*(absoluteT-.37)/.75),7);
    ld.clearRect(0,0,W,H); cd.clearRect(0,0,W,H);
    ld.save(); cd.save();
    sc.beams.forEach((b,i)=>{
      const x=((i+.20)/sc.beams.length+.11*(b.x-.5)+.028*Math.sin(t*.45+b.p))*W;
      ld.globalAlpha=(n?.087+.040*b.s:.064+.032*b.s)*beat;
      ld.drawImage(shafts[(n?2:0)+i%2],x-.38*W,-.05*H,.83*W,1.12*H);
    });
    for(let i=0;i<3;i++) {
      const b=sc.beams[i%sc.beams.length];
      const x=(i*.50-.21+.045*Math.sin(t*(.41+i*.08)+b.p))*W;
      const y=(i===1?.80:.68)+.043*Math.sin(.56*t+b.p);
      cd.globalAlpha=n?.27-i*.035:.125-i*.012;
      cd.drawImage(fog[n?1+i%2:0],x-.14*W,y*H,.88*W,.35*H);
    }
    ld.globalAlpha=1;
    sc.flecks.forEach(b=>{
      const x=wrap(b.x+.015*t+.012*Math.sin(t*.6+b.p))*W;
      const y=wrap(b.y-t*(.022+.028*b.s))*H;
      const shimmer=.53+.47*Math.pow(.5+.5*Math.cos(t*(1.65+b.s)+b.p),2);
      dust(ld,x,y,(n?2.4+5.9*b.v:1.8+4.1*b.v)*scale,(n?.81:.58)*shimmer*beat);
    });
    const butterflies = j===1 || j===4 || j===5;
    const petalsActive = !n || j===6 || j===8 || j===9;
    if(petalsActive) {
      const colors=n?redPetals:dayPetals;
      sc.leaves.forEach((b,i)=>{
        const x=(wrap(b.x+t*(n?.041:.024)+.016*Math.sin(t*.9+b.p))*1.1-.05)*W;
        const y=(wrap(b.y+t*(.037+.041*b.s)+.014*Math.sin(t*1.1+b.p))*1.1-.05)*H;
        cd.globalAlpha = (n?.53:.45)+.20*b.u;
        petal(cd,x,y,(6+12*b.v)*scale,-.4+b.p+.47*t+.38*Math.sin(t*1.3+b.p),Math.sin(t*(1.13+.76*b.u)+b.p),colors[i%colors.length]);
      });
    }
    if(butterflies) sc.wings.forEach((b,i)=>{
      const x=(.10+.78*b.x+.039*Math.sin(t*.78+b.p)+.012*t)*W;
      const y=(.16+.63*b.y+.035*Math.cos(t*1.11+b.p)-.012*t)*H;
      const size=(13+13*b.v)*scale;
      cd.globalAlpha=.82;
      dust(ld,x,y,size*.73,.39*beat);
      butterfly(cd,x,y,size,t*(7.1+1.7*b.s)+b.p,i%2?'#f3c87f':'#edbf72');
    });
    // The falling silver filaments occupy the exposed sky beside the canopy.
    if (sc.rain.length) {
      cd.lineCap='round'; cd.lineWidth=.77*scale;
      sc.rain.forEach(b=>{
        const left=b.x<.23, travel=wrap(b.y+t*(.83+.42*b.v));
        const x=(left ? b.x*.62 : .652+(b.x-.23)*.55)*W-travel*.041*W;
        const y=(travel*1.12-.06)*H;
        const len=(11+18*b.v)*scale;
        cd.globalAlpha=.10+.12*b.s; cd.strokeStyle='#aebdcb'; cd.beginPath();
        cd.moveTo(x,y); cd.lineTo(x-len*.20,y+len); cd.stroke();
      });
    }
    // Edge trajectories use the same lateral motion clock as midground particles at 2.2x.
    sc.near.forEach((b,i)=>{
      const nearT=t*2.2;
      const x=(wrap((i+.23+.49*b.x)/3+nearT*(n?.041:.024))*1.18-.09)*W;
      const y=(i%2?.050+.030*Math.sin(nearT*.5+b.p):.935+.041*Math.sin(nearT*.5+b.p))*H;
      const size=(32+40*b.v)*scale;
      if(i===1 || (n&&i===2)) {
        ld.globalAlpha=(n?.205:.17)*(.87+.13*Math.cos(nearT*.24+b.p));
        ld.drawImage(bokeh,x-size/2,y-size/2,size,size);
      } else {
        cd.globalAlpha=n?.32:.27;
        petal(cd,x,y,size,b.p+nearT*.19,.81+.14*Math.cos(nearT*.31+b.p),n?'#ae6373':'#da9a97',true);
      }
    });
    ld.restore(); cd.restore();
    for(const layer of [ld,cd]) {
      layer.save(); layer.globalCompositeOperation='destination-out';
      for(const [cx,cy,rx,ry] of faces[j]) layer.drawImage(protect,(cx-rx)*W,(cy-ry)*H,2*rx*W,2*ry*H);
      layer.restore();
    }
    dc.save(); dc.globalCompositeOperation='screen'; dc.drawImage(lights,0,0);
    dc.globalCompositeOperation='source-over'; dc.drawImage(pigments,0,0); dc.restore();
  }
  return { draw, petal, butterfly, dust };
}

// Each transition runs over a single uninterrupted source frame at its editorial cut.
function createTransitions(W, H, atmos) {
  const unit = W / 1280;
  const tau = Math.PI * 2;
  const events = [
    [170.55, 0.32, 'moonlight-flare'], [173.15, 0.38, 'petal-storm'],
    [175.30, 0.26, 'whip-zoom'], [176.95, 0.42, 'ink-wash-wipe'],
    [179.12, 0.34, 'mist-veil-sweep'], [181.35, 0.26, 'whip-zoom'],
    [182.93, 0.32, 'moonlight-flare'], [185.75, 0.34, 'mist-veil-sweep'],
    [187.48, 0.38, 'petal-storm'], [190.68, 0.24, 'ferry-bloom'],
  ];
  const clamp01 = x => Math.max(0, Math.min(1, x));
  const smooth = x => { const v = clamp01(x); return v * v * (3 - 2 * v); };
  const range = (lo, hi) => lo + (hi - lo) * random();
  let seed = 0x32b797a1;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function surface(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }
  const noiseLut = Float32Array.from({length: 256 * 256}, () => random() - 0.5);
  function noise(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const dx = smooth(x - ix), dy = smooth(y - iy);
    const a = ((iy & 255) << 8), b = (((iy + 1) & 255) << 8);
    const c = ix & 255, d = (ix + 1) & 255;
    const top = noiseLut[a + c] * (1 - dx) + noiseLut[a + d] * dx;
    return top * (1 - dy) + (noiseLut[b + c] * (1 - dx) + noiseLut[b + d] * dx) * dy;
  }
  function glow(dc, x, y, rx, ry, angle, rgb, alpha) {
    dc.save();
    dc.translate(x, y); dc.rotate(angle); dc.scale(rx, ry);
    const g = dc.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (const [r, a] of [[0, 1], [.26, .78], [.53, .35], [.78, .08], [1, 0]]) {
      g.addColorStop(r, 'rgba(' + rgb + ',' + alpha * a + ')');
    }
    dc.fillStyle = g; dc.fillRect(-1, -1, 2, 2);
    dc.restore();
  }
  const sparks = Array.from({length: 18}, () => ({
    dx: range(-.17, .17), y: range(-.04, 1.04), size: range(5, 25),
    speed: range(.90, 1.12), alpha: range(.28, .74),
  }));
  const flareCanvas = surface(W, H), flareDC = flareCanvas.getContext('2d');
  function moonlight(output, p, variant) {
    const dc = flareDC; dc.clearRect(0, 0, W, H);
    const e = Math.sin(Math.PI * p);
    const x = W * (-.36 + 1.72 * p);
    dc.save(); dc.globalCompositeOperation = 'screen';
    const slope = .35;
    // Modulate the whole optical pass together so the peak plate opacity stays at .58.
    glow(dc, x, H * .48, W * .37, H * 1.55, slope, '238,185,122', .86);
    glow(dc, x - W * .043, H * .38, W * .103, H * 1.2, slope, '247,226,197', .86);
    glow(dc, x + W * .072, H * .46, W * .20, H * 1.35, slope, '233,199,166', .30);
    for (const s of sparks) {
      const y = (variant ? 1 - s.y : s.y) * H;
      const sx = x + ((p - .5) * (s.speed - 1) + s.dx) * W - (y - H * .48) * Math.tan(slope);
      glow(dc, sx, y + (p - .5) * H * .12, s.size * unit * 1.35, s.size * unit, -.3, '250,213,150', s.alpha);
    }
    dc.restore();
    output.save(); output.globalCompositeOperation = 'screen'; output.globalAlpha *= .58 * e;
    output.drawImage(flareCanvas, 0, 0); output.restore();
  }
  const palette = ['#c44452', '#a33150', '#d76470', '#e09093', '#b74758', '#e79699', '#b43745'];
  const petals = [];
  for (const [depth, count, lo, hi] of [[0, 95, 4.5, 11], [1, 86, 14, 26], [2, 54, 36, 78]]) {
    for (let i = 0; i < count; i++) {
      petals.push({depth, size: range(lo, hi), x: range(-.12, 1.15), y: range(-.48, .48),
        phase: range(0, tau), spin: range(2.2, 8.1) * (random() < .47 ? -1 : 1),
        a: range(.54, .90), color: palette[Math.floor(random() * palette.length)]});
    }
  }
  const stormGold = Array.from({length: 55}, () => ({
    x: range(-.03, 1.04), y: range(-.30, .30), phase: range(0, tau), r: range(.65, 2.3),
  }));
  function storm(dc, p, variant) {
    const e = Math.sin(p * Math.PI);
    for (const k of petals) {
      const velocity = 1.13 + k.depth * .43;
      const x = k.x + (p - .5) * velocity;
      const pathY = .77 - .48 * x + .10 * Math.sin(x * 4.5 + variant * .72);
      const y = pathY + k.y + .068 * Math.sin(p * 4.0 + k.phase) + .007 * k.depth * Math.cos(k.phase + p * 3);
      if (x < -.08 || x > 1.08 || y < -.14 || y > 1.14) continue;
      const angle = -.3 + k.phase + p * k.spin;
      const flip = Math.cos(k.phase * 1.6 + p * k.spin * 1.35);
      dc.save(); dc.globalAlpha *= e * k.a * (.57 + k.depth * .17);
      atmos.petal(dc, W * x, H * y, k.size * unit, angle, flip, k.color, k.depth === 2);
      dc.restore();
    }
    for (const s of stormGold) {
      const x = s.x + (p - .5) * 1.58;
      const y = .77 - .48 * x + .1 * Math.sin(4.5 * x) + s.y + .04 * Math.cos(p * 4 + s.phase);
      atmos.dust(dc, W * x, H * y, s.r * unit, e * .74);
    }
  }
  // The paper remembers where water first reaches each fibre. Seven differently shaped
  // contact points coalesce, with a soft capillary fringe and local pigment granulation.
  const mw = Math.ceil(W * .42), mh = Math.ceil(H * .42);
  const fieldCanvas = surface(mw, mh), fieldDC = fieldCanvas.getContext('2d');
  const edgeCanvas = surface(mw, mh), edgeDC = edgeCanvas.getContext('2d');
  const fieldPixels = fieldDC.createImageData(mw, mh), edgePixels = edgeDC.createImageData(mw, mh);
  const paper = surface(W, H), paperDC = paper.getContext('2d');
  function inkField(ferry) {
    const contacts = ferry ? [
      [.46,.44,.43,.32,.0], [.20,.24,.25,.48,.105], [.74,.67,.39,.26,.15],
      [.03,.83,.35,.24,.22], [.87,.32,.27,.43,.18], [.57,.95,.23,.36,.24], [.67,.03,.28,.20,.22],
    ] : [
      [.32,.42,.39,.37,.0], [.68,.65,.44,.27,.085], [.08,.79,.26,.39,.12],
      [.80,.19,.31,.38,.14], [.2,.06,.32,.21,.23], [.93,.84,.25,.31,.19], [.46,.91,.28,.22,.15],
    ];
    const arrival = new Float32Array(mw * mh), pigment = new Float32Array(arrival.length);
    let lo = Infinity, hi = -Infinity;
    for (let y = 0, k = 0; y < mh; y++) for (let x = 0; x < mw; x++, k++) {
      const u = x / (mw - 1), v = y / (mh - 1);
      const broad = noise(7.2 * u + 8, 6.1 * v);
      const fine = noise(29 * u, 24 * v) + .45 * noise(62 * u, 51 * v);
      const du = .074 * broad + .019 * noise(11 * u, 11 * v + 30);
      const dv = .072 * noise(5 * u + 20, v * 5) + .016 * fine;
      let first = Infinity;
      for (let i = 0; i < contacts.length; i++) {
        const [cx, cy, rx, ry, phase] = contacts[i];
        const dx = (u + du - cx) / rx, dy = (v + dv - cy) / ry;
        const angle = Math.atan2(dy, dx);
        const shape = 1 + .14 * Math.sin(angle * 3 + 1.7 * i) + .075 * Math.sin(angle * 5 - i);
        first = Math.min(first, phase + Math.hypot(dx, dy) * shape);
      }
      const value = first + .052 * fine + .012 * noise(u * 130, v * 114);
      arrival[k] = value; lo = Math.min(lo, value); hi = Math.max(hi, value);
      pigment[k] = clamp01(.5 + .62 * broad + .19 * fine + .10 * noise(u * 170, v * 125));
    }
    for (let k = 0; k < arrival.length; k++) arrival[k] = .025 + .945 * (arrival[k] - lo) / (hi - lo);
    return {arrival, pigment};
  }
  const nightInk = inkField(false), paperInk = inkField(true);
  function drawWater(dc, field, front, opacity, isPaper, scene) {
    const image = fieldPixels.data, edge = edgePixels.data;
    for (let k = 0, i = 0; k < field.arrival.length; k++, i += 4) {
      const depth = front - field.arrival[k], grain = field.pigment[k];
      const coverage = smooth((depth + .028) / .105);
      const rim = Math.exp(-Math.pow((depth - .014) / .041, 2));
      if (isPaper) {
        image[i] = 255; image[i + 1] = 255; image[i + 2] = 255;
        image[i + 3] = Math.round(255 * coverage);
        edge[i] = 197 + 41 * grain; edge[i + 1] = 227 + 17 * grain; edge[i + 2] = 224 + 18 * grain;
        edge[i + 3] = Math.round(182 * rim * (.68 + grain * .32) * opacity);
      } else {
        image[i] = 15 + (grain - .5) * 16 + rim * 17;
        image[i + 1] = 34 + (grain - .5) * 22 + rim * 25;
        image[i + 2] = 56 + (grain - .5) * 24 + rim * 24;
        image[i + 3] = Math.round(255 * (.88 + .12 * grain) * coverage * opacity);
      }
    }
    fieldDC.putImageData(fieldPixels, 0, 0);
    if (!isPaper) { dc.drawImage(fieldCanvas, 0, 0, W, H); return; }
    edgeDC.putImageData(edgePixels, 0, 0);
    paperDC.clearRect(0, 0, W, H);
    paperDC.drawImage(scene, 0, 0, W, H);
    paperDC.save(); paperDC.globalCompositeOperation = 'destination-in';
    paperDC.drawImage(fieldCanvas, 0, 0, W, H); paperDC.restore();
    dc.drawImage(paper, 0, 0); dc.drawImage(edgeCanvas, 0, 0, W, H);
  }
  function mistLayer(index) {
    const w = 480, h = 128;
    const c = surface(w, h), ctx = c.getContext('2d'), data = ctx.createImageData(w, h);
    const colors = [[196,215,218],[214,224,220],[211,202,206]];
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
      const u = x / w, v = y / h;
      const phase = index * 1.75;
      const n = noise(u * 8 + phase, v * 4 + phase);
      const midline = .48 + .15 * Math.sin(7 * u + phase) + .07 * Math.sin(15 * u - phase) + .15 * n;
      const radius = .18 + .064 * Math.cos(u * 11 + phase) + .07 * n;
      const body = Math.exp(-Math.pow((v - midline) / radius, 2) * .63);
      const end = smooth(u / .19) * smooth((1-u) / .18) * smooth(v / .14) * smooth((1-v) / .14);
      const fiber = noise(u * 22 + index, v * 14);
      const thread = Math.exp(-Math.pow((v - midline - .11 - .035 * Math.sin(16*u)) / .033, 2));
      const pigment = .65 + .33 * n + .16 * fiber;
      for (let j = 0; j < 3; j++) data.data[i+j] = colors[index][j] + n * 21 + fiber * 7;
      if (index === 2) {
        data.data[i] += 16 * thread;
        data.data[i+1] -= 32 * thread;
        data.data[i+2] -= 17 * thread;
      }
      data.data[i+3] = Math.round(255 * clamp01(body * pigment + .08 * thread) * end);
    }
    ctx.putImageData(data, 0, 0); return c;
  }
  const mists = [0, 1, 2].map(mistLayer);
  function mist(dc, p, variant) {
    for (let i = 0; i < 3; i++) {
      const direction = variant ? -1 : 1;
      const velocity = 1.44 + .30 * i;
      const x = (.5 + (p - .5) * velocity * direction + (i - 1) * .12) * W;
      const y = (.23 + i * .24 + (p - .5) * (.11 + .03*i)) * H;
      dc.save(); dc.translate(x,y); dc.rotate(-.12 + i * .047);
      dc.globalAlpha *= Math.sin(p * Math.PI) * (.62 + i * .05);
      dc.drawImage(mists[i], -.75 * W, -.27 * H, W * 1.50, H * .54); dc.restore();
    }
  }
  function camera(t) {
    for (const cut of [175.30, 181.35]) {
      const delta = t - cut;
      if (delta >= -.18 && delta < 0) return .09 * Math.pow(clamp01(1 + delta / .18), 2);
      if (delta >= 0 && delta < .22) return .08 * Math.pow(1 - delta / .22, 3);
    }
    return 0;
  }
  function draw(dc, t) {
    for (const [cut, duration, name] of events) {
      const p = (t - cut) / duration + .5;
      if (p <= 0 || p >= 1) continue;
      const e = Math.sin(Math.PI * p);
      if (name === 'moonlight-flare') moonlight(dc, p, cut > 180);
      if (name === 'petal-storm') storm(dc, p, cut > 180 ? 1 : 0);
      if (name === 'mist-veil-sweep') mist(dc, p, cut > 180);
      if (name === 'ink-wash-wipe') {
        const progress = p < .5 ? smooth(p * 2) : smooth((1-p) * 2);
        drawWater(dc, nightInk, progress * 1.10 - .04, smooth(progress * 4), false);
      }
      if (name === 'whip-zoom' || name === 'ferry-bloom') {
        dc.save(); dc.globalCompositeOperation = 'screen';
        if (name === 'whip-zoom') {
          glow(dc, W * (.27 + .56 * p), H * .39, W * .45, H * .15, -.23, '223,217,192', e * .115);
        } else {
          glow(dc, W * (.24 + .51 * p), H * (.44 - .07 * p), W * .79, H * .81, -.24, '230,224,208', e * .52);
        }
        dc.restore();
      }
    }
  }
  function reveal(dc, landscapeCanvas, t) {
    if (t < 192.37) return;
    if (t >= 193.55) { dc.drawImage(landscapeCanvas, 0, 0, W, H); return; }
    const p = (t - 192.37) / 1.18;
    // Quick opening in the calligraphic space. Paper continues wicking at the outer banks.
    const advance = 1 - Math.pow(1 - p, 2.35);
    drawWater(dc, paperInk, -.045 + 1.105 * advance, smooth(p * 18) * smooth((1-p) * 8), true, landscapeCanvas);
  }
  return {camera, draw, reveal};
}

// Hold the song's hand-painted mountains in the middle distance. The paper,
// moving washes, water and subjects are separate time-driven planes.
function createLandscape(W, H, atmos, mountainImage) {
  const TAU = Math.PI * 2;
  const unit = W / 1280;
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const ease = (x) => { const n = clamp(x); return n * n * (3 - 2 * n); };
  const wrap = (v, n) => ((v % n) + n) % n;
  function makeCanvas(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }
  function random(seed) {
    let state = seed >>> 0;
    return () => {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }
  const rng = random(0x20260529);
  const field = new Float32Array(128 * 128);
  for (let i = 0; i < field.length; i++) field[i] = rng();
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y);
    const u = ease(x - i), v = ease(y - j);
    const f = (dx, dy) => field[((j + dy) & 127) * 128 + ((i + dx) & 127)];
    return (f(0, 0) * (1 - u) + f(1, 0) * u) * (1 - v)
         + (f(0, 1) * (1 - u) + f(1, 1) * u) * v;
  }

  // Each stamp has low-frequency displaced lobes, wet rims and grain.
  // Bake pigment density once so it travels with the wash and never flickers.
  function wash(rgb, offset) {
    const w = 448, h = 220;
    const c = makeCanvas(w, h), b = c.getContext('2d');
    const pix = b.createImageData(w, h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const x = (i + 0.5) / w, y = (j + 0.5) / h;
        const wide = noise(x * 4 + offset, y * 3 + 6);
        const mids = noise(x * 12 + offset, y * 8);
        const flecks = noise(x * 34 + offset, y * 20);
        const dx = (x - 0.50) * 2.19;
        const dy = (y - 0.49 - 0.065 * Math.sin(x * 8 + offset)) * 2.36;
        const distance = Math.hypot(dx, dy) + (wide - 0.5) * 0.36 + (mids - 0.5) * 0.105;
        const edge = 1 - ease((distance - 0.50) / 0.50);
        const bloom = Math.exp(-Math.pow((distance - 0.76 - (mids - 0.5) * 0.1) / 0.12, 2));
        const granule = (rng() - 0.5) * 0.06;
        const density = edge * (0.43 + wide * 0.31 + mids * 0.14 + flecks * 0.09 + granule)
                      + bloom * edge * 0.20;
        const k = (i + j * w) * 4;
        pix.data[k] = rgb[0]; pix.data[k + 1] = rgb[1]; pix.data[k + 2] = rgb[2];
        pix.data[k + 3] = Math.round(255 * density);
      }
    }
    b.putImageData(pix, 0, 0);
    return c;
  }

  const paper = makeCanvas(320, 256);
  const paperDc = paper.getContext('2d');
  const paperImage = paperDc.createImageData(paper.width, paper.height);
  for (let i = 0; i < paperImage.data.length; i += 4) {
    const pigment = rng() < 0.47 ? 48 : 255;
    paperImage.data[i] = pigment;
    paperImage.data[i + 1] = pigment;
    paperImage.data[i + 2] = pigment;
    paperImage.data[i + 3] = Math.round(1 + rng() * 9);
  }
  paperDc.putImageData(paperImage, 0, 0);
  for (let i = 0; i < 135; i++) {
    const x = rng() * paper.width, y = rng() * paper.height;
    paperDc.strokeStyle = i % 3 ? 'rgba(69,92,92,.045)' : 'rgba(255,254,245,.22)';
    paperDc.lineWidth = 0.35 + rng() * 0.45;
    paperDc.beginPath();
    paperDc.moveTo(x, y);
    paperDc.quadraticCurveTo(x + 3, y - 1, x + 2 + rng() * 8, y - 2 + rng() * 4);
    paperDc.stroke();
  }
  const paperPattern = paperDc.createPattern(paper, 'repeat');

  // The two mountains share the approved dawn-mist painting. Deckled upper
  // and lower masks dissolve its paper edges continuously into the new sky.
  function mountainPlate(rightBank) {
    const c = makeCanvas(W, H), b = c.getContext('2d');
    b.save();
    if (rightBank) {
      b.translate(W * 1.28, 0);
      b.scale(-1, 1);
      b.drawImage(mountainImage, 0, H * 0.06, W * 1.22, H * 1.03);
    } else {
      b.drawImage(mountainImage, -W * 0.035, H * 0.225, W * 1.08, H * 0.79);
    }
    b.restore();
    b.globalCompositeOperation = 'destination-in';
    const edge = b.createLinearGradient(0, 0, 0, H);
    const top = rightBank ? 0.25 : 0.32;
    for (const [v, a] of [[0,0],[top,0],[top + 0.12,1],[0.81,1],[0.94,0.55],[1,0.08]]) {
      edge.addColorStop(v, 'rgba(0,0,0,' + a + ')');
    }
    b.fillStyle = edge; b.fillRect(0, 0, W, H);
    if (rightBank) {
      const side = b.createLinearGradient(W * 0.60, 0, W * 0.95, 0);
      side.addColorStop(0,'transparent');
      side.addColorStop(0.52,'rgba(0,0,0,.28)');
      side.addColorStop(1,'black');
      b.fillStyle = side; b.fillRect(0, 0, W, H);
    }
    return c;
  }
  const ridges = [mountainPlate(false), mountainPlate(true)];
  const cloudSprites = [
    wash([130,190,191], 7), wash([251,252,244], 19), wash([232,203,155], 31),
    wash([164,206,200], 48), wash([220,235,229], 60)
  ];
  // x/y, extent, opacity, pigment, a unique phase and direction of drift.
  const clouds = [
    [-0.02,0.19,1.04,0.59,.58,0,0.3, 1], [0.34,0.035,0.88,0.38,.44,2,2.9,-1],
    [0.91,0.18,0.90,0.49,.57,0,4.7,-1], [0.64,0.25,1.04,0.38,.77,1,1.9, 1],
    [0.161,0.53,0.72,0.219,.72,1,4.1, 1], [0.84,0.59,0.65,0.18,.64,4,3.1,-1],
    [0.44,0.80,0.82,0.21,.66,1,0.9, 1], [0.08,0.91,0.73,0.27,.40,3,2.1,-1]
  ];
  const petals = Array.from({length:43}, (_, i) => ({
    x:rng(), y:rng(), z:rng(), phase:rng() * TAU,
    speed:0.66 + rng() * 0.64, size:3 + rng() * 11,
    color:['#ba5456','#c56569','#a74351','#d98a8a','#b85c6e'][i % 5]
  }));
  const dusts = Array.from({length:34}, () => ({
    x:rng(), y:rng(), p:rng()*TAU, z:rng()
  }));
  const water = Array.from({length:29}, () => ({
    x:rng(), y:0.817 + rng()*0.161, len:0.016 + rng()*0.066, p:rng()*TAU
  }));
  const butterflies = [
    [0.218,0.595,17,'#d79f73',1.5], [0.743,0.357,15,'#cd9c68',4.1],
    [0.804,0.663,21,'#91b1aa',0.2]
  ];
  function cloud(dc, c, t) {
    const [cx,cy,w,h,alpha,pigment,phase,dir] = c;
    const x = cx + dir * 0.026 * Math.sin(t * 0.47 + phase);
    const y = cy + 0.012 * Math.cos(t * 0.39 + phase);
    const sx = w * (1 + 0.032 * Math.sin(t * 0.52 + phase));
    const sy = h * (1 + 0.047 * Math.cos(t * 0.44 + phase));
    dc.globalAlpha = alpha;
    dc.drawImage(cloudSprites[pigment], (x - sx/2)*W, (y - sy/2)*H, sx*W, sy*H);
  }
  function waterSurface(dc, t) {
    dc.save();
    dc.lineCap = 'round';
    for (const r of water) {
      const x = (r.x + 0.005 * Math.sin(0.65*t + r.p))*W;
      const y = (r.y + 0.001 * Math.cos(0.72*t + r.p))*H;
      const len = r.len * W * (0.94 + 0.12*Math.sin(0.54*t + r.p));
      const ink = dc.createLinearGradient(x-len/2, y, x+len/2, y);
      ink.addColorStop(0, 'rgba(105,155,155,0)');
      ink.addColorStop(0.42, 'rgba(96,148,149,.29)');
      ink.addColorStop(0.79, 'rgba(148,178,172,.18)');
      ink.addColorStop(1, 'rgba(148,178,172,0)');
      dc.strokeStyle = ink; dc.lineWidth = 0.8*unit;
      dc.beginPath(); dc.moveTo(x-len/2,y);
      dc.bezierCurveTo(x-len*.16,y-1.2*unit,x+len*.20,y+unit,x+len/2,y);
      dc.stroke();
    }
    for (const [x,y,offset] of [[.70,.871,.13],[.31,.939,.64]]) {
      for (let i=0;i<3;i++) {
        const phase = wrap(t*.16+i/3+offset,1);
        const r = (7+56*phase)*unit;
        dc.strokeStyle = 'rgba(107,155,154,' + (.24*Math.sin(phase*Math.PI)) + ')';
        dc.lineWidth = (0.85 - .2*phase)*unit;
        dc.beginPath();
        dc.ellipse(W*x,H*y,r,r*0.096,-0.018,0.25,4.6);
        dc.stroke();
      }
    }
    dc.restore();
  }
  function goldThread(dc,t) {
    const x = W*(.476 + .003*Math.sin(t*.36)), y = H*.568;
    const len = .24*W;
    const g = dc.createLinearGradient(x-len/2,0,x+len/2,0);
    g.addColorStop(0,'rgba(172,139,75,0)');
    g.addColorStop(.30,'rgba(177,147,89,.30)');
    g.addColorStop(.56+.1*Math.sin(t*.63),'rgba(212,180,114,.64)');
    g.addColorStop(1,'rgba(196,160,90,0)');
    dc.strokeStyle = g; dc.lineWidth = .85*unit;
    dc.beginPath();
    dc.moveTo(x-len/2, y+unit*3);
    dc.bezierCurveTo(x-len*.24,y-3*unit+2*unit*Math.sin(t*.7),
                     x-len*.02,y+4*unit,x+len*.15,y+unit);
    dc.quadraticCurveTo(x+len*.36,y-3*unit,x+len*.5,y-1.5*unit);
    dc.stroke();
  }
  return {
    draw(dc, absoluteT) {
      const t = Math.max(0, absoluteT - 192.37);
      dc.save();
      dc.globalAlpha = 1;
      dc.globalCompositeOperation = 'source-over';
      const base = dc.createLinearGradient(0,0,W*.19,H);
      base.addColorStop(0,'#deece8'); base.addColorStop(.31,'#f5f4e9');
      base.addColorStop(.55,'#f2f4ec'); base.addColorStop(1,'#d3e9e5');
      dc.fillStyle = base; dc.fillRect(0,0,W,H);
      for (const c of clouds.slice(0,4)) cloud(dc,c,t);
      dc.globalAlpha = .94;
      dc.drawImage(ridges[0], (-0.005+0.003*Math.sin(t*.29))*W, 0, W*1.012, H);
      dc.globalAlpha = .80;
      dc.drawImage(ridges[1], (-0.007+0.005*Math.sin(t*.37+1))*W, 0, W*1.016, H);
      for (const c of clouds.slice(4)) cloud(dc,c,t);
      dc.globalAlpha = 1;
      waterSurface(dc,t);
      goldThread(dc,t);
      for (const d of dusts) {
        const x = wrap(d.x+.005*t + .005*Math.sin(t*.7+d.p),1)*W;
        const y = wrap(d.y-.009*t,1)*H;
        const shimmer = .12 + .48*Math.pow(.5+.5*Math.cos(t*1.82+d.p),2);
        atmos.dust(dc,x,y,unit*(.65+1.15*d.z),shimmer);
      }
      // Integral of a fast-decaying gust. Positions and their velocity stay
      // continuous across the drum withdrawal and the long vocal sustain.
      const windTravel = .027*t + .127*(1-Math.exp(-1.55*t));
      const fallTravel = .016*t + .041*(1-Math.exp(-1.1*t));
      for (const p of petals) {
        const drift = .71 + p.z*.64;
        const x = wrap(p.x + windTravel*drift*p.speed + .008*Math.sin(t*.83+p.phase),1.16)-.08;
        const y = wrap(p.y + fallTravel*drift + .013*Math.sin(t*.96+p.phase),1.12)-.06;
        const distance = Math.hypot((x-.48)/.232,(y-.45)/.143);
        const visibility = .06 + .94*ease((distance-.72)/.56);
        dc.globalAlpha = visibility*(.40+.43*p.z);
        const roll = p.phase + t*(.75+.38*p.z) + .75*(1-Math.exp(-1.42*t));
        atmos.petal(dc,x*W,y*H, p.size*(.65+.62*p.z)*unit,
                    .24*Math.sin(t*.67+p.phase)+roll*.48,Math.cos(roll),p.color,p.z>.87);
      }
      dc.globalAlpha = .91;
      for (const [x,y,size,color,phase] of butterflies) {
        const cx = (x+.021*Math.sin(.78*t+phase)+.004*Math.cos(t*2.2+phase))*W;
        const cy = (y+.025*Math.cos(.96*t+phase)+.005*Math.sin(t*2.4+phase))*H;
        dc.save();
        dc.translate(cx,cy);
        dc.rotate(-.24+.22*Math.cos(t*.91+phase));
        atmos.butterfly(dc,0,0,size*unit,phase+t*8.3,color);
        dc.restore();
      }
      dc.globalAlpha = 1;
      dc.fillStyle = paperPattern;
      dc.fillRect(0,0,W,H);
      dc.restore();
    }
  };
}

async function installRenderer(settings) {
  const {width: W, height: H, shots, lyrics, start, end, fps, landscapeComplete} = settings;
  const canvas = document.querySelector('canvas');
  const dc = canvas.getContext('2d', {alpha: false});
  const landscapeCanvas = document.createElement('canvas');
  landscapeCanvas.width = W;
  landscapeCanvas.height = H;
  const landscapeDC = landscapeCanvas.getContext('2d', {alpha: false});
  const loadImage = async url => {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  };
  const [fonts, mountain] = await Promise.all([
    document.fonts.load('72px "ZhiMangXing"', '恍若隔世的梦千百度'),
    loadImage('/assets/a29b_mountains_dawn_mist.png'),
  ]);
  if (fonts.length !== 1 || fonts[0].status !== 'loaded') throw new Error('ZhiMangXing failed to load');
  const atmos = createAtmosphere(W, H);
  const transitions = createTransitions(W, H, atmos);
  const landscape = createLandscape(W, H, atmos, mountain);
  const drawLyrics = createLettering(W, H, lyrics);
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const mix = (a, b, p) => a + (b - a) * p;
  const vignette = new Map();
  for (const shot of shots) {
    const g = dc.createRadialGradient(W / 2, H / 2, W * .30, W / 2, H / 2, W * .74);
    g.addColorStop(0, 'rgba(10,18,28,0)');
    g.addColorStop(1, 'rgba(10,18,28,' + shot.vignette + ')');
    vignette.set(shot.id, g);
  }

  function drawFlow(img, shot, t) {
    const progress = clamp((t - shot.start) / (shot.end - shot.start), 0, 1);
    const p = .5 - .5 * Math.cos(Math.PI * progress);
    const z = mix(shot.zoomFrom, shot.zoomTo, p) + transitions.camera(t);
    const bx = W * (z - 1) / 2, by = H * (z - 1) / 2;
    const x = W / 2 + clamp(W * mix(shot.panXFrom, shot.panXTo, p), -bx, bx);
    const y = H / 2 + clamp(H * mix(shot.panYFrom, shot.panYTo, p), -by, by);
    dc.save();
    dc.translate(x, y);
    if (shot.flipX) dc.scale(-1, 1);
    dc.drawImage(img, -W * z / 2, -H * z / 2, W * z, H * z);
    dc.restore();
    dc.fillStyle = vignette.get(shot.id);
    dc.fillRect(0, 0, W, H);
    atmos.draw(dc, shot.id, t);
  }

  window.renderFrame = async function(i) {
    const t = start + i / fps;
    const shot = shots.find(s => i >= s.first && i < s.until);
    if (!shot) throw new Error('Missing shot at frame ' + i);
    if (t < landscapeComplete) {
      const n = String(1 + i - shot.first).padStart(4, '0');
      const img = await loadImage('./' + shot.id + '/f_' + n + '.png');
      drawFlow(img, shot, t);
    }
    if (t >= 192.37) {
      landscape.draw(landscapeDC, t);
      transitions.reveal(dc, landscapeCanvas, t);
    }
    transitions.draw(dc, t);
    drawLyrics(dc, t);
    const fade = t < start + .25 ? 1 - (t - start) / .25 : (t - (end - 1.10)) / 1.10;
    const f = clamp(fade, 0, 1);
    if (f > 0) {
      dc.fillStyle = 'rgba(244,246,242,' + f * f * (3 - 2 * f) + ')';
      dc.fillRect(0, 0, W, H);
    }
    return canvas.toDataURL('image/png').split(',')[1];
  };
}

function runFFmpeg(args) {
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-nostdin', '-y', ...args],
    {stdio: 'inherit', windowsHide: true});
}

function probe(file, args) {
  return JSON.parse(execFileSync('ffprobe', ['-v', 'error', ...args, '-of', 'json', file],
    {encoding: 'utf8', windowsHide: true}));
}

function firstFrame(time) {
  return Math.ceil((time - START) * FPS - 1e-8);
}

function prepareShot(shot, index, scratch) {
  const file = path.join(PROJECT, shot.file);
  const first = firstFrame(shot.start), until = firstFrame(shot.end);
  if (index && shot.start !== SHOTS[index - 1].end) throw new Error('Gap before ' + shot.id);
  // A cut between two presentation timestamps belongs to the next available frame.
  // Integer subtraction increments the source index exactly once per output frame.
  const count = Math.min(until, firstFrame(LANDSCAPE_COMPLETE)) - first;
  const stats = probe(file, ['-select_streams', 'v:0', '-show_entries',
    'stream=time_base:frame=best_effort_timestamp']);
  const [num, den] = stats.streams[0].time_base.split('/').map(Number);
  const ticks = den / (FPS * num);
  if (!stats.frames.length || stats.frames.some((f, i, all) =>
    i && f.best_effort_timestamp - all[i - 1].best_effort_timestamp !== ticks)) {
    throw new Error('Input is not native constant 24 fps: ' + file);
  }
  const dir = path.join(scratch, shot.id);
  fs.mkdirSync(dir);
  runFFmpeg(['-ss', String(shot.srcStart), '-i', file, '-map', '0:v:0', '-an',
    '-frames:v', String(count), '-vf', 'scale=' + WIDTH + ':' + HEIGHT + ':flags=lanczos',
    '-fps_mode', 'passthrough', '-c:v', 'png', '-compression_level', '2', '-start_number', '1',
    path.join(dir, 'f_%04d.png')]);
  if (fs.readdirSync(dir).length !== count) throw new Error('Insufficient native frames for ' + shot.id);
  return {...shot, first, until};
}

function pageHTML(shots) {
  const settings = {width: WIDTH, height: HEIGHT, shots, lyrics: LYRICS, start: START,
    end: END, fps: FPS, landscapeComplete: LANDSCAPE_COMPLETE};
  const functions = [createAtmosphere, createTransitions, createLandscape, createLettering, installRenderer];
  return `<!doctype html><meta charset="utf-8"><style>
    @font-face{font-family:ZhiMangXing;src:url('/fonts/ZhiMangXing-Regular.ttf') format('truetype')}
    html,body{margin:0}canvas{display:block}
    </style><canvas width="${WIDTH}" height="${HEIGHT}"></canvas><script>
    ${functions.map(f => f.toString()).join('\n')}
    window.ready = installRenderer(${JSON.stringify(settings)});
    </script>`;
}

async function encode(page, destination) {
  const ff = spawn('ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-nostdin', '-y',
    '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', 'pipe:0',
    '-i', AUDIO, '-map', '0:v:0', '-map', '1:a:0',
    '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1',
    '-af', 'asetpts=N/SR/TB,atrim=start=167.00:end=196.50,asetpts=N/SR/TB,' +
      'afade=t=in:st=0:d=0.25,afade=t=out:st=28.40:d=1.10',
    '-fps_mode', 'passthrough', '-c:v', 'libx264', '-crf', '17', '-color_primaries', 'bt709',
    '-colorspace', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '320k',
    '-movflags', '+faststart', destination,
  ], {stdio: ['pipe', 'ignore', 'inherit'], windowsHide: true});
  const finished = once(ff, 'close').then(([code]) => {
    if (code !== 0) throw new Error('ffmpeg encoder exited ' + code);
  });
  async function* frames() {
    for (let i = 0; i < TOTAL_FRAMES; i++) {
      const encoded = await page.evaluate(n => window.renderFrame(n), i);
      yield Buffer.from(encoded, 'base64');
      if ((i + 1) % 72 === 0 || i + 1 === TOTAL_FRAMES) console.log('Rendered ' + (i + 1) + '/' + TOTAL_FRAMES);
    }
  }
  try {
    await Promise.all([pipeline(Readable.from(frames()), ff.stdin), finished]);
  } finally {
    if (ff.exitCode === null && ff.signalCode === null) ff.kill();
  }
}

async function main() {
  const began = performance.now();
  fs.mkdirSync(path.dirname(OUT), {recursive: true});
  fs.mkdirSync(path.dirname(SHEET), {recursive: true});
  const scratch = fs.mkdtempSync(path.join(path.dirname(SHEET), '.cinema-v2-'));
  const movie = path.join(scratch, 'final.mp4'), sheet = path.join(scratch, 'sheet.png');
  const server = createStaticServer(PROJECT);
  let browser;
  try {
    const shots = SHOTS.map((s, i) => prepareShot(s, i, scratch));
    if (shots[0].first !== 0 || shots.at(-1).until !== TOTAL_FRAMES) throw new Error('Incomplete timeline');
    console.log('All 11 inputs verified and extracted at native cadence.');
    fs.writeFileSync(path.join(scratch, 'stage.html'), pageHTML(shots));
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    browser = await puppeteer.launch({headless: 'shell', args: ['--no-sandbox', '--disable-setuid-sandbox']});
    const page = await browser.newPage();
    await page.setViewport({width: WIDTH, height: HEIGHT, deviceScaleFactor: 1});
    await page.goto('http://127.0.0.1:' + server.address().port + '/.previews/' + path.basename(scratch) + '/stage.html');
    await page.evaluate(() => window.ready);
    await encode(page, movie);
    await browser.close();
    browser = undefined;

    const {streams, format} = probe(movie, ['-count_frames', '-show_streams', '-show_format']);
    const v = streams.find(s => s.codec_type === 'video'), a = streams.find(s => s.codec_type === 'audio');
    if (v?.width !== WIDTH || v.height !== HEIGHT || v.avg_frame_rate !== '24/1' ||
        +v.nb_read_frames !== TOTAL_FRAMES || !a || +a.duration !== END - START ||
        +v.duration !== END - START || +format.duration !== END - START) throw new Error('Output failed ffprobe verification');
    // The zeroth sample is exactly output frame 0. The 30th is frame 696 (29 s).
    runFFmpeg(['-i', movie, '-an', '-vf',
      "select='not(mod(n,24))',scale=320:180:flags=lanczos,tile=5x6:nb_frames=30",
      '-frames:v', '1', '-update', '1', sheet]);
    const png = probe(sheet, ['-select_streams', 'v:0', '-show_entries', 'stream=width,height']).streams[0];
    if (png.width !== 1600 || png.height !== 1080) throw new Error('Unexpected contact sheet size');
    fs.renameSync(movie, OUT);
    fs.renameSync(sheet, SHEET);
    console.log(JSON.stringify({renderSeconds: +((performance.now() - began) / 1000).toFixed(1),
      frames: +v.nb_read_frames, fps: v.avg_frame_rate, duration: +v.duration,
      movieBytes: fs.statSync(OUT).size, sheetBytes: fs.statSync(SHEET).size}));
  } finally {
    try {
      if (browser) await browser.close();
      if (server.listening) { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
    } finally {
      // The unique per-run directory is the only render cache owned by this script.
      fs.rmSync(scratch, {recursive: true, force: true});
    }
  }
}
main().catch(err => { console.error(err); process.exitCode = 1; });
