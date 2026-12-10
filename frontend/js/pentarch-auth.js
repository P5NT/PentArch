/**
 * P3NTAGON — PentArch Authentication (frontend demonstration)
 */

document.addEventListener('DOMContentLoaded', () => {
  window.Storage.seed();
  const form = document.getElementById('login-form');
  const err = document.getElementById('login-error');
  if (!form) return;

  // Password visibility toggle
  const toggle = document.querySelector('[data-pw-toggle]');
  const pw = document.getElementById('password');
  toggle?.addEventListener('click', () => {
    const isText = pw.type === 'text';
    pw.type = isText ? 'password' : 'text';
    toggle.textContent = isText ? '👁' : '🙈';
    toggle.setAttribute('aria-label', isText ? 'Show password' : 'Hide password');
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const username = form.username.value.trim();
    const password = form.password.value;
    err.style.display = 'none';

    if (!username || !password) {
      showError('Please enter both username and password.');
      return;
    }

    const admin = window.Data.admin();
    if (username === admin.username && password === admin.password) {
      window.Storage.setSession();
      window.location.href = 'dashboard.html';
    } else {
      showError('Invalid credentials. Please try again.');
    }
  });

  function showError(msg) {
    err.textContent = msg;
    err.style.display = 'block';
  }
});