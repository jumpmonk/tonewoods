import { SERIAL_DEPLETION_TIMELINE, computeHumanLedger } from '../domain/humanLedger.js';

function meterRow(label, val, detail) {
  const cls = val >= 70 ? 'fill-high' : val >= 40 ? 'fill-med' : 'fill-low';
  return `
    <div class="ledger-meter">
      <div class="meter-head"><span>${label}</span><strong>${detail}</strong></div>
      <div class="meter-track"><div class="meter-fill ${cls}" style="width:${Math.min(100, val)}%"></div></div>
    </div>`;
}

export function renderHumanCostPanel(container, buildAnalysis) {
  if (!container) return;
  const ledger = computeHumanLedger(buildAnalysis);

  const regenPct = Math.min(100, Math.round((ledger.maxRotation / 150) * 100));
  const regenLabel =
    ledger.maxRotation === 0
      ? '0 yrs (Salvaged / Reclaimed)'
      : `${ledger.maxRotation} yrs (~${(ledger.maxRotation / 75).toFixed(1)}x human lifespan)`;

  const notesHtml = ledger.regionNotes
    .slice(0, 3)
    .map(
      (n) =>
        `<div class="ledger-note"><strong>${n.region}${n.isSalvaged ? ' (Salvaged)' : ''}:</strong> ${n.summary}</div>`
    )
    .join('');

  const timelineHtml = SERIAL_DEPLETION_TIMELINE.map((ev) => {
    const hit = ev.ids.some((id) => ledger.activeSpeciesIds.has(id));
    return `
      <div class="tl-node ${hit ? 'tl-active' : ''}">
        <span class="tl-yr">${ev.year}</span>
        <strong>${ev.label}</strong>
        <span class="tl-tag">${ev.tag}</span>
      </div>`;
  }).join('');

  container.innerHTML = `
    <div class="ledger-head">
      <h3>Human &amp; Ecological Toll Ledger</h3>
      <span class="muted">Sources: UNODC Wildlife Crime • Chatham House • CITES CoP19</span>
    </div>
    <div class="ledger-grid">
      <div class="ledger-card">
        <div class="card-kicker">1. Extraction &amp; Figure Grading Funnel</div>
        <div class="funnel-bars">
          <div class="f-step"><span>Felled Heartwood</span><strong>~${ledger.felledHeartwoodKg.toFixed(1)} kg</strong></div>
          <div class="f-step"><span>Rough-Cut Tonewood Sets</span><strong>${ledger.rawBilletKg.toFixed(1)} kg</strong></div>
          <div class="f-step accent-step"><span>Finished Guitar Wood</span><strong>${ledger.finishedKg.toFixed(2)} kg</strong></div>
        </div>
        <p class="muted" style="margin-top:6px;">
          Strict visual grading ("flamed", "mottled", straight grain) multiplies raw forest extraction unless salvaged timber is used.
        </p>
      </div>

      <div class="ledger-card">
        <div class="card-kicker">2. Human &amp; Intergenerational Impact</div>
        ${meterRow('Illicit Trafficking & Syndicate Exposure', ledger.maxTrafficking, `${ledger.maxTrafficking}/100`)}
        ${meterRow('Indigenous & Land-Defender Conflict', ledger.maxLandConflict, `${ledger.maxLandConflict}/100`)}
        ${meterRow('Local Farmer &amp; Trade Ban Impact', ledger.maxLivelihood, `${ledger.maxLivelihood}/100`)}
        ${meterRow('Forest Regeneration Horizon', regenPct, regenLabel)}
        <details style="margin-top:6px;"><summary class="muted" style="cursor:pointer;font-weight:600;">How risk &amp; regrowth are calculated ▾</summary><p class="muted" style="margin-top:4px;">Risk scores (0–100) reflect the highest regional exposure among non-salvaged woods in your build, grounded in UNODC trafficking, Chatham House governance, and CITES trade records (reduced ~58% for vetted CITES/Lacey Act dealers and ~80% for salvaged timber). Regeneration horizon is the weight-averaged regrowth cycle across newly harvested parts vs. a 75-year human lifespan.</p></details>
      </div>

      <div class="ledger-card">
        <div class="card-kicker">3. How Timber Pressure Shifts Worldwide &bull; <button type="button" class="inline-lens-link" data-jump-page="climate">1685–2026 Climate Timeline &rarr;</button></div>
        <div class="tl-strip">${timelineHtml}</div>
        <div class="notes-stack">${notesHtml}</div>
      </div>
    </div>
  `;
}
