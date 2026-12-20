import { GLOBAL_TRADITIONS, decomposeInstrumentValue } from '../domain/luthieryHistory.js';

export function drawTufteEconomics(container) {
  if (!container) return;

  const items = GLOBAL_TRADITIONS.map(decomposeInstrumentValue);
  const maxPrice = Math.max(...items.map((x) => x.marketPriceUsd));

  const rowsHtml = items
    .map((x) => {
      const matPct = Math.max(1, (x.materialCostUsd / maxPrice) * 100);
      const craftPct = Math.max(1, (x.baseCraftValue / maxPrice) * 100);
      const rentPct = Math.max(0, (x.institutionalRent / maxPrice) * 100);

      return [
        '<div class="hist-row">',
        `<div class="hist-meta"><strong>${x.name}</strong><span class="muted">${x.region} • Est. ~${x.standardizationYear} • ${x.benchHours} bench hrs • ${x.woodMassKg} kg wood</span></div>`,
        '<div class="hist-stack-col">',
        '<div class="hist-stack">',
        `<div class="seg-mat" style="width:${matPct.toFixed(1)}%" title="Raw Wood & Materials: $${x.materialCostUsd}"></div>`,
        `<div class="seg-craft" style="width:${craftPct.toFixed(1)}%" title="Direct Bench Labor: $${x.baseCraftValue}"></div>`,
        `<div class="seg-rent" style="width:${rentPct.toFixed(1)}%" title="Historical Prestige & Market Premium: $${x.institutionalRent}"></div>`,
        '</div>',
        `<div class="hist-nums"><strong>$${x.marketPriceUsd.toLocaleString()}</strong> <span class="muted">($${x.realizedPerHour.toFixed(0)}/hr • ${x.institutionalMultiplier.toFixed(2)}x prestige markup)</span></div>`,
        '</div>',
        `<details class="hist-note muted"><summary style="cursor:pointer;">Historical &amp; market context ▾</summary><div style="margin-top:3px;">${x.context}</div></details>`,
        '</div>'
      ].join('');
    })
    .join('');

  container.innerHTML = [
    '<div class="ledger-head">',
    '<div><h3>300-Year Global Luthiery &amp; Valuation Model (8 String Traditions)</h3>',
    '<p class="muted">Decomposes market price into raw wood, direct bench labor, and the <strong>historical prestige premium</strong> (price markup from symphony/conservatory status, collector auctions, and currency power—not extra bench hours)</p></div>',
    '<div class="legend-row">',
    '<span class="leg-item"><i style="background:#10b981"></i>Raw Wood / Materials</span>',
    '<span class="leg-item"><i style="background:#f59e0b"></i>Direct Bench Labor</span>',
    '<span class="leg-item"><i style="background:#38bdf8"></i>Historical Prestige &amp; Market Premium</span>',
    '</div></div>',
    `<div class="hist-table">${rowsHtml}</div>`
  ].join('');
}
