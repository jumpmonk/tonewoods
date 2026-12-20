import { renderBenchPerspective } from './viz/benchPerspective.js';
import { renderClimateEpochsView } from './viz/climateEpochsView.js';
import { fetchOriginForestWeather } from './domain/forestWeather.js';
import { getCitesTooltip } from './domain/citesInfo.js';
import { computeAcousticMetrics, relativePlateThickness } from './domain/acoustics.js';
import { filterSpecies, lonLatToWorldNorm } from './domain/spatial.js';
import { analyzeGuitarBuild } from './domain/buildAnalysis.js';
import { WORKSHOP_PRESETS, resolveWorkshop } from './domain/workshops.js';
import { SAMPLE_BUILDS, getAllBuilds, saveUserBuild, deleteUserBuild } from './domain/buildStore.js';
import { renderWorldMap } from './viz/worldMap.js';
import { renderAshbyPlot } from './viz/ashbyPlot.js';
import { renderBuildPanel } from './ui/buildPanel.js';
import { bindCanvasInteractions } from './ui/interactions.js';
import { renderInstrumentsView } from './ui/instrumentsView.js';
import { renderInfoView } from './ui/infoView.js';
import { renderWelcomeBanner, setWelcomeDismissed } from './ui/welcomeBanner.js';
import { renderSubstitutionPanel } from './viz/substitutionPanel.js';
import { renderEconomicsView } from './viz/zAxisView.js';
import { renderHumanCostPanel } from './viz/humanCostPanel.js';
import { renderCoupledBodyView } from './viz/bodyResponsePlot.js';

const DEFAULT_VIEWPORT = { centerLon: -14, centerLat: 16, zoom: 2.02 };
const initialBuilds = getAllBuilds();
const firstBuild = initialBuilds[0];

const state = {
  allSpecies: [],
  econData: null,
  climateYear: 2026,
  zView: { mode: 'asymmetry', yawDeg: -18, pitchDeg: 52 },
  speciesById: new Map(),
  selectedId: firstBuild.woods.top,
  spotlightUntil: 0,
  hoveredId: null,
  hoveredArcKey: null,
  region: 'all',
  role: 'all',
  cites: 'active_build',
  speciesSearch: '',
  speciesSort: 'default',
  basemap: 'satellite',
  showBiomes: true,
  showArcs: true,
  supplyProjection: 'map',
  showHulls: false,
  showClimateDrift: true,
  viewport: { ...DEFAULT_VIEWPORT },
  build: {
    allBuilds: initialBuilds,
    activeBuildId: firstBuild.id,
    buildName: '',
    selection: { ...firstBuild.woods },
    salvaged: { ...firstBuild.salvaged },
    freight: firstBuild.freight,
    provenance: firstBuild.provenance || 'vetted',
    workshop: { ...firstBuild.workshop },
    pickingShopOnMap: false,
    subSlot: 'backSides',
    subSameRole: true,
    lastSwapNote: null,
    bodyCfg: { archetype: 'asym_000', bracing: 'radial', topMm: 2.65, backMm: 2.40 }
  },
  mapHits: [],
  arcHits: [],
  ashbyHits: []
};

const els = {
  mapCanvas: document.getElementById('worldMapCanvas'),
  ashbyCanvas: document.getElementById('ashbyCanvas'),
  mapTooltip: document.getElementById('mapTooltip'),
  ashbyTooltip: document.getElementById('ashbyTooltip'),
  occCountBadge: document.getElementById('occCountBadge'),
  speciesList: document.getElementById('speciesList'),
  selectedCard: document.getElementById('selectedCard'),
  buildView: document.getElementById('buildView'),
  speciesView: document.getElementById('speciesView'),
  humanLedger: document.getElementById('humanLedgerPanel'),
  coupledBody: document.getElementById('coupledBodyPanel')
};

let spotlightTimer = null;
function triggerSpeciesSpotlight(id) {
  state.selectedId = id;
  state.spotlightUntil = Date.now() + 7000;
  clearTimeout(spotlightTimer);
  spotlightTimer = setTimeout(() => {
    state.spotlightUntil = 0;
    renderChartsOnly();
  }, 7050);
}

function applyBuildToState(b) {
  state.build.activeBuildId = b.id;
  state.build.buildName = b.isSample ? '' : b.name;
  state.build.selection = { ...b.woods };
  state.build.salvaged = { ...b.salvaged };
  state.build.freight = b.freight || 'sea';
  state.build.provenance = b.provenance || 'vetted';
  state.build.workshop = { ...(b.workshop || WORKSHOP_PRESETS[0]) };
  state.selectedId = b.woods.top;
}

function sortAndSearchSpecies(list) {
  const q = state.speciesSearch.trim().toLowerCase();
  const searched = q
    ? list.filter((s) => s.common_name.toLowerCase().includes(q) || s.scientific_name.toLowerCase().includes(q) || s.region.toLowerCase().includes(q))
    : [...list];

  const metricOf = (s) => computeAcousticMetrics(s.density_kg_m3, s.youngs_modulus_gpa);
  const sorters = {
    name: (a, b) => a.common_name.localeCompare(b.common_name),
    density_asc: (a, b) => a.density_kg_m3 - b.density_kg_m3,
    density_desc: (a, b) => b.density_kg_m3 - a.density_kg_m3,
    speed_desc: (a, b) => metricOf(b).soundSpeedMs - metricOf(a).soundSpeedMs,
    radiation_desc: (a, b) => metricOf(b).radiationRatio - metricOf(a).radiationRatio,
    janka_desc: (a, b) => (b.janka_n || 0) - (a.janka_n || 0),
    rotation_asc: (a, b) => (a.rotation_years || 0) - (b.rotation_years || 0)
  };
  const fn = sorters[state.speciesSort];
  return fn ? searched.sort(fn) : searched;
}

function renderDetail(filtered) {
  const listed = sortAndSearchSpecies(filtered);
  const active = listed.find((s) => s.id === state.selectedId) || listed[0] || null;
  if (active) state.selectedId = active.id;

  const ROLE_ORDER = ['soundboard', 'back_sides', 'neck', 'fingerboard_bridge', 'purfling_rosette'];
  const ROLE_TITLES = {
    soundboard: 'Soundboards & Bracing',
    back_sides: 'Back & Sides',
    neck: 'Necks',
    fingerboard_bridge: 'Fingerboard & Bridge',
    purfling_rosette: 'Purfling & Rosette'
  };
  const ROLE_SHORT = {
    soundboard: 'Top',
    back_sides: 'Back/Sides',
    neck: 'Neck',
    fingerboard_bridge: 'Fretboard/Bridge',
    purfling_rosette: 'Purfling'
  };

  const displayList =
    state.speciesSort === 'default'
      ? [...listed].sort((a, b) => {
          const ra = ROLE_ORDER.indexOf(a.role);
          const rb = ROLE_ORDER.indexOf(b.role);
          if (ra !== rb) return ra - rb;
          return a.common_name.localeCompare(b.common_name);
        })
      : listed;

  els.speciesList.innerHTML = '';
  let lastRoleHeader = null;
  for (const sp of displayList) {
    if (state.speciesSort === 'default' && sp.role !== lastRoleHeader) {
      lastRoleHeader = sp.role;
      const hdr = document.createElement('div');
      hdr.className = 'species-group-hdr';
      hdr.textContent = ROLE_TITLES[sp.role] || sp.role;
      els.speciesList.appendChild(hdr);
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `species-btn ${sp.id === state.selectedId ? 'active' : ''}`.trim();
    const m = computeAcousticMetrics(sp.density_kg_m3, sp.youngs_modulus_gpa);
    const extraRoles = (sp.compatible_roles || [sp.role]).filter((r) => r !== sp.role).map((r) => ROLE_SHORT[r] || r);
    const crossTag = extraRoles.length ? ` • +${extraRoles.join('/')}` : '';
    const subTag = state.speciesSort.startsWith('density')
      ? `${sp.density_kg_m3} kg/m³`
      : state.speciesSort === 'speed_desc'
        ? `${m.soundSpeedMs.toFixed(0)} m/s`
        : state.speciesSort === 'radiation_desc'
          ? `R=${m.radiationRatio.toFixed(1)}`
          : state.speciesSort === 'janka_desc'
            ? `${(sp.janka_n || 0).toLocaleString()} N`
            : state.speciesSort === 'rotation_asc'
              ? `${sp.rotation_years} yrs`
              : `${sp.region}${crossTag}`;
    btn.innerHTML = `<span>${sp.common_name}</span><span class="muted">${subTag}</span>`;
    btn.addEventListener('click', () => { triggerSpeciesSpotlight(sp.id); render(); });
    els.speciesList.appendChild(btn);
  }

  if (!active) {
    els.selectedCard.innerHTML = '<p class="muted">No species match current filters.</p>';
    return;
  }

  const m = computeAcousticMetrics(active.density_kg_m3, active.youngs_modulus_gpa);
  const relThick = relativePlateThickness(m.soundSpeedMs, 5196.2);

  els.selectedCard.innerHTML = `
    <strong>${active.common_name}</strong> (<em>${active.scientific_name}</em>)<br/>
    <span class="muted">${active.biome} • <span style="text-decoration:underline dotted;cursor:help;" data-tip="${getCitesTooltip(active.cites)}">CITES: ${active.cites}</span></span>
    <div class="metric-grid">
      <div class="metric-box"><span>Density (&rho;)</span><strong>${active.density_kg_m3} kg/m³</strong></div>
      <div class="metric-box"><span>Sound Speed (c)</span><strong>${m.soundSpeedMs.toFixed(0)} m/s</strong></div>
      <div class="metric-box"><span>Volume Efficiency (R)</span><strong>${m.radiationRatio.toFixed(2)}</strong></div>
      <div class="metric-box"><span>Sound Reflection (Z)</span><strong>${m.impedanceMrayl.toFixed(2)} MRayl</strong></div>
    </div>
    <p class="muted">Equal-freq thickness vs. Sitka: <strong>${relThick.toFixed(2)}x</strong> • Janka: ${active.janka_n?.toLocaleString() ?? '—'} N</p>
    <p class="muted">Humidity Shrinkage (Width / Around): ${active.radial_shrink_pct ?? '—'}% / ${active.tangential_shrink_pct ?? '—'}%</p>
    <p class="muted" style="margin-top:4px;">${active.governance_note}</p>
    <div id="liveCanopyBox" class="canopy-box">
      <div class="build-slot-top"><span>Live Forest Canopy Telemetry</span><span class="muted">Loading Open-Meteo...</span></div>
    </div>
  `;

  const pt = active.occurrences?.[0];
  if (pt) {
    const reqId = active.id;
    fetchOriginForestWeather(pt.lat, pt.lon)
      .then((w) => {
        if (state.selectedId !== reqId) return;
        const box = document.getElementById('liveCanopyBox');
        if (!box) return;
        const soilStr = w.soilMoisture != null ? `${(w.soilMoisture * 100).toFixed(0)}%` : '—';
        box.innerHTML = `
          <div class="build-slot-top">
            <span>Live Origin Canopy (${w.lat.toFixed(1)}°, ${w.lon.toFixed(1)}°)</span>
            <span class="badge">VPD ${w.vpdKpa.toFixed(2)} kPa</span>
          </div>
          <div class="canopy-metrics">
            <span>Temp: <strong>${w.tempC.toFixed(1)}°C</strong></span>
            <span>RH: <strong>${w.rhPct.toFixed(0)}%</strong></span>
            <span>Topsoil: <strong>${soilStr}</strong></span>
          </div>
          <div class="flag-item ${w.stress.cssClass}" style="margin:4px 0 0;">
            <strong>${w.stress.level} Drought Pressure:</strong> ${w.stress.summary}
          </div>`;
      })
      .catch(() => {
        const box = document.getElementById('liveCanopyBox');
        if (box) box.innerHTML = '<span class="muted">Live Open-Meteo canopy telemetry unavailable offline.</span>';
      });
  }
}

const getActiveBuildIds = () => new Set(Object.values(state.build.selection).filter((id) => id && id !== "none"));
const getFiltered = () => filterSpecies(state.allSpecies, { region: state.region, role: state.role, cites: state.cites, buildIds: getActiveBuildIds() });
const getAnalysis = () => analyzeGuitarBuild(state.build.selection, state.speciesById, {
  workshop: resolveWorkshop(state.build.workshop),
  freight: state.build.freight,
  provenance: state.build.provenance,
  salvaged: state.build.salvaged
});

function renderChartsOnly() {
  const filtered = getFiltered();
  if (state.supplyProjection === 'bench') {
    renderBenchPerspective(els.mapCanvas, getAnalysis(), resolveWorkshop(state.build.workshop));
    state.mapHits = [];
    state.arcHits = [];
  } else {
    const mapRes = renderWorldMap(els.mapCanvas, filtered, {
      selectedId: state.selectedId,
      hoveredId: state.hoveredId,
      basemap: state.basemap,
      showBiomes: state.showBiomes,
      showArcs: state.showArcs,
      hoveredArcKey: state.hoveredArcKey,
      spotlightActive: Date.now() < state.spotlightUntil,
      buildAnalysis: getAnalysis(),
      workshop: resolveWorkshop(state.build.workshop),
      viewport: state.viewport,
      onTileLoad: () => renderChartsOnly()
    });
    els.occCountBadge.textContent = `${mapRes.totalPlotted} occurrences`;
    els.mapCanvas?.classList.toggle('pick-mode', Boolean(state.build.pickingShopOnMap));
    state.mapHits = mapRes.hitTargets;
    state.arcHits = mapRes.arcHits || [];
  }
  const buildIds = getActiveBuildIds();
  const ashbySpecies = filterSpecies(state.allSpecies, { region: state.region, role: state.role, cites: state.cites === "active_build" ? "all" : state.cites, buildIds });
  state.ashbyHits = renderAshbyPlot(els.ashbyCanvas, ashbySpecies, state.selectedId, state.hoveredId, buildIds, { showHulls: state.showHulls, showClimateDrift: state.showClimateDrift, climateYear: state.climateYear });
  const acSlider = document.getElementById('acousticEpochSlider');
  const acBadge = document.getElementById('acousticEpochBadge');
  if (acSlider && Number(acSlider.value) !== state.climateYear) acSlider.value = String(state.climateYear);
  if (acBadge) acBadge.textContent = String(state.climateYear);
}

let pulseTimer = null;
function pulseMainPanels(note = '') {
  state.build.pulseNote = note;
  document.querySelectorAll('.primary-panel').forEach((el) => {
    el.classList.remove('impact-pulse');
    void el.offsetWidth;
    el.classList.add('impact-pulse');
  });
  clearTimeout(pulseTimer);
  pulseTimer = setTimeout(() => {
    state.build.pulseNote = '';
    renderBuildContextBars(getAnalysis());
  }, 1800);
}

function renderBuildContextBars(analysis) {
  const ribbon = document.getElementById('activeBuildRibbon');
  const mobBar = document.getElementById('mobileBuildBar');
  const topSp = state.speciesById.get(state.build.selection.top);
  const backSp = state.speciesById.get(state.build.selection.backSides);
  const topLabel = topSp ? `${topSp.common_name}${state.build.salvaged.top ? ' (Salvaged)' : ''}` : 'Custom Top';
  const backLabel = backSp ? `${backSp.common_name}${state.build.salvaged.backSides ? ' (Salvaged)' : ''}` : 'Custom Back';
  const co2Str = `${analysis.minShipCo2.toFixed(2)}–${analysis.maxShipCo2.toFixed(2)} kg CO₂e`;
  const pulseHtml = state.build.pulseNote
    ? `<span class="pulse-pill">${state.build.pulseNote}</span>`
    : '<button type="button" id="ribbonFocusBuildBtn" class="mini-btn ribbon-hint">Live-linked to Guitar Build panel &rarr;</button>';

  if (ribbon) {
    ribbon.innerHTML = `
      <div class="ribbon-left">
        <span class="ribbon-tag">Active Build</span>
        <strong>${topLabel} / ${backLabel}</strong>
        <span class="ribbon-metrics">&bull; ${co2Str} &bull; ${analysis.maxRotation} yr regrowth &bull; ${analysis.targetTopMm.toFixed(2)} mm top</span>
      </div>
      <div class="ribbon-right">
        ${pulseHtml}
        <button type="button" id="ribbonEditBuildBtn" class="mini-btn mobile-only-btn">Edit Build &darr;</button>
      </div>
    `;
    const focusBuildPanel = () => {
      document.getElementById('tabBuildBtn')?.click();
      const sidebar = document.getElementById('detailSidebar');
      if (sidebar) {
        sidebar.scrollIntoView({ behavior: 'smooth', block: 'start' });
        sidebar.classList.remove('sidebar-highlight');
        void sidebar.offsetWidth;
        sidebar.classList.add('sidebar-highlight');
      }
    };
    ribbon.querySelector('#ribbonEditBuildBtn')?.addEventListener('click', focusBuildPanel);
    ribbon.querySelector('#ribbonFocusBuildBtn')?.addEventListener('click', focusBuildPanel);
  }

  if (mobBar) {
    mobBar.innerHTML = `
      <div class="mob-bar-info">
        <strong>${topSp?.common_name || 'Custom'} / ${backSp?.common_name || 'Build'}</strong>
        <span>${co2Str} &bull; ${analysis.maxRotation} yr debt</span>
      </div>
      <div class="mob-bar-actions">
        <button type="button" id="mobJumpMapBtn" class="mini-btn">Map &uarr;</button>
        <button type="button" id="mobJumpBuildBtn" class="mini-btn active-pick">Edit Build &darr;</button>
      </div>
    `;
    mobBar.querySelector('#mobJumpMapBtn')?.addEventListener('click', () => {
      document.querySelector('.workspace')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    mobBar.querySelector('#mobJumpBuildBtn')?.addEventListener('click', () => {
      document.getElementById('tabBuildBtn')?.click();
      document.getElementById('detailSidebar')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
}

function render() {
  const currentAnalysis = getAnalysis();
  renderBuildContextBars(currentAnalysis);
  renderBuildPanel(els.buildView, state.allSpecies, state.build, currentAnalysis, {
    onSelectBuild: (id) => {
      const found = state.build.allBuilds.find((b) => b.id === id);
      if (found) { applyBuildToState(found); pulseMainPanels(`Loaded ${found.name}`); render(); }
    },
    onNameInput: (val) => { state.build.buildName = val; },
    onSaveBuild: () => {
      const current = state.build.allBuilds.find((b) => b.id === state.build.activeBuildId);
      const saved = saveUserBuild({
        id: current && !current.isSample ? current.id : null,
        name: state.build.buildName,
        woods: state.build.selection,
        salvaged: state.build.salvaged,
        freight: state.build.freight,
        provenance: state.build.provenance,
        workshop: state.build.workshop
      });
      state.build.allBuilds = getAllBuilds();
      state.build.activeBuildId = saved.id;
      render();
    },
    onDeleteBuild: () => {
      deleteUserBuild(state.build.activeBuildId);
      state.build.allBuilds = getAllBuilds();
      applyBuildToState(SAMPLE_BUILDS[0]);
      render();
    },
    onSlotChange: (slot, id) => { state.build.selection[slot] = id; if (id !== 'none') state.selectedId = id; pulseMainPanels('Updated wood selection'); render(); },
    onSalvageChange: (slot, val) => { state.build.salvaged[slot] = val; pulseMainPanels(val ? 'Marked salvaged (0 yr debt)' : 'Marked newly harvested'); render(); },
    onFreightChange: (mode) => { state.build.freight = mode; pulseMainPanels(`Switched to ${mode.toUpperCase()} freight`); render(); },
    onProvenanceChange: (prov) => { state.build.provenance = prov; pulseMainPanels(`Provenance: ${prov}`); render(); },
    onWorkshopPreset: (presetId) => {
      const found = WORKSHOP_PRESETS.find((w) => w.id === presetId) || WORKSHOP_PRESETS[0];
      state.build.workshop = { presetId: found.id, name: found.name, lat: found.lat, lon: found.lon };
      render();
    },
    onWorkshopCoords: (lat, lon) => {
      state.build.workshop = { presetId: 'custom', name: `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`, lat, lon };
      render();
    },
    onToggleMapPick: () => { state.build.pickingShopOnMap = !state.build.pickingShopOnMap; render(); }
  });
  renderHumanCostPanel(els.humanLedger, getAnalysis());
  renderSubstitutionPanel(
    document.getElementById('substitutionPanel'),
    state.allSpecies,
    state.speciesById,
    state.build,
    {
      onSelectSubSlot: (slot) => { state.build.subSlot = slot; render(); },
      onToggleSameRole: (val) => { state.build.subSameRole = val; render(); },
      onSwapWood: (slot, spId, spName) => {
        state.build.selection[slot] = spId;
        state.selectedId = spId;
        state.build.lastSwapNote = `Swapped ${spName || spId} into active build — Macro footprint & Micro physics updated in the scorecard at right.`;
        render();
      },
      onResetBuild: () => {
        const orig = state.build.allBuilds.find((b) => b.id === state.build.activeBuildId);
        if (orig) applyBuildToState(orig);
        state.build.lastSwapNote = null;
        render();
      }
    }
  );
  const selSp = state.speciesById.get(state.selectedId);
  const activeTop = selSp?.role === 'soundboard' ? selSp : state.speciesById.get(state.build.selection.top);
  const activeBack = selSp && selSp.role !== 'soundboard' ? selSp : state.speciesById.get(state.build.selection.backSides);
  renderCoupledBodyView(
    els.coupledBody,
    activeTop,
    activeBack,
    state.speciesById.get('sitka_spruce'),
    state.speciesById.get('east_indian_rosewood')
  );
  if (!pageClim?.classList.contains('hidden')) renderClimate();
  renderDetail(getFiltered());
  renderChartsOnly();
}

const bindToggle = (id, fn) => document.getElementById(id)?.addEventListener('change', (e) => fn(e.target));
bindToggle('regionFilter', (t) => { state.region = t.value; render(); });
bindToggle('roleFilter', (t) => { state.role = t.value; render(); });
bindToggle('citesFilter', (t) => { state.cites = t.value; render(); });
document.getElementById('speciesSearchInp')?.addEventListener('input', (e) => { state.speciesSearch = e.target.value; renderDetail(getFiltered()); });
document.getElementById('speciesSortSel')?.addEventListener('change', (e) => { state.speciesSort = e.target.value; renderDetail(getFiltered()); });
bindToggle('biomeToggle', (t) => { state.showBiomes = t.checked; renderChartsOnly(); });
bindToggle('arcsToggle', (t) => { state.showArcs = t.checked; renderChartsOnly(); });
bindToggle('hullsToggle', (t) => { state.showHulls = t.checked; renderChartsOnly(); });
document.getElementById('acousticEpochSlider')?.addEventListener('input', (e) => {
  stopClimateAnim();
  state.climateYear = Number(e.target.value);
  renderChartsOnly();
});
bindToggle('climateToggle', (t) => { state.showClimateDrift = t.checked; document.getElementById('acousticEpochWrap')?.classList.toggle('hidden', !t.checked); if (!t.checked) stopClimateAnim(); renderChartsOnly(); });

const satBtn = document.getElementById('baseSatBtn');
const topoBtn = document.getElementById('baseTopoBtn');
satBtn?.addEventListener('click', () => { state.basemap = 'satellite'; satBtn.classList.add('active'); topoBtn?.classList.remove('active'); renderChartsOnly(); });
topoBtn?.addEventListener('click', () => { state.basemap = 'topo'; topoBtn.classList.add('active'); satBtn?.classList.remove('active'); renderChartsOnly(); });
document.getElementById('projMapBtn')?.addEventListener('click', () => {
  state.supplyProjection = 'map';
  document.getElementById('projMapBtn')?.classList.add('active');
  document.getElementById('projBenchBtn')?.classList.remove('active');
  document.getElementById('topFiltersBar')?.classList.remove('hidden');
  renderChartsOnly();
});
document.getElementById('projBenchBtn')?.addEventListener('click', () => {
  state.supplyProjection = 'bench';
  document.getElementById('projBenchBtn')?.classList.add('active');
  document.getElementById('projMapBtn')?.classList.remove('active');
  document.getElementById('topFiltersBar')?.classList.add('hidden');
  renderChartsOnly();
});
document.getElementById('zoomInMapBtn')?.addEventListener('click', () => { state.viewport.zoom = Math.min(5.5, state.viewport.zoom + 0.45); renderChartsOnly(); });
document.getElementById('zoomOutMapBtn')?.addEventListener('click', () => { state.viewport.zoom = Math.max(1.1, state.viewport.zoom - 0.45); renderChartsOnly(); });
document.getElementById('resetMapBtn')?.addEventListener('click', () => { state.viewport = { ...DEFAULT_VIEWPORT }; renderChartsOnly(); });
document.getElementById('fitBuildMapBtn')?.addEventListener('click', () => {
  const analysis = getAnalysis();
  const shop = resolveWorkshop(state.build.workshop);
  const pts = [{ lat: shop.lat, lon: shop.lon }];
  for (const item of analysis.items) {
    for (const p of item.points || []) pts.push(p);
  }
  const norms = pts.map((p) => lonLatToWorldNorm(p.lon, p.lat));
  const minX = Math.min(...norms.map((n) => n.x));
  const maxX = Math.max(...norms.map((n) => n.x));
  const minY = Math.min(...norms.map((n) => n.y));
  const maxY = Math.max(...norms.map((n) => n.y));

  const rect = els.mapCanvas?.getBoundingClientRect();
  const cw = Math.max(800, rect?.width || 1280);
  const ch = Math.max(320, rect?.height || 520);

  const spanX = Math.max(0.06, maxX - minX);
  const spanY = Math.max(0.05, maxY - minY);
  const zoomX = Math.log2((cw * 0.82) / (256 * spanX));
  const zoomY = Math.log2((ch * 0.78) / (256 * spanY));
  const zoom = Math.max(2.05, Math.min(5.2, Math.min(zoomX, zoomY)));

  const midX = (minX + maxX) * 0.5;
  const midY = (minY + maxY) * 0.5;
  const centerLon = midX * 360 - 180;
  const n = Math.PI - 2 * Math.PI * midY;
  const centerLat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));

  state.viewport = { centerLon, centerLat, zoom };
  renderChartsOnly();
});

const tabBuild = document.getElementById('tabBuildBtn');
const tabSpec = document.getElementById('tabSpeciesBtn');
tabBuild?.addEventListener('click', () => { tabBuild.classList.add('active'); tabSpec?.classList.remove('active'); els.buildView?.classList.remove('hidden'); els.speciesView?.classList.add('hidden'); });
tabSpec?.addEventListener('click', () => { tabSpec.classList.add('active'); tabBuild?.classList.remove('active'); els.speciesView?.classList.remove('hidden'); els.buildView?.classList.add('hidden'); });

bindCanvasInteractions(els, state, render, renderChartsOnly, (lat, lon) => {
  state.build.pickingShopOnMap = false;
  state.build.workshop = { presetId: 'custom', name: `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`, lat, lon };
  render();
});


const navEco = document.getElementById('navEcologyBtn');
const navAco = document.getElementById('navAcousticBtn');
const navClim = document.getElementById('navClimateBtn');
const navEco3 = document.getElementById('navEconBtn');
const navBen = document.getElementById('navBenchBtn');
const navInf = document.getElementById('navInfoBtn');
const pageClim = document.getElementById('pageClimate');
const pageEco3 = document.getElementById('pageEconomics');
const pageEco = document.getElementById('pageEcology');
const pageAco = document.getElementById('pageAcoustic');
const pageBen = document.getElementById('pageBench');
const pageInf = document.getElementById('pageInfo');

const CHAPTER_ORDER = [
  {
    id: 'ecology',
    num: 1,
    lens: 'Macro',
    title: 'Supply Chain & Biomes',
    teaser: 'Global port routing, Builder’s Bench perspective, and ecological toll ledger.'
  },
  {
    id: 'climate',
    num: 2,
    lens: 'Macro',
    title: 'Climate Epochs (1685–2026)',
    teaser: '340 years of Little Ice Age cooling, industrial logging, and drought stress.'
  },
  {
    id: 'economics',
    num: 3,
    lens: 'Macro',
    title: 'Global Asymmetry & History',
    teaser: 'Certified forest ownership vs. CITES extraction and 300-year lutherie pricing.'
  },
  {
    id: 'acoustic',
    num: 4,
    lens: 'Micro',
    title: 'Wood Physics & Graduation',
    teaser: 'Weight vs. wave-speed acoustic map, climate drift vectors, and plate thickness.'
  },
  {
    id: 'bench',
    num: 5,
    lens: 'Synthesis',
    title: 'Bench Case Studies & Substitutions',
    teaser: 'Real Portland guitar builds and lower-impact acoustic-twin substitutions.'
  },
  {
    id: 'info',
    num: 6,
    lens: 'Reference',
    title: 'CITES Treaties & Data Sources',
    teaser: 'Appendix I/II legal thresholds, GBIF methodology, and wood physics citations.'
  }
];

function renderNextChapterBar(page) {
  const slot = document.getElementById('nextChapterSlot');
  if (!slot) return;
  const idx = Math.max(0, CHAPTER_ORDER.findIndex((c) => c.id === page));
  const cur = CHAPTER_ORDER[idx];
  const prev = CHAPTER_ORDER[(idx - 1 + CHAPTER_ORDER.length) % CHAPTER_ORDER.length];
  const next = CHAPTER_ORDER[(idx + 1) % CHAPTER_ORDER.length];

  const optionsHtml = CHAPTER_ORDER.map(
    (c) => `<option value="${c.id}" ${c.id === cur.id ? 'selected' : ''}>${c.num}/6 • ${c.lens}: ${c.title}</option>`
  ).join('');

  slot.innerHTML = `
    <div class="next-chapter-card compact-story-bar">
      <button type="button" class="nav-pill story-nav-btn" data-jump-page="${prev.id}" title="Previous: ${prev.title}">
        &larr; ${prev.title}
      </button>
      <div class="story-center">
        <select id="bottomChapterSelect" class="story-select" aria-label="Jump to Chapter">
          ${optionsHtml}
        </select>
        <span class="story-teaser">${cur.teaser}</span>
      </div>
      <button type="button" class="nav-pill active story-nav-btn" data-jump-page="${next.id}" title="Next: ${next.title}">
        Next: ${next.title} &rarr;
      </button>
    </div>
  `;

  slot.querySelector('#bottomChapterSelect')?.addEventListener('change', (e) => {
    const target = e.target.value;
    setActivePage(target);
    if (target === 'climate') startClimateSweep();
    if (target === 'acoustic' && state.showClimateDrift) startClimateSweep();
    document.querySelector('.primary-panel:not(.hidden)')?.scrollTo({ top: 0, behavior: 'smooth' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-jump-page]');
  if (!btn) return;
  const target = btn.getAttribute('data-jump-page');
  if (!target) return;
  setActivePage(target);
  if (target === 'climate') startClimateSweep();
  if (target === 'acoustic' && state.showClimateDrift) startClimateSweep();
  document.querySelector('.primary-panel:not(.hidden)')?.scrollTo({ top: 0, behavior: 'smooth' });
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

function setActivePage(page) {
  navEco?.classList.toggle('active', page === 'ecology');
  navClim?.classList.toggle('active', page === 'climate');
  navAco?.classList.toggle('active', page === 'acoustic');
  navEco3?.classList.toggle('active', page === 'economics');
  navBen?.classList.toggle('active', page === 'bench');
  navInf?.classList.toggle('active', page === 'info');
  const mobSel = document.getElementById('mobilePageSelect');
  if (mobSel && mobSel.value !== page) mobSel.value = page;
  renderNextChapterBar(page);
  pageEco?.classList.toggle('hidden', page !== 'ecology');
  pageClim?.classList.toggle('hidden', page !== 'climate');
  pageAco?.classList.toggle('hidden', page !== 'acoustic');
  pageEco3?.classList.toggle('hidden', page !== 'economics');
  pageBen?.classList.toggle('hidden', page !== 'bench');
  pageInf?.classList.toggle('hidden', page !== 'info');
  if (page === 'info') renderInfoView(pageInf);
  if (page === 'climate') renderClimate();
  if (page === 'economics') renderEcon();
  if (page === 'ecology' || page === 'acoustic') renderChartsOnly();
}

renderInstrumentsView(pageBen, (sampleId, targetPage = 'ecology') => {
  const found = state.build.allBuilds.find((b) => b.id === sampleId);
  if (found) {
    applyBuildToState(found);
    render();
  }
  setActivePage(targetPage);
});

navEco?.addEventListener('click', () => setActivePage('ecology'));
navAco?.addEventListener('click', () => {
  setActivePage('acoustic');
  if (state.showClimateDrift) startClimateSweep();
});
function renderEcon() {
  renderEconomicsView(pageEco3, state.econData, state.zView, (patch) => {
    Object.assign(state.zView, patch);
    renderEcon();
  });
}

let climateAnimId = null;
function stopClimateAnim() {
  if (climateAnimId !== null) {
    cancelAnimationFrame(climateAnimId);
    climateAnimId = null;
  }
}

function renderClimate() {
  renderClimateEpochsView(pageClim, state.climateYear, getAnalysis(), (yr) => {
    stopClimateAnim();
    state.climateYear = yr;
    renderClimate();
  });
}

function startClimateSweep() {
  stopClimateAnim();
  const startYr = 1685;
  const endYr = 2026;
  const durationMs = 3000;
  const t0 = performance.now();
  state.climateYear = startYr;
  renderClimate();

  const step = (now) => {
    const p = Math.min(1, (now - t0) / durationMs);
    const eased = 1 - (1 - p) ** 2;
    state.climateYear = Math.round(startYr + (endYr - startYr) * eased);
    if (!pageClim?.classList.contains('hidden')) renderClimate();
    if (!pageAco?.classList.contains('hidden')) renderChartsOnly();
    if (p < 1) {
      climateAnimId = requestAnimationFrame(step);
    } else {
      climateAnimId = null;
    }
  };
  climateAnimId = requestAnimationFrame(step);
}

navClim?.addEventListener('click', () => {
  setActivePage('climate');
  startClimateSweep();
});
navEco3?.addEventListener('click', () => setActivePage('economics'));
navBen?.addEventListener('click', () => setActivePage('bench'));
navInf?.addEventListener('click', () => setActivePage('info'));
document.getElementById('mobilePageSelect')?.addEventListener('change', (e) => setActivePage(e.target.value));
document.getElementById('mobileIntroBtn')?.addEventListener('click', () => {
  setWelcomeDismissed(false);
  syncWelcome();
});

const welcomeSlot = document.getElementById('welcomeBannerSlot');
const syncWelcome = () => renderWelcomeBanner(welcomeSlot, setActivePage, syncWelcome);
syncWelcome();
document.getElementById('openIntroBtn')?.addEventListener('click', () => {
  setWelcomeDismissed(false);
  syncWelcome();
});

async function init() {
  const [res, econRes] = await Promise.all([fetch('./data/processed/tonewoods.json'), fetch('./data/processed/economics.json')]);
  const json = await res.json();
  state.econData = await econRes.json();
  state.allSpecies = Array.isArray(json.species) ? json.species : [];
  state.speciesById = new Map(state.allSpecies.map((s) => [s.id, s]));
  if (els.citesFilter) els.citesFilter.value = state.cites;
  render();
}

function updateTopbarNavMode() {
  const topbar = document.querySelector('.topbar');
  const titleEl = topbar?.querySelector('h1');
  const navEl = topbar?.querySelector('.lens-nav');
  if (!topbar || !titleEl || !navEl) return;
  if (window.innerWidth < 900) {
    topbar.classList.add('compact-nav');
    return;
  }
  topbar.classList.remove('compact-nav');
  const needed = titleEl.offsetWidth + navEl.scrollWidth + 36;
  if (needed > topbar.clientWidth) {
    topbar.classList.add('compact-nav');
  }
}
updateTopbarNavMode();
window.addEventListener('resize', updateTopbarNavMode);

renderNextChapterBar('ecology');
document.getElementById('copyAtlasUrlBtn')?.addEventListener('click', async (e) => {
  try {
    await navigator.clipboard.writeText(window.location.href);
    e.target.textContent = 'Link Copied ✓';
  } catch {
    e.target.textContent = window.location.href;
  }
});
document.getElementById('bypassPhoneGuardBtn')?.addEventListener('click', () => {
  document.body.classList.add('allow-phone-view');
});

init();
