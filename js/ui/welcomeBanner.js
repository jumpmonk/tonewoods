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
        <h2 id="welcomeTitle">Explore the history, ecological impact, and material trade-offs of tonewood decisions.</h2>
        <p class="welcome-subhead" style="margin:4px 0 8px;font-size:0.88rem;font-weight:600;color:var(--accent);">Every wooden instrument connects global forest politics with the physics of sound.</p>
        <p class="welcome-copy">
          From centuries-old old-growth spruces to endangered tropical rosewoods and ebonies, the woods prized by instrument makers sit at the crossroads of ecological scarcity, international trade law, and cellular wood acoustics.
        </p>
        <div class="welcome-pillars">
          <div class="pillar-box">
            <strong>Global Supply &amp; Human Toll</strong>
            <span>Traces maritime shipping routes, CITES treaty protections, illegal logging risks, and generational forest regrowth across 84 tonewoods.</span>
          </div>
          <div class="pillar-box">
            <strong>340 Years of Climate &amp; Trade</strong>
            <span>Maps how shifting climates, industrial extraction, resource depletion, and global demand asymmetry have reshaped forest availability since 1685.</span>
          </div>
          <div class="pillar-box">
            <strong>Climate Shifts &amp; Alternatives</strong>
            <span>Illustrates how changing climate alters wood properties over time—and highlights lower-impact species that offer comparable acoustic traits.</span>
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
