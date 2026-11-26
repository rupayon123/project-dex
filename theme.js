// Run before styles load so the first painted page uses the saved palette.
(() => {
  const key = 'project-dex-theme';
  let dark = false;
  function readPreference() {
    try {
      dark = localStorage.getItem(key) === 'dark';
    } catch {
      // Keep the in-page selection when storage is unavailable.
    }
  }
  function apply() {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    const control = document.getElementById('dark-mode');
    if (control) control.checked = dark;
    document.dispatchEvent(new Event('dexthemechange'));
  }

  readPreference();
  apply();

  document.addEventListener('DOMContentLoaded', () => {
    const control = document.getElementById('dark-mode');
    control.checked = dark;
    control.closest('label').hidden = false;
    control.addEventListener('change', () => {
      dark = control.checked;
      apply();
      try {
        localStorage.setItem(key, dark ? 'dark' : 'light');
      } catch {
        // The switch still works for this page.
      }
    });
  });
  function restore() {
    readPreference();
    apply();
  }
  window.addEventListener('pageshow', event => { if (event.persisted) restore(); });
  window.addEventListener('storage', event => { if (!event.key || event.key === key) restore(); });
})();
