// Chapter 05 — 心跳追问与墨滴入梦（47.93–59.12s）
export function draw(ctx) {
  const { width, height, t, utils, shared } = ctx;
  ctx.p.background(shared.PALETTE.modernAbyss);
  const dc = shared.beginArtLayer(ctx);

  if (t < 49.44) {
    shared.drawAssetShot(dc, ctx, 'ancientHeartbeatVeil', {
      zoomFrom: 1, zoomTo: 1, vignette: 0.12,
    });
  }

  if (t >= 49.18 && t < 54.15) {
    const m1 = utils.smoothstep(49.18, 49.44, t);
    shared.drawClipOrAsset(dc, ctx, 'ch05_s2_a17_to_a18b', 'modernPenHover', {
      zoomFrom: 1, zoomTo: 1, alpha: m1,
    });
  }

  if (t >= 53.60) {
    const m2 = utils.smoothstep(53.60, 54.15, t);
    shared.drawClipOrAsset(dc, ctx, 'ch05_s3_a19', 'dreamRedVeil', {
      zoomFrom: 1, zoomTo: 1, alpha: m2,
    });
    if (t > 53.60 && t < 54.15) {
      shared.drawMistVeilTransition2D(dc, ctx, m2, { color: '#1b3a4b', maxAlpha: 0.36 });
    }
  }

  if (t > 57.30) {
    shared.drawInkPortalOverlay2D(dc, ctx, utils.invLerp(57.30, 59.12, t), {
      cx: width * 0.5, cy: height * 0.5, color: 'celadonPaper',
    });
  }

  shared.flushArtLayer(ctx);
}
