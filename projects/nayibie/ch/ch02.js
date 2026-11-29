// Chapter 02 — 主歌一 · 低声写诗与请柬 (11.94s - 23.74s, S02)
// 11.94s 男声贴耳写诗 → 执笔特写 → 侧颜微怔 → 20.83s 象牙白压纹请柬
export function draw(ctx) {
  const { width, height, t, utils, shared } = ctx;
  const {
    drawModernSapphireBase,
    beginArtLayer,
    drawAssetShot,
    drawPendingAssetCard,
    drawRainOverlay2D,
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
  } else if (t < 20.83) {
    const n = utils.invLerp(18.37, 20.83, t);
    const ok = drawAssetShot(dc, ctx, 'modernHeroProfile', {
      tNorm: n, zoomFrom: 1.0, zoomTo: 1.05, panXFrom: -0.008, panXTo: 0.008, vignette: 0.12,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'modern', assetId: 'a06', shotLabel: '黄昏落笔微怔藏颜近景' });
    dc.save();
    dc.beginPath();
    dc.rect(0, 0, width * 0.24, height);
    dc.clip();
    drawRainOverlay2D(dc, ctx, { intensity: 0.42, glassDrops: 6, seed: 203 });
    dc.restore();
  } else {
    // 母本保持不透明，指尖淡入时桌纹与窗光始终原位可见。
    const fixedShot = { zoomFrom: 1, zoomTo: 1 };
    const closed = drawAssetShot(dc, ctx, 'modernInviteClosed', fixedShot);
    const touchMix = utils.smoothstep(21.37, 21.75, t);
    const touched = touchMix > 0 && drawAssetShot(dc, ctx, 'modernInviteTouch', { ...fixedShot, alpha: touchMix });
    const n = utils.invLerp(20.83, 23.74, t);
    const openMix = ctx.assets?.modernInviteOpen ? utils.smoothstep(0.32, 0.78, n) : 0;
    const opened = openMix > 0 && drawAssetShot(dc, ctx, 'modernInviteOpen', { ...fixedShot, alpha: openMix });
    if (!closed && !touched && !opened) drawPendingAssetCard(dc, ctx, { theme: 'modern', assetId: 'a07/a08', shotLabel: '压纹婚礼请柬' });
  }

  flushArtLayer(ctx);
}
