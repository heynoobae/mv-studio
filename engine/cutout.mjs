#!/usr/bin/env node
// Reusable border-flood-fill alpha cutout utility for isolated white-backdrop character illustrations.
// Preserves enclosed white clothing/robes inside ink outlines while cleanly removing outer white backdrop
// with soft anti-aliased edge feathering & white-fringe decontamination.
// Usage: node engine/cutout.mjs <input.png> <output.png> [threshold=240]

import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer';

const [inFile, outFile, threshArg] = process.argv.slice(2);
if (!inFile || !outFile) {
  console.error('Usage: node engine/cutout.mjs <input.png> <output.png> [threshold=238]');
  process.exit(1);
}
const threshold = Number(threshArg || 236);
const absIn = path.resolve(inFile);
const absOut = path.resolve(outFile);
fs.mkdirSync(path.dirname(absOut), { recursive: true });

const ext = path.extname(absIn).toLowerCase();
const mime = ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : ext === '.webp' ? 'image/webp' : 'image/png';
const dataUrl = `data:${mime};base64,${fs.readFileSync(absIn).toString('base64')}`;

const browser = await puppeteer.launch({
  headless: 'shell',
  args: ['--no-sandbox', '--disable-setuid-sandbox'],
});

try {
  const page = await browser.newPage();
  const resultDataUrl = await page.evaluate(async (src, thresh) => {
    const img = new Image();
    img.src = src;
    await img.decode();

    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);

    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;
    const total = w * h;

    // Detect border-connected near-white background pixels via BFS
    const isBgColor = (idx) => {
      const i = idx * 4;
      const r = d[i], g = d[i + 1], b = d[i + 2];
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      return minC >= thresh && (maxC - minC) <= 14;
    };

    const visited = new Uint8Array(total);
    const isBg = new Uint8Array(total);
    const queue = new Int32Array(total);
    let qHead = 0, qTail = 0;

    const pushIfBg = (x, y) => {
      const idx = y * w + x;
      if (visited[idx]) return;
      visited[idx] = 1;
      if (isBgColor(idx)) {
        isBg[idx] = 1;
        queue[qTail++] = idx;
      }
    };

    for (let x = 0; x < w; x++) {
      pushIfBg(x, 0);
      pushIfBg(x, h - 1);
    }
    for (let y = 0; y < h; y++) {
      pushIfBg(0, y);
      pushIfBg(w - 1, y);
    }

    while (qHead < qTail) {
      const idx = queue[qHead++];
      const x = idx % w;
      const y = (idx - x) / w;
      if (x > 0) pushIfBg(x - 1, y);
      if (x < w - 1) pushIfBg(x + 1, y);
      if (y > 0) pushIfBg(x, y - 1);
      if (y < h - 1) pushIfBg(x, y + 1);
    }

    // Clear confirmed border-connected background pixels
    for (let idx = 0; idx < total; idx++) {
      if (isBg[idx]) d[idx * 4 + 3] = 0;
    }

    // Smart interior hole detector: remove small enclosed pure-white background loops
    // ONLY when >= 70% of their surrounding border pixels are dark ink/hair/teal (never white robes!).
    const holeVisited = new Uint8Array(total);
    const compQueue = new Int32Array(total);
    for (let start = 0; start < total; start++) {
      if (isBg[start] || holeVisited[start]) continue;
      const si = start * 4;
      const sr = d[si], sg = d[si + 1], sb = d[si + 2];
      if (Math.min(sr, sg, sb) < 248 || (Math.max(sr, sg, sb) - Math.min(sr, sg, sb)) > 6) continue;

      let hHead = 0, hTail = 0;
      compQueue[hTail++] = start;
      holeVisited[start] = 1;
      let darkOrColoredBorder = 0;
      let totalBorder = 0;

      while (hHead < hTail) {
        const idx = compQueue[hHead++];
        const x = idx % w;
        const y = (idx - x) / w;
        const neighbors = [
          x > 0 ? idx - 1 : -1,
          x < w - 1 ? idx + 1 : -1,
          y > 0 ? idx - w : -1,
          y < h - 1 ? idx + w : -1,
        ];
        for (const nb of neighbors) {
          if (nb < 0 || isBg[nb]) continue;
          const ni = nb * 4;
          const nr = d[ni], ng = d[ni + 1], nbv = d[ni + 2];
          const nMin = Math.min(nr, ng, nbv);
          const nMax = Math.max(nr, ng, nbv);
          if (nMin >= 246 && (nMax - nMin) <= 8) {
            if (!holeVisited[nb]) {
              holeVisited[nb] = 1;
              compQueue[hTail++] = nb;
            }
          } else {
            totalBorder++;
            const lum = 0.299 * nr + 0.587 * ng + 0.114 * nbv;
            const isDarkOrTeal = lum < 175 || (ng - nr > 15);
            if (isDarkOrTeal) darkOrColoredBorder++;
          }
        }
      }

      if (totalBorder > 0 && darkOrColoredBorder / totalBorder >= 0.72) {
        for (let k = 0; k < hTail; k++) {
          d[compQueue[k] * 4 + 3] = 0;
        }
      }
    }

    // Soft 2-pass edge anti-aliasing & white-fringe decontamination along silhouette boundary
    for (let pass = 0; pass < 2; pass++) {
      const edgeUpdates = [];
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const idx = y * w + x;
          const a = d[idx * 4 + 3];
          if (a === 0) continue;
          const hasBgNeighbor =
            d[(idx - 1) * 4 + 3] === 0 ||
            d[(idx + 1) * 4 + 3] === 0 ||
            d[(idx - w) * 4 + 3] === 0 ||
            d[(idx + w) * 4 + 3] === 0;
          if (!hasBgNeighbor) continue;

          const i = idx * 4;
          const r = d[i], g = d[i + 1], b = d[i + 2];
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          const sat = Math.max(r, g, b) - Math.min(r, g, b);
          if (lum > thresh - 22 && sat < 28) {
            // Near-white anti-aliased fringe pixel -> make transparent
            edgeUpdates.push([i, r, g, b, 0]);
          } else if (lum > 180 && sat < 35) {
            // Soft feather semi-transparent edge & darken slightly against night skies
            const newAlpha = Math.round(Math.max(0, Math.min(255, ((255 - lum) / 85) * 255)));
            edgeUpdates.push([i, Math.round(r * 0.85), Math.round(g * 0.85), Math.round(b * 0.85), newAlpha]);
          }
        }
      }
      for (const [i, r, g, b, a] of edgeUpdates) {
        d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = a;
      }
    }

    ctx.putImageData(imgData, 0, 0);

    // Tight crop to non-transparent bounding box with 8px padding
    let minX = w, minY = h, maxX = 0, maxY = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (d[(y * w + x) * 4 + 3] > 12) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (maxX <= minX || maxY <= minY) return canvas.toDataURL('image/png');
    const pad = 8;
    const cx = Math.max(0, minX - pad);
    const cy = Math.max(0, minY - pad);
    const cw = Math.min(w - cx, maxX - minX + 1 + pad * 2);
    const ch = Math.min(h - cy, maxY - minY + 1 + pad * 2);

    const outCanvas = document.createElement('canvas');
    outCanvas.width = cw;
    outCanvas.height = ch;
    outCanvas.getContext('2d').drawImage(canvas, cx, cy, cw, ch, 0, 0, cw, ch);
    return outCanvas.toDataURL('image/png');
  }, dataUrl, threshold);

  const b64 = resultDataUrl.replace(/^data:image\/png;base64,/, '');
  fs.writeFileSync(absOut, Buffer.from(b64, 'base64'));
  console.log(`Cutout saved: ${absOut}`);
} finally {
  await browser.close();
}
