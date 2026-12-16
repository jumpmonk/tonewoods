import { computeAcousticMetrics } from '../domain/acoustics.js';

const ROLE_COLORS = {
  soundboard: '#38bdf8',
  back_sides: '#f59e0b',
  neck: '#10b981',
  fingerboard_bridge: '#c084fc',
  purfling_rosette: '#f472b6'
};

function rectsOverlap(a, b) {
  return !(a.x + a.w < b.x || b.x + b.w < a.x || a.y + a.h < b.y || b.y + b.h < a.y);
}

export function renderAshbyPlot(canvas, speciesList, selectedId, hoveredId = null, buildIds = new Set()) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const pad = { left: 62, right: 24, top: 24, bottom: 46 };

  ctx.fillStyle = '#0b1015';
  ctx.fillRect(0, 0, w, h);

  const minRho = 280;
  const maxRho = 1240;
  const minC = 3500;
  const maxC = 5750;

  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;
  const toX = (rho) => pad.left + ((rho - minRho) / (maxRho - minRho)) * plotW;
  const toY = (c) => h - pad.bottom - ((c - minC) / (maxC - minC)) * plotH;

  // 1. Axis Gridlines & Numeric Ticks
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

  // 2. Iso-Radiation Ratio Contours (R = c / rho)
  ctx.strokeStyle = '#223242';
  ctx.fillStyle = '#5f7891';
  ctx.font = '10px ui-monospace, monospace';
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
      const lx = Math.min(w - pad.right - 28, lastPt.x + 3);
      const ly = Math.max(pad.top + 11, lastPt.y - 3);
      ctx.fillText(`R=${rVal}`, lx, ly);
    }
  }

  // 3. Axes & Titles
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

  // 4. Compute Points & Prioritize Active + In-Build Species
  const points = speciesList.map((sp) => {
    const m = computeAcousticMetrics(sp.density_kg_m3, sp.youngs_modulus_gpa);
    return {
      sp,
      metrics: m,
      x: toX(sp.density_kg_m3),
      y: toY(m.soundSpeedMs),
      isActive: sp.id === selectedId || sp.id === hoveredId,
      inBuild: buildIds.has(sp.id)
    };
  });

  // Connect active build woods with a subtle dashed acoustic envelope
  const buildPts = points.filter((p) => p.inBuild).sort((a, b) => a.x - b.x);
  if (buildPts.length >= 2) {
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash(Array.of(4, 4));
    ctx.beginPath();
    buildPts.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
    ctx.restore();
  }

  const denseMode = points.length > 12;
  const labelCandidates = points
    .filter((p) => p.isActive || p.inBuild || !denseMode || p.sp.landmark)
    .sort((a, b) => {
      if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;
      if (a.inBuild !== b.inBuild) return a.inBuild ? -1 : 1;
      return a.y - b.y;
    });

  const placedBoxes = points.map((p) => ({ x: p.x - 8, y: p.y - 8, w: 16, h: 16 }));
  const labelPlacements = new Map();

  for (const p of labelCandidates) {
    const bold = p.isActive || p.inBuild;
    ctx.font = bold ? 'bold 11px sans-serif' : '10px sans-serif';
    const text = p.inBuild ? `★ ${p.sp.common_name}` : p.sp.common_name;
    const textW = ctx.measureText(text).width;
    const textH = 14;

    const offsets = [
      { dx: 10, dy: 4 },
      { dx: 10, dy: -9 },
      { dx: -textW - 10, dy: 4 },
      { dx: -textW - 10, dy: -9 },
      { dx: -textW * 0.5, dy: -12 },
      { dx: -textW * 0.5, dy: 17 },
      { dx: 10, dy: 17 },
      { dx: -textW - 10, dy: 17 }
    ];

    let chosen = null;
    for (const cand of offsets) {
      const box = { x: p.x + cand.dx - 3, y: p.y + cand.dy - 10, w: textW + 6, h: textH };
      const inBounds =
        box.x >= pad.left + 2 &&
        box.x + box.w <= w - pad.right &&
        box.y >= pad.top + 2 &&
        box.y + box.h <= h - pad.bottom;
      if (!inBounds) continue;
      if (!placedBoxes.some((b) => rectsOverlap(box, b))) {
        chosen = cand;
        break;
      }
    }

    if (!chosen && bold) chosen = offsets[0];
    if (chosen) {
      const finalBox = { x: p.x + chosen.dx - 3, y: p.y + chosen.dy - 10, w: textW + 6, h: textH };
      placedBoxes.push(finalBox);
      labelPlacements.set(p.sp.id, { text, lx: p.x + chosen.dx, ly: p.y + chosen.dy, box: finalBox });
    }
  }

  // 5. Draw Leader Lines, Points & Labels
  for (const p of points) {
    const lbl = labelPlacements.get(p.sp.id);
    if (lbl && Math.hypot(lbl.lx - p.x, lbl.ly - p.y) > 16) {
      ctx.strokeStyle = p.inBuild ? 'rgba(56, 189, 248, 0.55)' : 'rgba(148, 163, 184, 0.32)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(lbl.box.x + lbl.box.w * 0.5, lbl.box.y + lbl.box.h * 0.5);
      ctx.stroke();
    }
  }

  const drawOrdered = [...points].sort((a, b) => {
    const sa = (a.isActive ? 2 : 0) + (a.inBuild ? 1 : 0);
    const sb = (b.isActive ? 2 : 0) + (b.inBuild ? 1 : 0);
    return sa - sb;
  });

  const hitTargets = [];
  for (const p of drawOrdered) {
    const highlighted = p.isActive || p.inBuild;
    ctx.save();
    ctx.globalAlpha = highlighted ? 1.0 : 0.42;

    if (p.inBuild) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 10.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
      ctx.fill();
    }

    ctx.fillStyle = ROLE_COLORS[p.sp.role] || '#38bdf8';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.isActive ? 7.8 : p.inBuild ? 6.8 : 4.5, 0, Math.PI * 2);
    ctx.fill();

    if (highlighted) {
      ctx.strokeStyle = p.isActive ? '#ffffff' : '#38bdf8';
      ctx.lineWidth = p.isActive ? 2.0 : 1.5;
      ctx.stroke();
    }

    const lbl = labelPlacements.get(p.sp.id);
    if (lbl) {
      ctx.font = highlighted ? 'bold 11px sans-serif' : '10px sans-serif';
      ctx.fillStyle = p.inBuild ? 'rgba(15, 29, 44, 0.94)' : 'rgba(11, 16, 21, 0.80)';
      ctx.fillRect(lbl.box.x, lbl.box.y, lbl.box.w, lbl.box.h);
      if (p.inBuild) {
        ctx.strokeStyle = p.isActive ? '#ffffff' : 'rgba(56, 189, 248, 0.65)';
        ctx.lineWidth = 1;
        ctx.strokeRect(lbl.box.x, lbl.box.y, lbl.box.w, lbl.box.h);
      }
      ctx.fillStyle = p.isActive ? '#ffffff' : p.inBuild ? '#e0f2fe' : '#94a3b8';
      ctx.fillText(lbl.text, lbl.lx, lbl.ly);
    }
    ctx.restore();

    hitTargets.push({
      id: p.sp.id,
      commonName: p.sp.common_name,
      scientificName: p.sp.scientific_name,
      density: p.sp.density_kg_m3,
      metrics: p.metrics,
      cites: p.sp.cites,
      x: p.x,
      y: p.y
    });
  }

  return hitTargets;
}
