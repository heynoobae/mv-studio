// Chapter 07: 赴约 · 孤冢残剑 (147.0s - 182.0s)
// Placeholder stub — ready for full implementation following STORYBOARD.md & HANDOFF.md

export function draw(ctx) {
  const { brush, width, height, config, shared } = ctx;
  const pal = config.palette;

  shared.drawPaperWash(ctx, pal.ash);
  shared.drawMountainLayer(ctx, {
    yBase: height * 0.78,
    amp: height * 0.18,
    color: pal.ink,
    opacity: 90,
    seedOffset: 7.7,
  });

  brush.noStroke();
  brush.fill(pal.begonia, 85);
  brush.bleed(0.2);
  brush.circle(width * 0.56, height * 0.56, Math.min(width, height) * 0.08);
  brush.noFill();
}
