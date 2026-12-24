const menu = document.querySelector('.menu-btn');
const nav = document.querySelector('.nav');
const topLink = document.querySelector('.back-top');
const links = [...nav.querySelectorAll('a')];
const sections = links.map(link => document.querySelector(link.hash));
function showMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}
menu.addEventListener('click', () => showMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});
let pending = false;
let current;
function updateNavigation() {
  pending = false;
  const marker = document.querySelector('.header').offsetHeight + 24;
  const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  let active = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= marker || atEnd) active = i;
  });
  if (active !== current) {
    links[current]?.removeAttribute('aria-current');
    links[active].setAttribute('aria-current', 'location');
    current = active;
  }
  if (topLink.hidden !== (scrollY < 350)) topLink.hidden = scrollY < 350;
}
function scheduleUpdate() {
  if (!pending) requestAnimationFrame(updateNavigation);
  pending = true;
}
window.addEventListener('scroll', scheduleUpdate, {passive:true});
window.addEventListener('resize', scheduleUpdate);
window.addEventListener('pageshow', scheduleUpdate);
updateNavigation();
