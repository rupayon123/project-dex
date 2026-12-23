(() => {
const catalog = [
  {
    "title": "GTA Free STEM",
    "images": [
      [
        "gta-web-home",
        "Web · Home",
        "Public website · Pick one of eight illustrated topics or find activities by city and age.",
        [
          0.28,
          0.29
        ]
      ],
      [
        "gta-ios-home",
        "iOS · Home",
        "iPhone Simulator · Find free STEM activities by topic or location on the GTA Free STEM home screen."
      ],
      [
        "gta-android-browse",
        "Android · Browse",
        "Android Emulator · Browse free opportunities and switch between list and map."
      ],
      [
        "gta-web-opportunities",
        "Web · Browse",
        "The live search lists free activities with filters and a map toggle."
      ],
      [
        "gta-web-browse-dark",
        "Web · Map",
        "Public website · Explore the map in dark mode and save a search in this browser.",
        [
          0.63,
          0.82
        ]
      ],
      [
        "ios-details",
        "iOS · Activity",
        "iPhone simulator · An event page with the time, age range and saved activity option."
      ],
      [
        "gta-android-home",
        "Android · Home",
        "Android Emulator · Search by city, age or category from the home screen."
      ]
    ]
  },
  {
    "title": "Local GTA & Ontario Event Hunter",
    "images": [
      [
        "event-attendance-desktop",
        "Attendance and sources",
        "Festival cards show published figures and attendance estimates alongside their sources."
      ],
      [
        "event-calendar-desktop",
        "Calendar",
        "Use the monthly calendar to view upcoming events by date."
      ],
      [
        "event-attendance-mobile",
        "Mobile event details",
        "A festival card with its date, admission and attendance context on a phone-sized screen."
      ]
    ]
  },
  {
    "title": "Research & Field Work",
    "images": []
  },
  {
    "title": "MealMirror",
    "images": [
      [
        "meal-design-ipad-practice",
        "Point out foods",
        "iPad design preview · Marking toast and berries in the practice meal leaves carb amounts unchanged.",
        [
          0.3,
          0.54
        ]
      ],
      [
        "meal-design-day-night",
        "Day & night",
        "iPhone design preview · The light and dark kitchens offer a photo, a typed name or a practice meal.",
        [
          0.26,
          0.3
        ]
      ],
      [
        "meal-design-iphone-home",
        "Photo first",
        "iPhone design preview · Start with the camera, choose from Photos or enter a food name on the Home screen."
      ],
      [
        "meal-welcome-light",
        "Native welcome",
        "iPhone Simulator prototype · The welcome screen introduces the meal workflow."
      ],
      [
        "meal-welcome-dark",
        "Native welcome, dark",
        "iPhone Simulator prototype · The same welcome screen with the night palette."
      ],
      [
        "meal-native-names",
        "Review foods",
        "Earlier build · iPhone Simulator · Check and edit food names."
      ],
      [
        "meal-native-source",
        "Example label",
        "Earlier build · iPhone Simulator · Enter an amount from a fictional nutrition label."
      ]
    ]
  },
  {
    "title": "PipHackLup",
    "images": [
      [
        "pip-public-home",
        "Live website",
        "The public PipHackLup website links to the bot and dashboard."
      ],
      [
        "pip-public-demo",
        "Demo dashboard",
        "The dashboard demo uses fictional servers and teams."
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
        "lab-public-blocks",
        "Live blocks workspace",
        "The public Blink project shows blocks and a guided exercise."
      ],
      [
        "lab-public-circuit",
        "Live circuit view",
        "The public circuit view maps the Uno and its connections for Blink."
      ],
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

// The fourth field optionally centres the Zoom button on the subject.
// A direct tap chooses its own point inside the fitted image, excluding margins.
function zoomPoint(event) {
  if (event?.detail && image.naturalWidth) {
    const box = image.getBoundingClientRect();
    const fit = Math.min(box.width / image.naturalWidth, box.height / image.naturalHeight);
    const x = 0.5 + (event.clientX - box.left - box.width / 2) / (image.naturalWidth * fit);
    const y = 0.5 + (event.clientY - box.top - box.height / 2) / (image.naturalHeight * fit);
    if (x >= 0 && x <= 1 && y >= 0 && y <= 1) return [x, y];
  }
  return selected.images[shot][3] || [0, 0];
}
function scaleImage(zoom, event) {
  const [x, y] = zoom ? zoomPoint(event) : [0, 0];
  enlarged = zoom;
  pan.classList.toggle('inspect',zoom);
  magnify.setAttribute('aria-pressed',String(zoom));
  magnify.textContent = zoom ? 'Fit image' : 'Zoom in';
  pan.scrollTo(
    (pan.scrollWidth - pan.clientWidth) / 2 + (x - 0.5) * image.clientWidth,
    (pan.scrollHeight - pan.clientHeight) / 2 + (y - 0.5) * image.clientHeight
  );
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
  image.addEventListener('click', event => scaleImage(!enlarged, event));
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

// Both the light and the reveal use one clock. Read the lens in viewport
// coordinates on every paint because the device can still be sliding or sticky.
const lens = rig.querySelector('.lens');
let beam;
let outgoing;
function clearProjection() {
  reveal?.cancel();
  outgoing?.cancel();
  if (!beam) return;
  cancelAnimationFrame(beam.frame);
  beam.entry.style.removeProperty('clip-path');
  beam.remove();
  beam = null;
}
function aim(entry) {
  beam.entry?.style.removeProperty('clip-path');
  beam.entry = entry;
  beam.tint = getComputedStyle(entry).getPropertyValue('--foil').trim();
}
function project(entry,wide,previous=null) {
  if (reduced.matches || !rig.animate || !lens) return;
  const layer = document.createElement('canvas');
  const ctx = layer.getContext('2d');
  if (!ctx) return;
  layer.className = 'projection';
  layer.setAttribute('aria-hidden','true');
  stage.append(layer);
  beam = layer;
  aim(entry);
  if (previous) {
    outgoing = previous.animate([
      {opacity:1,transform:'none',visibility:'visible'},
      {opacity:0,transform:'translateY(9px) scale(.985)',visibility:'visible'}
    ], {duration:210,easing:'ease-in-out'});
  }
  const duration = wide ? 560 : 470;
  const delay = wide && !previous ? 145 : 0;
  // On mobile the article itself is a scroll marker. Only move its contents.
  const surface = wide ? entry : entry.querySelector('.entry-copy');
  const start = wide ? {transform:'translateX(-14px) scale(.91)',opacity:0}
                     : {transform:'translateY(-14px)',opacity:.44};
  reveal = surface.animate([
    start, {...start,offset:.23,easing:'cubic-bezier(.22,.74,.22,1)'},
    {transform:'none',opacity:1}
  ],{duration,delay,fill:'backwards'});
  const clamp = n => Math.max(0,Math.min(n,1));
  const smooth = n => clamp(n)**2*(3-2*clamp(n));
  function glow(x,y,r,color) {
    const halo = ctx.createRadialGradient(x,y,0,x,y,r);
    halo.addColorStop(0,'white');
    halo.addColorStop(.21,color);
    halo.addColorStop(1,color+'00');
    ctx.fillStyle = halo;
    ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  function draw() {
    const t = (reveal.currentTime-delay)/duration;
    if (t>=1 || reveal.playState==='finished') return clearProjection();
    layer.frame = requestAnimationFrame(draw);
    if (t<=0) return;
    const lensBox = lens.getBoundingClientRect();
    const x = lensBox.left+lensBox.width/2, y = lensBox.top+lensBox.height/2;
    const panel = (wide ? layer.entry : layer.entry.querySelector('.entry-band')).getBoundingClientRect();
    const width = layer.clientWidth, height = layer.clientHeight;
    const ratio = Math.min(1.5,devicePixelRatio,1920/width);
    if (layer.width!==Math.round(width*ratio) || layer.height!==Math.round(height*ratio)) {
      layer.width = Math.round(width*ratio);
      layer.height = Math.round(height*ratio);
      ctx.setTransform(ratio,0,0,ratio,0,0);
    }
    ctx.clearRect(0,0,width,height);
    const charge = smooth(t/.18)*(1-smooth((t-.52)/.42));
    const shoot = smooth((t-.09)/.15);
    const progress = clamp((t-.235)/.715);
    const sweep = 1-(1-progress)**2.15;
    const spread = smooth(progress*(wide ? 8 : 4));
    const fade = 1-smooth((progress-.61)/.39);
    // The top edge reaches the title first, then scans down the card.
    // On a narrow screen keep the shaft beside the artwork and light the title.
    const endY = wide ? panel.top + (panel.height+12)*sweep
                      : Math.max(panel.bottom-2,rig.getBoundingClientRect().bottom+12);
    const endX = wide ? panel.left+Math.min(26,panel.width*.08) : Math.min(panel.right-4,x+27);
    const tipX = x+(endX-x)*shoot, tipY = y+(endY-y)*shoot;
    if (wide) {
      const bottom = 100 - 100*sweep*(1+12/panel.height);
      layer.entry.style.clipPath = 'inset(-36px -36px '+bottom+'% -36px)';
    }
    if (shoot>0 && fade>0) {
      ctx.save();
      ctx.translate(x,y);
      const length = Math.hypot(tipX-x,tipY-y);
      ctx.rotate(Math.atan2(tipY-y,tipX-x));
      const light = ctx.createLinearGradient(0,0,length,0);
      light.addColorStop(0,'#ffffff');
      light.addColorStop(.28,'#4fe8ff');
      light.addColorStop(.76,'#21caff');
      light.addColorStop(.92,layer.tint);
      light.addColorStop(1,layer.tint+'00');
      // Nested translucent cones keep the bright core narrow at the lens.
      ctx.fillStyle = light;
      for (let i=1;i<=9;i++) {
        const half = (1+i*i*.38)*(wide ? 1 : .5)*shoot;
        ctx.globalAlpha = fade*(i===1 ? .95 : .16);
        ctx.beginPath();
        ctx.moveTo(0,0);
        ctx.lineTo(length,-half);
        ctx.lineTo(length,half);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      ctx.globalAlpha = fade*shoot;
      glow(tipX,tipY,23,layer.tint);
      if (spread) {
        const a = wide ? panel.left : endX-(endX-panel.left)*spread;
        const b = panel.right;
        const edge = ctx.createLinearGradient(0,endY-24,0,endY+10);
        edge.addColorStop(0,layer.tint+'00');
        edge.addColorStop(.56,layer.tint+'80');
        edge.addColorStop(.68,'#fff');
        edge.addColorStop(.75,'#33dfff');
        edge.addColorStop(1,'#33dfff00');
        ctx.globalAlpha = fade*spread*(wide ? .94 : .68);
        ctx.fillStyle = edge;
        ctx.fillRect(a,endY-24,b-a,34);
        for(let i=0;i<19;i++) {
          const u = (i*.618)%1;
          const age = (t*3+i*.39)%1;
          const size = 1+3*Math.sin(Math.PI*age);
          ctx.fillStyle = i%2 ? layer.tint : '#30d4fb';
          ctx.fillRect(a+(b-a)*u,endY-5-age*32,size,size);
        }
      }
    }
    ctx.globalAlpha = charge;
    glow(x,y,lensBox.width*.84,'#52eaff');
    glow(x,y,lensBox.width*.37,'#efffff');
    ctx.globalAlpha = 1;
  }
  draw();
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
  // Prepare the next LCD images before a tap, without delaying this entry.
  for (const neighbor of [index<=1 ? entries.length : index-1, index===entries.length ? 1 : index+1]) {
    for (const image of scenes[neighbor].querySelectorAll('img[decoding]')) {
      image.decode?.().catch(()=>{});
    }
  }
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
  const continuing = animate && index && !swap && beam && reveal.playState==='running';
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
    aim(entries[index-1]);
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
