/**
 * P3NTAGON — Storage Layer
 * Handles LocalStorage persistence, IndexedDB for media, and seeding.
 */

const Storage = (() => {
  const K = window.P3NTAGON.storageKeys;

  function get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      console.warn('Storage read error for', key, e);
      return fallback;
    }
  }

  function set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error('Storage write error for', key, e);
      return false;
    }
  }

  function remove(key) {
    localStorage.removeItem(key);
  }

  // ---------- Seed defaults ----------
  function seed() {
    if (!get(K.profile)) {
      set(K.profile, {
        name: 'Oluwadara AKINOLA',
        identity: 'P3ntagon',
        title: 'Graphic Designer & Web Developer',
        tagline: 'Five Sides. One Standard.',
        description:
          "I'm a multidisciplinary creative passionate about transforming ideas into meaningful visual experiences and functional digital solutions. I specialise in Brand Identity, Graphic Design, and Web Development, combining creativity, strategy, and technology to create work that communicates, connects, and makes an impression.",
        photo: 'images/Me.jpeg',
        specialisations: ['Brand Identity', 'Graphic Design', 'Web Development']
      });
    }

    if (!get(K.about)) {
      set(K.about, {
        heading: 'A Multidisciplinary Creative',
        biography:
          'I am Oluwadara Akinola, known professionally as P3ntagon. My work sits at the intersection of visual design and digital craft — building brands and interfaces that feel considered, intentional, and built to last.',
        background:
          'With experience across design and development, I bring both an eye for aesthetics and the technical skill to bring ideas to life in the browser.',
        philosophy:
          'Five sides, one standard. Every project — regardless of discipline — is held to the same measure of quality, clarity, and purpose.',
        highlights: [
          { label: 'Years of experience', value: '4+' },
          { label: 'Projects delivered', value: '30+' },
          { label: 'Client satisfaction', value: '100%' }
        ],
        resumeUrl: '',
        published: true
      });
    }

    if (!get(K.categories)) {
      set(K.categories, [
        { id: 'cat_web', name: 'Web Development', active: true, order: 1 },
        { id: 'cat_brand', name: 'Brand Identity', active: true, order: 2 },
        { id: 'cat_graphic', name: 'Graphic Design', active: true, order: 3 },
        { id: 'cat_uiux', name: 'UI/UX Design', active: true, order: 4 },
        { id: 'cat_photo', name: 'Photography', active: true, order: 5 },
        { id: 'cat_video', name: 'Video Editing', active: true, order: 6 }
      ]);
    }

    if (!get(K.projects)) {
      set(K.projects, [
        {
          id: 'proj_001',
          title: 'Aurora Brand System',
          slug: 'aurora-brand-system',
          category: 'cat_brand',
          shortDescription: 'A complete brand identity system for a modern lifestyle label.',
          description:
            'Aurora needed a brand that felt both timeless and contemporary. This project covered logo design, typography, colour, and a flexible identity system applied across print and digital touchpoints.',
          cover: '',
          gallery: [],
          date: '2024-06-01',
          tools: 'Illustrator, Figma, Photoshop',
          type: 'Brand Identity',
          liveUrl: '',
          featured: true,
          status: 'published',
          order: 1,
          acquisition: { enabled: false, status: 'regular', priceNGN: '', priceUSD: '', description: '', customisable: false }
        },
        {
          id: 'proj_002',
          title: 'Portfolio Concept — Vol. 1',
          slug: 'portfolio-concept-vol-1',
          category: 'cat_web',
          shortDescription: 'An experimental portfolio concept exploring editorial layouts on the web.',
          description:
            'A practice website concept built to test editorial grid systems and micro-interactions. Available as an original for custom adaptation.',
          cover: '',
          gallery: [],
          date: '2024-09-15',
          tools: 'HTML, CSS, JavaScript',
          type: 'Web Concept',
          liveUrl: '',
          featured: true,
          status: 'published',
          order: 2,
          acquisition: {
            enabled: true,
            status: 'available',
            priceNGN: '150000',
            priceUSD: '200',
            description: 'Original concept available for acquisition and full customisation.',
            customisable: true
          }
        }
      ]);
    }

    if (!get(K.services)) {
      set(K.services, [
        {
          id: 'svc_001',
          name: 'Brand Identity',
          shortDescription: 'Logos, visual systems, and brand guidelines that tell your story.',
          description:
            'A full brand identity service covering research, logo design, colour and typography, and a guidelines document you can use everywhere.',
          image: '',
          price: '',
          startingPrice: 'From ₦150,000',
          cta: 'Start a Brand',
          active: true,
          order: 1
        },
        {
          id: 'svc_002',
          name: 'Web Development',
          shortDescription: 'Fast, responsive, well-crafted websites built from the ground up.',
          description:
            'Custom frontend development focused on performance, accessibility, and design fidelity. From portfolios to marketing sites.',
          image: '',
          price: '',
          startingPrice: 'From ₦200,000',
          cta: 'Build a Website',
          active: true,
          order: 2
        }
      ]);
    }

    if (!get(K.testimonials)) set(K.testimonials, []);
    if (!get(K.contacts)) {
      set(K.contacts, [
        { id: 'c_wa', type: 'whatsapp', label: 'WhatsApp', value: '+2348169180189', url: 'https://wa.me/2348169180189', visible: true, order: 1 },
        { id: 'c_email', type: 'email', label: 'Email', value: 'hello@p3ntagon.com', url: 'mailto:hello@p3ntagon.com', visible: true, order: 2 },
        { id: 'c_ig', type: 'instagram', label: 'Instagram', value: '@p3ntagon', url: 'https://instagram.com/p3ntagon', visible: true, order: 3 },
        { id: 'c_li', type: 'linkedin', label: 'LinkedIn', value: 'Oluwadara Akinola', url: 'https://linkedin.com/in/p3ntagon', visible: true, order: 4 }
      ]);
    }

    if (!get(K.settings)) {
      set(K.settings, {
        siteTitle: 'P3ntagon — Oluwadara AKINOLA',
        description: 'Personal portfolio of Oluwadara AKINOLA (P3ntagon) — Graphic Designer & Web Developer.',
        copyright: '© ' + new Date().getFullYear() + ' P3ntagon. All rights reserved.',
        whatsapp: '2348169180189',
        defaultCurrency: 'NGN',
        sections: { hero: true, about: true, services: true, works: true, testimonials: true, contact: true }
      });
    }

    if (!get(K.appearance)) {
      set(K.appearance, { defaultTheme: 'light' });
    }

    if (!get(K.admin)) {
      set(K.admin, {
        username: window.P3NTAGON.auth.defaultUsername,
        password: window.P3NTAGON.auth.defaultPassword
      });
    }
  }

   // ---------- Session ----------
  const SESSION_DURATION_MS = 60 * 60 * 1000; // 60 minutes

  function setSession() {
    // Save timestamp to localStorage so it persists even if tab is closed
    set(K.session, { authenticated: true, ts: Date.now() });
    // Flag in sessionStorage to know if this specific tab is currently active
    sessionStorage.setItem('p3_session_active', 'true');
  }

  function clearSession() {
    remove(K.session);
    sessionStorage.removeItem('p3_session_active');
  }

  function isAuthed() {
    const s = get(K.session);
    
    // If no session exists in localStorage, they are not logged in
    if (!s || !s.authenticated) return false;

    // Check if 60 minutes have passed
    const timeElapsed = Date.now() - s.ts;
    if (timeElapsed > SESSION_DURATION_MS) {
      clearSession(); // Session expired, force logout
      return false;
    }

    // If they just opened the browser/tab and the flag isn't set,
    // we check the timestamp. If it's within 60 mins, we resume.
    if (!sessionStorage.getItem('p3_session_active')) {
      // If they navigated here via a link within the same tab, sessionStorage should exist.
      // If they opened a brand new tab, sessionStorage is empty. 
      // We'll re-establish the flag since we verified the timestamp is valid.
      sessionStorage.setItem('p3_session_active', 'true');
    }

    // Refresh the timestamp so active usage keeps the session alive (sliding expiration)
    // Uncomment the line below if you want the 60 mins to reset on every page load/action
    // set(K.session, { authenticated: true, ts: Date.now() });

    return true;
  }

  // ---------- IndexedDB media ----------
  function openMediaDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(window.P3NTAGON.mediaDB, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(window.P3NTAGON.mediaStore)) {
          db.createObjectStore(window.P3NTAGON.mediaStore, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveMedia(file) {
    const db = await openMediaDB();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const record = {
          id: 'media_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
          name: file.name,
          type: file.type,
          size: file.size,
          data: reader.result,
          createdAt: Date.now()
        };
        const tx = db.transaction(window.P3NTAGON.mediaStore, 'readwrite');
        tx.objectStore(window.P3NTAGON.mediaStore).put(record);
        tx.oncomplete = () => resolve(record);
        tx.onerror = () => reject(tx.error);
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  async function getMedia(id) {
    const db = await openMediaDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(window.P3NTAGON.mediaStore, 'readonly');
      const req = tx.objectStore(window.P3NTAGON.mediaStore).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async function getAllMedia() {
    const db = await openMediaDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(window.P3NTAGON.mediaStore, 'readonly');
      const req = tx.objectStore(window.P3NTAGON.mediaStore).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async function deleteMedia(id) {
    const db = await openMediaDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(window.P3NTAGON.mediaStore, 'readwrite');
      tx.objectStore(window.P3NTAGON.mediaStore).delete(id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  return {
    get, set, remove, seed,
    setSession, clearSession, isAuthed,
    saveMedia, getMedia, getAllMedia, deleteMedia
  };
})();

window.Storage = Storage;