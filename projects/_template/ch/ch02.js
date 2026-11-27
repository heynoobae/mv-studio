// Chapter 02: Verse (6s - 12s)

export function draw(ctx) {
  const { p, brush, width, height, progress, config, shared, utils } = ctx;
  const pal = config.palette;

  shared.drawPaperWash(ctx, '#e6ecee');

  const drift = utils.easeInOutCubic(progress);

  // Watercolor sky wash
  brush.noStroke();
  brush.fill(pal.mist, 70);
  brush.bleed(0.22);
  brush.rect(width * 0.06, height * 0.08, width * 0.88, height * 0.45);
  brush.noFill();

  // Foreground ink silhouette hills
  shared.drawMountainLayer(ctx, {
    yBase: height * 0.82,
    amp: height * 0.18,
    color: pal.ink,
    opacity: 105,
    seedOffset: 8.3,
  });

  // Floating embers / petals (lightweight p5 shapes keep 24fps rendering fast)
  const rng = utils.createRng(9001);
  p.push();
  p.noStroke();
  for (let i = 0; i < 24; i++) {
    const baseX = rng() * width;
    const baseY = rng() * height * 0.78;
    const speed = 0.4 + rng() * 0.8;
    const x = (baseX + drift * width * 0.25 * speed) % width;
    const y = baseY + Math.sin(progress * Math.PI * 2 + i) * 28;
    const r = 6 + rng() * 12;
    const col = p.color(i % 2 === 0 ? pal.gold : pal.accent);
    col.setAlpha(180);
    p.fill(col);
    p.circle(x, y, r * 2);
  }
  p.pop();
}
