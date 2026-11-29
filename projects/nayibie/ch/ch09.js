// Chapter 09 — 副歌四叠 · 一叶障目山重水复 (95.15s - 106.73s, S09)
// 95.15s 隔雾渐远 → 101.78s 一叶障目赤叶虚焦特写 → 103.48s 为你山重水复层峦大远景
export function draw(ctx) {
  const { width, height, t, utils, shared } = ctx;
  const {
    drawStarNightBase,
    beginArtLayer,
    drawAssetShot,
    drawPendingAssetCard,
    drawEtherealParticles2D,
    drawInkPortalOverlay2D,
    flushArtLayer,
  } = shared;

  drawStarNightBase(ctx, { moonX: width * 0.56, moonY: height * 0.42, moonRadius: width * 0.25 });
  const dc = beginArtLayer(ctx);

  if (t < 98.67) {
    // 95.15 - 98.67s: 「那一别你眉轻抚」绀青夜伸手触碰飘散绯红轻纱特写（右侧 35% 干净夜空留白）
    const n = utils.invLerp(95.15, 98.67, t);
    const ok = drawAssetShot(dc, ctx, 'starnightHandReach', {
      tNorm: n, zoomFrom: 1.0, zoomTo: 1.06, panXFrom: -0.008, panXTo: 0.008, vignette: 0.14,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'star', assetId: 'a24b', shotLabel: '星夜天青广袖伸手触碰飘散红纱' });
    drawEtherealParticles2D(dc, ctx, { petalCount: 22, butterflies: 2, goldDust: 28, mode: 'star', seed: 904 });
  } else if (t < 101.65) {
    const n = utils.invLerp(98.67, 101.65, t);
    const ok = drawAssetShot(dc, ctx, 'starnightParting', {
      tNorm: n, zoomFrom: 1.0, zoomTo: 1.06, panXFrom: 0.01, panXTo: -0.015, vignette: 0.20,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'star', assetId: 'a27', shotLabel: '红衣渐入天青月雾深处' });
    drawEtherealParticles2D(dc, ctx, { petalCount: 26, butterflies: 3, goldDust: 30, mode: 'star', seed: 901 });
  } else if (t < 103.48) {
    const n = utils.invLerp(101.65, 103.48, t);
    const ok = drawAssetShot(dc, ctx, 'singleLeafMist', {
      tNorm: n, zoomFrom: 1.0, zoomTo: 1.12, vignette: 0.18,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'star', assetId: 'a28', shotLabel: '宛若一叶障目 · 前景赤叶特写' });
    drawEtherealParticles2D(dc, ctx, { petalCount: 22, butterflies: 1, goldDust: 26, mode: 'star', seed: 902 });
  } else {
    const n = utils.invLerp(103.48, 106.73, t);
    const ok = drawAssetShot(dc, ctx, 'mountainsVast', {
      tNorm: n, zoomFrom: 1.07, zoomTo: 1.0, panYFrom: 0.015, panYTo: -0.015, vignette: 0.16,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'star', assetId: 'a29', shotLabel: '为你山重水复 · 壮阔云海重山孤舟' });
    drawEtherealParticles2D(dc, ctx, { petalCount: 30, butterflies: 3, goldDust: 34, mode: 'star', seed: 917 });

    // 105.60 - 106.73s: 向 ch10 清透月白宣纸「千百度」留白空镜柔和溶亮
    if (t > 105.60) {
      drawInkPortalOverlay2D(dc, ctx, utils.invLerp(105.60, 106.73, t), {
        cx: width * 0.5, cy: height * 0.45, color: 'celadonPaper',
      });
    }
  }

  flushArtLayer(ctx);
}
