// Chapter 09: 残梦 · 霜月告别 (206.0s - 229.0s)
// Placeholder stub — ready for full implementation following STORYBOARD.md & HANDOFF.md

export function draw(ctx) {
  const { brush, width, height, config, shared } = ctx;
  const pal = config.palette;

  shared.drawPaperWash(ctx, pal.snow);
  shared.drawMountainLayer(ctx, {
    yBase: height * 0.8,
    amp: height * 0.14,
    color: pal.mist,
    opacity: 70,
    seedOffset: 9.9,
  });
}
