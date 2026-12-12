(() => {
const team = document.querySelector('.profile-team');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const status = document.getElementById('team-status');
// Selection feedback is independent from the original GIFs.
const effects = {
  'dragon-ground': {glow:'#8972ff', motifs:['scale','sand','scale','sand']},
  electric: {glow:'#ffcd2a', motifs:['bolt','glint','bolt','ion']},
  water: {glow:'#41caff', motifs:['bubble','drop','bubble','bubble']},
  ditto: {glow:'#c88aff', motifs:['violet','bubble','violet','bubble']},
  sakura: {glow:'#ff8bc7', motifs:['pink','petal','pink','bolt']},
  ice: {glow:'#7bedff', motifs:['snow','ice','snow','glint']},
  normal: {glow:'#ffbe74', motifs:['paw','puff','glint','puff']},
  'steel-psychic': {glow:'#cd9aff', motifs:['metal','orb','metal','orb']}
};
const family = {
  Gible:'dragon-ground', Gabite:'dragon-ground', Garchomp:'dragon-ground',
  Luxray:'electric', Luxio:'electric', Shinx:'electric', Piplup:'water',
  Ditto:'ditto', Pikachu:'sakura', Glaceon:'ice', Eevee:'normal',
  'Shiny Metagross':'steel-psychic', 'Shiny Beldum':'steel-psychic', 'Shiny Metang':'steel-psychic'
};
let ripple;
function clearRipple() {
  if (!ripple) return;
  cancelAnimationFrame(ripple.frame);
  ripple.layer.remove();
  ripple = null;
}
reduced.addEventListener('change', clearRipple);

// Only the button feedback is drawn here. The GIF behind it stays unobscured.
function burst(button) {
  if (reduced.matches) return;
  const start = performance.now();
  // Every press changes stage. A rapid sequence shares a single outward pop.
  if (ripple?.button===button && start-ripple.start<310) return;
  clearRipple();
  const layer = document.createElement('canvas');
  const w = button.clientWidth, h = button.clientHeight;
  if (!w || !h) return;
  layer.className = 'slot-burst';
  layer.setAttribute('aria-hidden','true');
  const pad = 18;
  layer.width = 2*(w+pad*2);
  layer.height = 2*(h+pad*2);
  const ctx = layer.getContext('2d');
  if (!ctx) return;
  button.append(layer);
  ctx.scale(2,2);
  ctx.translate(w/2+pad,h/2+pad);
  ripple = {button,layer,start};
  const limit = value => Math.min(1,Math.max(0,value));
  const easeOut = t => 1-(1-t)**3;
  const round = Math.min(w,h)/2;
  function circle(x,y,r,ink) {
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fillStyle = ink;
    ctx.fill();
  }
  function bubble(r) {
    ctx.beginPath();
    ctx.arc(0,0,r,0,Math.PI*2);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = '#1583cc';
    ctx.stroke();
    circle(-r*.36,-r*.4,r*.31,'#fff');
  }
  // Symbols use a local five-pixel radius. Curved paths, separate launch
  // times and varied drift keep the center clear as they leave the tile.
  function paint(fill,stroke,line=1) {
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.lineWidth = line;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }
  function petal(pink) {
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.bezierCurveTo(-3.3,-2,-2,-6,-.7,-5.8);
    ctx.lineTo(0,-4.6);
    ctx.lineTo(.8,-5.8);
    ctx.bezierCurveTo(2.8,-5.7,2.6,-1.4,0,0);
    paint(pink?'#ffb6da':'#e3b9ff',pink?'#d74680':'#8546ca',.8);
  }
  function blossom(pink) {
    for (let k=0;k<5;k++) {
      ctx.rotate(2*Math.PI/5);
      petal(pink);
      circle(0,-3,.68,'#fff7ff');
    }
    circle(0,0,1.5,'#fff4b4');
    circle(0,0,.82,'#ffb328');
  }
  const shapes = {
    bolt: new Path2D('M1 -7 L-5 1 H-1 L-3 7 L5 -2 H1 L4 -7 Z'),
    petalDrop: new Path2D('M0 -6 Q8 4 0 5 Q-8 4 0 -6'),
    shard: new Path2D('M0 -6 L4 -1 L1 6 L-4 2 L-4 -2 Z'),
    glint: new Path2D('M0 -6 Q1 -1 5 0 Q1 1 0 6 Q-1 1 -5 0 Q-1 -1 0 -6')
  };
  function symbol(kind) {
    switch(kind) {
      case 'bubble': bubble(4.1); break;
      case 'drop':
        ctx.lineWidth=1.2;ctx.strokeStyle='#216ab1';ctx.stroke(shapes.petalDrop);
        ctx.fillStyle='#55cfff';ctx.fill(shapes.petalDrop);
        circle(-1.3,1,1.1,'#e9ffff');
        break;
      case 'pink': case 'violet': blossom(kind==='pink'); break;
      case 'petal': petal(true); break;
      case 'paw':
        circle(0,1.8,3.1,'#ae6136');
        for (const x of [-3.4,0,3.4]) circle(x,x===0?-3.1:-1.7,1.45,'#ae6136');
        break;
      case 'puff':
        for (const x of [-2,2,0]) circle(x,x?0:-2,2.6,'#ffdfa7');
        circle(-1,-1,1.7,'#fff8dc');
        break;
      case 'orb':
        ctx.fillStyle='#8759c8';ctx.fill(shapes.glint);
        ctx.beginPath();ctx.ellipse(0,0,6,2.6,-.42,0,Math.PI*2);
        ctx.lineWidth=1.2;ctx.strokeStyle='#e475ea';ctx.stroke();
        circle(0,0,1.2,'#fff');
        break;
      case 'snow':
        for(let k=0;k<6;k++) {
          ctx.rotate(Math.PI/3);
          ctx.beginPath();
          ctx.moveTo(0,0);ctx.lineTo(0,-6);
          ctx.moveTo(-1.8,-4.6);ctx.lineTo(0,-3);ctx.lineTo(1.8,-4.6);
          ctx.lineWidth=1.4;ctx.strokeStyle='#138dc2';ctx.stroke();
        }
        circle(0,0,1.7,'#e0ffff');
        break;
      case 'sand': case 'metal': case 'scale': case 'ice': {
        const [edge,face] = {
          sand:['#a7662c','#f4b466'],metal:['#535579','#d3d8ef'],
          scale:['#493898','#8c82fa'],ice:['#3480ae','#7de0ff']
        }[kind];
        ctx.strokeStyle=edge;ctx.lineWidth=1;ctx.stroke(shapes.shard);
        ctx.fillStyle=face;ctx.fill(shapes.shard);
        ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(0,2);ctx.lineTo(-3,-2);
        paint(kind==='metal'?'#ffce42':'#ffffffcd');
        break;
      }
      default: {
        const electric = kind==='bolt';
        const shape=electric?shapes.bolt:shapes.glint;
        ctx.strokeStyle=electric?'#a16415':kind==='ion'?'#287ed6':'#d89926';
        ctx.lineWidth=1.5;ctx.stroke(shape);
        ctx.fillStyle=electric?'#ffe652':'#fffbdc';ctx.fill(shape);
      }
    }
  }

  // One luminous wave, centered on the button even when the tile is wide.
  // Keep the light in an annulus so the middle stays transparent.
  function wave(t,glow) {
    const progress = t/.62;
    if (progress>=1) return;
    const radius = round*(.22+.72*(1-(1-progress)**2));
    const width = 3*(1-progress)+.5;
    const spread = Math.min(radius*.8,round*.24);
    const light = ctx.createRadialGradient(0,0,radius-spread,0,0,radius+spread);
    light.addColorStop(0,glow+'00');
    light.addColorStop(.48,glow);
    light.addColorStop(1,glow+'00');
    ctx.globalAlpha = 1-progress;
    circle(0,0,radius+spread,light);
    ctx.beginPath();
    ctx.arc(0,0,radius,0,Math.PI*2);
    ctx.lineWidth = width;
    ctx.strokeStyle = '#fff';
    ctx.stroke();
  }

  // Alternate the twelve themed symbols with smaller, staggered glints.
  const sparks = Array.from({length:24},(_,i)=>({
    angle:(i+.2+Math.random()*.36)*Math.PI/12,
    delay:(i%4)*.033, speed:.77+Math.random()*.13,
    spin:(Math.random()-.5)*1.9, drift:Math.random()*6,
    size:.73+Math.random()*.3
  }));
  function draw(now) {
    const t = limit((now-start+24)/850);
    if (t>=1 || !button.getClientRects().length) return clearRipple();
    ctx.clearRect(-w/2-pad,-h/2-pad,w+pad*2,h+pad*2);
    const {glow,motifs} = effects[button.dataset.effect];
    wave(t,glow);
    const colors = [glow,'#fff','#ffec79','#85faff'];
    for (const [i,s] of sparks.entries()) {
      const age=limit((t-s.delay)/s.speed);
      if (!age || age===1) continue;
      const reach = easeOut(age);
      const angle = s.angle+.35*age+s.spin*.11*age;
      const u = Math.cos(angle), v = Math.sin(angle);
      // Leave the glints in the wake of the symbols. The two depths keep
      // the sparks from coalescing into a border on the smallest controls.
      const inner = round*.67+s.drift;
      const x = u*(i%2 ? inner : w/2+8+s.drift)*reach;
      const y = v*(i%2 ? inner : h/2+8+s.drift)*reach;
      const fade = limit(age*6)*limit((1-age)*3);
      const ink = colors[i%4];
      // Taper each radial trail into discrete pixel flecks.
      const length = Math.min(Math.hypot(x,y)-round*.22,round*.55*(1-age)**1.6);
      ctx.fillStyle = ink;
      for (let j=2;j<length;j+=2.5) {
        ctx.globalAlpha = fade*(1-.8*j/length);
        const size = j<8 ? 2 : 1.5;
        ctx.fillRect(Math.round(x-u*j)-size/2,Math.round(y-v*j)-size/2,size,size);
      }
      ctx.save();
      ctx.globalAlpha=fade;
      ctx.translate(x,y);
      const size = s.size*Math.min(1,round/35)*Math.sin(Math.PI*age**.75)**.48;
      ctx.scale(size,size);
      if (i%2) {
        ctx.scale(.68,.68);
        ctx.strokeStyle=glow;
        ctx.lineWidth=1.5;
        ctx.stroke(shapes.glint);
        ctx.fillStyle=ink;
        ctx.fill(shapes.glint);
      } else {
        ctx.rotate(s.spin*(age+.16));
        symbol(motifs[(i/2)%motifs.length]);
      }
      ctx.restore();
    }
    ripple.frame = requestAnimationFrame(draw);
  }
  draw(start);
}

team.querySelectorAll('li').forEach(slot => {
  const pictures = [...slot.querySelectorAll('picture')];
  const names = pictures.map(picture => {
    const img = picture.querySelector('img');
    // The PNGs have transparent margins on 96px squares. Match the GIF scale.
    picture.style.setProperty('--frame-w', img.getAttribute('width'));
    picture.style.setProperty('--frame-h', img.getAttribute('height'));
    return img.title;
  });
  const cycles = names.length>1;
  const accent = cycles ? '' : names[0].toLowerCase();
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'slot';
  if (accent) button.classList.add(accent);
  const label = document.createElement('span');
  label.className = 'slot-label';
  button.append(...pictures,label);
  slot.append(button);
  let at = 0;
  function describe() {
    const current = names[at], next = names[(at+1)%names.length];
    button.dataset.effect = family[current];
    label.textContent = current.replace(/^Shiny /,'');
    button.classList.toggle('shiny',current.startsWith('Shiny '));
    button.title = cycles ? current+' · Show '+next : 'Cheer for '+current;
    button.setAttribute('aria-label',button.title);
  }
  describe();
  button.addEventListener('click', () => {
    if (cycles) {
      pictures[at].hidden = true;
      at = (at+1)%names.length;
      pictures[at].hidden = false;
      describe();
    }
    team.querySelector('.chosen')?.classList.remove('chosen');
    button.classList.add('chosen');
    status.textContent = cycles ? names[at]+' selected' : 'Go, '+names[at]+'!';
    burst(button);
  });
});
})();
