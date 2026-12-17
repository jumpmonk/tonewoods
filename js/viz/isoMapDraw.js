import { syncCanvasToDisplay } from './canvasDpr.js';
import { REGIONAL_BIOMES } from '../domain/biomes.js';
import { CONTINENT_POLYGONS } from '../domain/worldCoastlines.js';
import { projectIsoPoint } from '../domain/zAxisMath.js';

function drawPrism(ctx, basePt, topPt, widthPx, topColor, sideColor, highlight) {
  const hw = widthPx * 0.5;
  ctx.fillStyle = sideColor;
  ctx.beginPath();
  ctx.moveTo(basePt.x - hw, basePt.y);
  ctx.lineTo(basePt.x + hw, basePt.y);
  ctx.lineTo(topPt.x + hw, topPt.y);
  ctx.lineTo(topPt.x - hw, topPt.y);
  ctx.closePath();
  ctx.fill();
  if (highlight) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.3;
    ctx.stroke();
  }
  ctx.fillStyle = topColor;
  ctx.beginPath();
  ctx.ellipse(topPt.x, topPt.y, hw, hw * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawIsoMap(canvas, countries, viewState) {
  if (!canvas) return [];
  const { w, h, dpr } = syncCanvasToDisplay(canvas, 385 / 1040, 1280);
  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.scale(dpr, dpr);
  const widthRatio = w / 1040;
  const view = { ...viewState, scale: (viewState.scale || 2.25) * widthRatio, cx: w * 0.5, cy: h * 0.53 };

  ctx.fillStyle = '#080d13';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#131e2b';
  ctx.lineWidth = 1;
  for (let lon = -150; lon <= 150; lon += 30) {
    const a = projectIsoPoint(lon, -60, 0, view);
    const b = projectIsoPoint(lon, 72, 0, view);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const a = projectIsoPoint(-165, lat, 0, view);
    const b = projectIsoPoint(175, lat, 0, view);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  for (const poly of CONTINENT_POLYGONS) {
    ctx.beginPath();
    poly.forEach(([lon, lat], idx) => {
      const p = projectIsoPoint(lon, lat, 0, view);
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.fillStyle = '#182433';
    ctx.fill();
    ctx.strokeStyle = '#334861';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  for (const biome of REGIONAL_BIOMES) {
    ctx.beginPath();
    biome.polygon.forEach(([lon, lat], idx) => {
      const p = projectIsoPoint(lon, lat, 0, view);
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.fillStyle = biome.color;
    ctx.fill();
    ctx.strokeStyle = biome.stroke;
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }

  const ordered = [...countries].sort((a, b) => {
    const pa = projectIsoPoint(a.lon, a.lat, 0, view);
    const pb = projectIsoPoint(b.lon, b.lat, 0, view);
    return pa.y - pb.y;
  });

  const labelOffsets = {
    GBR: Array.of(-66, -2),
    FRA: Array.of(-62, 8),
    ESP: Array.of(-64, 10),
    ITA: Array.of(8, 10),
    LAO: Array.of(-64, 6),
    MMR: Array.of(-66, -2)
  };

  const hitTargets = [];
  for (const c of ordered) {
    const base = projectIsoPoint(c.lon, c.lat, 0, view);
    const isAct = c.iso3 === viewState.activeIso;
    const [ox, oy] = labelOffsets[c.iso3] || Array.of(7, 3);
    const colW = isAct ? 11 : 8;

    let totalH = 0;
    let boutiqueH = 0;
    let negH = 0;
    let posText = '';
    let negText = '';

    if (viewState.mode === 'asymmetry') {
      totalH = (c.guitars_per_1k_pop / 65.0) * 76;
      boutiqueH = (c.handbuilt_per_100k_pop / 17.0) * 44;
      negH = (c.cites_tonewood_export_m3 / 1900.0) * 112;
      posText = `${c.iso3} ${c.guitars_per_1k_pop}/1k • ${c.handbuilt_per_100k_pop}`;
      negText = c.cites_tonewood_export_m3 > 0 ? `${c.iso3} ${c.cites_tonewood_export_m3}m³` : '';
    } else if (viewState.mode === 'per_capita') {
      totalH = (c.guitars_per_1k_pop / 65.0) * 122;
      posText = `${c.iso3} ${c.guitars_per_1k_pop}/1k`;
    } else {
      negH = (c.primary_forest_loss_kha_yr / 1500.0) * 122;
      negText = `${c.iso3} ${c.primary_forest_loss_kha_yr}kha`;
    }

    const botPt = negH > 2 ? projectIsoPoint(c.lon, c.lat, -negH, view) : base;
    const midPt = totalH > 2 ? projectIsoPoint(c.lon, c.lat, totalH, view) : base;
    const topPt = boutiqueH > 1 ? projectIsoPoint(c.lon, c.lat, totalH + boutiqueH, view) : midPt;

    if (negH > 2) {
      drawPrism(ctx, base, botPt, colW, '#ef4444', 'rgba(239, 68, 68, 0.62)', isAct);
      if (isAct || c.cites_tonewood_export_m3 >= 1180 || c.primary_forest_loss_kha_yr >= 500) {
        ctx.fillStyle = isAct ? '#ffffff' : '#fca5a5';
        ctx.font = isAct ? 'bold 10px monospace' : '9px monospace';
        ctx.fillText(negText, botPt.x + ox, botPt.y + oy);
      }
    }

    if (totalH > 2) {
      drawPrism(ctx, base, midPt, colW, '#38bdf8', 'rgba(56, 189, 248, 0.56)', isAct);
      if (boutiqueH > 1) {
        drawPrism(ctx, midPt, topPt, colW, '#fbbf24', 'rgba(245, 158, 11, 0.85)', isAct);
      }
      if (isAct || c.handbuilt_per_100k_pop >= 13.5 || c.guitars_per_1k_pop >= 55) {
        ctx.fillStyle = isAct ? '#ffffff' : '#e0f2fe';
        ctx.font = isAct ? 'bold 10px sans-serif' : '9px sans-serif';
        ctx.fillText(posText, topPt.x + ox, topPt.y + oy);
      }
    }

    hitTargets.push({ country: c, topX: topPt.x, topY: topPt.y, botX: botPt.x, botY: botPt.y });
  }

  ctx.restore();
  return hitTargets;
}
