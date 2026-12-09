/**
 * P3NTAGON — Public Site Runtime
 * Renders dynamic content into the public pages from stored data.
 */

const Public = (() => {
  const P = window.P3NTAGON;
  const U = window.Utils;

  // ---------- Shared chrome ----------
  function renderBrand() {
    const p = window.Data.profile() || {};
    document.querySelectorAll('[data-brand-identity]').forEach(e => e.textContent = p.identity || 'P3ntagon');
    document.querySelectorAll('[data-brand-name]').forEach(e => e.textContent = p.name || 'Oluwadara AKINOLA');
    document.querySelectorAll('[data-brand-tagline]').forEach(e => e.textContent = p.tagline || P.brand.tagline);
  }

  function renderHeaderNav() {
    const desktopContainer = document.querySelector('[data-nav-links]');
    const mobileContainer = document.getElementById('mobile-menu');
    
    const links = [
      ['index.html', 'Home'], ['about.html', 'About'], ['services.html', 'Services'],
      ['works.html', 'Works'], ['testimonials.html', 'Testimonials'], ['contact.html', 'Contact']
    ];

    if (desktopContainer) {
      desktopContainer.innerHTML = links.map(([href, label]) =>
        `<a class="nav__link" data-nav href="${href}">${label}</a>`).join('');
    }

    if (mobileContainer) {
      // Build mobile links
      const linksHTML = links.map(([href, label]) =>
        `<a href="${href}">${label}</a>`).join('');
      
      // Keep the Hire Me button if it already exists, otherwise add one
      let hireBtn = mobileContainer.querySelector('.btn');
      mobileContainer.innerHTML = linksHTML;
      
      if (!hireBtn) {
        hireBtn = document.createElement('a');
        hireBtn.className = 'btn btn--primary';
        hireBtn.setAttribute('data-hire-open', '');
        hireBtn.href = '#contact';
        hireBtn.textContent = 'Hire Me';
        hireBtn.style.marginTop = '1rem';
      }
      mobileContainer.appendChild(hireBtn);
    }

    U.highlightActiveNav();
  }

  // ---------- Hero ----------
  function renderHero() {
    const hero = document.querySelector('[data-hero]');
    if (!hero) return;
    const p = window.Data.profile() || {};

    const photo = document.querySelector('[data-hero-photo]');
    if (photo) {
      photo.src = p.photo || 'images/Me.jpeg';
      photo.alt = `Portrait of ${p.name || 'Oluwadara'}`;
      // Fallback if image is missing
      photo.onerror = () => { 
        photo.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500"><rect fill="#E8D9C3" width="400" height="500"/><text x="50%" y="50%" font-family="sans-serif" font-size="18" fill="#653904" text-anchor="middle">Photo Missing</text></svg>');
      };
    }

    setText('[data-hero-name]', p.name);
    setText('[data-hero-title]', p.title);
    setText('[data-hero-desc]', p.description);
    setText('[data-hero-tagline]', p.tagline || P.brand.tagline);

    const chips = document.querySelector('[data-hero-chips]');
    if (chips) {
      chips.innerHTML = (p.specialisations || [])
        .map(s => `<span class="chip">${U.esc(s)}</span>`).join('');
    }
  }

  function setText(sel, value) {
    const el = document.querySelector(sel);
    if (el) el.textContent = value || '';
  }

  // ---------- About ----------
  function renderAbout() {
    const root = document.querySelector('[data-about]');
    if (!root) return;
    const a = window.Data.about() || {};
    
    if (a.published === false) { 
      const section = root.closest('.section');
      if (section) section.style.display = 'none'; 
      return; 
    }

    setText('[data-about-heading]', a.heading);
    setText('[data-about-bio]', a.biography);
    setText('[data-about-bg]', a.background);
    setText('[data-about-philosophy]', a.philosophy);

    const highlights = document.querySelector('[data-about-highlights]');
    if (highlights && Array.isArray(a.highlights)) {
      highlights.innerHTML = a.highlights.map(h => `
        <div class="card">
          <div class="display-font" style="font-size:2.4rem;color:var(--accent);line-height:1">${U.esc(h.value)}</div>
          <div class="muted" style="font-size:.85rem;margin-top:.3rem">${U.esc(h.label)}</div>
        </div>`).join('');
    }
  }

  // ---------- Services ----------
  function renderServices() {
    const root = document.querySelector('[data-services]');
    if (!root) return;
    const list = (window.Data.services() || []).filter(s => s.active).sort((a, b) => (a.order || 0) - (b.order || 0));
    
    if (!list.length) { 
      const section = root.closest('.section');
      if (section) section.style.display = 'none';
      return; 
    }

    root.innerHTML = list.map((s, i) => `
      <article class="card">
        <div class="service-card__num">${String(i + 1).padStart(2, '0')}</div>
        <h3 class="service-card__name">${U.esc(s.name)}</h3>
        <p class="service-card__desc">${U.esc(s.shortDescription)}</p>
        ${s.startingPrice ? `<div class="service-card__price">${U.esc(s.startingPrice)}</div>` : ''}
      </article>`).join('');
  }

  // ---------- Works ----------
  function renderWorks(opts = {}) {
    const root = document.querySelector('[data-works]');
    if (!root) return;
    
    const cats = (window.Data.categories() || []).filter(c => c.active).sort((a, b) => (a.order || 0) - (b.order || 0));
    let projects = (window.Data.projects() || []).filter(p => p.status === 'published');
    
    if (opts.featuredOnly) {
      projects = projects.filter(p => p.featured);
    }
    projects.sort((a, b) => (a.order || 0) - (b.order || 0));

    const filterHost = document.querySelector('[data-works-filters]');
    if (filterHost) {
      filterHost.innerHTML = `<button class="filter-btn is-active" data-filter="all">All Works</button>` +
        cats.map(c => `<button class="filter-btn" data-filter="${c.id}">${U.esc(c.name)}</button>`).join('');
    }

    if (!projects.length) {
      root.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;padding:3rem;text-align:center;border:1px dashed var(--border)">
          <h3>No works published yet</h3>
          <p class="muted">Check back soon for new projects.</p>
        </div>`;
      return;
    }

    const catName = id => (cats.find(c => c.id === id)?.name) || 'Uncategorised';
    const currency = U.detectCurrency();

    root.innerHTML = projects.map(p => {
      const acq = p.acquisition || {};
      const isAvailable = acq.enabled && acq.status === 'available';
      const price = currency === 'NGN' ? acq.priceNGN : acq.priceUSD;
      // Fallback slug generation just in case
      const safeSlug = p.slug || p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      
      return `
        <article class="card work-card" data-project-id="${p.id}" data-category="${p.category || ''}">
          <a href="project.html?slug=${encodeURIComponent(safeSlug)}" class="work-card__media">
            ${p.cover
              ? `<img src="${U.esc(p.cover)}" alt="${U.esc(p.title)}" loading="lazy">`
              : `<span>${U.esc(p.title)}</span>`}
            ${isAvailable ? `<span class="work-card__badge">Available Original</span>` : ''}
          </a>
          <div class="work-card__body">
            <div class="work-card__cat">${U.esc(catName(p.category))}</div>
            <h3 class="work-card__title">${U.esc(p.title)}</h3>
            <p class="work-card__desc">${U.esc(p.shortDescription || '')}</p>
            <div class="work-card__meta">
              <a class="btn btn--outline btn--sm" href="project.html?slug=${encodeURIComponent(safeSlug)}">View Project</a>
              ${isAvailable && price ? `<span class="work-card__price">${U.formatCurrency(price, currency)}</span>` : ''}
            </div>
          </div>
        </article>`;
    }).join('');

    // Filter interactions
    if (filterHost) {
      // Remove previous listener to avoid duplicates
      const newFilterHost = filterHost.cloneNode(true);
      filterHost.parentNode.replaceChild(newFilterHost, filterHost);
      
      newFilterHost.addEventListener('click', e => {
        const btn = e.target.closest('[data-filter]');
        if (!btn) return;
        newFilterHost.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        const f = btn.dataset.filter;
        root.querySelectorAll('.work-card').forEach(card => {
          card.style.display = (f === 'all' || card.dataset.category === f) ? '' : 'none';
        });
      });
    }
  }

  // ---------- Testimonials ----------
  function renderTestimonials() {
    const root = document.querySelector('[data-testimonials]');
    if (!root) return;
    const list = (window.Data.testimonials() || []).filter(t => t.status === 'published')
      .sort((a, b) => (a.order || 0) - (b.order || 0));
      
    if (!list.length) { 
      const section = root.closest('.section');
      if (section) section.style.display = 'none';
      return; 
    }
    
    root.innerHTML = list.map(t => `
      <article class="card testimonial-card">
        ${t.image ? `<img class="testimonial-card__img" src="${U.esc(t.image)}" alt="Testimonial from ${U.esc(t.client || 'client')}" loading="lazy" data-zoom>`
                  : ''}
        ${t.review ? `<p class="testimonial-card__quote">“${U.esc(t.review)}”</p>` : ''}
        <div class="testimonial-card__author">${U.esc(t.client || 'Anonymous')}</div>
        ${t.date ? `<div class="muted" style="font-size:.8rem">${U.formatDate(t.date)}</div>` : ''}
      </article>`).join('');
  }

  // ---------- Contact ----------
  function renderContacts() {
    const root = document.querySelector('[data-contacts]');
    if (root) {
      const list = (window.Data.contacts() || []).filter(c => c.visible).sort((a, b) => (a.order || 0) - (b.order || 0));
      if (!list.length) {
        root.innerHTML = `<div class="empty-state"><p>Contact methods are being updated. Please check back soon.</p></div>`;
      } else {
        root.innerHTML = list.map(c => `
          <a class="contact-item" href="${U.esc(c.url)}" target="_blank" rel="noopener">
            <div>
              <div class="contact-item__label">${U.esc(c.label)}</div>
              <div class="contact-item__value">${U.esc(c.value)}</div>
            </div>
            <span class="contact-item__arrow">↗</span>
          </a>`).join('');
      }
    }
    // Hire modal list
    const hireList = document.querySelector('[data-hire-list]');
    if (hireList) {
      const list = (window.Data.contacts() || []).filter(c => c.visible).sort((a, b) => (a.order || 0) - (b.order || 0));
      hireList.innerHTML = list.length
        ? list.map(c => `<a class="contact-item" href="${U.esc(c.url)}" target="_blank" rel="noopener">
            <div><div class="contact-item__label">${U.esc(c.label)}</div>
            <div class="contact-item__value">${U.esc(c.value)}</div></div>
            <span class="contact-item__arrow">→</span></a>`).join('')
        : `<div class="empty-state"><p>No contact methods are currently available.</p></div>`;
    }
  }

  // ---------- Footer ----------
  function renderFooter() {
    const s = window.Data.settings() || {};
    const p = window.Data.profile() || {};
    setText('[data-footer-identity]', p.identity || 'P3ntagon');
    setText('[data-footer-tagline]', p.tagline || P.brand.tagline);
    setText('[data-footer-copyright]', s.copyright || `© ${new Date().getFullYear()} P3ntagon.`);
    
    const socials = (window.Data.contacts() || []).filter(c => c.visible).slice(0, 4);
    const host = document.querySelector('[data-footer-socials]');
    if (host) host.innerHTML = socials.map(c => `<li><a href="${U.esc(c.url)}" target="_blank" rel="noopener">${U.esc(c.label)}</a></li>`).join('');
  }

  // ---------- Hire Modal ----------
  function initHireModal() {
    const modal = document.getElementById('hire-modal');
    if (!modal) return;
    
    document.querySelectorAll('[data-hire-open]').forEach(btn => {
      // Remove existing listener to prevent duplicates
      const newBtn = btn.cloneNode(true);
      btn.parentNode.replaceChild(newBtn, btn);
      
      newBtn.addEventListener('click', e => { 
        e.preventDefault(); 
        modal.classList.add('is-open'); 
        document.body.style.overflow = 'hidden'; 
      });
    });
    
    modal.querySelectorAll('[data-modal-close]').forEach(b => {
      b.addEventListener('click', () => {
        modal.classList.remove('is-open'); document.body.style.overflow = '';
      });
    });
    
    modal.addEventListener('click', e => {
      if (e.target === modal) { modal.classList.remove('is-open'); document.body.style.overflow = ''; }
    });
    
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) {
        modal.classList.remove('is-open'); document.body.style.overflow = '';
      }
    });
  }

  // ---------- Back to top ----------
  function initBackToTop() {
    const btn = document.querySelector('[data-back-to-top]');
    if (!btn) return;
    window.addEventListener('scroll', () => {
      btn.classList.toggle('is-visible', window.scrollY > 500);
    }, { passive: true });
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // ---------- Testimonial zoom ----------
  function initZoom() {
    document.addEventListener('click', e => {
      const img = e.target.closest('[data-zoom]');
      if (!img) return;
      const modal = document.createElement('div');
      modal.className = 'modal-backdrop is-open';
      modal.innerHTML = `<div style="max-width:90vw;max-height:90vh"><img src="${img.src}" style="max-width:100%;max-height:90vh;border-radius:10px"></div>`;
      modal.addEventListener('click', () => modal.remove());
      document.body.appendChild(modal);
    });
  }

  // ---------- Boot ----------
  function init() {
    try {
      // Force seed to run
      window.Storage.seed();
      
      renderBrand();
      renderHeaderNav();
      renderHero();
      renderAbout();
      renderServices();
      renderWorks(); // Default renders all works
      renderTestimonials();
      renderContacts();
      renderFooter();
      initHireModal();
      initBackToTop();
      initZoom();
    } catch (error) {
      console.error("P3NTAGON Render Error:", error);
    }
  }

  return { init, renderWorks };
})();

document.addEventListener('DOMContentLoaded', () => {
  window.Theme.init();
  window.Public.init();
});