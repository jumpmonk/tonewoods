/**
 * Iterative 2D bounding-box relaxation for scatter-plot labels so dense clusters
 * (such as Dalbergia rosewoods) never overlap.
 */
export function resolveLabelPositions(items, bounds) {
  const nodes = items.map((item) => {
    const w = Math.max(48, item.text.length * 6.2 + 8);
    const h = 14;
    const preferLeft = item.ax > bounds.right - 135;
    const lx = preferLeft ? item.ax - w - 10 : item.ax + 10;
    const ly = item.ay - h * 0.5;
    return { ...item, lx, ly, w, h, preferLeft };
  });

  for (let iter = 0; iter < 48; iter++) {
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const overlapX = Math.min(a.lx + a.w, b.lx + b.w) - Math.max(a.lx, b.lx);
        const overlapY = Math.min(a.ly + a.h, b.ly + b.h) - Math.max(a.ly, b.ly);
        if (overlapX > -2 && overlapY > -2) {
          const pushY = (overlapY + 3) * 0.52;
          if (a.ay <= b.ay) {
            a.ly -= pushY;
            b.ly += pushY;
          } else {
            a.ly += pushY;
            b.ly -= pushY;
          }
          const pushX = Math.min(4, (overlapX + 2) * 0.18);
          if (a.ax <= b.ax) {
            a.lx -= pushX;
            b.lx += pushX;
          } else {
            a.lx += pushX;
            b.lx -= pushX;
          }
        }
      }

      // Keep inside plot bounds
      a.lx = Math.max(bounds.left + 4, Math.min(bounds.right - a.w - 4, a.lx));
      a.ly = Math.max(bounds.top + 4, Math.min(bounds.bottom - a.h - 4, a.ly));
    }
  }

  return nodes;
}
