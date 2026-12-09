/**
 * P3NTAGON — Theme Manager
 * Persists light/dark theme; applies data-theme on <html>.
 */

const Theme = (() => {
  const KEY = window.P3NTAGON.storageKeys.theme;

  function apply(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      btn.title = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
    });
  }

  function current() {
    return localStorage.getItem(KEY)
      || (window.Storage?.get(window.P3NTAGON.storageKeys.appearance)?.defaultTheme)
      || 'light';
  }

  function toggle() {
    const next = current() === 'dark' ? 'light' : 'dark';
    localStorage.setItem(KEY, next);
    apply(next);
  }

  function init() {
    apply(current());
    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      btn.addEventListener('click', toggle);
    });
  }

  return { init, apply, current, toggle };
})();

window.Theme = Theme;