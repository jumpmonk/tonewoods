import {
  classifyHardwoodOrigin,
  computeConvexHull,
  getClimateDriftTarget
} from '../domain/ashbyOverlays.js';

export function drawAshbyGridAndAxes(ctx, w, h, pad, toX, toY, minRho, maxRho, minC, maxC) {
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;

  ctx.strokeStyle = '#17212b';
  ctx.fillStyle = '#7c8fa3';
  ctx.font = '10px ui-monospace, monospace';
  ctx.lineWidth = 1;

  for (const rhoTick of Array.of(300, 500, 700, 900, 1100)) {
    const gx = toX(rhoTick);
    ctx.beginPath();
    ctx.moveTo(gx, pad.top);
    ctx.lineTo(gx, h - pad.bottom);
    ctx.stroke();
    ctx.fillText(String(rhoTick), gx - 12, h - pad.bottom + 15);
  }

  for (const cTick of Array.of(3600, 4000, 4400, 4800, 5200, 5600)) {
    const gy = toY(cTick);
    ctx.beginPath();
    ctx.moveTo(pad.left, gy);
    ctx.lineTo(w - pad.right, gy);
    ctx.stroke();
    ctx.fillText(String(cTick), 14, gy + 3);
  }

  ctx.strokeStyle = '#223242';
  ctx.fillStyle = '#5f7891';
  for (const rVal of Array.of(4, 6, 8, 10, 12, 14)) {
    ctx.beginPath();
    let started = false;
    let lastPt = null;
    for (let rho = minRho; rho <= maxRho; rho += 10) {
      const c = rVal * rho;
      if (c < minC || c > maxC) continue;
      const x = toX(rho);
      const y = toY(c);
      if (!started) {
        ctx.moveTo(x, y);
        started = true;
      } else {
        ctx.lineTo(x, y);
      }
      lastPt = { x, y };
    }
    ctx.stroke();
    if (lastPt) {
      ctx.fillText(`R=${rVal}`, Math.min(w - pad.right - 28, lastPt.x + 3), Math.max(pad.top + 11, lastPt.y - 3));
    }
  }

  ctx.strokeStyle = '#3b4e61';
  ctx.beginPath();
  ctx.moveTo(pad.left, pad.top);
  ctx.lineTo(pad.left, h - pad.bottom);
  ctx.lineTo(w - pad.right, h - pad.bottom);
  ctx.stroke();

  ctx.fillStyle = '#9fb0c4';
  ctx.font = '11px sans-serif';
  ctx.fillText('Density ρ (kg/m³)', pad.left + plotW * 0.36, h - 10);

  ctx.save();
  ctx.translate(14, pad.top + plotH * 0.66);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('Speed of Sound c (m/s)', 0, 0);
  ctx.restore();
}

function drawHull(ctx, hullPts, fill, stroke, label, alignRight = false) {
  if (!hullPts || hullPts.length < 3) return;
  ctx.save();
  ctx.beginPath();
  hullPts.forEach((p, i) => {
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.2;
  ctx.setLineDash(Array.of(5, 4));
  ctx.stroke();

  const anchor = alignRight
    ? hullPts.reduce((best, p) => (p.x > best.x ? p : best), hullPts[0])
    : hullPts.reduce((best, p) => (p.x < best.x ? p : best), hullPts[0]);

  ctx.setLineDash([]);
  ctx.fillStyle = stroke;
  ctx.font = 'bold 10px sans-serif';
  const lx = alignRight ? anchor.x - 135 : anchor.x;
  const ly = anchor.y - 12;
  ctx.fillText(label, lx, ly);
  ctx.restore();
}

export function drawAshbyOverlays(ctx, points, toX, toY, opts) {
  ctx.save();
  if (opts.bounds) {
    const { left, top, right, bottom } = opts.bounds;
    ctx.beginPath();
    ctx.rect(left, top, right - left, bottom - top);
    ctx.clip();
  }
  if (opts.showHulls) {
    const tropPts = points.filter((p) => classifyHardwoodOrigin(p.sp) === 'tropical');
    const tempPts = points.filter((p) => classifyHardwoodOrigin(p.sp) === 'temperate');
    drawHull(ctx, computeConvexHull(tropPts), 'rgba(245, 158, 11, 0.08)', '#f59e0b', 'Tropical / CITES Zone', true);
    drawHull(ctx, computeConvexHull(tempPts), 'rgba(16, 185, 129, 0.10)', '#10b981', 'Temperate Hardwood Zone', false);
  }

  if (opts.showClimateDrift) {
    for (const p of points) {
      if (!opts.allDrift && !p.isActive && !p.inBuild) continue;
      const drift = getClimateDriftTarget(p.sp, p.metrics, opts.climateYear ?? 2026);
      if (!drift) continue;
      const tx = toX(drift.targetRho);
      const ty = toY(drift.targetSpeed);
      const hi = p.isActive || p.inBuild;
      const angle = Math.atan2(ty - p.y, tx - p.x);
      const head = hi ? 7 : 5;

      ctx.save();
      ctx.strokeStyle = hi ? '#f43f5e' : 'rgba(244, 63, 94, 0.5)';
      ctx.fillStyle = hi ? '#f43f5e' : 'rgba(244, 63, 94, 0.6)';
      ctx.lineWidth = hi ? 1.8 : 1.1;
      ctx.setLineDash(Array.of(3, 3));
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx - head * Math.cos(angle - 0.45), ty - head * Math.sin(angle - 0.45));
      ctx.lineTo(tx - head * Math.cos(angle + 0.45), ty - head * Math.sin(angle + 0.45));
      ctx.closePath();
      ctx.fill();
      if (p.isActive) {
        ctx.fillStyle = '#fda4af';
        ctx.font = '9px sans-serif';
        ctx.fillText(`${opts.climateYear ?? 2026} shift`, tx - 32, ty + 13);
      }
      ctx.restore();
    }
  }
  ctx.restore();
}
