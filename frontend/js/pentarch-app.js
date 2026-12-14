/**
 * P3NTAGON — The PentArch Application
 * Dashboard rendering + admin CRUD for all content.
 */

document.addEventListener('DOMContentLoaded', () => {
  if (!window.Storage.isAuthed()) {
    window.location.href = 'login.html';
    return;
  }

  window.Storage.seed();
  window.Theme.init();

  const root = document.getElementById('pentarch-content');
  const title = document.querySelector('.pentarch-header h1');

  // Sidebar toggle
  const toggle = document.getElementById('sidebar-toggle');
  const sidebar = document.getElementById('sidebar');
  toggle?.addEventListener('click', () => sidebar.classList.toggle('is-open'));

  // Logout
  document.getElementById('logout-btn')?.addEventListener('click', e => {
    e.preventDefault();
    window.Storage.clearSession();
    window.location.href = 'login.html';
  });

  // Route from hash
  const routes = {
    '': renderOverview,
    '#profile': renderProfile,
    '#about': renderAbout,
    '#services': renderServices,
    '#projects': renderProjects,
    '#categories': renderCategories,
    '#originals': renderOriginals,
    '#testimonials': renderTestimonials,
    '#contacts': renderContacts,
    '#media': renderMedia,
    '#appearance': renderAppearance,
    '#settings': renderSettings,
    '#data': renderData,
    '#account': renderAccount
  };

  function route() {
    const hash = location.hash;
    const fn = routes[hash] || renderOverview;
    document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('is-active'));
    const active = document.querySelector(`.sidebar-link[href="dashboard.html${hash}"]`);
    if (active) active.classList.add('is-active');
    root.innerHTML = '';
    fn();
    sidebar?.classList.remove('is-open');
  }

  window.addEventListener('hashchange', route);
  route();

  // ============================================================
  //   OVERVIEW
  // ============================================================
     async function renderOverview() {
    title.textContent = 'Office Overview';
    root.innerHTML = `<div class="panel"><p class="muted">Loading overview...</p></div>`;

    try {
      const [projectsRes, servicesRes, testimonialsRes, contactsRes] = await Promise.all([
        fetch('https://p3ntagon-backend.onrender.com/api/projects'),
        fetch('https://p3ntagon-backend.onrender.com/api/services'),
        fetch('https://p3ntagon-backend.onrender.com/api/testimonials'),
        fetch('https://p3ntagon-backend.onrender.com/api/contacts')
      ]);

      // Safety check: Did the API actually return an array?
      const projects = await projectsRes.json();
      const services = await servicesRes.json();
      const testimonials = await testimonialsRes.json();
      const contacts = await contactsRes.json();

      if (!Array.isArray(projects) || !Array.isArray(services) || !Array.isArray(testimonials) || !Array.isArray(contacts)) {
        throw new Error("Invalid data received from the server. Check backend logs.");
      }

      const stats = [
        ['Total Projects', projects.length],
        ['Published', projects.filter(p => p.status === 'published').length],
        ['Drafts', projects.filter(p => p.status === 'draft').length],
        ['Available Originals', projects.filter(p => p.acqEnabled && p.acqStatus === 'available').length],
        ['Acquired', projects.filter(p => p.acqStatus === 'acquired').length],
        ['Active Services', services.filter(s => s.active).length],
        ['Published Testimonials', testimonials.filter(t => t.status === 'published').length],
        ['Visible Contacts', contacts.filter(c => c.visible).length]
      ];

      root.innerHTML = `
        <div class="stat-grid">
          ${stats.map(([label, val]) => `
            <div class="stat-card">
              <div class="stat-card__label">${label}</div>
              <div class="stat-card__value">${val}</div>
            </div>`).join('')}
        </div>

        <div class="quick-actions">
          <button class="btn btn--primary btn--sm" data-quick="project">+ New Project</button>
          <button class="btn btn--outline btn--sm" data-quick="service">+ New Service</button>
          <button class="btn btn--outline btn--sm" data-quick="profile">Edit Profile</button>
          <button class="btn btn--outline btn--sm" data-quick="settings">Website Settings</button>
        </div>

        <div class="panel">
          <h2>Recent Projects</h2>
          ${projects.length ? `
            <div class="admin-table-wrap">
              <table class="admin-table">
                <thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Featured</th></tr></thead>
                <tbody>
                  ${projects.slice(0, 6).map(p => `
                    <tr>
                      <td>${window.Utils.esc(p.title)}</td>
                      <td>${p.category ? window.Utils.esc(p.category.name) : '—'}</td>
                      <td>${p.status}</td>
                      <td>${p.featured ? '★' : '—'}</td>
                    </tr>`).join('')}
                </tbody>
              </table>
            </div>` : `<div class="admin-empty">No projects yet. Create your first one.</div>`}
        </div>

        <div class="panel">
          <h2>Data & Backup</h2>
          <p class="muted" style="font-size:.88rem">Export a full backup of portfolio content. Media files are stored separately in IndexedDB.</p>
          <div class="quick-actions" style="margin-top:1rem;margin-bottom:0">
            <button class="btn btn--outline btn--sm" data-export>Export JSON</button>
            <a class="btn btn--ghost btn--sm" href="#data">Manage Data →</a>
          </div>
        </div>
      `;

      root.querySelectorAll('[data-quick]').forEach(b => b.addEventListener('click', () => {
        const map = { project: '#projects', service: '#services', profile: '#profile', settings: '#settings' };
        location.hash = map[b.dataset.quick];
      }));

      root.querySelector('[data-export]')?.addEventListener('click', exportJSON);
    } catch (err) {
      root.innerHTML = `<div class="panel"><div class="admin-empty">Error loading dashboard: ${err.message}</div></div>`;
    }
  }

  function catName(id) {
    return window.Data.categories().find(c => c.id === id)?.name || '—';
  }

  // ============================================================
  //   PROFILE
  // ============================================================
     async function renderProfile() {
    title.textContent = 'Profile Management';
    root.innerHTML = `<div class="panel"><p class="muted">Loading profile...</p></div>`;

    try {
      // 1. Fetch profile from API
      const res = await fetch('https://p3ntagon-backend.onrender.com/api/profile');
      const p = await res.json();
      
      const hasPhoto = p.photo && p.photo.trim() !== '';

      root.innerHTML = `
        <div class="panel">
          <h2>Public Profile</h2>
          <form id="profile-form" class="stack">
            <div class="form-field"><label>Name</label><input name="name" value="${window.Utils.esc(p.name || '')}"></div>
            <div class="form-field"><label>Professional Identity</label><input name="identity" value="${window.Utils.esc(p.identity || '')}"></div>
            <div class="form-field"><label>Professional Title</label><input name="title" value="${window.Utils.esc(p.title || '')}"></div>
            <div class="form-field"><label>Tagline</label><input name="tagline" value="${window.Utils.esc(p.tagline || '')}"></div>
            <div class="form-field"><label>Hero Description</label><textarea name="description" rows="4">${window.Utils.esc(p.description || '')}</textarea></div>
            
            <div class="form-field">
              <label>Profile Photo</label>
              <div style="display:flex;gap:10px;margin-bottom:10px; flex-wrap:wrap;">
                 <input name="photo" id="profile-photo-url" value="${window.Utils.esc(p.photo || '')}" placeholder="URL or Data URI" style="flex:1; min-width:200px;">
                 <input type="file" id="profile-photo-upload" accept="image/*" style="display:none">
                 <button type="button" class="btn btn--outline btn--sm" onclick="document.getElementById('profile-photo-upload').click()">Upload</button>
                 <button type="button" class="btn btn--ghost btn--sm" id="profile-photo-clear" style="color:#b3261e; ${!hasPhoto ? 'display:none' : ''}">Remove</button>
              </div>
              <img id="profile-photo-preview" src="${window.Utils.esc(p.photo || '')}" style="width:100px;height:100px;object-fit:cover;border-radius:8px;border:1px solid var(--border);${!hasPhoto ? 'display:none' : ''}">
            </div>

            <div class="form-field"><label>Specialisations (one per line)</label>
              <textarea name="specialisations" rows="4">${(p.specialisations || []).join('\n')}</textarea>
            </div>
            <button class="btn btn--primary" type="submit" id="save-profile-btn">Save Profile</button>
          </form>
        </div>
      `;

      // Bind file uploads (using your existing Utils function)
      const photoUrlInput = root.querySelector('#profile-photo-url');
      const photoUploadInput = root.querySelector('#profile-photo-upload');
      const photoPreview = root.querySelector('#profile-photo-preview');
      const clearBtn = root.querySelector('#profile-photo-clear');
      
      window.Utils.setupFileUpload(photoUploadInput, photoUrlInput, (dataUrl) => {
        photoPreview.src = dataUrl;
        photoPreview.style.display = 'block';
        clearBtn.style.display = 'inline-block';
      });

      clearBtn.addEventListener('click', () => {
        photoUrlInput.value = '';
        photoPreview.src = '';
        photoPreview.style.display = 'none';
        clearBtn.style.display = 'none';
      });

      // Handle Form Submission via API
      root.querySelector('#profile-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = root.querySelector('#save-profile-btn');
        btn.textContent = 'Saving...';
        btn.disabled = true;

        const f = e.target;
        const payload = {
          name: f.name.value.trim(),
          identity: f.identity.value.trim(),
          title: f.title.value.trim(),
          tagline: f.tagline.value.trim(),
          description: f.description.value.trim(),
          photo: f.photo.value.trim(),
          specialisations: f.specialisations.value.split('\n').map(s => s.trim()).filter(Boolean)
        };

        try {
          const token = localStorage.getItem('p3_token');
          const putRes = await fetch('https://p3ntagon-backend.onrender.com/api/profile', {
            method: 'PUT',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(payload)
          });

          if (!putRes.ok) throw new Error('Failed to save profile');
          
          window.Utils.toast('Profile updated in database!', 'success');
        } catch (err) {
          window.Utils.toast(err.message, 'error');
        } finally {
          btn.textContent = 'Save Profile';
          btn.disabled = false;
        }
      });

    } catch (err) {
      root.innerHTML = `<div class="panel"><div class="admin-empty">Failed to load profile: ${err.message}</div></div>`;
    }
  }``

  // ============================================================
  //   ABOUT
  // ============================================================
     async function renderAbout() {
    title.textContent = 'About Management';
    root.innerHTML = `<div class="panel"><p class="muted">Loading...</p></div>`;

    try {
      const res = await fetch('https://p3ntagon-backend.onrender.com/api/about');
      const a = await res.json();
      
      root.innerHTML = `
        <div class="panel">
          <h2>About Section</h2>
          <form id="about-form" class="stack">
            <div class="form-field"><label>Heading</label><input name="heading" value="${window.Utils.esc(a.heading || '')}"></div>
            <div class="form-field"><label>Biography</label><textarea name="biography" rows="4">${window.Utils.esc(a.biography || '')}</textarea></div>
            <div class="form-field"><label>Professional Background</label><textarea name="background" rows="4">${window.Utils.esc(a.background || '')}</textarea></div>
            <div class="form-field"><label>Creative Philosophy</label><textarea name="philosophy" rows="3">${window.Utils.esc(a.philosophy || '')}</textarea></div>
            
            <div class="form-field">
              <label>Résumé / CV</label>
              <div style="display:flex;gap:10px;margin-bottom:10px; flex-wrap:wrap;">
                 <input name="resumeUrl" id="resume-url" value="${window.Utils.esc(a.resumeUrl || '')}" placeholder="URL or Data URI" style="flex:1; min-width:200px;">
                 <input type="file" id="resume-upload" accept=".pdf,.doc,.docx" style="display:none">
                 <button type="button" class="btn btn--outline btn--sm" onclick="document.getElementById('resume-upload').click()">Upload File</button>
                 <button type="button" class="btn btn--ghost btn--sm" id="clear-resume-btn" style="color: #b3261e; ${!a.resumeUrl ? 'display:none' : ''}">Remove</button>
              </div>
            </div>

            <div class="form-field"><label>Published</label><select name="published">
              <option value="true" ${a.published ? 'selected' : ''}>Yes</option>
              <option value="false" ${!a.published ? 'selected' : ''}>No</option>
            </select></div>
            <button class="btn btn--primary" type="submit" id="save-about-btn">Save About</button>
          </form>
        </div>
      `;

      const resumeUrlInput = root.querySelector('#resume-url');
      const resumeUploadInput = root.querySelector('#resume-upload');
      const clearResumeBtn = root.querySelector('#clear-resume-btn');
      
      window.Utils.setupFileUpload(resumeUploadInput, resumeUrlInput, () => {
        clearResumeBtn.style.display = 'inline-block';
        window.Utils.toast('CV uploaded successfully', 'success');
      });

      clearResumeBtn.addEventListener('click', () => {
        if(confirm('Are you sure you want to remove the current CV?')) {
          resumeUrlInput.value = '';
          clearResumeBtn.style.display = 'none';
          window.Utils.toast('CV removed. Remember to click "Save About".', 'info');
        }
      });

      root.querySelector('#about-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = root.querySelector('#save-about-btn');
        btn.textContent = 'Saving...';
        btn.disabled = true;

        const f = e.target;
        const payload = {
          heading: f.heading.value.trim(),
          biography: f.biography.value.trim(),
          background: f.background.value.trim(),
          philosophy: f.philosophy.value.trim(),
          resumeUrl: f.resumeUrl.value.trim(),
          published: f.published.value === 'true'
        };

        try {
          const token = localStorage.getItem('p3_token');
          const putRes = await fetch('https://p3ntagon-backend.onrender.com/api/about', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify(payload)
          });
          if (!putRes.ok) throw new Error('Failed to save');
          window.Utils.toast('About section saved.', 'success');
        } catch (err) {
          window.Utils.toast(err.message, 'error');
        } finally {
          btn.textContent = 'Save About';
          btn.disabled = false;
        }
      });
    } catch (err) {
      root.innerHTML = `<div class="panel"><div class="admin-empty">Error: ${err.message}</div></div>`;
    }
  }

  // ============================================================
  //   SERVICES
  // ============================================================
    async function renderServices() {
    title.textContent = 'Services Management';
    root.innerHTML = `<div class="panel"><p class="muted">Loading...</p></div>`;
    try {
      const res = await fetch('https://p3ntagon-backend.onrender.com/api/services');
      const list = await res.json();
      root.innerHTML = `
        <div class="quick-actions"><button class="btn btn--primary btn--sm" id="add-service">+ Add Service</button></div>
        <div class="panel"><h2>All Services</h2>
          ${list.length ? `<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Name</th><th>Starting Price</th><th>Active</th><th>Order</th><th></th></tr></thead><tbody>${list.map(s => `<tr><td>${window.Utils.esc(s.name)}</td><td>${window.Utils.esc(s.startingPrice || '—')}</td><td>${s.active ? '✓' : '—'}</td><td>${s.order || 0}</td><td><button class="btn btn--ghost btn--sm" data-edit="${s.id}">Edit</button><button class="btn btn--ghost btn--sm" data-del="${s.id}">Delete</button></td></tr>`).join('')}</tbody></table></div>` : `<div class="admin-empty">No services yet.</div>`}
        </div>`;
      
      root.querySelector('#add-service').addEventListener('click', () => editService(null));
      root.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => editService(b.dataset.edit)));
      root.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', async () => {
        if (!confirm('Delete?')) return;
        await fetch(`https://p3ntagon-backend.onrender.com/api/services/${b.dataset.del}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${localStorage.getItem('p3_token')}` } });
        renderServices();
      }));
    } catch (e) { root.innerHTML = `<p>Error: ${e.message}</p>`; }
  }

  async function editService(id) {
    let svc = { name: '', shortDescription: '', description: '', image: '', startingPrice: '', whatsappMessage: '', active: true, order: 1 };
    if (id) {
      const res = await fetch('https://p3ntagon-backend.onrender.com/api/services');
      svc = (await res.json()).find(s => s.id === id);
    }
    const hasImage = svc.image && svc.image.trim() !== '';
    root.innerHTML = `
      <div class="panel"><h2>${id ? 'Edit' : 'Add'} Service</h2>
        <form id="svc-form" class="stack">
          <div class="form-field"><label>Name</label><input name="name" value="${window.Utils.esc(svc.name)}" required></div>
          <div class="form-field"><label>Short Description</label><textarea name="shortDescription" rows="2">${window.Utils.esc(svc.shortDescription || '')}</textarea></div>
          <div class="form-field"><label>Detailed Description</label><textarea name="description" rows="4">${window.Utils.esc(svc.description || '')}</textarea></div>
          <div class="form-field">
            <label>Service Image</label>
            <div style="display:flex;gap:10px;margin-bottom:10px; flex-wrap:wrap;">
               <input name="image" id="svc-img-url" value="${window.Utils.esc(svc.image || '')}" placeholder="URL or Data URI" style="flex:1; min-width:200px;">
               <input type="file" id="svc-img-upload" accept="image/*" style="display:none">
               <button type="button" class="btn btn--outline btn--sm" onclick="document.getElementById('svc-img-upload').click()">Upload</button>
               <button type="button" class="btn btn--ghost btn--sm" id="svc-img-clear" style="color:#b3261e; ${!hasImage ? 'display:none' : ''}">Remove</button>
            </div>
            <img id="svc-img-preview" src="${window.Utils.esc(svc.image || '')}" style="max-width:100%;height:100px;object-fit:cover;border-radius:8px;border:1px solid var(--border);${!hasImage ? 'display:none' : ''}">
          </div>
          <div class="form-field"><label>Starting Price</label><input name="startingPrice" value="${window.Utils.esc(svc.startingPrice || '')}"></div>
          <div class="form-field"><label>Custom WhatsApp Message</label><textarea name="whatsappMessage" rows="3">${window.Utils.esc(svc.whatsappMessage || '')}</textarea></div>
          <div class="form-field"><label>Active</label><select name="active"><option value="true" ${svc.active ? 'selected' : ''}>Yes</option><option value="false" ${!svc.active ? 'selected' : ''}>No</option></select></div>
          <div class="form-field"><label>Order</label><input name="order" type="number" value="${svc.order || 1}"></div>
          <div class="quick-actions" style="margin-bottom:0"><button class="btn btn--primary" type="submit">Save</button><button class="btn btn--outline" type="button" id="cancel">Cancel</button></div>
        </form>
      </div>`;
      
    const imgUrlInput = root.querySelector('#svc-img-url');
    const imgUploadInput = root.querySelector('#svc-img-upload');
    const imgPreview = root.querySelector('#svc-img-preview');
    const clearBtn = root.querySelector('#svc-img-clear');
    window.Utils.setupFileUpload(imgUploadInput, imgUrlInput, (dataUrl) => { imgPreview.src = dataUrl; imgPreview.style.display = 'block'; clearBtn.style.display = 'inline-block'; });
    clearBtn.addEventListener('click', () => { imgUrlInput.value = ''; imgPreview.src = ''; imgPreview.style.display = 'none'; clearBtn.style.display = 'none'; });

    root.querySelector('#cancel').addEventListener('click', renderServices);
    root.querySelector('#svc-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = e.target;
      const payload = { name: f.name.value.trim(), shortDescription: f.shortDescription.value.trim(), description: f.description.value.trim(), image: f.image.value.trim(), startingPrice: f.startingPrice.value.trim(), whatsappMessage: f.whatsappMessage.value.trim(), active: f.active.value === 'true', order: Number(f.order.value) || 1 };
      const url = id ? `https://p3ntagon-backend.onrender.com/api/services/${id}` : 'https://p3ntagon-backend.onrender.com/api/services';
      const method = id ? 'PUT' : 'POST';
      await fetch(url, { method, headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('p3_token')}` }, body: JSON.stringify(payload) });
      window.Utils.toast('Service saved.', 'success'); renderServices();
    });
  }

  // ============================================================
  //   PROJECTS
  // ============================================================
    async function renderProjects() {
    title.textContent = 'Projects Management';
    root.innerHTML = `<div class="panel"><p class="muted">Loading projects...</p></div>`;

    try {
      const res = await fetch('https://p3ntagon-backend.onrender.com/api/projects');
      const list = await res.json();
      list.sort((a, b) => (a.order || 0) - (b.order || 0));

      root.innerHTML = `
        <div class="quick-actions">
          <button class="btn btn--primary btn--sm" id="add-project">+ New Project</button>
        </div>
        <div class="panel">
          <h2>All Projects</h2>
          ${list.length ? `
            <div class="admin-table-wrap">
              <table class="admin-table">
                <thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Featured</th><th>Acquisition</th><th></th></tr></thead>
                <tbody>
                  ${list.map(p => `
                    <tr>
                      <td>${window.Utils.esc(p.title)}</td>
                      <td>${p.category ? window.Utils.esc(p.category.name) : '—'}</td>
                      <td>${p.status}</td>
                      <td>${p.featured ? '★' : '—'}</td>
                      <td>${p.acqEnabled ? p.acqStatus : 'regular'}</td>
                      <td>
                        <button class="btn btn--ghost btn--sm" data-edit="${p.id}">Edit</button>
                        <button class="btn btn--ghost btn--sm" data-dup="${p.id}">Duplicate</button>
                        <button class="btn btn--ghost btn--sm" data-del="${p.id}">Delete</button>
                      </td>
                    </tr>`).join('')}
                </tbody>
              </table>
            </div>` : `<div class="admin-empty">No projects yet.</div>`}
        </div>
      `;

      root.querySelector('#add-project').addEventListener('click', () => editProject(null));
      root.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => editProject(b.dataset.edit)));
      
      // Delete Logic
      root.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', async () => {
        if (!confirm('Delete this project?')) return;
        try {
          const token = localStorage.getItem('p3_token');
          const delRes = await fetch(`https://p3ntagon-backend.onrender.com/api/projects/${b.dataset.del}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (!delRes.ok) throw new Error('Failed to delete');
          window.Utils.toast('Project deleted.', 'success');
          renderProjects();
        } catch (err) {
          window.Utils.toast(err.message, 'error');
        }
      }));

      // Duplicate Logic
      root.querySelectorAll('[data-dup]').forEach(b => b.addEventListener('click', async () => {
        try {
          const token = localStorage.getItem('p3_token');
          const orig = list.find(p => p.id === b.dataset.dup);
          
          // Create a copy payload
          const payload = {
            ...orig,
            title: orig.title + ' (Copy)',
            slug: orig.slug + '-copy',
            status: 'draft',
            featured: false,
            categoryId: orig.category?.id || null,
            acquisition: {
              enabled: orig.acqEnabled,
              status: orig.acqStatus,
              priceNGN: orig.priceNGN,
              priceUSD: orig.priceUSD,
              description: orig.acqDescription,
              customisable: orig.acqCustomisable
            }
          };
          
          const dupRes = await fetch('https://p3ntagon-backend.onrender.com/api/projects', {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(payload)
          });
          if (!dupRes.ok) throw new Error('Failed to duplicate');
          window.Utils.toast('Project duplicated.', 'success');
          renderProjects();
        } catch (err) {
          window.Utils.toast(err.message, 'error');
        }
      }));
    } catch (err) {
      root.innerHTML = `<div class="panel"><div class="admin-empty">Error: ${err.message}</div></div>`;
    }
  }

  async function editProject(id) {
    try {
      const catsRes = await fetch('https://p3ntagon-backend.onrender.com/api/categories');
      const cats = await catsRes.json();

      let proj = {
        title: '', slug: '', shortDescription: '', description: '', cover: '', gallery: [],
        date: new Date().toISOString().slice(0, 10), tools: '', type: '', liveUrl: '', 
        projectDocument: '',
        featured: false, status: 'draft', order: 1, categoryId: cats[0]?.id || '',
        acquisition: { enabled: false, status: 'regular', priceNGN: '', priceUSD: '', description: '', customisable: false }
      };

      if (id) {
        const projRes = await fetch(`https://p3ntagon-backend.onrender.com/api/projects`);
        const allProjs = await projRes.json();
        const found = allProjs.find(p => p.id === id);
        if (found) {
          proj = {
            ...found,
            categoryId: found.category?.id || '',
            date: found.date ? new Date(found.date).toISOString().slice(0,10) : '',
            projectDocument: found.projectDocument || '',
            acquisition: {
              enabled: found.acqEnabled,
              status: found.acqStatus,
              priceNGN: found.priceNGN || '',
              priceUSD: found.priceUSD || '',
              description: found.acqDescription || '',
              customisable: found.acqCustomisable
            }
          };
        }
      }

      const acq = proj.acquisition;
      const hasCover = proj.cover && proj.cover.trim() !== '';
      const hasDoc = proj.projectDocument && proj.projectDocument.trim() !== '';

      root.innerHTML = `
        <div class="panel">
          <h2>${id ? 'Edit' : 'New'} Project</h2>
          <form id="proj-form" class="stack">
            <div class="form-field"><label>Title</label><input name="title" value="${window.Utils.esc(proj.title)}" required></div>
            <div class="form-field"><label>Slug</label><input name="slug" value="${window.Utils.esc(proj.slug)}" required></div>
            <div class="form-field"><label>Category</label><select name="categoryId">
              ${cats.map(c => `<option value="${c.id}" ${proj.categoryId === c.id ? 'selected' : ''}>${window.Utils.esc(c.name)}</option>`).join('')}
            </select></div>
            <div class="form-field"><label>Short Description</label><input name="shortDescription" value="${window.Utils.esc(proj.shortDescription)}"></div>
            <div class="form-field"><label>Detailed Description</label><textarea name="description" rows="5">${window.Utils.esc(proj.description)}</textarea></div>
            
            <div class="form-field">
              <label>Cover Image</label>
              <div style="display:flex;gap:10px;margin-bottom:10px; flex-wrap:wrap;">
                 <input name="cover" id="proj-cover-url" value="${window.Utils.esc(proj.cover || '')}" placeholder="URL" style="flex:1; min-width:200px;">
                 <input type="file" id="proj-cover-upload" accept="image/*" style="display:none">
                 <button type="button" class="btn btn--outline btn--sm" onclick="document.getElementById('proj-cover-upload').click()">Upload</button>
                 <button type="button" class="btn btn--ghost btn--sm" id="proj-cover-clear" style="color:#b3261e; ${!hasCover ? 'display:none' : ''}">Remove</button>
              </div>
              <img id="proj-cover-preview" src="${window.Utils.esc(proj.cover || '')}" style="max-width:100%;height:150px;object-fit:cover;border-radius:8px;border:1px solid var(--border);${!hasCover ? 'display:none' : ''}">
            </div>

            <div class="form-field">
              <label>Gallery Images (One URL per line)</label>
              <textarea name="gallery" id="proj-gallery-textarea" rows="3">${(proj.gallery || []).join('\n')}</textarea>
              <div style="margin-top:10px; display:flex; gap:10px; flex-wrap:wrap;">
                <input type="file" id="proj-gallery-upload" accept="image/*" multiple style="display:none">
                <button type="button" class="btn btn--outline btn--sm" onclick="document.getElementById('proj-gallery-upload').click()">+ Add Images</button>
                <button type="button" class="btn btn--ghost btn--sm" id="proj-gallery-clear" style="color:#b3261e;">Clear Gallery</button>
              </div>
            </div>

            <div class="form-field">
              <label>Project Document (PDF / DOCX)</label>
              <div style="display:flex;gap:10px;margin-bottom:10px; flex-wrap:wrap;">
                 <input name="projectDocument" id="proj-doc-url" value="${window.Utils.esc(proj.projectDocument || '')}" placeholder="URL" style="flex:1; min-width:200px;">
                 <input type="file" id="proj-doc-upload" accept=".pdf,.doc,.docx" style="display:none">
                 <button type="button" class="btn btn--outline btn--sm" onclick="document.getElementById('proj-doc-upload').click()">Upload File</button>
                 <button type="button" class="btn btn--ghost btn--sm" id="proj-doc-clear" style="color:#b3261e; ${!hasDoc ? 'display:none' : ''}">Remove</button>
              </div>
            </div>

            <div class="form-field"><label>Tools / Technologies</label><input name="tools" value="${window.Utils.esc(proj.tools || '')}"></div>
            <div class="form-field"><label>Project Type</label><input name="type" value="${window.Utils.esc(proj.type || '')}"></div>
            <div class="form-field"><label>Date</label><input type="date" name="date" value="${proj.date || ''}"></div>
            <div class="form-field"><label>Live URL</label><input name="liveUrl" value="${window.Utils.esc(proj.liveUrl || '')}"></div>
            <div class="form-field"><label>Order</label><input type="number" name="order" value="${proj.order || 1}"></div>
            <div class="form-field"><label>Featured</label><select name="featured">
              <option value="true" ${proj.featured ? 'selected' : ''}>Yes</option>
              <option value="false" ${!proj.featured ? 'selected' : ''}>No</option></select></div>
            <div class="form-field"><label>Status</label><select name="status">
              <option value="draft" ${proj.status === 'draft' ? 'selected' : ''}>Draft</option>
              <option value="published" ${proj.status === 'published' ? 'selected' : ''}>Published</option>
            </select></div>

            <h3 style="margin-top:1.5rem;font-size:1rem">Acquisition</h3>
            <div class="form-field"><label>Available Original</label><select name="acqEnabled">
              <option value="false" ${!acq.enabled ? 'selected' : ''}>No</option>
              <option value="true" ${acq.enabled ? 'selected' : ''}>Yes — Available Original</option>
            </select></div>
            <div class="form-field"><label>Acquisition Status</label><select name="acqStatus">
              <option value="regular" ${acq.status === 'regular' ? 'selected' : ''}>Regular</option>
              <option value="available" ${acq.status === 'available' ? 'selected' : ''}>Available</option>
              <option value="acquired" ${acq.status === 'acquired' ? 'selected' : ''}>Acquired</option>
            </select></div>
            <div class="form-field"><label>Price (₦ NGN)</label><input name="priceNGN" value="${window.Utils.esc(acq.priceNGN || '')}"></div>
            <div class="form-field"><label>Price ($ USD)</label><input name="priceUSD" value="${window.Utils.esc(acq.priceUSD || '')}"></div>
            <div class="form-field"><label>Acquisition Description</label><textarea name="acqDesc" rows="2">${window.Utils.esc(acq.description || '')}</textarea></div>
            <div class="form-field"><label>Customisation Available</label><select name="acqCustom">
              <option value="false" ${!acq.customisable ? 'selected' : ''}>No</option>
              <option value="true" ${acq.customisable ? 'selected' : ''}>Yes</option>
            </select></div>

            <div class="quick-actions" style="margin-bottom:0">
              <button class="btn btn--primary" type="submit" id="save-proj-btn">Save Project</button>
              <button class="btn btn--outline" type="button" id="cancel">Cancel</button>
            </div>
          </form>
        </div>
      `;

      // File Upload Bindings
      const coverUrlInput = root.querySelector('#proj-cover-url');
      const coverUploadInput = root.querySelector('#proj-cover-upload');
      const coverPreview = root.querySelector('#proj-cover-preview');
      const coverClearBtn = root.querySelector('#proj-cover-clear');
      window.Utils.setupFileUpload(coverUploadInput, coverUrlInput, (url) => {
        coverPreview.src = url; coverPreview.style.display = 'block'; coverClearBtn.style.display = 'inline-block';
      });
      coverClearBtn.addEventListener('click', () => {
        coverUrlInput.value = ''; coverPreview.src = ''; coverPreview.style.display = 'none'; coverClearBtn.style.display = 'none';
      });

      const docUrlInput = root.querySelector('#proj-doc-url');
      const docUploadInput = root.querySelector('#proj-doc-upload');
      const docClearBtn = root.querySelector('#proj-doc-clear');
      window.Utils.setupFileUpload(docUploadInput, docUrlInput, () => {
        docClearBtn.style.display = 'inline-block';
      });
      docClearBtn.addEventListener('click', () => {
        docUrlInput.value = ''; docClearBtn.style.display = 'none';
      });

      const galleryUploadInput = root.querySelector('#proj-gallery-upload');
      const galleryTextarea = root.querySelector('#proj-gallery-textarea');
      const galleryClearBtn = root.querySelector('#proj-gallery-clear');

            galleryUploadInput.addEventListener('change', async (e) => {
        const files = Array.from(e.target.files);
        if (!files.length) return;

        let existing = galleryTextarea.value.split('\n').filter(Boolean);

        for (const file of files) {
          try {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('upload_preset', 'p3ntagon_unsigned');
            formData.append('folder', 'p3ntagon');

            const res = await fetch('https://api.cloudinary.com/v1_1/zmyogwd5/auto/upload', {
              method: 'POST',
              body: formData
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error?.message || 'Upload failed');
            existing.push(data.secure_url);
          } catch (err) {
            window.Utils.toast('Failed to upload one image', 'error');
          }
        }

        galleryTextarea.value = existing.join('\n');
        window.Utils.toast(`Added ${files.length} gallery image(s)`, 'success');
      });

      galleryClearBtn.addEventListener('click', () => {
        if(confirm('Clear all gallery images?')) galleryTextarea.value = '';
      });

      root.querySelector('#cancel').addEventListener('click', renderProjects);

      root.querySelector('#proj-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = root.querySelector('#save-proj-btn');
        btn.textContent = 'Saving...';
        btn.disabled = true;
        const f = e.target;
        const payload = {
          title: f.title.value.trim(),
          slug: f.slug.value.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-'),
          categoryId: f.categoryId.value,
          shortDescription: f.shortDescription.value.trim(),
          description: f.description.value.trim(),
          cover: f.cover.value.trim(),
          gallery: f.gallery.value.split('\n').map(s => s.trim()).filter(Boolean),
          tools: f.tools.value.trim(),
          type: f.type.value.trim(),
          date: f.date.value,
          liveUrl: f.liveUrl.value.trim(),
          projectDocument: f.projectDocument.value.trim(),
          featured: f.featured.value === 'true',
          status: f.status.value,
          order: Number(f.order.value) || 1,
          acquisition: {
            enabled: f.acqEnabled.value === 'true',
            status: f.acqStatus.value,
            priceNGN: f.priceNGN.value.trim(),
            priceUSD: f.priceUSD.value.trim(),
            description: f.acqDesc.value.trim(),
            customisable: f.acqCustom.value === 'true'
          }
        };

        try {
          const token = localStorage.getItem('p3_token');
          const url = id ? `https://p3ntagon-backend.onrender.com/api/projects/${id}` : 'https://p3ntagon-backend.onrender.com/api/projects';
          const method = id ? 'PUT' : 'POST';
          const saveRes = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify(payload)
          });
          if (!saveRes.ok) throw new Error('Failed to save project');
          window.Utils.toast('Project saved.', 'success');
          renderProjects();
        } catch (err) {
          window.Utils.toast(err.message, 'error');
          btn.textContent = 'Save Project';
          btn.disabled = false;
        }
      });
    } catch (err) {
      root.innerHTML = `<div class="panel"><div class="admin-empty">Error loading editor: ${err.message}</div></div>`;
    }
  }

  // ============================================================
  //   CATEGORIES
  // ============================================================
    async function renderCategories() {
    title.textContent = 'Categories Management';
    root.innerHTML = `<div class="panel"><p class="muted">Loading categories...</p></div>`;

    try {
      const res = await fetch('https://p3ntagon-backend.onrender.com/api/categories');
      const list = await res.json();
      list.sort((a, b) => (a.order || 0) - (b.order || 0));

      root.innerHTML = `
        <div class="quick-actions"><button class="btn btn--primary btn--sm" id="add-cat">+ Add Category</button></div>
        <div class="panel">
          <h2>Categories</h2>
          ${list.length ? `
            <div class="admin-table-wrap">
              <table class="admin-table">
                <thead><tr><th>Name</th><th>Active</th><th>Order</th><th></th></tr></thead>
                <tbody>${list.map(c => `
                  <tr><td>${window.Utils.esc(c.name)}</td><td>${c.active ? '✓' : '—'}</td><td>${c.order || 0}</td>
                  <td>
                    <button class="btn btn--ghost btn--sm" data-edit="${c.id}">Edit</button>
                    <button class="btn btn--ghost btn--sm" data-del="${c.id}">Delete</button>
                  </td></tr>`).join('')}</tbody>
              </table>
            </div>` : `<div class="admin-empty">No categories yet.</div>`}
        </div>
      `;
      
      root.querySelector('#add-cat').addEventListener('click', () => editCategory(null));
      root.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => editCategory(b.dataset.edit)));
      
      root.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', async () => {
        const id = b.dataset.del;
        if (!confirm('Delete this category?')) return;
        
        try {
          const token = localStorage.getItem('p3_token');
          const delRes = await fetch(`https://p3ntagon-backend.onrender.com/api/categories/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
          });
          
          const data = await delRes.json();
          if (!delRes.ok) throw new Error(data.error || 'Failed to delete');
          
          window.Utils.toast('Category deleted.', 'success');
          renderCategories();
        } catch (err) {
          window.Utils.toast(err.message, 'error');
        }
      }));
    } catch (err) {
      root.innerHTML = `<div class="panel"><div class="admin-empty">Error loading categories: ${err.message}</div></div>`;
    }
  }

    async function editCategory(id) {
    let cat = { name: '', active: true, order: 1 };
    
    // If editing, fetch the specific category data (optional, but we already have the list, so we'll just fetch all and find it)
    if (id) {
      const res = await fetch('https://p3ntagon-backend.onrender.com/api/categories');
      const all = await res.json();
      cat = all.find(c => c.id === id);
    }

    root.innerHTML = `
      <div class="panel"><h2>${id ? 'Edit' : 'Add'} Category</h2>
        <form id="cat-form" class="stack">
          <div class="form-field"><label>Name</label><input name="name" value="${window.Utils.esc(cat.name)}" required></div>
          <div class="form-field"><label>Active</label><select name="active">
            <option value="true" ${cat.active ? 'selected' : ''}>Yes</option>
            <option value="false" ${!cat.active ? 'selected' : ''}>No</option></select></div>
          <div class="form-field"><label>Order</label><input name="order" type="number" value="${cat.order || 1}"></div>
          <div class="quick-actions" style="margin-bottom:0">
            <button class="btn btn--primary" type="submit" id="save-cat-btn">Save</button>
            <button class="btn btn--outline" type="button" id="cancel">Cancel</button>
          </div>
        </form>
      </div>
    `;
    
    root.querySelector('#cancel').addEventListener('click', renderCategories);
    
    root.querySelector('#cat-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = e.target;
      const btn = root.querySelector('#save-cat-btn');
      btn.textContent = 'Saving...';
      btn.disabled = true;

      const payload = {
        name: f.name.value.trim(),
        active: f.active.value === 'true',
        order: Number(f.order.value) || 1
      };

      try {
        const token = localStorage.getItem('p3_token');
        const url = id ? `https://p3ntagon-backend.onrender.com/api/categories/${id}` : 'https://p3ntagon-backend.onrender.com/api/categories';
        const method = id ? 'PUT' : 'POST';

        const saveRes = await fetch(url, {
          method,
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });

        if (!saveRes.ok) throw new Error('Failed to save category');
        
        window.Utils.toast('Category saved.', 'success');
        renderCategories();
      } catch (err) {
        window.Utils.toast(err.message, 'error');
        btn.textContent = 'Save';
        btn.disabled = false;
      }
    });
  }

  // ============================================================
  //   ORIGINALS
  // ============================================================
    async function renderOriginals() {
    title.textContent = 'Available Originals';
    root.innerHTML = `<div class="panel"><p class="muted">Loading...</p></div>`;

    try {
      const res = await fetch('https://p3ntagon-backend.onrender.com/api/projects');
      const projects = await res.json();
      
      const originals = projects.filter(p => p.acqEnabled);
      const available = originals.filter(p => p.acqStatus === 'available');
      const acquired = originals.filter(p => p.acqStatus === 'acquired');

      root.innerHTML = `
        <div class="stat-grid">
          <div class="stat-card"><div class="stat-card__label">Total Originals</div><div class="stat-card__value">${originals.length}</div></div>
          <div class="stat-card"><div class="stat-card__label">Available</div><div class="stat-card__value">${available.length}</div></div>
          <div class="stat-card"><div class="stat-card__label">Acquired</div><div class="stat-card__value">${acquired.length}</div></div>
        </div>
        <div class="panel">
          <h2>Available Originals</h2>
          ${available.length ? `
            <div class="admin-table-wrap"><table class="admin-table">
              <thead><tr><th>Title</th><th>₦ NGN</th><th>$ USD</th><th>Customisable</th><th></th></tr></thead>
              <tbody>${available.map(p => `
                <tr>
                  <td>${window.Utils.esc(p.title)}</td>
                  <td>${window.Utils.esc(p.priceNGN || '—')}</td>
                  <td>${window.Utils.esc(p.priceUSD || '—')}</td>
                  <td>${p.acqCustomisable ? '✓' : '—'}</td>
                  <td>
                    <button class="btn btn--ghost btn--sm" data-mark-acquired="${p.id}">Mark Acquired</button>
                    <button class="btn btn--ghost btn--sm" data-edit="${p.id}">Edit</button>
                  </td>
                </tr>`).join('')}</tbody>
            </table></div>` : `<div class="admin-empty">No available originals.</div>`}
        </div>
        <div class="panel">
          <h2>Acquired</h2>
          ${acquired.length ? `
            <div class="admin-table-wrap"><table class="admin-table">
              <thead><tr><th>Title</th><th>₦ NGN</th><th>$ USD</th><th></th></tr></thead>
              <tbody>${acquired.map(p => `
                <tr>
                  <td>${window.Utils.esc(p.title)}</td>
                  <td>${window.Utils.esc(p.priceNGN || '—')}</td>
                  <td>${window.Utils.esc(p.priceUSD || '—')}</td>
                  <td>
                    <button class="btn btn--ghost btn--sm" data-unmark="${p.id}">Remove Acquisition</button>
                    <button class="btn btn--ghost btn--sm" data-edit="${p.id}">Edit</button>
                  </td>
                </tr>`).join('')}</tbody>
            </table></div>` : `<div class="admin-empty">No acquired projects.</div>`}
        </div>
      `;

      // Mark Acquired Logic
      root.querySelectorAll('[data-mark-acquired]').forEach(b => b.addEventListener('click', async () => {
        if (!confirm('Mark this project as acquired? It will no longer display an acquisition button publicly.')) return;
        try {
          const token = localStorage.getItem('p3_token');
          const project = projects.find(p => p.id === b.dataset.markAcquired);
          
          const payload = {
            ...project,
            acquisition: { 
              ...project,
              enabled: project.acqEnabled,
              status: 'acquired',
              priceNGN: project.priceNGN,
              priceUSD: project.priceUSD,
              description: project.acqDescription,
              customisable: project.acqCustomisable
            }
          };
          
          await fetch(`https://p3ntagon-backend.onrender.com/api/projects/${b.dataset.markAcquired}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify(payload)
          });
          window.Utils.toast('Marked as acquired.', 'success');
          renderOriginals();
        } catch (err) { window.Utils.toast(err.message, 'error'); }
      }));

      // Remove Acquisition Logic
      root.querySelectorAll('[data-unmark]').forEach(b => b.addEventListener('click', async () => {
        if (!confirm('Remove acquisition status? Project will return to regular.')) return;
        try {
          const token = localStorage.getItem('p3_token');
          const project = projects.find(p => p.id === b.dataset.unmark);
          
          const payload = {
            ...project,
            acquisition: { 
              ...project,
              enabled: false,
              status: 'regular',
              priceNGN: project.priceNGN,
              priceUSD: project.priceUSD,
              description: project.acqDescription,
              customisable: project.acqCustomisable
            }
          };
          
          await fetch(`https://p3ntagon-backend.onrender.com/api/projects/${b.dataset.unmark}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify(payload)
          });
          window.Utils.toast('Acquisition removed.', 'success');
          renderOriginals();
        } catch (err) { window.Utils.toast(err.message, 'error'); }
      }));

      // Edit redirect
      root.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => {
        location.hash = '#projects';
        setTimeout(() => editProject(b.dataset.edit), 50);
      }));

    } catch (err) {
      root.innerHTML = `<div class="panel"><div class="admin-empty">Error: ${err.message}</div></div>`;
    }
  }

  // ============================================================
  //   TESTIMONIALS
  // ============================================================
    async function renderTestimonials() {
    title.textContent = 'Testimonials Management';
    root.innerHTML = `<div class="panel"><p class="muted">Loading...</p></div>`;
    try {
      const res = await fetch('https://p3ntagon-backend.onrender.com/api/testimonials');
      const list = await res.json();
      root.innerHTML = `
        <div class="quick-actions"><button class="btn btn--primary btn--sm" id="add-t">+ Add Testimonial</button></div>
        <div class="panel"><h2>Testimonials</h2>
          ${list.length ? `<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Client</th><th>Status</th><th>Featured</th><th>Order</th><th></th></tr></thead><tbody>${list.map(t => `<tr><td>${window.Utils.esc(t.client || 'Anonymous')}</td><td>${t.status}</td><td>${t.featured ? '★' : '—'}</td><td>${t.order || 0}</td><td><button class="btn btn--ghost btn--sm" data-edit="${t.id}">Edit</button><button class="btn btn--ghost btn--sm" data-del="${t.id}">Delete</button></td></tr>`).join('')}</tbody></table></div>` : `<div class="admin-empty">No testimonials yet.</div>`}
        </div>`;
      
      root.querySelector('#add-t').addEventListener('click', () => editTestimonial(null));
      root.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => editTestimonial(b.dataset.edit)));
      root.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', async () => {
        if (!confirm('Delete?')) return;
        await fetch(`https://p3ntagon-backend.onrender.com/api/testimonials/${b.dataset.del}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${localStorage.getItem('p3_token')}` } });
        renderTestimonials();
      }));
    } catch (e) { root.innerHTML = `<p>Error: ${e.message}</p>`; }
  }

  async function editTestimonial(id) {
    let t = { client: '', review: '', image: '', status: 'draft', featured: false, order: 1 };
    if (id) {
      const res = await fetch('https://p3ntagon-backend.onrender.com/api/testimonials');
      t = (await res.json()).find(x => x.id === id);
    }
    const hasImage = t.image && t.image.trim() !== '';
    root.innerHTML = `
      <div class="panel"><h2>${id ? 'Edit' : 'Add'} Testimonial</h2>
        <form id="t-form" class="stack">
          <div class="form-field"><label>Client Name</label><input name="client" value="${window.Utils.esc(t.client || '')}"></div>
          <div class="form-field"><label>Review</label><textarea name="review" rows="3">${window.Utils.esc(t.review || '')}</textarea></div>
          <div class="form-field">
            <label>Screenshot</label>
            <div style="display:flex;gap:10px;margin-bottom:10px; flex-wrap:wrap;">
               <input name="image" id="t-img-url" value="${window.Utils.esc(t.image || '')}" placeholder="URL or Data URI" style="flex:1; min-width:200px;">
               <input type="file" id="t-img-upload" accept="image/*" style="display:none">
               <button type="button" class="btn btn--outline btn--sm" onclick="document.getElementById('t-img-upload').click()">Upload</button>
               <button type="button" class="btn btn--ghost btn--sm" id="t-img-clear" style="color:#b3261e; ${!hasImage ? 'display:none' : ''}">Remove</button>
            </div>
            <img id="t-img-preview" src="${window.Utils.esc(t.image || '')}" style="max-width:100%;max-height:200px;object-fit:contain;border-radius:8px;border:1px solid var(--border);${!hasImage ? 'display:none' : ''}">
          </div>
          <div class="form-field"><label>Featured</label><select name="featured"><option value="false" ${!t.featured ? 'selected' : ''}>No</option><option value="true" ${t.featured ? 'selected' : ''}>Yes</option></select></div>
          <div class="form-field"><label>Status</label><select name="status"><option value="draft" ${t.status === 'draft' ? 'selected' : ''}>Draft</option><option value="published" ${t.status === 'published' ? 'selected' : ''}>Published</option></select></div>
          <div class="form-field"><label>Order</label><input type="number" name="order" value="${t.order || 1}"></div>
          <div class="quick-actions" style="margin-bottom:0"><button class="btn btn--primary" type="submit">Save</button><button class="btn btn--outline" type="button" id="cancel">Cancel</button></div>
        </form>
      </div>`;
      
    const imgUrlInput = root.querySelector('#t-img-url');
    const imgUploadInput = root.querySelector('#t-img-upload');
    const imgPreview = root.querySelector('#t-img-preview');
    const clearBtn = root.querySelector('#t-img-clear');
    window.Utils.setupFileUpload(imgUploadInput, imgUrlInput, (dataUrl) => { imgPreview.src = dataUrl; imgPreview.style.display = 'block'; clearBtn.style.display = 'inline-block'; });
    clearBtn.addEventListener('click', () => { imgUrlInput.value = ''; imgPreview.src = ''; imgPreview.style.display = 'none'; clearBtn.style.display = 'none'; });

    root.querySelector('#cancel').addEventListener('click', renderTestimonials);
    root.querySelector('#t-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = e.target;
      const payload = { client: f.client.value.trim(), review: f.review.value.trim(), image: f.image.value.trim(), featured: f.featured.value === 'true', status: f.status.value, order: Number(f.order.value) || 1 };
      const url = id ? `https://p3ntagon-backend.onrender.com/api/testimonials/${id}` : 'https://p3ntagon-backend.onrender.com/api/testimonials';
      const method = id ? 'PUT' : 'POST';
      await fetch(url, { method, headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('p3_token')}` }, body: JSON.stringify(payload) });
      window.Utils.toast('Testimonial saved.', 'success'); renderTestimonials();
    });
  }

  // ============================================================
  //   CONTACTS
  // ============================================================
   async function renderContacts() {
    title.textContent = 'Contact Management';
    root.innerHTML = `<div class="panel"><p class="muted">Loading...</p></div>`;
    try {
      const res = await fetch('https://p3ntagon-backend.onrender.com/api/contacts');
      const list = await res.json();
      root.innerHTML = `
        <div class="quick-actions"><button class="btn btn--primary btn--sm" id="add-c">+ Add Contact</button></div>
        <div class="panel"><h2>Contact Methods</h2>
          ${list.length ? `<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Label</th><th>Value</th><th>Visible</th><th>Order</th><th></th></tr></thead><tbody>${list.map(c => `<tr><td>${window.Utils.esc(c.label)}</td><td>${window.Utils.esc(c.value)}</td><td>${c.visible ? '✓' : '—'}</td><td>${c.order || 0}</td><td><button class="btn btn--ghost btn--sm" data-edit="${c.id}">Edit</button><button class="btn btn--ghost btn--sm" data-del="${c.id}">Delete</button></td></tr>`).join('')}</tbody></table></div>` : `<div class="admin-empty">No contacts yet.</div>`}
        </div>`;
      
      root.querySelector('#add-c').addEventListener('click', () => editContact(null));
      root.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => editContact(b.dataset.edit)));
      root.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', async () => {
        if (!confirm('Delete?')) return;
        await fetch(`https://p3ntagon-backend.onrender.com/api/contacts/${b.dataset.del}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${localStorage.getItem('p3_token')}` } });
        renderContacts();
      }));
    } catch (e) { root.innerHTML = `<p>Error: ${e.message}</p>`; }
  }

  async function editContact(id) {
    let c = { type: 'email', label: '', value: '', url: '', visible: true, order: 1 };
    if (id) {
      const res = await fetch('https://p3ntagon-backend.onrender.com/api/contacts');
      c = (await res.json()).find(x => x.id === id);
    }
    root.innerHTML = `
      <div class="panel"><h2>${id ? 'Edit' : 'Add'} Contact</h2>
        <form id="c-form" class="stack">
          <div class="form-field"><label>Type</label><input name="type" value="${window.Utils.esc(c.type)}"></div>
          <div class="form-field"><label>Label</label><input name="label" value="${window.Utils.esc(c.label)}" required></div>
          <div class="form-field"><label>Value</label><input name="value" value="${window.Utils.esc(c.value)}"></div>
          <div class="form-field"><label>URL</label><input name="url" value="${window.Utils.esc(c.url)}"></div>
          <div class="form-field"><label>Visible</label><select name="visible"><option value="true" ${c.visible ? 'selected' : ''}>Yes</option><option value="false" ${!c.visible ? 'selected' : ''}>No</option></select></div>
          <div class="form-field"><label>Order</label><input type="number" name="order" value="${c.order || 1}"></div>
          <div class="quick-actions" style="margin-bottom:0"><button class="btn btn--primary" type="submit">Save</button><button class="btn btn--outline" type="button" id="cancel">Cancel</button></div>
        </form>
      </div>`;
      
    root.querySelector('#cancel').addEventListener('click', renderContacts);
    root.querySelector('#c-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = e.target;
      const payload = { type: f.type.value.trim(), label: f.label.value.trim(), value: f.value.value.trim(), url: f.url.value.trim(), visible: f.visible.value === 'true', order: Number(f.order.value) || 1 };
      const url = id ? `https://p3ntagon-backend.onrender.com/api/contacts/${id}` : 'https://p3ntagon-backend.onrender.com/api/contacts';
      const method = id ? 'PUT' : 'POST';
      await fetch(url, { method, headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('p3_token')}` }, body: JSON.stringify(payload) });
      window.Utils.toast('Contact saved.', 'success'); renderContacts();
    });
  }

  // ============================================================
  //   MEDIA
  // ============================================================
    async function renderMedia() {
    title.textContent = 'Media Library';
    
    root.innerHTML = `
      <div class="panel">
        <h2>Media Library</h2>
        <p class="muted" style="font-size:.88rem">
          In the new backend architecture, media is uploaded directly through the specific forms (Profile, Projects, Services, etc.) and stored securely as Data URIs in the PostgreSQL database. 
        </p>
        <p class="muted" style="font-size:.88rem; margin-top: 1rem;">
          You no longer need to manage a separate media library. To change an image, simply go to the respective tab and upload a new one.
        </p>
      </div>
    `;
  }

  // ============================================================
  //   APPEARANCE
  // ============================================================
    async function renderAppearance() {
    title.textContent = 'Website Appearance';
    
    // Get the current active theme from the Theme module
    const activeTheme = window.Theme.current();

    root.innerHTML = `
      <div class="panel">
        <h2>Visual Preferences</h2>
        <form id="app-form" class="stack">
          <div class="form-field">
            <label>Default Theme</label>
            <select name="defaultTheme">
              <option value="light" ${activeTheme === 'light' ? 'selected' : ''}>Light</option>
              <option value="dark" ${activeTheme === 'dark' ? 'selected' : ''}>Dark</option>
            </select>
            <small class="muted">Note: Changing this will also immediately apply the theme.</small>
          </div>
          <button class="btn btn--primary" type="submit">Save Appearance</button>
        </form>
      </div>
    `;

    root.querySelector('select[name="defaultTheme"]').addEventListener('change', (e) => {
      const newTheme = e.target.value;
      localStorage.setItem(window.P3NTAGON.storageKeys.theme, newTheme);
      window.Theme.apply(newTheme);
    });

    root.querySelector('#app-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const selected = e.target.defaultTheme.value;
      localStorage.setItem(window.P3NTAGON.storageKeys.theme, selected);
      window.Utils.toast('Appearance saved locally.', 'success');
    });
  }

  // ============================================================
  //   SETTINGS
  // ============================================================
      async function renderSettings() {
    title.textContent = 'Website Settings';
    root.innerHTML = `<div class="panel"><p class="muted">Loading...</p></div>`;

    try {
      const res = await fetch('https://p3ntagon-backend.onrender.com/api/settings');
      const s = await res.json();

      root.innerHTML = `
        <div class="panel">
          <h2>Site Settings</h2>
          <form id="set-form" class="stack">
            <div class="form-field"><label>Site Title</label><input name="siteTitle" value="${window.Utils.esc(s.siteTitle || '')}"></div>
            <div class="form-field"><label>Description</label><textarea name="description" rows="3">${window.Utils.esc(s.description || '')}</textarea></div>
            <div class="form-field"><label>Copyright</label><input name="copyright" value="${window.Utils.esc(s.copyright || '')}"></div>
            <div class="form-field"><label>WhatsApp Number</label><input name="whatsapp" value="${window.Utils.esc(s.whatsapp || '')}"></div>
            <div class="form-field"><label>Default Currency</label><select name="defaultCurrency">
              <option value="NGN" ${s.defaultCurrency === 'NGN' ? 'selected' : ''}>NGN (₦)</option>
              <option value="USD" ${s.defaultCurrency === 'USD' ? 'selected' : ''}>USD ($)</option>
            </select></div>
            <button class="btn btn--primary" type="submit" id="save-settings-btn">Save Settings</button>
          </form>
        </div>
      `;

      root.querySelector('#set-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = root.querySelector('#save-settings-btn');
        btn.textContent = 'Saving...';
        btn.disabled = true;

        const f = e.target;
        const payload = {
          siteTitle: f.siteTitle.value.trim(),
          description: f.description.value.trim(),
          copyright: f.copyright.value.trim(),
          whatsapp: f.whatsapp.value.trim(),
          defaultCurrency: f.defaultCurrency.value
        };

        try {
          const token = localStorage.getItem('p3_token');
          if (!token) throw new Error('You are not logged in.');

          const putRes = await fetch('https://p3ntagon-backend.onrender.com/api/settings', {
            method: 'PUT',
            headers: { 
              'Content-Type': 'application/json', 
              'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify(payload)
          });
          
          if (!putRes.ok) throw new Error('Failed to save settings');
          window.Utils.toast('Settings saved.', 'success');
        } catch (err) {
          window.Utils.toast(err.message, 'error');
        } finally {
          btn.textContent = 'Save Settings';
          btn.disabled = false;
        }
      });
    } catch (err) {
      root.innerHTML = `<div class="panel"><div class="admin-empty">Error: ${err.message}</div></div>`;
    }
  }

    function renderData() {
    title.textContent = 'Data Management';
    root.innerHTML = `
      <div class="panel">
        <h2>Export</h2>
        <p class="muted" style="font-size:.88rem">Download a JSON backup of all portfolio content.</p>
        <button class="btn btn--primary" id="export-btn" style="margin-top:1rem">Export Backup</button>
      </div>
      
      <div class="panel">
        <h2>Import</h2>
        <p class="muted" style="font-size:.88rem">Restore from a previously exported JSON file. This will merge data, not silently overwrite.</p>
        
        <div class="form-field" style="margin:1.5rem 0">
          <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
            <input type="file" accept="application/json" id="import-file" style="display:none;">
            <button type="button" class="btn btn--outline" onclick="document.getElementById('import-file').click()">
              Select JSON File
            </button>
            <span id="import-file-name" class="muted" style="font-size:0.9rem;">No file chosen</span>
          </div>
        </div>
        
        <button class="btn btn--primary" id="import-btn">Import Backup</button>
      </div>
      
      <div class="panel">
        <h2>Danger Zone</h2>
        <p class="muted" style="font-size:.88rem">Clear all stored portfolio data. This cannot be undone.</p>
        <button class="btn btn--outline" id="clear-btn" style="margin-top:1rem;border-color:#b3261e;color:#ff8a80">Clear All Data</button>
      </div>
    `;

    root.querySelector('#export-btn').addEventListener('click', exportJSON);
    
    root.querySelector('#clear-btn').addEventListener('click', () => {
      if (!confirm('Clear ALL portfolio data? This cannot be undone.')) return;
      Object.values(window.P3NTAGON.storageKeys).forEach(k => localStorage.removeItem(k));
      window.Storage.seed();
      window.Utils.toast('All data cleared and reseeded.', 'success');
      renderData();
    });

    // Note: Import logic here for demo purposes
  }

    async function exportJSON() {
    try {
      window.Utils.toast('Preparing backup...', 'info');
      
      const [profile, about, projects, categories, services, testimonials, contacts, settings] = await Promise.all([
        fetch('https://p3ntagon-backend.onrender.com/api/profile').then(r => r.json()),
        fetch('https://p3ntagon-backend.onrender.com/api/about').then(r => r.json()),
        fetch('https://p3ntagon-backend.onrender.com/api/projects').then(r => r.json()),
        fetch('https://p3ntagon-backend.onrender.com/api/categories').then(r => r.json()),
        fetch('https://p3ntagon-backend.onrender.com/api/services').then(r => r.json()),
        fetch('https://p3ntagon-backend.onrender.com/api/testimonials').then(r => r.json()),
        fetch('https://p3ntagon-backend.onrender.com/api/contacts').then(r => r.json()),
        fetch('https://p3ntagon-backend.onrender.com/api/settings').then(r => r.json())
      ]);

      const dump = {
        profile, about, projects, categories, services, testimonials, contacts, settings,
        _meta: { exportedAt: new Date().toISOString(), version: 'backend' }
      };
      
      const jsonString = JSON.stringify(dump, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = `p3ntagon-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      window.Utils.toast('Backup downloaded successfully.', 'success');
    } catch (err) {
      window.Utils.toast('Failed to export: ' + err.message, 'error');
    }
  }

    function renderAccount() {
    title.textContent = 'Account Settings';
    
    root.innerHTML = `
      <div class="panel">
        <h2>Change Credentials</h2>
        <p class="muted" style="font-size:.85rem;margin-bottom:1rem">
          Enter your current password to confirm any changes.
        </p>
        <form id="acct-form" class="stack">
          <div class="form-field">
            <label>Current Password (required)</label>
            <input type="password" name="currentPassword" required>
          </div>
          <div class="form-field">
            <label>New Username (leave blank to keep current)</label>
            <input type="text" name="newUsername" placeholder="e.g. p3ntagon_admin">
          </div>
          <div class="form-field">
            <label>New Password (leave blank to keep current)</label>
            <input type="password" name="newPassword" placeholder="At least 6 characters">
          </div>
          <button class="btn btn--primary" type="submit" id="save-acct-btn">Update Credentials</button>
        </form>
      </div>
      <div class="panel">
        <h2>Session</h2>
        <p class="muted" style="font-size:.85rem;margin-bottom:1rem">Log out of The PentArch on this device.</p>
        <button class="btn btn--outline" id="logout2">Logout</button>
      </div>
    `;
    
    root.querySelector('#acct-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = root.querySelector('#save-acct-btn');
      btn.textContent = 'Updating...';
      btn.disabled = true;

      const f = e.target;
      const payload = {
        currentPassword: f.currentPassword.value,
        newUsername: f.newUsername.value.trim(),
        newPassword: f.newPassword.value
      };

      try {
        const token = localStorage.getItem('p3_token');
        const res = await fetch('https://p3ntagon-backend.onrender.com/api/account', {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json', 
            'Authorization': `Bearer ${token}` 
          },
          body: JSON.stringify(payload)
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update');

        window.Utils.toast('Credentials updated! Please log in again.', 'success');
        
        // Force logout so they log in with new credentials
        setTimeout(() => {
          localStorage.removeItem('p3_token');
          window.location.href = 'login.html';
        }, 1500);

      } catch (err) {
        window.Utils.toast(err.message, 'error');
        btn.textContent = 'Update Credentials';
        btn.disabled = false;
      }
    });
    
    root.querySelector('#logout2').addEventListener('click', () => {
      localStorage.removeItem('p3_token');
      window.location.href = 'login.html';
    });
  }
});