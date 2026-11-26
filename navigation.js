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
  if (narrow.matches && event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
narrow.addEventListener('change', syncMenu);
syncMenu();
