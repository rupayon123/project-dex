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

function onHorizontalKey(event) {
  if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
  const direction = {ArrowLeft:-1, ArrowRight:1}[event.key];
  if (!direction) return;
  if (viewer.open) {
    event.preventDefault();
    showShot(shot + direction);
  } else if (rig?.contains(document.activeElement)) {
    event.preventDefault();
    move(direction);
  }
}
document.addEventListener('keydown', onHorizontalKey);
const rig = document.querySelector('.rig');
if (!rig) return;

const entries = Array.from(document.querySelectorAll('.entry'));
const rail = Array.from(rig.querySelectorAll('.rail a'));
const scenes = Array.from(rig.querySelectorAll('.scene'));
const hint = byId('scroll-hint');
const arrows = rig.querySelector('.selectors');
const narrow = matchMedia('(max-width:800px)');
const short = matchMedia('(max-height:490px)');
arrows.hidden = false;
let active = -1;
let pinHeight = 0;
let frame = 0;

function select(index) {
  if (active === index) return;
  if (scenes[active]?.contains(document.activeElement)) {
    arrows.querySelector('button').focus({preventScroll:true});
  }
  active = index;
  scenes.forEach((scene, i) => {
    scene.hidden = i !== index;
    if (i === index) rail[i].setAttribute('aria-current', 'step');
    else rail[i].removeAttribute('aria-current');
    rail[i].classList.toggle('past', i < index);
    if (i) entries[i - 1].classList.toggle('is-current', i === index);
  });
  byId('current-title').textContent = scenes[index].dataset.name;
  byId('current-number').textContent = String(index).padStart(2,'0');
  const next = (index + 1) % rail.length;
  hint.dataset.goto = String(next);
  hint.hash = rail[next].hash;
  hint.firstElementChild.textContent = next ? '↓' : '↑';
  hint.lastChild.textContent = !next ? ' Back to the top' : index ? ' Next project' : ' Scroll through projects';
}

// Find the entry in the reading area without consuming scroll or wheel events.
function marker() {
  if (narrow.matches && !short.matches) {
    return pinHeight + Math.max(32, Math.min(140, (innerHeight - pinHeight) * 0.33));
  }
  return Math.min(innerHeight * 0.48, 600);
}
function follow() {
  frame = 0;
  const line = marker();
  const index = entries.findIndex(entry => entry.getBoundingClientRect().top > line);
  select(index < 0 ? entries.length : index);
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(follow);
}
function measure() {
  pinHeight = rig.offsetHeight;
  document.documentElement.style.setProperty('--pin', (short.matches ? 16 : pinHeight + 12) + 'px');
  schedule();
}
function jump(index, focusEntry = false) {
  const entry = entries[index - 1];
  const stacked = narrow.matches && !short.matches;
  const y = !index ? 0 : stacked ? pinHeight + 12 :
    Math.max(12, marker() - entry.offsetHeight * 0.44);
  const destination = index ? scrollY + entry.getBoundingClientRect().top - y : 0;
  window.scrollTo({top:destination, behavior:'instant'});
  select(index);
  if (focusEntry) (entry || byId('profile')).focus({preventScroll:true});
}
function move(delta) {
  jump((active + delta + scenes.length) % scenes.length);
}
for (const button of arrows.querySelectorAll('button')) {
  button.addEventListener('click', () => move(Number(button.dataset.step)));
}
document.addEventListener('click', event => {
  const link = event.target.closest('a[data-goto]');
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

function visitHash() {
  const i = rail.findIndex(a => a.hash === location.hash);
  if (i >= 0) jump(i);
}
window.addEventListener('scroll', schedule, {passive:true});
window.addEventListener('resize', measure);
window.addEventListener('hashchange', visitHash);
window.addEventListener('load', () => { measure(); visitHash(); }, {once:true});
new ResizeObserver(measure).observe(rig);
measure();
follow();

})();
