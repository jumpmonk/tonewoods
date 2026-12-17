import { getCitesTooltip } from '../domain/citesInfo.js';
import { BUILD_SLOTS } from '../domain/buildAnalysis.js';
import { findAcousticSubstitutes } from '../domain/substitutions.js';

function signedPct(val) {
  const s = val >= 0 ? '+' : '';
  return `${s}${val.toFixed(0)}%`;
}

export function renderSubstitutionPanel(container, allSpecies, speciesById, buildState, callbacks) {
  if (!container) return;

  const activeSlot = buildState.subSlot || 'backSides';
  const targetSp = speciesById.get(buildState.selection[activeSlot]);
  if (!targetSp) return;

  const baseBuild = buildState.allBuilds.find((b) => b.id === buildState.activeBuildId);
  const isModified = baseBuild
    ? Object.keys(baseBuild.woods).some((k) => baseBuild.woods[k] !== buildState.selection[k])
    : false;

  const sameRoleOnly = buildState.subSameRole !== false;
  const matches = findAcousticSubstitutes(targetSp, allSpecies, { sameRoleOnly, limit: 4 });

  const slotTabs = BUILD_SLOTS.filter((s) => s.key !== 'purfling' && s.key !== 'binding' && s.key !== 'bracing')
    .map(
      (s) =>
        `<button type="button" class="seg-btn ${activeSlot === s.key ? 'active' : ''}" data-sub-slot="${s.key}">${s.label}</button>`
    )
    .join('');

  const noticeHtml = buildState.lastSwapNote
    ? `<div class="flag-item ok" style="margin-bottom:8px;">${buildState.lastSwapNote}</div>`
    : '';

  const resetBtnHtml = isModified
    ? '<button type="button" class="mini-btn active-pick" id="resetSubBuildBtn" title="Restore original build woods">Reset Build</button>'
    : '';

  const cardsHtml = matches
    .map((m) => {
      const sp = m.species;
      const citesOk = sp.cites === 'None';
      const govOk = sp.governance_risk === 'Low';
      return [
        '<div class="sub-card">',
        '<div class="sub-top">',
        `<div><strong>${sp.common_name}</strong><span class="muted"> • ${sp.region}</span></div>`,
        `<span class="badge">${m.similarityPct}% Acoustic Match</span>`,
        '</div>',
        '<div class="sub-metrics">',
        `<span>&rho;: <strong>${sp.density_kg_m3}</strong> (${signedPct(m.rhoDeltaPct)})</span>`,
        `<span>c: <strong>${m.metrics.soundSpeedMs.toFixed(0)} m/s</strong> (${signedPct(m.speedDeltaPct)})</span>`,
        `<span>R: <strong>${m.metrics.radiationRatio.toFixed(2)}</strong></span>`,
        `<span>Rotation: <strong>${sp.rotation_years} yrs</strong></span>`,
        '</div>',
        '<div class="sub-bottom">',
        '<div class="sub-tags">',
        `<span class="pill-tag ${citesOk ? 'tag-ok' : 'tag-warn'}" data-tip="${getCitesTooltip(sp.cites)}">CITES: ${sp.cites}</span>`,
        `<span class="pill-tag ${govOk ? 'tag-ok' : 'tag-warn'}">Human/Land Risk: ${sp.governance_risk}</span>`,
        '</div>',
        `<button type="button" class="mini-btn active-pick" data-swap-slot="${activeSlot}" data-swap-id="${sp.id}" data-swap-name="${sp.common_name}">Swap Into Build &rarr;</button>`,
        '</div>',
        '</div>'
      ].join('');
    })
    .join('');

  container.innerHTML = [
    '<div class="ledger-head">',
    '<div>',
    '<h3>Acoustic Equivalence &amp; Low-Impact Substitution Finder</h3>',
    `<p class="muted">Closest acoustic matches to <strong>${targetSp.common_name}</strong> (by weight, stiffness, volume efficiency &amp; warmth) — swapping updates your active build and scorecard on the right</p>`,
    '</div>',
    '<div class="map-controls">',
    `<div class="seg-group">${slotTabs}</div>`,
    `<label class="toggle-chip"><input type="checkbox" id="subSameRoleChk" ${sameRoleOnly ? 'checked' : ''} /> Same Role Only</label>`,
    resetBtnHtml,
    '</div>',
    '</div>',
    noticeHtml,
    `<div class="sub-grid">${cardsHtml || '<p class="muted">No matching substitutes found.</p>'}</div>`
  ].join('');

  container.querySelectorAll('[data-sub-slot]').forEach((btn) => {
    btn.addEventListener('click', () => callbacks.onSelectSubSlot(btn.dataset.subSlot));
  });
  container.querySelector('#subSameRoleChk')?.addEventListener('change', (e) => {
    callbacks.onToggleSameRole(Boolean(e.target.checked));
  });
  container.querySelector('#resetSubBuildBtn')?.addEventListener('click', () => {
    callbacks.onResetBuild();
  });
  container.querySelectorAll('[data-swap-id]').forEach((btn) => {
    btn.addEventListener('click', () =>
      callbacks.onSwapWood(btn.dataset.swapSlot, btn.dataset.swapId, btn.dataset.swapName)
    );
  });
}
