// Chapter 04 — 「后来」· 声区抬高与独处叩问 (35.58s - 47.93s, S04)
// 35.58s 男声抬高转旋律；38.92s 空室独处 → 41.92s 指触雨窗 → 44.76s 俯拍诗笺请柬对峙
export function draw(ctx) {
  const { width, height, t, utils, shared } = ctx;
  const {
    drawModernSapphireBase,
    beginArtLayer,
    drawAssetShot,
    drawPendingAssetCard,
    drawRainOverlay2D,
    drawEtherealParticles2D,
    flushArtLayer,
  } = shared;

  drawModernSapphireBase(ctx, { glowX: width * 0.30, glowY: height * 0.36 });
  const dc = beginArtLayer(ctx);

  if (t < 38.92) {
    const n = utils.invLerp(35.58, 38.92, t);
    const ok = drawAssetShot(dc, ctx, 'modernLookUp', {
      tNorm: n, zoomFrom: 1.0, zoomTo: 1.05, panYFrom: 0.008, panYTo: -0.008, vignette: 0.14,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'modern', assetId: 'a13', shotLabel: '后来 · 立窗望雨' });
    dc.save();
    dc.beginPath();
    dc.rect(width * 0.10, 0, width * 0.37, height);
    dc.clip();
    dc.globalAlpha = 0.45;
    drawRainOverlay2D(dc, ctx, { intensity: 0.55, glassDrops: 8, seed: 401 });
    dc.restore();
  } else if (t < 40.12) {
    const n = utils.invLerp(38.92, 40.12, t);
    const ok = drawAssetShot(dc, ctx, 'modernEmptyRoom', {
      tNorm: n, zoomFrom: 1.0, zoomTo: 1.05, panXFrom: -0.02, panXTo: 0.02, vignette: 0.16,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'modern', assetId: 'a14', shotLabel: '空荡雨夜纱帘一角' });
    drawRainOverlay2D(dc, ctx, { intensity: 0.55, glassDrops: 8, seed: 402 });
  } else if (t < 41.92) {
    const n = utils.invLerp(40.12, 41.92, t);
    const ok = drawAssetShot(dc, ctx, 'modernLookDownSad', {
      tNorm: n, zoomFrom: 1.0, zoomTo: 1.05, panXFrom: 0.008, panXTo: -0.008, vignette: 0.14,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'modern', assetId: 'a13b', shotLabel: '会偷偷哭泣 · 掩眉独泣' });
    dc.save();
    dc.beginPath();
    dc.rect(0, 0, width * 0.34, height);
    dc.clip();
    drawRainOverlay2D(dc, ctx, { intensity: 0.55, glassDrops: 8, seed: 405 });
    dc.restore();
  } else if (t < 44.76) {
    const n = utils.invLerp(41.92, 44.76, t);
    const ok = drawAssetShot(dc, ctx, 'modernHandWindow', {
      tNorm: n, zoomFrom: 1.0, zoomTo: 1.05, vignette: 0.14,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'modern', assetId: 'a15', shotLabel: '指尖轻触冰冷雨窗' });
    dc.save();
    dc.beginPath();
    dc.rect(0, 0, width * 0.44, height);
    dc.clip();
    dc.globalAlpha = 0.55;
    drawRainOverlay2D(dc, ctx, { intensity: 0.65, glassDrops: 10, seed: 403 });
    dc.restore();
  } else {
    // 44.76 - 47.93s: 「算是惩罚 / 算是奖励」垂直俯拍诗笺与红请柬几何对峙
    const n = utils.invLerp(44.76, 47.93, t);
    const ok = drawAssetShot(dc, ctx, 'modernDeskOverhead', {
      tNorm: n, zoomFrom: 1.0, zoomTo: 1.08, vignette: 0.26,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'modern', assetId: 'a16', shotLabel: '垂直俯拍诗笺与红请柬对峙' });
    drawEtherealParticles2D(dc, ctx, { petalCount: 0, butterflies: 0, goldDust: 20, mode: 'modern', seed: 404 });
  }

  flushArtLayer(ctx);
}
