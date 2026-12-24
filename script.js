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
  if (links[active]?.hash === '#achievements' && location.hash === '#certificates') {
    const certIndex = links.findIndex(link => link.hash === '#certificates');
    if (certIndex >= 0 && Math.abs(sections[active].getBoundingClientRect().top - sections[certIndex].getBoundingClientRect().top) < 8) active = certIndex;
  }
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
window.addEventListener('hashchange', scheduleUpdate);
updateNavigation();

const projectInfo = {
  drone: ['Research','Autonomous Real-Time Drone Detection and Classification System Using Deep Learning','The thesis mechanical design sheet includes isometric and orthographic views of the proposed assembly. The computer vision workflow uses OpenCV and YOLOv8 to identify and classify objects in video frames.'],
  dustbin: ['Automation','From distance to motion','The ultrasonic sensor measures the distance to the approaching hand. The Arduino uses that reading to move the servo connected to the lid, so the user can dispose of waste without touching the bin.'],
  watering: ['Automation','When the pump starts','Soil moisture determines when watering begins. The controller reads the sensor and switches the pump on when the soil is dry.'],
  cad: ['Mechanical Design','Jaw movement','The pivot joints connect each jaw to its links. Moving the links changes the gap between the jaws, making it possible to examine the opening and closing motion in the assembly.'],
  fire: ['Automation','Prototype and design study','The Arduino Uno prototype pairs an audible warning with a status message on the LCD. The ESP32 design shown above adds an MQ-2 sensor alongside the flame sensor.']
};
const filters = document.querySelector('.filters');
const grid = document.querySelector('.projects');
const projects = [...grid.querySelectorAll('.project')];
function filterProjects(choice) {
  const category = choice.textContent;
  for (const button of filters.children) button.setAttribute('aria-pressed', String(button === choice));
  for (const card of projects) card.hidden = category !== 'All' && projectInfo[card.id][0] !== category;
  grid.classList.toggle('filtered', category !== 'All');
  scheduleUpdate();
}
filters.hidden = false;
for (const button of filters.children) button.onclick = () => filterProjects(button);
window.addEventListener('hashchange', () => {
  const target = document.getElementById(location.hash.slice(1));
  if (projects.includes(target) && target.hidden) {
    filterProjects(filters.firstElementChild);
    target.scrollIntoView();
  }
});
const viewer = document.querySelector('#viewer');
const picture = document.querySelector('#viewer-image');
const pane = picture.parentElement;
const info = document.querySelector('#details');
const smaller = document.querySelector('#zoom-out');
const larger = document.querySelector('#zoom-in');
let magnification = 1;
function zoom(value) {
  if (!picture.naturalWidth || !viewer.open) return;
  const width = Math.min(pane.clientWidth, parseFloat(getComputedStyle(pane).maxHeight) * picture.naturalWidth / picture.naturalHeight);
  const centerX = (pane.scrollLeft + pane.clientWidth / 2) / pane.scrollWidth;
  const centerY = (pane.scrollTop + pane.clientHeight / 2) / pane.scrollHeight;
  magnification = Math.min(5, Math.max(1, value));
  picture.style.width = Math.floor(width * magnification) + 'px';
  pane.scrollLeft = pane.scrollWidth * centerX - pane.clientWidth / 2;
  pane.scrollTop = pane.scrollHeight * centerY - pane.clientHeight / 2;
  smaller.disabled = magnification === 1;
  larger.disabled = magnification === 5;
}
smaller.onclick = () => zoom(magnification - 1);
larger.onclick = () => zoom(magnification + 1);
document.querySelector('#fit').onclick = () => zoom(1);
document.querySelector('#close-view').onclick = () => viewer.close();
window.addEventListener('resize', () => zoom(magnification));
viewer.onclick = event => {
  if (event.target !== viewer) return;
  const rect = viewer.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) viewer.close();
};
function preview(image, title, card, fullSource) {
  document.querySelector('#viewer-title').textContent = title;
  info.replaceChildren();
  if (card) {
    const [,label,description] = projectInfo[card.id];
    const heading = document.createElement('h4');
    const copy = document.createElement('p');
    heading.textContent = label;
    copy.textContent = description;
    info.append(card.querySelector('.date').cloneNode(true),heading,copy,card.querySelector('.tags').cloneNode(true));
  }
  picture.alt = image.alt;
  picture.onload = () => zoom(1);
  picture.src = fullSource || image.currentSrc || image.src;
  viewer.showModal();
  viewer.scrollTop = 0;
  if (picture.complete) zoom(1);
}
if (typeof viewer.showModal === 'function') {
  for (const card of projects) {
    const img = card.querySelector('img');
    const title = card.querySelector('h3').textContent;
    const openImage = document.createElement('button');
    openImage.className = 'zoom-open';
    openImage.setAttribute('aria-label','Enlarge ' + title);
    img.replaceWith(openImage);
    openImage.append(img);
    openImage.onclick = () => preview(img,title);
    const more = document.createElement('button');
    more.className = 'more';
    more.textContent = 'View details';
    more.setAttribute('aria-label','View details for ' + title);
    more.setAttribute('aria-haspopup','dialog');
    more.onclick = () => preview(img,title,card);
    card.querySelector('.tags').after(more);
  }
  for (const link of document.querySelectorAll('.credential-link[data-document-title]')) {
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click', event => {
      // Keep normal browser behavior for modified clicks.
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const title = link.dataset.documentTitle;
      preview({alt:title,src:link.href}, title, undefined, link.href);
    });
  }
  for (const link of document.querySelectorAll('.sheet a')) {
    link.onclick = event => {
      event.preventDefault();
      const img = link.querySelector('img');
      preview(img,img.alt,undefined,link.href);
    };
  }
}


// Filter the CAD portfolio without removing the full collection from the document.
const galleryFilters = document.querySelector('.gallery-filters');
const gallerySheets = [...document.querySelectorAll('#gallery .sheet[data-category]')];
const galleryMore = document.querySelector('#gallery .more-designs');
const gallerySummary = galleryMore.querySelector('summary');
const galleryFeatured = document.querySelector('#gallery .drawings');
const galleryExtended = galleryMore.querySelector('.drawings');
const galleryHome = new Map(gallerySheets.map(sheet => [sheet,sheet.parentElement]));
galleryFilters.hidden = false;
for (const choice of galleryFilters.querySelectorAll('button')) {
  choice.addEventListener('click', () => {
    const category = choice.dataset.category;
    for (const button of galleryFilters.querySelectorAll('button')) button.setAttribute('aria-pressed', String(button === choice));
    for (const sheet of gallerySheets) {
      sheet.hidden = category !== 'all' && category !== sheet.dataset.category;
      (category === 'all' ? galleryHome.get(sheet) : galleryFeatured).append(sheet);
    }
    galleryMore.hidden = category !== 'all';
    galleryMore.open = false;
    scheduleUpdate();
  });
}
// Load the animated renders only when visible; use stills for reduced motion.
const hero = document.querySelector('.hero');
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const smallMechanism = window.matchMedia('(max-width: 760px)');
const mechanismImages = Array.from(document.querySelectorAll('.mechanical-motion'));
mechanismImages.forEach(img => { img.dataset.still = img.getAttribute('src'); });
let heroVisible = true;
function syncMechanisms() {
  const play = heroVisible && !document.hidden && !motionPreference.matches;
  hero.classList.toggle('motion-paused', !play);
  for (const img of mechanismImages) {
    const target = play ? (smallMechanism.matches ? img.dataset.motionSmall : img.dataset.motion) : img.dataset.still;
    if (img.getAttribute('src') !== target) img.setAttribute('src', target);
  }
}
for (const img of mechanismImages) {
  img.addEventListener('error', () => {
    if (img.getAttribute('src') !== img.dataset.still) img.setAttribute('src', img.dataset.still);
  });
}
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => { heroVisible = entry.isIntersecting; syncMechanisms(); }).observe(hero);
}
if (motionPreference.addEventListener) motionPreference.addEventListener('change', syncMechanisms);
else if (motionPreference.addListener) motionPreference.addListener(syncMechanisms);
if (smallMechanism.addEventListener) smallMechanism.addEventListener('change', syncMechanisms);
else if (smallMechanism.addListener) smallMechanism.addListener(syncMechanisms);
document.addEventListener('visibilitychange', syncMechanisms);
syncMechanisms();
