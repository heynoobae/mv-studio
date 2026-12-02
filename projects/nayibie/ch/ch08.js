// Chapter 08 — 副歌三叠 · 绀青夜回首凝眸 (83.14s - 95.15s, S08)
export function draw(ctx) {
  const { t, utils, shared } = ctx;
  const {
    beginArtLayer, drawClipOrAsset, drawAssetShot, drawMistVeilTransition2D, flushArtLayer,
  } = shared;

  ctx.p.background(shared.PALETTE.starAbyss);
  const dc = beginArtLayer(ctx);
  const fixedShot = { zoomFrom: 1, zoomTo: 1 };

  if (t < 86.62) {
    drawClipOrAsset(dc, ctx, 'ch08_s1_a24', 'starnightCouple', fixedShot);
  }

  if (t >= 86.20 && t < 89.20) {
    const m1 = utils.smoothstep(86.20, 86.62, t);
    drawClipOrAsset(dc, ctx, 'ch08_s2_a25', 'starnightButterflies', { ...fixedShot, alpha: m1 });
    if (t > 86.20 && t < 86.62) {
      drawMistVeilTransition2D(dc, ctx, m1, { color: '#3c7a89', maxAlpha: 0.28 });
    }
  }

  // 反打溶入的 0.18 秒内，男主正打继续作不透明底图。
  if (t >= 88.90 && t < 90.82) {
    const m2 = utils.smoothstep(88.90, 89.20, t);
    drawAssetShot(dc, ctx, 'starnightGazeHero', { ...fixedShot, alpha: m2 });
  }

  if (t >= 90.64 && t < 92.42) {
    const m3 = utils.smoothstep(90.64, 90.82, t);
    drawAssetShot(dc, ctx, 'starnightGazeHeroine', { ...fixedShot, alpha: m3 });
  }

  if (t >= 92.14) {
    const m4 = utils.smoothstep(92.14, 92.42, t);
    drawClipOrAsset(dc, ctx, 'ch08_s5_a26c', 'starnightGazeBoth', { ...fixedShot, alpha: m4 });
    if (t > 92.14 && t < 92.42) {
      drawMistVeilTransition2D(dc, ctx, m4, { color: '#3c7a89', maxAlpha: 0.28 });
    }
  }

  flushArtLayer(ctx);
}
