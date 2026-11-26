const menu = document.querySelector('.menu-switch');
const navigation = document.querySelector('#primary-navigation');
const narrow = window.matchMedia('(max-width: 750px)');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.querySelector('.menu-symbol').textContent = open ? '−' : '+';
  navigation.hidden = narrow.matches && !open;
}

function syncMenu() {
  const themeSwitch = document.querySelector('.theme-switch');
  if (narrow.matches) menu.before(themeSwitch);
  else navigation.after(themeSwitch);
  menu.hidden = !narrow.matches;
  setMenu(false);
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
navigation.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!narrow.matches || !link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  setMenu(false);
  if (link.getAttribute('href').startsWith('#')) {
    document.getElementById(link.hash.slice(1))?.focus({ preventScroll: true });
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
narrow.addEventListener('change', syncMenu);
syncMenu();
