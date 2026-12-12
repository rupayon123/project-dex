// Quiet, locally synthesized feedback for deliberate presses only.
(() => {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;

  const key = 'project-dex-sound';
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'sound-switch';
  toggle.setAttribute('role', 'switch');
  toggle.setAttribute('aria-label', 'Sound effects');
  toggle.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="currentColor" shape-rendering="crispEdges">
    <path d="M2 9h4V7h2V5h2V3h2v18h-2v-2H8v-2H6v-2H2z"/>
    <path class="waves" d="M14 8h2v2h2v4h-2v2h-2v-2h2v-4h-2zM17 5h2v2h2v2h2v6h-2v2h-2v2h-2v-2h2v-2h2V9h-2V7h-2z"/>
    <path class="silent" d="M14 7h2v2h-2zM22 7h2v2h-2zM16 9h2v2h-2zM20 9h2v2h-2zM18 11h2v2h-2zM16 13h2v2h-2zM20 13h2v2h-2zM14 15h2v2h-2zM22 15h2v2h-2z"/>
  </svg>`;
  document.querySelector('.theme-switch').before(toggle);

  let enabled = true;
  let context;
  let last = -Infinity;
  function display() {
    toggle.setAttribute('aria-checked', String(enabled));
    toggle.title = enabled ? 'Mute sound effects' : 'Enable sound effects';
  }
  function restore() {
    try { enabled = localStorage.getItem(key) !== 'off'; }
    catch { /* The switch also works without storage. */ }
    display();
  }
  restore();
  window.addEventListener('pageshow', e => { if (e.persisted) restore(); });
  window.addEventListener('storage', e => { if (!e.key || e.key === key) restore(); });

  // One soft sine sweep, with a rounded attack and a tail shorter than the
  // minimum interval. Quick repeats get quieter instead of stacking up.
  async function pop(pitch = 480) {
    if (!enabled || document.hidden) return;
    const now = performance.now();
    const gap = now - last;
    if (gap < 115) return;
    last = now;
    try {
      context ??= new Audio({latencyHint: 'interactive'});
      if (context.state !== 'running') {
        // Starting the device can take time. Only discard a stale async resume.
        const requested = performance.now();
        await context.resume();
        if (!enabled || document.hidden || now !== last || performance.now() - requested > 350) return;
      }
      last = performance.now();
      const t = context.currentTime;
      const wave = context.createOscillator();
      const envelope = context.createGain();
      wave.frequency.setValueAtTime(pitch * 0.78, t);
      wave.frequency.exponentialRampToValueAtTime(pitch * 1.49, t + 0.039);
      wave.frequency.exponentialRampToValueAtTime(pitch * 1.58, t + 0.080);
      envelope.gain.setValueAtTime(0, t);
      envelope.gain.linearRampToValueAtTime(gap < 330 ? 0.024 : 0.044, t + 0.006);
      envelope.gain.exponentialRampToValueAtTime(0.00015, t + 0.078);
      envelope.gain.linearRampToValueAtTime(0, t + 0.085);
      wave.connect(envelope).connect(context.destination);
      wave.start(t);
      wave.stop(t + 0.086);
    } catch {
      // Audio can be unavailable even when the browser exposes the API.
      toggle.hidden = true;
    }
  }

  toggle.addEventListener('click', () => {
    enabled = !enabled;
    display();
    try { localStorage.setItem(key, enabled ? 'on' : 'off'); }
    catch { /* Keep the in-page preference. */ }
    if (enabled) pop();
  });

  // Give outgoing links a head start before the page unloads. Touch waits
  // for a completed tap so that starting a scroll never produces a sound.
  let pressedLink;
  document.addEventListener('pointerdown', event => {
    pressedLink = null;
    if (!event.isTrusted || event.pointerType !== 'mouse' || event.button !== 0) return;
    pressedLink = event.target.closest('a[href]:not([href^="#"])');
    if (pressedLink) pop();
  });
  document.addEventListener('click', event => {
    if (!event.isTrusted) return;
    const item = event.target.closest('button:enabled, a[href], #dark-mode, #full-image');
    if (!item || item === toggle || item.id === 'close-viewer' || (event.detail && item === pressedLink)) return;
    if (item.matches('.slot')) pop(535);
    else if (item.matches('[data-step="-1"], #back-shot, .home-key')) pop(405);
    else pop();
  }, true);

  // Enter and Space already produce clicks. Only sound shortcuts handled by
  // the menu or viewer, never focus changes, scrolling or held keys.
  window.addEventListener('keydown', event => {
    if (!event.isTrusted || event.repeat || !event.defaultPrevented) return;
    if (event.key === 'ArrowRight') pop();
    if (event.key === 'ArrowLeft' || event.key === 'Escape') pop(405);
  });
  // The close button, backdrop and native Escape all produce one close event.
  document.querySelector('#viewer')?.addEventListener('close', () => pop(405));
})();
