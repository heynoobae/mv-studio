// Chapter 04: 叹世 · 明月温酒 (78.0s - 101.0s)
// Placeholder stub — ready for full implementation following STORYBOARD.md & HANDOFF.md

export function draw(ctx) {
  const { brush, width, height, config, shared } = ctx;
  const pal = config.palette;

  shared.drawPaperWash(ctx, pal.nightSky);
  brush.noStroke();
  brush.fill(pal.amber, 100);
  brush.bleed(0.24);
  brush.circle(width * 0.5, height * 0.36, Math.min(width, height) * 0.13);
  brush.noFill();
}
