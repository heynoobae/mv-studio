// Chapter 01: 序幕 · 星河孤舟 (0.0s - 33.0s)
// Minimalist, restrained, pure p5.brush watercolor poetry — synced precisely to the 33s intro audio:
//   Shot 1 (0.0s - 5.5s)  : Quiet solo notes -> single ink drop blooms on Xuan paper + soft "知我" ink title
//   Shot 2 (5.5s - 10.2s) : Anticipation -> taut bronze-gold guqin string trembling over rising slate-blue tide
//   Shot 3 (10.2s - 18.5s): 10.2s orchestral bloom -> sweeping misty blue-slate & deep-ink mountains + warm embers
//   Shot 4 (18.5s - 27.5s): Vast autumn river -> solitary brushed skiff with one warm lantern drifting under quiet moon
//   Shot 5 (27.5s - 33.0s): Drift into moonlit water ripples -> watercolor dissolve into [00:33] first vocal line
//
// Strictly deterministic pure function of ctx.t / ctx.localT / ctx.progress.

const PAL = {
  paper: '#f2ede3',
  paperTint: '#e7e2d7',
  mistBlue: '#6b8796',
  deepSlate: '#394f61',
  ink: '#222830',
  gold: '#cfa052',
  bronze: '#b5813d',
  terracotta: '#c45440',
  warmLantern: '#f0b85c',
};

function drawSoftPaperBase(ctx, tint = PAL.paperTint, opacity = 36) {
  const { p, brush, width, height } = ctx;
  p.background(PAL.paper);
  if (!brush) return;
  brush.noStroke();
  brush.fill(tint, opacity);
  brush.bleed(0.18);
  brush.fillTexture(0.55, 0.32);
  brush.rect(width * 0.03, height * 0.03, width * 0.94, height * 0.94);
  brush.noFill();
}

function drawGentleMountain(ctx, { yBase, amp, color, opacity, seedOffset, shiftX = 0, rise = 1 }) {
  const { p, brush, width, height } = ctx;
  if (!brush || rise <= 0.01) return;
  const pts = [];
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const x = f * width;
    const n = p.noise(f * 3.6 + seedOffset + shiftX);
    const n2 = p.noise(f * 7.2 + seedOffset * 1.9 + shiftX) * 0.25;
    const y = yBase - (n * 0.8 + n2) * amp * rise;
    pts.push([x, y]);
  }
  pts.push([width, height]);
  pts.push([0, height]);

  brush.noStroke();
  brush.fill(color, opacity);
  brush.bleed(0.16);
  brush.fillTexture(0.46, 0.34);
  brush.polygon(pts);
  brush.noFill();
}

function drawFloatingSparks(ctx, { count = 22, seed = 9001, t, driftSpeed = 0.04, alphaScale = 1 }) {
  const { p, width, height, utils, shared } = ctx;
  if (alphaScale <= 0.01) return;
  const rng = utils.createRng(seed);
  const u = width / 1280;

  p.push();
  p.noStroke();
  for (let i = 0; i < count; i++) {
    const x0 = rng() * width;
    const y0 = rng() * height * 0.82;
    const speed = 0.45 + rng() * 0.75;
    const x = ((x0 + t * width * driftSpeed * speed) % (width + 40) + (width + 40)) % (width + 40) - 20;
    const y = y0 + Math.sin(t * (0.9 + rng() * 0.7) + i * 1.7) * 24 * u;
    const r = (3.5 + rng() * 8.5) * u;
    const isRed = i % 3 === 0;
    const hex = isRed ? PAL.terracotta : PAL.gold;
    const a = (115 + rng() * 75) * alphaScale;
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
  c2d.translate(width * 0.5, height * 0.47);
  c2d.scale(scale, scale);

  // Faint warm bronze-gold shadow glyph slightly offset behind
  c2d.font = `${Math.round(136 * u)}px "ZhiwoBrush", serif`;
  c2d.fillStyle = `rgba(181, 129, 61, ${a * 0.24})`;
  c2d.fillText('知 我', 6 * u, 4 * u);

  // Crisp breathing pine-ink cursive title
  c2d.shadowColor = `rgba(34, 40, 48, ${a * 0.22})`;
  c2d.shadowBlur = 10 * u;
  c2d.font = `${Math.round(124 * u)}px "ZhiwoPoem", serif`;
  c2d.fillStyle = `rgba(34, 40, 48, ${a * 0.92})`;
  c2d.fillText('知 我', 0, 0);

  // Whisper-light subtle sub-line
  c2d.shadowBlur = 0;
  c2d.font = `${Math.round(20 * u)}px "ZhiwoBrush", serif`;
  c2d.fillStyle = `rgba(107, 135, 150, ${a * 0.85})`;
  c2d.fillText('高 山 流 水  ·  一 曲 知 音', 0, 88 * u);
  c2d.restore();

  p.push();
  p.resetMatrix();
  p.imageMode(p.CENTER);
  p.noLights();
  p.image(overlay, 0, 0, width, height);
  p.pop();
}

// ---------------------------------------------------------------------------
// Shot 1 (0.0s - 5.5s): Single Ink Drop Blooming on Silent Xuan Paper + Title
// ---------------------------------------------------------------------------
function drawShot1(ctx) {
  const { p, brush, width, height, localT, utils, shared } = ctx;
  const u = width / 1280;
  drawSoftPaperBase(ctx, '#eae4d8', 32);

  const cx = width * 0.5;
  const cy = height * 0.5;

  // Falling single ink drop (0.2s -> 1.4s)
  if (localT < 1.45) {
    const fallP = utils.easeInCubic(utils.invLerp(0.15, 1.4, localT));
    const dy = utils.lerp(height * 0.12, cy, fallP);
    p.push();
    p.noStroke();
    p.fill(shared.withAlpha(p, PAL.ink, 210));
    p.ellipse(cx, dy, 8 * u, (10 + fallP * 10) * u);
    p.pop();
  }

  // Ink drop hits paper -> soft misty watercolor bloom expands cleanly (1.35s -> 5.5s)
  if (localT >= 1.3) {
    const bloomP = utils.easeOutCubic(utils.invLerp(1.3, 5.2, localT));
    const fadeOut = 1 - utils.smoothstep(4.6, 5.5, localT);

    if (brush) {
      brush.noStroke();
      brush.fill(PAL.mistBlue, Math.round(52 * bloomP * fadeOut));
      brush.bleed(0.32);
      brush.fillTexture(0.5, 0.35);
      brush.circle(cx, cy, (40 + bloomP * 250) * u);

      brush.fill(PAL.gold, Math.round(30 * bloomP * fadeOut));
      brush.circle(cx + 90 * u, cy - 45 * u, (20 + bloomP * 95) * u);
      brush.noFill();
    }

    // 3 delicate expanding concentric ink ripple rings (64 segments for silky smooth WebGL circles!)
    p.push();
    p.noFill();
    for (let i = 0; i < 3; i++) {
      const rp = utils.clamp(bloomP - i * 0.16);
      if (rp <= 0) continue;
      p.stroke(shared.withAlpha(p, PAL.ink, (1 - rp) * 85 * fadeOut));
      p.strokeWeight(1.3 * u);
      const d = (30 + rp * 460) * u;
      p.ellipse(cx, cy, d, d, 64);
    }
    p.pop();

    // Soft ink title appears & dissolves gently
    const titleA = utils.smoothstep(1.8, 2.7, localT) * (1 - utils.smoothstep(4.3, 5.3, localT)) * 245;
    drawTitleOverlay(ctx, titleA, 0.96 + bloomP * 0.05);
  }
}

// ---------------------------------------------------------------------------
// Shot 2 (5.5s - 10.2s): Single Taut Bronze-Gold String & Rising Slate Mist
// ---------------------------------------------------------------------------
function drawShot2(ctx) {
  const { p, brush, width, height, localT, utils, shared } = ctx;
  const u = width / 1280;
  const p2 = utils.invLerp(5.5, 10.2, localT);
  const fadeIn = utils.smoothstep(5.5, 6.2, localT);
  const cy = height * 0.48;

  drawSoftPaperBase(ctx, '#e8e5dd', 34);

  // Rising misty slate-blue watercolor cloud from lower third (strictly inside safe canvas bounds!)
  if (brush) {
    const washTop = utils.lerp(height * 0.72, height * 0.48, utils.easeInOutCubic(p2));
    const washH = Math.max(height * 0.16, height * 0.90 - washTop);
    brush.noStroke();
    brush.fill(PAL.mistBlue, Math.round((62 + p2 * 30) * fadeIn));
    brush.bleed(0.26);
    brush.fillTexture(0.5, 0.34);
    brush.rect(width * 0.08, washTop, width * 0.84, washH);
    brush.fill(PAL.gold, Math.round(38 * p2 * fadeIn));
    brush.circle(width * 0.5, cy, (55 + p2 * 80) * u);
    brush.noFill();
  }

  // Pluck impulses at 6.1s, 7.6s, 9.1s (matching quiet solo notes!)
  const pluckDecay = (t0) => {
    const dt = localT - t0;
    if (dt < 0) return 0;
    return Math.exp(-dt * 2.8) * Math.sin(dt * 34);
  };
  const vib = (pluckDecay(6.1) + pluckDecay(7.6) * 1.1 + pluckDecay(9.1) * 1.35) * 18 * u;

  // Main taut bronze-gold string + 6 faint sympathetic harmonics emerging as tension builds
  p.push();
  p.noFill();
  for (let i = -3; i <= 3; i++) {
    const isMain = i === 0;
    const appear = isMain ? fadeIn : utils.smoothstep(7.2 + Math.abs(i) * 0.45, 9.4, localT);
    if (appear <= 0.01) continue;
    const sy = cy + i * 16 * u;
    const localVib = vib * (isMain ? 1 : 0.45 / Math.abs(i));

    p.stroke(shared.withAlpha(p, isMain ? PAL.bronze : PAL.gold, (isMain ? 220 : 120) * appear));
    p.strokeWeight((isMain ? 2.4 : 1.15) * u);
    p.bezier(
      width * 0.08, sy,
      width * 0.36, sy + localVib,
      width * 0.64, sy - localVib * 0.85,
      width * 0.92, sy
    );
  }
  p.pop();

  // Quiet handful of rising warm sparks anticipating the 10.2s bloom
  drawFloatingSparks(ctx, { count: 10, seed: 4102, t: localT, driftSpeed: 0.025, alphaScale: p2 * 0.75 });
}

// ---------------------------------------------------------------------------
// Shot 3 (10.2s - 18.5s): 10.2s Orchestral Bloom — Pure Watercolor Mountains
// ---------------------------------------------------------------------------
function drawShot3(ctx) {
  const { brush, width, height, localT, utils } = ctx;
  const p3 = utils.invLerp(10.2, 18.5, localT);
  const bloom = utils.easeOutCubic(utils.invLerp(10.2, 12.2, localT));
  const fadeOut = 1 - utils.smoothstep(17.5, 18.5, localT);

  drawSoftPaperBase(ctx, '#e6ecee', 38);

  // Expansive misty slate-blue sky wash (inspired by the effortless beauty of _template!)
  if (brush) {
    brush.noStroke();
    brush.fill(PAL.mistBlue, Math.round(68 * bloom * fadeOut));
    brush.bleed(0.25);
    brush.fillTexture(0.5, 0.34);
    brush.rect(
      width * utils.lerp(0.18, 0.05, bloom),
      height * 0.07,
      width * utils.lerp(0.64, 0.90, bloom),
      height * 0.50
    );

    // Subtle warm sun/moon wash peeking through mist on right
    brush.fill(PAL.gold, Math.round(48 * bloom * fadeOut));
    brush.bleed(0.32);
    brush.circle(width * 0.74, height * 0.28, Math.min(width, height) * (0.09 + bloom * 0.05));
    brush.noFill();
  }

  // 2 clean, outlineless, breathing layered ink-wash mountains with slow cinematic parallax pan
  const pan = p3 * 0.65;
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
    color: PAL.ink,
    opacity: Math.round(125 * fadeOut),
    seedOffset: 7.8,
    shiftX: pan * 1.0,
    rise: utils.easeOutCubic(utils.invLerp(10.5, 12.6, localT)),
  });

  // Sweeping golden harmonic string ribbon gliding gracefully through the valley mist
  ctx.shared.drawSoundStrings(ctx, {
    x1: width * 0.04, y1: height * 0.56,
    x2: width * 0.96, y2: height * 0.34,
    count: 5, spread: 20 * (width / 1280), amp: 34 * (width / 1280),
    colorHex: PAL.gold, flameAccent: false, alpha: Math.round(150 * bloom * fadeOut),
  });

  // Alive floating terracotta & antique gold embers/petals (lightweight & luminous!)
  drawFloatingSparks(ctx, {
    count: 24, seed: 9001, t: localT - 10.2, driftSpeed: 0.042, alphaScale: bloom * fadeOut,
  });
}

// ---------------------------------------------------------------------------
// Shot 4 & 5 (18.5s - 33.0s): Vast Quiet River, Tiny Lone Skiff & Ripple Dissolve
// ---------------------------------------------------------------------------
function drawShot4And5(ctx) {
  const { p, brush, width, height, localT, utils, shared } = ctx;
  const u = width / 1280;
  const p4 = utils.invLerp(18.5, 33.0, localT);
  const fadeIn = utils.smoothstep(18.5, 19.6, localT);
  const zoom = utils.lerp(1.0, 1.12, utils.easeInOutCubic(p4));

  drawSoftPaperBase(ctx, '#e7ebec', 36);

  // Upper serene slate-blue sky wash bleeding organically into open paper (all screen-space so p5 & p5.brush align 100%!)
  const moonX = width * utils.lerp(0.69, 0.66, p4);
  const moonY = height * utils.lerp(0.25, 0.23, p4);
  if (brush) {
    brush.noStroke();
    brush.fill(PAL.deepSlate, Math.round(66 * fadeIn));
    brush.bleed(0.26);
    brush.fillTexture(0.5, 0.34);
    brush.rect(width * 0.03, height * 0.04, width * 0.94, height * 0.44);

    // Quiet warm moon wash
    brush.fill(PAL.gold, Math.round(62 * fadeIn));
    brush.bleed(0.35);
    brush.circle(moonX, moonY, 76 * u * zoom);
    brush.noFill();
  }

  // Soft pale moon disc
  p.push();
  p.noStroke();
  p.fill(shared.withAlpha(p, '#fdf7e6', 238 * fadeIn));
  p.ellipse(moonX, moonY, 78 * u * zoom, 78 * u * zoom, 48);
  p.pop();

  // Distant misty mountain horizon
  drawGentleMountain(ctx, {
    yBase: height * 0.58,
    amp: height * 0.18 * zoom,
    color: PAL.mistBlue,
    opacity: Math.round(70 * fadeIn),
    seedOffset: 4.5,
    shiftX: p4 * 0.24,
    rise: 1,
  });

  // Lower breathing river wash
  if (brush) {
    brush.noStroke();
    brush.fill(PAL.mistBlue, Math.round(40 * fadeIn));
    brush.bleed(0.22);
    brush.rect(width * 0.03, height * 0.58, width * 0.94, height * 0.38);
    brush.noFill();
  }

  // Delicate moon shimmer ripples in the water
  p.push();
  p.noStroke();
  for (let i = 0; i < 9; i++) {
    const f = i / 8;
    const ry = height * (0.61 + f * 0.23);
    const rx = moonX + Math.sin(localT * 1.4 + i * 1.2) * (6 + f * 12) * u;
    const rw = (62 - f * 26) * u * zoom;
    p.fill(shared.withAlpha(p, PAL.warmLantern, (125 - f * 70) * fadeIn));
    p.ellipse(rx, ry, rw, (2.4 + f * 1.8) * u);
  }
  p.pop();

  // ONE poetic ink-wash lone skiff gliding gracefully right-to-left across the vast river!
  const boatX = utils.lerp(width * 0.62, width * 0.34, utils.easeInOutCubic(p4));
  const boatY = height * 0.74 + Math.sin(localT * 1.7) * 3.5 * u;
  const bs = 0.85 * u * zoom;

  if (brush) {
    // Soft ink reflection wash beneath hull
    brush.noStroke();
    brush.fill(PAL.deepSlate, Math.round(48 * fadeIn));
    brush.bleed(0.25);
    brush.circle(boatX, boatY + 22 * bs, 82 * bs);

    // Rich dark-ink skiff hull & arched canopy watercolor mass
    brush.fill(PAL.ink, Math.round(130 * fadeIn));
    brush.bleed(0.12);
    brush.polygon([
      [boatX - 135 * bs, boatY - 14 * bs],
      [boatX - 88 * bs, boatY + 12 * bs],
      [boatX + 76 * bs, boatY + 12 * bs],
      [boatX + 144 * bs, boatY - 18 * bs],
      [boatX + 86 * bs, boatY - 2 * bs],
      [boatX - 96 * bs, boatY - 2 * bs],
    ]);
    brush.polygon([
      [boatX - 96 * bs, boatY - 3 * bs],
      [boatX - 82 * bs, boatY - 40 * bs],
      [boatX - 48 * bs, boatY - 46 * bs],
      [boatX - 24 * bs, boatY - 3 * bs],
    ]);
    brush.noFill();
  }

  // Crisp delicate ink silhouette of hull rim, solitary seated figure & bow pole
  p.push();
  p.noStroke();
  p.fill(shared.withAlpha(p, PAL.ink, 225 * fadeIn));
  // Hull silhouette curve
  p.beginShape();
  p.vertex(boatX - 136 * bs, boatY - 14 * bs);
  p.bezierVertex(boatX - 85 * bs, boatY + 16 * bs, boatX + 75 * bs, boatY + 16 * bs, boatX + 146 * bs, boatY - 19 * bs);
  p.bezierVertex(boatX + 86 * bs, boatY + 1 * bs, boatX - 90 * bs, boatY + 1 * bs, boatX - 136 * bs, boatY - 14 * bs);
  p.endShape(p.CLOSE);

  // Solitary seated traveler silhouette in broad straw hat/coat at bow (classic Song painting poet-swordsman!)
  const fx = boatX + 28 * bs;
  const fy = boatY - 2 * bs;
  p.beginShape();
  p.vertex(fx - 22 * bs, fy);
  p.bezierVertex(fx - 18 * bs, fy - 28 * bs, fx + 14 * bs, fy - 30 * bs, fx + 22 * bs, fy);
  p.endShape(p.CLOSE);
  // Subtle conical hat / topknot silhouette
  p.triangle(fx - 24 * bs, fy - 28 * bs, fx, fy - 44 * bs, fx + 24 * bs, fy - 28 * bs);

  // Slender bow lantern pole
  p.noFill();
  p.stroke(shared.withAlpha(p, PAL.ink, 210 * fadeIn));
  p.strokeWeight(1.8 * bs);
  p.bezier(boatX + 114 * bs, boatY - 6 * bs, boatX + 132 * bs, boatY - 34 * bs, boatX + 144 * bs, boatY - 42 * bs, boatX + 154 * bs, boatY - 36 * bs);
  p.line(boatX + 154 * bs, boatY - 36 * bs, boatX + 154 * bs, boatY - 24 * bs);
  p.pop();

  // Single warm glowing bow lantern dot (emotional focal spark!)
  const lx = boatX + 154 * bs;
  const ly = boatY - 20 * bs;
  shared.drawSoftGlow(p, lx, ly, 46 * u, 46 * u, PAL.warmLantern, 86 * fadeIn, 7);
  p.push();
  p.noStroke();
  p.fill(shared.withAlpha(p, '#fff7dc', 245 * fadeIn));
  p.circle(lx, ly, 8.5 * u);
  p.pop();

  // Gentle floating warm sparks/petals
  drawFloatingSparks(ctx, { count: 16, seed: 5511, t: localT, driftSpeed: -0.025, alphaScale: fadeIn * 0.85 });

  // Shot 5 Transition (28.5s -> 33.0s): Rippling ink-mist dissolve smoothly into [00:33] Ch02!
  if (localT > 28.5) {
    const dp = utils.invLerp(28.5, 33.0, localT);
    const e = utils.easeInOutCubic(dp);
    p.push();
    p.noFill();
    for (let i = 0; i < 3; i++) {
      const rp = utils.clamp(e - i * 0.18);
      if (rp <= 0) continue;
      p.stroke(shared.withAlpha(p, PAL.deepSlate, (1 - rp) * 110));
      p.strokeWeight(1.8 * u);
      const d = 40 + rp * width * 0.85;
      p.ellipse(moonX, height * 0.72, d, d, 64);
    }
    p.pop();

    const veil = utils.smoothstep(31.6, 33.0, localT);
    if (veil > 0.01 && brush) {
      brush.noStroke();
      brush.fill(PAL.paper, Math.round(92 * veil));
      brush.bleed(0.2);
      brush.rect(0, 0, width, height);
      brush.noFill();
    }
  }
}

export function draw(ctx) {
  const { localT, shared } = ctx;

  if (localT < 5.5) {
    drawShot1(ctx);
  } else if (localT < 10.2) {
    drawShot2(ctx);
  } else if (localT < 18.5) {
    drawShot3(ctx);
  } else {
    drawShot4And5(ctx);
  }

  // Light analog paper/grain breath across the whole intro
  shared.applySilkFilmGrade(ctx, { glazeAlpha: 0, vignetteAlpha: 16, grainCount: 95 });
}
