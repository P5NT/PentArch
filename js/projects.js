/**
 * P3NTAGON — Project Detail Renderer
 */

document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('project-root');
  if (!root) return;

  const params = new URLSearchParams(location.search);
  const slug = params.get('slug');
  const all = window.Data.projects();
  const project = all.find(p => p.slug === slug && p.status === 'published');

  if (!project) {
    root.innerHTML = `
      <div class="empty-state">
        <h2>Project Unavailable</h2>
        <p>This project could not be found or is no longer published.</p>
        <a class="btn btn--primary" href="works.html" style="margin-top:1rem">Back to Works</a>
      </div>`;
    return;
  }

  const cats = window.Data.categories();
  const catName = cats.find(c => c.id === project.category)?.name || 'Uncategorised';
  const acq = project.acquisition || {};
  const currency = window.Utils.detectCurrency();
  const isAvailable = acq.enabled && acq.status === 'available';
  const price = currency === 'NGN' ? acq.priceNGN : acq.priceUSD;

  document.title = `${project.title} — P3ntagon`;

  root.innerHTML = `
    <div class="project-detail__hero">
      <div class="section-head__eyebrow">${window.Utils.esc(catName)}</div>
      <h1 class="section-head__title">${window.Utils.esc(project.title)}</h1>
      <p class="muted" style="max-width:60ch">${window.Utils.esc(project.shortDescription)}</p>
      <div class="project-detail__meta">
        <span class="chip">${window.Utils.esc(project.type || 'Project')}</span>
        ${project.date ? `<span class="chip">${window.Utils.formatDate(project.date)}</span>` : ''}
        ${project.tools ? `<span class="chip">${window.Utils.esc(project.tools)}</span>` : ''}
        ${isAvailable ? `<span class="chip" style="background:var(--accent);color:var(--accent-contrast);border-color:var(--accent)">Available Original</span>` : ''}
      </div>
    </div>

    ${project.cover ? `<img class="project-detail__cover" src="${window.Utils.esc(project.cover)}" alt="${window.Utils.esc(project.title)}">` : ''}

    <div style="max-width:72ch;margin:2rem 0">
      <p>${window.Utils.esc(project.description)}</p>
    </div>

    ${isAvailable && price ? `
      <div class="card" style="max-width:480px">
        <div class="section-head__eyebrow">Available for Acquisition</div>
        <h3 style="margin:.5rem 0">${window.Utils.formatCurrency(price, currency)}</h3>
        ${acq.description ? `<p class="muted" style="font-size:.92rem">${window.Utils.esc(acq.description)}</p>` : ''}
        ${acq.customisable ? `<p style="font-size:.85rem;color:var(--accent)">✓ Customisation available</p>` : ''}
        <a class="btn btn--primary" style="margin-top:1rem;width:100%" href="${window.Utils.whatsappAcquireUrl(project.title)}" target="_blank" rel="noopener">Acquire This Work</a>
      </div>
    ` : ''}

    ${project.gallery && project.gallery.length ? `
      <div class="project-detail__gallery">
        ${project.gallery.map(src => `<img src="${window.Utils.esc(src)}" alt="Project image" style="border-radius:10px;border:1px solid var(--border)">`).join('')}
      </div>` : ''}

    <div style="margin-top:3rem">
      <a class="btn btn--outline" href="works.html">← Back to Works</a>
    </div>
  `;
});