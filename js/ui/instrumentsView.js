const SITE_URL = ['https://', 'guitar', '.bengreen.net'].join('');

export const BENCH_INSTRUMENTS = [
  {
    id: 'build_redwood_myrtle',
    sampleId: 'sample_redwood_myrtle',
    title: 'Case Study 1: Salvaged Redwood & Flamed Myrtle',
    subtitle: 'Low-Footprint Pacific Northwest Local-Ecology Synthesis',
    image: './assets/guitar_3.jpg',
    fallbackImage: './assets/build_redwood_myrtle.jpg',
    macroTakeaway: 'Macro: 0 yrs new forest rotation debt (salvaged), near-zero freight CO₂e, zero CITES-listed body woods.',
    microTakeaway: 'Micro: High radiation efficiency coast redwood top paired with responsive, mid-density Oregon myrtle back.',
    specs: [
      ['Soundboard', 'Mottled Coast Redwood (Salvaged)'],
      ['Back & Sides', 'Flamed Oregon Myrtle (Salvaged)'],
      ['Neck', 'Mahogany'],
      ['Fingerboard, Binding & Rosette', 'Gaboon Ebony'],
      ['Purfling', 'Pear (Pyrus spp. — Unverified Origin)'],
      ['Bridge', 'Rosewood'],
      ['Body & Bracing', 'Asymmetrical • Radial Bracing'],
      ['Scale / Nut / Spacing', 'Multi-Scale 25.34" / 24.9" • 1.75" • 2.25"']
    ]
  },
  {
    id: 'build_carpathian_eir',
    sampleId: 'sample_carpathian_eir',
    title: 'Case Study 2: Carpathian Spruce, EIR & Doussié',
    subtitle: 'International Acoustic Benchmark & Provenance Study',
    image: './assets/guitar_2.jpg',
    fallbackImage: './assets/build_carpathian_eir.jpg',
    macroTakeaway: 'Macro: Intercontinental supply chain requiring CITES App. II documentation (Dalbergia latifolia & Afzelia).',
    microTakeaway: 'Micro: High-velocity European spruce top (~5,280 m/s) with dense, high-impedance rosewood reflection.',
    specs: [
      ['Soundboard', 'Carpathian Spruce'],
      ['Back & Sides', 'East Indian Rosewood (CITES App. II)'],
      ['Neck', 'Mahogany'],
      ['Fingerboard & Binding', 'Gaboon Ebony'],
      ['Bridge & Rosette', 'Doussié / Afzelia (CITES App. II)'],
      ['Purfling', 'Pear (Pyrus spp. — Unverified Origin)'],
      ['Body & Bracing', 'Asymmetrical • Radial Bracing'],
      ['Scale / Nut / Spacing', 'Multi-Scale 25.34" / 24.9" • 1.75" • 2.25"']
    ]
  }
];

export function renderInstrumentsView(container, onLoadBuild) {
  if (!container) return;

  const cardsHtml = BENCH_INSTRUMENTS.map((inst) => {
    const specRows = inst.specs
      .map(([k, v]) => `<div class="spec-row"><span>${k}</span><strong>${v}</strong></div>`)
      .join('');

    return `
      <article class="inst-card">
        <div class="inst-media">
          <img src="${inst.image}" data-fallback="${inst.fallbackImage}" alt="${inst.title}" loading="lazy" />
          <div class="inst-placeholder hidden">
            <strong>${inst.title}</strong>
            <span>Drop shop photo at <code>${inst.fallbackImage}</code></span>
          </div>
        </div>
        <div class="inst-body">
          <div class="inst-head">
            <div>
              <h3>${inst.title}</h3>
              <p class="muted">${inst.subtitle}</p>
            </div>
            <div class="seg-group">
              <button type="button" class="seg-btn active" data-load-sample="${inst.sampleId}" data-target="ecology">Macro &rarr;</button>
              <button type="button" class="seg-btn" data-load-sample="${inst.sampleId}" data-target="acoustic">Micro &rarr;</button>
            </div>
          </div>
          <div class="flag-item ok">${inst.macroTakeaway}</div>
          <div class="flag-item warn">${inst.microTakeaway}</div>
          <div class="spec-table">${specRows}</div>
        </div>
      </article>`;
  }).join('');

  container.innerHTML = `
    <div class="panel-head">
      <div>
        <h2>Synthesis: Real-World Acoustic Instruments — Ben Green Guitars (Portland, OR)</h2>
        <p class="muted">How Macro ecological constraints and Micro wood physics converge at the luthier bench</p>
      </div>
      <a href="${SITE_URL}" target="_blank" rel="noopener noreferrer" class="cta-link">
        Visit guitar.bengreen.net &nearr;
      </a>
    </div>
    <div class="inst-grid">${cardsHtml}</div>
    <div id="substitutionPanel" class="human-ledger"></div>
  `;

  container.querySelectorAll('.inst-media img').forEach((img) => {
    img.addEventListener('error', () => {
      if (img.dataset.fallback && !img.dataset.triedFallback) {
        img.dataset.triedFallback = '1';
        img.src = img.dataset.fallback;
        return;
      }
      img.classList.add('hidden');
      img.parentElement?.querySelector('.inst-placeholder')?.classList.remove('hidden');
    });
  });

  container.querySelectorAll('[data-load-sample]').forEach((btn) => {
    btn.addEventListener('click', () => onLoadBuild(btn.dataset.loadSample, btn.dataset.target || 'ecology'));
  });
}
