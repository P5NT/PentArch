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
  function renderOverview() {
    title.textContent = 'Office Overview';
    const projects = window.Data.projects();
    const services = window.Data.services();
    const testimonials = window.Data.testimonials();
    const contacts = window.Data.contacts();

    const stats = [
      ['Total Projects', projects.length],
      ['Published', projects.filter(p => p.status === 'published').length],
      ['Drafts', projects.filter(p => p.status === 'draft').length],
      ['Available Originals', projects.filter(p => p.acquisition?.enabled && p.acquisition?.status === 'available').length],
      ['Acquired', projects.filter(p => p.acquisition?.status === 'acquired').length],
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
                  <tr><td>${window.Utils.esc(p.title)}</td>
                  <td>${window.Utils.esc(catName(p.category))}</td>
                  <td>${p.status}</td>
                  <td>${p.featured ? '★' : '—'}</td></tr>`).join('')}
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
  }

  function catName(id) {
    return window.Data.categories().find(c => c.id === id)?.name || '—';
  }

  // ============================================================
  //   PROFILE
  // ============================================================
     function renderProfile() {
    title.textContent = 'Profile Management';
    const p = window.Data.profile();
    
    // Check if photo exists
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
          <button class="btn btn--primary" type="submit">Save Profile</button>
        </form>
      </div>
    `;

    const photoUrlInput = root.querySelector('#profile-photo-url');
    const photoUploadInput = root.querySelector('#profile-photo-upload');
    const photoPreview = root.querySelector('#profile-photo-preview');
    const clearBtn = root.querySelector('#profile-photo-clear');
    
    // Upload logic
    window.Utils.setupFileUpload(photoUploadInput, photoUrlInput, (dataUrl) => {
      photoPreview.src = dataUrl;
      photoPreview.style.display = 'block';
      clearBtn.style.display = 'inline-block';
    });

    // Clear logic
    clearBtn.addEventListener('click', () => {
      photoUrlInput.value = '';
      photoPreview.src = '';
      photoPreview.style.display = 'none';
      clearBtn.style.display = 'none';
    });

    root.querySelector('#profile-form').addEventListener('submit', e => {
      e.preventDefault();
      const f = e.target;
      window.Data.saveProfile({
        ...p,
        name: f.name.value.trim(),
        identity: f.identity.value.trim(),
        title: f.title.value.trim(),
        tagline: f.tagline.value.trim(),
        description: f.description.value.trim(),
        photo: f.photo.value.trim(),
        specialisations: f.specialisations.value.split('\n').map(s => s.trim()).filter(Boolean)
      });
      window.Utils.toast('Profile saved.', 'success');
    });
  }

  // ============================================================
  //   ABOUT
  // ============================================================
   function renderAbout() {
    title.textContent = 'About Management';
    const a = window.Data.about();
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
               <button type="button" class="btn btn--ghost btn--sm" id="clear-resume-btn" style="color: #b3261e;">Remove</button>
            </div>
            <small class="muted">Upload a PDF or Word document.</small>
          </div>

          <div class="form-field"><label>Published</label><select name="published">
            <option value="true" ${a.published ? 'selected' : ''}>Yes</option>
            <option value="false" ${!a.published ? 'selected' : ''}>No</option>
          </select></div>
          <button class="btn btn--primary" type="submit">Save About</button>
        </form>
      </div>
    `;

    // Bind the file upload for the CV
    const resumeUrlInput = root.querySelector('#resume-url');
    const resumeUploadInput = root.querySelector('#resume-upload');
    const clearResumeBtn = root.querySelector('#clear-resume-btn');
    
    window.Utils.setupFileUpload(resumeUploadInput, resumeUrlInput, () => {
      window.Utils.toast('CV uploaded successfully', 'success');
    });

    // Clear button logic
    clearResumeBtn.addEventListener('click', () => {
      if(confirm('Are you sure you want to remove the current CV?')) {
        resumeUrlInput.value = '';
        window.Utils.toast('CV removed. Remember to click "Save About".', 'info');
      }
    });

    root.querySelector('#about-form').addEventListener('submit', e => {
      e.preventDefault();
      const f = e.target;
      window.Data.saveAbout({
        ...a,
        heading: f.heading.value.trim(),
        biography: f.biography.value.trim(),
        background: f.background.value.trim(),
        philosophy: f.philosophy.value.trim(),
        resumeUrl: f.resumeUrl.value.trim(), // This will now contain the uploaded file data URL
        published: f.published.value === 'true'
      });
      window.Utils.toast('About section saved.', 'success');
    });
  }

  // ============================================================
  //   SERVICES
  // ============================================================
  function renderServices() {
    title.textContent = 'Services Management';
    const list = window.Data.services().sort((a, b) => (a.order || 0) - (b.order || 0));
    root.innerHTML = `
      <div class="quick-actions">
        <button class="btn btn--primary btn--sm" id="add-service">+ Add Service</button>
      </div>
      <div class="panel">
        <h2>All Services</h2>
        ${list.length ? `
          <div class="admin-table-wrap">
            <table class="admin-table">
              <thead><tr><th>Name</th><th>Starting Price</th><th>Active</th><th>Order</th><th></th></tr></thead>
              <tbody>
                ${list.map(s => `
                  <tr>
                    <td>${window.Utils.esc(s.name)}</td>
                    <td>${window.Utils.esc(s.startingPrice || '—')}</td>
                    <td>${s.active ? '✓' : '—'}</td>
                    <td>${s.order || 0}</td>
                    <td>
                      <button class="btn btn--ghost btn--sm" data-edit="${s.id}">Edit</button>
                      <button class="btn btn--ghost btn--sm" data-del="${s.id}">Delete</button>
                    </td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>` : `<div class="admin-empty">No services yet.</div>`}
      </div>
    `;

    root.querySelector('#add-service').addEventListener('click', () => editService(null));

    root.querySelectorAll('[data-edit]').forEach(b =>
      b.addEventListener('click', () => editService(b.dataset.edit)));
    root.querySelectorAll('[data-del]').forEach(b =>
      b.addEventListener('click', () => {
        if (!confirm('Delete this service?')) return;
        window.Data.saveServices(window.Data.services().filter(s => s.id !== b.dataset.del));
        window.Utils.toast('Service deleted.', 'success');
        renderServices();
      }));
  }

    function editService(id) {
    const all = window.Data.services();
    const svc = id ? all.find(s => s.id === id) : { 
      name: '', shortDescription: '', description: '', image: '', startingPrice: '', 
      active: true, order: all.length + 1, whatsappMessage: '' 
    };
    
    const hasImage = svc.image && svc.image.trim() !== '';
    
    root.innerHTML = `
      <div class="panel">
        <h2>${id ? 'Edit' : 'Add'} Service</h2>
        <form id="svc-form" class="stack">
          <div class="form-field"><label>Name</label><input name="name" value="${window.Utils.esc(svc.name)}" required></div>
          <div class="form-field"><label>Short Description</label><textarea name="shortDescription" rows="2">${window.Utils.esc(svc.shortDescription || '')}</textarea></div>
          <div class="form-field"><label>Detailed Description</label><textarea name="description" rows="4">${window.Utils.esc(svc.description || '')}</textarea></div>
          
          <div class="form-field">
            <label>Service Image / Icon</label>
            <div style="display:flex;gap:10px;margin-bottom:10px; flex-wrap:wrap;">
               <input name="image" id="svc-img-url" value="${window.Utils.esc(svc.image || '')}" placeholder="URL or Data URI" style="flex:1; min-width:200px;">
               <input type="file" id="svc-img-upload" accept="image/*" style="display:none">
               <button type="button" class="btn btn--outline btn--sm" onclick="document.getElementById('svc-img-upload').click()">Upload</button>
               <button type="button" class="btn btn--ghost btn--sm" id="svc-img-clear" style="color:#b3261e; ${!hasImage ? 'display:none' : ''}">Remove</button>
            </div>
             <img id="svc-img-preview" src="${window.Utils.esc(svc.image || '')}" style="max-width:100%;height:100px;object-fit:cover;border-radius:8px;border:1px solid var(--border);${!hasImage ? 'display:none' : ''}">
          </div>

          <div class="form-field"><label>Starting Price</label><input name="startingPrice" value="${window.Utils.esc(svc.startingPrice || '')}"></div>
          
          <div class="form-field">
            <label>Custom WhatsApp Message (Optional)</label>
            <textarea name="whatsappMessage" rows="3" placeholder="e.g. Hello P3ntagon, I would like to inquire about your Brand Identity service.">${window.Utils.esc(svc.whatsappMessage || '')}</textarea>
            <small class="muted">If left blank, a default message will be used.</small>
          </div>

          <div class="form-field"><label>Active</label><select name="active">
            <option value="true" ${svc.active ? 'selected' : ''}>Yes</option>
            <option value="false" ${!svc.active ? 'selected' : ''}>No</option></select></div>
          <div class="form-field"><label>Order</label><input name="order" type="number" value="${svc.order || 1}"></div>
          <div class="quick-actions" style="margin-bottom:0">
            <button class="btn btn--primary" type="submit">Save Service</button>
            <button class="btn btn--outline" type="button" id="cancel">Cancel</button>
          </div>
        </form>
      </div>
    `;

    const imgUrlInput = root.querySelector('#svc-img-url');
    const imgUploadInput = root.querySelector('#svc-img-upload');
    const imgPreview = root.querySelector('#svc-img-preview');
    const clearBtn = root.querySelector('#svc-img-clear');
    
    window.Utils.setupFileUpload(imgUploadInput, imgUrlInput, (dataUrl) => {
      imgPreview.src = dataUrl;
      imgPreview.style.display = 'block';
      clearBtn.style.display = 'inline-block';
    });

    clearBtn.addEventListener('click', () => {
      imgUrlInput.value = '';
      imgPreview.src = '';
      imgPreview.style.display = 'none';
      clearBtn.style.display = 'none';
    });

    root.querySelector('#cancel').addEventListener('click', renderServices);

    root.querySelector('#svc-form').addEventListener('submit', e => {
      e.preventDefault();
      const f = e.target;
      const updated = {
        id: svc.id || window.Utils.uid('svc'),
        name: f.name.value.trim(),
        shortDescription: f.shortDescription.value.trim(),
        description: f.description.value.trim(),
        image: f.image.value.trim(),
        startingPrice: f.startingPrice.value.trim(),
        whatsappMessage: f.whatsappMessage.value.trim(),
        active: f.active.value === 'true',
        order: Number(f.order.value) || 1
      };
      const next = id ? all.map(s => s.id === id ? updated : s) : [...all, updated];
      window.Data.saveServices(next);
      window.Utils.toast('Service saved.', 'success');
      renderServices();
    });
  }

  // ============================================================
  //   PROJECTS
  // ============================================================
  function renderProjects() {
    title.textContent = 'Projects Management';
    const list = window.Data.projects().sort((a, b) => (a.order || 0) - (b.order || 0));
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
                    <td>${window.Utils.esc(catName(p.category))}</td>
                    <td>${p.status}</td>
                    <td>${p.featured ? '★' : '—'}</td>
                    <td>${p.acquisition?.enabled ? p.acquisition.status : 'regular'}</td>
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

    root.querySelectorAll('[data-edit]').forEach(b =>
      b.addEventListener('click', () => editProject(b.dataset.edit)));

    root.querySelectorAll('[data-dup]').forEach(b => b.addEventListener('click', () => {
      const all = window.Data.projects();
      const orig = all.find(p => p.id === b.dataset.dup);
      const copy = { ...orig, id: window.Utils.uid('proj'), title: orig.title + ' (Copy)', slug: orig.slug + '-copy', status: 'draft', featured: false };
      window.Data.saveProjects([...all, copy]);
      window.Utils.toast('Project duplicated.', 'success');
      renderProjects();
    }));

    root.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
      if (!confirm('Delete this project?')) return;
      window.Data.saveProjects(window.Data.projects().filter(p => p.id !== b.dataset.del));
      window.Utils.toast('Project deleted.', 'success');
      renderProjects();
    }));
  }

    function editProject(id) {
    const all = window.Data.projects();
    const cats = window.Data.categories();
    const proj = id ? all.find(p => p.id === id) : {
      title: '', slug: '', category: cats[0]?.id || '', shortDescription: '', description: '',
      cover: '', gallery: [], date: new Date().toISOString().slice(0, 10), tools: '', type: '',
      liveUrl: '', featured: false, status: 'draft', order: all.length + 1,
      acquisition: { enabled: false, status: 'regular', priceNGN: '', priceUSD: '', description: '', customisable: false }
    };
    const acq = proj.acquisition || {};
    const hasCover = proj.cover && proj.cover.trim() !== '';

    root.innerHTML = `
      <div class="panel">
        <h2>${id ? 'Edit' : 'New'} Project</h2>
        <form id="proj-form" class="stack">
          <!-- ... other fields ... -->
          <div class="form-field"><label>Title</label><input name="title" value="${window.Utils.esc(proj.title)}" required></div>
          <div class="form-field"><label>Slug (URL identifier)</label><input name="slug" value="${window.Utils.esc(proj.slug)}" required></div>
          <div class="form-field"><label>Category</label><select name="category">
            ${cats.map(c => `<option value="${c.id}" ${proj.category === c.id ? 'selected' : ''}>${window.Utils.esc(c.name)}</option>`).join('')}
          </select></div>
          <div class="form-field"><label>Short Description</label><input name="shortDescription" value="${window.Utils.esc(proj.shortDescription || '')}"></div>
          <div class="form-field"><label>Detailed Description</label><textarea name="description" rows="5">${window.Utils.esc(proj.description || '')}</textarea></div>
          
          <!-- UPDATED COVER IMAGE -->
          <div class="form-field">
            <label>Cover Image</label>
            <div style="display:flex;gap:10px;margin-bottom:10px; flex-wrap:wrap;">
               <input name="cover" id="proj-cover-url" value="${window.Utils.esc(proj.cover || '')}" placeholder="URL or Data URI" style="flex:1; min-width:200px;">
               <input type="file" id="proj-cover-upload" accept="image/*" style="display:none">
               <button type="button" class="btn btn--outline btn--sm" onclick="document.getElementById('proj-cover-upload').click()">Upload</button>
               <button type="button" class="btn btn--ghost btn--sm" id="proj-cover-clear" style="color:#b3261e; ${!hasCover ? 'display:none' : ''}">Remove</button>
            </div>
            <img id="proj-cover-preview" src="${window.Utils.esc(proj.cover || '')}" style="max-width:100%;height:150px;object-fit:cover;border-radius:8px;border:1px solid var(--border);${!hasCover ? 'display:none' : ''}">
          </div>

          <!-- UPDATED GALLERY -->
          <div class="form-field">
            <label>Additional Gallery Images (One per line)</label>
            <textarea name="gallery" id="proj-gallery-textarea" rows="3">${(proj.gallery || []).join('\n')}</textarea>
            <div style="margin-top:10px; display:flex; gap:10px; flex-wrap:wrap;">
              <input type="file" id="proj-gallery-upload" accept="image/*" multiple style="display:none">
              <button type="button" class="btn btn--outline btn--sm" onclick="document.getElementById('proj-gallery-upload').click()">+ Add Images</button>
              <button type="button" class="btn btn--ghost btn--sm" id="proj-gallery-clear" style="color:#b3261e;">Clear All Gallery Images</button>
            </div>
          </div>

          <!-- ... rest of fields ... -->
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
          <!-- ... acquisition fields ... -->
          <h3 style="margin-top:1.5rem;font-size:1rem">Acquisition</h3>
          <div class="form-field"><label>Available Original</label><select name="acqEnabled">
            <option value="false" ${!acq.enabled ? 'selected' : ''}>No (Regular project)</option>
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
            <button class="btn btn--primary" type="submit">Save Project</button>
            <button class="btn btn--outline" type="button" id="cancel">Cancel</button>
          </div>
        </form>
      </div>
    `;

    // Bind Cover Upload
    const coverUrlInput = root.querySelector('#proj-cover-url');
    const coverUploadInput = root.querySelector('#proj-cover-upload');
    const coverPreview = root.querySelector('#proj-cover-preview');
    const coverClearBtn = root.querySelector('#proj-cover-clear');
    
    window.Utils.setupFileUpload(coverUploadInput, coverUrlInput, (dataUrl) => {
      coverPreview.src = dataUrl;
      coverPreview.style.display = 'block';
      coverClearBtn.style.display = 'inline-block';
    });

    coverClearBtn.addEventListener('click', () => {
      coverUrlInput.value = '';
      coverPreview.src = '';
      coverPreview.style.display = 'none';
      coverClearBtn.style.display = 'none';
    });

    // Bind Gallery Upload & Clear
    const galleryUploadInput = root.querySelector('#proj-gallery-upload');
    const galleryTextarea = root.querySelector('#proj-gallery-textarea');
    const galleryClearBtn = root.querySelector('#proj-gallery-clear');

    galleryUploadInput.addEventListener('change', async (e) => {
      const files = Array.from(e.target.files);
      if (!files.length) return;
      
      let existing = galleryTextarea.value.split('\n').filter(Boolean);
      
      for (const file of files) {
        try {
          const record = await window.Storage.saveMedia(file);
          existing.push(record.data);
        } catch (err) {
          window.Utils.toast('Failed to upload one of the gallery images', 'error');
        }
      }
      
      galleryTextarea.value = existing.join('\n');
      window.Utils.toast(`Added ${files.length} gallery image(s)`, 'success');
    });

    galleryClearBtn.addEventListener('click', () => {
      if(confirm('Clear all gallery images?')) {
        galleryTextarea.value = '';
        window.Utils.toast('Gallery cleared. Remember to save.', 'info');
      }
    });

    root.querySelector('#cancel').addEventListener('click', renderProjects);

    root.querySelector('#proj-form').addEventListener('submit', e => {
      e.preventDefault();
      const f = e.target;
      const updated = {
        // ... (rest of the updated object)
        id: proj.id || window.Utils.uid('proj'),
        title: f.title.value.trim(),
        slug: f.slug.value.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-'),
        category: f.category.value,
        shortDescription: f.shortDescription.value.trim(),
        description: f.description.value.trim(),
        cover: f.cover.value.trim(),
        gallery: f.gallery.value.split('\n').map(s => s.trim()).filter(Boolean),
        tools: f.tools.value.trim(),
        type: f.type.value.trim(),
        date: f.date.value,
        liveUrl: f.liveUrl.value.trim(),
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
      const next = id ? all.map(p => p.id === id ? updated : p) : [...all, updated];
      window.Data.saveProjects(next);
      window.Utils.toast('Project saved.', 'success');
      renderProjects();
    });
  }

  // ============================================================
  //   CATEGORIES
  // ============================================================
  function renderCategories() {
    title.textContent = 'Categories Management';
    const list = window.Data.categories().sort((a, b) => (a.order || 0) - (b.order || 0));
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
    root.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.del;
      const inUse = window.Data.projects().some(p => p.category === id);
      if (inUse) { window.Utils.toast('Cannot delete — category has projects. Reassign them first.', 'error'); return; }
      if (!confirm('Delete this category?')) return;
      window.Data.saveCategories(window.Data.categories().filter(c => c.id !== id));
      window.Utils.toast('Category deleted.', 'success');
      renderCategories();
    }));
  }

  function editCategory(id) {
    const all = window.Data.categories();
    const cat = id ? all.find(c => c.id === id) : { name: '', active: true, order: all.length + 1 };
    root.innerHTML = `
      <div class="panel"><h2>${id ? 'Edit' : 'Add'} Category</h2>
        <form id="cat-form" class="stack">
          <div class="form-field"><label>Name</label><input name="name" value="${window.Utils.esc(cat.name)}" required></div>
          <div class="form-field"><label>Active</label><select name="active">
            <option value="true" ${cat.active ? 'selected' : ''}>Yes</option>
            <option value="false" ${!cat.active ? 'selected' : ''}>No</option></select></div>
          <div class="form-field"><label>Order</label><input name="order" type="number" value="${cat.order || 1}"></div>
          <div class="quick-actions" style="margin-bottom:0">
            <button class="btn btn--primary" type="submit">Save</button>
            <button class="btn btn--outline" type="button" id="cancel">Cancel</button>
          </div>
        </form>
      </div>
    `;
    root.querySelector('#cancel').addEventListener('click', renderCategories);
    root.querySelector('#cat-form').addEventListener('submit', e => {
      e.preventDefault();
      const f = e.target;
      const updated = { id: cat.id || window.Utils.uid('cat'), name: f.name.value.trim(), active: f.active.value === 'true', order: Number(f.order.value) || 1 };
      const next = id ? all.map(c => c.id === id ? updated : c) : [...all, updated];
      window.Data.saveCategories(next);
      window.Utils.toast('Category saved.', 'success');
      renderCategories();
    });
  }

  // ============================================================
  //   ORIGINALS
  // ============================================================
  function renderOriginals() {
    title.textContent = 'Available Originals';
    const projects = window.Data.projects();
    const originals = projects.filter(p => p.acquisition?.enabled);
    const available = originals.filter(p => p.acquisition.status === 'available');
    const acquired = originals.filter(p => p.acquisition.status === 'acquired');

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
                <td>${window.Utils.esc(p.acquisition.priceNGN || '—')}</td>
                <td>${window.Utils.esc(p.acquisition.priceUSD || '—')}</td>
                <td>${p.acquisition.customisable ? '✓' : '—'}</td>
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
                <td>${window.Utils.esc(p.acquisition.priceNGN || '—')}</td>
                <td>${window.Utils.esc(p.acquisition.priceUSD || '—')}</td>
                <td>
                  <button class="btn btn--ghost btn--sm" data-unmark="${p.id}">Remove Acquisition</button>
                  <button class="btn btn--ghost btn--sm" data-edit="${p.id}">Edit</button>
                </td>
              </tr>`).join('')}</tbody>
          </table></div>` : `<div class="admin-empty">No acquired projects.</div>`}
      </div>
    `;

    root.querySelectorAll('[data-mark-acquired]').forEach(b => b.addEventListener('click', () => {
      if (!confirm('Mark this project as acquired? It will no longer display an acquisition button publicly.')) return;
      const all = window.Data.projects();
      const next = all.map(p => p.id === b.dataset.markAcquired
        ? { ...p, acquisition: { ...p.acquisition, status: 'acquired' } } : p);
      window.Data.saveProjects(next);
      window.Utils.toast('Marked as acquired.', 'success');
      renderOriginals();
    }));

    root.querySelectorAll('[data-unmark]').forEach(b => b.addEventListener('click', () => {
      if (!confirm('Remove acquisition status? Project will return to regular.')) return;
      const all = window.Data.projects();
      const next = all.map(p => p.id === b.dataset.unmark
        ? { ...p, acquisition: { ...p.acquisition, enabled: false, status: 'regular' } } : p);
      window.Data.saveProjects(next);
      window.Utils.toast('Acquisition removed.', 'success');
      renderOriginals();
    }));

    root.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => {
      location.hash = '#projects';
      setTimeout(() => editProject(b.dataset.edit), 50);
    }));
  }

  // ============================================================
  //   TESTIMONIALS
  // ============================================================
  function renderTestimonials() {
    title.textContent = 'Testimonials Management';
    const list = window.Data.testimonials().sort((a, b) => (a.order || 0) - (b.order || 0));
    root.innerHTML = `
      <div class="quick-actions"><button class="btn btn--primary btn--sm" id="add-t">+ Add Testimonial</button></div>
      <div class="panel">
        <h2>Testimonials</h2>
        ${list.length ? `
          <div class="admin-table-wrap"><table class="admin-table">
            <thead><tr><th>Client</th><th>Status</th><th>Featured</th><th>Order</th><th></th></tr></thead>
            <tbody>${list.map(t => `
              <tr>
                <td>${window.Utils.esc(t.client || 'Anonymous')}</td>
                <td>${t.status}</td>
                <td>${t.featured ? '★' : '—'}</td>
                <td>${t.order || 0}</td>
                <td>
                  <button class="btn btn--ghost btn--sm" data-edit="${t.id}">Edit</button>
                  <button class="btn btn--ghost btn--sm" data-del="${t.id}">Delete</button>
                </td>
              </tr>`).join('')}</tbody>
          </table></div>` : `<div class="admin-empty">No testimonials yet. Screenshots and reviews will appear here.</div>`}
      </div>
    `;
    root.querySelector('#add-t').addEventListener('click', () => editTestimonial(null));
    root.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => editTestimonial(b.dataset.edit)));
    root.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
      if (!confirm('Delete this testimonial?')) return;
      window.Data.saveTestimonials(window.Data.testimonials().filter(t => t.id !== b.dataset.del));
      window.Utils.toast('Deleted.', 'success');
      renderTestimonials();
    }));
  }

     function editTestimonial(id) {
    const all = window.Data.testimonials();
    const t = id ? all.find(x => x.id === id) : { client: '', review: '', image: '', status: 'draft', featured: false, order: all.length + 1 };
    const hasImage = t.image && t.image.trim() !== '';

    root.innerHTML = `
      <div class="panel"><h2>${id ? 'Edit' : 'Add'} Testimonial</h2>
        <form id="t-form" class="stack">
          <div class="form-field"><label>Client Name (or leave for Anonymous)</label><input name="client" value="${window.Utils.esc(t.client || '')}"></div>
          <div class="form-field"><label>Written Review (optional)</label><textarea name="review" rows="3">${window.Utils.esc(t.review || '')}</textarea></div>
          
          <div class="form-field">
            <label>Testimonial Screenshot</label>
            <div style="display:flex;gap:10px;margin-bottom:10px; flex-wrap:wrap;">
               <input name="image" id="t-img-url" value="${window.Utils.esc(t.image || '')}" placeholder="URL or Data URI" style="flex:1; min-width:200px;">
               <input type="file" id="t-img-upload" accept="image/*" style="display:none">
               <button type="button" class="btn btn--outline btn--sm" onclick="document.getElementById('t-img-upload').click()">Upload</button>
               <button type="button" class="btn btn--ghost btn--sm" id="t-img-clear" style="color:#b3261e; ${!hasImage ? 'display:none' : ''}">Remove</button>
            </div>
            <img id="t-img-preview" src="${window.Utils.esc(t.image || '')}" style="max-width:100%;max-height:200px;object-fit:contain;border-radius:8px;border:1px solid var(--border);${!hasImage ? 'display:none' : ''}">
          </div>

          <div class="form-field"><label>Featured</label><select name="featured">
            <option value="false" ${!t.featured ? 'selected' : ''}>No</option>
            <option value="true" ${t.featured ? 'selected' : ''}>Yes</option></select></div>
          <div class="form-field"><label>Status</label><select name="status">
            <option value="draft" ${t.status === 'draft' ? 'selected' : ''}>Draft</option>
            <option value="published" ${t.status === 'published' ? 'selected' : ''}>Published</option>
          </select></div>
          <div class="form-field"><label>Order</label><input type="number" name="order" value="${t.order || 1}"></div>
          <div class="quick-actions" style="margin-bottom:0">
            <button class="btn btn--primary" type="submit">Save</button>
            <button class="btn btn--outline" type="button" id="cancel">Cancel</button>
          </div>
        </form>
      </div>
    `;

    const tImgUrlInput = root.querySelector('#t-img-url');
    const tImgUploadInput = root.querySelector('#t-img-upload');
    const tImgPreview = root.querySelector('#t-img-preview');
    const clearBtn = root.querySelector('#t-img-clear');
    
    window.Utils.setupFileUpload(tImgUploadInput, tImgUrlInput, (dataUrl) => {
      tImgPreview.src = dataUrl;
      tImgPreview.style.display = 'block';
      clearBtn.style.display = 'inline-block';
    });

    clearBtn.addEventListener('click', () => {
      tImgUrlInput.value = '';
      tImgPreview.src = '';
      tImgPreview.style.display = 'none';
      clearBtn.style.display = 'none';
    });

    root.querySelector('#cancel').addEventListener('click', renderTestimonials);
    root.querySelector('#t-form').addEventListener('submit', e => {
      e.preventDefault();
      const f = e.target;
      const updated = {
        id: t.id || window.Utils.uid('t'),
        client: f.client.value.trim(),
        review: f.review.value.trim(),
        image: f.image.value.trim(),
        featured: f.featured.value === 'true',
        status: f.status.value,
        order: Number(f.order.value) || 1
      };
      const next = id ? all.map(x => x.id === id ? updated : x) : [...all, updated];
      window.Data.saveTestimonials(next);
      window.Utils.toast('Testimonial saved.', 'success');
      renderTestimonials();
    });
  }

  // ============================================================
  //   CONTACTS
  // ============================================================
  function renderContacts() {
    title.textContent = 'Contact Management';
    const list = window.Data.contacts().sort((a, b) => (a.order || 0) - (b.order || 0));
    root.innerHTML = `
      <div class="quick-actions"><button class="btn btn--primary btn--sm" id="add-c">+ Add Contact Method</button></div>
      <div class="panel">
        <h2>Contact Methods</h2>
        ${list.length ? `
          <div class="admin-table-wrap"><table class="admin-table">
            <thead><tr><th>Label</th><th>Value</th><th>Visible</th><th>Order</th><th></th></tr></thead>
            <tbody>${list.map(c => `
              <tr>
                <td>${window.Utils.esc(c.label)}</td>
                <td>${window.Utils.esc(c.value)}</td>
                <td>${c.visible ? '✓' : '—'}</td>
                <td>${c.order || 0}</td>
                <td>
                  <button class="btn btn--ghost btn--sm" data-edit="${c.id}">Edit</button>
                  <button class="btn btn--ghost btn--sm" data-del="${c.id}">Delete</button>
                </td>
              </tr>`).join('')}</tbody>
          </table></div>` : `<div class="admin-empty">No contact methods.</div>`}
      </div>
    `;
    root.querySelector('#add-c').addEventListener('click', () => editContact(null));
    root.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => editContact(b.dataset.edit)));
    root.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
      if (!confirm('Delete this contact method?')) return;
      window.Data.saveContacts(window.Data.contacts().filter(c => c.id !== b.dataset.del));
      window.Utils.toast('Deleted.', 'success');
      renderContacts();
    }));
  }

  function editContact(id) {
    const all = window.Data.contacts();
    const c = id ? all.find(x => x.id === id) : { type: 'email', label: '', value: '', url: '', visible: true, order: all.length + 1 };
    root.innerHTML = `
      <div class="panel"><h2>${id ? 'Edit' : 'Add'} Contact</h2>
        <form id="c-form" class="stack">
          <div class="form-field"><label>Type</label><input name="type" value="${window.Utils.esc(c.type)}"></div>
          <div class="form-field"><label>Label</label><input name="label" value="${window.Utils.esc(c.label)}" required></div>
          <div class="form-field"><label>Value (e.g. @handle, email)</label><input name="value" value="${window.Utils.esc(c.value)}"></div>
          <div class="form-field"><label>Destination URL</label><input name="url" value="${window.Utils.esc(c.url)}"></div>
          <div class="form-field"><label>Visible</label><select name="visible">
            <option value="true" ${c.visible ? 'selected' : ''}>Yes</option>
            <option value="false" ${!c.visible ? 'selected' : ''}>No</option></select></div>
          <div class="form-field"><label>Order</label><input type="number" name="order" value="${c.order || 1}"></div>
          <div class="quick-actions" style="margin-bottom:0">
            <button class="btn btn--primary" type="submit">Save</button>
            <button class="btn btn--outline" type="button" id="cancel">Cancel</button>
          </div>
        </form>
      </div>
    `;
    root.querySelector('#cancel').addEventListener('click', renderContacts);
    root.querySelector('#c-form').addEventListener('submit', e => {
      e.preventDefault();
      const f = e.target;
      const updated = {
        id: c.id || window.Utils.uid('c'),
        type: f.type.value.trim(),
        label: f.label.value.trim(),
        value: f.value.value.trim(),
        url: f.url.value.trim(),
        visible: f.visible.value === 'true',
        order: Number(f.order.value) || 1
      };
      const next = id ? all.map(x => x.id === id ? updated : x) : [...all, updated];
      window.Data.saveContacts(next);
      window.Utils.toast('Contact saved.', 'success');
      renderContacts();
    });
  }

  // ============================================================
  //   MEDIA
  // ============================================================
    async function renderMedia() {
    title.textContent = 'Media Library';
    root.innerHTML = `<div class="panel"><h2>Media Files</h2><p class="muted">Loading…</p></div>`;
    try {
      const files = await window.Storage.getAllMedia();
      
      root.innerHTML = `
        <div class="panel">
          <h2>Media Library (${files.length} files)</h2>
          <p class="muted" style="font-size:.85rem">Media is stored in IndexedDB. Browser storage is limited (typically 50–100MB).</p>
          
          <!-- NEW STYLED UPLOAD SECTION -->
          <div class="form-field" style="margin:1.5rem 0">
            <label>Upload New File</label>
            <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap; margin-top:0.5rem;">
              <input type="file" accept="image/*" id="media-upload" style="display:none;">
              <button type="button" class="btn btn--primary" onclick="document.getElementById('media-upload').click()">
                + Select File to Upload
              </button>
              <span id="file-name-display" class="muted" style="font-size:0.9rem; display:none;"></span>
            </div>
          </div>

          ${files.length ? `
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:1rem;margin-top:1rem">
              ${files.map(f => `
                <div style="border:1px solid var(--border);border-radius:8px;padding:.5rem;background:var(--surface-alt)">
                  ${f.type.startsWith('image') ? `<img src="${f.data}" style="width:100%;height:100px;object-fit:cover;border-radius:4px">` : ''}
                  <div style="font-size:.75rem;margin-top:.5rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${window.Utils.esc(f.name)}">${window.Utils.esc(f.name)}</div>
                  <div style="font-size:.7rem;color:var(--text-muted);margin-bottom:0.5rem">${(f.size/1024).toFixed(0)} KB</div>
                  <button class="btn btn--ghost btn--sm" style="width:100%;font-size:.75rem; color:#b3261e; border:1px solid var(--border)" data-del-media="${f.id}">Delete</button>
                </div>`).join('')}
            </div>` : `<div class="admin-empty">No media uploaded yet.</div>`}
        </div>
      `;

      // Update the file name display when a file is selected
      const fileInput = root.querySelector('#media-upload');
      const fileNameDisplay = root.querySelector('#file-name-display');

      fileInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        // Show loading state on button
        const btn = fileInput.previousElementSibling;
        const originalText = btn.textContent;
        btn.textContent = 'Uploading...';
        btn.disabled = true;

        try {
          await window.Storage.saveMedia(file);
          window.Utils.toast('File uploaded successfully.', 'success');
          renderMedia(); // Refresh the grid
        } catch (err) {
          window.Utils.toast('Upload failed: ' + err.message, 'error');
          btn.textContent = originalText;
          btn.disabled = false;
        }
      });

      // Delete logic
      root.querySelectorAll('[data-del-media]').forEach(b => b.addEventListener('click', async () => {
        if (!confirm('Delete this file permanently?')) return;
        await window.Storage.deleteMedia(b.dataset.delMedia);
        window.Utils.toast('File deleted.', 'success');
        renderMedia();
      }));
      
    } catch (e) {
      root.innerHTML = `<div class="panel"><div class="admin-empty">Media library unavailable: ${e.message}</div></div>`;
    }
  }

  // ============================================================
  //   APPEARANCE
  // ============================================================
    function renderAppearance() {
    title.textContent = 'Website Appearance';
    const a = window.Data.appearance();
    
    // Get the theme that is CURRENTLY active (either user toggled or admin default)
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
          <button class="btn btn--primary" type="submit">Save Settings</button>
        </form>
      </div>
    `;

    // Listen for changes on the dropdown to update the visual theme instantly
    root.querySelector('select[name="defaultTheme"]').addEventListener('change', (e) => {
      const newTheme = e.target.value;
      localStorage.setItem(window.P3NTAGON.storageKeys.theme, newTheme);
      window.Theme.apply(newTheme);
    });

    root.querySelector('#app-form').addEventListener('submit', e => {
      e.preventDefault();
      const selected = e.target.defaultTheme.value;
      
      // Save to database
      window.Data.saveAppearance({ ...a, defaultTheme: selected });
      
      // Also force local storage to match so it persists
      localStorage.setItem(window.P3NTAGON.storageKeys.theme, selected);
      
      window.Utils.toast('Appearance saved.', 'success');
    });
  }

  // ============================================================
  //   SETTINGS
  // ============================================================
  function renderSettings() {
    title.textContent = 'Website Settings';
    const s = window.Data.settings();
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
          <button class="btn btn--primary" type="submit">Save Settings</button>
        </form>
      </div>
    `;
    root.querySelector('#set-form').addEventListener('submit', e => {
      e.preventDefault();
      const f = e.target;
      window.Data.saveSettings({
        ...s,
        siteTitle: f.siteTitle.value.trim(),
        description: f.description.value.trim(),
        copyright: f.copyright.value.trim(),
        whatsapp: f.whatsapp.value.trim(),
        defaultCurrency: f.defaultCurrency.value
      });
      window.Utils.toast('Settings saved.', 'success');
    });
  }

  // ============================================================
  //   DATA
  // ============================================================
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
        
        <!-- NEW STYLED UPLOAD SECTION -->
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

    // Show file name when selected
    const importFileInput = root.querySelector('#import-file');
    const importFileName = root.querySelector('#import-file-name');
    
    importFileInput.addEventListener('change', (e) => {
      if (e.target.files.length > 0) {
        importFileName.textContent = e.target.files[0].name;
        importFileName.style.color = 'var(--text)';
      } else {
        importFileName.textContent = 'No file chosen';
        importFileName.style.color = 'var(--text-muted)';
      }
    });

    root.querySelector('#export-btn').addEventListener('click', exportJSON);
    
    root.querySelector('#clear-btn').addEventListener('click', () => {
      if (!confirm('Clear ALL portfolio data? This cannot be undone.')) return;
      Object.values(window.P3NTAGON.storageKeys).forEach(k => localStorage.removeItem(k));
      window.Storage.seed();
      window.Utils.toast('All data cleared and reseeded.', 'success');
      renderData();
    });

    root.querySelector('#import-btn').addEventListener('click', () => {
      const file = importFileInput.files[0];
      if (!file) { window.Utils.toast('Please select a file first.', 'error'); return; }
      
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result);
          Object.entries(data).forEach(([k, v]) => {
            if (k.startsWith('p3_') && k !== 'p3_session') localStorage.setItem(k, JSON.stringify(v));
          });
          window.Utils.toast('Backup imported successfully.', 'success');
          
          // Reset the file input UI
          importFileName.textContent = 'No file chosen';
          importFileName.style.color = 'var(--text-muted)';
          importFileInput.value = '';
          
          renderData();
        } catch { 
          window.Utils.toast('Invalid JSON file.', 'error'); 
        }
      };
      reader.readAsText(file);
    });
  }

   function exportJSON() {
    try {
      const dump = {};
      // 1. Gather all data
      Object.values(window.P3NTAGON.storageKeys).forEach(k => {
        const v = localStorage.getItem(k);
        if (v) {
          try {
            dump[k] = JSON.parse(v);
          } catch (e) {
            dump[k] = v; // Fallback if it's just a string
          }
        }
      });

      // 2. Convert to formatted JSON string
      const jsonString = JSON.stringify(dump, null, 2);
      
      // 3. Create a Blob (Binary Large Object)
      const blob = new Blob([jsonString], { type: 'application/json' });
      
      // 4. Create a temporary URL for the Blob
      const url = URL.createObjectURL(blob);
      
      // 5. Create an invisible anchor and click it
      const a = document.createElement('a');
      a.href = url;
      a.download = `p3ntagon-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.style.display = 'none';
      
      document.body.appendChild(a);
      a.click();
      
      // 6. Clean up
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      window.Utils.toast('Backup downloaded successfully.', 'success');
    } catch (err) {
      console.error('Export error:', err);
      window.Utils.toast('Failed to export backup: ' + err.message, 'error');
    }
  }

  // ============================================================
  //   ACCOUNT
  // ============================================================
  function renderAccount() {
    title.textContent = 'Account Settings';
    const admin = window.Data.admin();
    root.innerHTML = `
      <div class="panel">
        <h2>Credentials (Frontend Demo)</h2>
        <p class="muted" style="font-size:.85rem;margin-bottom:1rem">
          These credentials are stored in browser storage only. This is not production-secure.
        </p>
        <form id="acct-form" class="stack">
          <div class="form-field"><label>Username</label><input name="username" value="${window.Utils.esc(admin.username || '')}"></div>
          <div class="form-field"><label>New Password (leave blank to keep)</label><input type="password" name="password"></div>
          <button class="btn btn--primary" type="submit">Update Credentials</button>
        </form>
      </div>
      <div class="panel">
        <h2>Session</h2>
        <button class="btn btn--outline" id="logout2">Logout</button>
      </div>
    `;
    root.querySelector('#acct-form').addEventListener('submit', e => {
      e.preventDefault();
      const f = e.target;
      const next = { username: f.username.value.trim() || admin.username, password: f.password.value || admin.password };
      window.Data.saveAdmin(next);
      window.Utils.toast('Credentials updated.', 'success');
    });
    root.querySelector('#logout2').addEventListener('click', () => {
      window.Storage.clearSession();
      window.location.href = 'login.html';
    });
  }
});