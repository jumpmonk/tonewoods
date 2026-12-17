const CITES_COLORS = {
  None: '#38bdf8',
  'Appendix II': '#f59e0b',
  'Appendix I': '#ef4444',
  'Precautionary (App. I/II)': '#f97316'
};

function classifyBand(item, workshop) {
  const isLocalShop = workshop.lon < -50 && workshop.lat > 20;
  if (item.effectiveRotation === 0 || item.minKm < 450) return 'foreground';
  if (
    isLocalShop &&
    (item.species.region === 'Pacific Northwest' || item.species.region === 'Eastern North America')
  ) {
    return 'midground';
  }
  return 'horizon';
}

export function renderBenchPerspective(canvas, buildAnalysis, workshop) {
  if (!canvas) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(640, Math.round(rect.width || 1040));
  const h = Math.max(320, Math.round(rect.height || 440));
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  // Sky / Distant Planetary Atmosphere (top 36%)
  const horizonY = Math.round(h * 0.35);
  const midY = Math.round(h * 0.56);

  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
  skyGrad.addColorStop(0, '#070c12');
  skyGrad.addColorStop(1, '#111d2b');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, horizonY);

  // Curved planetary horizon line
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, horizonY + 12);
  ctx.quadraticCurveTo(w * 0.5, horizonY - 16, w, horizonY + 12);
  ctx.lineTo(w, midY);
  ctx.lineTo(0, midY);
  ctx.closePath();
  const midGrad = ctx.createLinearGradient(0, horizonY, 0, midY);
  midGrad.addColorStop(0, '#162536');
  midGrad.addColorStop(1, '#1c2d3f');
  ctx.fillStyle = midGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, horizonY + 12);
  ctx.quadraticCurveTo(w * 0.5, horizonY - 16, w, horizonY + 12);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();

  // Foreground Lutherie Workbench Surface (bottom 44%)
  const benchGrad = ctx.createLinearGradient(0, midY, 0, h);
  benchGrad.addColorStop(0, '#221c17');
  benchGrad.addColorStop(1, '#14100d');
  ctx.fillStyle = benchGrad;
  ctx.fillRect(0, midY, w, h - midY);

  // Workbench perspective grid lines
  ctx.save();
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.14)';
  ctx.lineWidth = 1;
  for (let i = 1; i <= 6; i++) {
    const t = i / 7;
    const topX = w * (0.15 + t * 0.7);
    const botX = w * (-0.05 + t * 1.1);
    ctx.beginPath();
    ctx.moveTo(topX, midY);
    ctx.lineTo(botX, h);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, midY);
  ctx.lineTo(w, midY);
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Band Headers (Steinberg-style scale distortion callouts)
  ctx.save();
  ctx.font = 'bold 10px sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('COMPRESSED GLOBAL HORIZON (5,000–15,000 KM • CENTURY REGROWTH DEBT)', 16, 20);
  ctx.fillStyle = '#7dd3fc';
  ctx.fillText('DOMESTIC FORESTS & CITES PORTS OF ENTRY (NEWARK / SAVANNAH / PORTLAND)', 16, horizonY + 24);
  ctx.fillStyle = '#fbbf24';
  ctx.fillText(
    `FOREGROUND: ${workshop.name.toUpperCase()} WORKBENCH (SALVAGED & LOCAL BILLETS • ${buildAnalysis?.targetTopMm?.toFixed(2) || '2.65'} MM TOP)`,
    16,
    midY + 20
  );
  ctx.restore();

  const items = buildAnalysis?.items || [];
  const fgItems = [];
  const midItems = [];
  const horItems = [];

  for (const item of items) {
    const band = classifyBand(item, workshop);
    if (band === 'foreground') fgItems.push(item);
    else if (band === 'midground') midItems.push(item);
    else horItems.push(item);
  }

  // Draw Horizon Extraction Towers (tiny distant landmass, tall regrowth debt shadows)
  horItems.forEach((item, idx) => {
    const x = ((idx + 1) / (horItems.length + 1)) * w;
    const baseY = horizonY + 2;
    const towerH = Math.min(horizonY - 34, Math.max(22, (item.effectiveRotation / 120) * (horizonY - 42)));
    const col = CITES_COLORS[item.species.cites] || '#38bdf8';

    // Shadow beam cast forward onto the workbench
    ctx.save();
    const beamGrad = ctx.createLinearGradient(x, baseY, x, midY + 45);
    beamGrad.addColorStop(0, `${col}44`);
    beamGrad.addColorStop(1, `${col}04`);
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(x - 16, baseY);
    ctx.lineTo(x + 16, baseY);
    ctx.lineTo(x + 36, midY + 45);
    ctx.lineTo(x - 36, midY + 45);
    ctx.closePath();
    ctx.fill();

    // Vertical ecological debt column
    ctx.fillStyle = col;
    ctx.fillRect(x - 10, baseY - towerH, 20, towerH);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.strokeRect(x - 10, baseY - towerH, 20, towerH);

    // Stagger odd/even horizon labels so adjacent 95-100yr towers never collide
    const lift = idx % 2 === 1 ? 26 : 0;
    const lblY = Math.max(38, baseY - towerH - 16 - lift);
    ctx.textAlign = 'center';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`${item.label}: ${item.species.common_name}`, x, lblY);
    ctx.font = '9px sans-serif';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(
      `${item.species.region} • ${item.effectiveRotation} yr debt • ${item.minPartCo2.toFixed(2)} kg CO₂`,
      x,
      lblY + 11
    );
    ctx.restore();
  });

  // Draw Midground Port / Domestic Nodes
  midItems.forEach((item, idx) => {
    const x = ((idx + 1) / (midItems.length + 1)) * w;
    const y = (horizonY + midY) * 0.5 + 8;
    const col = CITES_COLORS[item.species.cites] || '#38bdf8';

    ctx.save();
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(x - 110, y - 16, 220, 32, 6);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(`${item.label}: ${item.species.common_name}`, x, y - 2);
    ctx.font = '9px sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`${Math.round(item.minKm).toLocaleString()} km • ${item.effectiveRotation} yr cycle`, x, y + 10);
    ctx.restore();
  });

  // Draw Foreground Magnified Workbench Billets
  if (fgItems.length === 0) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#d6c7b2';
    ctx.fillText(
      'No local or salvaged woods on the foreground bench yet — check "Salvaged" on any part in the right panel to bring it home.',
      w * 0.5,
      (midY + h) * 0.5 + 8
    );
    ctx.restore();
  } else {
    fgItems.forEach((item, idx) => {
      const x = ((idx + 1) / (fgItems.length + 1)) * w;
      const y = (midY + h) * 0.5 + 8;
      const boxW = Math.min(250, (w - 48) / fgItems.length - 12);

      ctx.save();
      ctx.fillStyle = '#2d241c';
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x - boxW / 2, y - 34, boxW, 68, 8);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillStyle = '#34d399';
      ctx.fillText(`★ ${item.label.toUpperCase()} (ON BENCH)`, x, y - 16);
      ctx.font = 'bold 12px sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(item.species.common_name, x, y + 2);
      ctx.font = '10px sans-serif';
      ctx.fillStyle = '#d6c7b2';
      ctx.fillText(
        `${item.effectiveRotation === 0 ? 'Salvaged / 0 yr debt' : `${item.effectiveRotation} yr local`} • ${item.minPartCo2.toFixed(2)} kg CO₂`,
        x,
        y + 18
      );
      ctx.restore();
    });
  }
  ctx.restore();
}
