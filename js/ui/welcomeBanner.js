let overlayOpen = true;

export function isWelcomeDismissed() {
  return !overlayOpen;
}

export function setWelcomeDismissed(val) {
  overlayOpen = !val;
}

export function renderWelcomeBanner(container, onNavigate, onDismiss) {
  if (!container) return;

  if (!overlayOpen) {
    container.classList.add('hidden');
    container.innerHTML = '';
    return;
  }

  container.classList.remove('hidden');
  container.innerHTML = `
    <div class="welcome-backdrop" id="welcomeBackdrop">
      <div class="welcome-modal" role="dialog" aria-modal="true" aria-labelledby="welcomeTitle">
        <div class="welcome-modal-head">
          <span class="lens-tag" style="padding:0">The Cost of Sound &bull; Global Tonewood Atlas</span>
          <button type="button" class="mini-btn" id="dismissWelcomeBtn" title="Close overview">Enter Atlas &times;</button>
        </div>
        <h2 id="welcomeTitle">Every wooden instrument connects global forest politics with the physics of sound.</h2>
        <p class="welcome-copy">
          Configure any custom guitar build on the right—including salvaged local woods or unverified-origin billets—to trace its shipping carbon, CITES trade laws, human and forest impact, and acoustic properties simultaneously.
        </p>
        <div class="welcome-pillars">
          <div class="pillar-box">
            <strong>1. Macro Lens</strong>
            <span>Shipping carbon, CITES trade laws, human &amp; forest impact, and a 34-country global demand vs. extraction map.</span>
          </div>
          <div class="pillar-box">
            <strong>2. Micro Lens</strong>
            <span>Wood weight vs. wave speed chart, Tropical vs. Temperate wood overlap, climate warming shifts, and plate thickness guide.</span>
          </div>
          <div class="pillar-box">
            <strong>3. Synthesis</strong>
            <span>Real-world Portland guitar builds paired with an acoustic twin &amp; low-impact wood substitution finder.</span>
          </div>
        </div>
        <div class="welcome-actions">
          <button type="button" class="cta-link" data-jump="ecology">Start with Macro Supply Chain &rarr;</button>
          <button type="button" class="mini-btn" data-jump="economics">Explore 2.5D Global Imbalance</button>
          <button type="button" class="mini-btn" data-jump="acoustic">Compare Micro Wood Physics</button>
          <button type="button" class="mini-btn" data-jump="bench">View Bench Case Studies</button>
        </div>
      </div>
    </div>
  `;

  const closeOverlay = () => {
    setWelcomeDismissed(true);
    onDismiss();
  };

  container.querySelectorAll('[data-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      closeOverlay();
      onNavigate(btn.dataset.jump);
    });
  });

  container.querySelector('#dismissWelcomeBtn')?.addEventListener('click', closeOverlay);
  container.querySelector('#welcomeBackdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'welcomeBackdrop') closeOverlay();
  });
  const onKey = (e) => {
    if (e.key === 'Escape' && overlayOpen) {
      window.removeEventListener('keydown', onKey);
      closeOverlay();
    }
  };
  window.addEventListener('keydown', onKey);
}
