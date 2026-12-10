document.addEventListener('DOMContentLoaded', () => {
  const burger = document.querySelector('.nav__burger');
  const menu = document.getElementById('mobile-menu');
  
  if (!burger || !menu) return;

  function toggleMenu() {
    const isOpen = menu.classList.contains('is-open');
    
    if (isOpen) {
      menu.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    } else {
      menu.classList.add('is-open');
      burger.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden'; 
    }
  }

  // Toggle when burger is clicked
  burger.addEventListener('click', (e) => {
    e.stopPropagation(); // Prevent click from bubbling to document
    toggleMenu();
  });

  // Close when clicking anywhere else on the page
  document.addEventListener('click', (e) => {
    if (menu.classList.contains('is-open') && !menu.contains(e.target) && !burger.contains(e.target)) {
      toggleMenu();
    }
  });

  // Close when a link is clicked
  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', toggleMenu);
  });
});