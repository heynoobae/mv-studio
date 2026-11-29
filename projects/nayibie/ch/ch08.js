// Chapter 08 — 副歌三叠 · 绀青夜回首凝眸 (83.14s - 95.15s, S08, Energy 9 全片情绪峰值！)
// 绀青星夜 + 宋瓷天青月华：月下相望 → 鎏金光蝶入蛊 → 恍若隔世回首凝眸相顾
export function draw(ctx) {
  const { width, height, t, utils, shared } = ctx;
  const {
    drawStarNightBase,
    beginArtLayer,
    drawAssetShot,
    drawPendingAssetCard,
    drawEtherealParticles2D,
    beatPulse,
    flushArtLayer,
  } = shared;

  drawStarNightBase(ctx, { moonX: width * 0.50, moonY: height * 0.44, moonRadius: width * 0.26 });
  const dc = beginArtLayer(ctx);
  const pulse = beatPulse(t, 0.75, 0.37, 5.0);

  if (t < 86.55) {
    const n = utils.invLerp(83.14, 86.55, t);
    const ok = drawAssetShot(dc, ctx, 'starnightCouple', {
      tNorm: n, zoomFrom: 1.0, zoomTo: 1.06 + pulse * 0.006, vignette: 0.18,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'star', assetId: 'a24', shotLabel: '绀青星夜天青月华下执手相望' });
    drawEtherealParticles2D(dc, ctx, { petalCount: 24, butterflies: 3, goldDust: 32, mode: 'star', seed: 801 });
  } else if (t < 89.14) {
    const n = utils.invLerp(86.55, 89.14, t);
    const ok = drawAssetShot(dc, ctx, 'starnightButterflies', {
      tNorm: n, zoomFrom: 1.02, zoomTo: 1.09, vignette: 0.14,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'star', assetId: 'a25', shotLabel: '绯红广袖与漫天鎏金光蝶入蛊' });
    drawEtherealParticles2D(dc, ctx, { petalCount: 30, butterflies: 6, goldDust: 38, mode: 'star', seed: 802 });
  } else {
    // 89.14 - 95.15s: 「恍若隔世的梦 回首凝眸相顾」
    const n = utils.invLerp(89.14, 95.15, t);
    const ok = drawAssetShot(dc, ctx, 'starnightGazeBack', {
      tNorm: n, zoomFrom: 1.0, zoomTo: 1.07, panXFrom: -0.012, panXTo: 0.012, vignette: 0.20,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'star', assetId: 'a26', shotLabel: '月夜薄雾江畔回首凝眸相顾' });
    drawEtherealParticles2D(dc, ctx, { petalCount: 28, butterflies: 4, goldDust: 34, mode: 'star', seed: 803 });
  }

  flushArtLayer(ctx);
}
