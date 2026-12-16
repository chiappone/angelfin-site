// AngelFin site — mobile navigation and footer year (progressive enhancement only).
(() => {
  const menu = document.querySelector('.menu');
  const nav = document.getElementById('navlinks');

  if (menu && nav) {
    const closeMenu = () => {
      nav.classList.remove('open');
      menu.setAttribute('aria-expanded', 'false');
      menu.setAttribute('aria-label', 'Open menu');
    };

    menu.addEventListener('click', () => {
      if (nav.classList.contains('open')) {
        closeMenu();
      } else {
        nav.classList.add('open');
        menu.setAttribute('aria-expanded', 'true');
        menu.setAttribute('aria-label', 'Close menu');
      }
    });

    nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
