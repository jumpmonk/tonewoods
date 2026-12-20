import { syncCanvasToDisplay } from './canvasDpr.js';
import {
  CLIMATE_EPOCHS,
  LUTHERIE_PIVOTS,
  REGION_COORDS,
  getActiveLutheriePivot,
  getEpochByYear,
  getRegionSeries
} from '../domain/climateEpochs.js';
import { equirectangularProject } from '../domain/spatial.js';
import { CONTINENT_POLYGONS } from '../domain/worldCoastlines.js';

let showLutherieOverlay = true;
let showAllClimateRegions = false;

function stressColor(stress) {
  if (stress >= 80) return '#ef4444';
  if (stress >= 60) return '#f59e0b';
  if (stress >= 40) return '#38bdf8';
  return '#10b981';
}

function drawEpochMap(canvas, epoch, activeRegions) {
  if (!canvas) return;
  const { w, h, dpr } = syncCanvasToDisplay(canvas, 310 / 1040, 1280);
  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.scale(dpr, dpr);

  ctx.fillStyle = '#091119';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#15202c';
  ctx.lineWidth = 1;
  for (let lon = -150; lon <= 150; lon += 30) {
    const a = equirectangularProject(lon, 75, w, h);
    const b = equirectangularProject(lon, -60, w, h);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  for (let lat = -45; lat <= 60; lat += 15) {
    const a = equirectangularProject(-175, lat, w, h);
    const b = equirectangularProject(175, lat, w, h);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  for (const poly of CONTINENT_POLYGONS) {
    ctx.beginPath();
    poly.forEach(([lon, lat], i) => {
      const p = equirectangularProject(lon, lat, w, h);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.lineJoin = 'round';
    ctx.fillStyle = '#192634';
    ctx.fill();
    ctx.strokeStyle = '#3b526b';
    ctx.lineWidth = 1.15;
    ctx.stroke();
  }

  for (const [regName, meta] of Object.entries(REGION_COORDS)) {
    const info = epoch.regions[regName];
    if (!info) continue;
    const pt = equirectangularProject(meta.lon, meta.lat, w, h);
    const col = stressColor(info.stress);
    const radius = 16 + (info.stress / 100) * 28;
    const inBuild = activeRegions.has(regName);

    const grad = ctx.createRadialGradient(pt.x, pt.y, 4, pt.x, pt.y, radius);
    grad.addColorStop(0, `${col}aa`);
    grad.addColorStop(1, `${col}05`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, inBuild ? 6.5 : 4.5, 0, Math.PI * 2);
    ctx.fill();

    if (inBuild) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    const sign = info.vpdDelta >= 0 ? '+' : '';
    const label = `${inBuild ? '★ ' : ''}${meta.short}: ${info.stress}/100 (${sign}${info.vpdDelta.toFixed(2)} kPa)`;
    ctx.font = inBuild ? 'bold 10px sans-serif' : '9px sans-serif';
    ctx.fillStyle = inBuild ? '#ffffff' : '#cbd5e1';
    const textW = ctx.measureText(label).width;
    let lx = pt.x + 8;
    let ly = pt.y + 3;
    if (regName === 'Pacific Northwest') {
      lx = pt.x - textW - 8;
      ly = pt.y - 4;
    } else if (regName === 'Eastern North America') {
      ly = pt.y + 11;
    } else if (lx + textW > w - 8) {
      lx = pt.x - textW - 8;
    }
    ctx.fillText(label, Math.max(6, lx), ly);
  }
  ctx.restore();
}

function renderSparklineSvg(regionName, selectedYear, currentStress) {
  const pts = getRegionSeries(regionName);
  const w = 180;
  const h = 36;
  const coords = pts.map((p, i) => {
    const x = 6 + (i / (pts.length - 1)) * (w - 12);
    const y = h - 5 - (p.stress / 100) * (h - 10);
    return { x, y, year: p.year };
  });
  const poly = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');

  let segIdx = 0;
  while (segIdx < pts.length - 2 && pts[segIdx + 1].year < selectedYear) segIdx++;
  const a = coords[segIdx];
  const b = coords[Math.min(coords.length - 1, segIdx + 1)];
  const yrSpan = Math.max(1, pts[Math.min(pts.length - 1, segIdx + 1)].year - pts[segIdx].year);
  const frac = Math.max(0, Math.min(1, (selectedYear - pts[segIdx].year) / yrSpan));
  const dotX = a.x + (b.x - a.x) * frac;
  const dotY = h - 5 - (currentStress / 100) * (h - 10);
  const dotColor = stressColor(currentStress);

  return `
    <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block;width:100%;height:36px;">
      <polyline fill="none" stroke="#38bdf8" stroke-width="1.6" points="${poly}" />
      <circle cx="${dotX.toFixed(1)}" cy="${dotY.toFixed(1)}" r="3.5" fill="${dotColor}" stroke="#ffffff" stroke-width="1" />
    </svg>`;
}

export function renderClimateEpochsView(container, selectedYear, buildAnalysis, onSelectYear) {
  if (!container) return;

  const items = Array.isArray(buildAnalysis?.items) ? buildAnalysis.items : [];
  const activeRegions = new Set(items.map((item) => item.species.region));

  if (!container.querySelector('#epochRangeSlider')) {
    const epochBtns = CLIMATE_EPOCHS.map(
      (ep) => `<button type="button" class="seg-btn" data-epoch-yr="${ep.year}">${ep.year}</button>`
    ).join('');

    const pivotTicks = LUTHERIE_PIVOTS.map((p, idx) => {
      const pct = Math.min(97.5, Math.max(2.5, ((p.year - 1685) / (2026 - 1685)) * 100));
      const row2 = idx === 4 ? ' pivot-tick-low' : '';
      return `<button type="button" class="pivot-tick${row2}" data-pivot-yr="${p.year}" style="left:${pct.toFixed(1)}%;" title="${p.title}">${p.year}</button>`;
    }).join('');

    container.innerHTML = `
      <div class="panel-head" style="align-items:flex-start;flex-wrap:nowrap;gap:12px;">
        <div style="flex:1;min-width:0;">
          <h2>Climate Epochs &amp; Drought Pressure (1650–2026)</h2>
          <p id="epochSubtitle" class="muted" style="min-height:2.5em;"></p>
        </div>
        <div class="map-controls" style="flex-shrink:0;">
          <label class="toggle-chip"><input type="checkbox" id="allClimateRegionsToggle" /> All 8 Regions</label>
          <label class="toggle-chip"><input type="checkbox" id="lutheriePivotsToggle" checked /> Lutherie Pivots</label>
          <div class="seg-group">${epochBtns}</div>
        </div>
      </div>

      <div class="epoch-scrubber-wrap">
        <div class="epoch-scrubber">
          <span class="muted">1685</span>
          <div class="slider-track-box">
            <input type="range" id="epochRangeSlider" min="1685" max="2026" step="1" value="${selectedYear}" />
            <div id="pivotTicksTrack" class="pivot-ticks-track">${pivotTicks}</div>
          </div>
          <span id="epochYearBadge" class="badge" style="min-width:52px;text-align:center;">${selectedYear}</span>
        </div>
        <div id="lutheriePivotCallout" class="pivot-callout"></div>
      </div>

      <div class="canvas-wrap">
        <canvas id="epochMapCanvas" width="1040" height="310"></canvas>
      </div>

      <div class="legend-row">
        <span class="leg-item"><i style="background:#10b981"></i>Cool / Low Stress (&lt;40)</span>
        <span class="leg-item"><i style="background:#38bdf8"></i>Moderate (40–59)</span>
        <span class="leg-item"><i style="background:#f59e0b"></i>Elevated Drought / VPD (60–79)</span>
        <span class="leg-item"><i style="background:#ef4444"></i>Severe Megadrought / Beetle-Salvage Era (80+)</span>
        <span class="muted" style="margin-left:auto;">★ = Active Guitar Build Origin Region</span>
      </div>

      <div id="epochCardsGrid" class="sub-grid" style="margin-top:4px;"></div>
    `;

    container.querySelectorAll('[data-epoch-yr], [data-pivot-yr]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const yr = Number(btn.dataset.epochYr || btn.dataset.pivotYr);
        const slider = container.querySelector('#epochRangeSlider');
        if (slider) slider.value = String(yr);
        onSelectYear(yr);
      });
    });

    container.querySelector('#epochRangeSlider')?.addEventListener('input', (e) => {
      onSelectYear(Number(e.target.value));
    });
    container.querySelector("#allClimateRegionsToggle")?.addEventListener("change", (e) => {
      showAllClimateRegions = Boolean(e.target.checked);
      onSelectYear(Number(container.querySelector("#epochRangeSlider")?.value || selectedYear));
    });
    container.querySelector("#lutheriePivotsToggle")?.addEventListener('change', (e) => {
      showLutherieOverlay = Boolean(e.target.checked);
      onSelectYear(Number(container.querySelector('#epochRangeSlider')?.value || selectedYear));
    });
  }

  const epoch = getEpochByYear(selectedYear);
  const subEl = container.querySelector('#epochSubtitle');
  if (subEl) subEl.textContent = `${epoch.title} — ${epoch.subtitle}`;

  const badgeEl = container.querySelector('#epochYearBadge');
  if (badgeEl) badgeEl.textContent = String(epoch.year);

  const sliderEl = container.querySelector('#epochRangeSlider');
  if (sliderEl && Number(sliderEl.value) !== epoch.year) sliderEl.value = String(epoch.year);

  container.querySelectorAll('[data-epoch-yr], [data-pivot-yr]').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.epochYr || btn.dataset.pivotYr) === epoch.nearestEpochYear);
  });

  const activePivot = getActiveLutheriePivot(epoch.year);
  const ticksEl = container.querySelector('#pivotTicksTrack');
  const calloutEl = container.querySelector('#lutheriePivotCallout');
  if (ticksEl) ticksEl.classList.toggle('hidden', !showLutherieOverlay);
  if (calloutEl) {
    calloutEl.classList.toggle('hidden', !showLutherieOverlay);
    if (showLutherieOverlay && activePivot) {
      calloutEl.innerHTML = `<strong>Lutherie Design &amp; Material Pivot • ${activePivot.title}:</strong> <span>${activePivot.detail}</span>`;
    }
  }
  container.querySelectorAll('[data-pivot-yr]').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.pivotYr) === activePivot?.year);
  });

  drawEpochMap(container.querySelector('#epochMapCanvas'), epoch, activeRegions);

  const cardsEl = container.querySelector('#epochCardsGrid');
  if (cardsEl) {
    const regsToShow = showAllClimateRegions || activeRegions.size === 0
      ? Object.keys(REGION_COORDS)
      : Object.keys(REGION_COORDS).filter((r) => activeRegions.has(r));
    cardsEl.innerHTML = regsToShow
      .map((reg) => {
        const info = epoch.regions[reg];
        const inBuild = activeRegions.has(reg);
        const signVpd = info.vpdDelta >= 0 ? '+' : '';
        const signTemp = info.tempDelta >= 0 ? '+' : '';
        const badgeCls = info.stress >= 80 ? 'tag-warn' : 'tag-ok';
        return `
          <div class="sub-card" style="${inBuild ? 'border-color:var(--accent);' : ''}">
            <div class="sub-top">
              <strong>${inBuild ? '★ ' : ''}${reg}</strong>
              <span class="pill-tag ${badgeCls}">Stress ${info.stress}/100 • VPD ${signVpd}${info.vpdDelta.toFixed(2)} kPa (${signTemp}${info.tempDelta.toFixed(1)}°C)</span>
            </div>
            ${renderSparklineSvg(reg, epoch.year, info.stress)}
            <p class="muted" style="font-size:0.71rem;line-height:1.35;">${info.note}</p>
          </div>`;
      })
      .join('');
  }
}
