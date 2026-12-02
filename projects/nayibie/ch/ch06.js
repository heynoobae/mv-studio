// Chapter 06 — 古渡、眉轻抚与千帆（59.12–71.13s）
export function draw(ctx) {
  const { width, height, t, utils, shared } = ctx;
  ctx.p.background(shared.PALETTE.celadonPaper);
  const dc = shared.beginArtLayer(ctx);

  if (t < 61.10) {
    shared.drawAssetShot(dc, ctx, 'ancientFerryWide', {
      tNorm: utils.invLerp(59.12, 61.10, t), zoomFrom: 1.015, zoomTo: 1.0,
    });
  }

  if (t >= 60.85 && t < 65.25) {
    const m1 = utils.smoothstep(60.85, 61.10, t);
    shared.drawClipOrAsset(dc, ctx, 'ch06_s2_a20c_to_a20d', 'browCaressApproach', {
      zoomFrom: 1, zoomTo: 1, alpha: m1,
    });

    // 留白随眉眼镜头一同淡入，右缘渐隐于画面宽度的 28%。
    dc.save();
    dc.globalAlpha *= m1;
    const gradient = dc.createLinearGradient(0, 0, width * 0.28, 0);
    gradient.addColorStop(0, 'rgba(244, 246, 242, 0.16)');
    gradient.addColorStop(1, 'rgba(244, 246, 242, 0)');
    dc.fillStyle = gradient;
    dc.fillRect(0, 0, width * 0.28, height);
    dc.restore();

    if (t > 60.85 && t < 61.10) {
      shared.drawMistVeilTransition2D(dc, ctx, m1, { color: '#f4f6f2', maxAlpha: 0.30 });
    }
  }

  if (t >= 64.80) {
    const m2 = utils.smoothstep(64.80, 65.25, t);
    const sailMix = utils.smoothstep(68.25, 69.00, t);
    shared.drawAssetCrossfade(dc, ctx, 'ancientFerryWide', 'ancientSailsMist', sailMix, {
      tNorm: utils.invLerp(64.80, 71.13, t), zoomFrom: 1.0, zoomTo: 1.015, alpha: m2,
    });
    if (t > 64.80 && t < 65.25) {
      shared.drawMistVeilTransition2D(dc, ctx, m2, { color: '#cfe4e2', maxAlpha: 0.34 });
    }
  }

  if (t < 59.85) {
    const fadeIn = 1 - utils.smoothstep(59.12, 59.85, t);
    dc.fillStyle = `rgba(244, 246, 242, ${fadeIn.toFixed(3)})`;
    dc.fillRect(0, 0, width, height);
  }

  shared.flushArtLayer(ctx);
}
