// Chapter 10: 尾声 · 执剑入星河 (229.0s - 277.4s)
// Placeholder stub — ready for full implementation following STORYBOARD.md & HANDOFF.md

export function draw(ctx) {
  const { brush, width, height, config, shared } = ctx;
  const pal = config.palette;

  shared.drawPaperWash(ctx, pal.nightSky);
  shared.drawMountainLayer(ctx, {
    yBase: height * 0.76,
    amp: height * 0.24,
    color: pal.jadeDark,
    opacity: 85,
    seedOffset: 10.1,
  });

  brush.noStroke();
  brush.fill(pal.goldString, 95);
  brush.bleed(0.24);
  brush.circle(width * 0.5, height * 0.34, Math.min(width, height) * 0.14);
  brush.noFill();
}
