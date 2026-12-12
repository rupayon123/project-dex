(() => {
const team = document.querySelector('.profile-team');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const status = document.getElementById('team-status');
const colors = ['#4ae2ff', '#ffc732', '#52dcff', '#ffd024', '#7affed', '#ffbe28'];
let stopBurst;

// This layer only draws the control feedback. The browser plays the original
// GIF independently, and picture selects a still when motion is reduced.
function burst(button, color) {
  stopBurst?.();
  if (reduced.matches) return;
  const layer = document.createElement('canvas');
  layer.className = 'slot-burst';
  layer.setAttribute('aria-hidden', 'true');
  layer.width = layer.height = 96;
  const ctx = layer.getContext('2d');
  if (!ctx) return;
  ctx.translate(48, 48);
  button.append(layer);

  // A coarse grid keeps the points and streaks sharp on small screens.
  const dot = (x,y,r,ink) => {
    ctx.fillStyle = ink;
    ctx.fillRect(Math.round(x-r), Math.round(y-r), r*2, r*2);
  };
  function star(x,y,r,ink) {
    if (r < 1) return;
    ctx.fillStyle = ink;
    const cx = Math.round(x), cy = Math.round(y);
    for (let i=-r; i<=r; i++) {
      const w = Math.max(1, Math.round(r*(1-Math.sqrt(Math.abs(i)/r))**2));
      ctx.fillRect(cx-w,cy+i,2*w+1,1);
    }
  }
  const aura = ctx.createRadialGradient(0,0,0,0,0,31);
  aura.addColorStop(0, '#fff');
  aura.addColorStop(.43, color+'e6');
  aura.addColorStop(1, color+'00');
  const start = performance.now();
  let frame;
  stopBurst = () => {
    cancelAnimationFrame(frame);
    layer.remove();
    stopBurst = null;
  };
  function draw(time) {
    const t = Math.max(0,(time-start)/800);
    if (t>=1 || !button.getClientRects().length) return stopBurst();
    ctx.clearRect(-48,-48,96,96);
    const pulse = Math.max(0, Math.min(t/.15, 1-(t-.15)/.45));
    ctx.globalAlpha = pulse;
    ctx.fillStyle = aura;
    ctx.fillRect(-32,-32,64,64);

    // The wave and all of the trails start at the same center point.
    const wave = Math.min(1,t/.62);
    ctx.globalAlpha = 1-wave;
    ctx.lineWidth = 3*(1-wave)+.5;
    ctx.strokeStyle = '#fff';
    ctx.beginPath();
    ctx.arc(0,0,36*(1-(1-wave)**2),0,Math.PI*2);
    ctx.stroke();
    for (let i=0; i<20; i++) {
      const age = Math.max(0, (t-(i%4)*.037)/(1-(i%4)*.037));
      if (!age) continue;
      const angle = i*Math.PI/10 + .44*age;
      const reach = (32+i*7%13)*(1-(1-age)**3);
      const x = Math.cos(angle), y = Math.sin(angle);
      const ink = [color,'#fff','#ffec69','#74f8ff'][i%4];
      ctx.globalAlpha = Math.min(1,(1-age)*1.6);
      for (let j=0; j<Math.min(reach,12*(1-age)**2); j+=2) {
        dot(x*(reach-j),y*(reach-j),1,ink);
      }
      if (i%2 === 0) {
        const size = Math.round(5*Math.sin(Math.PI*age**.6));
        star(x*reach,y*reach,size,ink);
        if (size>2) dot(x*reach,y*reach,1,'#fff');
      }
    }
    ctx.globalAlpha = Math.min(1, pulse*2);
    const glint = Math.round(11*pulse);
    for (let i=-glint; i<=glint; i++) {
      dot(i,i,1,'#fff5b2');
      dot(i,-i,1,'#fff5b2');
    }
    star(0,0,Math.round(22*pulse), color);
    star(0,0,Math.round(18*pulse), '#fff');
    frame = requestAnimationFrame(draw);
  }
  frame = requestAnimationFrame(draw);
}
reduced.addEventListener('change', () => stopBurst?.());

team.querySelectorAll('li').forEach((slot,i) => {
  const pictures = [...slot.querySelectorAll('picture')];
  const names = pictures.map(picture => {
    const img = picture.querySelector('img');
    // The PNGs have transparent margins on 96px squares. Match the GIF scale.
    picture.style.setProperty('--frame-w', img.getAttribute('width'));
    picture.style.setProperty('--frame-h', img.getAttribute('height'));
    return img.title;
  });
  const cycles = names.length>1;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'slot';
  const label = document.createElement('span');
  label.className = 'slot-label';
  const mark = document.createElement('span');
  mark.className = 'cycle';
  mark.setAttribute('aria-hidden','true');
  mark.textContent = cycles ? '↻' : '★';
  button.append(...pictures,label,mark);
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
    burst(button,colors[i]);
    if (cycles && !reduced.matches && mark.animate) {
      mark.animate({transform:['rotate(0)','rotate(1turn)']},{duration:470,easing:'ease-out'});
    }
  });
});
})();
