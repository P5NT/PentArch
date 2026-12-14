/**
 * P3NTAGON — Utilities
 * Shared helpers: DOM, escaping, toasts, currency, WhatsApp links.
 */

const Utils = (() => {
  function uid(prefix = 'id') {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function esc(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function el(sel, ctx = document) { return ctx.querySelector(sel); }
  function els(sel, ctx = document) { return Array.from(ctx.querySelectorAll(sel)); }

  function formatDate(iso) {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch { return iso; }
  }

  // ---------- Toasts ----------
  function ensureToastHost() {
    let host = document.getElementById('toast-host');
    if (!host) {
      host = document.createElement('div');
      host.id = 'toast-host';
      host.className = 'toast-host';
      document.body.appendChild(host);
    }
    return host;
  }

  function toast(message, type = 'info', timeout = 3200) {
    const host = ensureToastHost();
    const t = document.createElement('div');
    t.className = `toast toast--${type}`;
    t.setAttribute('role', 'status');
    t.textContent = message;
    host.appendChild(t);
    requestAnimationFrame(() => t.classList.add('toast--in'));
    setTimeout(() => {
      t.classList.remove('toast--in');
      setTimeout(() => t.remove(), 300);
    }, timeout);
  }

  // ---------- Currency ----------
  function detectCurrency() {
    const pref = localStorage.getItem(window.P3NTAGON.storageKeys.currency);
    if (pref === 'NGN' || pref === 'USD') return pref;
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      const lang = navigator.language || '';
      if (tz.includes('Lagos') || lang.toLowerCase().includes('ng')) return 'NGN';
    } catch { /* noop */ }
    return 'USD';
  }

  function formatCurrency(amount, currency) {
    const n = Number(String(amount).replace(/[^\d.]/g, ''));
    if (!n || isNaN(n)) return '';
    if (currency === 'NGN') return '₦' + n.toLocaleString('en-NG');
    return '$' + n.toLocaleString('en-US');
  }

  // ---------- WhatsApp ----------
  function whatsappAcquireUrl(title) {
    const num = window.P3NTAGON.brand.whatsapp;
    const msg = `Hello P3ntagon, I'm interested in acquiring the ${title}. Please share the next steps.`;
    return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
  }

  function whatsappChatUrl(preset = "Hello P3ntagon, I'd like to work with you.") {
    const num = window.P3NTAGON.brand.whatsapp;
    return `https://wa.me/${num}?text=${encodeURIComponent(preset)}`;
  }

  // ---------- Confirm dialog ----------
  function confirmDialog(message) {
    return Promise.resolve(window.confirm(message));
  }

  // ---------- Active nav highlighting ----------
  function highlightActiveNav() {
    const path = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('[data-nav]').forEach(a => {
      const href = a.getAttribute('href') || '';
      if (href.endsWith(path) || (path === 'index.html' && href.endsWith('index.html'))) {
        a.classList.add('is-active');
      }
    });
  }

    // ---------- File Upload Helper ----------
    function setupFileUpload(inputEl, hiddenUrlEl, callback) {
    inputEl.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      // Check file size
      const maxSizeMB = 20;
      if (file.size > maxSizeMB * 1024 * 1024) {
        window.Utils.toast(`File too large. Max ${maxSizeMB}MB.`, 'error');
        inputEl.value = '';
        return;
      }

      try {
        window.Utils.toast(`Uploading ${(file.size / 1024 / 1024).toFixed(1)}MB...`, 'info');

        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', 'p3ntagon_unsigned');
        formData.append('folder', 'p3ntagon');

        // Abort if upload takes over 60 seconds
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 60000);

        const res = await fetch('https://api.cloudinary.com/v1_1/zmyogwd5/auto/upload', {
          method: 'POST',
          body: formData,
          signal: controller.signal
        });
        clearTimeout(timeoutId);

        const data = await res.json();

        if (!res.ok) {
          console.error('Cloudinary error response:', data);
          throw new Error(data.error?.message || `Upload failed (${res.status})`);
        }

        hiddenUrlEl.value = data.secure_url;
        if (callback) callback(data.secure_url);
        window.Utils.toast('File uploaded successfully', 'success');
      } catch (err) {
        console.error('Upload error:', err);
        if (err.name === 'AbortError') {
          window.Utils.toast('Upload timed out. Try a smaller file or check connection.', 'error');
        } else {
          window.Utils.toast('Failed to upload: ' + err.message, 'error');
        }
        inputEl.value = ''; // Reset input so user can try again
      }
    });
  }

  return {
    uid, esc, el, els, formatDate,
    toast, detectCurrency, formatCurrency,
    whatsappAcquireUrl, whatsappChatUrl,
    confirmDialog, highlightActiveNav,
    setupFileUpload
  };
})();

window.Utils = Utils;