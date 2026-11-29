// Chapter 05 — 过渡 · 心跳追问与墨滴入梦 (47.93s - 59.12s, S05)
// 47.93s 笔尖悬墨 → 50.95s 墨滴落纸绽开青墨涟漪 → 54.06s 雾中绯红倩影 → 57.30s「绕」全屏天青宣纸溶入古境！
export function draw(ctx) {
  const { width, height, t, utils, shared } = ctx;
  const {
    drawModernSapphireBase,
    drawStarNightBase,
    beginArtLayer,
    drawAssetShot,
    drawPendingAssetCard,
    drawEtherealParticles2D,
    drawInkPortalOverlay2D,
    beatPulse,
    flushArtLayer,
  } = shared;

  if (t < 54.06) {
    drawModernSapphireBase(ctx, { glowX: width * 0.50, glowY: height * 0.48 });
  } else {
    drawStarNightBase(ctx, { moonX: width * 0.45, moonY: height * 0.48 });
  }

  const dc = beginArtLayer(ctx);
  const pulse = beatPulse(t, 0.75, 0.37, 6.5);

  if (t < 49.38) {
    // 47.93 - 49.38s: 「你偷走我心跳」深夜蓝金悬笔停顿近景（与 ch02 黄昏悬笔跨时辰镜像呼应！）
    const n = utils.invLerp(47.93, 49.38, t);
    const ok = drawAssetShot(dc, ctx, 'modernHeroProfileNight', {
      tNorm: n, zoomFrom: 1.0, zoomTo: 1.06 + pulse * 0.008, panXFrom: 0.006, panXTo: -0.006, vignette: 0.14,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'modern', assetId: 'a06_night', shotLabel: '深夜悬笔心跳停顿' });
    drawEtherealParticles2D(dc, ctx, { petalCount: 0, butterflies: 0, goldDust: 12, mode: 'modern', seed: 500 });
  } else if (t < 54.06) {
    // 49.38 - 54.06s: 墨滴入梦同机位 5 帧序列（目前接入 a17 悬墨 → a18 坠纸初绽平滑叠化）
    const n = utils.invLerp(49.38, 54.06, t);
    const shotOpts = { tNorm: n, zoomFrom: 1.0, zoomTo: 1.04, vignette: 0.12 };
    const ok = drawAssetShot(dc, ctx, 'modernPenHover', shotOpts);
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'modern', assetId: 'a17', shotLabel: '笔尖悬停凝墨特写' });
    const dropMix = utils.smoothstep(50.65, 51.08, t);
    if (dropMix > 0) {
      drawAssetShot(dc, ctx, 'inkDropPaper', { ...shotOpts, alpha: dropMix });
      drawEtherealParticles2D(dc, ctx, { petalCount: 0, butterflies: 0, goldDust: 12, mode: 'star', seed: 502 });
    }
  } else {
    // 54.06 - 59.12s: 「你嫣然一笑 / 让我魂牵梦绕」雾中绯红轻纱与回眸倩影
    const n = utils.invLerp(54.06, 59.12, t);
    const ok = drawAssetShot(dc, ctx, 'dreamRedVeil', {
      tNorm: n, zoomFrom: 1.0, zoomTo: 1.08, panXFrom: -0.01, panXTo: 0.015, vignette: 0.18,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'star', assetId: 'a19', shotLabel: '绯红轻纱雾中倩影 · 魂牵梦绕' });
    drawEtherealParticles2D(dc, ctx, { petalCount: 22, butterflies: 3, goldDust: 30, mode: 'star', seed: 503 });

    // 57.30s「绕」拖腔启动：柔和月白天青水彩光晕从中心扩散，无缝溶入 ch06 宋画天青古境！
    if (t > 57.30) {
      const portalP = utils.invLerp(57.30, 59.12, t);
      drawInkPortalOverlay2D(dc, ctx, portalP, { cx: width * 0.5, cy: height * 0.5, color: 'celadonPaper' });
    }
  }

  flushArtLayer(ctx);
}
