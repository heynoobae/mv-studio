// Chapter 03 — 主歌一 · 重鼓回声与哭湿 (23.74s - 35.58s, S03)
// 24.37s 重底鼓突入，反拍 26.62 / 29.62 / 32.62s 精准切镜（回忆与现实冷暖对切）
export function draw(ctx) {
  const { width, height, t, utils, shared } = ctx;
  const {
    drawModernSapphireBase,
    drawCeladonPaperBase,
    beginArtLayer,
    drawAssetShot,
    drawPendingAssetCard,
    drawRainOverlay2D,
    drawEtherealParticles2D,
    beatPulse,
    flushArtLayer,
  } = shared;

  const isMemory = (t >= 24.37 && t < 26.62) || (t >= 29.62 && t < 32.62);
  if (isMemory) {
    drawCeladonPaperBase(ctx, { celadonAmt: 0.75 });
  } else {
    drawModernSapphireBase(ctx, { glowX: width * 0.36, glowY: height * 0.35 });
  }

  const dc = beginArtLayer(ctx);
  const pulse = beatPulse(t, 1.5, 0.37, 6.0);

  if (t < 26.62) {
    const n = utils.invLerp(23.74, 26.62, t);
    const ok = drawAssetShot(dc, ctx, 'memoryUmbrella', {
      tNorm: n, zoomFrom: 1.0, zoomTo: 1.06 + pulse * 0.008, vignette: 0.14,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'celadon', assetId: 'a09', shotLabel: '旧日雨中同撑一伞回忆' });
    drawRainOverlay2D(dc, ctx, { intensity: 0.65, glassDrops: 6, seed: 301 });
  } else if (t < 29.62) {
    // 26.62s 反拍切入「梦里我哭湿眼睛」
    const n = utils.invLerp(26.62, 29.62, t);
    const ok = drawAssetShot(dc, ctx, 'modernTearyEyes', {
      tNorm: n, zoomFrom: 1.0, zoomTo: 1.07, vignette: 0.28,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'modern', assetId: 'a10', shotLabel: '梦里哭湿眼睛特写' });
    drawEtherealParticles2D(dc, ctx, { petalCount: 0, butterflies: 0, goldDust: 14, mode: 'modern', seed: 302 });
  } else if (t < 32.62) {
    // 29.62s 反拍切入「那些逝去的光阴 有多温馨」
    const n = utils.invLerp(29.62, 32.62, t);
    const ok = drawAssetShot(dc, ctx, 'memoryWarmLaugh', {
      tNorm: n, zoomFrom: 1.02, zoomTo: 1.07, panXFrom: -0.01, panXTo: 0.01, vignette: 0.10,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'celadon', assetId: 'a11', shotLabel: '旧日窗边温馨轻笑回忆' });
    drawEtherealParticles2D(dc, ctx, { petalCount: 6, butterflies: 0, goldDust: 20, mode: 'celadon', seed: 303 });
  } else {
    // 32.62s 拉回现实冷雨「直到现在还是刻骨铭心」
    const n = utils.invLerp(32.62, 35.58, t);
    const ok = drawAssetShot(dc, ctx, 'modernHeroWriting', {
      tNorm: n, zoomFrom: 1.07, zoomTo: 1.01, panXFrom: 0.015, panXTo: -0.01, vignette: 0.30,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'modern', assetId: 'a03', shotLabel: '冷雨现实回切 · 刻骨铭心' });
    drawRainOverlay2D(dc, ctx, { intensity: 0.88, glassDrops: 14, seed: 304 });
  }

  flushArtLayer(ctx);
}
