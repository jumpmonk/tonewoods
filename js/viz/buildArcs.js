import { buildSupplyRoute } from '../domain/routing.js';
import { lonLatToWorldNorm, worldNormToScreen } from '../domain/spatial.js';

const CITES_ARC_COLORS = {
  None: '#38bdf8',
  'Appendix II': '#f59e0b',
  'Appendix I': '#ef4444',
  'Precautionary (App. I/II)': '#f97316'
};

function drawPolyline(ctx, pts, viewport, w, h, dashed = false, segmentsOut = null) {
  if (!pts || pts.length < 2) return;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  let prevLon = null;
  let prevScr = null;
  pts.forEach((pt, idx) => {
    const norm = lonLatToWorldNorm(pt.lon, pt.lat);
    const scr = worldNormToScreen(norm.x, norm.y, viewport, w, h);
    const wrapped = prevLon !== null && Math.abs(pt.lon - prevLon) > 180;
    if (idx === 0 || wrapped) {
      ctx.moveTo(scr.x, scr.y);
    } else {
      ctx.lineTo(scr.x, scr.y);
      if (segmentsOut && prevScr) {
        segmentsOut.push({ x1: prevScr.x, y1: prevScr.y, x2: scr.x, y2: scr.y });
      }
    }
    prevLon = pt.lon;
    prevScr = scr;
  });
  ctx.setLineDash(dashed ? Array.of(4, 4) : Array.of());
  ctx.stroke();
}

export function renderSupplyChainArcs(ctx, buildAnalysis, workshop, viewport, w, h, hoveredArcKey = null, previewSpecies = null) {
  const arcHits = [];
  if (!buildAnalysis?.items?.length) return arcHits;

  const shopNorm = lonLatToWorldNorm(workshop.lon, workshop.lat);
  const shopPt = worldNormToScreen(shopNorm.x, shopNorm.y, viewport, w, h);
  const freight = buildAnalysis.freight || 'sea';

  for (const item of buildAnalysis.items) {
    const baseColor = CITES_ARC_COLORS[item.species.cites] || '#38bdf8';
    const origins = item.points || [];

    origins.forEach((origin, idx) => {
      const arcKey = `${item.slot}:${item.species.id}:${idx}`;
      const isHovered = hoveredArcKey === arcKey;
      const isDimmed = hoveredArcKey !== null && !isHovered;
      const route = item.routes?.[idx] || buildSupplyRoute(origin, workshop, item.species.region, freight);
      const origNorm = lonLatToWorldNorm(origin.lon, origin.lat);
      const origPt = worldNormToScreen(origNorm.x, origNorm.y, viewport, w, h);
      const segments = [];

      ctx.save();
      ctx.strokeStyle = isHovered ? '#ffffff' : baseColor;
      ctx.lineWidth = isHovered ? 3.2 : item.isUncertain ? 1.5 : 2.1;
      ctx.globalAlpha = isDimmed ? 0.25 : isHovered ? 1.0 : item.isUncertain ? 0.72 : 0.88;

      if (route.seaWaypoints?.length >= 2) {
        drawPolyline(ctx, route.seaWaypoints, viewport, w, h, item.isUncertain, segments);
      }
      for (const leg of route.landLegs || []) {
        ctx.lineWidth = isHovered ? 2.4 : 1.4;
        drawPolyline(ctx, leg, viewport, w, h, true, segments);
      }

      ctx.setLineDash(Array.of());
      ctx.fillStyle = isHovered ? '#ffffff' : baseColor;
      ctx.beginPath();
      ctx.arc(origPt.x, origPt.y, isHovered ? 5.6 : 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (segments.length > 0) {
        arcHits.push({
          arcKey,
          slotLabel: item.label,
          commonName: item.species.common_name,
          scientificName: item.species.scientific_name,
          cites: item.species.cites,
          region: item.species.region,
          freight,
          minKm: item.minKm,
          maxKm: item.maxKm,
          minPartCo2: item.minPartCo2,
          maxPartCo2: item.maxPartCo2,
          isUncertain: item.isUncertain,
          segments
        });
      }
    });
  }

  if (previewSpecies?.occurrences?.length) {
    for (let idx = 0; idx < previewSpecies.occurrences.length; idx++) {
      const origin = previewSpecies.occurrences[idx];
      const route = buildSupplyRoute(origin, workshop, previewSpecies.region, freight);
      ctx.save();
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.4;
      ctx.globalAlpha = 0.92;
      if (route.seaWaypoints?.length >= 2) drawPolyline(ctx, route.seaWaypoints, viewport, w, h, false);
      for (const leg of route.landLegs || []) {
        ctx.lineWidth = 1.6;
        drawPolyline(ctx, leg, viewport, w, h, true);
      }
      ctx.restore();
    }
  }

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

  return arcHits;
}
