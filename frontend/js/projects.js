/**
 * P3NTAGON — Project Detail Renderer (API Version)
 */

document.addEventListener('DOMContentLoaded', async () => {
  const root = document.getElementById('project-root');
  if (!root) return;

  // 1. Get slug from URL
  const params = new URLSearchParams(location.search);
  const slug = params.get('slug');

  if (!slug) {
    root.innerHTML = `<div class="empty-state"><h2>Project Unavailable</h2><p>No project specified.</p><a class="btn btn--primary" href="works.html" style="margin-top:1rem">Back to Works</a></div>`;
    return;
  }

  try {
    // 2. Fetch project from API
    const res = await fetch(`https://p3ntagon-backend.onrender.com/api/projects/${slug}`);
    
    if (!res.ok) {
      throw new Error('Project not found');
    }

    const project = await res.json();

    // 3. Setup Variables
    const catName = project.category ? project.category.name : 'Uncategorised';
    const currency = window.Utils.detectCurrency();
    
    // Map Prisma fields
    const acq = {
      enabled: project.acqEnabled,
      status: project.acqStatus,
      priceNGN: project.priceNGN,
      priceUSD: project.priceUSD,
      description: project.acqDescription,
      customisable: project.acqCustomisable
    };
    const isAvailable = acq.enabled && acq.status === 'available';
    
    // 4. Format Prices
    let displayPrice = '';
    if (isAvailable) {
        if (currency === 'NGN') {
           const ngn = acq.priceNGN ? window.Utils.formatCurrency(acq.priceNGN, 'NGN') : '';
           const usd = acq.priceUSD ? window.Utils.formatCurrency(acq.priceUSD, 'USD') : '';
           displayPrice = `${ngn} <span style="font-size:0.6em;opacity:0.7;font-weight:normal"> / ${usd}</span>`;
        } else {
           displayPrice = acq.priceUSD ? window.Utils.formatCurrency(acq.priceUSD, 'USD') : '';
        }
    }

    document.title = `${project.title} — P3ntagon`;

    // 5. Build HTML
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
        <p style="margin-bottom: 1.5rem;">${window.Utils.esc(project.description)}</p>
        
        ${project.liveUrl ? `
          <a href="${window.Utils.esc(project.liveUrl)}" target="_blank" rel="noopener" class="btn btn--outline">
            Visit Live Site ↗
          </a>
        ` : ''}

        ${project.projectDocument ? `
          <button class="btn btn--outline" id="download-project-doc">
            Download Project File
          </button>
        ` : ''}
      </div>

      ${isAvailable && displayPrice ? `
        <div class="card" style="max-width:480px">
          <div class="section-head__eyebrow">Available for Acquisition</div>
          <h3 style="margin:.5rem 0">${displayPrice}</h3>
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

  } catch (err) {
    console.error(err);
    root.innerHTML = `
      <div class="empty-state">
        <h2>Project Unavailable</h2>
        <p>This project could not be found or is no longer published.</p>
        <a class="btn btn--primary" href="works.html" style="margin-top:1rem">Back to Works</a>
      </div>`;

          const docBtn = document.getElementById('download-project-doc');
    if (docBtn && project.projectDocument) {
      docBtn.addEventListener('click', (e) => {
        e.preventDefault();
        let extension = 'pdf';
        const match = project.projectDocument.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+).*,/);
        if (match && match[1]) {
          if (match[1].includes('wordprocessingml')) extension = 'docx';
          else if (match[1].includes('msword')) extension = 'doc';
        }
        
        // Force download with a specific name
        const link = document.createElement('a');
        link.href = project.projectDocument;
        link.download = `${project.title} - Project Document.${extension}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      });
    }
  }
});