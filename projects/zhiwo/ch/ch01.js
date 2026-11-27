// Chapter 01: 序幕 · 星河孤舟 (0.0s - 33.0s)
// Placeholder stub — ready for full implementation following STORYBOARD.md & HANDOFF.md
// Rule: Pure deterministic function of ctx.t / ctx.localT / ctx.progress

export function draw(ctx) {
  const { p, brush, width, height, progress, config, shared, utils } = ctx;
  const pal = config.palette;

  shared.drawPaperWash(ctx, pal.nightSky);
  shared.drawMountainLayer(ctx, {
    yBase: height * 0.78,
    amp: height * 0.18,
    color: pal.jadeDark,
    opacity: 65,
    seedOffset: 1.1,
  });

  // Moon placeholder
  const r = Math.min(width, height) * 0.1;
  brush.noStroke();
  brush.fill(pal.amber, 90);
  brush.bleed(0.2);
  brush.circle(width * 0.5, height * utils.lerp(0.32, 0.38, progress), r);
  brush.noFill();

  p.push();
  p.fill(pal.starlight);
  p.noStroke();
  p.circle(width * 0.5, height * 0.72, Math.min(width, height) * 0.012);
  p.pop();
}
