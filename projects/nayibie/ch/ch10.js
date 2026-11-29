// Chapter 10 — 尾签 · 鼓撤长音「千百度」 (106.73s - 111.48s, S10)
// 108.37s 重鼓撤下；致敬《高山流水》参考图的纯水彩月白天青留白诗境 + 漫天绯红花瓣随风散尽
export function draw(ctx) {
  const { width, height, t, utils, shared } = ctx;
  const {
    drawCeladonPaperBase,
    beginArtLayer,
    drawPurePoetryInterlude2D,
    drawEtherealParticles2D,
    flushArtLayer,
  } = shared;

  const calm = utils.smoothstep(108.37, 111.48, t);
  drawCeladonPaperBase(ctx, {
    celadonAmt: utils.lerp(0.96, 0.72, calm),
    goldGlowX: width * 0.52,
    goldGlowY: height * 0.36,
  });

  const dc = beginArtLayer(ctx);

  // 极致清透的纯水彩诗意空镜：流动杏金细丝 + 底部极简水波 + 漫天散去的绯红花瓣
  drawPurePoetryInterlude2D(dc, ctx, { theme: 'celadon', goldArcs: false, waves: true });
  drawEtherealParticles2D(dc, ctx, {
    petalCount: Math.round(utils.lerp(34, 14, calm)),
    butterflies: 2,
    goldDust: 28,
    mode: 'celadon',
    seed: 1004,
  });

  flushArtLayer(ctx);
}
