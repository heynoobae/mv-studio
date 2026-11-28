// Chapter 01: 序幕 · 星河孤舟 (0.0s - 33.0s)
// Benchmark reference chapter — minimalist p5.brush watercolor restraint + tight 3.3s–4.2s shot rhythm
// + restrained narrative characters & sword/guqin motifs (zero clutter, zero garish colors).
//
// 9-Shot Breakdown (synced to 0–10s quiet intro & 10.2s orchestral bloom):
//   Shot 1 ( 0.0s -  3.5s, 3.5s): Ink drop blooms on Xuan paper + cursive title "知我"
//   Shot 2 ( 3.5s -  6.8s, 3.3s): Close-up — cold sword hilt tied with broken gold string & dried begonia (bookend motif)
//   Shot 3 ( 6.8s - 10.2s, 3.4s): Close-up — minimalist ink hand plucks taut bronze guqin string over rising slate tide
//   Shot 4 (10.2s - 13.8s, 3.6s): 10.2s bloom — sweeping watercolor mountains, golden harmonic ribbon & drifting sparks
//   Shot 5 (13.8s - 17.5s, 3.7s): Mid-wide — solitary white-and-ink swordsman on mist-wrapped cliff gazing over canyon
//   Shot 6 (17.5s - 21.0s, 3.5s): Sky tilt-up — parting slate clouds, quiet full moon & distant gliding night birds
//   Shot 7 (21.0s - 25.0s, 4.0s): Wide river pan — lone ink skiff with bamboo-hat traveler & single warm bow lantern
//   Shot 8 (25.0s - 29.2s, 4.2s): Mid close-up push-in — swordsman seated at bow playing guqin, sword resting beside him
//   Shot 9 (29.2s - 33.0s, 3.8s): Moonlit water ripples expanding into soft paper dissolve -> [00:33] Ch02 vocal entry
//
// Strictly deterministic pure function of ctx.t / ctx.localT / ctx.progress.

const PAL = {
  paper: '#f2f5f6',
  paperWarm: '#e7eef1',
  mistBlue: '#628394',
  deepSlate: '#365061',
  ink: '#222b33',
  inkSoft: '#44525e',
  robeWhite: '#f5f8f9',
  robeShade: '#d3dee3',
  bladeSilver: '#d5dfe6',
  gold: '#d1aa5e',
  bronze: '#b48745',
  terracotta: '#c44d3c',
  warmLantern: '#f0b85c',
};

// Lightweight Xuan paper base (uses fast p5 background + subtle corner wash so live preview stays silky smooth!)
function drawCleanPaperBase(ctx, tint = PAL.paperWarm, edgeAlpha = 26) {
  const { p, width, height, shared } = ctx;
  p.background(PAL.paper);
  if (edgeAlpha > 0) {
    p.push();
    p.noStroke();
    p.fill(shared.withAlpha(p, tint, edgeAlpha));
    p.rect(0, 0, width, height);
    p.pop();
  }
}

function drawGentleMountain(ctx, { yBase, amp, color, opacity, seedOffset, shiftX = 0, rise = 1 }) {
  const { p, brush, width, height } = ctx;
  if (!brush || rise <= 0.01) return;
  const pts = [];
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const x = width * (0.02 + f * 0.96);
    const n = p.noise(f * 3.6 + seedOffset + shiftX);
    const n2 = p.noise(f * 7.2 + seedOffset * 1.9 + shiftX) * 0.24;
    const y = Math.max(height * 0.06, Math.min(height * 0.96, yBase - (n * 0.8 + n2) * amp * rise));
    pts.push([x, y]);
  }
  pts.push([width * 0.98, height * 0.97]);
  pts.push([width * 0.02, height * 0.97]);

  brush.noStroke();
  brush.fill(color, opacity);
  brush.bleed(0.16);
  brush.fillTexture(0.45, 0.34);
  brush.polygon(pts);
  brush.noFill();
}

function drawFloatingSparks(ctx, { count = 18, seed = 9001, t, driftSpeed = 0.04, alphaScale = 1 }) {
  const { p, width, height, utils, shared } = ctx;
  if (alphaScale <= 0.01) return;
  const rng = utils.createRng(seed);
  const u = width / 1280;

  p.push();
  p.noStroke();
  for (let i = 0; i < count; i++) {
    const x0 = rng() * width;
    const y0 = rng() * height * 0.84;
    const speed = 0.45 + rng() * 0.75;
    const x = ((x0 + t * width * driftSpeed * speed) % (width + 40) + (width + 40)) % (width + 40) - 20;
    const y = y0 + Math.sin(t * (0.9 + rng() * 0.7) + i * 1.7) * 20 * u;
    const r = (2.8 + rng() * 6.5) * u;
    const hex = i % 3 === 0 ? PAL.terracotta : PAL.gold;
    const a = (110 + rng() * 75) * alphaScale;
    p.fill(shared.withAlpha(p, hex, a));
    p.circle(x, y, r * 2);
  }
  p.pop();
}

function drawTitleOverlay(ctx, alpha255, scale = 1) {
  const { p, width, height } = ctx;
  if (alpha255 <= 2 || !p.__lyricOverlay) return;
  const overlay = p.__lyricOverlay;
  const u = width / 1280;

  overlay.clear();
  const c2d = overlay.drawingContext;
  c2d.save();
  c2d.textAlign = 'center';
  c2d.textBaseline = 'middle';

  const a = alpha255 / 255;
  c2d.translate(width * 0.5, height * 0.48);
  c2d.scale(scale, scale);

  c2d.font = `${Math.round(134 * u)}px "ZhiwoBrush", serif`;
  c2d.fillStyle = `rgba(181, 129, 61, ${a * 0.24})`;
  c2d.fillText('知 我', 6 * u, 4 * u);

  c2d.shadowColor = `rgba(34, 40, 48, ${a * 0.22})`;
  c2d.shadowBlur = 10 * u;
  c2d.font = `${Math.round(122 * u)}px "ZhiwoPoem", serif`;
  c2d.fillStyle = `rgba(34, 40, 48, ${a * 0.92})`;
  c2d.fillText('知 我', 0, 0);

  c2d.shadowBlur = 0;
  c2d.font = `${Math.round(20 * u)}px "ZhiwoBrush", serif`;
  c2d.fillStyle = `rgba(107, 135, 150, ${a * 0.85})`;
  c2d.fillText('高 山 流 水  ·  一 曲 知 音', 0, 86 * u);
  c2d.restore();

  p.push();
  p.resetMatrix();
  p.imageMode(p.CENTER);
  p.noLights();
  p.image(overlay, 0, 0, width, height);
  p.pop();
}

// Restrained ink-wash dried begonia blossom (4–5 delicate petals, muted terracotta)
function drawMinimalBegonia(p, shared, x, y, size, rot = 0, alpha = 225) {
  p.push();
  p.translate(x, y);
  p.rotate(rot);
  p.noStroke();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    p.push();
    p.rotate(a);
    p.fill(shared.withAlpha(p, PAL.terracotta, alpha * (0.82 + (i % 2) * 0.14)));
    p.ellipse(size * 0.52, 0, size * 0.92, size * 0.58);
    p.pop();
  }
  p.fill(shared.withAlpha(p, PAL.gold, alpha));
  p.circle(0, 0, size * 0.34);
  p.pop();
}

// ---------------------------------------------------------------------------
// Shot 1 (0.0s - 3.5s): Single Ink Drop Blooms on Silent Xuan Paper + Title
// ---------------------------------------------------------------------------
function drawShot1(ctx) {
  const { p, brush, width, height, localT, utils, shared } = ctx;
  const u = width / 1280;
  drawCleanPaperBase(ctx, '#ebe5d9', 22);

  const cx = width * 0.5;
  const cy = height * 0.5;

  if (localT < 1.05) {
    const fallP = utils.easeInCubic(utils.invLerp(0.1, 1.0, localT));
    const dy = utils.lerp(height * 0.14, cy, fallP);
    p.push();
    p.noStroke();
    p.fill(shared.withAlpha(p, PAL.ink, 215));
    p.ellipse(cx, dy, 7.5 * u, (9 + fallP * 11) * u);
    p.pop();
  }

  if (localT >= 0.95) {
    const bloomP = utils.easeOutCubic(utils.invLerp(0.95, 3.3, localT));
    const fadeOut = 1 - utils.smoothstep(2.9, 3.5, localT);

    if (brush) {
      brush.noStroke();
      brush.fill(PAL.mistBlue, Math.round(54 * bloomP * fadeOut));
      brush.bleed(0.3);
      brush.fillTexture(0.48, 0.34);
      brush.circle(cx, cy, (38 + bloomP * 235) * u);

      brush.fill(PAL.gold, Math.round(30 * bloomP * fadeOut));
      brush.circle(cx + 85 * u, cy - 42 * u, (18 + bloomP * 88) * u);
      brush.noFill();
    }

    p.push();
    p.noFill();
    for (let i = 0; i < 3; i++) {
      const rp = utils.clamp(bloomP - i * 0.16);
      if (rp <= 0) continue;
      p.stroke(shared.withAlpha(p, PAL.ink, (1 - rp) * 85 * fadeOut));
      p.strokeWeight(1.3 * u);
      const d = (28 + rp * 440) * u;
      p.ellipse(cx, cy, d, d, 64);
    }
    p.pop();

    const titleA = utils.smoothstep(1.25, 1.95, localT) * (1 - utils.smoothstep(2.75, 3.45, localT)) * 245;
    drawTitleOverlay(ctx, titleA, 0.96 + bloomP * 0.05);
  }
}

// ---------------------------------------------------------------------------
// Shot 2 (3.5s - 6.8s): Close-Up — Cold Sword Hilt, Broken Gold String & Begonia
// ---------------------------------------------------------------------------
function drawShot2(ctx) {
  const { p, brush, width, height, localT, utils, shared } = ctx;
  const u = width / 1280;
  const sp = utils.invLerp(3.5, 6.8, localT);
  const fadeIn = utils.smoothstep(3.5, 4.05, localT);
  const fadeOut = 1 - utils.smoothstep(6.25, 6.8, localT);
  const vis = fadeIn * fadeOut;
  const zoom = utils.lerp(1.0, 1.07, utils.easeInOutCubic(sp));

  drawCleanPaperBase(ctx, '#e9e4d9', 26);

  // 2 restrained watercolor washes behind diagonal sword composition
  if (brush) {
    brush.noStroke();
    brush.fill(PAL.mistBlue, Math.round(52 * vis));
    brush.bleed(0.28);
    brush.fillTexture(0.46, 0.34);
    brush.circle(width * 0.44, height * 0.54, 215 * u * zoom);

    brush.fill(PAL.gold, Math.round(32 * vis));
    brush.bleed(0.32);
    brush.circle(width * 0.62, height * 0.39, 105 * u * zoom);
    brush.noFill();
  }

  // Prefer hand-painted transparent sprite when available, with smooth camera zoom & glint
  const cx = width * 0.50;
  const cy = height * 0.52;
  const s = u * zoom;
  const drewSwordSprite = shared.drawCharSprite(ctx, 'ch01SwordHilt', {
    x: cx,
    y: cy,
    height: height * 0.74 * zoom,
    alpha: Math.round(250 * vis),
    tintHex: '#f8fafb',
    breathAmp: 0.004,
    breathSpeed: 1.5,
    swayAmp: 0.008,
    anchorY: 0.5,
  });
  if (drewSwordSprite) {
    const glintX = utils.lerp(width * 0.34, width * 0.54, utils.easeInOutCubic(sp));
    const glintY = utils.lerp(height * 0.68, height * 0.48, utils.easeInOutCubic(sp));
    shared.drawSparkle(ctx, glintX, glintY, 13 * s, '#fff7de', 180 * vis);
    drawFloatingSparks(ctx, { count: 7, seed: 2204, t: localT - 3.5, driftSpeed: 0.022, alphaScale: vis * 0.72 });
    return;
  }

  // Fallback vector diagonal cold-iron sword
  const ang = -0.52; // graceful diagonal tilt
  p.push();
  p.translate(cx, cy);
  p.rotate(ang);

  // Soft ink ground shadow under sword
  p.noStroke();
  p.fill(shared.withAlpha(p, PAL.deepSlate, 34 * vis));
  p.ellipse(-20 * s, 18 * s, 520 * s, 26 * s);

  // Cold silver-slate blade tapering cleanly to a sharp wuxia tip on lower-left
  p.fill(shared.withAlpha(p, PAL.bladeSilver, 232 * vis));
  p.stroke(shared.withAlpha(p, PAL.ink, 210 * vis));
  p.strokeWeight(1.8 * s);
  p.beginShape();
  p.vertex(-515 * s, 0);
  p.vertex(-470 * s, -7.5 * s);
  p.vertex(-24 * s, -11 * s);
  p.vertex(-24 * s, 11 * s);
  p.vertex(-470 * s, 7.5 * s);
  p.endShape(p.CLOSE);

  // Central blade ridge glint (subtle moonlight sheen sliding along blade)
  const glintX = utils.lerp(-360, -60, utils.easeInOutCubic(sp)) * s;
  p.stroke(shared.withAlpha(p, '#ffffff', 180 * vis));
  p.strokeWeight(1.4 * s);
  p.line(-440 * s, 0, -28 * s, 0);
  shared.drawSparkle(ctx, glintX, 0, 12 * s, '#fff7de', 175 * vis);

  // Minimalist dark-bronze & ink crossguard (护手)
  p.fill(shared.withAlpha(p, PAL.ink, 238 * vis));
  p.stroke(shared.withAlpha(p, PAL.bronze, 195 * vis));
  p.strokeWeight(1.6 * s);
  p.beginShape();
  p.vertex(-24 * s, -34 * s);
  p.vertex(-8 * s, -22 * s);
  p.vertex(-8 * s, 22 * s);
  p.vertex(-24 * s, 34 * s);
  p.vertex(-32 * s, 20 * s);
  p.vertex(-32 * s, -20 * s);
  p.endShape(p.CLOSE);

  // Wrapped ink-cloth sword hilt (剑柄)
  p.fill(shared.withAlpha(p, '#2c333c', 240 * vis));
  p.stroke(shared.withAlpha(p, PAL.ink, 220 * vis));
  p.strokeWeight(1.6 * s);
  p.rect(-8 * s, -9.5 * s, 146 * s, 19 * s, 4 * s);

  // Crisp cross-wrap ink bindings
  p.stroke(shared.withAlpha(p, PAL.paper, 90 * vis));
  p.strokeWeight(1.2 * s);
  for (let i = 0; i < 6; i++) {
    const wx = (12 + i * 21) * s;
    p.line(wx - 6 * s, -9 * s, wx + 6 * s, 9 * s);
    p.line(wx + 6 * s, -9 * s, wx - 6 * s, 9 * s);
  }

  // Pommel ring (剑首)
  p.fill(shared.withAlpha(p, PAL.bronze, 220 * vis));
  p.stroke(shared.withAlpha(p, PAL.ink, 220 * vis));
  p.ellipse(144 * s, 0, 22 * s, 24 * s);

  // Tied broken golden guqin string fluttering softly from pommel (bookend narrative motif!)
  const sway = Math.sin(localT * 2.6) * 22 * s;
  const sway2 = Math.cos(localT * 3.1) * 16 * s;
  p.noFill();
  p.stroke(shared.withAlpha(p, PAL.gold, 235 * vis));
  p.strokeWeight(2.0 * s);
  p.bezier(
    152 * s, 2 * s,
    210 * s, 36 * s + sway * 0.5,
    275 * s, 72 * s + sway,
    330 * s, 118 * s + sway2
  );
  // Second shorter frayed broken string strand
  p.stroke(shared.withAlpha(p, PAL.bronze, 185 * vis));
  p.strokeWeight(1.3 * s);
  p.bezier(
    150 * s, 5 * s,
    190 * s, 52 * s - sway * 0.3,
    230 * s, 95 * s + sway * 0.6,
    260 * s, 140 * s - sway2 * 0.5
  );

  // Single dried terracotta begonia tucked at the knot!
  drawMinimalBegonia(p, shared, 152 * s, 12 * s, 15 * s, 0.35 + Math.sin(localT * 1.8) * 0.08, 228 * vis);
  p.pop();

  // 4 sparse drifting petals / embers
  drawFloatingSparks(ctx, { count: 7, seed: 2204, t: localT - 3.5, driftSpeed: 0.022, alphaScale: vis * 0.72 });
}

// ---------------------------------------------------------------------------
// Shot 3 (6.8s - 10.2s): Close-Up — Plucking Hand & Taut Bronze Guqin Strings
// ---------------------------------------------------------------------------
function drawShot3(ctx) {
  const { p, brush, width, height, localT, utils, shared } = ctx;
  const u = width / 1280;
  const sp = utils.invLerp(6.8, 10.2, localT);
  const fadeIn = utils.smoothstep(6.8, 7.35, localT);
  const cy = height * 0.52;

  drawCleanPaperBase(ctx, '#e8e4dc', 28);

  // Rising misty slate-blue tide anticipating 10.2s orchestral swell (2 clean washes)
  if (brush) {
    const washTop = utils.lerp(height * 0.74, height * 0.44, utils.easeInOutCubic(sp));
    const washH = Math.max(height * 0.16, height * 0.90 - washTop);
    brush.noStroke();
    brush.fill(PAL.mistBlue, Math.round((60 + sp * 32) * fadeIn));
    brush.bleed(0.25);
    brush.fillTexture(0.48, 0.34);
    brush.rect(width * 0.08, washTop, width * 0.84, washH);

    brush.fill(PAL.gold, Math.round(36 * sp * fadeIn));
    brush.circle(width * 0.56, cy, (48 + sp * 84) * u);
    brush.noFill();
  }

  // Pluck beats at 7.4s (string 0), 8.6s (string -1), 9.5s (string +1) synced to quiet solo notes
  const pluckDecay = (t0) => {
    const dt = localT - t0;
    if (dt < 0) return 0;
    return Math.exp(-dt * 2.9) * Math.sin(dt * 36);
  };
  const v1 = pluckDecay(7.4) * 18 * u;
  const v2 = pluckDecay(8.6) * 20 * u;
  const v3 = pluckDecay(9.5) * 24 * u;

  // Dark-lacquer guqin board silhouette with gleaming mother-of-pearl hui-dots (徽位) & Yue-shan bridge
  p.push();
  p.noStroke();
  p.fill(shared.withAlpha(p, '#262b30', 54 * fadeIn));
  p.rect(width * 0.02, cy - 78 * u, width * 0.96, 156 * u, 10 * u);
  p.fill(shared.withAlpha(p, '#2f2924', 195 * fadeIn));
  p.rect(width * 0.93, cy - 80 * u, 16 * u, 160 * u, 4 * u);
  for (let h = 0; h < 7; h++) {
    const dotX = width * (0.14 + h * 0.115);
    p.fill(shared.withAlpha(p, '#f7f3df', (145 + (h === 3 ? 65 : 0)) * fadeIn));
    p.circle(dotX, cy - 66 * u, (h === 3 ? 6.5 : 4.2) * u);
  }

  // All SEVEN taut bronze-and-gold guqin strings visible immediately from 6.8s!
  p.noFill();
  for (let i = -3; i <= 3; i++) {
    const sy = cy + i * 19 * u;
    const localVib =
      v1 * (i === 0 ? 1.0 : 0.35 / (Math.abs(i) + 0.5)) +
      v2 * (i === -1 ? 1.0 : 0.35 / (Math.abs(i + 1) + 0.5)) +
      v3 * (i === 1 ? 1.0 : 0.35 / (Math.abs(i - 1) + 0.5));
    const energy = Math.min(1, Math.abs(localVib) / (14 * u));
    const baseW = (2.4 - (i + 3) * 0.14) * u;
    const col = energy > 0.25 ? PAL.gold : (i % 2 === 0 ? PAL.bronze : '#9d7a46');
    const alpha = (178 + energy * 76) * fadeIn;
    if (energy > 0.15) {
      p.stroke(shared.withAlpha(p, PAL.gold, 95 * energy * fadeIn));
      p.strokeWeight(baseW * 3.2);
      p.bezier(width * 0.03, sy, width * 0.35, sy + localVib, width * 0.65, sy - localVib * 0.8, width * 0.94, sy);
    }
    p.stroke(shared.withAlpha(p, col, alpha));
    p.strokeWeight(baseW);
    p.bezier(
      width * 0.03, sy,
      width * 0.35, sy + localVib,
      width * 0.65, sy - localVib * 0.8,
      width * 0.94, sy
    );
  }
  p.pop();

  // Organic 3-stage musical hand arc: anticipatory lift -> decisive wrist-tilt pluck -> silky glide across strings
  const pluckArc = (t0) => {
    const dt = localT - t0;
    const preLift = -0.55 * Math.exp(-Math.pow((dt + 0.24) * 6.0, 2));
    const press = 1.0 * Math.exp(-Math.pow((dt - 0.02) * 5.8, 2));
    const followLift = -0.35 * Math.exp(-Math.pow((dt - 0.34) * 4.5, 2));
    return preLift + press + followLift;
  };
  const arc = pluckArc(7.4) + pluckArc(8.6) + pluckArc(9.5);
  const glideX = utils.lerp(width * 0.03, -width * 0.04, utils.easeInOutCubic(sp)) + Math.sin(localT * 1.7) * 7 * u;
  const glideY = utils.lerp(0, -16 * u, utils.smoothstep(7.8, 8.6, localT)) + utils.lerp(0, 32 * u, utils.smoothstep(8.9, 9.5, localT));
  const hx = width * 0.55 + glideX;
  const hy = cy - 14 * u + glideY + arc * 20 * u;

  // Anchor sleeve cleanly off the top-right edge of the canvas so NO severed edge ever floats in mid-air!
  const drewHandSprite = shared.drawCharSprite(ctx, 'ch01HandPluck1', {
    x: width * 0.85 + glideX * 0.7,
    y: cy - 72 * u + glideY + arc * 22 * u,
    height: height * 0.96,
    rot: arc * 0.065 - 0.04 + Math.sin(localT * 1.5) * 0.01,
    alpha: Math.round(250 * fadeIn),
    tintHex: '#f8fafb',
    breathAmp: 0.006,
    breathSpeed: 2.0,
    swayAmp: 0.01,
    anchorY: 0.5,
  });
  shared.drawPetals(ctx, { count: 10, seed: 3109, windX: -68, fallY: 24, colorHex: PAL.terracotta, alpha: Math.round(165 * fadeIn) });
  if (!drewHandSprite) {
  p.push();
  // Graceful draping Hanfu wide-sleeve flowing off top-right edge (organic curved silk folds, no boxy trapezoid!)
  p.fill(shared.withAlpha(p, PAL.robeWhite, 232 * fadeIn));
  p.stroke(shared.withAlpha(p, PAL.ink, 190 * fadeIn));
  p.strokeWeight(1.7 * u);
  p.beginShape();
  p.vertex(hx + 52 * u, hy - 22 * u);
  p.bezierVertex(hx + 165 * u, hy - 95 * u, width * 0.84, height * 0.14, width * 1.04, height * 0.02);
  p.vertex(width * 1.04, height * 0.34);
  p.bezierVertex(width * 0.88, height * 0.42, hx + 185 * u, hy + 88 * u, hx + 96 * u, hy + 52 * u);
  p.bezierVertex(hx + 74 * u, hy + 40 * u, hx + 64 * u, hy + 12 * u, hx + 52 * u, hy - 22 * u);
  p.endShape(p.CLOSE);

  // Inner pale-slate sleeve lining shadow fold
  p.noStroke();
  p.fill(shared.withAlpha(p, PAL.robeShade, 145 * fadeIn));
  p.beginShape();
  p.vertex(hx + 58 * u, hy + 4 * u);
  p.bezierVertex(hx + 95 * u, hy + 42 * u, hx + 165 * u, hy + 55 * u, width * 1.02, height * 0.30);
  p.vertex(width * 1.02, height * 0.22);
  p.bezierVertex(hx + 168 * u, hy + 26 * u, hx + 98 * u, hy + 18 * u, hx + 58 * u, hy + 4 * u);
  p.endShape(p.CLOSE);

  // Delicate slender wrist & plucking fingers (Song-painting graceful gesture)
  p.fill(shared.withAlpha(p, '#f3e9dc', 238 * fadeIn));
  p.stroke(shared.withAlpha(p, PAL.ink, 205 * fadeIn));
  p.strokeWeight(1.5 * u);
  p.beginShape();
  p.vertex(hx + 56 * u, hy - 14 * u);
  p.bezierVertex(hx + 34 * u, hy - 18 * u, hx + 16 * u, hy - 14 * u, hx - 12 * u, hy + 4 * u); // slender index finger
  p.bezierVertex(hx - 4 * u, hy + 9 * u, hx + 12 * u, hy + 2 * u, hx + 24 * u, hy - 1 * u);
  p.bezierVertex(hx + 16 * u, hy + 7 * u, hx + 4 * u, hy + 12 * u, hx - 2 * u, hy + 14 * u); // curled middle finger
  p.bezierVertex(hx + 14 * u, hy + 16 * u, hx + 36 * u, hy + 14 * u, hx + 64 * u, hy + 6 * u);
  p.endShape(p.CLOSE);
  p.pop();
  }

  // Golden resonance ring + micro-spark at pluck point
  for (const t0 of [7.4, 8.6, 9.5]) {
    const dt = localT - t0;
    if (dt >= 0 && dt < 0.95) {
      const rp = utils.easeOutCubic(dt / 0.95);
      p.push();
      p.noFill();
      p.stroke(shared.withAlpha(p, PAL.gold, (1 - rp) * 165));
      p.strokeWeight(1.5 * u);
      p.ellipse(hx - 10 * u, cy, (14 + rp * 160) * u, (14 + rp * 160) * u, 48);
      p.pop();
      shared.drawSparkle(ctx, hx - 10 * u, cy, (14 * (1 - rp)) * u, '#fff6d6', (1 - rp) * 220);
    }
  }

  drawFloatingSparks(ctx, { count: 10, seed: 4102, t: localT - 6.8, driftSpeed: 0.028, alphaScale: sp * 0.8 });
}

// ---------------------------------------------------------------------------
// Shot 4 (10.2s - 13.8s): 10.2s Orchestral Bloom — Watercolor Mountains & Strings
// ---------------------------------------------------------------------------
function drawShot4(ctx) {
  const { brush, width, height, localT, utils } = ctx;
  const sp = utils.invLerp(10.2, 13.8, localT);
  const bloom = utils.easeOutCubic(utils.invLerp(10.2, 11.7, localT));
  const fadeOut = 1 - utils.smoothstep(13.2, 13.8, localT);

  drawCleanPaperBase(ctx, '#e6ecee', 30);

  if (brush) {
    brush.noStroke();
    brush.fill(PAL.mistBlue, Math.round(68 * bloom * fadeOut));
    brush.bleed(0.24);
    brush.fillTexture(0.48, 0.34);
    brush.rect(
      width * utils.lerp(0.18, 0.05, bloom),
      height * 0.07,
      width * utils.lerp(0.64, 0.90, bloom),
      height * 0.50
    );

    brush.fill(PAL.gold, Math.round(48 * bloom * fadeOut));
    brush.bleed(0.32);
    brush.circle(width * 0.74, height * 0.28, Math.min(width, height) * (0.09 + bloom * 0.05));
    brush.noFill();
  }

  const pan = sp * 0.55;
  drawGentleMountain(ctx, {
    yBase: height * 0.72,
    amp: height * 0.30,
    color: PAL.deepSlate,
    opacity: Math.round(88 * fadeOut),
    seedOffset: 2.4,
    shiftX: pan * 0.45,
    rise: bloom,
  });
  drawGentleMountain(ctx, {
    yBase: height * 0.86,
    amp: height * 0.24,
    color: PAL.deepSlate,
    opacity: Math.round(86 * fadeOut),
    seedOffset: 7.8,
    shiftX: pan * 1.0,
    rise: utils.easeOutCubic(utils.invLerp(10.4, 12.1, localT)),
  });

  ctx.shared.drawSoundStrings(ctx, {
    x1: width * 0.04, y1: height * 0.56,
    x2: width * 0.96, y2: height * 0.34,
    count: 5, spread: 20 * (width / 1280), amp: 34 * (width / 1280),
    colorHex: PAL.gold, flameAccent: false, alpha: Math.round(155 * bloom * fadeOut),
  });

  drawFloatingSparks(ctx, { count: 22, seed: 9001, t: localT - 10.2, driftSpeed: 0.048, alphaScale: bloom * fadeOut });
}

// ---------------------------------------------------------------------------
// Shot 5 (13.8s - 17.5s): Mid-Wide — Solitary Swordsman on Mist-Wrapped Cliff
// ---------------------------------------------------------------------------
function drawShot5(ctx) {
  const { p, brush, width, height, localT, utils, shared } = ctx;
  const u = width / 1280;
  const sp = utils.invLerp(13.8, 17.5, localT);
  const fadeIn = utils.smoothstep(13.8, 14.35, localT);
  const fadeOut = 1 - utils.smoothstep(16.95, 17.5, localT);
  const vis = fadeIn * fadeOut;
  const panX = utils.easeInOutCubic(sp) * 32 * u;

  drawCleanPaperBase(ctx, '#e7ecee', 28);

  // 3 clean watercolor washes: misty sky + far mountain + warm distant haze
  if (brush) {
    brush.noStroke();
    brush.fill(PAL.mistBlue, Math.round(62 * vis));
    brush.bleed(0.24);
    brush.fillTexture(0.46, 0.34);
    brush.rect(width * 0.05, height * 0.06, width * 0.90, height * 0.54);

    brush.fill(PAL.gold, Math.round(38 * vis));
    brush.bleed(0.32);
    brush.circle(width * 0.78 - panX * 0.25, height * 0.30, 125 * u);
    brush.noFill();
  }

  drawGentleMountain(ctx, {
    yBase: height * 0.78,
    amp: height * 0.28,
    color: PAL.deepSlate,
    opacity: Math.round(82 * vis),
    seedOffset: 5.2,
    shiftX: sp * 0.22,
    rise: 1,
  });

  // Layered Song-painting misty ink-wash cliff ledge (NO flat solid black block!)
  const cliffX = width * 0.25 - panX * 0.5;
  const cliffY = height * 0.72;
  if (brush) {
    brush.noStroke();
    brush.fill('#566d7c', Math.round(92 * vis));
    brush.bleed(0.24);
    brush.fillTexture(0.54, 0.38);
    brush.polygon([
      [width * 0.02, height * 0.96],
      [width * 0.02, cliffY - 22 * u],
      [width * 0.12, cliffY - 18 * u],
      [cliffX + 46 * u, cliffY - 4 * u],
      [cliffX + 104 * u, cliffY + 14 * u],
      [cliffX + 68 * u, cliffY + 58 * u],
      [cliffX + 78 * u, cliffY + 114 * u],
      [cliffX + 30 * u, height * 0.96],
    ]);
    brush.fill(PAL.deepSlate, Math.round(86 * vis));
    brush.bleed(0.2);
    brush.polygon([
      [width * 0.02, height * 0.96],
      [width * 0.02, cliffY + 14 * u],
      [cliffX + 36 * u, cliffY + 24 * u],
      [cliffX + 86 * u, cliffY + 20 * u],
      [cliffX + 58 * u, cliffY + 72 * u],
      [cliffX + 26 * u, height * 0.96],
    ]);
    brush.noFill();

    // Expressive Song-painting rock texture strokes (披麻皴 ink ridge lines)
    brush.set('2B', PAL.ink, 1.3 * u);
    brush.spline([
      [width * 0.03, cliffY - 18 * u, 1.2],
      [width * 0.14, cliffY - 12 * u, 1.4],
      [cliffX + 44 * u, cliffY - 3 * u, 1.5],
      [cliffX + 98 * u, cliffY + 14 * u, 0.8],
    ], 0.45);
    brush.set('HB', PAL.deepSlate, 0.95 * u);
    brush.spline([
      [width * 0.06, cliffY + 12 * u, 0.9],
      [cliffX + 12 * u, cliffY + 22 * u, 1.1],
      [cliffX + 64 * u, cliffY + 46 * u, 0.6],
    ], 0.5);
  }

  // Soft valley mist veiling the bottom of the cliff so it breathes into the paper
  p.push();
  p.noStroke();
  for (let m = 0; m < 3; m++) {
    p.fill(shared.withAlpha(p, PAL.paper, (46 - m * 12) * vis));
    p.ellipse(cliffX - 18 * u, height * 0.95 - m * 16 * u, 360 * u, 74 * u);
  }

  // Subtle watercolor contact shadow grounding the swordsman's boots onto the stone ledge
  const hx = cliffX + 12 * u;
  const hy = cliffY + 2 * u;
  p.fill(shared.withAlpha(p, PAL.deepSlate, 64 * vis));
  p.ellipse(hx + 14 * u, hy + 8 * u, 88 * u, 16 * u);

  // Live 24fps wind-stream ink & celadon ribbon trails behind the standing figure for genuine motion
  const drewCliffSprite = shared.drawCharSprite(ctx, 'ch01QinCliff1', {
    x: hx + 14 * u,
    y: hy + 10 * u,
    height: 242 * u,
    alpha: Math.round(248 * vis),
    tintHex: '#f8fafb',
    breathAmp: 0.005,
    breathSpeed: 1.7,
    swayAmp: 0.005,
    anchorY: 0.96,
  });
  if (drewCliffSprite) {
    const w1 = Math.sin(localT * 3.2) * 14 * u;
    const w2 = Math.cos(localT * 2.6) * 10 * u;
    p.noFill();
    p.stroke(shared.withAlpha(p, '#5c9a8e', 115 * vis));
    p.strokeWeight(1.8 * u);
    p.bezier(hx + 34 * u, hy - 196 * u, hx + 86 * u, hy - 204 * u + w1 * 0.4, hx + 138 * u, hy - 188 * u + w1, hx + 188 * u, hy - 196 * u + w2);
    p.stroke(shared.withAlpha(p, PAL.terracotta, 95 * vis));
    p.strokeWeight(1.5 * u);
    p.bezier(hx + 38 * u, hy - 96 * u, hx + 84 * u, hy - 84 * u - w2 * 0.4, hx + 132 * u, hy - 74 * u + w1 * 0.6, hx + 172 * u, hy - 82 * u - w2);
  }
  if (!drewCliffSprite) {
  const wind = Math.sin(localT * 3.1) * 14 * u;
  const wind2 = Math.cos(localT * 2.4) * 10 * u;

  // Flowing dark ink hair & ribbon streaming rightward in mountain wind
  p.noFill();
  p.stroke(shared.withAlpha(p, PAL.ink, 225 * vis));
  p.strokeWeight(2.8 * u);
  p.bezier(hx - 4 * u, hy - 142 * u, hx + 28 * u, hy - 146 * u + wind * 0.3, hx + 64 * u, hy - 134 * u + wind, hx + 96 * u, hy - 142 * u + wind2);
  p.strokeWeight(1.6 * u);
  p.bezier(hx - 2 * u, hy - 138 * u, hx + 24 * u, hy - 130 * u - wind * 0.2, hx + 54 * u, hy - 120 * u + wind * 0.7, hx + 84 * u, hy - 122 * u - wind2 * 0.5);

  // Pale-white outer cloak hem billowing softly right with natural sloping shoulders
  p.fill(shared.withAlpha(p, PAL.robeWhite, 238 * vis));
  p.stroke(shared.withAlpha(p, PAL.ink, 215 * vis));
  p.strokeWeight(1.7 * u);
  p.beginShape();
  p.vertex(hx - 6 * u, hy - 126 * u);
  p.bezierVertex(hx - 22 * u, hy - 118 * u, hx - 26 * u, hy - 68 * u, hx - 24 * u, hy + 2 * u);
  p.bezierVertex(hx + 6 * u, hy + 6 * u, hx + 36 * u, hy + 2 * u, hx + 60 * u + wind * 0.6, hy - 8 * u);
  p.bezierVertex(hx + 34 * u + wind * 0.3, hy - 50 * u, hx + 24 * u, hy - 112 * u, hx + 8 * u, hy - 126 * u);
  p.endShape(p.CLOSE);

  // Graceful diagonal Hanfu collar & waist tie (crisp ink linework, zero boxy patch!)
  p.noFill();
  p.stroke(shared.withAlpha(p, PAL.deepSlate, 195 * vis));
  p.strokeWeight(1.8 * u);
  p.line(hx - 5 * u, hy - 124 * u, hx + 10 * u, hy - 86 * u);
  p.line(hx + 6 * u, hy - 124 * u, hx - 2 * u, hy - 102 * u);
  p.strokeWeight(2.4 * u);
  p.bezier(hx - 16 * u, hy - 78 * u, hx, hy - 74 * u, hx + 16 * u, hy - 78 * u, hx + 22 * u, hy - 80 * u);

  // Subtle neck, head & classic topknot
  p.noStroke();
  p.fill(shared.withAlpha(p, PAL.ink, 235 * vis));
  p.rect(hx - 4 * u, hy - 132 * u, 8 * u, 10 * u);
  p.ellipse(hx, hy - 140 * u, 19 * u, 22 * u);
  p.ellipse(hx - 3 * u, hy - 153 * u, 10 * u, 8 * u);

  // Cold iron sword held quietly angled at his side
  p.stroke(shared.withAlpha(p, PAL.ink, 235 * vis));
  p.strokeWeight(3.0 * u);
  p.line(hx - 22 * u, hy - 86 * u, hx + 36 * u, hy + 6 * u);
  p.stroke(shared.withAlpha(p, PAL.bladeSilver, 210 * vis));
  p.strokeWeight(1.2 * u);
  p.line(hx - 18 * u, hy - 80 * u, hx + 34 * u, hy + 3 * u);
  // Tiny bronze hilt guard + single gold string glint
  p.stroke(shared.withAlpha(p, PAL.bronze, 225 * vis));
  p.strokeWeight(2.4 * u);
  p.line(hx - 28 * u, hy - 78 * u, hx - 13 * u, hy - 88 * u);
  }
  p.pop();

  drawFloatingSparks(ctx, { count: 16, seed: 5109, t: localT - 13.8, driftSpeed: 0.036, alphaScale: vis * 0.85 });
}

// ---------------------------------------------------------------------------
// Shot 6 (17.5s - 21.0s): Sky Tilt-Up — Parting Mist, Quiet Full Moon & Night Birds
// ---------------------------------------------------------------------------
function drawShot6(ctx) {
  const { p, brush, width, height, localT, utils, shared } = ctx;
  const u = width / 1280;
  const sp = utils.invLerp(17.5, 21.0, localT);
  const fadeIn = utils.smoothstep(17.5, 18.1, localT);
  const fadeOut = 1 - utils.smoothstep(20.4, 21.0, localT);
  const vis = fadeIn * fadeOut;

  drawCleanPaperBase(ctx, '#e6eaec', 26);

  const moonX = width * 0.56;
  const moonY = height * utils.lerp(0.46, 0.34, utils.easeInOutCubic(sp));
  const part = utils.easeOutCubic(sp) * 95 * u;

  // 3 clean watercolor washes: two parting slate clouds + warm moon glow
  if (brush) {
    brush.noStroke();
    brush.fill(PAL.deepSlate, Math.round(72 * vis));
    brush.bleed(0.28);
    brush.fillTexture(0.48, 0.34);
    brush.rect(width * 0.04, height * 0.06, width * 0.92, height * 0.58);

    brush.fill(PAL.gold, Math.round(64 * vis));
    brush.bleed(0.36);
    brush.circle(moonX, moonY, 96 * u);

    // Subtle lower parting mist bank
    brush.fill(PAL.paper, Math.round(58 * vis));
    brush.bleed(0.3);
    brush.circle(moonX - 180 * u - part, moonY + 115 * u, 175 * u);
    brush.noFill();
  }

  // Pale luminous moon disc
  p.push();
  p.noStroke();
  p.fill(shared.withAlpha(p, '#fdf7e6', 242 * vis));
  p.ellipse(moonX, moonY, 108 * u, 108 * u, 64);

  // Subtle starlight specks in upper sky
  const rng = utils.createRng(6108);
  for (let i = 0; i < 22; i++) {
    const sx = width * (0.08 + rng() * 0.84);
    const sy = height * (0.06 + rng() * 0.44);
    const tw = 0.55 + 0.45 * Math.sin(localT * (1.8 + rng() * 2.2) + i);
    p.fill(shared.withAlpha(p, '#fffaf0', 145 * tw * vis));
    p.circle(sx, sy, (1.4 + rng() * 1.8) * u);
  }

  // 3 tiny minimalist ink night-birds (夜雀 foreshadowing Ch02!) gliding across the moonlit mist
  p.noFill();
  p.stroke(shared.withAlpha(p, PAL.ink, 195 * vis));
  p.strokeWeight(1.8 * u);
  for (let b = 0; b < 3; b++) {
    const bx = utils.lerp(width * 0.22, width * 0.78, sp) + b * 48 * u;
    const by = moonY + (b - 1) * 34 * u + Math.sin(localT * 3.8 + b * 1.6) * 8 * u;
    const flap = Math.sin(localT * 7.5 + b * 2.1) * 7 * u;
    const ws = (13 - b * 1.8) * u;
    p.beginShape();
    p.vertex(bx - ws, by - flap);
    p.quadraticVertex(bx - ws * 0.4, by - 5 * u, bx, by);
    p.quadraticVertex(bx + ws * 0.4, by - 5 * u, bx + ws, by - flap);
    p.endShape();
  }
  p.pop();
}

// ---------------------------------------------------------------------------
// Shot 7 (21.0s - 25.0s): Wide River Pan — Lone Ink Skiff & Warm Bow Lantern
// ---------------------------------------------------------------------------
function drawShot7(ctx) {
  const { p, brush, width, height, localT, utils, shared } = ctx;
  const u = width / 1280;
  const sp = utils.invLerp(21.0, 25.0, localT);
  const fadeIn = utils.smoothstep(21.0, 21.6, localT);
  const fadeOut = 1 - utils.smoothstep(24.45, 25.0, localT);
  const vis = fadeIn * fadeOut;

  drawCleanPaperBase(ctx, '#e7ebec', 26);

  const moonX = width * utils.lerp(0.69, 0.65, sp);
  const moonY = height * 0.24;

  // 4 clean watercolor washes (sky, moon glow, distant ridge, river)
  if (brush) {
    brush.noStroke();
    brush.fill(PAL.deepSlate, Math.round(64 * vis));
    brush.bleed(0.26);
    brush.fillTexture(0.46, 0.34);
    brush.rect(width * 0.04, height * 0.04, width * 0.92, height * 0.42);

    brush.fill(PAL.gold, Math.round(58 * vis));
    brush.bleed(0.35);
    brush.circle(moonX, moonY, 72 * u);

    brush.fill(PAL.mistBlue, Math.round(42 * vis));
    brush.bleed(0.22);
    brush.rect(width * 0.04, height * 0.58, width * 0.92, height * 0.36);
    brush.noFill();
  }

  drawGentleMountain(ctx, {
    yBase: height * 0.58,
    amp: height * 0.17,
    color: PAL.mistBlue,
    opacity: Math.round(68 * vis),
    seedOffset: 4.5,
    shiftX: sp * 0.25,
    rise: 1,
  });

  // Moon disc & water shimmer ripples
  p.push();
  p.noStroke();
  p.fill(shared.withAlpha(p, '#fdf7e6', 238 * vis));
  p.ellipse(moonX, moonY, 74 * u, 74 * u, 48);

  for (let i = 0; i < 8; i++) {
    const f = i / 7;
    const ry = height * (0.62 + f * 0.22);
    const rx = moonX + Math.sin(localT * 1.5 + i * 1.2) * (6 + f * 10) * u;
    const rw = (58 - f * 24) * u;
    p.fill(shared.withAlpha(p, PAL.warmLantern, (120 - f * 65) * vis));
    p.ellipse(rx, ry, rw, (2.2 + f * 1.6) * u);
  }
  p.pop();

  // Lone minimalist ink-wash skiff gliding right-to-left
  const boatX = utils.lerp(width * 0.62, width * 0.42, utils.easeInOutCubic(sp));
  const boatY = height * 0.74 + Math.sin(localT * 1.8) * 3.2 * u;
  const bs = 0.88 * u;

  p.push();
  // Soft water shadow under hull
  p.noStroke();
  p.fill(shared.withAlpha(p, PAL.deepSlate, 52 * vis));
  p.ellipse(boatX, boatY + 14 * bs, 240 * bs, 18 * bs);

  // Crisp Song-painting skiff hull silhouette
  p.fill(shared.withAlpha(p, PAL.ink, 232 * vis));
  p.beginShape();
  p.vertex(boatX - 138 * bs, boatY - 14 * bs);
  p.bezierVertex(boatX - 84 * bs, boatY + 15 * bs, boatX + 76 * bs, boatY + 15 * bs, boatX + 148 * bs, boatY - 18 * bs);
  p.bezierVertex(boatX + 86 * bs, boatY + 1 * bs, boatX - 92 * bs, boatY + 1 * bs, boatX - 138 * bs, boatY - 14 * bs);
  p.endShape(p.CLOSE);

  // Low arched bamboo awning (乌篷) at stern
  p.fill(shared.withAlpha(p, PAL.deepSlate, 215 * vis));
  p.beginShape();
  p.vertex(boatX - 92 * bs, boatY - 2 * bs);
  p.bezierVertex(boatX - 82 * bs, boatY - 38 * bs, boatX - 36 * bs, boatY - 40 * bs, boatX - 24 * bs, boatY - 2 * bs);
  p.endShape(p.CLOSE);

  // Graceful seated traveler silhouette at bow (bamboo hat + sweeping cloak + resting oar)
  const fx = boatX + 34 * bs;
  const fy = boatY - 1 * bs;
  p.fill(shared.withAlpha(p, PAL.ink, 236 * vis));
  p.beginShape();
  p.vertex(fx - 20 * bs, fy);
  p.bezierVertex(fx - 17 * bs, fy - 24 * bs, fx + 12 * bs, fy - 26 * bs, fx + 18 * bs, fy);
  p.endShape(p.CLOSE);
  // Conical bamboo hat seated naturally on traveler's head
  p.beginShape();
  p.vertex(fx - 26 * bs, fy - 18 * bs);
  p.quadraticVertex(fx, fy - 35 * bs, fx + 26 * bs, fy - 18 * bs);
  p.quadraticVertex(fx, fy - 22 * bs, fx - 26 * bs, fy - 18 * bs);
  p.endShape(p.CLOSE);

  // Slender bow lantern pole
  p.noFill();
  p.stroke(shared.withAlpha(p, PAL.ink, 215 * vis));
  p.strokeWeight(1.8 * bs);
  p.bezier(boatX + 114 * bs, boatY - 6 * bs, boatX + 132 * bs, boatY - 34 * bs, boatX + 144 * bs, boatY - 42 * bs, boatX + 154 * bs, boatY - 36 * bs);
  p.line(boatX + 154 * bs, boatY - 36 * bs, boatX + 154 * bs, boatY - 24 * bs);
  p.pop();

  // Warm bow lantern focal glow
  const lx = boatX + 154 * bs;
  const ly = boatY - 20 * bs;
  shared.drawSoftGlow(p, lx, ly, 44 * u, 44 * u, PAL.warmLantern, 88 * vis, 7);
  p.push();
  p.noStroke();
  p.fill(shared.withAlpha(p, '#fff7dc', 246 * vis));
  p.circle(lx, ly, 8.5 * u);
  p.pop();

  drawFloatingSparks(ctx, { count: 14, seed: 5511, t: localT - 21.0, driftSpeed: -0.025, alphaScale: vis * 0.8 });
}

// ---------------------------------------------------------------------------
// Shot 8 (25.0s - 29.2s): Two-Beat Bow Sequence — Grounded Seated Guqin -> Tight Harmonic Cut-In
// ---------------------------------------------------------------------------
function drawShot8(ctx) {
  const { p, brush, width, height, localT, utils, shared } = ctx;
  const u = width / 1280;
  const sp = utils.invLerp(25.0, 29.2, localT);
  const fadeIn = utils.smoothstep(25.0, 25.45, localT);
  const fadeOut = 1 - utils.smoothstep(28.7, 29.2, localT);
  const vis = fadeIn * fadeOut;
  // Beat 1 (25.0–27.1s): mid bow framing -> Beat 2 (27.1–29.2s): tighter push-in on guqin & harmonic light
  const cutP = utils.easeInOutCubic(utils.invLerp(26.9, 27.5, localT));
  const zoom = utils.lerp(1.0, 1.22, cutP) + sp * 0.04;
  const s = u * zoom;
  const rock = Math.sin(localT * 1.8) * 4.5 * u;

  drawCleanPaperBase(ctx, '#e7eef1', 28);

  const lanternSwing = Math.sin(localT * 2.1) * 9 * u;
  const lanternX = width * 0.80 + lanternSwing;
  const lanternY = height * 0.32 + rock * 0.5;

  if (brush) {
    brush.noStroke();
    brush.fill(PAL.deepSlate, Math.round(70 * vis));
    brush.bleed(0.26);
    brush.fillTexture(0.46, 0.34);
    brush.rect(width * 0.04, height * 0.05, width * 0.92, height * 0.54);

    brush.fill(PAL.warmLantern, Math.round(56 * vis));
    brush.bleed(0.36);
    brush.circle(lanternX, lanternY, 134 * s);
    brush.noFill();
  }

  drawGentleMountain(ctx, {
    yBase: height * 0.62,
    amp: height * 0.14,
    color: PAL.mistBlue,
    opacity: Math.round(54 * vis),
    seedOffset: 9.1,
    shiftX: sp * 0.25,
    rise: 1,
  });

  // Swaying bow lantern framing upper-right with volumetric warm glow
  p.push();
  p.stroke(shared.withAlpha(p, PAL.ink, 210 * vis));
  p.strokeWeight(2.2 * u);
  p.noFill();
  p.bezier(width * 0.98, height * 0.10, width * 0.89, height * 0.15, lanternX + 14 * u, lanternY - 56 * u, lanternX, lanternY - 36 * u);
  p.line(lanternX, lanternY - 36 * u, lanternX, lanternY - 20 * u);
  p.pop();
  shared.drawSoftGlow(p, lanternX, lanternY, 86 * u, 86 * u, PAL.warmLantern, 112 * vis, 8);
  p.push();
  p.fill(shared.withAlpha(p, '#fdf3d2', 240 * vis));
  p.stroke(shared.withAlpha(p, PAL.bronze, 215 * vis));
  p.strokeWeight(1.8 * u);
  p.rect(lanternX - 15 * u, lanternY - 20 * u, 30 * u, 40 * u, 10 * u);
  p.pop();

  // Raised painterly Song ink-wash skiff deck so the swordsman sits FIRMLY grounded inside the boat (zero floating!)
  const deckY = height * 0.72 + rock;
  if (brush) {
    brush.noStroke();
    brush.fill('#475c6c', Math.round(92 * vis));
    brush.bleed(0.22);
    brush.fillTexture(0.52, 0.36);
    brush.polygon([
      [width * 0.02, height * 0.97],
      [width * 0.02, deckY + 12 * u],
      [width * 0.38, deckY - 2 * u],
      [width * 0.74, deckY - 8 * u],
      [width * 0.98, deckY - 62 * u],
      [width * 0.98, height * 0.97],
    ]);
    brush.fill(PAL.deepSlate, Math.round(86 * vis));
    brush.bleed(0.18);
    brush.polygon([
      [width * 0.02, height * 0.97],
      [width * 0.02, deckY + 46 * u],
      [width * 0.56, deckY + 32 * u],
      [width * 0.98, deckY - 14 * u],
      [width * 0.98, height * 0.97],
    ]);
    brush.noFill();

    brush.set('2B', PAL.ink, 1.6 * u);
    brush.spline([
      [width * 0.02, deckY + 14 * u, 1.3],
      [width * 0.38, deckY - 2 * u, 1.5],
      [width * 0.74, deckY - 8 * u, 1.5],
      [width * 0.98, deckY - 62 * u, 0.8],
    ], 0.55);
  }

  shared.drawSoftGlow(p, width * 0.66, deckY + 14 * u, 210 * u, 38 * u, PAL.warmLantern, 52 * vis, 6);

  // Grounded seated swordsman anchored solidly deep onto the deck
  p.push();
  const cx = width * 0.45 + cutP * 28 * u;
  const cy = deckY + 48 * u;
  const qx = cx - 44 * s;
  const qy = cy - 95 * s;

  p.noStroke();
  p.fill(shared.withAlpha(p, PAL.ink, 92 * vis));
  p.ellipse(cx + 8 * s, deckY + 84 * u, 340 * s, 38 * u);

  const drewPlaySprite = shared.drawCharSprite(ctx, 'ch01QinPlay1', {
    x: cx + 10 * s,
    y: deckY + 128 * u + cutP * 26 * u,
    height: 448 * s,
    flip: 1,
    alpha: Math.round(252 * vis),
    tintHex: '#f7f4ec',
    breathAmp: 0.004,
    breathSpeed: 1.7,
    swayAmp: 0.003,
    anchorY: 0.88,
  });
  if (drewPlaySprite) {
    // Live 24fps celadon hair-ribbon & golden harmonic arcs streaming off the guqin
    const w1 = Math.sin(localT * 3.0) * 14 * u;
    p.noFill();
    p.stroke(shared.withAlpha(p, '#5c9a8e', 110 * vis));
    p.strokeWeight(1.8 * u);
    p.bezier(cx + 76 * s, deckY - 210 * u, cx + 145 * s, deckY - 220 * u + w1 * 0.4, cx + 215 * s, deckY - 196 * u + w1, cx + 275 * s, deckY - 208 * u);
    shared.drawSoundStrings(ctx, {
      x1: cx - 72 * s, y1: deckY + 8 * u,
      x2: width * 0.02, y2: height * 0.34,
      count: 5, spread: 16 * u, amp: 26 * u,
      colorHex: PAL.gold, flameAccent: false, alpha: Math.round((130 + cutP * 60) * vis),
    });
    // Strong foreground gunwale rim overlapping bottom hem so he sits INSIDE the boat
    p.noStroke();
    p.fill(shared.withAlpha(p, PAL.deepSlate, 165 * vis));
    p.beginShape();
    p.vertex(0, height);
    p.vertex(0, height * 0.89 + rock);
    p.bezierVertex(width * 0.35, height * 0.87 + rock, width * 0.72, height * 0.84 + rock, width * 1.02, height * 0.76 + rock);
    p.vertex(width * 1.02, height);
    p.endShape(p.CLOSE);
    // Foreground swaying ink reeds passing in front on far left (3-layer parallax!)
    const reedSway = Math.sin(localT * 2.2) * 16 * u;
    p.stroke(shared.withAlpha(p, PAL.ink, 175 * vis));
    p.strokeWeight(2.2 * u);
    p.noFill();
    for (let r = 0; r < 4; r++) {
      const rx = width * (0.02 + r * 0.032) - sp * 28 * u;
      p.bezier(rx, height, rx + 12 * u, height * 0.86, rx + 26 * u + reedSway * 0.5, height * 0.72, rx + 42 * u + reedSway, height * (0.62 - r * 0.04));
    }
  }
  if (!drewPlaySprite) {
  const breath = Math.sin(localT * 2.1) * 3.0 * s;
  const wind = Math.sin(localT * 2.8) * 12 * s;

  // Flowing dark hair ribbon trailing softly left
  p.noFill();
  p.stroke(shared.withAlpha(p, PAL.ink, 220 * vis));
  p.strokeWeight(3.0 * s);
  p.bezier(cx - 22 * s, cy - 222 * s + breath, cx - 68 * s, cy - 216 * s + wind * 0.4, cx - 116 * s, cy - 198 * s + wind, cx - 154 * s, cy - 204 * s);

  // Wide seated white/pale-slate robe silhouette with natural sloping shoulders & folded knees
  p.fill(shared.withAlpha(p, PAL.robeWhite, 238 * vis));
  p.stroke(shared.withAlpha(p, PAL.ink, 218 * vis));
  p.strokeWeight(1.9 * s);
  p.beginShape();
  p.vertex(cx - 88 * s, cy + 8 * s);
  p.bezierVertex(cx - 84 * s, cy - 72 * s, cx - 54 * s, cy - 156 * s + breath, cx - 12 * s, cy - 180 * s + breath);
  p.bezierVertex(cx + 16 * s, cy - 178 * s + breath, cx + 44 * s, cy - 144 * s + breath, cx + 62 * s, cy - 92 * s);
  p.bezierVertex(cx + 96 * s, cy - 68 * s, cx + 114 * s, cy - 14 * s, cx + 92 * s, cy + 8 * s);
  p.endShape(p.CLOSE);

  // Graceful ink collar fold & forward-reaching wide sleeve over the guqin
  p.noFill();
  p.stroke(shared.withAlpha(p, PAL.deepSlate, 195 * vis));
  p.strokeWeight(1.9 * s);
  p.bezier(cx - 6 * s, cy - 178 * s + breath, cx + 14 * s, cy - 146 * s, cx + 24 * s, cy - 116 * s, cx + 28 * s, cy - 92 * s);

  // Forward-reaching draped sleeve & plucking hand resting gently above strings
  p.fill(shared.withAlpha(p, PAL.robeWhite, 236 * vis));
  p.stroke(shared.withAlpha(p, PAL.ink, 212 * vis));
  p.strokeWeight(1.7 * s);
  p.beginShape();
  p.vertex(cx + 18 * s, cy - 142 * s + breath);
  p.bezierVertex(cx + 58 * s, cy - 124 * s, cx + 96 * s, cy - 102 * s, cx + 126 * s, cy - 86 * s);
  p.bezierVertex(cx + 108 * s, cy - 58 * s, cx + 68 * s, cy - 42 * s, cx + 34 * s, cy - 62 * s);
  p.endShape(p.CLOSE);

  // Neck, bowed head & classic topknot
  p.noStroke();
  p.fill(shared.withAlpha(p, PAL.ink, 238 * vis));
  p.rect(cx - 10 * s, cy - 194 * s + breath, 16 * s, 18 * s);
  p.ellipse(cx - 2 * s, cy - 216 * s + breath, 40 * s, 44 * s);
  p.ellipse(cx - 14 * s, cy - 240 * s + breath, 18 * s, 15 * s);

  // Three-foot horizontal guqin (三尺瑶琴) resting on low lacquer stand in front of him
  p.stroke(shared.withAlpha(p, PAL.ink, 220 * vis));
  p.strokeWeight(3.2 * s);
  p.line(qx - 92 * s, qy + 6 * s, qx - 102 * s, cy + 6 * s);
  p.line(qx + 106 * s, qy + 2 * s, qx + 116 * s, cy + 6 * s);

  p.fill(shared.withAlpha(p, '#2f2924', 240 * vis));
  p.stroke(shared.withAlpha(p, PAL.ink, 225 * vis));
  p.strokeWeight(1.8 * s);
  p.beginShape();
  p.vertex(qx - 135 * s, qy - 7 * s);
  p.vertex(qx + 150 * s, qy - 11 * s);
  p.vertex(qx + 162 * s, qy + 2 * s);
  p.vertex(qx - 138 * s, qy + 7 * s);
  p.endShape(p.CLOSE);

  // Shimmering golden strings atop the guqin
  p.stroke(shared.withAlpha(p, PAL.gold, 225 * vis));
  p.strokeWeight(1.4 * s);
  p.line(qx - 124 * s, qy - 3 * s, qx + 144 * s, qy - 6 * s);
  p.stroke(shared.withAlpha(p, PAL.gold, 150 * vis));
  p.line(qx - 124 * s, qy + 1 * s, qx + 144 * s, qy - 2 * s);

  // Cold iron sword laid quietly across deck beside him (琴剑相伴!)
  p.stroke(shared.withAlpha(p, PAL.bladeSilver, 195 * vis));
  p.strokeWeight(3.2 * s);
  p.line(cx - 195 * s, cy - 2 * s, cx - 35 * s, cy - 18 * s);
  p.stroke(shared.withAlpha(p, PAL.bronze, 215 * vis));
  p.strokeWeight(3.8 * s);
  p.line(cx - 42 * s, cy - 28 * s, cx - 32 * s, cy - 8 * s);
  }
  p.pop();

  // Rising golden sound ripples floating upward from the guqin into the moonlit air
  p.push();
  p.noFill();
  for (let i = 0; i < 3; i++) {
    const phase = ((localT * 0.55 + i * 0.33) % 1);
    const ry = qy - 24 * s - phase * 155 * s;
    const rx = qx + Math.sin(phase * 4.5 + i) * 26 * s;
    const ra = Math.sin(phase * Math.PI) * 140 * vis;
    p.stroke(shared.withAlpha(p, PAL.gold, ra));
    p.strokeWeight(1.5 * s);
    p.bezier(rx - 44 * s, ry, rx - 14 * s, ry - 14 * s, rx + 14 * s, ry + 14 * s, rx + 44 * s, ry - 6 * s);
  }
  p.pop();

  drawFloatingSparks(ctx, { count: 14, seed: 8012, t: localT - 25.0, driftSpeed: 0.022, alphaScale: vis * 0.78 });
}

// ---------------------------------------------------------------------------
// Shot 9 (29.2s - 33.0s): Moonlit River Ripples & Soft Watercolor Dissolve -> Ch02
// ---------------------------------------------------------------------------
function drawShot9(ctx) {
  const { p, brush, width, height, localT, utils, shared } = ctx;
  const u = width / 1280;
  const sp = utils.invLerp(29.2, 33.0, localT);
  const fadeIn = utils.smoothstep(29.2, 29.75, localT);
  const e = utils.easeInOutCubic(sp);
  const cx = width * 0.54;
  const cy = height * 0.56;

  drawCleanPaperBase(ctx, '#e7ebec', 26);

  if (brush) {
    brush.noStroke();
    brush.fill(PAL.mistBlue, Math.round(58 * fadeIn * (1 - sp * 0.45)));
    brush.bleed(0.25);
    brush.fillTexture(0.46, 0.34);
    brush.rect(width * 0.04, height * 0.08, width * 0.92, height * 0.84);

    brush.fill(PAL.gold, Math.round(46 * fadeIn * (1 - sp * 0.55)));
    brush.bleed(0.36);
    brush.circle(cx, cy, (75 + e * 65) * u);
    brush.noFill();
  }

  // Reflected soft moon shimmering & breaking softly as ripples expand
  p.push();
  p.noStroke();
  const moonFade = fadeIn * (1 - utils.smoothstep(31.2, 32.8, localT));
  for (let i = 0; i < 6; i++) {
    const offY = (i - 2.5) * 14 * u;
    const wobble = Math.sin(localT * 3.4 + i * 1.1) * (8 + e * 18) * u;
    p.fill(shared.withAlpha(p, '#fdf6e2', (165 - Math.abs(i - 2.5) * 32) * moonFade));
    p.ellipse(cx + wobble, cy + offY, (88 - Math.abs(i - 2.5) * 18) * u, 9 * u);
  }

  // 4 silky concentric autumn-river ripples expanding smoothly across frame
  p.noFill();
  for (let i = 0; i < 4; i++) {
    const rp = utils.clamp(e - i * 0.16);
    if (rp <= 0) continue;
    p.stroke(shared.withAlpha(p, PAL.deepSlate, (1 - rp) * 125 * fadeIn));
    p.strokeWeight(1.8 * u);
    const dw = (40 + rp * width * 0.92);
    const dh = dw * 0.46;
    p.ellipse(cx, cy, dw, dh, 64);
  }
  p.pop();

  // Gentle paper-veil dissolve into Ch02 [00:33] "月夕江皱秋波"
  const veil = utils.smoothstep(31.8, 33.0, localT);
  if (veil > 0.01) {
    p.push();
    p.noStroke();
    p.fill(shared.withAlpha(p, PAL.paper, 245 * veil));
    p.rect(0, 0, width, height);
    p.pop();
  }
}

export function draw(ctx) {
  const { localT, shared } = ctx;

  if (localT < 3.5) {
    drawShot1(ctx);
  } else if (localT < 6.8) {
    drawShot2(ctx);
  } else if (localT < 10.2) {
    drawShot3(ctx);
  } else if (localT < 13.8) {
    drawShot4(ctx);
  } else if (localT < 17.5) {
    drawShot5(ctx);
  } else if (localT < 21.0) {
    drawShot6(ctx);
  } else if (localT < 25.0) {
    drawShot7(ctx);
  } else if (localT < 29.2) {
    drawShot8(ctx);
  } else {
    drawShot9(ctx);
  }

  // Subtle analog paper-grain breath across the whole intro
  shared.applySilkFilmGrade(ctx, { glazeAlpha: 0, vignetteAlpha: 14, grainCount: 75 });
}
