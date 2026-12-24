const theme = document.querySelector('#theme');
function setTheme(light) {
  document.documentElement.classList.toggle('light', light);
  theme.setAttribute('aria-pressed', String(light));
  theme.textContent = light ? '☾' : '☼';
  document.querySelector('[name="theme-color"]').content = light ? '#f5f9ff' : '#081422';
}
try { setTheme(localStorage.getItem('theme') === 'light'); } catch {}
theme.onclick = () => {
  const light = !document.documentElement.classList.contains('light');
  setTheme(light);
  try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch {}
};
const menu = document.querySelector('.menu-btn');
const nav = document.querySelector('nav');
function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
nav.onclick = () => toggleMenu(false);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
