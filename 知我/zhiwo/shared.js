// 《知我》Shared Visual Engine — 【复古绢本 × 工笔重彩手绘电影风】
// Visual North Star: 《黑神话：悟空 · 未竟》2D 手绘国画电影美学
// Key Signature Craft:
//   1. Aged warm silk-parchment canvas (#e5dcb8 / #d6cca6) + low-saturation sage-slate ink cliffs
//   2. Diagonal volumetric God Rays (破云圣光) piercing through layered watercolor mist
//   3. Hand-drawn swirling Chinese classical clouds (古画祥云 / 翻涌云海) with fine sepia iron-wire outlines
//   4. Deep noble crimson (#6e1d1c / #8c2623) silk ribbons/cloaks & painterly golden-ember sound threads
//   5. Unified silk-film color grade, fine paper grain & vignette pass so characters & scenery live in ONE painting
//   6. Organic scattered watercolor-ink calligraphy lyrics (never rigid boxed subtitles!)

// ---------------------------------------------------------------------------
// 1. Deterministic Helpers & Color Math
// ---------------------------------------------------------------------------

export function getBoil(ctx) {
  const boilFps = ctx.config?.boilFps || 8;
  return ctx.utils.boilFrame(ctx.t || 0, boilFps);
}

export function boilJitter(ctx, seed, amp = 1.0) {
  const b = getBoil(ctx);
  const rng = ctx.utils.createRng(((seed * 2654435761) ^ (b * 2246822519)) >>> 0);
  return (rng() - 0.5) * 2 * amp;
}

export function easeOutBack(t, overshoot = 1.70158) {
  const c3 = overshoot + 1;
  const x = Math.max(0, Math.min(1, t));
  return 1 + c3 * Math.pow(x - 1, 3) + overshoot * Math.pow(x - 1, 2);
}

export function hexToRgb(hex) {
  const clean = String(hex || '#26231e').replace('#', '');
  const n = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function withAlpha(p, hex, alpha255) {
  const [r, g, b] = hexToRgb(hex);
  return p.color(r, g, b, alpha255);
}

export function drawSoftGlow(p, x, y, rx, ry, hex, maxAlpha = 45, steps = 9) {
  p.push();
  p.noStroke();
  const [r, g, b] = hexToRgb(hex);
  for (let i = steps; i >= 1; i--) {
    const f = i / steps;
    const a = (maxAlpha / steps) * Math.pow(1 - f * 0.72, 1.35) * 2.2;
    p.fill(r, g, b, a);
    p.ellipse(x, y, rx * 2 * f, ry * 2 * f);
  }
  p.pop();
}

export function drawSmoothShape(p, pts, { fillHex = null, fillAlpha = 255, strokeHex = '#26231e', strokeW = 1.8, close = true, strokeAlpha = 255 } = {}) {
  if (pts.length < 3) return;
  p.push();
  p.strokeJoin(p.ROUND);
  p.strokeCap(p.ROUND);
  if (fillHex) p.fill(withAlpha(p, fillHex, fillAlpha));
  else p.noFill();
  if (strokeHex && strokeW > 0) {
    p.stroke(withAlpha(p, strokeHex, strokeAlpha));
    p.strokeWeight(strokeW);
  } else {
    p.noStroke();
  }
  p.beginShape();
  if (close) {
    const last = pts[pts.length - 1];
    const first = pts[0];
    const second = pts[1];
    p.curveVertex(last[0], last[1]);
    for (const pt of pts) p.curveVertex(pt[0], pt[1]);
    p.curveVertex(first[0], first[1]);
    p.curveVertex(second[0], second[1]);
    p.endShape();
  } else {
    p.curveVertex(pts[0][0], pts[0][1]);
    for (const pt of pts) p.curveVertex(pt[0], pt[1]);
    const end = pts[pts.length - 1];
    p.curveVertex(end[0], end[1]);
    p.endShape();
  }
  p.pop();
}

// ---------------------------------------------------------------------------
// 2. 《未竟》Signature Atmosphere: Silk Scroll, God Rays, Hanging Cliffs & Clouds
// ---------------------------------------------------------------------------

export function drawSilkScrollBackdrop(ctx, {
  topHex = null, bottomHex = null,
  nightGapAlpha = 0, // optional subtle dark starry cloud-gap patches at top corners (like Weijing Fig 1)
  mistHex = null, mistOpacity = 42,
} = {}) {
  const { p, brush, width, height, utils, config } = ctx;
  const pal = config.palette;
  const cTop = topHex || pal.paper;
  const cBot = bottomHex || pal.silkBase;

  // Smooth aged-silk vertical gradient
  p.push();
  p.noStroke();
  const [r1, g1, b1] = hexToRgb(cTop);
  const [r2, g2, b2] = hexToRgb(cBot);
  const bands = 16;
  const bh = height / bands + 2;
  for (let i = 0; i < bands; i++) {
    const f = i / (bands - 1);
    p.fill(utils.lerp(r1, r2, f), utils.lerp(g1, g2, f), utils.lerp(b1, b2, f));
    p.rect(0, i * (height / bands), width, bh);
  }
  p.pop();

  // Subtle dark starlit night-cloud crevices at top corners (restrained & poetic, NEVER heavy!)
  if (nightGapAlpha > 0 && brush) {
    brush.noStroke();
    brush.fill(pal.nightSky, nightGapAlpha);
    brush.bleed(0.28);
    brush.fillTexture(0.5, 0.35);
    brush.circle(width * 0.14, height * 0.08, width * 0.18);
    brush.circle(width * 0.86, height * 0.10, width * 0.20);
    brush.noFill();

    const rng = utils.createRng(4011);
    p.push();
    p.noStroke();
    for (let i = 0; i < 36; i++) {
      const right = i % 2 === 0;
      const sx = right ? width * (0.72 + rng() * 0.27) : width * (rng() * 0.26);
      const sy = height * (rng() * 0.24);
      p.fill(withAlpha(p, pal.starlight, 155 * (0.4 + rng() * 0.6)));
      p.circle(sx, sy, (1.1 + rng() * 1.8) * (width / 1280));
    }
    p.pop();
  }

  // Aged mineral watercolor atmospheric patina (1–2 gentle washes)
  if (brush) {
    brush.noStroke();
    brush.fill(mistHex || pal.mistSage, mistOpacity);
    brush.bleed(0.26);
    brush.fillTexture(0.55, 0.35);
    brush.rect(width * 0.02, height * 0.02, width * 0.96, height * 0.96);
    brush.noFill();
  }
}

// Dramatic diagonal volumetric sunlight/moonlight shafts piercing through mist (like Weijing Fig 2!)
export function drawGodRays(ctx, {
  originX, originY,
  count = 6,
  spreadAngle = 0.55,
  baseAngle = 1.05, // ~60deg down-right
  length = 1100,
  colorHex = null,
  alpha = 38,
} = {}) {
  const { p, config, utils, t } = ctx;
  const pal = config.palette;
  const col = colorHex || pal.godRayGold;
  const [r, g, b] = hexToRgb(col);
  const rng = utils.createRng(7021);

  p.push();
  p.noStroke();
  for (let i = 0; i < count; i++) {
    const f = count === 1 ? 0 : i / (count - 1) - 0.5;
    const ang = baseAngle + f * spreadAngle + Math.sin((t || 0) * 0.4 + i) * 0.015;
    const halfW = 0.035 + rng() * 0.055;
    const rayLen = length * (0.8 + rng() * 0.35);
    const pulse = 0.78 + 0.22 * Math.sin((t || 0) * 0.9 + i * 1.7);

    // 3 soft nested translucent cones per ray for silky volumetric falloff
    for (let layer = 0; layer < 3; layer++) {
      const lw = halfW * (1 - layer * 0.28);
      const la = (alpha / 2.2) * (0.65 + layer * 0.3) * pulse;
      p.fill(r, g, b, la);
      p.beginShape();
      p.vertex(originX, originY);
      p.vertex(originX + Math.cos(ang - lw) * rayLen, originY + Math.sin(ang - lw) * rayLen);
      p.vertex(originX + Math.cos(ang + lw) * rayLen, originY + Math.sin(ang + lw) * rayLen);
      p.endShape(p.CLOSE);
    }
  }
  p.pop();
}

// Dramatic wet ink-wash vertical cliffs framing top-left / top-right (like Weijing Fig 2!)
export function drawHangingInkCliffs(ctx, { side = 'right', opacity = 78 } = {}) {
  const { p, brush, width, height, config, utils } = ctx;
  const pal = config.palette;
  if (!brush) return;

  const isRight = side === 'right';
  const sx = isRight ? width : 0;
  const dir = isRight ? -1 : 1;

  // Sweeping diagonal misty ink-cliff watercolor mass
  const pts = [
    [sx, -10],
    [sx + dir * width * 0.34, -10],
    [sx + dir * width * 0.25, height * 0.22],
    [sx + dir * width * 0.17, height * 0.44],
    [sx + dir * width * 0.09, height * 0.62],
    [sx, height * 0.72],
  ];
  brush.noStroke();
  brush.fill(pal.cliffSlate, opacity);
  brush.bleed(0.28);
  brush.fillTexture(0.52, 0.38);
  brush.polygon(pts);

  brush.fill(pal.mistSage, Math.round(opacity * 0.75));
  brush.bleed(0.32);
  brush.polygon([
    [sx + dir * width * 0.38, -10],
    [sx + dir * width * 0.27, height * 0.30],
    [sx + dir * width * 0.13, height * 0.56],
    [sx, height * 0.68],
    [sx, -10],
  ]);
  brush.noFill();

  // Organic falling ink-mist droplets & vertical rocky splash strokes (signature Weijing detail!)
  const rng = utils.createRng(isRight ? 611 : 612);
  p.push();
  p.noStroke();
  for (let i = 0; i < 18; i++) {
    const f = rng();
    const dx = sx + dir * width * (0.08 + (1 - f) * 0.26 + (rng() - 0.5) * 0.06);
    const dy = height * (0.08 + f * 0.54);
    const dw = (3 + rng() * 7) * (width / 1280);
    const dh = dw * (1.4 + rng() * 2.4);
    p.fill(withAlpha(p, pal.cliffSlate, 110 + rng() * 75));
    p.ellipse(dx, dy, dw, dh);
  }
  p.pop();
}

// Classical Chinese hand-drawn swirling cloud sea (古画祥云/云海 — fine iron-wire outlines like Weijing Fig 2 & 3!)
export function drawClassicalClouds(ctx, {
  yBase,
  amp = 75,
  fillHex = null,
  shadowHex = null,
  lineHex = null,
  seed = 12,
  scrollX = 0,
  density = 9,
} = {}) {
  const { p, width, height, config, utils } = ctx;
  const pal = config.palette;
  const cFill = fillHex || pal.paper;
  const cShad = shadowHex || pal.silkShadow;
  const cLine = lineHex || '#595343';
  const rng = utils.createRng(seed * 977);

  // Soft billowing cloud-sea body filling below yBase
  const pts = [];
  const steps = 22;
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const x = f * width;
    const swell = Math.sin(f * Math.PI * 3.2 + seed + scrollX * 0.004) * amp * 0.55
      + Math.cos(f * Math.PI * 6.5 + seed * 1.7 + scrollX * 0.007) * amp * 0.28;
    pts.push([x, yBase + swell]);
  }

  p.push();
  p.noStroke();
  p.fill(withAlpha(p, cFill, 232));
  p.beginShape();
  p.vertex(0, height);
  for (const [cx, cy] of pts) p.vertex(cx, cy);
  p.vertex(width, height);
  p.endShape(p.CLOSE);

  // Subtle lower warm-sage cloud shadow fold
  p.fill(withAlpha(p, cShad, 110));
  p.beginShape();
  p.vertex(0, height);
  for (const [cx, cy] of pts) p.vertex(cx, cy + amp * 0.42);
  p.vertex(width, height);
  p.endShape(p.CLOSE);

  // Delicate fine hand-drawn classical Chinese cloud curls (细劲游丝描祥云纹!)
  p.noFill();
  p.stroke(withAlpha(p, cLine, 165));
  p.strokeWeight(Math.max(1.2, width * 0.00135));
  p.strokeCap(p.ROUND);
  for (let i = 0; i < density; i++) {
    const cx = ((i / density) * width + scrollX * 0.35 + rng() * 90) % (width + 160) - 80;
    const cy = yBase + (rng() - 0.3) * amp * 0.9;
    const cw = (64 + rng() * 95) * (width / 1280);
    const ch = (26 + rng() * 34) * (width / 1280);
    // Double lobed ruyi cloud head + trailing spiral tail
    p.arc(cx, cy, cw, ch, Math.PI * 1.05, Math.PI * 1.98);
    p.arc(cx + cw * 0.48, cy + ch * 0.12, cw * 0.68, ch * 0.78, Math.PI * 1.08, Math.PI * 2.05);
    p.bezier(
      cx - cw * 0.48, cy + ch * 0.04,
      cx - cw * 0.78, cy + ch * 0.14,
      cx - cw * 0.92, cy + ch * 0.42,
      cx - cw * 1.15, cy + ch * 0.34
    );
  }
  p.pop();
}

export function drawMountainLayer(ctx, {
  yBase, amp, color = null, opacity = 75, seedOffset = 0, parallaxX = 0,
  inkOutline = true, mistBand = true, peakSharpness = 1.5,
} = {}) {
  const { p, brush, width, height, config } = ctx;
  const pal = config.palette;
  const pts = [];
  const steps = 28;
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const x = f * width;
    const n1 = p.noise(f * 3.6 + seedOffset + parallaxX * 0.002);
    const n2 = p.noise(f * 8.0 + seedOffset * 2.1 + parallaxX * 0.003) * 0.32;
    const envelope = 0.42 + 0.58 * Math.abs(Math.sin(f * Math.PI * 2.1 + seedOffset));
    const ridge = Math.pow(Math.min(1, (n1 * 0.76 + n2) * envelope), peakSharpness);
    pts.push([x, yBase - ridge * amp]);
  }
  const poly = [...pts, [width, height], [0, height]];

  if (brush) {
    brush.noStroke();
    brush.fill(color || pal.cliffSlate, opacity);
    brush.bleed(0.18);
    brush.fillTexture(0.5, 0.36);
    brush.polygon(poly);
    brush.noFill();
  }

  if (mistBand) {
    p.push();
    p.noStroke();
    for (let m = 0; m < 4; m++) {
      p.fill(withAlpha(p, pal.paper, 44 - m * 9));
      p.rect(0, yBase - amp * (0.14 - m * 0.03), width, amp * 0.25);
    }
    p.pop();
  }

  if (inkOutline) {
    drawSmoothShape(p, pts, {
      fillHex: null,
      strokeHex: pal.ink,
      strokeAlpha: 135,
      strokeW: Math.max(1.2, width * 0.0013),
      close: false,
    });
  }
}

export function drawSilkMoon(ctx, { x, y, radius, haloAlpha = 60 } = {}) {
  const { p, brush, config } = ctx;
  const pal = config.palette;
  if (brush) {
    brush.noStroke();
    brush.fill(pal.amber, haloAlpha);
    brush.bleed(0.35);
    brush.fillTexture(0.42, 0.3);
    brush.circle(x, y, radius * 1.85);
    brush.noFill();
  }
  drawSoftGlow(p, x, y, radius * 1.8, radius * 1.8, pal.godRayGold, 55, 8);
  p.push();
  p.noStroke();
  p.fill(withAlpha(p, '#fcf6e1', 242));
  p.circle(x, y, radius * 2);
  p.pop();
}

export function drawPaperWash(ctx, tint = '#d6cca6', opacity = 36) {
  const { brush, width, height } = ctx;
  if (!brush) return;
  brush.noStroke();
  brush.fill(tint, opacity);
  brush.bleed(0.18);
  brush.fillTexture(0.55, 0.32);
  brush.rect(width * 0.02, height * 0.02, width * 0.96, height * 0.96);
  brush.noFill();
}

// ---------------------------------------------------------------------------
// 3. Hand-Brushed Props, 《未竟》Crimson Ribbon & Painterly Golden Threads
// ---------------------------------------------------------------------------

// Sweeping hand-painted golden-ember sound threads (inspired by Weijing Fig 1 thread + Fig 2 celestial flame!)
export function drawSoundStrings(ctx, {
  x1, y1, x2, y2,
  count = 7, spread = 28, amp = 48,
  colorHex = null, flameAccent = true, alpha = 215,
  snappedMask = 0,
} = {}) {
  const { p, t, config, utils } = ctx;
  const pal = config.palette;
  const cMain = colorHex || pal.amber;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const segs = 18;

  p.push();
  p.noFill();
  for (let i = 0; i < count; i++) {
    const f = count === 1 ? 0 : (i / (count - 1) - 0.5) * 2;
    const isSnapped = Boolean(snappedMask & (1 << i));
    const pts = [];
    for (let k = 0; k <= segs; k++) {
      const u = k / segs;
      const fan = (0.24 + 1.15 * Math.pow(u, 0.85)) * f * spread;
      const arch = Math.sin(u * Math.PI * 1.5 + i * 0.24) * amp * Math.sin(u * Math.PI);
      const ripple = Math.sin(u * Math.PI * 3.2 - (t || 0) * (2.8 + i * 0.2) + i * 0.6) * (amp * 0.2) * Math.sin(u * Math.PI);
      pts.push([x1 + dx * u + nx * (fan + arch + ripple), y1 + dy * u + ny * (fan + arch + ripple)]);
    }

    if (isSnapped) {
      const mid = Math.floor(segs / 2);
      drawSmoothShape(p, pts.slice(0, mid), { fillHex: null, strokeHex: pal.cinnabar, strokeAlpha: alpha, strokeW: 2.2, close: false });
      drawSmoothShape(p, pts.slice(mid + 1), { fillHex: null, strokeHex: pal.cinnabar, strokeAlpha: alpha, strokeW: 2.2, close: false });
      drawSparkle(ctx, pts[mid][0], pts[mid][1], 11, pal.flameOrange, alpha);
    } else {
      // Soft painterly golden-flame aura + crisp fine hand-inked silk edge
      drawSmoothShape(p, pts, { fillHex: null, strokeHex: pal.godRayGold, strokeAlpha: alpha * 0.34, strokeW: 7.0, close: false });
      if (flameAccent && (i === 1 || i === 5)) {
        drawSmoothShape(p, pts, { fillHex: null, strokeHex: pal.flameOrange, strokeAlpha: alpha * 0.58, strokeW: 2.6, close: false });
      }
      drawSmoothShape(p, pts, { fillHex: null, strokeHex: cMain, strokeAlpha: alpha, strokeW: 1.55 + (i === 3 ? 0.75 : 0), close: false });
    }
  }

  // Painterly flying cinnabar ember dashes & ink-jade droplets along the wind (like Weijing Fig 2!)
  if (flameAccent) {
    const rng = utils.createRng(8821);
    for (let j = 0; j < 22; j++) {
      const u = 0.1 + rng() * 0.82;
      const spreadOff = (rng() - 0.5) * amp * 1.8;
      const ex = x1 + dx * u + nx * spreadOff;
      const ey = y1 + dy * u + ny * spreadOff;
      if (j % 3 === 0) {
        p.noStroke();
        p.fill(withAlpha(p, pal.cliffSlate, 165));
        p.circle(ex, ey, (2.5 + rng() * 4.5) * (ctx.width / 1280));
      } else {
        p.stroke(withAlpha(p, pal.flameOrange, 185));
        p.strokeWeight(1.5 * (ctx.width / 1280));
        const ang = Math.atan2(dy, dx) + (rng() - 0.5) * 0.3;
        const dl = (10 + rng() * 16) * (ctx.width / 1280);
        p.line(ex, ey, ex + Math.cos(ang) * dl, ey + Math.sin(ang) * dl);
      }
    }
  }
  p.pop();
}

// Dramatic sweeping deep-crimson cloak / sword-tassel ribbon (iconic Weijing silhouette energy!)
export function drawCrimsonRibbon(ctx, { x0, y0, x1, y1, widthStart = 14, widthEnd = 46, wave = 60 } = {}) {
  const { p, t, config } = ctx;
  const pal = config.palette;
  const topPts = [];
  const botPts = [];
  const segs = 12;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const flutter = Math.sin(u * Math.PI * 2.2 - (t || 0) * 3.4) * wave * u;
    const w = widthStart + (widthEnd - widthStart) * Math.sin(u * Math.PI * 0.85);
    const cx = x0 + dx * u + nx * flutter;
    const cy = y0 + dy * u + ny * flutter;
    topPts.push([cx - nx * w * 0.5, cy - ny * w * 0.5]);
    botPts.unshift([cx + nx * w * 0.5, cy + ny * w * 0.5]);
  }
  const poly = [...topPts, ...botPts];

  drawSmoothShape(p, poly, {
    fillHex: pal.crimsonDark,
    fillAlpha: 235,
    strokeHex: pal.ink,
    strokeAlpha: 210,
    strokeW: 1.9,
  });
  // Fine brighter vermilion inner fold line (like Weijing Fig 2 crimson cape lines!)
  drawSmoothShape(p, topPts.map(([px, py], i) => [px, py + 4 + (i % 2)]), {
    fillHex: null,
    strokeHex: pal.begonia,
    strokeAlpha: 175,
    strokeW: 1.4,
    close: false,
  });
}

// Hand-brushed p5.brush Jiangnan skiff (zero flat cartoon vectors!)
export function drawBrushSkiff(ctx, { x, y, scale = 1, inkHex = null, washHex = '#625645', frontRimOnly = false } = {}) {
  const { brush, config } = ctx;
  if (!brush) return;
  const cInk = inkHex || config.palette.ink;
  const s = scale;

  if (!frontRimOnly) {
    brush.noStroke();
    brush.fill(cInk, 56);
    brush.bleed(0.2);
    brush.fillTexture(0.55, 0.35);
    brush.polygon([
      [x - 125 * s, y - 4 * s], [x - 110 * s, y - 54 * s],
      [x - 74 * s, y - 68 * s], [x - 36 * s, y - 52 * s], [x - 24 * s, y - 4 * s],
    ]);
    brush.fill(washHex, 78);
    brush.bleed(0.18);
    brush.polygon([
      [x - 165 * s, y - 16 * s], [x - 115 * s, y + 14 * s],
      [x + 108 * s, y + 14 * s], [x + 172 * s, y - 22 * s],
      [x + 112 * s, y - 2 * s], [x - 112 * s, y - 2 * s],
    ]);
    brush.noFill();

    brush.set('2B', cInk, 1.35 * s);
    brush.spline([
      [x - 126 * s, y - 4 * s, 1.1], [x - 106 * s, y - 56 * s, 1.5],
      [x - 66 * s, y - 68 * s, 1.3], [x - 26 * s, y - 4 * s, 0.9],
    ], 0.6);
  }

  brush.set('2B', cInk, 1.65 * s);
  brush.spline([
    [x - 168 * s, y - 18 * s, 0.8], [x - 108 * s, y + 6 * s, 1.6],
    [x + 20 * s, y + 12 * s, 1.8], [x + 124 * s, y + 2 * s, 1.4],
    [x + 176 * s, y - 25 * s, 0.6],
  ], 0.55);

  brush.set('HB', cInk, 1.1 * s);
  brush.spline([
    [x - 144 * s, y - 8 * s, 0.7], [x - 60 * s, y + 2 * s, 1.2],
    [x + 74 * s, y + 1 * s, 1.1], [x + 154 * s, y - 15 * s, 0.5],
  ], 0.5);

  brush.set('HB', cInk, 0.8 * s);
  brush.spline([
    [x - 135 * s, y + 22 * s, 0.5], [x - 20 * s, y + 26 * s, 1.0], [x + 120 * s, y + 21 * s, 0.5],
  ], 0.6);
}

export function drawBrushReeds(ctx, { x0, yBase, count = 7, scale = 1, inkHex = null, dir = 1 } = {}) {
  const { brush, utils, config } = ctx;
  if (!brush) return;
  const cInk = inkHex || config.palette.cliffSlate;
  const rng = utils.createRng(918);
  for (let i = 0; i < count; i++) {
    const bx = x0 + (rng() - 0.5) * 140 * scale;
    const h = (160 + rng() * 210) * scale;
    const lean = dir * (25 + rng() * 75) * scale;
    brush.set(i % 2 === 0 ? '2B' : 'HB', cInk, (0.95 + rng() * 0.6) * scale);
    brush.spline([
      [bx, yBase, 1.5], [bx + lean * 0.35, yBase - h * 0.45, 1.1],
      [bx + lean * 0.75, yBase - h * 0.8, 0.7], [bx + lean, yBase - h, 0.3],
    ], 0.55);
  }
}

export function drawBrushBegonia(ctx, { x, y, scale = 1, flip = 1, inkHex = null, petalHex = null } = {}) {
  const { brush, config } = ctx;
  if (!brush) return;
  const cInk = inkHex || config.palette.ink;
  const cPetal = petalHex || config.palette.begonia;
  const s = scale;
  const f = flip;

  brush.set('2B', cInk, 1.65 * s);
  brush.spline([
    [x, y, 2.0], [x + 70 * s * f, y - 14 * s, 1.4],
    [x + 145 * s * f, y + 10 * s, 1.0], [x + 215 * s * f, y - 22 * s, 0.5],
  ], 0.55);
  brush.set('HB', cInk, 1.15 * s);
  brush.spline([
    [x + 88 * s * f, y - 6 * s, 1.2], [x + 135 * s * f, y - 48 * s, 0.8], [x + 180 * s * f, y - 62 * s, 0.4],
  ], 0.5);

  const blossoms = [[68, -14, 18], [116, -24, 21], [148, -48, 17], [182, -60, 14], [156, 6, 20], [198, -16, 16]];
  brush.noStroke();
  for (const [bx, by, br] of blossoms) {
    brush.fill(cPetal, 88);
    brush.bleed(0.28);
    brush.fillTexture(0.5, 0.35);
    brush.circle(x + bx * s * f, y + by * s, br * s);
  }
  brush.noFill();
}

export function drawPetals(ctx, { count = 24, seed = 3102, windX = 95, fallY = 55, colorHex = null, alpha = 215 } = {}) {
  const { p, width, height, utils, t, config } = ctx;
  const pal = config.palette;
  const rng = utils.createRng(seed);

  p.push();
  p.noStroke();
  for (let i = 0; i < count; i++) {
    const x0 = rng() * width;
    const y0 = rng() * height;
    const sp = 0.65 + rng() * 0.85;
    const sz = (4.5 + rng() * 6.0) * (width / 1280);
    const px = ((x0 + (t || 0) * windX * sp + Math.sin((t || 0) * 1.8 + i) * 28) % (width + 60) + (width + 60)) % (width + 60) - 30;
    const py = ((y0 + (t || 0) * fallY * sp) % (height + 60) + (height + 60)) % (height + 60) - 30;
    const rot = (t || 0) * (1.2 + rng() * 2.2) + rng() * 6;
    const col = colorHex || (i % 3 === 0 ? pal.cinnabar : pal.begonia);

    p.push();
    p.translate(px, py);
    p.rotate(rot);
    p.fill(withAlpha(p, col, alpha));
    p.ellipse(0, 0, sz, sz * 0.5);
    p.pop();
  }
  p.pop();
}

export function drawSparkle(ctx, x, y, size, colorHex = '#f7ecc4', alpha = 220) {
  const { p } = ctx;
  p.push();
  p.translate(x, y);
  p.noStroke();
  p.fill(withAlpha(p, colorHex, alpha));
  p.beginShape();
  const s = size;
  const inner = s * 0.2;
  p.vertex(0, -s); p.vertex(inner, -inner); p.vertex(s, 0); p.vertex(inner, inner);
  p.vertex(0, s); p.vertex(-inner, inner); p.vertex(-s, 0); p.vertex(-inner, -inner);
  p.endShape(p.CLOSE);
  p.pop();
}

// ---------------------------------------------------------------------------
// 4. Harmonized 2.5D Character Sprite Driver + Unified Silk Film Color Grade
// ---------------------------------------------------------------------------

export function drawCharSprite(ctx, assetKey, {
  x, y,
  height: targetH = 340,
  flip = 1,
  rot = 0,
  alpha = 255,
  tintHex = '#eee3c2', // Automatically color-graded into warm vintage silk atmosphere!
  breathAmp = 0.012,
  breathSpeed = 2.0,
  swayAmp = 0.008,
  phase = 0,
  rimGlowHex = null,
  rimGlowAlpha = 45,
  anchorY = 0.96,
} = {}) {
  const { p, t, assets } = ctx;
  const img = assets?.[assetKey];
  if (!img || !img.width || !img.height) return false;

  const aspect = img.width / img.height;
  const drawH = targetH;
  const drawW = drawH * aspect;
  const breath = Math.sin((t || 0) * breathSpeed + phase);
  const scaleY = 1 + breath * breathAmp;
  const scaleX = 1 - breath * (breathAmp * 0.45);
  const swayRot = rot + Math.sin((t || 0) * (breathSpeed * 0.72) + phase + 0.8) * swayAmp;

  p.push();
  p.translate(x, y);
  p.rotate(swayRot);
  p.scale(flip * scaleX, scaleY);

  if (rimGlowHex && rimGlowAlpha > 0) {
    drawSoftGlow(p, 0, -drawH * (anchorY - 0.46), drawW * 0.58, drawH * 0.54, rimGlowHex, rimGlowAlpha, 8);
  }

  p.imageMode(p.CENTER);
  const [tr, tg, tb] = hexToRgb(tintHex);
  p.tint(tr, tg, tb, alpha);
  p.image(img, 0, -drawH * (anchorY - 0.5), drawW, drawH);
  p.noTint();
  p.pop();
  return true;
}

// Multi-frame smooth sprite sequence driver (supports cross-fade blending & deterministic frame cycling)
export function drawCharSpriteSeq(ctx, assetKeys, {
  frameIndex = null,
  fps = 4,
  blend = true,
  ...spriteOpts
} = {}) {
  const keys = (assetKeys || []).filter((k) => {
    const img = ctx.assets?.[k];
    return Boolean(img && img.width && img.height);
  });
  if (keys.length === 0) return false;
  if (keys.length === 1) return drawCharSprite(ctx, keys[0], spriteOpts);

  const rawIdx = frameIndex !== null && frameIndex !== undefined
    ? Math.max(0, frameIndex)
    : ((ctx.t || 0) * fps) % keys.length;
  const i0 = Math.floor(rawIdx) % keys.length;
  const i1 = (i0 + 1) % keys.length;
  const frac = rawIdx - Math.floor(rawIdx);
  const baseAlpha = spriteOpts.alpha !== undefined ? spriteOpts.alpha : 255;

  if (!blend || frac < 0.02 || i0 === i1) {
    return drawCharSprite(ctx, keys[i0], spriteOpts);
  }
  if (frac > 0.98) {
    return drawCharSprite(ctx, keys[i1], spriteOpts);
  }

  const a0 = Math.round(baseAlpha * (1 - frac));
  const a1 = Math.round(baseAlpha * frac);
  const ok0 = drawCharSprite(ctx, keys[i0], { ...spriteOpts, alpha: a0 });
  const ok1 = drawCharSprite(ctx, keys[i1], { ...spriteOpts, alpha: a1, rimGlowHex: null });
  return ok0 || ok1;
}

// THE UNIFIER: Subtle vintage silk-film glaze + soft sepia vignette + organic paper grain
// Ensures every character sprite, brush stroke, cloud, and effect breathes ONE unified atmosphere!
export function applySilkFilmGrade(ctx, { glazeAlpha = 22, vignetteAlpha = 52, grainCount = 140 } = {}) {
  const { p, width, height, utils, config } = ctx;
  const pal = config.palette;

  p.push();
  p.noStroke();
  // 1. Unified warm silk glaze
  if (glazeAlpha > 0) {
    p.fill(withAlpha(p, pal.silkBase, glazeAlpha));
    p.rect(0, 0, width, height);
  }

  // 2. Soft vintage film vignette around frame borders
  if (vignetteAlpha > 0) {
    const [r, g, b] = hexToRgb('#2a251c');
    const strips = 8;
    for (let i = 0; i < strips; i++) {
      const f = 1 - i / strips;
      const a = vignetteAlpha * Math.pow(f, 2.2) * 0.28;
      const padX = (i / strips) * width * 0.14;
      const padY = (i / strips) * height * 0.14;
      p.fill(r, g, b, a);
      p.rect(0, 0, width, padY * 0.8 + 14);
      p.rect(0, height - (padY * 0.8 + 14), width, padY * 0.8 + 14);
      p.rect(0, 0, padX * 0.8 + 14, height);
      p.rect(width - (padX * 0.8 + 14), 0, padX * 0.8 + 14, height);
    }
  }

  // 3. Deterministic silk/paper fiber speckles (alive subtle 8fps analog warmth)
  const rng = utils.createRng(5500 + getBoil(ctx));
  for (let i = 0; i < grainCount; i++) {
    const gx = rng() * width;
    const gy = rng() * height;
    const isLight = i % 3 === 0;
    p.fill(isLight ? withAlpha(p, pal.godRayGold, 22) : withAlpha(p, pal.ink, 18));
    p.rect(gx, gy, 1.5 + rng() * 2.2, 1.2 + rng() * 1.6);
  }
  p.pop();
}

// ---------------------------------------------------------------------------
// 5. Antique Carved Stone Seal & Organic Scattered Watercolor-Ink Lyrics
// ---------------------------------------------------------------------------

// Authentic transparent-background Chinese Zhuwen seal (朱文印 — NO solid filled red block! Sky breathes right through!)
export function drawCinnabarSeal(ctx, { x, y, text = '知我', size = 54, alpha = 195, scale = 1, rot = -0.04, colorHex = '#a84a42' } = {}) {
  const { p, utils } = ctx;
  const key = `zhuwen_seal_${text}_${Math.round(size)}_${colorHex}`;
  if (!p.__sealCache) p.__sealCache = new Map();

  let g = p.__sealCache.get(key);
  if (!g) {
    const px = Math.max(68, Math.round(size * 1.7));
    g = p.createGraphics(px, px);
    g.pixelDensity(1);
    g.clear();

    const rng = utils.createRng(text.charCodeAt(0) * 9973 + text.length * 31);
    const pad = px * 0.11;
    const box = px - pad * 2;
    const c2d = g.drawingContext;

    // Fine hand-carved outer stone border ONLY (transparent center — ZERO solid red fill block!)
    g.noFill();
    g.stroke(colorHex);
    g.strokeWeight(Math.max(2.2, px * 0.036));
    g.beginShape();
    const steps = 6;
    for (let i = 0; i <= steps; i++) g.vertex(pad + (box * i) / steps, pad + (rng() - 0.5) * px * 0.025);
    for (let i = 1; i <= steps; i++) g.vertex(pad + box + (rng() - 0.5) * px * 0.025, pad + (box * i) / steps);
    for (let i = steps - 1; i >= 0; i--) g.vertex(pad + (box * i) / steps, pad + box + (rng() - 0.5) * px * 0.025);
    for (let i = steps - 1; i >= 1; i--) g.vertex(pad + (rng() - 0.5) * px * 0.025, pad + (box * i) / steps);
    g.endShape(g.CLOSE);

    // Real loaded brush calligraphy via native Canvas2D font (bypasses p5.js comma-quoting bug!)
    c2d.save();
    c2d.fillStyle = colorHex;
    c2d.textAlign = 'center';
    c2d.textBaseline = 'middle';
    const chars = Array.from(text);
    if (chars.length <= 2) {
      c2d.font = `${Math.round(px * 0.38)}px "ZhiwoBrush", serif`;
      chars.forEach((ch, idx) => {
        const cy = chars.length === 1 ? px * 0.52 : px * (0.33 + idx * 0.35);
        c2d.fillText(ch, px * 0.50, cy);
      });
    } else {
      c2d.font = `${Math.round(px * 0.30)}px "ZhiwoBrush", serif`;
      chars.slice(0, 4).forEach((ch, idx) => {
        const col = idx < 2 ? 0.66 : 0.34;
        const row = idx % 2 === 0 ? 0.34 : 0.66;
        c2d.fillText(ch, px * col, px * row);
      });
    }
    c2d.restore();

    // Subtle carved-stone weathered ink gaps
    g.erase();
    for (let i = 0; i < 32; i++) {
      g.circle(pad + rng() * box, pad + rng() * box, px * (0.008 + rng() * 0.018));
    }
    g.noErase();
    p.__sealCache.set(key, g);
  }

  p.push();
  p.translate(x, y);
  p.rotate(rot);
  p.scale(scale);
  p.imageMode(p.CENTER);
  p.tint(255, alpha);
  p.image(g, 0, 0, size, size);
  p.noTint();
  p.pop();
}

// Organic scattered hand-painted ink-and-watercolor lyric phrases using REAL loaded brush calligraphy!
export function drawScatteredWatercolorLyric(ctx, phrases, { defaultColor = '#21373d' } = {}) {
  const { p, brush, width, height } = ctx;
  const overlay = p.__lyricOverlay;
  if (!overlay || !phrases || phrases.length === 0) return;

  // Painterly translucent mineral watercolor halo behind focal words
  if (brush) {
    brush.noStroke();
    for (const item of phrases) {
      if (item.wash) {
        brush.fill(item.washColor || '#c5d6cf', item.washOpacity || 32);
        brush.bleed(0.34);
        brush.fillTexture(0.45, 0.35);
        brush.circle(item.x, item.y, item.size * (item.washScale || 1.25));
      }
    }
    brush.noFill();
  }

  overlay.clear();
  const c2d = overlay.drawingContext;
  c2d.save();
  c2d.textAlign = 'center';
  c2d.textBaseline = 'middle';

  for (const item of phrases) {
    const [r, g, b] = hexToRgb(item.color || defaultColor);
    const a = (item.alpha !== undefined ? item.alpha : 218) / 255;
    const fontName = item.font || 'ZhiwoPoem';

    c2d.save();
    c2d.translate(item.x, item.y);
    c2d.rotate(item.rot || 0);
    c2d.font = `${Math.round(item.size)}px "${fontName}", serif`;

    // Subtle soft watercolor-ink bleed aura around brush strokes
    c2d.shadowColor = `rgba(${r}, ${g}, ${b}, ${Math.min(0.28, a * 0.25)})`;
    c2d.shadowBlur = Math.max(4, item.size * 0.14);
    c2d.fillStyle = `rgba(${r}, ${g}, ${b}, ${a})`;
    c2d.fillText(item.text, 0, 0);
    c2d.restore();
  }
  c2d.restore();

  p.push();
  p.resetMatrix();
  p.imageMode(p.CENTER);
  p.noLights();
  p.image(overlay, 0, 0, width, height);
  p.pop();
}

// Studio runtime default poetic lyric hook (auto-splits long lines into organic staggered watercolor phrases!)
export function drawLyrics(ctx) {
  const { lyric, t, width, height, config, utils } = ctx;
  if (!lyric || !lyric.text) return;
  const pal = config.palette;
  const u = width / 1280;
  const dur = Math.max(0.2, lyric.end - lyric.start);
  const progress = utils.clamp((t - lyric.start) / dur);
  const fadeIn = utils.smoothstep(0, 0.22, progress);
  const fadeOut = 1 - utils.smoothstep(0.82, 1.0, progress);
  const alpha = Math.min(fadeIn, fadeOut) * 228;
  if (alpha <= 2) return;

  // Split lyric naturally into 2–3 staggered floating phrases so it breathes like hand-painted scroll inscriptions
  const txt = lyric.text;
  const mid = Math.ceil(txt.length * 0.48);
  const p1 = txt.length > 6 ? txt.slice(0, mid) : txt;
  const p2 = txt.length > 6 ? txt.slice(mid) : '';
  const isCrimson = txt.includes('绝弦') || txt.includes('碎骨') || txt.includes('孤冢') || txt.includes('海棠');

  const driftY = (1 - fadeIn) * 14 * u;
  const phrases = [
    {
      text: p1,
      x: width * (lyric.x || 0.22),
      y: height * (lyric.y || 0.24) + driftY,
      size: Math.round(46 * u),
      rot: -0.03,
      font: 'ZhiwoPoem',
      color: pal.ink,
      alpha,
      wash: true,
      washColor: pal.mistSage,
      washOpacity: Math.round(28 * (alpha / 228)),
    },
  ];
  if (p2) {
    phrases.push({
      text: p2,
      x: width * ((lyric.x || 0.22) + 0.10),
      y: height * ((lyric.y || 0.24) + 0.085) + driftY * 1.2,
      size: Math.round(52 * u),
      rot: 0.025,
      font: 'ZhiwoBrush',
      color: isCrimson ? '#7d3834' : '#584431',
      alpha,
      wash: true,
      washColor: isCrimson ? '#e3b2ad' : '#fff1c2',
      washOpacity: Math.round(32 * (alpha / 228)),
    });
  }
  drawScatteredWatercolorLyric(ctx, phrases);
}

export function drawInkSwipeTransition(ctx, { progress = 0, dir = 1, colorHex = null } = {}) {
  if (progress <= 0 || progress >= 1) return;
  const { p, width, height, utils, config } = ctx;
  const pal = config.palette;
  const e = utils.easeInOutCubic(progress);
  const sweepX = dir > 0 ? utils.lerp(-width * 0.35, width * 1.35, e) : utils.lerp(width * 1.35, -width * 0.35, e);
  const bandW = width * 0.42 * Math.sin(progress * Math.PI);

  p.push();
  p.noStroke();
  p.fill(withAlpha(p, colorHex || pal.ink, 240));
  p.beginShape();
  p.vertex(sweepX - bandW, 0);
  p.vertex(sweepX + bandW * 0.8, 0);
  p.vertex(sweepX + bandW * 0.5, height);
  p.vertex(sweepX - bandW * 1.2, height);
  p.endShape(p.CLOSE);

  p.stroke(withAlpha(p, pal.godRayGold, 220 * Math.sin(progress * Math.PI)));
  p.strokeWeight(Math.max(2.5, width * 0.003));
  p.line(sweepX + bandW * 0.78, 0, sweepX + bandW * 0.48, height);
  p.pop();
}
