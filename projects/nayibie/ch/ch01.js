// Chapter 01 — 前奏 · 琴音纸笺 (0.00s - 11.94s, S01)
// 0.37s 第一声清亮琴音起；纯水彩诗意片头 → 雨窗特写 → 书桌空景等待写字的人
export function draw(ctx) {
  const { width, height, t, utils, shared } = ctx;
  const {
    drawModernTwilightBase,
    beginArtLayer,
    drawPurePoetryInterlude2D,
    drawAssetShot,
    drawPendingAssetCard,
    drawRainOverlay2D,
    drawCinnabarSeal2D,
    flushArtLayer,
    unit,
  } = shared;

  drawModernTwilightBase(ctx, { glowX: width * 0.24, glowY: height * 0.56 });
  const dc = beginArtLayer(ctx);
  const s = unit(ctx);

  if (t < 4.37) {
    // 0.00 - 4.37s: 纯水彩黄昏雨暮片头空镜（0.37s 琴音起淡入片名与朱砂印，无缝衔接 B 段暮紫雨窗）
    const titleIn = utils.smoothstep(0.37, 1.45, t);
    const titleOut = 1 - utils.smoothstep(3.60, 4.37, t);
    const a = Math.min(titleIn, titleOut);

    drawPurePoetryInterlude2D(dc, ctx, { theme: 'twilight', goldArcs: true, waves: true });
    drawRainOverlay2D(dc, ctx, { intensity: 0.36, glassDrops: 6, seed: 101 });

    if (a > 0.01) {
      dc.save();
      dc.textAlign = 'center';
      dc.textBaseline = 'middle';
      dc.font = `${Math.round(height * 0.088)}px "ZhiMangXing", "Xingkai SC", "STXingkai", "Kaiti SC", "STKaiti", "KaiTi", serif`;
      dc.shadowColor = `rgba(248, 244, 242, ${(a * 0.70).toFixed(3)})`;
      dc.shadowBlur = 12 * s;
      dc.shadowOffsetX = 0;
      dc.shadowOffsetY = 0;
      dc.fillStyle = `rgba(47, 58, 86, ${(a * 0.95).toFixed(3)})`;
      dc.fillText('那一别你眉轻抚', width * 0.50, height * 0.44);

      dc.shadowBlur = 6 * s;
      dc.font = `${Math.round(height * 0.026)}px "Songti SC", "STSong", serif`;
      dc.fillStyle = `rgba(125, 71, 86, ${(a * 0.88).toFixed(3)})`;
      dc.fillText('C.D  ·  Cathy月月', width * 0.50, height * 0.55);

      dc.shadowBlur = 0;
      drawCinnabarSeal2D(dc, {
        x: width * 0.50 + 380 * s,
        y: height * 0.44 + 4 * s,
        size: 50 * s,
        text: '轻抚',
        alpha: a * 225,
      });
      dc.restore();
    }
  } else if (t < 8.37) {
    // 4.37 - 8.37s: 现代雨窗特写（a01）
    const shotNorm = utils.invLerp(4.37, 8.37, t);
    const ok = drawAssetShot(dc, ctx, 'modernWindowRain', {
      tNorm: shotNorm,
      zoomFrom: 1.0,
      zoomTo: 1.03,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'modern', assetId: 'a01', shotLabel: '现代琉璃雨窗特写' });
    // 只在白纱与雾色留白之间的玻璃上叠一层淡雨。
    dc.save();
    dc.beginPath();
    dc.rect(width * 0.22, 0, width * 0.18, height);
    dc.clip();
    dc.globalAlpha = 0.32;
    drawRainOverlay2D(dc, ctx, { intensity: 0.5, glassDrops: 8, seed: 102 });
    dc.restore();
  } else {
    // 8.37 - 11.94s: 雨夜空桌，象牙白请柬的丝带是唯一暖色。
    const shotNorm = utils.invLerp(8.37, 11.94, t);
    const ok = drawAssetShot(dc, ctx, 'modernDeskEmpty', {
      tNorm: shotNorm,
      zoomFrom: 1.02,
      zoomTo: 1.08,
      panXFrom: 0.005,
      panXTo: -0.015,
      vignette: 0.10,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'modern', assetId: 'a02', shotLabel: '雨夜无人空书桌' });
  }

  // 0.00 - 0.55s 黑场柔和淡入（卡 0.37s 第一声琴音）
  if (t < 0.65) {
    const blackA = 1 - utils.smoothstep(0.0, 0.65, t);
    dc.fillStyle = `rgba(10, 18, 28, ${blackA.toFixed(3)})`;
    dc.fillRect(0, 0, width, height);
  }

  flushArtLayer(ctx);
}
