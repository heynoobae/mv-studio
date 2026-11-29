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

  const isMemory = (t >= 24.37 && t < 25.58) || (t >= 29.62 && t < 32.62);
  if (isMemory) {
    drawCeladonPaperBase(ctx, { celadonAmt: 0.75 });
  } else {
    drawModernSapphireBase(ctx, { glowX: width * 0.36, glowY: height * 0.35 });
  }

  const dc = beginArtLayer(ctx);
  const pulse = beatPulse(t, 1.5, 0.37, 6.0);

  if (t < 25.58) {
    const n = utils.invLerp(23.74, 25.58, t);
    const shotOpts = { tNorm: n, zoomFrom: 1.0, zoomTo: 1.05 + pulse * 0.008, vignette: 0.10 };
    const ok = drawAssetShot(dc, ctx, 'memoryUmbrella', shotOpts);
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'celadon', assetId: 'a09', shotLabel: '旧日雨中同撑一伞回忆' });
    const turnMix = utils.smoothstep(24.38, 25.02, t);
    if (turnMix > 0) drawAssetShot(dc, ctx, 'memoryUmbrellaTurn', { ...shotOpts, alpha: turnMix });
    drawRainOverlay2D(dc, ctx, { intensity: 0.45, glassDrops: 4, seed: 301 });
  } else if (t < 29.62) {
    // 25.58s 精准卡「梦里我哭湿眼睛」切入俯拍诗页手部特写（a10 → a10b → a10c 3 帧哭湿序列）
    const n = utils.invLerp(25.58, 29.62, t);
    const shotOpts = { tNorm: n, zoomFrom: 1.0, zoomTo: 1.05, vignette: 0.14 };
    const ok = drawAssetShot(dc, ctx, 'modernTearyEyes', shotOpts);
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'modern', assetId: 'a10', shotLabel: '梦里哭湿眼睛 · 手按诗页' });
    const dropMix = utils.smoothstep(27.05, 27.65, t);
    if (dropMix > 0) drawAssetShot(dc, ctx, 'modernTearyDrop', { ...shotOpts, alpha: dropMix });
    drawEtherealParticles2D(dc, ctx, { petalCount: 0, butterflies: 0, goldDust: 10, mode: 'modern', seed: 302 });
  } else if (t < 32.62) {
    // 29.62s 反拍切入「那些逝去的光阴 有多温馨」
    const n = utils.invLerp(29.62, 32.62, t);
    const ok = drawAssetShot(dc, ctx, 'memoryWarmLaugh', {
      tNorm: n, zoomFrom: 1.02, zoomTo: 1.07, panXFrom: -0.01, panXTo: 0.01, vignette: 0.10,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'celadon', assetId: 'a11', shotLabel: '旧日窗边温馨轻笑回忆' });
    drawEtherealParticles2D(dc, ctx, { petalCount: 6, butterflies: 0, goldDust: 20, mode: 'celadon', seed: 303 });
  } else {
    // 32.62s 回忆一恍神拉回现实：同机位从 ch02 黄昏雨暮（B）无缝切入深夜蓝金雨夜（A）！
    const n = utils.invLerp(32.62, 35.58, t);
    const ok = drawAssetShot(dc, ctx, 'modernHeroWritingNight', {
      tNorm: n, zoomFrom: 1.06, zoomTo: 1.01, panXFrom: 0.012, panXTo: -0.008, vignette: 0.16,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'modern', assetId: 'a03_night', shotLabel: '深夜蓝金雨夜回切 · 刻骨铭心' });
    dc.save();
    dc.beginPath();
    dc.rect(0, 0, width * 0.34, height);
    dc.clip();
    drawRainOverlay2D(dc, ctx, { intensity: 0.68, glassDrops: 10, seed: 304 });
    dc.restore();
  }

  flushArtLayer(ctx);
}
