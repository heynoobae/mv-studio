// Chapter 07 — 副歌二叠 · 一笑与奋笔疾书 (71.13s - 83.14s, S07)
// 71.13s 红衣女主嫣然回眸大特写 → 77.66s 双时空斜切分屏「为你奋笔疾书 / 写我情深入骨」→ 82.12s 朱砂红绸掠屏入星夜
export function draw(ctx) {
  const { width, height, t, utils, shared } = ctx;
  const {
    drawCeladonPaperBase,
    beginArtLayer,
    drawAssetShot,
    drawAssetCrossfade,
    drawSplitScreenAssets,
    drawPendingAssetCard,
    drawEtherealParticles2D,
    drawCrimsonRibbonWipe2D,
    flushArtLayer,
  } = shared;

  drawCeladonPaperBase(ctx, { celadonAmt: 0.90, goldGlowX: width * 0.28, goldGlowY: height * 0.28 });
  const dc = beginArtLayer(ctx);

  if (t < 77.66) {
    // 71.13 - 77.66s: 红衣女主 2 帧微表情连动（初垂眸 a22 → 74.94s「一笑却胜无数」嫣然绽放 a22b）
    const n = utils.invLerp(71.13, 77.66, t);
    const smileMix = utils.smoothstep(74.40, 75.55, t);
    const ok = drawAssetCrossfade(dc, ctx, 'heroineSmile', 'heroineSmileRadiant', smileMix, {
      tNorm: n, zoomFrom: 1.0, zoomTo: 1.06, panXFrom: 0, panXTo: 0.012,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'celadon', assetId: 'a22/a22b', shotLabel: '红衣女主回眸嫣然一笑大特写' });
    drawEtherealParticles2D(dc, ctx, { petalCount: 16, butterflies: 1, goldDust: 24, mode: 'celadon', seed: 719 });
  } else {
    // 77.66 - 83.14s: 双时空斜切分屏共振（左现代执笔 ↔ 右古境奋笔疾书）
    const n = utils.invLerp(77.66, 83.14, t);
    const splitX = utils.lerp(0.54, 0.44, utils.easeInOutCubic(n));
    const ok = drawSplitScreenAssets(dc, ctx, 'modernPenCloseup', 'ancientScrollWrite', {
      splitX,
      slant: 0.07,
      leftOpts: { tNorm: n, zoomFrom: 1.02, zoomTo: 1.08, vignette: 0.16 },
      leftParticles: { petalCount: 22, butterflies: 2, goldDust: 28, mode: 'celadon', seed: 702 },
      // 两帧共用固定取景，在左移后的笔锋与斜切线之间留出间距。
      rightOpts: { zoomFrom: 1, zoomTo: 1, panXFrom: 0.03, panXTo: 0.03 },
      rightNextKey: 'ancientScrollPetals',
      rightMix: utils.smoothstep(79.00, 79.25, t),
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'celadon', assetId: 'a04 + a23', shotLabel: '双时空斜切分屏 · 为你奋笔疾书写我情深入骨' });

    // 82.12 - 83.14s: 呼应突出反拍，朱砂红绸高速掠过画面无缝切入 ch08 绀青星夜！
    if (t > 82.12) {
      drawCrimsonRibbonWipe2D(dc, ctx, utils.invLerp(82.12, 83.14, t), { dir: 1 });
    }
  }

  flushArtLayer(ctx);
}
