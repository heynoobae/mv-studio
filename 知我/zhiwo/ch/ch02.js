// Chapter 02: 初遇 · 夜江长歌 (33.0s - 56.0s, localT: 0.0s - 23.0s)
// Locked Directing Principle: Route A (Single Polished Sprite + Camera/FX) × Route B (Live 24fps Ink-Wash Motion & Concepts)
// Palette: Cool Moon-White Xuan Paper (#f1f5f7) + Clear Porcelain Indigo-Slate (#5c7e96 / #2c465e) + Warm Lantern Amber (#f0b85c)
//
// 6-Shot Breakdown (synced to lyrics.js 33.0s–56.0s):
//   Shot 1 ( 0.0s -  3.0s, 33.0–36.0s): 「月夕江皱秋波」 — Cool moonlit river dissolve-in, rippling moon shimmer & swaying ink reeds
//   Shot 2 ( 3.0s -  6.0s, 36.0–39.0s): 「满船清梦压星河」 — Overhead mirror-river starlight & lone ink skiff gliding through reflected Milky Way
//   Shot 3 ( 6.0s - 11.5s, 39.0–44.5s): 「但有夜雀无人和悲歌」 — Golden guqin ripple startles a flock of ink night-birds upward across the moon
//   Shot 4 (11.5s - 15.0s, 44.5–48.0s): 「削桐作琴看山色」 — 青衣剑客 seated playing guqin overlooking layered indigo-slate mountains
//   Shot 5 (15.0s - 17.5s, 48.0–50.5s): 「忽闻有长歌」 — Distant warm amber lantern piercing river mist + floating golden song ripples
//   Shot 6 (17.5s - 23.0s, 50.5–56.0s): 「蓑衣沾露渔樵夜归客」 — 蓑衣剑客 striding along dewy misty shore with warm glowing lantern -> Ch03
//
// Strictly deterministic pure function of ctx.t / ctx.localT / ctx.progress.

const PAL = {
  paper: '#f1f5f7',
  paperMist: '#e4edf2',
  mistIndigo: '#5d7f96',
  deepIndigo: '#2d475e',
  nightInk: '#1e2c3a',
  inkSoft: '#425566',
  gold: '#d6ae5c',
  lantern: '#f2be63',
  lanternCore: '#fff7de',
  terracotta: '#b84c3c',
  celadon: '#5c9a8e',
};

function drawCoolPaper(ctx, tint = PAL.paperMist, alpha = 28) {
  const { p, width, height, shared } = ctx;
  p.background(PAL.paper);
  if (alpha > 0) {
    p.push();
    p.noStroke();
    p.fill(shared.withAlpha(p, tint, alpha));
    p.rect(0, 0, width, height);
    p.pop();
  }
}

function drawLayeredRidge(ctx, { yBase, amp, color, opacity, seedOffset, shiftX = 0 }) {
  const { p, brush, width, height } = ctx;
  if (!brush) return;
  const pts = [];
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const x = width * (0.02 + f * 0.96);
    const n = p.noise(f * 3.4 + seedOffset + shiftX);
    const n2 = p.noise(f * 7.0 + seedOffset * 1.8 + shiftX) * 0.25;
    const y = Math.max(height * 0.08, Math.min(height * 0.96, yBase - (n * 0.78 + n2) * amp));
    pts.push([x, y]);
  }
  pts.push([width * 0.98, height * 0.97]);
  pts.push([width * 0.02, height * 0.97]);

  brush.noStroke();
  brush.fill(color, opacity);
  brush.bleed(0.18);
  brush.fillTexture(0.46, 0.34);
  brush.polygon(pts);
  brush.noFill();
}

function drawDewSparks(ctx, { count = 16, seed = 2101, t, driftX = 0.024, colorHex = PAL.gold, alphaScale = 1 }) {
  const { p, width, height, utils, shared } = ctx;
  if (alphaScale <= 0.01) return;
  const rng = utils.createRng(seed);
  const u = width / 1280;
  p.push();
  p.noStroke();
  for (let i = 0; i < count; i++) {
    const x0 = rng() * width;
    const y0 = height * (0.14 + rng() * 0.76);
    const spd = 0.5 + rng() * 0.8;
    const x = ((x0 + t * width * driftX * spd) % (width + 40) + (width + 40)) % (width + 40) - 20;
    const y = y0 + Math.sin(t * (1.1 + rng() * 0.8) + i * 1.9) * 16 * u;
    const r = (2.0 + rng() * 4.5) * u;
    const tw = 0.55 + 0.45 * Math.sin(t * 2.4 + i * 2.1);
    p.fill(shared.withAlpha(p, i % 4 === 0 ? '#ffffff' : colorHex, (95 + rng() * 80) * tw * alphaScale));
    p.circle(x, y, r * 2);
  }
  p.pop();
}

// ---------------------------------------------------------------------------
// Shot 1 (0.0s - 3.0s): 「月夕江皱秋波」 — Moonlit Autumn River & Swaying Reeds
// ---------------------------------------------------------------------------
function drawShot1(ctx) {
  const { p, brush, width, height, localT, utils, shared } = ctx;
  const u = width / 1280;
  const sp = utils.invLerp(0.0, 3.0, localT);
  const fadeIn = utils.smoothstep(0.0, 0.75, localT);
  const fadeOut = 1 - utils.smoothstep(2.55, 3.0, localT);
  const vis = fadeIn * fadeOut;

  drawCoolPaper(ctx, PAL.paperMist, 26);

  const moonX = width * utils.lerp(0.62, 0.58, sp);
  const moonY = height * 0.24;

  // 3 clean watercolor washes: indigo night sky + misty river + warm moon halo
  if (brush) {
    brush.noStroke();
    brush.fill(PAL.deepIndigo, Math.round(62 * vis));
    brush.bleed(0.26);
    brush.fillTexture(0.46, 0.34);
    brush.rect(width * 0.04, height * 0.05, width * 0.92, height * 0.44);

    brush.fill(PAL.mistIndigo, Math.round(52 * vis));
    brush.bleed(0.24);
    brush.rect(width * 0.04, height * 0.56, width * 0.92, height * 0.38);

    brush.fill(PAL.gold, Math.round(48 * vis));
    brush.bleed(0.35);
    brush.circle(moonX, moonY, 82 * u);
    brush.noFill();
  }

  drawLayeredRidge(ctx, {
    yBase: height * 0.57,
    amp: height * 0.16,
    color: PAL.mistIndigo,
    opacity: Math.round(64 * vis),
    seedOffset: 11.2,
    shiftX: sp * 0.18,
  });

  // Luminous pale moon & wrinkled autumn ripples (江皱秋波)
  p.push();
  p.noStroke();
  p.fill(shared.withAlpha(p, PAL.lanternCore, 240 * vis));
  p.ellipse(moonX, moonY, 80 * u, 80 * u, 64);

  for (let i = 0; i < 11; i++) {
    const f = i / 10;
    const ry = height * (0.60 + f * 0.28);
    const rx = moonX + Math.sin(localT * 2.4 + i * 1.3) * (10 + f * 18) * u;
    const rw = (82 - f * 30) * u;
    p.fill(shared.withAlpha(p, PAL.lantern, (135 - f * 65) * vis));
    p.ellipse(rx, ry, rw, (2.6 + f * 1.4) * u);
  }

  // Horizontal ink water-wrinkle strokes drifting leftward
  p.noFill();
  p.stroke(shared.withAlpha(p, PAL.deepIndigo, 95 * vis));
  p.strokeWeight(1.4 * u);
  for (let w = 0; w < 7; w++) {
    const wy = height * (0.62 + w * 0.045);
    const wx = width * (0.14 + (w % 3) * 0.24) - sp * 42 * u;
    const wave = Math.sin(localT * 2.2 + w * 1.4) * 5 * u;
    p.bezier(wx, wy, wx + 60 * u, wy + wave, wx + 130 * u, wy - wave, wx + 200 * u, wy);
  }
  p.pop();

  // Foreground ink reeds framing bottom-left swaying in autumn breeze
  if (brush) {
    const sway = Math.sin(localT * 2.1) * 14 * u;
    for (let r = 0; r < 6; r++) {
      const bx = width * (0.04 + r * 0.032);
      const h = (165 + (r % 3) * 52) * u;
      brush.set(r % 2 === 0 ? '2B' : 'HB', PAL.nightInk, (1.1 + (r % 2) * 0.35) * u);
      brush.spline([
        [bx, height * 0.98, 1.5],
        [bx + (14 + sway * 0.4) * u, height * 0.98 - h * 0.48, 1.1],
        [bx + (34 + sway) * u, height * 0.98 - h, 0.35],
      ], 0.55);
    }
  }
}

// ---------------------------------------------------------------------------
// Shot 2 (3.0s - 6.0s): 「满船清梦压星河」 — Mirror-River Starlight & Drifting Skiff
// ---------------------------------------------------------------------------
function drawShot2(ctx) {
  const { p, brush, width, height, localT, utils, shared } = ctx;
  const u = width / 1280;
  const sp = utils.invLerp(3.0, 6.0, localT);
  const fadeIn = utils.smoothstep(3.0, 3.45, localT);
  const fadeOut = 1 - utils.smoothstep(5.55, 6.0, localT);
  const vis = fadeIn * fadeOut;

  drawCoolPaper(ctx, '#dde7ef', 34);

  // 3 deep star-river washes (diagonal Milky Way reflection across water)
  if (brush) {
    brush.noStroke();
    brush.fill(PAL.deepIndigo, Math.round(92 * vis));
    brush.bleed(0.28);
    brush.fillTexture(0.48, 0.36);
    brush.rect(width * 0.04, height * 0.06, width * 0.92, height * 0.88);

    brush.fill(PAL.mistIndigo, Math.round(58 * vis));
    brush.bleed(0.34);
    brush.circle(width * 0.32, height * 0.62, 220 * u);

    brush.fill(PAL.gold, Math.round(42 * vis));
    brush.bleed(0.36);
    brush.circle(width * 0.72, height * 0.30, 175 * u);
    brush.noFill();
  }

  // Diagonal Milky Way starfield reflected on dark-indigo river
  const rng = utils.createRng(2209);
  p.push();
  p.noStroke();
  for (let i = 0; i < 68; i++) {
    const f = rng();
    const bandX = utils.lerp(width * 0.08, width * 0.94, f) + (rng() - 0.5) * width * 0.24;
    const bandY = utils.lerp(height * 0.84, height * 0.14, f) + (rng() - 0.5) * height * 0.24;
    const tw = 0.45 + 0.55 * Math.sin(localT * (2.0 + rng() * 2.5) + i * 1.3);
    const r = (1.1 + rng() * 2.4) * u;
    p.fill(shared.withAlpha(p, i % 4 === 0 ? PAL.lanternCore : '#eef6ff', (130 + rng() * 110) * tw * vis));
    p.circle(bandX, bandY, r * 2);
  }

  // Overhead poetic ink skiff gliding diagonally through the reflected star-river
  const sx = utils.lerp(width * 0.30, width * 0.60, utils.easeInOutCubic(sp));
  const sy = utils.lerp(height * 0.66, height * 0.44, utils.easeInOutCubic(sp));
  const ang = -0.34;

  // Expanding luminous silver-gold water wake ripples trailing behind the skiff
  p.noFill();
  for (let w = 0; w < 5; w++) {
    const back = (w + 1) * 34 * u;
    const wx = sx - Math.cos(ang) * back;
    const wy = sy - Math.sin(ang) * back;
    const wa = (1 - w / 5) * 125 * vis;
    p.stroke(shared.withAlpha(p, PAL.gold, wa));
    p.strokeWeight(1.5 * u);
    p.ellipse(wx, wy, (54 + w * 44) * u, (22 + w * 18) * u, 48);
  }

  // Overhead sleek skiff hull & warm bow lantern dot
  p.push();
  p.translate(sx, sy);
  p.rotate(ang);
  p.noStroke();
  p.fill(shared.withAlpha(p, PAL.nightInk, 228 * vis));
  p.beginShape();
  p.vertex(-92 * u, 0);
  p.bezierVertex(-48 * u, -24 * u, 48 * u, -24 * u, 96 * u, 0);
  p.bezierVertex(48 * u, 24 * u, -48 * u, 24 * u, -92 * u, 0);
  p.endShape(p.CLOSE);
  // Subtle bamboo awning roof + white-robed figure resting inside
  p.fill(shared.withAlpha(p, PAL.deepIndigo, 215 * vis));
  p.rect(-46 * u, -14 * u, 52 * u, 28 * u, 8 * u);
  p.fill(shared.withAlpha(p, '#f5f8f9', 225 * vis));
  p.ellipse(26 * u, 0, 26 * u, 16 * u);
  // Bow lantern warm glow
  shared.drawSoftGlow(p, 84 * u, 0, 34 * u, 34 * u, PAL.lantern, 115 * vis, 6);
  p.fill(shared.withAlpha(p, PAL.lanternCore, 245 * vis));
  p.circle(84 * u, 0, 7 * u);
  p.pop();
  p.pop();
}

// ---------------------------------------------------------------------------
// Shot 3A (6.0s - 8.6s) & Shot 3B (8.6s - 11.5s): 「但有夜雀无人和悲歌」 — Tight Reeds Burst -> Wide Moonlit Sky Pan
// ---------------------------------------------------------------------------
function drawShot3(ctx) {
  const { p, brush, width, height, localT, utils, shared } = ctx;
  const u = width / 1280;
  const isSkyCut = localT >= 8.6;
  const segSp = isSkyCut ? utils.invLerp(8.6, 11.5, localT) : utils.invLerp(6.0, 8.6, localT);
  const fadeIn = isSkyCut ? utils.smoothstep(8.6, 8.85, localT) : utils.smoothstep(6.0, 6.35, localT);
  const fadeOut = isSkyCut ? (1 - utils.smoothstep(11.05, 11.5, localT)) : (1 - utils.smoothstep(8.38, 8.6, localT));
  const vis = fadeIn * fadeOut;

  drawCoolPaper(ctx, PAL.paperMist, 26);

  if (!isSkyCut) {
    if (brush) {
      brush.noStroke();
      brush.fill(PAL.deepIndigo, Math.round(64 * vis));
      brush.bleed(0.26);
      brush.rect(width * 0.04, height * 0.08, width * 0.92, height * 0.50);
      brush.fill(PAL.mistIndigo, Math.round(52 * vis));
      brush.rect(width * 0.04, height * 0.62, width * 0.92, height * 0.32);
      brush.noFill();
    }
    const pulseP = utils.easeOutCubic(segSp);
    p.push();
    p.noFill();
    for (let i = 0; i < 4; i++) {
      const rp = utils.clamp(pulseP - i * 0.14);
      if (rp <= 0) continue;
      p.stroke(shared.withAlpha(p, PAL.gold, (1 - rp) * 165 * vis));
      p.strokeWeight(2.0 * u);
      const d = (32 + rp * width * 0.78);
      p.ellipse(width * 0.24, height * 0.78, d, d * 0.42, 64);
    }
    const rng = utils.createRng(2307);
    for (let b = 0; b < 6; b++) {
      const bp = utils.easeOutCubic(utils.clamp(segSp * 1.25 - b * 0.07));
      const bx = utils.lerp(width * (0.10 + rng() * 0.20), width * (0.62 + rng() * 0.34), bp);
      const by = utils.lerp(height * (0.82 + rng() * 0.14), height * (0.06 + rng() * 0.32), bp);
      const flap = Math.sin(localT * (12 + b) + b * 1.7) * 14 * u;
      const ws = (22 + (b % 3) * 7) * u;
      p.stroke(shared.withAlpha(p, PAL.nightInk, 232 * vis));
      p.strokeWeight(2.8 * u);
      p.beginShape();
      p.vertex(bx - ws, by - flap);
      p.quadraticVertex(bx - ws * 0.38, by - 9 * u, bx, by);
      p.quadraticVertex(bx + ws * 0.38, by - 9 * u, bx + ws, by - flap);
      p.endShape();
    }
    p.pop();
    if (brush) {
      const shake = Math.exp(-Math.max(0, localT - 6.1) * 2.2) * Math.sin(localT * 16) * 22 * u;
      for (let r = 0; r < 9; r++) {
        const bx = width * (0.02 + r * 0.042);
        const h = (210 + (r % 3) * 68) * u;
        brush.set(r % 2 === 0 ? '2B' : 'HB', PAL.nightInk, 1.45 * u);
        brush.spline([
          [bx, height * 0.98, 1.8],
          [bx + 26 * u + shake * 0.4, height * 0.98 - h * 0.5, 1.2],
          [bx + 56 * u + shake, height * 0.98 - h, 0.35],
        ], 0.55);
      }
    }
    shared.drawPetals(ctx, { count: 12, seed: 2309, windX: 95, fallY: -18, colorHex: PAL.terracotta, alpha: Math.round(150 * vis) });
    return;
  }

  const moonX = width * utils.lerp(0.64, 0.70, segSp);
  const moonY = height * utils.lerp(0.32, 0.25, segSp);
  if (brush) {
    brush.noStroke();
    brush.fill(PAL.deepIndigo, Math.round(74 * vis));
    brush.bleed(0.28);
    brush.fillTexture(0.46, 0.34);
    brush.rect(width * 0.04, height * 0.05, width * 0.92, height * 0.66);
    brush.fill(PAL.gold, Math.round(62 * vis));
    brush.bleed(0.36);
    brush.circle(moonX, moonY, 108 * u);
    brush.noFill();
  }
  shared.drawGodRays(ctx, {
    originX: moonX, originY: moonY,
    count: 5, spreadAngle: 0.75, baseAngle: 2.25, length: width * 0.85,
    colorHex: PAL.lanternCore, alpha: Math.round(30 * vis),
  });
  p.push();
  p.noStroke();
  p.fill(shared.withAlpha(p, PAL.lanternCore, 245 * vis));
  p.ellipse(moonX, moonY, 114 * u, 114 * u, 64);
  const rng2 = utils.createRng(2388);
  p.noFill();
  for (let b = 0; b < 11; b++) {
    const bp = utils.easeOutCubic(utils.clamp(segSp * 1.15 - b * 0.04));
    const bx = utils.lerp(width * (0.06 + rng2() * 0.18), width * (0.76 + rng2() * 0.28), bp);
    const by = utils.lerp(height * (0.68 + rng2() * 0.18), height * (0.08 + rng2() * 0.34), bp);
    const flap = Math.sin(localT * (10 + b * 0.6) + b * 1.8) * 9 * u;
    const ws = (14 + (b % 3) * 4) * u * (1 - bp * 0.25);
    p.stroke(shared.withAlpha(p, PAL.nightInk, (225 - b * 7) * vis));
    p.strokeWeight(2.1 * u);
    p.beginShape();
    p.vertex(bx - ws, by - flap);
    p.quadraticVertex(bx - ws * 0.38, by - 6 * u, bx, by);
    p.quadraticVertex(bx + ws * 0.38, by - 6 * u, bx + ws, by - flap);
    p.endShape();
  }
  p.pop();
  drawDewSparks(ctx, { count: 18, seed: 2311, t: localT - 8.6, driftX: 0.04, alphaScale: vis * 0.9 });
}

// ---------------------------------------------------------------------------
// Shot 4 (11.5s - 15.0s): 「削桐作琴看山色」 — Seated 青衣剑客 Facing Misty Mountains
// ---------------------------------------------------------------------------
function drawShot4(ctx) {
  const { p, brush, width, height, localT, utils, shared } = ctx;
  const u = width / 1280;
  const sp = utils.invLerp(11.5, 15.0, localT);
  const fadeIn = utils.smoothstep(11.5, 12.0, localT);
  const fadeOut = 1 - utils.smoothstep(14.5, 15.0, localT);
  const vis = fadeIn * fadeOut;
  const zoom = utils.lerp(1.0, 1.05, utils.easeInOutCubic(sp));
  const s = u * zoom;

  drawCoolPaper(ctx, PAL.paperMist, 26);

  // Airy sky + layered misty indigo mountains (zero flat black blocks!)
  if (brush) {
    brush.noStroke();
    brush.fill(PAL.mistIndigo, Math.round(54 * vis));
    brush.bleed(0.26);
    brush.fillTexture(0.46, 0.34);
    brush.rect(width * 0.04, height * 0.05, width * 0.92, height * 0.46);
    brush.noFill();
  }

  drawLayeredRidge(ctx, {
    yBase: height * 0.66,
    amp: height * 0.24,
    color: PAL.mistIndigo,
    opacity: Math.round(62 * vis),
    seedOffset: 14.1,
    shiftX: sp * 0.16,
  });
  drawLayeredRidge(ctx, {
    yBase: height * 0.78,
    amp: height * 0.18,
    color: PAL.deepIndigo,
    opacity: Math.round(72 * vis),
    seedOffset: 19.4,
    shiftX: sp * 0.32,
  });

  // Painterly misty shoreline stone terrace at lower-right/center
  const deckY = height * 0.80;
  if (brush) {
    brush.noStroke();
    brush.fill('#4c6475', Math.round(86 * vis));
    brush.bleed(0.22);
    brush.polygon([
      [width * 0.18, height * 0.97],
      [width * 0.24, deckY + 8 * s],
      [width * 0.78, deckY - 6 * s],
      [width * 0.98, deckY + 12 * s],
      [width * 0.98, height * 0.97],
    ]);
    brush.noFill();
  }

  // Grounding contact shadow + Route A single crisp seated sprite (ch01QinPlay1)
  p.push();
  p.noStroke();
  p.fill(shared.withAlpha(p, PAL.deepIndigo, 64 * vis));
  p.ellipse(width * 0.58, deckY + 14 * s, 275 * s, 28 * s);
  p.pop();

  shared.drawCharSprite(ctx, 'ch01QinPlay1', {
    x: width * 0.58,
    y: deckY + 22 * s,
    height: 360 * s,
    flip: 1,
    alpha: Math.round(248 * vis),
    tintHex: '#f5f8fa',
    breathAmp: 0.0035,
    breathSpeed: 1.5,
    swayAmp: 0.002,
    anchorY: 0.92,
  });

  // Flowing golden guqin melody arcs drifting out toward the mountains on the left
  shared.drawSoundStrings(ctx, {
    x1: width * 0.52, y1: deckY - 78 * s,
    x2: width * 0.06, y2: height * 0.36,
    count: 5, spread: 18 * u, amp: 28 * u,
    colorHex: PAL.gold, flameAccent: false, alpha: Math.round(145 * vis),
  });

  drawDewSparks(ctx, { count: 14, seed: 2404, t: localT - 11.5, driftX: -0.025, alphaScale: vis * 0.8 });
}

// ---------------------------------------------------------------------------
// Shot 5 (15.0s - 17.5s): 「忽闻有长歌」 — Warm Lantern Piercing Mist + Song Waves
// ---------------------------------------------------------------------------
function drawShot5(ctx) {
  const { p, brush, width, height, localT, utils, shared } = ctx;
  const u = width / 1280;
  const sp = utils.invLerp(15.0, 17.5, localT);
  const fadeIn = utils.smoothstep(15.0, 15.4, localT);
  const fadeOut = 1 - utils.smoothstep(17.05, 17.5, localT);
  const vis = fadeIn * fadeOut;

  drawCoolPaper(ctx, '#e2ebf0', 32);

  // Thick swirling indigo-slate night fog
  if (brush) {
    brush.noStroke();
    brush.fill(PAL.deepIndigo, Math.round(82 * vis));
    brush.bleed(0.30);
    brush.fillTexture(0.48, 0.36);
    brush.rect(width * 0.04, height * 0.06, width * 0.92, height * 0.88);

    // Approaching warm amber lantern halo blooming through mist on right third
    const lx = width * utils.lerp(0.82, 0.72, utils.easeOutCubic(sp));
    const ly = height * 0.54 + Math.sin(localT * 4.2) * 5 * u;
    brush.fill(PAL.lantern, Math.round((46 + sp * 42) * vis));
    brush.bleed(0.38);
    brush.circle(lx, ly, (88 + sp * 68) * u);
    brush.noFill();
  }

  const lx = width * utils.lerp(0.82, 0.72, utils.easeOutCubic(sp));
  const ly = height * 0.54 + Math.sin(localT * 4.2) * 5 * u;

  // Distant misty bamboo-hat traveler silhouette emerging behind the lantern glow
  p.push();
  p.noStroke();
  p.fill(shared.withAlpha(p, PAL.nightInk, (115 + sp * 65) * vis));
  // Conical bamboo hat + sweeping straw cloak silhouette
  p.beginShape();
  p.vertex(lx + 10 * u, ly - 56 * u);
  p.vertex(lx + 44 * u, ly - 74 * u);
  p.vertex(lx + 78 * u, ly - 56 * u);
  p.endShape(p.CLOSE);
  p.beginShape();
  p.vertex(lx + 24 * u, ly - 54 * u);
  p.bezierVertex(lx + 12 * u, ly - 8 * u, lx + 8 * u, ly + 44 * u, lx + 22 * u, ly + 78 * u);
  p.vertex(lx + 70 * u, ly + 78 * u);
  p.bezierVertex(lx + 84 * u, ly + 36 * u, lx + 74 * u, ly - 16 * u, lx + 60 * u, ly - 54 * u);
  p.endShape(p.CLOSE);
  p.pop();

  // Warm lantern point & volumetric soft glow
  shared.drawSoftGlow(p, lx, ly, (74 + sp * 36) * u, (74 + sp * 36) * u, PAL.lantern, 130 * vis, 8);
  p.push();
  p.noStroke();
  p.fill(shared.withAlpha(p, PAL.lanternCore, 248 * vis));
  p.circle(lx, ly, 14 * u);

  // Floating golden vocal-song wave arcs ("忽闻有长歌") drifting leftward through the mist
  p.noFill();
  for (let i = 0; i < 4; i++) {
    const phase = ((sp * 1.15 + i * 0.25) % 1);
    const rx = utils.lerp(lx - 30 * u, width * 0.10, phase);
    const ry = ly - 24 * u + Math.sin(phase * 5.2 + i) * 28 * u;
    const ra = Math.sin(phase * Math.PI) * 165 * vis;
    p.stroke(shared.withAlpha(p, PAL.gold, ra));
    p.strokeWeight(1.8 * u);
    p.bezier(rx, ry, rx - 38 * u, ry - 18 * u, rx - 78 * u, ry + 18 * u, rx - 118 * u, ry - 8 * u);
  }
  p.pop();

  drawDewSparks(ctx, { count: 16, seed: 2505, t: localT - 15.0, driftX: -0.04, colorHex: PAL.lantern, alphaScale: vis * 0.9 });
}

// ---------------------------------------------------------------------------
// Shot 6A (17.5s - 20.2s) & Shot 6B (20.2s - 23.0s): 「蓑衣沾露渔樵夜归客」 — Striding Shore Pan -> Closer Lantern Push-In
// ---------------------------------------------------------------------------
function drawShot6(ctx) {
  const { p, brush, width, height, localT, utils, shared } = ctx;
  const u = width / 1280;
  const isClose = localT >= 20.2;
  const segSp = isClose ? utils.invLerp(20.2, 23.0, localT) : utils.invLerp(17.5, 20.2, localT);
  const fadeIn = isClose ? utils.smoothstep(20.2, 20.45, localT) : utils.smoothstep(17.5, 17.95, localT);
  const fadeOut = isClose ? (1 - utils.smoothstep(22.45, 23.0, localT)) : (1 - utils.smoothstep(19.95, 20.2, localT));
  const vis = fadeIn * fadeOut;

  drawCoolPaper(ctx, PAL.paperMist, 26);

  const zoom = isClose ? utils.lerp(1.22, 1.32, utils.easeInOutCubic(segSp)) : 1.0;
  const hx = isClose
    ? utils.lerp(width * 0.56, width * 0.52, utils.easeOutCubic(segSp))
    : utils.lerp(width * 0.72, width * 0.56, utils.easeOutCubic(segSp));
  const stepBob = isClose ? Math.sin(localT * 1.8) * 2.5 * u : Math.abs(Math.sin((localT - 17.5) * 3.4)) * 6.5 * u;
  const groundY = isClose ? height * 0.96 : height * 0.85;

  if (brush) {
    brush.noStroke();
    brush.fill(PAL.deepIndigo, Math.round(68 * vis));
    brush.bleed(0.26);
    brush.fillTexture(0.46, 0.34);
    brush.rect(width * 0.04, height * 0.05, width * 0.92, height * 0.54);

    brush.fill(PAL.lantern, Math.round(62 * vis));
    brush.bleed(0.36);
    brush.circle(hx + 76 * u * zoom, groundY - 175 * u * zoom - stepBob, 146 * u * zoom);

    brush.fill('#475c6e', Math.round(84 * vis));
    brush.bleed(0.24);
    brush.polygon([
      [width * 0.02, height * 0.97],
      [width * 0.02, groundY + 14 * u],
      [width * 0.44, groundY - 8 * u],
      [width * 0.86, groundY + 2 * u],
      [width * 0.98, groundY - 14 * u],
      [width * 0.98, height * 0.97],
    ]);
    brush.noFill();
  }

  drawLayeredRidge(ctx, {
    yBase: height * 0.64,
    amp: height * 0.16,
    color: PAL.mistIndigo,
    opacity: Math.round(56 * vis),
    seedOffset: 26.2,
    shiftX: (isClose ? 0.35 : 0) + segSp * 0.25,
  });

  p.push();
  p.noStroke();
  p.fill(shared.withAlpha(p, PAL.nightInk, 72 * vis));
  p.ellipse(hx, groundY + 6 * u, 185 * u * zoom, 26 * u);
  p.pop();

  shared.drawCharSprite(ctx, 'ch02RaincoatLantern', {
    x: hx,
    y: groundY + 10 * u - stepBob,
    height: 418 * u * zoom,
    flip: 1,
    alpha: Math.round(252 * vis),
    tintHex: '#f7f8fa',
    breathAmp: 0.004,
    breathSpeed: 1.8,
    swayAmp: 0.005,
    anchorY: 0.95,
  });

  const lx = hx + 72 * u * zoom;
  const ly = groundY - 165 * u * zoom - stepBob;
  shared.drawSoftGlow(p, lx, ly, 96 * u * zoom, 96 * u * zoom, PAL.lantern, 118 * vis, 8);

  if (isClose) {
    shared.drawSoundStrings(ctx, {
      x1: width * 0.02, y1: height * 0.44,
      x2: hx - 20 * u, y2: height * 0.36,
      count: 5, spread: 16 * u, amp: 24 * u,
      colorHex: PAL.gold, flameAccent: false, alpha: Math.round(145 * vis),
    });
  }

  if (brush) {
    const sway = Math.sin(localT * 2.5) * 16 * u;
    for (let r = 0; r < 5; r++) {
      const rx = width * (0.04 + r * 0.04) - segSp * 44 * u;
      const rh = (170 + (r % 3) * 48) * u;
      brush.set('2B', PAL.nightInk, 1.4 * u);
      brush.spline([
        [rx, height * 0.99, 1.6],
        [rx + 18 * u + sway * 0.4, height * 0.99 - rh * 0.5, 1.1],
        [rx + 38 * u + sway, height * 0.99 - rh, 0.35],
      ], 0.55);
    }
  }

  p.push();
  p.noStroke();
  p.fill(shared.withAlpha(p, PAL.paper, 58 * vis));
  p.rect(0, height * 0.91, width, height * 0.10);
  p.pop();

  drawDewSparks(ctx, { count: 24, seed: 2608, t: localT - 17.5, driftX: -0.032, colorHex: PAL.lantern, alphaScale: vis * 0.95 });
}

export function draw(ctx) {
  const { localT, shared } = ctx;

  if (localT < 3.0) {
    drawShot1(ctx);
  } else if (localT < 6.0) {
    drawShot2(ctx);
  } else if (localT < 11.5) {
    drawShot3(ctx);
  } else if (localT < 15.0) {
    drawShot4(ctx);
  } else if (localT < 17.5) {
    drawShot5(ctx);
  } else {
    drawShot6(ctx);
  }

  shared.applySilkFilmGrade(ctx, { glazeAlpha: 0, vignetteAlpha: 14, grainCount: 75 });
}
