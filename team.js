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

  const sparks = Array.from({length:12},(_,i)=>({
    angle:(i+.2+Math.random()*.42)*Math.PI/6,
    delay:Math.random()*.105, speed:.74+Math.random()*.15,
    spin:(Math.random()-.5)*1.9, drift:Math.random()*5,
    size:.7+Math.random()*.34
  }));
  function draw(now) {
    const t = limit((now-start+24)/850);
    if (t>=1 || !button.getClientRects().length) return clearRipple();
    ctx.clearRect(-w/2-pad,-h/2-pad,w+pad*2,h+pad*2);
    const {glow,motifs} = effects[button.dataset.effect];
    // A brief soft light replaces the opaque star and hard perimeter line.
    if (t<.38) {
      const radius = round*(.34+easeOut(t/.38));
      const mist = ctx.createRadialGradient(0,0,0,0,0,radius);
      mist.addColorStop(0,'#fff7');
      mist.addColorStop(.42,glow+'80');
      mist.addColorStop(1,glow+'00');
      ctx.globalAlpha = Math.sin(Math.PI*t/.38);
      circle(0,0,radius,mist);
    }
    for (const [i,s] of sparks.entries()) {
      const age=limit((t-s.delay)/s.speed);
      if (!age || age===1) continue;
      const reach = 1-(1-age)**2;
      const angle = s.angle+s.spin*.45*age+.055*Math.sin(age*7+s.angle);
      const u = Math.cos(angle), v = Math.sin(angle);
      const curve = (u**4+v**4)**.25;
      const x = u*(w/2+9+s.drift)*reach/curve;
      const y = v*(h/2+9+s.drift)*reach/curve-3*age;
      const fade = limit(age*6)*limit((1-age)*3.4);
      ctx.globalAlpha=fade;
      // Tiny, staggered flecks follow the motifs, never a solid stroke.
      for (let j=1;j<=3;j++) {
        const lag=1-(1-age+j*.046)**2;
        if (lag<=0) continue;
        circle(x*lag/reach,y*lag/reach,1.75-j*.32,j===2?'#fff':glow);
      }
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(s.spin*(age+.16));
      const size = s.size*Math.min(1,round/35)*Math.sin(Math.PI*age)**.48;
      ctx.scale(size,size);
      symbol(motifs[i%motifs.length]);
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
