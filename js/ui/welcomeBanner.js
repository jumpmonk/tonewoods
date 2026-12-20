let dismissedThisLoad = false;

export function isWelcomeDismissed() {
  return dismissedThisLoad;
}

export function setWelcomeDismissed(val) {
  dismissedThisLoad = Boolean(val);
}

export function renderWelcomeBanner(container, onNavigate, onDismiss) {
  if (!container) return;
  if (isWelcomeDismissed()) {
    container.innerHTML = '';
    container.classList.add('hidden');
    return;
  }

  container.classList.remove('hidden');
  container.innerHTML = `
    <div class="welcome-backdrop" id="welcomeBackdrop" role="dialog" aria-modal="true" aria-labelledby="welcomeTitle">
      <div class="welcome-modal">
        <div class="welcome-modal-head">
          <span class="lens-tag" style="padding:0;">THE COST OF SOUND • GLOBAL TONEWOOD ATLAS</span>
          <button type="button" id="closeWelcomeX" class="mini-btn" aria-label="Close overview">✕</button>
        </div>
        <h2 id="welcomeTitle">Every wooden instrument connects global forest politics with the physics of sound.</h2>
        <p class="welcome-copy">
          Spec the woods in an acoustic guitar build to see where they grow, how far they travel, what protections govern them, and how shifting climates alter their acoustics.
        </p>
        <div class="welcome-pillars">
          <button type="button" class="pillar-box pillar-btn" data-start-page="ecology">
            <strong>1. Trace a Guitar’s Footprint &rarr;</strong>
            <span>Follow shipping routes, CITES protections, and regrowth debt across 84 tonewoods.</span>
          </button>
          <button type="button" class="pillar-box pillar-btn" data-start-page="climate">
            <strong>2. Scrub 340 Years of Climate &rarr;</strong>
            <span>Watch Little Ice Age cooling, industrial logging, and modern drought shift wood anatomy.</span>
          </button>
          <button type="button" class="pillar-box pillar-btn" data-start-page="bench">
            <strong>3. Compare Salvaged &amp; Local Woods &rarr;</strong>
            <span>Swap endangered rosewoods for lower-impact acoustic twins at the luthier bench.</span>
          </button>
        </div>
        <div class="welcome-actions" style="justify-content:space-between;align-items:center;">
          <span class="muted">Changing any wood in the <strong>Guitar Build</strong> panel updates every view across the atlas.</span>
          <button type="button" id="dismissWelcomeBtn" class="nav-pill active">Enter Atlas &rarr;</button>
        </div>
      </div>
    </div>
  `;

  const close = (targetPage = null) => {
    setWelcomeDismissed(true);
    onDismiss?.();
    if (targetPage) onNavigate?.(targetPage);
  };

  document.getElementById('welcomeBackdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'welcomeBackdrop') close();
  });
  document.getElementById('closeWelcomeX')?.addEventListener('click', () => close());
  document.getElementById('dismissWelcomeBtn')?.addEventListener('click', () => close());
  container.querySelectorAll('[data-start-page]').forEach((btn) => {
    btn.addEventListener('click', () => close(btn.dataset.startPage));
  });
}
