export function mountInteractiveEffects() {
  const abort = new AbortController();
  const opt = { signal: abort.signal };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(pointer: fine)');

  // 1. 3D Perspective Tilt + Radial Spotlight Glow on interactive cards
  const tiltSelector = [
    '.portrait-frame',
    '.project-image-button',
    '.photo-gallery button',
    '.signature-panel',
    '.weather-panel',
    '.terminal-window',
    '.bento-card',
    '.skill-row',
  ].join(',');

  let activeCard = null;

  document.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || reduced.matches || !finePointer.matches) return;

    // Update ambient cursor spotlight variables on root
    document.documentElement.style.setProperty('--cursor-x', `${e.clientX}px`);
    document.documentElement.style.setProperty('--cursor-y', `${e.clientY}px`);

    const card = e.target.closest(tiltSelector);
    if (activeCard && activeCard !== card) {
      resetCard(activeCard);
    }
    activeCard = card;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const maxTilt = card.classList.contains('skill-row') ? 4 : card.classList.contains('terminal-window') || card.classList.contains('weather-panel') ? 2.6 : 6.5;
    const rx = (0.5 - py) * maxTilt * 2;
    const ry = (px - 0.5) * maxTilt * 2;

    card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    card.style.setProperty('--tilt-x', `${rx.toFixed(2)}deg`);
    card.style.setProperty('--tilt-y', `${ry.toFixed(2)}deg`);
    card.classList.add('is-tilting');
  }, { ...opt, passive: true });

  document.addEventListener('pointerleave', () => {
    if (activeCard) {
      resetCard(activeCard);
      activeCard = null;
    }
  }, opt);

  function resetCard(card) {
    card.classList.remove('is-tilting');
    card.style.removeProperty('--tilt-x');
    card.style.removeProperty('--tilt-y');
  }

  // 2. Scroll Progress Indicator
  const progressBar = document.querySelector('.scroll-progress-bar');
  let scrollQueued = false;
  function updateProgress() {
    scrollQueued = false;
    if (!progressBar) return;
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const pct = Math.min(100, Math.max(0, (scrollY / max) * 100));
    progressBar.style.width = `${pct.toFixed(2)}%`;
  }
  addEventListener('scroll', () => {
    if (!scrollQueued) {
      scrollQueued = true;
      requestAnimationFrame(updateProgress);
    }
  }, { ...opt, passive: true });
  updateProgress();

  // 3. Theme / 3D Mood Switcher
  let currentTheme = 'copper';
  function setTheme(theme) {
    if (!['copper', 'cyber', 'emerald'].includes(theme)) theme = 'copper';
    currentTheme = theme;
    document.documentElement.dataset.theme = theme;
    document.querySelectorAll('[data-theme-pick]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.themePick === theme));
    });
    dispatchEvent(new CustomEvent('studio:theme', { detail: { theme } }));
  }

  document.addEventListener('click', e => {
    const pick = e.target.closest('[data-theme-pick]');
    if (pick) setTheme(pick.dataset.themePick);
  }, opt);

  return {
    setTheme,
    getTheme: () => currentTheme,
    dispose: () => abort.abort(),
  };
}
