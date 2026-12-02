// 《那一别你眉轻抚》高审美工笔水彩动态演出引擎（终极 A 方案：零代码假人）
// 职责分工：
// 1. 所有人物/实景由同画风工笔水彩原画承载（config.assets），本引擎负责 24fps 电影运镜、同构图微变叠化、双时空分屏共振；
// 2. 纯代码只绘制「高山流水参考图同源的纯水彩留白+流动金丝+极简水波+真行楷空镜」、真实斜雨/飘落花瓣/金尘与墨迹/红绸转场。

export const PALETTE = {
  inkDeep: '#1f2d36',
  inkSoft: '#3a545e',
  vermilion: '#cf3e38',
  vermilionBright: '#e3554b',
  vermilionDeep: '#96282a',
  goldSilk: '#e8c067',
  goldBright: '#f6dfa1',
  moonWhite: '#f4f6f2',
  silkWhite: '#fbfcfa',

  twilightPaper: '#dfe1ec',
  twilightLilac: '#a8afc9',
  twilightIndigo: '#6f7ca6',
  twilightPeach: '#efc6ae',
  twilightInk: '#2f3a56',
  twilightRose: '#7d4756',

  modernAbyss: '#101d2e',
  modernIndigo: '#192e47',
  modernGlass: '#29496b',
  modernMist: '#6993b5',
  modernSilver: '#c7dced',

  celadonPaper: '#f4f6f2',
  celadonIce: '#c5e3e0',
  celadonMist: '#8cc7c6',
  celadonTeal: '#4c8087',
  celadonDeep: '#264652',

  starAbyss: '#0d192b',
  starPrussian: '#17304d',
  starTealGlow: '#3c7a89',
  starMoonHalo: '#b8dedc',
};

export function unit(ctx) {
  return ctx.width / 1920;
}

export function hexToRgb(hex) {
  const clean = (hex || '#1f2d36').replace('#', '');
  const n = parseInt(clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function resolveColor(ctx, token) {
  if (!token) return PALETTE.inkDeep;
  if (token.startsWith('#')) return token;
  return ctx?.config?.palette?.[token] || PALETTE[token] || PALETTE.inkDeep;
}

// 精准音乐节拍脉冲（基于 GPT 实测：BPM 80.00, 1 beat = 0.75s, 1 bar = 3.00s, offset = 0.37s）
export function beatPulse(t, period = 0.75, offset = 0.37, decay = 5.5) {
  const rel = t - offset;
  if (rel < 0) return 0;
  const phase = ((rel % period) + period) % period;
  return Math.exp(-phase * decay);
}

// ============================================================================
// 1. 统一高清 2D 艺术/原画/行楷叠加层（零 WebGL 着色器冲突、单次贴图）
// ============================================================================

export function getArtLayer(ctx) {
  return ctx.p.__lyricOverlay;
}

export function beginArtLayer(ctx) {
  const g = getArtLayer(ctx);
  if (!g) return null;
  g.clear();
  ctx.p.__artLayerReady = true;
  return g.drawingContext;
}

export function flushArtLayer(ctx) {
  if (ctx?.p) ctx.p.__artLayerReady = true;
}

export function hasAsset(ctx, assetKey) {
  const img = ctx?.assets?.[assetKey];
  return Boolean(img && img.width && (img.canvas || img.elt));
}

// ============================================================================
// 2. 三套清透玉质水彩底色（p5.brush 宣纸晕染，供纯诗意空镜与原画柔化兜底）
// ============================================================================

export function drawCeladonPaperBase(ctx, opts = {}) {
  const { p, brush, width, height, t } = ctx;
  const { celadonAmt = 0.92, goldGlowX = width * 0.72, goldGlowY = height * 0.24 } = opts;

  p.background(PALETTE.celadonPaper);

  if (brush) {
    brush.noStroke();
    brush.fill(PALETTE.celadonIce, Math.round(62 * celadonAmt));
    brush.bleed(0.32);
    brush.fillTexture(0.45, 0.28);
    brush.polygon([
      [width * 0.20, 0],
      [width, 0],
      [width, height * 0.70],
      [width * 0.44, height * 0.56 + Math.sin(t * 0.4) * height * 0.015],
      [width * 0.12, height * 0.34],
    ]);

    brush.fill(PALETTE.celadonMist, Math.round(42 * celadonAmt));
    brush.bleed(0.30);
    brush.fillTexture(0.42, 0.26);
    brush.circle(width * 0.78, height * 0.56, width * 0.30);

    brush.fill('#e3f0ee', 44);
    brush.bleed(0.28);
    brush.fillTexture(0.40, 0.25);
    brush.circle(width * 0.18, height * 0.78, width * 0.26);

    brush.fill(PALETTE.goldBright, 26);
    brush.bleed(0.36);
    brush.fillTexture(0.35, 0.22);
    brush.circle(goldGlowX, goldGlowY, width * 0.14);
    brush.noFill();
  }
}

export function drawModernTwilightBase(ctx, opts = {}) {
  const { p, brush, width, height } = ctx;
  const { glowX = width * 0.24, glowY = height * 0.54 } = opts;

  p.background(PALETTE.twilightPaper);

  if (brush) {
    brush.noStroke();
    brush.fill(PALETTE.twilightLilac, 74);
    brush.bleed(0.32);
    brush.fillTexture(0.46, 0.28);
    brush.rect(0, 0, width, height * 0.82);

    brush.fill(PALETTE.twilightIndigo, 46);
    brush.bleed(0.34);
    brush.fillTexture(0.44, 0.26);
    brush.circle(width * 0.72, height * 0.26, width * 0.36);

    brush.fill(PALETTE.twilightPeach, 68);
    brush.bleed(0.38);
    brush.fillTexture(0.40, 0.24);
    brush.circle(glowX, glowY, width * 0.28);

    brush.fill('#f5dfd0', 48);
    brush.bleed(0.36);
    brush.fillTexture(0.36, 0.22);
    brush.circle(glowX + width * 0.06, glowY + height * 0.04, width * 0.16);
    brush.noFill();
  }
}

export function drawModernSapphireBase(ctx, opts = {}) {
  const { p, brush, width, height } = ctx;
  const { glowX = width * 0.32, glowY = height * 0.38 } = opts;

  p.background(PALETTE.modernAbyss);

  if (brush) {
    brush.noStroke();
    brush.fill(PALETTE.modernIndigo, 86);
    brush.bleed(0.28);
    brush.fillTexture(0.46, 0.28);
    brush.rect(0, 0, width, height * 0.74);

    brush.fill(PALETTE.modernGlass, 76);
    brush.bleed(0.32);
    brush.fillTexture(0.42, 0.26);
    brush.circle(glowX, glowY, width * 0.34);

    brush.fill(PALETTE.modernMist, 38);
    brush.bleed(0.35);
    brush.fillTexture(0.38, 0.24);
    brush.circle(glowX + width * 0.08, glowY - height * 0.04, width * 0.20);
    brush.noFill();
  }
}

export function drawStarNightBase(ctx, opts = {}) {
  const { p, brush, width, height, t } = ctx;
  const { moonX = width * 0.50, moonY = height * 0.45, moonRadius = width * 0.25 } = opts;

  p.background(PALETTE.starAbyss);
  const breathe = 1 + Math.sin(t * 2.0) * 0.025;

  if (brush) {
    brush.noStroke();
    brush.fill(PALETTE.starPrussian, 86);
    brush.bleed(0.30);
    brush.fillTexture(0.48, 0.28);
    brush.circle(moonX, moonY, moonRadius * 1.65 * breathe);

    brush.fill(PALETTE.starTealGlow, 60);
    brush.bleed(0.34);
    brush.fillTexture(0.42, 0.26);
    brush.circle(moonX, moonY, moonRadius * 1.04 * breathe);

    brush.fill(PALETTE.starMoonHalo, 42);
    brush.bleed(0.34);
    brush.fillTexture(0.38, 0.24);
    brush.circle(moonX, moonY, moonRadius * 0.62 * breathe);

    brush.fill(PALETTE.vermilion, 26);
    brush.bleed(0.36);
    brush.fillTexture(0.38, 0.22);
    brush.circle(moonX + width * 0.14, moonY + height * 0.14, moonRadius * 0.72);
    brush.noFill();
  }
}

// ============================================================================
// 3. 大师级工笔水彩原画演出工具（运镜、同构图微变叠化、双时空分屏共振）
// ============================================================================

export function drawAssetShot(dc, ctx, assetKey, opts = {}) {
  const img = ctx.assets?.[assetKey];
  const src = img?.canvas || img?.elt;
  if (!dc || !img?.width || !src) return false;
  return drawCoverShot(dc, ctx, src, img.width, img.height, opts);
}

export function getLoadedClipFrame(clipId) {
  const frame = globalThis.__MV_CLIP_FRAMES__?.[clipId];
  return frame?.complete && frame.naturalWidth > 0 ? frame : null;
}

export function drawClipOrAsset(dc, ctx, clipId, fallbackAssetKey, opts = {}) {
  const frame = getLoadedClipFrame(clipId);
  if (!dc || !frame) {
    return drawAssetShot(dc, ctx, fallbackAssetKey, opts);
  }
  return drawCoverShot(dc, ctx, frame, frame.naturalWidth, frame.naturalHeight, opts);
}

function drawCoverShot(dc, ctx, src, sourceWidth, sourceHeight, opts) {
  const { width, height, utils } = ctx;

  const {
    tNorm = ctx.progress,
    zoomFrom = 1.0,
    zoomTo = 1.05,
    panXFrom = 0,
    panXTo = 0,
    panYFrom = 0,
    panYTo = 0,
    alpha = 1.0,
    vignette = 0.0,
    tintHex = null,
    tintAlpha = 0.0,
  } = opts;

  const e = utils.easeInOutCubic(utils.clamp(tNorm));
  const zoom = utils.lerp(zoomFrom, zoomTo, e);
  const panX = utils.lerp(panXFrom, panXTo, e);
  const panY = utils.lerp(panYFrom, panYTo, e);

  const imgAspect = sourceWidth / sourceHeight;
  const canvasAspect = width / height;
  let drawW = width * zoom;
  let drawH = height * zoom;
  if (imgAspect > canvasAspect) drawW = drawH * imgAspect;
  else drawH = drawW / imgAspect;

  dc.save();
  dc.globalAlpha = Math.max(0, Math.min(1, alpha));
  // Constrain the camera to the image bleed when a full-frame shot pulls back to 1:1.
  const bleedX = Math.max(0, (drawW - width) * 0.5);
  const bleedY = Math.max(0, (drawH - height) * 0.5);
  const cx = width * 0.5 + (opts.clampPanToCover ? utils.clamp(panX * width, -bleedX, bleedX) : panX * width);
  const cy = height * 0.5 + (opts.clampPanToCover ? utils.clamp(panY * height, -bleedY, bleedY) : panY * height);
  dc.drawImage(src, cx - drawW * 0.5, cy - drawH * 0.5, drawW, drawH);

  if (tintHex && tintAlpha > 0.005) {
    const [r, g, b] = hexToRgb(resolveColor(ctx, tintHex));
    dc.fillStyle = `rgba(${r}, ${g}, ${b}, ${tintAlpha.toFixed(3)})`;
    dc.fillRect(0, 0, width, height);
  }

  if (vignette > 0.01) {
    const vg = dc.createRadialGradient(
      width * 0.5, height * 0.5, width * 0.28,
      width * 0.5, height * 0.5, width * 0.72
    );
    vg.addColorStop(0, 'rgba(10, 18, 28, 0)');
    vg.addColorStop(1, `rgba(10, 18, 28, ${Math.min(0.75, vignette).toFixed(3)})`);
    dc.fillStyle = vg;
    dc.fillRect(0, 0, width, height);
  }
  dc.restore();
  return true;
}

// 同构图 2 帧微动作柔化叠化（不透明底层 + 顶层 alpha=m 混合，数学上严格等于 B*m + A*(1-m)，零半透明发虚闪烁）
export function drawAssetCrossfade(dc, ctx, keyA, keyB, mix, opts = {}) {
  const m = ctx.utils.clamp(mix);
  const baseAlpha = opts.alpha ?? 1;
  const hasA = hasAsset(ctx, keyA);
  const hasB = hasAsset(ctx, keyB);
  if (hasA && hasB) {
    const okA = m < 0.999 ? drawAssetShot(dc, ctx, keyA, { ...opts, alpha: baseAlpha }) : false;
    const okB = m > 0.001 ? drawAssetShot(dc, ctx, keyB, { ...opts, alpha: m * baseAlpha }) : false;
    return okA || okB;
  }
  if (hasA) return drawAssetShot(dc, ctx, keyA, { ...opts, alpha: baseAlpha });
  if (hasB) return drawAssetShot(dc, ctx, keyB, { ...opts, alpha: baseAlpha });
  return false;
}

// 双时空斜切分屏共振（用于「我把回忆写成诗 ↔ 为你奋笔疾书」等跨时空动作匹配）
export function drawSplitScreenAssets(dc, ctx, leftKey, rightKey, opts = {}) {
  const { width, height } = ctx;
  const s = unit(ctx);
  const { splitX = 0.5, slant = 0.06, leftOpts = {}, rightOpts = {} } = opts;

  const xTop = width * (splitX + slant);
  const xBot = width * (splitX - slant);

  // 左半屏
  dc.save();
  dc.beginPath();
  dc.moveTo(0, 0);
  dc.lineTo(xTop, 0);
  dc.lineTo(xBot, height);
  dc.lineTo(0, height);
  dc.closePath();
  dc.clip();
  const hasL = drawAssetShot(dc, ctx, leftKey, leftOpts);
  if (opts.leftParticles) drawEtherealParticles2D(dc, ctx, opts.leftParticles);
  dc.restore();

  // 右半屏
  dc.save();
  dc.beginPath();
  dc.moveTo(xTop, 0);
  dc.lineTo(width, 0);
  dc.lineTo(width, height);
  dc.lineTo(xBot, height);
  dc.closePath();
  dc.clip();
  let hasR = drawAssetShot(dc, ctx, rightKey, rightOpts);
  if (opts.rightNextKey && opts.rightMix > 0) {
    // 在不透明首帧上叠入续帧，使两张原画中相同的纸色保持稳定。
    const hasNext = drawAssetShot(dc, ctx, opts.rightNextKey, { ...rightOpts, alpha: opts.rightMix });
    hasR = hasR || hasNext;
  }
  dc.restore();

  // 纤细鎏金斜切分割线
  dc.save();
  dc.strokeStyle = 'rgba(232, 192, 103, 0.82)';
  dc.lineWidth = 2.6 * s;
  dc.beginPath();
  dc.moveTo(xTop, 0);
  dc.lineTo(xBot, height);
  dc.stroke();
  dc.restore();

  return hasL || hasR;
}

// 原画尚未落盘时的雅致水彩诗笺占位板（确保任何时候预览都干净美观、绝不显示报错或丑陋线条人）
export function drawPendingAssetCard(dc, ctx, opts = {}) {
  const { width, height, t } = ctx;
  const s = unit(ctx);
  const {
    theme = 'celadon', // 'modern' | 'celadon' | 'star'
    shotLabel = '',
    assetId = '',
  } = opts;

  const isDark = theme !== 'celadon';
  dc.save();

  // 极简柔和氛围流线（参考图气质）
  const lineCol = theme === 'modern' ? '155, 195, 225'
    : theme === 'star' ? '232, 192, 103' : '76, 128, 135';
  for (let k = 0; k < 3; k++) {
    dc.strokeStyle = `rgba(${lineCol}, ${(0.24 - k * 0.05).toFixed(3)})`;
    dc.lineWidth = (2.0 - k * 0.3) * s;
    dc.beginPath();
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      const x = u * width;
      const y = height * (0.58 + Math.sin(u * 3.8 + t * 0.5 + k * 0.4) * 0.06) + k * 14 * s;
      if (i === 0) dc.moveTo(x, y);
      else dc.lineTo(x, y);
    }
    dc.stroke();
  }

  // 右下角极轻提示签（原画就位后自动消失，方便制作期核对对应素材编号）
  if (ctx.isPreview && (assetId || shotLabel)) {
    dc.font = `${Math.round(18 * s)}px "Songti SC", serif`;
    dc.textAlign = 'right';
    dc.textBaseline = 'top';
    dc.fillStyle = isDark ? 'rgba(220, 232, 240, 0.36)' : 'rgba(58, 84, 94, 0.36)';
    dc.fillText(`[待补工笔原画 · ${assetId}] ${shotLabel}`, width * 0.96, height * 0.04);
  }
  dc.restore();
}

// ============================================================================
// 4. 纯水彩意象空镜（致敬《高山流水》参考图，0 人物、0 违和、极高艺术感）
// ============================================================================

export function drawPurePoetryInterlude2D(dc, ctx, opts = {}) {
  const { width, height, t } = ctx;
  const s = unit(ctx);
  const {
    theme = 'celadon', // 'celadon' | 'star' | 'modern'
    goldArcs = true,
    waves = true,
  } = opts;

  dc.save();
  dc.lineCap = 'round';

  if (goldArcs) {
    const col = theme === 'twilight' ? '125, 71, 86'
      : theme === 'modern' ? '199, 220, 237' : '232, 192, 103';
    for (let k = 0; k < 5; k++) {
      const baseAlpha = theme === 'twilight' ? 0.34 : 0.62;
      dc.strokeStyle = `rgba(${col}, ${(baseAlpha - k * 0.05).toFixed(3)})`;
      dc.lineWidth = (2.3 - k * 0.25) * s;
      dc.beginPath();
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        const x = width * (-0.02 + u * 1.04);
        const y = height * (0.36 - u * 0.16) + Math.sin(u * 4.5 + t * 0.75 + k * 0.2) * 28 * s + k * 10 * s;
        if (i === 0) dc.moveTo(x, y);
        else dc.lineTo(x, y);
      }
      dc.stroke();
    }
  }

  if (waves) {
    const wCol = theme === 'twilight' ? '105, 118, 158'
      : theme === 'star' ? '184, 222, 220' : '76, 128, 135';
    dc.strokeStyle = `rgba(${wCol}, 0.32)`;
    dc.lineWidth = 1.8 * s;
    const arcs = [
      [0.14, 0.94, 150, 56],
      [0.36, 0.96, 195, 72],
      [0.62, 0.95, 170, 62],
      [0.86, 0.94, 145, 52],
    ];
    for (let i = 0; i < arcs.length; i++) {
      const [ax, ay, rx, ry] = arcs[i];
      const shift = Math.sin(t * 0.7 + i) * 14 * s;
      dc.beginPath();
      dc.ellipse(width * ax + shift, height * ay, rx * s, ry * s, 0, Math.PI + 0.18, Math.PI * 2 - 0.18);
      dc.stroke();
    }
  }
  dc.restore();
}

// ============================================================================
// 5. 24fps 前景实时自然动效层（斜雨与水痕、绯红水彩花瓣、鎏金光蝶、墨滴/红绸转场）
// ============================================================================

export function drawRainOverlay2D(dc, ctx, opts = {}) {
  const { width, height, t, utils } = ctx;
  const s = unit(ctx);
  const { intensity = 0.85, glassDrops = 14, seed = 411 } = opts;

  const rng = utils.createRng(seed);
  const count = Math.round(64 * intensity);

  dc.save();
  for (let i = 0; i < count; i++) {
    const spd = 0.55 + rng() * 0.75;
    const rx = rng() * width;
    const ry = ((rng() + t * spd) % 1.2 - 0.1) * height;
    const len = (36 + rng() * 68) * s;
    dc.strokeStyle = `rgba(199, 220, 237, ${(0.09 + rng() * 0.18).toFixed(3)})`;
    dc.lineWidth = (0.9 + rng() * 0.8) * s;
    dc.beginPath();
    dc.moveTo(rx, ry);
    dc.lineTo(rx - len * 0.22, ry + len);
    dc.stroke();
  }

  for (let i = 0; i < glassDrops; i++) {
    const dx = (0.04 + rng() * 0.92) * width;
    const dy = ((rng() + t * (0.02 + rng() * 0.028)) % 0.94 + 0.03) * height;
    const grad = dc.createLinearGradient(dx, dy - 42 * s, dx, dy);
    grad.addColorStop(0, 'rgba(199, 220, 237, 0)');
    grad.addColorStop(1, 'rgba(225, 240, 250, 0.30)');
    dc.strokeStyle = grad;
    dc.lineWidth = 1.6 * s;
    dc.beginPath();
    dc.moveTo(dx, dy - 42 * s);
    dc.lineTo(dx, dy);
    dc.stroke();
    dc.fillStyle = 'rgba(235, 246, 252, 0.45)';
    dc.beginPath();
    dc.ellipse(dx, dy, 2.2 * s, 3.6 * s, 0, 0, Math.PI * 2);
    dc.fill();
  }
  dc.restore();
}

function drawWatercolorPetal(dc, x, y, sz, rot, alpha) {
  dc.save();
  dc.translate(x, y);
  dc.rotate(rot);
  const pGrad = dc.createLinearGradient(0, -sz, 0, sz);
  pGrad.addColorStop(0, `rgba(235, 98, 86, ${alpha.toFixed(3)})`);
  pGrad.addColorStop(1, `rgba(182, 42, 44, ${(alpha * 0.72).toFixed(3)})`);
  dc.fillStyle = pGrad;
  dc.beginPath();
  dc.moveTo(0, -sz);
  dc.bezierCurveTo(sz * 0.72, -sz * 0.35, sz * 0.48, sz * 0.55, 0, sz);
  dc.bezierCurveTo(-sz * 0.48, sz * 0.55, -sz * 0.72, -sz * 0.35, 0, -sz);
  dc.closePath();
  dc.fill();
  dc.restore();
}

export function drawEtherealParticles2D(dc, ctx, opts = {}) {
  const { width, height, t, utils } = ctx;
  const s = unit(ctx);
  const {
    petalCount = 16,
    butterflies = 0,
    goldDust = 22,
    mode = 'celadon', // 'celadon' | 'star' | 'modern'
    seed = 518,
  } = opts;

  const rng = utils.createRng(seed);
  dc.save();

  for (let i = 0; i < petalCount; i++) {
    const px0 = rng();
    const py0 = rng();
    const spd = 0.034 + rng() * 0.046;
    const sway = rng() * 6.28;
    const x = (((px0 - t * spd * 0.65 + Math.sin(t * 1.25 + sway) * 0.036) % 1.16) + 1.16) % 1.16 - 0.08;
    const y = ((py0 + t * spd) % 1.16) - 0.08;
    const sz = (6 + rng() * 10) * s;
    const rot = t * (0.7 + rng() * 0.9) + sway;
    const alpha = 0.40 + rng() * 0.44;

    drawWatercolorPetal(dc, x * width, y * height, sz, rot, alpha);
  }

  for (let i = 0; i < butterflies; i++) {
    const bx = (0.14 + rng() * 0.72 + Math.sin(t * 0.85 + i * 2.3) * 0.06) * width;
    const by = (0.18 + rng() * 0.54 + Math.cos(t * 1.1 + i * 1.9) * 0.05) * height;
    const flap = 0.32 + 0.68 * Math.abs(Math.sin(t * 5.8 + i * 1.7));
    const bsz = (11 + rng() * 7) * s;

    dc.save();
    dc.translate(bx, by);
    dc.rotate(Math.sin(t * 1.1 + i) * 0.25);
    if (mode === 'star') {
      const bGlow = dc.createRadialGradient(0, 0, 1, 0, 0, bsz * 1.8);
      bGlow.addColorStop(0, 'rgba(246, 223, 161, 0.34)');
      bGlow.addColorStop(1, 'rgba(246, 223, 161, 0)');
      dc.fillStyle = bGlow;
      dc.beginPath();
      dc.arc(0, 0, bsz * 1.8, 0, Math.PI * 2);
      dc.fill();
    }
    dc.fillStyle = mode === 'star' ? 'rgba(246, 223, 161, 0.88)' : 'rgba(207, 62, 56, 0.74)';
    dc.beginPath();
    dc.ellipse(-bsz * 0.44 * flap, -bsz * 0.16, bsz * 0.48 * flap, bsz * 0.36, -0.25, 0, Math.PI * 2);
    dc.ellipse(-bsz * 0.30 * flap, bsz * 0.24, bsz * 0.32 * flap, bsz * 0.24, 0.2, 0, Math.PI * 2);
    dc.ellipse(bsz * 0.44 * flap, -bsz * 0.16, bsz * 0.48 * flap, bsz * 0.36, 0.25, 0, Math.PI * 2);
    dc.ellipse(bsz * 0.30 * flap, bsz * 0.24, bsz * 0.32 * flap, bsz * 0.24, -0.2, 0, Math.PI * 2);
    dc.fill();
    dc.restore();
  }

  for (let i = 0; i < goldDust; i++) {
    const gx = ((rng() + t * 0.008) % 1) * width;
    const gy = ((rng() - t * 0.012 + 1) % 1) * height;
    const tw = Math.pow(0.5 + 0.5 * Math.sin(t * 2.6 + i * 2.1), 2);
    const r = (2.0 + rng() * 4.2) * s * (0.5 + 0.6 * tw);
    const col = mode === 'star' ? '246, 223, 161' : '232, 192, 103';
    dc.fillStyle = `rgba(${col}, ${((mode === 'star' ? 0.76 : 0.42) * tw).toFixed(3)})`;
    dc.beginPath();
    dc.arc(gx, gy, r, 0, Math.PI * 2);
    dc.fill();
  }

  dc.restore();
}

export function drawMistVeilTransition2D(dc, ctx, progress, opts = {}) {
  const { width, height, utils } = ctx;
  const p = utils.clamp(progress);
  if (p === 0 || p === 1) return;
  const env = Math.sin(p * Math.PI);
  const rgb = hexToRgb(resolveColor(ctx, opts.color ?? '#8cc7c6')).join(', ');
  const maxAlpha = opts.maxAlpha ?? 0.36;
  // Two drifting elliptical washes overlap; the transparent edges leave the shot visible.
  const washes = [
    [0.28 + p * 0.28, 0.41 + Math.sin(p * Math.PI) * 0.07, 0.71, 0.39, 0.56],
    [0.78 - p * 0.30, 0.63 - p * 0.08, 0.78, 0.27, 0.44],
  ];
  for (const [cx, cy, rx, ry, strength] of washes) {
    dc.save();
    dc.translate(cx * width, cy * height);
    dc.scale(rx * width, ry * height);
    const wash = dc.createRadialGradient(0, 0, 0, 0, 0, 1);
    wash.addColorStop(0, `rgba(${rgb}, ${maxAlpha * env * strength})`);
    wash.addColorStop(0.52, `rgba(${rgb}, ${maxAlpha * env * strength * 0.55})`);
    wash.addColorStop(1, `rgba(${rgb}, 0)`);
    dc.fillStyle = wash;
    dc.fillRect(-1, -1, 2, 2);
    dc.restore();
  }
}

export function drawPetalSweepTransition2D(dc, ctx, progress, opts = {}) {
  if (progress <= 0 || progress >= 1) return;
  const { width, height, utils } = ctx;
  const s = unit(ctx);
  const rng = utils.createRng(opts.seed || 928);
  const env = Math.sin(progress * Math.PI);
  const sweepX = width * utils.lerp(-0.38, 1.38, progress);
  dc.save();
  dc.globalAlpha *= env;
  const veil = dc.createLinearGradient(
    sweepX - width * 0.19, height * 0.38, sweepX + width * 0.19, height * 0.62
  );
  veil.addColorStop(0, 'rgba(207, 62, 56, 0)');
  veil.addColorStop(0.5, 'rgba(207, 62, 56, 0.095)');
  veil.addColorStop(1, 'rgba(207, 62, 56, 0)');
  dc.fillStyle = veil;
  dc.fillRect(0, 0, width, height);
  for (let i = 0; i < 18; i++) {
    const offset = rng() - 0.5;
    const level = rng();
    const phase = rng() * Math.PI * 2;
    const x = sweepX + (offset * 0.44 + (0.5 - level) * 0.18) * width;
    const y = (level - 0.09 * progress + 0.06 * Math.sin(phase + progress * 3.4)) * height;
    const size = (5 + rng() * 14) * s;
    const rotation = phase + progress * (1.5 + rng() * 2);
    drawWatercolorPetal(dc, x, y, size, rotation, 0.24 + rng() * 0.40);
  }
  dc.restore();
}

// 墨滴宣纸扩散时空转场（平滑 2D 柔边晕染，0 硬切感）
export function drawInkPortalOverlay2D(dc, ctx, progress, opts = {}) {
  if (progress <= 0.001) return;
  const { width, height, utils } = ctx;
  const { cx = width * 0.5, cy = height * 0.5, color = PALETTE.celadonPaper } = opts;
  const e = utils.easeInOutCubic(utils.clamp(progress));
  const maxR = Math.hypot(width, height) * 0.72;
  const r = Math.max(1, e * maxR);
  const [cr, cg, cb] = hexToRgb(resolveColor(ctx, color));

  dc.save();
  const grad = dc.createRadialGradient(cx, cy, r * 0.42, cx, cy, r);
  grad.addColorStop(0, `rgba(${cr}, ${cg}, ${cb}, ${Math.min(1, e * 1.15).toFixed(3)})`);
  grad.addColorStop(0.75, `rgba(${cr}, ${cg}, ${cb}, ${(e * 0.86).toFixed(3)})`);
  grad.addColorStop(1, `rgba(${cr}, ${cg}, ${cb}, 0)`);
  dc.fillStyle = grad;
  dc.fillRect(0, 0, width, height);
  dc.restore();
}

// 透明朱砂红绸掠屏转场
export function drawCrimsonRibbonWipe2D(dc, ctx, progress, opts = {}) {
  if (progress <= 0.001 || progress >= 0.999) return;
  const { width, height, utils } = ctx;
  const s = unit(ctx);
  const { dir = 1 } = opts;
  const xC = dir > 0
    ? utils.lerp(-width * 0.35, width * 1.35, progress)
    : utils.lerp(width * 1.35, -width * 0.35, progress);

  dc.save();
  const grad = dc.createLinearGradient(xC - 260 * s, 0, xC + 260 * s, 0);
  grad.addColorStop(0, 'rgba(207, 62, 56, 0)');
  grad.addColorStop(0.25, 'rgba(207, 62, 56, 0.88)');
  grad.addColorStop(0.75, 'rgba(176, 40, 42, 0.88)');
  grad.addColorStop(1, 'rgba(207, 62, 56, 0)');
  dc.fillStyle = grad;
  dc.beginPath();
  dc.moveTo(xC - 260 * s, 0);
  dc.bezierCurveTo(xC - 140 * s, height * 0.35, xC - 300 * s, height * 0.68, xC - 180 * s, height);
  dc.lineTo(xC + 260 * s, height);
  dc.bezierCurveTo(xC + 140 * s, height * 0.68, xC + 300 * s, height * 0.35, xC + 180 * s, 0);
  dc.closePath();
  dc.fill();

  dc.strokeStyle = 'rgba(246, 223, 161, 0.72)';
  dc.lineWidth = 3 * s;
  dc.beginPath();
  dc.moveTo(xC - 180 * s, 0);
  dc.bezierCurveTo(xC - 60 * s, height * 0.35, xC - 220 * s, height * 0.68, xC - 100 * s, height);
  dc.stroke();
  dc.restore();
}

// ============================================================================
// 6. 非固定构图真行楷（Xingkai SC）诗意排版引擎 + 电影级防打架字幕
// ============================================================================

export function drawCinnabarSeal2D(dc, { x, y, size, text = '轻抚', alpha = 230 }) {
  dc.save();
  dc.translate(x, y);
  const h = size * (text.length > 2 ? 1.32 : 1.06);
  const r = size * 0.14;

  dc.fillStyle = `rgba(207, 62, 56, ${(alpha / 255).toFixed(3)})`;
  dc.beginPath();
  dc.roundRect(-size / 2, -h / 2, size, h, r);
  dc.fill();

  dc.strokeStyle = `rgba(251, 252, 250, ${((alpha * 0.88) / 255).toFixed(3)})`;
  dc.lineWidth = Math.max(1.2, size * 0.052);
  dc.beginPath();
  dc.roundRect(-size * 0.42, -h * 0.42, size * 0.84, h * 0.84, r * 0.65);
  dc.stroke();

  dc.fillStyle = `rgba(251, 252, 250, ${(alpha / 255).toFixed(3)})`;
  dc.textAlign = 'center';
  dc.textBaseline = 'middle';
  const chars = [...text];
  if (chars.length <= 2) {
    dc.font = `600 ${Math.round(size * 0.39)}px "Baoli SC", "Weibei SC", "Kaiti SC", serif`;
    dc.fillText(chars[0] || '', 0, -h * 0.21);
    if (chars[1]) dc.fillText(chars[1], 0, h * 0.22);
  } else {
    dc.font = `600 ${Math.round(size * 0.29)}px "Baoli SC", "Weibei SC", "Kaiti SC", serif`;
    for (let i = 0; i < chars.length; i++) {
      dc.fillText(chars[i], 0, (i - (chars.length - 1) / 2) * h * 0.27);
    }
  }
  dc.restore();
}

function drawPoeticFlourishes2D(dc, ctx, poetic, fade, s) {
  const { width, height, t } = ctx;
  const ribbonStyle = poetic.ribbon;
  const isDark = poetic.theme === 'dark';
  const aBase = fade / 255;

  dc.save();
  dc.lineCap = 'round';

  if (ribbonStyle === 'upper-arc') {
    for (let k = 0; k < 5; k++) {
      dc.strokeStyle = `rgba(232, 192, 103, ${(aBase * (0.76 - k * 0.10)).toFixed(3)})`;
      dc.lineWidth = (2.4 - k * 0.26) * s;
      dc.beginPath();
      for (let i = 0; i <= 20; i++) {
        const u = i / 20;
        const x = width * (0.01 + u * 0.46);
        const y = height * (0.31 - u * 0.27) + k * 9.5 * s + Math.sin(u * 4.2 + t * 0.8) * 14 * s;
        if (i === 0) dc.moveTo(x, y);
        else dc.lineTo(x, y);
      }
      dc.stroke();
    }
    dc.strokeStyle = `rgba(227, 85, 75, ${(aBase * 0.68).toFixed(3)})`;
    dc.lineWidth = 2.2 * s;
    const dashes = [[0.25, 0.07], [0.40, 0.14], [0.42, 0.16], [0.52, 0.14]];
    for (const [dx, dy] of dashes) {
      dc.beginPath();
      dc.moveTo(width * dx, height * dy);
      dc.lineTo(width * dx + 26 * s, height * dy - 7 * s);
      dc.stroke();
    }
    dc.fillStyle = `rgba(76, 128, 135, ${(aBase * 0.56).toFixed(3)})`;
    dc.beginPath(); dc.ellipse(width * 0.50, height * 0.08, 5.5 * s, 13 * s, 0, 0, Math.PI * 2); dc.fill();
    dc.beginPath(); dc.ellipse(width * 0.52, height * 0.10, 4.5 * s, 10 * s, 0, 0, Math.PI * 2); dc.fill();
    dc.beginPath(); dc.arc(width * 0.56, height * 0.19, 3.8 * s, 0, Math.PI * 2); dc.fill();
  } else if (ribbonStyle === 'left-drape' || ribbonStyle === 'right-drape') {
    const baseX = ribbonStyle === 'left-drape' ? 0.08 : 0.77;
    for (let k = 0; k < 4; k++) {
      dc.strokeStyle = `rgba(232, 192, 103, ${(aBase * (0.68 - k * 0.10)).toFixed(3)})`;
      dc.lineWidth = (2.2 - k * 0.25) * s;
      dc.beginPath();
      for (let i = 0; i <= 18; i++) {
        const u = i / 18;
        const x = width * (baseX + k * 0.007) + Math.sin(u * 3.8 + t * 0.8) * 14 * s;
        const y = height * (0.08 + u * 0.76);
        if (i === 0) dc.moveTo(x, y);
        else dc.lineTo(x, y);
      }
      dc.stroke();
    }
  } else if (ribbonStyle === 'sweeping-gold') {
    for (let k = 0; k < 4; k++) {
      const col = isDark ? '246, 223, 161' : '232, 192, 103';
      dc.strokeStyle = `rgba(${col}, ${(aBase * (0.52 - k * 0.08)).toFixed(3)})`;
      dc.lineWidth = (2.1 - k * 0.24) * s;
      dc.beginPath();
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        const x = width * (0.04 + u * 0.92);
        const y = height * (0.24 + u * 0.40) + Math.sin(u * 5.0 - t * 0.85 + k * 0.25) * 30 * s + k * 8 * s;
        if (i === 0) dc.moveTo(x, y);
        else dc.lineTo(x, y);
      }
      dc.stroke();
    }
  }

  if (poetic.waveAccent) {
    dc.strokeStyle = `rgba(76, 128, 135, ${(aBase * 0.34).toFixed(3)})`;
    dc.lineWidth = 1.8 * s;
    const arcs = [
      [0.12, 0.96, 115, 48],
      [0.34, 0.98, 150, 62],
      [0.60, 0.97, 132, 54],
      [0.82, 0.96, 108, 44],
    ];
    for (const [ax, ay, rx, ry] of arcs) {
      dc.beginPath();
      dc.ellipse(width * ax, height * ay, rx * s, ry * s, 0, Math.PI + 0.18, Math.PI * 2 - 0.18);
      dc.stroke();
    }
  }
  dc.restore();
}

const paceTiming = {
  fast:      { charStep: 0.045, charFade: 0.24 },
  medium:    { charStep: 0.075, charFade: 0.32 },
  slow:      { charStep: 0.110, charFade: 0.38 },
  sustained: { charStep: 0.135, charFade: 0.42 },
};

export function drawPoeticCalligraphy(ctx, lyric) {
  const { p, t, width, height, utils } = ctx;
  const g = p.__lyricOverlay;
  if (!g || !lyric || !lyric.poetic) return;

  const dc = g.drawingContext;
  const poetic = lyric.poetic;
  const s = unit(ctx);
  const fadeIn = utils.smoothstep(lyric.start, lyric.start + 0.16, t);
  const fadeOut = 1 - utils.smoothstep(lyric.end - 0.28, lyric.end, t);
  const fade = Math.min(fadeIn, fadeOut) * 246;
  if (fade <= 1) return;

  const isDark = poetic.theme === 'dark';
  const baseSize = Math.round(height * 0.098);
  const layout = poetic.layout || 'diag-stair';
  const vertical = layout === 'vertical-right' || layout === 'vertical-left';
  const split = layout === 'split-wings';
  const delay = vertical ? 0.25 : split ? 0.22 : 0.24;
  const { charStep, charFade } = paceTiming[lyric.pace] || paceTiming.medium;
  const anchorX = width * (poetic.anchorX ?? (vertical ? (layout === 'vertical-right' ? 0.85 : 0.14) : 0.24));
  const anchorY = height * (poetic.anchorY ?? (vertical ? 0.17 : 0.24));
  const columnStep = (layout === 'vertical-left' ? 104 : -104) * s;
  const sealSize = (vertical || split ? 48 : 46) * s;
  let lastCharStart = -Infinity;
  let sealX = anchorX;
  let sealY = anchorY;

  dc.save();
  drawPoeticFlourishes2D(dc, ctx, poetic, fade, s);
  dc.textAlign = 'center';
  dc.textBaseline = 'middle';

  (poetic.segments || []).forEach((seg, idx) => {
    const chars = [...seg.text];
    const segStart = seg.at ?? (lyric.start + idx * delay);
    const fontSize = Math.round(baseSize * (vertical ? 0.78 : 1) * (seg.size || 1));
    const ink = hexToRgb(resolveColor(ctx, seg.color || (isDark ? 'silkWhite' : 'inkDeep')));
    const mix = seg.colorTo
      ? utils.smoothstep(seg.colorStart ?? lyric.start, seg.colorEnd ?? lyric.end, t)
      : 0;
    const target = seg.colorTo ? hexToRgb(resolveColor(ctx, seg.colorTo)) : ink;
    const rgb = ink.map((v, i) => Math.round(utils.lerp(v, target[i], mix))).join(', ');
    const lightHalo = isDark ? mix : 1;
    const halo = [10, 20, 34].map((v, i) =>
      Math.round(utils.lerp(v, [244, 246, 242][i], lightHalo))
    );

    dc.save();
    dc.font = `${fontSize}px "ZhiMangXing", "Xingkai SC", "STXingkai", "Kaiti SC", "STKaiti", "KaiTi", serif`;
    dc.shadowColor = `rgba(${halo.join(', ')}, ${utils.lerp(0.30, 0.45, lightHalo)})`;
    dc.shadowOffsetX = 0;
    dc.shadowOffsetY = (1 - lightHalo) * 1.5 * s;

    let lineWidth = 0;
    if (vertical) {
      const col = seg.col ?? idx;
      const x = anchorX + columnStep * col;
      const y = anchorY + col * 38 * s;
      dc.translate(x, y);
      sealX = x;
      sealY = Math.max(sealY, y + (chars.length - 1) * fontSize * 1.02);
    } else {
      const x = split ? width * (seg.x ?? 0.5) : anchorX + width * (seg.dx || 0);
      const y = split ? height * (seg.y ?? 0.4) : anchorY + height * (seg.dy || 0);
      dc.translate(x, y);
      dc.rotate(seg.rot || 0);
      lineWidth = dc.measureText(seg.text).width;
      sealX = x + lineWidth * 0.5 + sealSize;
      sealY = y + 4 * s;
    }

    let prefix = '';
    chars.forEach((ch, ci) => {
      const charStart = Array.isArray(seg.charAts) && Number.isFinite(seg.charAts[ci])
        ? seg.charAts[ci]
        : segStart + ci * (seg.charStep ?? charStep);
      lastCharStart = Math.max(lastCharStart, charStart);
      if (!vertical) prefix += ch;
      const charIn = utils.smoothstep(charStart, charStart + (seg.charFade ?? charFade), t);
      if (charIn === 0) return;
      let x = 0;
      let y = (1 - charIn) * 10 * s;
      if (vertical) {
        y += ci * fontSize * 1.02;
      } else {
        // Retain the advances of all preceding glyphs, including any with a later onset.
        x = dc.measureText(prefix).width - (lineWidth + dc.measureText(ch).width) * 0.5;
      }
      dc.shadowBlur = (utils.lerp(10, 6, lightHalo) + (1 - charIn) * 4) * s;
      dc.fillStyle = `rgba(${rgb}, ${Math.min(fade, charIn * 246) / 255})`;
      dc.fillText(ch, x, y);
    });
    dc.restore();
  });

  if (poetic.seal) {
    const sealStart = poetic.sealAt ?? ((Number.isFinite(lastCharStart) ? lastCharStart : lyric.start) + 0.12);
    const sealIn = utils.smoothstep(sealStart, sealStart + 0.28, t);
    if (sealIn > 0.01) {
      drawCinnabarSeal2D(dc, {
        x: sealX, y: sealY + (vertical ? 70 * s : 0),
        size: sealSize, text: poetic.seal, alpha: Math.min(fade, sealIn * 246) * 0.92,
      });
    }
  }
  dc.restore();
}

export function drawLyrics(ctx) {
  const { p, lyric, t, config, utils } = ctx;
  const g = p.__lyricOverlay;
  if (!g) return;

  if (!p.__artLayerReady) {
    g.clear();
  }
  p.__artLayerReady = false;

  if (lyric && lyric.poetic) {
    drawPoeticCalligraphy(ctx, lyric);
  } else if (lyric && lyric.text) {
    const fadeIn = utils.smoothstep(lyric.start, lyric.start + 0.28, t);
    const fadeOut = 1 - utils.smoothstep(lyric.end - 0.24, lyric.end, t);
    const alpha = Math.min(fadeIn, fadeOut);

    if (alpha > 0.01) {
      const s = unit(ctx);
      const dc = g.drawingContext;
      const fontSize = Math.round(config.height * 0.0275);
      const tracking = fontSize * 0.26;
      const chars = [...lyric.text];
      const cx = config.width * 0.5;
      const cy = config.height * 0.915 + (1 - fadeIn) * 6 * s;

      dc.save();
      dc.font = `300 ${fontSize}px "Songti SC", "STSong", "Noto Serif SC", serif`;
      dc.textAlign = 'center';
      dc.textBaseline = 'middle';

      const widths = chars.map((ch) => dc.measureText(ch).width);
      const totalW = widths.reduce((acc, w) => acc + w, 0) + tracking * Math.max(0, chars.length - 1);

      // 极克制的东方诗笺细线与枯玫瑰微点（呼应请柬丝带与副歌金丝，去普通外挂字幕感）
      const lineGap = 24 * s;
      const lineLen = 34 * s;
      const leftEnd = cx - totalW * 0.5 - lineGap;
      const rightStart = cx + totalW * 0.5 + lineGap;

      dc.strokeStyle = `rgba(234, 236, 232, ${(alpha * 0.34).toFixed(3)})`;
      dc.lineWidth = Math.max(1, 1.0 * s);
      dc.beginPath();
      dc.moveTo(leftEnd - lineLen, cy);
      dc.lineTo(leftEnd, cy);
      dc.moveTo(rightStart, cy);
      dc.lineTo(rightStart + lineLen, cy);
      dc.stroke();

      // 细线内端各落一粒极小低饱和淡绯微点，精致收束
      dc.fillStyle = `rgba(216, 152, 150, ${(alpha * 0.62).toFixed(3)})`;
      dc.beginPath();
      dc.arc(leftEnd + 6 * s, cy, 2.0 * s, 0, Math.PI * 2);
      dc.arc(rightStart - 6 * s, cy, 2.0 * s, 0, Math.PI * 2);
      dc.fill();

      // 柔雾阴影 + 温润月白淡银字色（彻底告别生硬黑影）
      dc.shadowColor = `rgba(16, 28, 42, ${(alpha * 0.45).toFixed(3)})`;
      dc.shadowBlur = 14 * s;
      dc.shadowOffsetX = 0;
      dc.shadowOffsetY = 2 * s;
      dc.fillStyle = `rgba(246, 247, 245, ${(alpha * 0.93).toFixed(3)})`;

      let cursorX = cx - totalW * 0.5;
      for (let i = 0; i < chars.length; i++) {
        dc.fillText(chars[i], cursorX + widths[i] * 0.5, cy);
        cursorX += widths[i] + tracking;
      }
      dc.restore();
    }
  }

  p.push();
  p.resetMatrix();
  p.imageMode(p.CENTER);
  p.noLights();
  const gl = p.drawingContext;
  if (gl && typeof gl.disable === 'function' && gl.DEPTH_TEST) gl.disable(gl.DEPTH_TEST);
  p.image(g, 0, 0, config.width, config.height);
  if (gl && typeof gl.enable === 'function' && gl.DEPTH_TEST) gl.enable(gl.DEPTH_TEST);
  p.pop();
}
