// Chapter 02 — 主歌一 · 低声写诗与请柬 (11.94s - 23.74s, S02)
// 11.94s 男声贴耳写诗 → 执笔特写 → 侧颜微怔 → 20.83s 绯红请柬合→启双帧叠化
export function draw(ctx) {
  const { width, height, t, utils, shared } = ctx;
  const {
    drawModernSapphireBase,
    beginArtLayer,
    drawAssetShot,
    drawAssetCrossfade,
    drawPendingAssetCard,
    drawRainOverlay2D,
    drawEtherealParticles2D,
    flushArtLayer,
  } = shared;

  drawModernSapphireBase(ctx, { glowX: width * 0.28, glowY: height * 0.40 });
  const dc = beginArtLayer(ctx);

  if (t < 15.37) {
    const n = utils.invLerp(11.94, 15.37, t);
    const ok = drawAssetShot(dc, ctx, 'modernHeroWriting', {
      tNorm: n, zoomFrom: 1.0, zoomTo: 1.05, panXFrom: 0, panXTo: -0.01, vignette: 0.12,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'modern', assetId: 'a03', shotLabel: '雨夜窗边伏案写诗' });
    dc.save();
    dc.beginPath();
    dc.rect(0, 0, width * 0.34, height);
    dc.clip();
    drawRainOverlay2D(dc, ctx, { intensity: 0.52, glassDrops: 8, seed: 201 });
    dc.restore();
  } else if (t < 18.37) {
    const n = utils.invLerp(15.37, 18.37, t);
    const ok = drawAssetShot(dc, ctx, 'modernPenCloseup', {
      tNorm: n, zoomFrom: 1.02, zoomTo: 1.08, panYFrom: 0.01, panYTo: -0.01, vignette: 0.22,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'modern', assetId: 'a04', shotLabel: '执笔落墨微距特写' });
    drawEtherealParticles2D(dc, ctx, { petalCount: 0, butterflies: 0, goldDust: 16, mode: 'modern', seed: 202 });
  } else if (t < 20.83) {
    const n = utils.invLerp(18.37, 20.83, t);
    const ok = drawAssetShot(dc, ctx, 'modernHeroProfile', {
      tNorm: n, zoomFrom: 1.0, zoomTo: 1.06, panXFrom: -0.01, panXTo: 0.01, vignette: 0.24,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'modern', assetId: 'a06', shotLabel: '垂眸微怔侧颜' });
    drawRainOverlay2D(dc, ctx, { intensity: 0.55, glassDrops: 8, seed: 203 });
  } else {
    // 20.83 - 23.74s: 「不想去参加你的婚礼 / 去做个嘉宾」绯红请柬合拢→微启双帧叠化
    const n = utils.invLerp(20.83, 23.74, t);
    const openMix = utils.smoothstep(0.32, 0.78, n);
    const ok = drawAssetCrossfade(dc, ctx, 'modernInviteClosed', 'modernInviteOpen', openMix, {
      tNorm: n, zoomFrom: 1.0, zoomTo: 1.08, vignette: 0.26,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'modern', assetId: 'a07/a08', shotLabel: '绯红烫金婚礼请柬微启' });
    drawEtherealParticles2D(dc, ctx, { petalCount: 0, butterflies: 0, goldDust: 18, mode: 'modern', seed: 204 });
  }

  flushArtLayer(ctx);
}
