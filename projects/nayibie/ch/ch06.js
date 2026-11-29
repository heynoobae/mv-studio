// Chapter 06 — 副歌一叠 · 眉轻抚与千帆 (59.12s - 71.13s, S06)
// 59.12s 女声入古境 → 61.10s 精准卡「眉」字切入已验收基准原画 closeup_brow_caress.png！→ 65.15s 爱尽千帆
export function draw(ctx) {
  const { width, height, t, utils, shared } = ctx;
  const {
    drawCeladonPaperBase,
    beginArtLayer,
    drawAssetShot,
    drawAssetCrossfade,
    drawPendingAssetCard,
    drawEtherealParticles2D,
    flushArtLayer,
  } = shared;

  // ch06 全程由 100% 不透明满幅原画承载，仅填纯底色（避免隐藏层每帧重复跑 p5.brush bleed 拖慢 30 倍渲染）
  ctx.p.background(shared.PALETTE.celadonPaper);
  const dc = beginArtLayer(ctx);

  if (t < 61.10) {
    // 59.12 - 61.10s: 女声弱起初揭宋画天青古渡（60.37s 整拍完全明朗）
    const n = utils.invLerp(59.12, 61.10, t);
    const ok = drawAssetShot(dc, ctx, 'ancientFerryWide', {
      tNorm: n, zoomFrom: 1.05, zoomTo: 1.0, panXFrom: -0.015, panXTo: 0,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'celadon', assetId: 'a20', shotLabel: '宋画天青古渡揭幕' });
    drawEtherealParticles2D(dc, ctx, { petalCount: 16, butterflies: 1, goldDust: 22, mode: 'celadon', seed: 601 });
  } else if (t < 65.15) {
    // 61.10 - 65.15s: 点题核心 3 帧微动《那一别你眉轻抚》（将触未触 a20c → 轻贴凝泪 browCaress → 轻拂抽离 a20d）
    const n = utils.invLerp(61.10, 65.15, t);
    const shotOpts = {
      tNorm: n,
      zoomFrom: 1.0,
      zoomTo: 1.055,
      panXFrom: 0.0,
      panXTo: -0.01,
    };
    if (t < 62.90) {
      const m1 = utils.smoothstep(61.55, 62.35, t);
      drawAssetCrossfade(dc, ctx, 'browCaressApproach', 'browCaress', m1, shotOpts);
    } else {
      const m2 = utils.smoothstep(63.40, 64.55, t);
      drawAssetCrossfade(dc, ctx, 'browCaress', 'browCaressDrift', m2, shotOpts);
    }
    // 左侧轻柔提亮留白保障竖排行楷呼吸感
    const leftGrad = dc.createLinearGradient(0, 0, width * 0.28, 0);
    leftGrad.addColorStop(0, 'rgba(244, 246, 242, 0.25)');
    leftGrad.addColorStop(1, 'rgba(244, 246, 242, 0)');
    dc.fillStyle = leftGrad;
    dc.fillRect(0, 0, width * 0.28, height);

    drawEtherealParticles2D(dc, ctx, { petalCount: 12, butterflies: 0, goldDust: 22, mode: 'celadon', seed: 619 });
  } else {
    // 65.15–71.13s：古渡全景 → 垂柳中景 → 江上千帆。
    const n = utils.invLerp(65.15, 71.13, t);
    const hasSails = shared.hasAsset(ctx, 'ancientSailsMist');
    const midMix = hasSails ? utils.smoothstep(66.37, 67.12, t) : utils.smoothstep(0.52, 0.85, n);
    const sailMix = hasSails ? utils.smoothstep(68.62, 69.37, t) : 0;
    const shotOpts = {
      tNorm: n, zoomFrom: 1.0, zoomTo: 1.06, panXFrom: 0.008, panXTo: -0.012,
    };
    const ok = sailMix > 0
      ? drawAssetCrossfade(dc, ctx, 'ancientFerryMid', 'ancientSailsMist', sailMix, shotOpts)
      : drawAssetCrossfade(dc, ctx, 'ancientFerryWide', 'ancientFerryMid', midMix, shotOpts);
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'celadon', assetId: 'a20/a20b/a21', shotLabel: '古渡与千帆远影' });
    if (sailMix < 1) {
      dc.save();
      dc.globalAlpha *= 1 - sailMix;
      drawEtherealParticles2D(dc, ctx, { petalCount: 16, butterflies: 1, goldDust: 22, mode: 'celadon', seed: 603 });
      dc.restore();
    }
  }

  // 59.12 - 59.85s 承接上一章月白天青溶入淡开
  if (t < 59.85) {
    const fadeIn = 1 - utils.smoothstep(59.12, 59.85, t);
    dc.fillStyle = `rgba(244, 246, 242, ${fadeIn.toFixed(3)})`;
    dc.fillRect(0, 0, width, height);
  }

  flushArtLayer(ctx);
}
