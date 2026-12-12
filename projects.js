(() => {
const catalog = [
  {
    "title": "GTA Free STEM",
    "images": [
      [
        "web-local-redesign",
        "Web redesign",
        "Local preview of the new React homepage and illustrated topic picker."
      ],
      [
        "ios-details",
        "iOS · Activity",
        "iPhone simulator · An event page with the time, age range and saved activity option."
      ],
      [
        "android-opportunities",
        "Android · Search",
        "Searching for a library activity in the Android emulator."
      ],
      [
        "web-live",
        "Live website",
        "The public GTA Free STEM directory with city and age filters."
      ],
      [
        "ios-home",
        "iOS · Topics",
        "Native topic browsing in the iPhone simulator."
      ],
      [
        "android-home",
        "Android · Home",
        "Native shortcuts and program listings in the Android emulator."
      ]
    ]
  },
  {
    "title": "MealMirror",
    "images": [
      [
        "meal-prototype-markers",
        "Mark foods",
        "Tablet prototype · Point out individual foods in a practice breakfast."
      ],
      [
        "meal-native-sample",
        "Meal photo",
        "iPhone simulator · Choose a practice meal photo."
      ],
      [
        "meal-native-names",
        "Review foods",
        "iPhone simulator · Check and edit food names."
      ],
      [
        "meal-native-source",
        "Example label",
        "iPhone simulator · Enter an amount from a fictional nutrition label."
      ],
      [
        "meal-prototype-label",
        "Label exercise",
        "Tablet prototype · Practice reading a sample toast label."
      ],
      [
        "meal-native-welcome",
        "Welcome",
        "iPhone simulator · Choose a photo or try a practice meal."
      ]
    ]
  },
  {
    "title": "PipHackLup",
    "images": [
      [
        "pip-home",
        "Home",
        "Local preview of PipHackLup’s new bot website."
      ],
      [
        "pip-queues",
        "Mentor desk",
        "A sample team requests a mentor in the local dashboard demo."
      ],
      [
        "pip-accepted-dark",
        "Handoff",
        "A mentor accepts a request in the local demo’s dark theme."
      ],
      [
        "pip-teams",
        "Find a teammate",
        "The local team browser suggests teammates who can fill an open spot."
      ]
    ]
  },
  {
    "title": "Arduino Blocks Lab",
    "images": [
      [
        "lab-beacon",
        "Blink debugger",
        "Local preview of the timing challenge with an LED trace and the block editor."
      ],
      [
        "lab-virtual-uno",
        "Virtual Uno",
        "The simulator shows the LED on the virtual board."
      ],
      [
        "lab-switch-off",
        "Step through",
        "The local debugger highlights the block that switches the LED off."
      ],
      [
        "lab-sketch",
        "Generated C++",
        "The same sketch in the Arduino code view."
      ]
    ]
  },
  {
    "title": "WeekZer0",
    "images": [
      [
        "york-home-web",
        "York homepage",
        "Local WeekZer0 preview for Lassonde at York. The events are fictional."
      ],
      [
        "york-home-phone",
        "Phone layout",
        "The York sample on a phone-sized browser."
      ],
      [
        "york-schedule-phone",
        "Event schedule",
        "Sample events and day filters in the mobile web preview."
      ]
    ]
  },
  {
    "title": "Research & Field Work",
    "images": []
  }
];
const byId = id => document.getElementById(id);
const viewer = byId('viewer');
const image = byId('full-image');
const pan = byId('pan');
const strip = byId('shots');
const magnify = byId('magnify');
let selected, shot = 0, enlarged = false;
const source = file => 'assets/projects/' + file + '.webp';

function scaleImage(zoom) {
  enlarged = zoom;
  pan.classList.toggle('inspect',zoom);
  magnify.setAttribute('aria-pressed',String(zoom));
  magnify.textContent = zoom ? 'Fit image' : 'Zoom in';
  pan.scrollTo(0,0);
}
function showShot(index) {
  const {images, title} = selected;
  shot = (index + images.length) % images.length;
  scaleImage(false);
  const [file, label, caption] = images[shot];
  image.alt = caption;
  image.src = source(file);
  byId('viewer-title').textContent = title;
  byId('shot-caption').textContent = caption;
  byId('page-no').textContent = (shot+1) + ' / ' + images.length;
  for (const button of strip.children) {
    if (Number(button.dataset.shot)===shot) {
      button.setAttribute('aria-current','true');
      if (viewer.open) button.scrollIntoView({block:'nearest',inline:'nearest'});
    } else button.removeAttribute('aria-current');
  }
}
function openShots(opener) {
  selected = catalog[Number(opener.dataset.zoom)-1];
  strip.replaceChildren(...selected.images.map(([file,label], i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.shot = i;
    button.setAttribute('aria-label', 'Show '+label);
    const thumb = new Image();
    thumb.alt = '';
    thumb.src = source(file);
    const name = document.createElement('span');
    name.textContent = label;
    button.append(thumb,name);
    button.addEventListener('click',()=>showShot(i));
    return button;
  }));
  opener.focus({preventScroll:true});
  showShot(0);
  viewer.showModal();
  strip.scrollTo(0,0);
}
if (viewer.showModal) {
  for (const button of document.querySelectorAll('button[data-zoom]')) {
    button.hidden = false;
    button.addEventListener('click', () => openShots(button));
  }
  byId('close-viewer').addEventListener('click', () => viewer.close());
  byId('back-shot').addEventListener('click', () => showShot(shot - 1));
  byId('next-shot').addEventListener('click', () => showShot(shot + 1));
  magnify.addEventListener('click', () => scaleImage(!enlarged));
  image.addEventListener('click', () => scaleImage(!enlarged));
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const r = viewer.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right ||
        event.clientY < r.top || event.clientY > r.bottom) viewer.close();
  });
  let finger;
  pan.addEventListener('touchstart', e => {
    finger = !enlarged && e.touches.length===1 ? e.touches[0] : null;
  },{passive:true});
  pan.addEventListener('touchend', e => {
    if (!finger) return;
    const dx=e.changedTouches[0].clientX-finger.clientX,dy=e.changedTouches[0].clientY-finger.clientY;
    finger=null;
    if (Math.abs(dx)>Math.max(45, Math.abs(dy)*1.5)) showShot(shot+(dx<0?1:-1));
  },{passive:true});
  pan.addEventListener('touchcancel', () => {finger = null;});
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
  if (!rig || event.target.matches('textarea,select,[contenteditable],input:not([type=checkbox])')) return;
  if (event.target.closest('.profile-team') && !active) return;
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
const hint = byId('screen-prompt');
const arrows = rig.querySelector('.selectors');
const short = matchMedia('(max-height:490px)');
arrows.hidden = false;
// Let the small position markers preview their destination immediately,
// without changing the selected project or announcing a false page change.
const preview = document.createElement('span');
preview.className = 'rail-preview';
preview.setAttribute('aria-hidden', 'true');
preview.hidden = true;
hint.append(preview);
rail.forEach((link,i) => {
  link.removeAttribute('title');
  const show = () => {
    preview.textContent = String(i).padStart(2,'0')+' · '+scenes[i].dataset.name;
    preview.hidden = false;
  };
  const hide = () => { preview.hidden = true; };
  link.addEventListener('pointerenter', event => {
    if (event.pointerType==='mouse') show();
  });
  link.addEventListener('focus', () => { if (link.matches(':focus-visible')) show(); });
  for (const event of ['pointerleave','blur','click']) link.addEventListener(event, hide);
});

let active = -1;
let pinHeight = 0;
let frame = 0;
let slide;
let reveal;

function updateHint() {
  const current = catalog[active-1];
  const total = current?.images.length;
  byId('action-title').textContent = !active ? 'View entries' : total ? 'View ' + total + ' screens' : 'Field notes';
  if (active) {
    hint.removeAttribute('data-goto');
    hint.href = total ? '#viewer' : 'research.html';
  } else {
    hint.dataset.goto = '1';
    hint.href = rail[1].hash;
  }
}
hint.addEventListener('click', event => {
  if (active && catalog[active-1].images.length && !event.metaKey && !event.ctrlKey) {
    event.preventDefault();
    const target = scenes[active].querySelector('[data-zoom]');
    if (target) openShots(target);
  }
});

// The screen emits a short sweep of light. It stays attached to the console
// while the console slides, and never intercepts input.
let beam;
let outgoing;
function clearProjection() {
  reveal?.cancel();
  outgoing?.cancel();
  beam?.remove();
  beam = null;
}
function project(entry,wide,previous=null) {
  if (reduced.matches || !rig.animate) return;
  const opening = wide && !previous;
  const duration = opening ? 555 : wide ? 490 : 405;
  const delay = opening ? 140 : 0;
  const device = rig.getBoundingClientRect();
  const screen = byId('project-display').getBoundingClientRect();
  const x = screen.left+screen.width/2;
  const y = screen.top+screen.height/2;
  const panel = entry.getBoundingClientRect();
  const dx = panel.left-x;
  const dy = panel.top+panel.height/2-y;
  const light = document.createElement('div');
  light.className = 'projection';
  light.setAttribute('aria-hidden','true');
  light.style.setProperty('--light',getComputedStyle(entry).getPropertyValue('--foil'));
  const height = wide ? Math.min(panel.height*.87,screen.height*1.55) : device.bottom-y+50;
  Object.assign(light.style, {
    left:(wide ? x-device.left : screen.left-device.left)+'px',
    top:(wide ? y-device.top-height/2 : y-device.top)+'px',
    width:(wide ? dx+3 : screen.width)+'px',height:height+'px'
  });
  rig.append(light);
  beam = light;
  const timing = {duration,delay,fill:'backwards'};
  const wave = light.animate([
    {transform:wide ? 'scale(.04,.01)' : 'scale(.01,.04)',opacity:0,easing:'ease-out'},
    {transform:'scale(1)',opacity:wide ? .67 : .44,offset:.43,easing:'ease-in-out'},
    {transform:wide ? 'scale(1,.36)' : 'scale(.36,1)',opacity:0}
  ],{...timing,fill:'both'});
  wave.onfinish = () => {
    light.remove();
    if (beam===light) beam = null;
  };

  // Carry the old sheet through the beginning of the handoff. Both sheets
  // share a grid cell, so a taller description cannot shift the arrow keys.
  if (previous) {
    outgoing = previous.animate([
      {opacity:1,transform:'none',visibility:'visible'},
      {opacity:0,transform:'scale(.965)',visibility:'visible'}
    ], {duration:215,easing:'ease-out'});
  }
  const origin = 'translate('+(-dx)+'px,'+(-dy)+'px) scale(.22)';
  const frames = wide ? [
    {transform:origin,opacity:0,pointerEvents:'none'},
    {transform:'translate(0px,0px) scale(1)',opacity:1,pointerEvents:'none'}
  ] : [
    {transform:'translateY(-25px) scale(.97)',opacity:.35},
    {transform:'none',opacity:1}
  ];
  // The mobile article itself is the scroll marker. Animate its contents
  // so its measured position remains stable throughout the reveal.
  const surface = wide ? entry : entry.querySelector('.entry-copy');
  reveal = surface.animate(frames,{...timing,easing:'cubic-bezier(.25,.62,.24,1)'});
}
reduced.addEventListener('change', () => {
  clearProjection();
  slide?.cancel();
  byId('current-title').getAnimations().forEach(a=>a.cancel());
});

function select(index) {
  if (active === index) return;
  if (scenes[active]?.contains(document.activeElement)) {
    arrows.querySelector('button').focus({preventScroll:true});
  }
  active = index;
  preview.hidden = true;
  stage.classList.toggle('reading', index !== 0);
  scenes.forEach((scene, i) => {
    scene.hidden = i !== index;
    if (i === index) rail[i].setAttribute('aria-current', 'step');
    else rail[i].removeAttribute('aria-current');
    rail[i].classList.toggle('past', i < index);
    if (i) entries[i - 1].classList.toggle('is-current', i === index);
  });
  const lcd = byId('current-title');
  lcd.textContent = scenes[index].dataset.name;
  if (!reduced.matches && lcd.animate) {
    lcd.getAnimations().forEach(animation => animation.cancel());
    lcd.animate([{transform:'translateY(30%)',opacity:.55},{transform:'none',opacity:1}],
      {duration:220,easing:'ease-out'});
  }
  document.title = entryLayout.matches && index
    ? scenes[index].dataset.name + ' | Rupayon Haldar · Project Dex'
    : landingTitle;
  byId('current-number').textContent = String(index).padStart(2,'0');
  stage.dataset.entry = index ? entries[index-1].id : 'profile';
  if (index && !entryLayout.matches) {
    clearProjection();
    project(entries[index-1],false);
  }
  if (!index) clearProjection();
  updateHint();
}

// Both positions use the same device. Measure the real locations so the slide
// works at intermediate widths, in either direction, and after an interruption.
function openEntry(index, animate) {
  const previous = entries[active-1];
  const swap = (active === 0) !== (index === 0);
  const first = rig.getBoundingClientRect();
  const fromCard = previous?.contains(document.activeElement);
  // On rapid presses pass the current motion to the new sheet, keeping
  // its exact position and velocity. Never jump the console to its end.
  const continuing = animate && index && !swap && reveal?.playState==='running';
  if (swap) slide?.cancel();
  if (!continuing) clearProjection();
  select(index);
  if (fromCard || (!index && feed.contains(document.activeElement))) {
    (entries[index-1] || byId('profile')).focus({preventScroll:true});
  }
  if (!animate || reduced.matches || !rig.animate) return;
  if (continuing) {
    outgoing?.cancel();
    reveal.effect.target = entries[index-1];
    beam?.style.setProperty('--light',getComputedStyle(entries[index-1]).getPropertyValue('--foil'));
    return;
  }
  if (index) project(entries[index-1],true,previous);
  if (swap) {
    const last = rig.getBoundingClientRect();
    const delta = 'translate('+(first.left-last.left)+'px,'+(first.top-last.top)+'px)';
    slide = rig.animate([{transform:delta},{transform:'none'}],
      {duration:510,easing:'cubic-bezier(.22,.76,.23,1)'});
  }
  if (!index) {
    reveal = intro.animate([{opacity:0,transform:'translateX(24px)'},{opacity:1,transform:'none'}],
      {duration:360,delay:135,fill:'backwards',easing:'ease-out'});
  }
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
  // Small reversals near a boundary should not toggle adjacent entries.
  if (next!==active && Math.abs(next-active)===1) {
    const boundary = entries[Math.min(next,active)].getBoundingClientRect().top;
    if (Math.abs(boundary-line)<12) return;
  }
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
    if ((fromHome || !index) && scrollY > 0) window.scrollTo({top:0, behavior:'instant'});
  } else showMobile(index);
  if (record) saveEntryAddress(index, fromHome && index);
  if (focusEntry) (entries[index - 1] || byId('profile')).focus({preventScroll:true});
}
function move(delta) {
  const count = entries.length;
  const next = active === 0 ? (delta < 0 ? count : 1) : (active-1+delta+count)%count+1;
  jump(next);
}
for (const button of arrows.querySelectorAll('button')) {
  button.addEventListener('click', () => move(Number(button.dataset.step)));
}
// A wheel gesture on the desktop display advances one entry. Elsewhere the
// page scrolls normally. Native touch scrolling drives the stacked layout.
let wheelSum = 0, lastWheel = -Infinity, consumed = false;
byId('main').addEventListener('wheel', event => {
  if (!entryLayout.matches || viewer.open || event.ctrlKey || event.metaKey ||
      (!event.target.closest('.rig, .feed') && !(consumed && performance.now()-lastWheel<155)) ||
      Math.abs(event.deltaX) > Math.abs(event.deltaY) || !event.deltaY) return;
  if (!event.cancelable) return;
  event.preventDefault();
  const now = performance.now();
  const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
  const gap = now - lastWheel;
  lastWheel = now;
  if (gap > 155) {
    consumed = false;
    wheelSum = 0;
  }
  if (consumed) return;
  if (delta*wheelSum < 0) wheelSum = 0;
  wheelSum += delta;
  if (Math.abs(wheelSum) < 45) return;
  move(Math.sign(wheelSum));
  consumed = true;
  wheelSum = 0;
}, {passive:false});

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
  if (location.hash === '#lassonde') return 5;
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
  clearProjection();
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
