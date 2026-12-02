// Chapter 07 — 副歌二叠 · 一笑与奋笔疾书 (71.13s - 83.14s, S07)
export function draw(ctx) {
  const { width, height, t, utils, shared } = ctx;
  const {
    beginArtLayer, drawClipOrAsset, drawSplitScreenAssets, drawCrimsonRibbonWipe2D, flushArtLayer,
  } = shared;

  ctx.p.background(shared.PALETTE.celadonPaper);
  const dc = beginArtLayer(ctx);

  if (t < 77.72) {
    drawClipOrAsset(dc, ctx, 'ch07_s1_a22_to_a22b', 'heroineSmile', { zoomFrom: 1, zoomTo: 1 });
    if (t < 71.48) {
      dc.save();
      dc.fillStyle = 'rgba(244, 246, 242, ' + (1 - utils.smoothstep(71.13, 71.48, t)) + ')';
      dc.fillRect(0, 0, width, height);
      dc.restore();
    }
  }

  if (t > 77.35) {
    const mSplit = utils.smoothstep(77.35, 77.72, t);
    const n = utils.invLerp(77.35, 83.14, t);
    const splitX = utils.lerp(0.54, 0.44, utils.easeInOutCubic(n));
    // 溶入期先合成左右画面和金线，统一叠到女主镜上。
    const splitLayer = mSplit < 1 ? new OffscreenCanvas(width, height) : null;
    const splitDc = splitLayer ? splitLayer.getContext('2d') : dc;
    dc.save();
    dc.globalAlpha = mSplit;
    drawSplitScreenAssets(splitDc, ctx, 'modernPenCloseup', 'ancientScrollWrite', {
      splitX,
      slant: 0.07,
      leftOpts: { tNorm: n, zoomFrom: 1, zoomTo: 1.02, vignette: 0.16 },
      rightOpts: { zoomFrom: 1, zoomTo: 1, panXFrom: 0.03, panXTo: 0.03 },
      rightNextKey: 'ancientScrollPetals',
      rightMix: utils.smoothstep(79.00, 79.25, t),
    });
    if (splitLayer) dc.drawImage(splitLayer, 0, 0);
    dc.restore();
  }

  if (t > 82.12) {
    drawCrimsonRibbonWipe2D(dc, ctx, utils.invLerp(82.12, 83.14, t), { dir: 1 });
  }

  flushArtLayer(ctx);
}
