// Chapter 05: 间奏 · 剑舞星河 (101.0s - 124.0s)
// Placeholder stub — ready for full implementation following STORYBOARD.md & HANDOFF.md

export function draw(ctx) {
  const { brush, width, height, config, shared } = ctx;
  const pal = config.palette;

  shared.drawPaperWash(ctx, pal.nightSky);
  shared.drawMountainLayer(ctx, {
    yBase: height * 0.75,
    amp: height * 0.22,
    color: pal.jadeLight,
    opacity: 85,
    seedOffset: 5.5,
  });

  brush.set('HB', pal.goldString, 2.0);
  brush.line(width * 0.15, height * 0.65, width * 0.85, height * 0.35);
}
