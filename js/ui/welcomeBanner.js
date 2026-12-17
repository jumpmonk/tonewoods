let dismissedThisLoad = false;

export function isWelcomeDismissed() {
  return dismissedThisLoad;
}

export function setWelcomeDismissed(val) {
  dismissedThisLoad = Boolean(val);
}

export function renderWelcomeBanner(container, _onNavigate, onDismiss) {
  if (!container) return;
  if (isWelcomeDismissed()) {
    container.innerHTML = '';
    container.classList.add('hidden');
    return;
  }

  container.classList.remove('hidden');
  container.innerHTML = `
    <div class="welcome-backdrop" id="welcomeBackdrop" role="dialog" aria-modal="true" aria-labelledby="welcomeTitle">
      <div class="welcome-modal" style="cursor:pointer;" title="Click anywhere to explore the atlas">
        <div class="welcome-modal-head">
          <span class="lens-tag" style="padding:0;">THE COST OF SOUND • GLOBAL TONEWOOD ATLAS</span>
        </div>
        <h2 id="welcomeTitle">Every wooden instrument connects global forest politics with the physics of sound.</h2>
        <p class="welcome-copy">
          Configure any custom guitar build on the right—including salvaged local woods or unverified-origin billets—to trace its shipping carbon, biogenic carbon balance, CITES trade laws, and acoustic properties simultaneously.
        </p>
        <div class="welcome-pillars">
          <div class="pillar-box">
            <strong>1. Macro Lens</strong>
            <span>Maritime port &amp; inland supply chains, Builder’s Bench perspective, 1685–2026 climate &amp; drought epochs, and a 3D global extraction vs. demand map.</span>
          </div>
          <div class="pillar-box">
            <strong>2. Micro Lens</strong>
            <span>Wood weight vs. wave speed chart, era-linked climate drift vectors, coupled top/back resonance, and millimeter plate graduation.</span>
          </div>
          <div class="pillar-box">
            <strong>3. Synthesis &amp; Catalog</strong>
            <span>Real-world Portland guitar case studies, an acoustic-twin &amp; low-impact substitution finder, and an 84-species CITES &amp; governance reference.</span>
          </div>
        </div>
        <div class="welcome-actions">
          <button type="button" id="dismissWelcomeBtn" class="nav-pill active">Explore the Atlas &rarr;</button>
        </div>
      </div>
    </div>
  `;

  const close = () => {
    setWelcomeDismissed(true);
    onDismiss?.();
  };

  document.getElementById('welcomeBackdrop')?.addEventListener('click', close);
}
