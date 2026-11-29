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
  } else if (t < 90.85) {
    // 89.14 - 90.85s: 「恍若隔世的梦」正反打 A · 男主月下凝望（居左看右 →）
    const n = utils.invLerp(89.14, 90.85, t);
    const ok = drawAssetShot(dc, ctx, 'starnightGazeHero', {
      tNorm: n, zoomFrom: 1.0, zoomTo: 1.06, panXFrom: -0.006, panXTo: 0.008, vignette: 0.16,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'star', assetId: 'a26', shotLabel: '绀青月夜男主凝望（→）' });
    drawEtherealParticles2D(dc, ctx, { petalCount: 16, butterflies: 2, goldDust: 26, mode: 'star', seed: 813 });
  } else if (t < 92.55) {
    // 90.85 - 92.55s: 正反打 B · 女主回首凝眸（居右看左 ←，180° 隔空对视！）
    const n = utils.invLerp(90.85, 92.55, t);
    const ok = drawAssetShot(dc, ctx, 'starnightGazeHeroine', {
      tNorm: n, zoomFrom: 1.0, zoomTo: 1.06, panXFrom: 0.006, panXTo: -0.008, vignette: 0.16,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'star', assetId: 'a26b', shotLabel: '绀青月夜女主回眸（←）' });
    drawEtherealParticles2D(dc, ctx, { petalCount: 16, butterflies: 2, goldDust: 26, mode: 'star', seed: 804 });
  } else {
    // 92.55 - 95.15s: 「回首凝眸相顾」月雾双人同框近景（上方 40% 干净深夜空留白）
    const n = utils.invLerp(92.55, 95.15, t);
    const ok = drawAssetShot(dc, ctx, 'starnightGazeBoth', {
      tNorm: n, zoomFrom: 1.0, zoomTo: 1.07, panYFrom: 0.008, panYTo: -0.006, vignette: 0.16,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'star', assetId: 'a26c', shotLabel: '月夜薄雾双人同框凝眸' });
    drawEtherealParticles2D(dc, ctx, { petalCount: 20, butterflies: 3, goldDust: 30, mode: 'star', seed: 817 });
  }

  flushArtLayer(ctx);
}
