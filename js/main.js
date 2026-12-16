import { computeAcousticMetrics, relativePlateThickness } from './domain/acoustics.js';
import { filterSpecies } from './domain/spatial.js';
import { renderWorldMap } from './viz/worldMap.js';
import { renderAshbyPlot } from './viz/ashbyPlot.js';

const DEFAULT_VIEWPORT = { centerLon: 10, centerLat: 10, zoom: 1.5 };

const state = {
  allSpecies: [],
  selectedId: 'sitka_spruce',
  hoveredId: null,
  region: 'all',
  role: 'all',
  cites: 'all',
  basemap: 'satellite',
  showBiomes: true,
  viewport: { ...DEFAULT_VIEWPORT },
  mapHits: [],
  ashbyHits: []
};

const mapCanvas = document.getElementById('worldMapCanvas');
const ashbyCanvas = document.getElementById('ashbyCanvas');
const mapTooltip = document.getElementById('mapTooltip');
const ashbyTooltip = document.getElementById('ashbyTooltip');
const occCountBadge = document.getElementById('occCountBadge');
const speciesListEl = document.getElementById('speciesList');
const selectedCardEl = document.getElementById('selectedCard');

function renderDetail(filtered) {
  const active = filtered.find((s) => s.id === state.selectedId) || filtered[0] || null;
  if (active) state.selectedId = active.id;

  speciesListEl.innerHTML = '';
  for (const sp of filtered) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `species-btn ${sp.id === state.selectedId ? 'active' : ''}`.trim();
    btn.innerHTML = `<span>${sp.common_name}</span><span class="muted">${sp.region}</span>`;
    btn.addEventListener('click', () => {
      state.selectedId = sp.id;
      render();
    });
    btn.addEventListener('mouseenter', () => {
      state.hoveredId = sp.id;
      renderChartsOnly();
    });
    btn.addEventListener('mouseleave', () => {
      state.hoveredId = null;
      renderChartsOnly();
    });
    speciesListEl.appendChild(btn);
  }

  if (!active) {
    selectedCardEl.innerHTML = '<p class="muted">No species match current filters.</p>';
    return;
  }

  const m = computeAcousticMetrics(active.density_kg_m3, active.youngs_modulus_gpa);
  const sitkaSpeed = 5196.2;
  const relThick = relativePlateThickness(m.soundSpeedMs, sitkaSpeed);

  selectedCardEl.innerHTML = `
    <strong>${active.common_name}</strong> (<em>${active.scientific_name}</em>)<br/>
    <span class="muted">${active.biome} • CITES: ${active.cites}</span>
    <div class="metric-grid">
      <div class="metric-box"><span>Density (&rho;)</span><strong>${active.density_kg_m3} kg/m³</strong></div>
      <div class="metric-box"><span>Sound Speed (c)</span><strong>${m.soundSpeedMs.toFixed(0)} m/s</strong></div>
      <div class="metric-box"><span>Radiation Ratio (R)</span><strong>${m.radiationRatio.toFixed(2)}</strong></div>
      <div class="metric-box"><span>Impedance (Z)</span><strong>${m.impedanceMrayl.toFixed(2)} MRayl</strong></div>
    </div>
    <p class="muted">Equal-freq thickness vs. Sitka: <strong>${relThick.toFixed(2)}x</strong> • Janka: ${active.janka_n?.toLocaleString() ?? "—"} N</p>
    <p class="muted">Shrinkage (Rad / Tan): ${active.radial_shrink_pct ?? "—"}% / ${active.tangential_shrink_pct ?? "—"}% • tan(&delta;): ${active.damping_tan_delta}</p>
    <p class="muted" style="margin-top:6px;">Source: ${active.source_citation}</p>
  `;
}

function getFiltered() {
  return filterSpecies(state.allSpecies, {
    region: state.region,
    role: state.role,
    cites: state.cites
  });
}

function renderChartsOnly() {
  const filtered = getFiltered();
  const mapRes = renderWorldMap(mapCanvas, filtered, {
    selectedId: state.selectedId,
    hoveredId: state.hoveredId,
    basemap: state.basemap,
    showBiomes: state.showBiomes,
    viewport: state.viewport,
    onTileLoad: () => renderChartsOnly()
  });
  occCountBadge.textContent = `${mapRes.totalPlotted} occurrences`;
  state.mapHits = mapRes.hitTargets;
  state.ashbyHits = renderAshbyPlot(ashbyCanvas, filtered, state.selectedId, state.hoveredId);
}

function render() {
  const filtered = getFiltered();
  renderDetail(filtered);
  renderChartsOnly();
}

['regionFilter', 'roleFilter', 'citesFilter'].forEach((id) => {
  document.getElementById(id)?.addEventListener('change', (e) => {
    if (id === 'regionFilter') state.region = e.target.value;
    if (id === 'roleFilter') state.role = e.target.value;
    if (id === 'citesFilter') state.cites = e.target.value;
    render();
  });
});

const satBtn = document.getElementById('baseSatBtn');
const topoBtn = document.getElementById('baseTopoBtn');
satBtn?.addEventListener('click', () => {
  state.basemap = 'satellite';
  satBtn.classList.add('active');
  topoBtn?.classList.remove('active');
  renderChartsOnly();
});
topoBtn?.addEventListener('click', () => {
  state.basemap = 'topo';
  topoBtn.classList.add('active');
  satBtn?.classList.remove('active');
  renderChartsOnly();
});
document.getElementById('biomeToggle')?.addEventListener('change', (e) => {
  state.showBiomes = Boolean(e.target.checked);
  renderChartsOnly();
});
document.getElementById('resetMapBtn')?.addEventListener('click', () => {
  state.viewport = { ...DEFAULT_VIEWPORT };
  renderChartsOnly();
});

let dragging = false;
let dragStart = { x: 0, y: 0, lon: 0, lat: 0 };

mapCanvas?.addEventListener('mousedown', (e) => {
  dragging = true;
  dragStart = {
    x: e.clientX,
    y: e.clientY,
    lon: state.viewport.centerLon,
    lat: state.viewport.centerLat
  };
});

window.addEventListener('mouseup', () => {
  dragging = false;
});

window.addEventListener('mousemove', (e) => {
  if (!dragging) return;
  const rect = mapCanvas.getBoundingClientRect();
  const dx = (e.clientX - dragStart.x) * (mapCanvas.width / rect.width);
  const dy = (e.clientY - dragStart.y) * (mapCanvas.height / rect.height);
  const degPerPx = 360 / (256 * 2 ** state.viewport.zoom);
  state.viewport.centerLon = Math.max(-180, Math.min(180, dragStart.lon - dx * degPerPx));
  state.viewport.centerLat = Math.max(-68, Math.min(72, dragStart.lat + dy * degPerPx * 0.72));
  renderChartsOnly();
});

mapCanvas?.addEventListener('wheel', (e) => {
  e.preventDefault();
  const delta = e.deltaY < 0 ? 0.35 : -0.35;
  state.viewport.zoom = Math.max(1.1, Math.min(5.5, state.viewport.zoom + delta));
  renderChartsOnly();
}, { passive: false });

mapCanvas?.addEventListener('mousemove', (e) => {
  if (dragging) {
    mapTooltip?.classList.add('hidden');
    return;
  }
  const rect = mapCanvas.getBoundingClientRect();
  const sx = (e.clientX - rect.left) * (mapCanvas.width / rect.width);
  const sy = (e.clientY - rect.top) * (mapCanvas.height / rect.height);

  let nearest = null;
  let bestDist = 11;
  for (const h of state.mapHits) {
    const d = Math.hypot(h.x - sx, h.y - sy);
    if (d < bestDist) {
      bestDist = d;
      nearest = h;
    }
  }

  if (nearest) {
    if (state.hoveredId !== nearest.id) {
      state.hoveredId = nearest.id;
      renderChartsOnly();
    }
    if (mapTooltip) {
      mapTooltip.innerHTML = `<strong>${nearest.commonName}</strong><br/><em>${nearest.scientificName}</em><br/>${nearest.biome}<br/>${nearest.lat.toFixed(2)}°, ${nearest.lon.toFixed(2)}° • CITES: ${nearest.cites}`;
      mapTooltip.style.left = `${Math.min(rect.width - 210, e.clientX - rect.left + 12)}px`;
      mapTooltip.style.top = `${Math.max(8, e.clientY - rect.top - 12)}px`;
      mapTooltip.classList.remove('hidden');
    }
  } else {
    if (state.hoveredId !== null) {
      state.hoveredId = null;
      renderChartsOnly();
    }
    mapTooltip?.classList.add('hidden');
  }
});

mapCanvas?.addEventListener('click', (e) => {
  const rect = mapCanvas.getBoundingClientRect();
  const sx = (e.clientX - rect.left) * (mapCanvas.width / rect.width);
  const sy = (e.clientY - rect.top) * (mapCanvas.height / rect.height);
  for (const h of state.mapHits) {
    if (Math.hypot(h.x - sx, h.y - sy) <= 11) {
      state.selectedId = h.id;
      render();
      break;
    }
  }
});

ashbyCanvas?.addEventListener('mousemove', (e) => {
  const rect = ashbyCanvas.getBoundingClientRect();
  const sx = (e.clientX - rect.left) * (ashbyCanvas.width / rect.width);
  const sy = (e.clientY - rect.top) * (ashbyCanvas.height / rect.height);

  let nearest = null;
  let bestDist = 14;
  for (const h of state.ashbyHits) {
    const d = Math.hypot(h.x - sx, h.y - sy);
    if (d < bestDist) {
      bestDist = d;
      nearest = h;
    }
  }

  if (nearest) {
    if (state.hoveredId !== nearest.id) {
      state.hoveredId = nearest.id;
      renderChartsOnly();
    }
    if (ashbyTooltip) {
      ashbyTooltip.innerHTML = `<strong>${nearest.commonName}</strong><br/>&rho;: ${nearest.density} kg/m³ • c: ${nearest.metrics.soundSpeedMs.toFixed(0)} m/s<br/>R: ${nearest.metrics.radiationRatio.toFixed(2)} • Z: ${nearest.metrics.impedanceMrayl.toFixed(2)} MRayl`;
      ashbyTooltip.style.left = `${Math.min(rect.width - 210, e.clientX - rect.left + 12)}px`;
      ashbyTooltip.style.top = `${Math.max(8, e.clientY - rect.top - 12)}px`;
      ashbyTooltip.classList.remove('hidden');
    }
  } else {
    if (state.hoveredId !== null) {
      state.hoveredId = null;
      renderChartsOnly();
    }
    ashbyTooltip?.classList.add('hidden');
  }
});

ashbyCanvas?.addEventListener('mouseleave', () => {
  ashbyTooltip?.classList.add('hidden');
  if (state.hoveredId !== null) {
    state.hoveredId = null;
    renderChartsOnly();
  }
});

ashbyCanvas?.addEventListener('click', (e) => {
  const rect = ashbyCanvas.getBoundingClientRect();
  const sx = (e.clientX - rect.left) * (ashbyCanvas.width / rect.width);
  const sy = (e.clientY - rect.top) * (ashbyCanvas.height / rect.height);
  for (const hit of state.ashbyHits) {
    if (Math.hypot(hit.x - sx, hit.y - sy) <= 14) {
      state.selectedId = hit.id;
      render();
      break;
    }
  }
});

async function init() {
  const res = await fetch('./data/processed/tonewoods.json');
  const json = await res.json();
  state.allSpecies = json.species || [];
  render();
}

init();
