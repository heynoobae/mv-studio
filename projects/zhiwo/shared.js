// Shared visual helpers, characters, and watercolor paper backdrop

export function drawPaperWash(ctx, tint = '#e8dfd1') {
  const { brush, width, height } = ctx;
  if (!brush) return;
  brush.noStroke();
  brush.fill(tint, 35);
  brush.bleed(0.18);
  brush.fillTexture(0.55, 0.3);
  brush.rect(width * 0.04, height * 0.04, width * 0.92, height * 0.92);
  brush.noFill();
}

export function drawMountainLayer(ctx, { yBase, amp, color, opacity = 85, seedOffset = 0 }) {
  const { p, brush, width, height } = ctx;
  if (!brush) return;
  const pts = [];
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * width;
    const n = p.noise(i * 0.35 + seedOffset);
    const y = yBase - n * amp;
    pts.push([x, y]);
  }
  pts.push([width, height]);
  pts.push([0, height]);

  brush.noStroke();
  brush.fill(color, opacity);
  brush.bleed(0.15);
  brush.fillTexture(0.45, 0.35);
  brush.polygon(pts);
  brush.noFill();
}
