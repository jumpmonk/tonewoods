import { drawIsoMap } from './isoMapDraw.js';
import { drawTufteEconomics } from './tufteTiers.js';

const CAMERA_PRESETS = {
  global: { label: 'Global View', centerLon: 12, centerLat: 12, scale: 2.25, yawDeg: -14, pitchDeg: 52 },
  americas: { label: 'Americas', centerLon: -82, centerLat: 10, scale: 3.5, yawDeg: -10, pitchDeg: 52 },
  europe_africa: { label: 'Europe & Africa', centerLon: 16, centerLat: 18, scale: 3.4, yawDeg: -12, pitchDeg: 52 },
  asia_oceania: { label: 'Asia & Oceania', centerLon: 112, centerLat: 4, scale: 3.2, yawDeg: -14, pitchDeg: 52 }
};

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

export function renderEconomicsView(container, econData, viewState, onUpdate) {
  if (!container || !econData?.countries?.length) return;

  const { mode = 'asymmetry', camera = 'global' } = viewState;
  const camOpts = Object.entries(CAMERA_PRESETS)
    .map(([k, v]) => `<option value="${k}" ${camera === k ? 'selected' : ''}>${v.label}</option>`)
    .join('');

  container.innerHTML = [
    '<div class="panel-head"><div>',
    '<h2>Global Imbalance: Who Owns Guitars vs. Where the Wood Is Cut (34 Nations)</h2>',
    '<p class="muted">Hover or click any vertical column to inspect national per-capita ownership, CITES wood exports &amp; forest loss</p>',
    '</div><div class="map-controls"><div class="seg-group">',
    `<button type="button" class="seg-btn ${mode === 'asymmetry' ? 'active' : ''}" data-zmode="asymmetry">Stacked Demand vs. CITES</button>`,
    `<button type="button" class="seg-btn ${mode === 'per_capita' ? 'active' : ''}" data-zmode="per_capita">Total Guitars / 1k</button>`,
    `<button type="button" class="seg-btn ${mode === 'forest' ? 'active' : ''}" data-zmode="forest">Primary Forest Loss</button>`,
    `</div><select id="zCamSel" title="Focus Region">${camOpts}</select></div></div>`,
    '<div class="canvas-wrap"><canvas id="zAxisCanvas" width="1040" height="385"></canvas><div id="zTooltip" class="chart-tooltip hidden"></div></div>',
    '<div class="legend-row">',
    '<span class="leg-item"><i style="background:#38bdf8"></i>Total Guitars (/1k pop)</span>',
    '<span class="leg-item"><i style="background:#f59e0b"></i>Hand-Built Boutique Cap (/100k pop)</span>',
    '<span class="leg-item"><i style="background:#ef4444"></i>CITES Tonewood Exports / Forest Loss</span>',
    '<span class="leg-item"><i style="background:#10b981"></i>Shaded Polygons = Primary Tonewood Forest Biomes</span>',
    '</div>',
    '<div id="zCountryStrip" class="country-strip"></div>',
    '<div id="tufteTiersPanel" class="human-ledger"></div>'
  ].join('');

  const canvas = container.querySelector('#zAxisCanvas');
  const tooltip = container.querySelector('#zTooltip');
  const stripEl = container.querySelector('#zCountryStrip');
  let hitTargets = [];

  const updateStrip = (c) => {
    if (!stripEl || !c) return;
    stripEl.innerHTML = `<strong>${c.name} (${c.iso3})</strong><span>Pop: <strong>${c.pop_millions}M</strong></span><span>GDP/cap: <strong>$${c.gdp_per_capita_usd.toLocaleString()}</strong></span><span>Total Guitars: <strong>${c.guitars_per_1k_pop}/1k</strong></span><span>Hand-Built Boutique: <strong>${c.handbuilt_per_100k_pop}/100k</strong></span><span>CITES Export: <strong>${c.cites_tonewood_export_m3} m³/yr</strong></span><span>Forest Loss: <strong>${c.primary_forest_loss_kha_yr} kha/yr</strong></span>`;
  };

  const redrawMapOnly = () => {
    const cam = CAMERA_PRESETS[viewState.camera] || CAMERA_PRESETS.global;
    const activeIso = viewState.hoveredIso || viewState.selectedIso || 'USA';
    const activeC = econData.countries.find((c) => c.iso3 === activeIso) || econData.countries[0];
    updateStrip(activeC);
    hitTargets = drawIsoMap(canvas, econData.countries, { ...cam, mode: viewState.mode, activeIso: activeC.iso3 });
  };

  redrawMapOnly();
  drawTufteEconomics(container.querySelector('#tufteTiersPanel'), econData.instrument_tiers || []);

  container.querySelectorAll('[data-zmode]').forEach((btn) => {
    btn.addEventListener('click', () => onUpdate({ mode: btn.dataset.zmode }));
  });
  container.querySelector('#zCamSel')?.addEventListener('change', (e) => onUpdate({ camera: e.target.value }));

  canvas?.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const sx = (e.clientX - rect.left) * (canvas.width / rect.width);
    const sy = (e.clientY - rect.top) * (canvas.height / rect.height);
    let nearest = null;
    let best = 13;
    for (const h of hitTargets) {
      const d = distToSegment(sx, sy, h.topX, h.topY, h.botX, h.botY);
      if (d < best) {
        best = d;
        nearest = h;
      }
    }
    if (nearest) {
      canvas.style.cursor = 'pointer';
      if (viewState.hoveredIso !== nearest.country.iso3) {
        viewState.hoveredIso = nearest.country.iso3;
        redrawMapOnly();
      }
      if (tooltip) {
        const c = nearest.country;
        tooltip.innerHTML = `<strong>${c.name}</strong><br/>Total: ${c.guitars_per_1k_pop}/1k • Boutique: ${c.handbuilt_per_100k_pop}/100k<br/>CITES Export: ${c.cites_tonewood_export_m3} m³ • Loss: ${c.primary_forest_loss_kha_yr} kha/yr`;
        tooltip.style.left = `${Math.min(rect.width - 225, e.clientX - rect.left + 14)}px`;
        tooltip.style.top = `${Math.max(8, e.clientY - rect.top - 14)}px`;
        tooltip.classList.remove('hidden');
      }
    } else {
      canvas.style.cursor = 'default';
      if (viewState.hoveredIso !== null) {
        viewState.hoveredIso = null;
        redrawMapOnly();
      }
      tooltip?.classList.add('hidden');
    }
  });

  canvas?.addEventListener('mouseleave', () => {
    tooltip?.classList.add('hidden');
    if (viewState.hoveredIso !== null) {
      viewState.hoveredIso = null;
      redrawMapOnly();
    }
  });

  canvas?.addEventListener('click', () => {
    if (viewState.hoveredIso) {
      viewState.selectedIso = viewState.hoveredIso;
      redrawMapOnly();
    }
  });
}
