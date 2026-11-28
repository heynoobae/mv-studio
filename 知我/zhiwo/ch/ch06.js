// Chapter 06: 别约 · 换信海棠 (124.0s - 147.0s)
// Placeholder stub — ready for full implementation following STORYBOARD.md & HANDOFF.md

export function draw(ctx) {
  const { brush, width, height, config, shared } = ctx;
  const pal = config.palette;

  shared.drawPaperWash(ctx, pal.mist);
  brush.noStroke();
  brush.fill(pal.begonia, 90);
  brush.bleed(0.22);
  brush.circle(width * 0.68, height * 0.36, Math.min(width, height) * 0.11);
  brush.noFill();
}
