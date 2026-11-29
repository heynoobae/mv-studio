// Chapter 11 — 间奏收尾 · 梦醒晨光合卷落印 (111.48s - 119.98s, S11)
// 111.48s 红瓣落回现代晨光书桌（a30）→ 116.50s 溶入月白宣纸落朱砂大印「那一别你眉轻抚」温柔收束
export function draw(ctx) {
  const { width, height, t, utils, shared } = ctx;
  const {
    drawCeladonPaperBase,
    beginArtLayer,
    drawAssetShot,
    drawPendingAssetCard,
    drawPurePoetryInterlude2D,
    drawEtherealParticles2D,
    drawCinnabarSeal2D,
    flushArtLayer,
    unit,
  } = shared;

  drawCeladonPaperBase(ctx, { celadonAmt: 0.76, goldGlowX: width * 0.36, goldGlowY: height * 0.30 });
  const dc = beginArtLayer(ctx);
  const s = unit(ctx);

  if (t < 116.80) {
    // 111.48 - 116.80s: 梦醒晨光书桌，写满诗卷合起、绯红请柬轻压其下
    const n = utils.invLerp(111.48, 116.80, t);
    const ok = drawAssetShot(dc, ctx, 'modernDawnDesk', {
      tNorm: n, zoomFrom: 1.04, zoomTo: 1.0, panXFrom: -0.01, panXTo: 0.01, vignette: 0.08,
    });
    if (!ok) drawPendingAssetCard(dc, ctx, { theme: 'celadon', assetId: 'a30', shotLabel: '梦醒晨光书桌 · 合卷轻压红请柬' });
    drawEtherealParticles2D(dc, ctx, { petalCount: 8, butterflies: 0, goldDust: 20, mode: 'celadon', seed: 1101 });

    // 115.60 - 116.80s 柔和溶亮进终幕月白宣纸落款
    if (t > 115.60) {
      const wA = utils.smoothstep(115.60, 116.80, t);
      dc.fillStyle = `rgba(244, 246, 242, ${wA.toFixed(3)})`;
      dc.fillRect(0, 0, width, height);
    }
  } else {
    // 116.80 - 119.98s: 117.75s 旋律最后回应 · 留白宣纸 + 朱砂落款印温柔淡出
    const aIn = utils.smoothstep(116.80, 117.55, t);
    const aOut = 1 - utils.smoothstep(119.05, 119.98, t);
    const a = Math.min(aIn, aOut);

    drawPurePoetryInterlude2D(dc, ctx, { theme: 'celadon', goldArcs: true, waves: true });
    drawEtherealParticles2D(dc, ctx, { petalCount: 5, butterflies: 0, goldDust: 16, mode: 'celadon', seed: 1102 });

    if (a > 0.01) {
      dc.save();
      dc.textAlign = 'center';
      dc.textBaseline = 'middle';
      dc.font = `${Math.round(height * 0.072)}px "Xingkai SC", "STXingkai", "Kaiti SC", serif`;
      dc.fillStyle = `rgba(31, 45, 54, ${(a * 0.92).toFixed(3)})`;
      dc.fillText('那一别你眉轻抚', width * 0.50, height * 0.45);

      dc.font = `${Math.round(height * 0.024)}px "Songti SC", "STSong", serif`;
      dc.fillStyle = `rgba(76, 128, 135, ${(a * 0.80).toFixed(3)})`;
      dc.fillText('一 纸 诗 笺  ·  余 韵 留 白', width * 0.50, height * 0.55);

      drawCinnabarSeal2D(dc, {
        x: width * 0.50 + 315 * s,
        y: height * 0.45 + 4 * s,
        size: 46 * s,
        text: '终章',
        alpha: a * 235,
      });
      dc.restore();
    }
  }

  flushArtLayer(ctx);
}
