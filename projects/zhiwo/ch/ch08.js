// Chapter 08: 绝弦 · 碎琴断悲心 (182.0s - 206.0s)
// Placeholder stub — ready for full implementation following STORYBOARD.md & HANDOFF.md

export function draw(ctx) {
  const { brush, width, height, config, shared } = ctx;
  const pal = config.palette;

  shared.drawPaperWash(ctx, pal.ash);
  brush.noStroke();
  brush.fill(pal.cinnabar, 110);
  brush.bleed(0.26);
  brush.circle(width * 0.5, height * 0.5, Math.min(width, height) * 0.14);
  brush.noFill();
}
