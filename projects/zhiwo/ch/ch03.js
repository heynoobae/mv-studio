// Chapter 03: 知音 · 琴剑初鸣 (56.0s - 78.0s)
// Placeholder stub — ready for full implementation following STORYBOARD.md & HANDOFF.md

export function draw(ctx) {
  const { brush, width, height, config, shared } = ctx;
  const pal = config.palette;

  shared.drawPaperWash(ctx, pal.paper);
  shared.drawMountainLayer(ctx, {
    yBase: height * 0.72,
    amp: height * 0.24,
    color: pal.jadeLight,
    opacity: 85,
    seedOffset: 3.3,
  });

  brush.set('HB', pal.goldString, 1.8);
  brush.line(width * 0.12, height * 0.52, width * 0.88, height * 0.48);
}
