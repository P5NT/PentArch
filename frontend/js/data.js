/**
 * P3NTAGON — Data Access Helpers
 * Thin wrappers over Storage for collections used across public + admin.
 */

const Data = (() => {
  const K = window.P3NTAGON.storageKeys;
  const get = (k, fb) => window.Storage.get(k, fb);
  const set = (k, v) => window.Storage.set(k, v);

  return {
    profile:      () => get(K.profile, {}),
    saveProfile:  v => set(K.profile, v),

    about:        () => get(K.about, {}),
    saveAbout:    v => set(K.about, v),

    services:     () => get(K.services, []),
    saveServices: v => set(K.services, v),

    projects:     () => get(K.projects, []),
    saveProjects: v => set(K.projects, v),

    categories:   () => get(K.categories, []),
    saveCategories: v => set(K.categories, v),

    testimonials: () => get(K.testimonials, []),
    saveTestimonials: v => set(K.testimonials, v),

    contacts:     () => get(K.contacts, []),
    saveContacts: v => set(K.contacts, v),

    settings:     () => get(K.settings, {}),
    saveSettings: v => set(K.settings, v),

    appearance:   () => get(K.appearance, {}),
    saveAppearance: v => set(K.appearance, v),

    admin:        () => get(K.admin, {}),
    saveAdmin:    v => set(K.admin, v)
  };
})();

window.Data = Data;