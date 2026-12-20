import { getCitesTooltip } from '../domain/citesInfo.js';
import { BUILD_SLOTS } from '../domain/buildAnalysis.js';
import { WORKSHOP_PRESETS } from '../domain/workshops.js';

const SLOT_TARGET_ROLE = {
  top: 'soundboard',
  bracing: 'soundboard',
  backSides: 'back_sides',
  neck: 'neck',
  fingerboard: 'fingerboard_bridge',
  bridge: 'fingerboard_bridge',
  binding: 'fingerboard_bridge',
  purfling: 'purfling_rosette'
};

function fmtRange(minVal, maxVal, digits = 2, suffix = '') {
  if (Math.abs(maxVal - minVal) < 0.05) return `${minVal.toFixed(digits)}${suffix}`;
  return `${minVal.toFixed(digits)}–${maxVal.toFixed(digits)}${suffix}`;
}

export function renderBuildPanel(container, allSpecies, buildState, analysis, callbacks) {
  const { allBuilds, activeBuildId, buildName, selection, freight, provenance = 'vetted', salvaged, pickingShopOnMap } = buildState;
  const workshop = buildState.workshop || WORKSHOP_PRESETS[0];
  const activeObj = allBuilds.find((b) => b.id === activeBuildId);
  const canDelete = Boolean(activeObj && !activeObj.isSample);

  const savedOpts = allBuilds
    .map((b) => `<option value="${b.id}" ${b.id === activeBuildId ? 'selected' : ''}>${b.name}</option>`)
    .join('');

  const workshopOpts = WORKSHOP_PRESETS.map(
    (w) => `<option value="${w.id}" ${workshop.presetId === w.id ? 'selected' : ''}>${w.name}</option>`
  ).join('');

  const PRIMARY_KEYS = new Set(["top", "backSides", "neck", "fingerboard"]);
  const renderSlot = (slot) => {
    const noneOpt = `<option value="none" ${!selection[slot.key] || selection[slot.key] === 'none' ? 'selected' : ''}>None</option>`;
    const targetRole = SLOT_TARGET_ROLE[slot.key];
    const sorted = [...allSpecies].sort((a, b) => a.common_name.localeCompare(b.common_name));
    const primary = sorted.filter((sp) => (sp.compatible_roles || [sp.role]).includes(targetRole));
    const secondary = sorted.filter((sp) => !(sp.compatible_roles || [sp.role]).includes(targetRole));
    const toOpt = (sp) => `<option value="${sp.id}" ${selection[slot.key] === sp.id ? 'selected' : ''}>${sp.common_name}</option>`;
    const opts =
      noneOpt +
      `<optgroup label="Primary &amp; Compatible (${slot.label})">${primary.map(toOpt).join('')}</optgroup>` +
      `<optgroup label="Other Tonewoods (A–Z)">${secondary.map(toOpt).join('')}</optgroup>`;
    const checked = salvaged[slot.key] ? 'checked' : '';
    return `
      <div class="build-slot">
        <div class="build-slot-top">
          <span>${slot.label}</span>
          <label class="salvage-lbl" title="Urban salvage / estate / reclaimed wood">
            <input type="checkbox" data-salvage="${slot.key}" ${checked} /> Salvaged
          </label>
        </div>
        <select data-slot="${slot.key}">${opts}</select>
      </div>`;
  };
  const primarySlotsHtml = BUILD_SLOTS.filter((s) => PRIMARY_KEYS.has(s.key)).map(renderSlot).join("");
  const secondarySlotsHtml = BUILD_SLOTS.filter((s) => !PRIMARY_KEYS.has(s.key)).map(renderSlot).join("");

  const citesBadges = analysis.citesFlags.length
    ? analysis.citesFlags
        .map((x) => `<div class="flag-item warn" data-tip="${getCitesTooltip(x.species.cites)}"><strong>${x.species.common_name} (${x.species.cites}):</strong> ${x.species.cites_note}</div>`)
        .join('')
    : `<div class="flag-item ok" data-tip="${getCitesTooltip('None')}">No CITES-listed species in current build.</div>`;

  const govBadges = analysis.highGovFlags.length
    ? analysis.highGovFlags
        .map((x) => `<div class="flag-item risk"><strong>${x.species.common_name}:</strong> ${x.species.governance_note}</div>`)
        .join('')
    : '<div class="flag-item ok">Low governance &amp; illegal-logging risk across build.</div>';

  container.innerHTML = `
    <div class="build-slot">
      <div class="build-live-hint">
      <span>Live Model: changes update maps, routes &amp; wood physics</span>
      <button type="button" id="jumpToMapBtn" class="mini-btn mobile-only-btn">View Map &uarr;</button>
    </div>
    <div class="build-slot-top"><span>Saved &amp; Sample Builds</span><span class="muted">${allBuilds.length} total</span></div>
      <select id="savedBuildSelect">${savedOpts}</select>
      <div class="save-bar">
        <input type="text" id="buildNameInp" value="${buildName.replace(/"/g, '&quot;')}" placeholder="Name your build..." />
        <button type="button" class="mini-btn active-pick" id="saveBuildBtn">Save</button>
        ${canDelete ? '<button type="button" class="mini-btn" id="delBuildBtn" title="Delete saved build">Del</button>' : ''}
      </div>
    </div>
    <details class="build-slot shop-details" ${pickingShopOnMap || workshop.presetId === 'custom' ? 'open' : ''}>
      <summary class="build-slot-top" style="cursor:pointer;">
        <span>Workshop: <strong>${workshop.name}</strong></span>
        <span class="muted">${workshop.lat.toFixed(2)}°, ${workshop.lon.toFixed(2)}° ▾</span>
      </summary>
      <select id="workshopSelect" style="margin-top:4px;">${workshopOpts}</select>
      <div class="coord-row">
        <input type="number" step="0.01" id="shopLatInp" value="${workshop.lat}" placeholder="Lat" title="Workshop Latitude" />
        <input type="number" step="0.01" id="shopLonInp" value="${workshop.lon}" placeholder="Lon" title="Workshop Longitude" />
        <button type="button" class="mini-btn ${pickingShopOnMap ? 'active-pick' : ''}" id="pickOnMapBtn">
          ${pickingShopOnMap ? 'Click Map...' : 'Pick Map'}
        </button>
      </div>
    </details>
    <div class="build-slots">${primarySlotsHtml}</div>
    <details class="build-slot shop-details">
      <summary class="build-slot-top" style="cursor:pointer;"><span>Bracing, Bridge, Binding &amp; Purfling</span><span class="muted">4 parts ▾</span></summary>
      <div class="build-slots" style="margin-top:6px;">${secondarySlotsHtml}</div>
    </details>
    <div class="freight-row">
      <span>Transport Mode:</span>
      <div class="seg-group">
        <button type="button" class="seg-btn ${freight === 'sea' ? 'active' : ''}" data-freight="sea">Sea Freight</button>
        <button type="button" class="seg-btn ${freight === 'air' ? 'active' : ''}" data-freight="air">Air Billet</button>
      </div>
    </div>
    <div class="freight-row">
      <span>Supplier Provenance:</span>
      <div class="seg-group">
        <button type="button" class="seg-btn ${provenance === 'vetted' ? 'active' : ''}" data-prov="vetted" title="Lacey Act & CITES-documented specialty tonewood dealer">Vetted Dealer</button>
        <button type="button" class="seg-btn ${provenance === 'unverified' ? 'active' : ''}" data-prov="unverified" title="Open-market or undocumented origin">Unverified</button>
      </div>
    </div>
    <div class="section-mini">Macro Footprint &amp; Micro Wood Physics</div>
    <div class="metric-grid">
      <div class="metric-box" title="Sea or air freight emissions vs. biogenic carbon physically locked inside the finished guitar wood">
        <span>Freight vs. Locked CO₂</span>
        <strong>${fmtRange(analysis.minShipCo2, analysis.maxShipCo2, 2, ' kg')} <em class="muted">/ ${analysis.totalStoredCo2.toFixed(1)} kg</em></strong>
      </div>
      <div class="metric-box" title="Mass-weighted forest regrowth horizon across newly harvested parts">
        <span>Forest Regrowth Debt</span>
        <strong>${analysis.maxRotation} yrs</strong>
      </div>
      <div class="metric-box" title="Soundboard acoustic radiation ratio (R = c / ρ) — higher values project louder per unit plate mass">
        <span>Top Projection (R)</span>
        <strong>${analysis.topRadiation ? analysis.topRadiation.toFixed(1) : '—'} <em class="muted">(${analysis.radiationContrast.toFixed(1)}x back)</em></strong>
      </div>
      <div class="metric-box" title="Target soundboard graduation thickness to match a 2.65 mm Sitka spruce tap pitch">
        <span>Target Top Thickness</span>
        <strong>${analysis.targetTopMm.toFixed(2)} mm <em class="muted">(${analysis.topVsSitkaThick.toFixed(2)}x)</em></strong>
      </div>
    </div>
    <p class="muted" style="margin:2px 0 4px;font-size:0.7rem;line-height:1.35;">
      <strong>Synthesis:</strong> Finished guitar wood locks <strong>${analysis.totalStoredCo2.toFixed(2)} kg CO₂</strong> (${analysis.totalStoredCo2 >= analysis.maxShipCo2 ? 'exceeds' : 'offsets'} ${fmtRange(analysis.minShipCo2, analysis.maxShipCo2, 2, ' kg')} transport) while achieving <strong>${analysis.targetTopMm.toFixed(2)} mm</strong> top graduation across a <strong>${analysis.maxRotation}-yr</strong> regrowth horizon.
    </p>
    <div class="section-mini">CITES &amp; Cross-Border Compliance</div>
    ${citesBadges}
    <div class="section-mini">Human Cost, Land Rights &amp; Provenance</div>
    ${govBadges}
  `;

  container.querySelector('#jumpToMapBtn')?.addEventListener('click', () => {
    document.querySelector('.workspace')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  container.querySelector('#savedBuildSelect')?.addEventListener('change', (e) => callbacks.onSelectBuild(e.target.value));
  container.querySelector('#buildNameInp')?.addEventListener('input', (e) => callbacks.onNameInput(e.target.value));
  container.querySelector('#saveBuildBtn')?.addEventListener('click', () => callbacks.onSaveBuild());
  container.querySelector('#delBuildBtn')?.addEventListener('click', () => callbacks.onDeleteBuild());
  container.querySelector('#workshopSelect')?.addEventListener('change', (e) => callbacks.onWorkshopPreset(e.target.value));
  container.querySelector('#shopLatInp')?.addEventListener('change', (e) => callbacks.onWorkshopCoords(Number(e.target.value), workshop.lon));
  container.querySelector('#shopLonInp')?.addEventListener('change', (e) => callbacks.onWorkshopCoords(workshop.lat, Number(e.target.value)));
  container.querySelector('#pickOnMapBtn')?.addEventListener('click', () => callbacks.onToggleMapPick());
  container.querySelectorAll('[data-slot]').forEach((sel) => {
    sel.addEventListener('change', () => callbacks.onSlotChange(sel.dataset.slot, sel.value));
  });
  container.querySelectorAll('[data-salvage]').forEach((chk) => {
    chk.addEventListener('change', () => callbacks.onSalvageChange(chk.dataset.salvage, chk.checked));
  });
  container.querySelectorAll('[data-freight]').forEach((btn) => {
    btn.addEventListener('click', () => callbacks.onFreightChange(btn.dataset.freight));
  });
  container.querySelectorAll('[data-prov]').forEach((btn) => {
    btn.addEventListener('click', () => callbacks.onProvenanceChange(btn.dataset.prov));
  });
}
