/**
 * P3NTAGON — Global Configuration
 * Central configuration for brand, storage keys, credentials, and defaults.
 */

const P3NTAGON = {
  brand: {
    name: 'Oluwadara AKINOLA',
    identity: 'P3ntagon',
    tagline: 'Five Sides. One Standard.',
    whatsapp: '2348169180189'
  },
  routes: {
    public: './',
    admin: './pentarch/login.html',
    dashboard: './pentarch/dashboard.html'
  },
  storageKeys: {
    profile: 'p3_profile',
    about: 'p3_about',
    services: 'p3_services',
    projects: 'p3_projects',
    categories: 'p3_categories',
    testimonials: 'p3_testimonials',
    contacts: 'p3_contacts',
    settings: 'p3_settings',
    appearance: 'p3_appearance',
    admin: 'p3_admin',
    session: 'p3_session',
    theme: 'p3_theme',
    currency: 'p3_currency'
  },
  auth: {
    defaultUsername: 'p3ntagon',
    defaultPassword: 'p3ntArch'
  },
  mediaDB: 'p3ntagon_media_db',
  mediaStore: 'media_files'
};

// Expose to window for non-module scripts
window.P3NTAGON = P3NTAGON;