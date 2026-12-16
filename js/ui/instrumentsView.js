const SITE_URL = ["https://", "guitar", ".bengreen.net"].join("");

export const BENCH_INSTRUMENTS = [
  {
    id: 'build_redwood_myrtle',
    sampleId: 'sample_redwood_myrtle',
    title: 'Asymmetrical Multi-Scale 000 — Redwood & Myrtle',
    subtitle: 'Pacific Northwest Salvaged Tonewood Study',
    image: `${SITE_URL}/assets/hero_1.jpg`, fallbackImage: './assets/build_redwood_myrtle.jpg',
    summary:
      'Built around salvaged mottled Coast Redwood and flamed Oregon Myrtlewood to achieve warm, responsive harmonic complexity with minimal long-haul transport carbon and zero CITES-listed body woods.',
    specs: [
      ['Soundboard', 'Mottled Coast Redwood'],
      ['Back & Sides', 'Flamed Oregon Myrtle'],
      ['Neck', 'Mahogany'],
      ['Fingerboard, Binding & Rosette', 'Gaboon Ebony'],
      ['Purfling', 'Pear (Pyrus spp.)'],
      ['Bridge', 'Rosewood'],
      ['Body & Bracing', 'Asymmetrical • Radial Bracing'],
      ['Scale / Nut / Spacing', 'Multi-Scale 25.34" / 24.9" • 1.75" • 2.25"']
    ]
  },
  {
    id: 'build_carpathian_eir',
    sampleId: 'sample_carpathian_eir',
    title: 'Asymmetrical Multi-Scale 000 — Carpathian & Rosewood',
    subtitle: 'European & South Asian Classic Acoustic Study',
    image: `${SITE_URL}/assets/hero_4.jpg`, fallbackImage: './assets/build_carpathian_eir.jpg',
    summary:
      'Pairs high-velocity Carpathian spruce with dense East Indian Rosewood and West African Doussié appointments for crisp fundamental projection, high top-to-back radiation contrast, and enduring stability.',
    specs: [
      ['Soundboard', 'Carpathian Spruce'],
      ['Back & Sides', 'East Indian Rosewood'],
      ['Neck', 'Mahogany'],
      ['Fingerboard & Binding', 'Gaboon Ebony'],
      ['Bridge & Rosette', 'Doussié (Afzelia)'],
      ['Purfling', 'Pear (Pyrus spp.)'],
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
        <div class="inst-media" id="media_${inst.id}">
          <img src="${inst.image}" alt="${inst.title}" loading="lazy" />
          <div class="inst-placeholder hidden">
            <strong>${inst.title}</strong>
            <span>Drop shop photo at <code>${inst.image}</code></span>
          </div>
        </div>
        <div class="inst-body">
          <div class="inst-head">
            <div>
              <h3>${inst.title}</h3>
              <p class="muted">${inst.subtitle}</p>
            </div>
            <button type="button" class="mini-btn active-pick" data-load-sample="${inst.sampleId}">
              Analyze Woods &rarr;
            </button>
          </div>
          <p class="inst-summary">${inst.summary}</p>
          <div class="spec-table">${specRows}</div>
        </div>
      </article>`;
  }).join('');

  container.innerHTML = `
    <div class="panel-head">
      <div>
        <h2>Ben Green Guitars — Portland, Oregon</h2>
        <p class="muted">Bespoke asymmetrical multi-scale acoustic instruments built from data-informed tonewood pairings</p>
      </div>
      <a href="${SITE_URL}" target="_blank" rel="noopener noreferrer" class="cta-link">
        Visit guitar.bengreen.net &nearr;
      </a>
    </div>
    <div class="inst-grid">${cardsHtml}</div>
  `;

  container.querySelectorAll('.inst-media img').forEach((img) => {
    img.addEventListener('error', () => {
      img.classList.add('hidden');
      img.parentElement?.querySelector('.inst-placeholder')?.classList.remove('hidden');
    });
  });

  container.querySelectorAll('[data-load-sample]').forEach((btn) => {
    btn.addEventListener('click', () => onLoadBuild(btn.dataset.loadSample));
  });
}
