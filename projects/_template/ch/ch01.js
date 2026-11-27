// Chapter 01: Intro (0s - 6s)
// Rule: Pure deterministic function of ctx.t / ctx.localT / ctx.progress

export function draw(ctx) {
  const { brush, width, height, progress, config, shared, utils } = ctx;
  const pal = config.palette;

  shared.drawPaperWash(ctx, '#ece2d0');

  // Rising sun / moon wash
  const rise = utils.easeOutCubic(progress);
  const sunX = width * 0.5;
  const sunY = utils.lerp(height * 0.65, height * 0.34, rise);
  const sunR = Math.min(width, height) * 0.14;

  brush.noStroke();
  brush.fill(pal.accent, 110);
  brush.bleed(0.25);
  brush.fillTexture(0.5, 0.4);
  brush.circle(sunX, sunY, sunR);
  brush.noFill();

  // Layered watercolor mountains
  shared.drawMountainLayer(ctx, {
    yBase: height * 0.72,
    amp: height * 0.22,
    color: pal.mist,
    opacity: 75,
    seedOffset: 1.2,
  });
  shared.drawMountainLayer(ctx, {
    yBase: height * 0.84,
    amp: height * 0.16,
    color: pal.ink,
    opacity: 95,
    seedOffset: 4.7,
  });

  // Hand-drawn ink horizon strokes
  brush.set('HB', pal.ink, 1.4);
  const waveShift = progress * 60;
  brush.spline(
    [
      [width * 0.12, height * 0.78, 1.0],
      [width * 0.36, height * 0.75 + Math.sin(progress * Math.PI) * 12, 1.2],
      [width * 0.64, height * 0.79 - Math.sin(progress * Math.PI) * 10, 1.1],
      [width * 0.88, height * 0.76 + waveShift * 0.05, 0.9],
    ],
    0.6
  );
}
