// Chapter 01 — 前奏 · 琴音纸笺 (0.00s - 11.94s, S01)
// 0.37s 第一声清亮琴音起；纯水彩诗意片头 → 雨窗特写 → 书桌空景等待写字的人
export function draw(ctx) {
  const { width, height, t, utils, shared } = ctx;
  const {
    drawModernSapphireBase,
    beginArtLayer,
    drawPurePoetryInterlude2D,
    drawAssetShot,
    drawPendingAssetCard,
    drawRainOverlay2D,
    drawEtherealParticles2D,
    drawCinnabarSeal2D,
    flushArtLayer,
    unit,
  } = shared;

  drawModernSapphireBase(ctx, { glowX: width * 0.34, glowY: height * 0.38 });
  const dc = beginArtLayer(ctx);
  const s = unit(ctx);

  if (t < 4.37) {
    // 0.00 - 4.37s: 纯水彩琉璃片头空镜（0.37s 琴音起淡入竖排片名与朱砂印）
    const titleIn = utils.smoothstep(0.37, 1.45, t);
    const titleOut = 1 - utils.smoothstep(3.60, 4.37, t);
    const a = Math.min(titleIn, titleOut);

    drawPurePoetryInterlude2D(dc, ctx, { theme: 'modern', goldArcs: true, waves: true });
    drawRainOverlay2D(dc, ctx, { intensity: 0.45, glassDrops: 8, seed: 101 });

    if (a > 0.01) {
      dc.save();
      dc.textAlign = 'center';
      dc.textBaseline = 'middle';
      dc.font = `${Math.round(height * 0.088)}px "Xingkai SC", "STXingkai", "Kaiti SC", serif`;
      dc.fillStyle = `rgba(10, 18, 30, ${(a * 0.55).toFixed(3)})`;
      dc.fillText('那一别你眉轻抚', width * 0.50 + 3 * s, height * 0.44 + 4 * s);
      dc.fillStyle = `rgba(244, 248, 250, ${(a * 0.96).toFixed(3)})`;
      dc.fillText('那一别你眉轻抚', width * 0.50, height * 0.44);

      dc.font = `${Math.round(height * 0.026)}px "Songti SC", "STSong", serif`;
      dc.fillStyle = `rgba(232, 192, 103, ${(a * 0.88).toFixed(3)})`;
      dc.fillText('C.D  ·  Cathy月月', width * 0.50, height * 0.55);

      drawCinnabarSeal2D(dc, {
        x: width * 0.50 + 380 * s,
        y: height * 0.44 + 4 * s,
        size: 50 * s,
        text: '轻抚',
        alpha: a * 230,
      });
      dc.restore();
    }
  } else if (t < 8.37) {
    // 4.37 - 8.37s: 现代雨窗特写（a01）
    const shotNorm = utils.invLerp(4.37, 8.37, t);
    const ok = drawAssetShot(dc, ctx, 'modernWindowRain', {
      tNorm: shotNorm,
      zoomFrom: 1.0,
      zoomTo: 1.06,
      panXFrom: -0.01,
      panXTo: 0.01,
      vignette: 0.22,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'modern', assetId: 'a01', shotLabel: '现代琉璃雨窗特写' });
    drawRainOverlay2D(dc, ctx, { intensity: 0.9, glassDrops: 16, seed: 102 });
  } else {
    // 8.37 - 11.94s: 书桌白纸与绯红请柬空景（a02）
    const shotNorm = utils.invLerp(8.37, 11.94, t);
    const ok = drawAssetShot(dc, ctx, 'modernDeskEmpty', {
      tNorm: shotNorm,
      zoomFrom: 1.02,
      zoomTo: 1.08,
      panXFrom: 0.015,
      panXTo: -0.015,
      vignette: 0.24,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'modern', assetId: 'a02', shotLabel: '书桌宣笺与绯红请柬空景' });
    drawEtherealParticles2D(dc, ctx, { petalCount: 0, butterflies: 0, goldDust: 14, mode: 'modern', seed: 103 });
  }

  // 0.00 - 0.55s 黑场柔和淡入（卡 0.37s 第一声琴音）
  if (t < 0.65) {
    const blackA = 1 - utils.smoothstep(0.0, 0.65, t);
    dc.fillStyle = `rgba(10, 18, 28, ${blackA.toFixed(3)})`;
    dc.fillRect(0, 0, width, height);
  }

  flushArtLayer(ctx);
}
