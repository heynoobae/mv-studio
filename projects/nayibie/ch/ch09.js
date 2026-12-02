// Chapter 09 — 副歌四叠 · 一叶障目山重水复 (95.15s - 106.73s, S09)
export function draw(ctx) {
  const { width, height, t, utils, shared } = ctx;
  const {
    beginArtLayer, drawClipOrAsset, drawAssetShot, drawEtherealParticles2D,
    drawMistVeilTransition2D, drawPetalSweepTransition2D, drawInkPortalOverlay2D, flushArtLayer,
  } = shared;

  ctx.p.background(shared.PALETTE.starAbyss);
  const dc = beginArtLayer(ctx);

  if (t < 98.75) {
    drawClipOrAsset(dc, ctx, 'ch09_s1_a24b', 'starnightHandReach', {
      zoomFrom: 1, zoomTo: 1, alpha: 1,
    });
    drawEtherealParticles2D(dc, ctx, { petalCount: 0, butterflies: 0, goldDust: 8, mode: 'star', seed: 904 });
  }

  if (t >= 98.30 && t < 101.75) {
    const m1 = utils.smoothstep(98.30, 98.75, t);
    drawClipOrAsset(dc, ctx, 'ch09_s2_a27_to_a27c', 'starnightParting', {
      zoomFrom: 1, zoomTo: 1, alpha: m1,
    });
    if (t > 98.30 && t < 98.75) {
      drawMistVeilTransition2D(dc, ctx, m1, { color: '#7db5c4', maxAlpha: 0.34 });
    }
  }

  if (t >= 101.35 && t < 103.58) {
    const m2 = utils.smoothstep(101.35, 101.75, t);
    const n3 = utils.invLerp(101.35, 103.58, t);
    drawAssetShot(dc, ctx, 'singleLeafMist', {
      tNorm: n3, zoomFrom: 1.015, zoomTo: 1.022, panXFrom: 0.003, panXTo: -0.004,
      panYFrom: -0.004, panYTo: 0.005, alpha: m2, vignette: 0.10,
    });

    // 雾心在画底轻移，椭圆上缘止于画高 68%，渐隐处仍透出纸纹。
    dc.save();
    dc.globalAlpha *= m2;
    dc.save();
    dc.translate(width * (0.44 + Math.sin(n3 * Math.PI * 0.5) * 0.12), height);
    dc.scale(width * 0.86, height * 0.32);
    const mist = dc.createRadialGradient(0, 0, 0, 0, 0, 1);
    mist.addColorStop(0, 'rgba(140, 199, 198, 0.13)');
    mist.addColorStop(0.55, 'rgba(140, 199, 198, 0.06)');
    mist.addColorStop(1, 'rgba(140, 199, 198, 0)');
    dc.fillStyle = mist;
    dc.fillRect(-1, -1, 2, 1);
    dc.restore();
    drawEtherealParticles2D(dc, ctx, { petalCount: 0, butterflies: 0, goldDust: 8, mode: 'star', seed: 902 });
    dc.restore();

    if (t > 101.35 && t < 101.75) drawPetalSweepTransition2D(dc, ctx, m2, { seed: 928 });
  }

  if (t >= 103.15) {
    const m3 = utils.smoothstep(103.15, 103.58, t);
    const n4 = utils.invLerp(103.15, 106.73, t);
    const shotOpts = {
      tNorm: n4, zoomFrom: 1.032, zoomTo: 1.0, panYFrom: 0.008, panYTo: -0.006,
      alpha: m3, vignette: utils.lerp(0.12, 0.02, n4), clampPanToCover: true,
    };
    drawAssetShot(dc, ctx, 'mountainsVast', shotOpts);
    const dawnMix = utils.smoothstep(104.25, 105.85, t);
    if (dawnMix > 0) drawAssetShot(dc, ctx, 'mountainsDawnMist', { ...shotOpts, alpha: m3 * dawnMix });

    dc.save();
    dc.globalAlpha *= m3 * (1 - dawnMix);
    drawEtherealParticles2D(dc, ctx, { petalCount: 5, butterflies: 0, goldDust: 12, mode: 'star', seed: 917 });
    dc.restore();

    if (t > 103.15 && t < 103.58) {
      drawMistVeilTransition2D(dc, ctx, m3, { color: '#cfe4e2', maxAlpha: 0.42 });
    }
    if (t > 105.75) {
      drawInkPortalOverlay2D(dc, ctx, utils.invLerp(105.75, 106.73, t), {
        cx: width * 0.5, cy: height * 0.45, color: 'celadonPaper',
      });
    }
  }

  flushArtLayer(ctx);
}
