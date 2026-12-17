import { lonLatToWorldNorm, worldNormToScreen } from '../domain/spatial.js';

const CITES_ARC_COLORS = {
  None: '#38bdf8',
  'Appendix II': '#f59e0b',
  'Appendix I': '#ef4444',
  'Precautionary (App. I/II)': '#f97316'
};

export function renderSupplyChainArcs(ctx, buildAnalysis, workshop, viewport, w, h) {
  if (!buildAnalysis?.items?.length) return;

  const shopNorm = lonLatToWorldNorm(workshop.lon, workshop.lat);
  const shopPt = worldNormToScreen(shopNorm.x, shopNorm.y, viewport, w, h);

  for (const item of buildAnalysis.items) {
    const color = CITES_ARC_COLORS[item.species.cites] || '#38bdf8';

    for (const origin of item.points || []) {
      const origNorm = lonLatToWorldNorm(origin.lon, origin.lat);
      const origPt = worldNormToScreen(origNorm.x, origNorm.y, viewport, w, h);

      const midX = (origPt.x + shopPt.x) * 0.5;
      const spanPx = Math.hypot(shopPt.x - origPt.x, shopPt.y - origPt.y);
      const midY = (origPt.y + shopPt.y) * 0.5 - Math.min(95, spanPx * 0.22);

      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = item.isUncertain ? 1.5 : 2.1;
      ctx.globalAlpha = item.isUncertain ? 0.72 : 0.88;
      if (item.isUncertain) ctx.setLineDash(Array.of(5, 4));

      ctx.beginPath();
      ctx.moveTo(origPt.x, origPt.y);
      ctx.quadraticCurveTo(midX, midY, shopPt.x, shopPt.y);
      ctx.stroke();

      // Origin node ring
      ctx.setLineDash([]);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(origPt.x, origPt.y, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Workshop destination beacon (Portland, OR)
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#0f1419';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(shopPt.x, shopPt.y, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.font = 'bold 10px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(workshop.name, shopPt.x + 8, shopPt.y + 3);
  ctx.restore();
}
