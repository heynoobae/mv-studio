// Chapter 08 — 副歌三叠 · 绀青夜回首凝眸 (83.14s - 95.15s, S08, Energy 9 全片情绪峰值！)
// 绀青星夜 + 宋瓷天青月华：月下相望 → 鎏金光蝶入蛊 → 恍若隔世回首凝眸相顾
export function draw(ctx) {
  const { t, utils, shared } = ctx;
  const {
    drawClipOrAsset,
    getLoadedClipFrame,
    beginArtLayer,
    drawAssetShot,
    drawPendingAssetCard,
    drawEtherealParticles2D,
    beatPulse,
    flushArtLayer,
  } = shared;

  // ch08 全程由 100% 不透明满幅星夜原画承载，仅填纯底色（避免隐藏层每帧重复跑 p5.brush bleed 拖慢 30 倍渲染）
  ctx.p.background(shared.PALETTE.starAbyss);
  const dc = beginArtLayer(ctx);

  if (t < 86.55) {
    const n = utils.invLerp(83.14, 86.55, t);
    const clipId = 'ch08_s1_a24';
    const flow = getLoadedClipFrame(clipId);
    const ok = drawClipOrAsset(dc, ctx, clipId, 'starnightCouple', {
      tNorm: n, zoomFrom: 1.0, zoomTo: flow ? 1.0 : 1.06 + beatPulse(t, 0.75, 0.37, 5.0) * 0.006, vignette: 0.18,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'star', assetId: 'a24', shotLabel: '绀青星夜天青月华下执手相望' });
    if (!flow) {
      drawEtherealParticles2D(dc, ctx, { petalCount: 24, butterflies: 3, goldDust: 32, mode: 'star', seed: 801 });
    }
  } else if (t < 89.14) {
    const n = utils.invLerp(86.55, 89.14, t);
    const clipId = 'ch08_s2_a25';
    const flow = getLoadedClipFrame(clipId);
    const ok = drawClipOrAsset(dc, ctx, clipId, 'starnightButterflies', {
      tNorm: n, zoomFrom: 1.0, zoomTo: flow ? 1.0 : 1.035,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'star', assetId: 'a25', shotLabel: '绯红广袖与漫天鎏金光蝶入蛊' });
  } else if (t < 90.64) {
    // 89.14 - 90.64s: 「恍若隔世的梦」正反打 A · 男主月下凝望（居左看右 →）
    const ok = drawAssetShot(dc, ctx, 'starnightGazeHero', {
      zoomFrom: 1.0, zoomTo: 1.0, vignette: 0.16,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'star', assetId: 'a26', shotLabel: '绀青月夜男主凝望（→）' });
  } else if (t < 92.14) {
    // 90.64 - 92.14s: 正反打 B · 女主回首凝眸（居右看左 ←，180° 隔空对视！）
    const ok = drawAssetShot(dc, ctx, 'starnightGazeHeroine', {
      zoomFrom: 1.0, zoomTo: 1.0, vignette: 0.16,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'star', assetId: 'a26b', shotLabel: '绀青月夜女主回眸（←）' });
  } else {
    // 92.14 - 95.15s: 「回首凝眸相顾」月雾双人同框近景（上方 40% 干净深夜空留白）
    const n = utils.invLerp(92.14, 95.15, t);
    const clipId = 'ch08_s5_a26c';
    const flow = getLoadedClipFrame(clipId);
    const ok = drawClipOrAsset(dc, ctx, clipId, 'starnightGazeBoth', {
      tNorm: n, zoomFrom: 1.0, zoomTo: flow ? 1.0 : 1.07,
      panYFrom: flow ? 0 : 0.008, panYTo: flow ? 0 : -0.006, vignette: 0.16,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'star', assetId: 'a26c', shotLabel: '月夜薄雾双人同框凝眸' });
    if (!flow) {
      drawEtherealParticles2D(dc, ctx, { petalCount: 20, butterflies: 3, goldDust: 30, mode: 'star', seed: 817 });
    }
  }

  flushArtLayer(ctx);
}
