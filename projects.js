(() => {
const catalog = [
  {
    "title": "MealMirror",
    "images": [
      [
        "meal-light",
        "MealMirror’s iPhone welcome screen in light mode."
      ],
      [
        "meal-dark",
        "MealMirror’s iPhone welcome screen in dark mode."
      ]
    ]
  },
  {
    "title": "PipHackLup",
    "images": [
      [
        "bot-home",
        "PipHackLup’s public site with its penguin mascot."
      ],
      [
        "bot-dashboard",
        "Organizer dashboard showing the public demo server."
      ]
    ]
  },
  {
    "title": "Arduino Blocks Lab",
    "images": [
      [
        "arduino-test",
        "The Arduino Blocks Lab simulator running Blink on its virtual Uno."
      ],
      [
        "arduino",
        "The four blocks of the Blink sketch in Arduino Blocks Lab."
      ]
    ]
  },
  {
    "title": "GTA Free STEM",
    "images": [
      [
        "gta",
        "The public GTA Free STEM homepage with city and age filters."
      ]
    ]
  },
  {
    "title": "WeekZer0",
    "images": [
      [
        "week",
        "WeekZer0’s public Northfield University orientation demo."
      ]
    ]
  },
  {
    "title": "Lassonde Frosh",
    "images": []
  },
  {
    "title": "Job Assist",
    "images": [
      [
        "jobs",
        "The job tracker on the public Job Assist website."
      ],
      [
        "jobs-extension",
        "The Chrome job-saving extension page on Job Assist."
      ]
    ]
  },
  {
    "title": "Schematics",
    "images": [
      [
        "schematics-detail",
        "The parts-list template in the Schematics repository."
      ]
    ]
  }
];
const byId = name => document.getElementById(name);
const viewer = byId('viewer');
const image = byId('full-image');
let selected;
let shot = 0;
function showShot(index) {
  const { images, title } = selected;
  shot = (index + images.length) % images.length;
  const [file, description] = images[shot];
  image.src = 'assets/projects/' + file + '.webp';
  image.alt = description;
  byId('viewer-title').textContent = title;
  byId('shot-caption').textContent = description;
  byId('page-no').textContent = (shot + 1) + ' / ' + images.length;
  byId('pager').hidden = images.length < 2;
}
if (viewer.showModal) {
  for (const button of document.querySelectorAll('[data-zoom]')) {
    button.hidden = false;
    button.addEventListener('click', () => {
      selected = catalog[Number(button.dataset.zoom) - 1];
      showShot(0);
      button.focus({preventScroll:true});
      viewer.showModal();
    });
  }
  byId('close-viewer').addEventListener('click', () => viewer.close());
  byId('back-shot').addEventListener('click', () => showShot(shot - 1));
  byId('next-shot').addEventListener('click', () => showShot(shot + 1));
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const r = viewer.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right ||
        event.clientY < r.top || event.clientY > r.bottom) viewer.close();
  });
}

const rig = document.querySelector('.rig');
const entryLayout = matchMedia('(min-width:801px), (min-width:640px) and (max-height:490px)');
const reduced = matchMedia('(prefers-reduced-motion:reduce)');
document.addEventListener('keydown', event => {
  if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey || event.defaultPrevented) return;
  const direction = {ArrowLeft:-1, ArrowRight:1}[event.key];
  if (viewer.open) {
    if (direction) {
      event.preventDefault();
      showShot(shot + direction);
    }
    return;
  }
  if (!rig || event.target.matches('input,textarea,select,[contenteditable]')) return;
  if (entryLayout.matches && active && event.key === 'Escape') {
    event.preventDefault();
    jump(0, true);
  } else if (direction && (entryLayout.matches || rig.contains(document.activeElement))) {
    event.preventDefault();
    move(direction);
  }
});
if (!rig) return;

const landingTitle = document.title;
const stage = rig.closest('.journey');
const intro = stage.querySelector('.intro');
const feed = stage.querySelector('.feed');
const entries = Array.from(feed.querySelectorAll('.entry'));
const rail = Array.from(rig.querySelectorAll('.rail a'));
const scenes = Array.from(rig.querySelectorAll('.scene'));
const hint = byId('scroll-hint');
const arrows = rig.querySelector('.selectors');
const short = matchMedia('(max-height:490px)');
arrows.hidden = false;
let active = -1;
let pinHeight = 0;
let frame = 0;
let slide;
let reveal;

function updateHint() {
  const wide = entryLayout.matches;
  const next = wide && active ? 0 : (active + 1) % rail.length;
  hint.dataset.goto = String(next);
  hint.href = rail[next].hash;
  hint.firstElementChild.textContent = wide ? (active ? '←' : '→') : (next ? '↓' : '↑');
  hint.lastChild.textContent = wide ? (active ? ' Back to profile' : ' Next project')
    : !next ? ' Back to the top' : active ? ' Next project' : ' Scroll through projects';
}

function select(index) {
  if (active === index) return;
  if (scenes[active]?.contains(document.activeElement)) {
    arrows.querySelector('button').focus({preventScroll:true});
  }
  active = index;
  stage.classList.toggle('reading', index !== 0);
  scenes.forEach((scene, i) => {
    scene.hidden = i !== index;
    if (i === index) rail[i].setAttribute('aria-current', 'step');
    else rail[i].removeAttribute('aria-current');
    rail[i].classList.toggle('past', i < index);
    if (i) entries[i - 1].classList.toggle('is-current', i === index);
  });
  byId('current-title').textContent = scenes[index].dataset.name;
  document.title = entryLayout.matches && index
    ? scenes[index].dataset.name + ' | Rupayon Haldar · Project Dex'
    : landingTitle;
  byId('current-number').textContent = String(index).padStart(2,'0');
  byId('next-entry').firstChild.nodeValue = index === entries.length ? 'Profile ' : 'Next project ';
  updateHint();
}

// Both positions use the same device. Measure the real locations so the slide
// works at intermediate widths, in either direction, and after an interruption.
function openEntry(index, animate) {
  const swap = (active === 0) !== (index === 0);
  const first = rig.getBoundingClientRect();
  const fromCard = entries[active - 1]?.contains(document.activeElement);
  if (swap) slide?.cancel();
  reveal?.cancel();
  select(index);
  if (fromCard || (index === 0 && feed.contains(document.activeElement))) {
    (entries[index - 1] || byId('profile')).focus({preventScroll:true});
  }
  if (!animate || reduced.matches || !rig.animate) return;
  if (swap) {
    const last = rig.getBoundingClientRect();
    const delta = 'translate(' + (first.left - last.left) + 'px,' + (first.top - last.top) + 'px)';
    slide = rig.animate([{transform:delta}, {transform:'none'}],
      {duration:480, easing:'cubic-bezier(.22,.85,.28,1)'});
  }
  const target = index ? (swap ? feed : entries[index - 1]) : intro;
  const origin = index ? (swap ? '32px' : '8px') : '-28px';
  reveal = target.animate([{opacity:0, transform:'translateX(' + origin + ')'}, {opacity:1, transform:'none'}],
    {duration:swap ? 320 : 170, delay:swap ? 165 : 0, fill:'backwards', easing:'ease-out'});
}

// Only the stacked mobile layout tracks the natural document scroll.
function marker() {
  if (short.matches) return innerHeight * 0.48;
  return pinHeight + Math.max(32, Math.min(140, (innerHeight - pinHeight) * 0.33));
}
function follow() {
  frame = 0;
  if (entryLayout.matches) return;
  const line = marker();
  const index = entries.findIndex(entry => entry.getBoundingClientRect().top > line);
  const next = index < 0 ? entries.length : index;
  if (next !== active && rail[active]?.hash === location.hash) saveEntryAddress(next, false);
  select(next);
}
function schedule() {
  if (!frame && !entryLayout.matches) frame = requestAnimationFrame(follow);
}
function measure() {
  pinHeight = rig.offsetHeight;
  document.documentElement.style.setProperty('--pin', (short.matches ? 16 : pinHeight + 12) + 'px');
  schedule();
}
function showMobile(index) {
  const entry = entries[index - 1];
  const y = index && short.matches ? Math.max(12,marker() - entry.offsetHeight * 0.44) : pinHeight + 12;
  const top = index ? scrollY + entry.getBoundingClientRect().top - y : 0;
  window.scrollTo({top, behavior:'instant'});
  select(index);
}
function saveEntryAddress(index, push) {
  const url = location.href.split('#')[0] + (index ? rail[index].hash : '');
  if (location.href !== url) history[push ? 'pushState' : 'replaceState'](null, '', url);
}
function jump(index, focusEntry = false, record = true) {
  const fromHome = active === 0;
  if (entryLayout.matches) {
    if (index !== active) openEntry(index, record);
    if (scrollY > 0) window.scrollTo({top:0, behavior:'instant'});
  } else showMobile(index);
  if (record) saveEntryAddress(index, fromHome && index);
  if (focusEntry) (entries[index - 1] || byId('profile')).focus({preventScroll:true});
}
function move(delta) {
  jump((active + delta + scenes.length) % scenes.length);
}
for (const button of arrows.querySelectorAll('button')) {
  button.addEventListener('click', () => move(Number(button.dataset.step)));
}
byId('prev-entry').addEventListener('click', () => move(-1));
byId('next-entry').addEventListener('click', () => move(1));
document.addEventListener('click', event => {
  const link = event.target.closest('a[href][data-goto]');
  if (!link || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  jump(Number(link.dataset.goto), !rig.contains(link));
});
const display = byId('project-display');
let touch = null;
display.addEventListener('touchstart', event => {
  touch = event.touches.length === 1 ? event.touches[0] : null;
}, {passive:true});
display.addEventListener('touchend', event => {
  if (!touch) return;
  const dx = event.changedTouches[0].clientX - touch.clientX;
  const dy = event.changedTouches[0].clientY - touch.clientY;
  touch = null;
  if (Math.abs(dx) > Math.max(44, Math.abs(dy) * 1.5)) move(dx > 0 ? -1 : 1);
}, {passive:true});
display.addEventListener('touchcancel', () => { touch = null; });

function initialIndex() {
  if (location.hash === '#projects' || location.hash === '#project-list') return 1;
  return Math.max(0, rail.findIndex(a => a.hash === location.hash));
}
function setMode() {
  const wide = entryLayout.matches;
  stage.classList.toggle('wide', wide);
  for (const entry of entries) {
    const title = entry.querySelector('h3 a');
    if (wide) {
      title.removeAttribute('href');
      title.removeAttribute('aria-label');
    } else {
      title.href = '#' + entry.id;
      title.setAttribute('aria-label', 'Show ' + title.textContent + ' on the Pokédex');
    }
  }
}
function syncLayout() {
  slide?.cancel();
  reveal?.cancel();
  const index = Math.max(0, active);
  setMode();
  measure();
  jump(index, false, false);
  if (entryLayout.matches) saveEntryAddress(index, false);
  document.title = index && entryLayout.matches ? scenes[index].dataset.name + ' | Rupayon Haldar · Project Dex' : landingTitle;
  updateHint();
}
window.addEventListener('scroll', schedule, {passive:true});
window.addEventListener('resize', measure);
entryLayout.addEventListener('change', syncLayout);
window.addEventListener('hashchange', () => {
  if (location.hash !== '#main') jump(initialIndex(), false, false);
});
setMode();
const initial = initialIndex();
select(initial);
if (entryLayout.matches && active) window.scrollTo(0,0);
if (!entryLayout.matches && active) {
  window.addEventListener('load', () => {
    measure();
    showMobile(initial);
    saveEntryAddress(initial, false);
  }, {once:true});
}
new ResizeObserver(measure).observe(rig);
measure();
})();
