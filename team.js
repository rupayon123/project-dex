(() => {
const team = document.querySelector('.profile-team');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const status = document.getElementById('team-status');
const colors = {Gible:'#4ae2ff',Luxray:'#ffc732',Piplup:'#52beff',Ditto:'#ba78ff',
  Pikachu:'#ff75bf',Glaceon:'#7affed','Shiny Metagross':'#ffbe28'};
let ripple;
function clearRipple() {
  if (!ripple) return;
  cancelAnimationFrame(ripple.frame);
  ripple.layer.remove();
  ripple = null;
}
reduced.addEventListener('change', clearRipple);

// Only the button feedback is drawn here. The GIF behind it stays unobscured.
function burst(button, color, accent) {
  if (reduced.matches) return;
  const start = performance.now();
  // Every press changes stage. A rapid sequence shares a single outward wave.
  if (ripple?.button===button && start-ripple.start<310) return;
  clearRipple();
  const layer = document.createElement('canvas');
  const w = button.clientWidth, h = button.clientHeight;
  if (!w || !h) return;
  layer.className = 'slot-burst';
  layer.setAttribute('aria-hidden','true');
  layer.width = 2*w;
  layer.height = 2*h;
  const ctx = layer.getContext('2d');
  if (!ctx) return;
  button.append(layer);
  ctx.scale(2,2);
  ctx.translate(w/2,h/2);
  ripple = {button,layer,start};
  const limit = value => Math.min(1,Math.max(0,value));
  const easeOut = t => 1-(1-t)**3;
  const halfX = w/2-2, halfY = h/2-2;
  const round = Math.min(halfX,halfY);
  const tint = getComputedStyle(button).getPropertyValue('--badge').trim() || '#216686';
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
  function blossom(r) {
    for (let k=0; k<5; k++) {
      ctx.rotate(Math.PI*2/5);
      circle(0,-r*.58,r*.53,tint);
      circle(0,-r*.58,r*.35,accent==='ditto' ? '#dfc1ff' : '#ffcce4');
    }
    circle(0,0,r*.29,'#ffdb46');
  }
  function particle(i,t) {
    const age = limit((t-.06-.035*(i%3))/.8);
    if (!age || age===1) return;
    const distance = easeOut(age);
    const angle = Math.PI*(i+.43)/4+.28*age;
    // Follow the wave to the nearest edge and drift along it.
    const u = Math.cos(angle), v = Math.sin(angle);
    const radius = Math.max(Math.abs(u),Math.abs(v));
    ctx.save();
    ctx.translate(u*(halfX-4)*distance/radius,v*(halfY-4)*distance/radius);
    ctx.rotate(angle+age);
    ctx.globalAlpha = Math.min(1,age*5,(1-age)*3);
    const size = Math.sin(Math.PI*age)**.6 * Math.min(5,round*.15);
    if (accent==='piplup' || (accent==='ditto' && i%2===0)) bubble(size*.8);
    else if (accent==='pikachu' || accent==='ditto') blossom(size);
    else {
      ctx.fillStyle = i%2===0 ? color : '#fff';
      ctx.fillRect(-size*.65,-1,size*1.3,2);
    }
    ctx.restore();
  }
  function draw(now) {
    const t = limit((now-start)/790);
    if (t>=1 || !button.getClientRects().length) return clearRipple();
    ctx.clearRect(-w/2,-h/2,w,h);
    const grow = easeOut(limit(t/.54));
    const fit = limit((t-.14)/.36);
    const bend = fit*fit*(3-2*fit);
    const radius = 5 + (round-5)*grow;
    const x = radius+(halfX-round)*bend;
    const y = radius+(halfY-round)*bend;
    // The same path opens as a circle, hugs the rounded corners, then dissolves.
    ctx.beginPath();
    ctx.roundRect(-x,-y,x*2,y*2,radius*(1-bend)+6*bend);
    ctx.globalAlpha = limit((1-t)/.45);
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#ffffffdf';
    ctx.stroke();
    for (let i=0; i<8; i++) particle(i,t);
    ripple.frame = requestAnimationFrame(draw);
  }
  ripple.frame = requestAnimationFrame(draw);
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
    burst(button,colors[names[0]],accent);
  });
});
})();
