// Chapter 02: 初遇 · 夜江长歌 (33.0s - 56.0s)
// Placeholder stub — ready for full implementation following STORYBOARD.md & HANDOFF.md

export function draw(ctx) {
  const { brush, width, height, config, shared } = ctx;
  const pal = config.palette;

  shared.drawPaperWash(ctx, pal.nightSky);
  shared.drawMountainLayer(ctx, {
    yBase: height * 0.76,
    amp: height * 0.16,
    color: pal.jadeDark,
    opacity: 75,
    seedOffset: 2.2,
  });

  brush.noStroke();
  brush.fill(pal.amber, 80);
  brush.bleed(0.22);
  brush.circle(width * 0.78, height * 0.62, Math.min(width, height) * 0.08);
  brush.noFill();
}
