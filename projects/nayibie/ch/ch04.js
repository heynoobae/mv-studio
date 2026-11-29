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
      tNorm: n, zoomFrom: 1.0, zoomTo: 1.06, panYFrom: 0.01, panYTo: -0.01, vignette: 0.24,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'modern', assetId: 'a13', shotLabel: '后来 · 抬头望窗' });
    drawRainOverlay2D(dc, ctx, { intensity: 0.78, glassDrops: 12, seed: 401 });
  } else if (t < 41.92) {
    const n = utils.invLerp(38.92, 41.92, t);
    const ok = drawAssetShot(dc, ctx, 'modernEmptyRoom', {
      tNorm: n, zoomFrom: 1.0, zoomTo: 1.05, panXFrom: -0.02, panXTo: 0.02, vignette: 0.26,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'modern', assetId: 'a14', shotLabel: '空荡冷蓝客厅与孤灯' });
    drawRainOverlay2D(dc, ctx, { intensity: 0.60, glassDrops: 10, seed: 402 });
  } else if (t < 44.76) {
    const n = utils.invLerp(41.92, 44.76, t);
    const ok = drawAssetShot(dc, ctx, 'modernHandWindow', {
      tNorm: n, zoomFrom: 1.02, zoomTo: 1.08, vignette: 0.22,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'modern', assetId: 'a15', shotLabel: '指尖轻触冰冷雨窗' });
    drawRainOverlay2D(dc, ctx, { intensity: 0.95, glassDrops: 18, seed: 403 });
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
