// One cached pixel backdrop for each palette. Only the original workbench moves.
const rooms = new Map();
function room(night) {
  if (rooms.has(night)) return rooms.get(night);
  const scene = document.createElement('canvas');
  scene.width = 260;
  scene.height = 148;
  const ctx = scene.getContext('2d');
  const box = (x,y,w,h,colour) => {
    ctx.fillStyle = colour;
    ctx.fillRect(x,y,w,h);
  };
  const sky = night
    ? ['#232550','#39316d','#53447f','#825492','#d47e96','#ffa48a']
    : ['#68b9e0','#84cfec','#9addee','#b6e5e2','#ffdeb0','#ffbb92'];
  const frame = night ? '#262640' : '#41506a';
  const edge = night ? '#52416a' : '#857290';
  const glass = night ? '#674579' : '#f5bb83';
  let seed = 139;
  const choose = n => (seed = seed * 16807 % 2147483647) % n;
  sky.forEach((color,i) => box(0,i*13,260,14,color));
  const sun = night ? '#fff4cc' : '#fff5b3';
  for(let y=-14;y<=14;y++){
    const w=Math.round(Math.sqrt(196-y*y));
    box(164-w,26+y,2*w,1,sun);
    if(night && y<9){
      const cut=Math.floor(Math.sqrt(Math.max(0,13*13-(y+4)**2)));
      box(170-cut,26+y,2*cut,1,sky[Math.floor((26+y)/13)]);
    }
  }
  if(night) for(let i=0;i<56;i++){
    const x=choose(260),y=choose(45);
    box(x,y,1,1,'#fffacd');
    if(i%12===0){box(x-1,y,3,1,sun);box(x,y-1,1,3,sun);}
  }
  for(const [x,y,size] of [[-8,13,4],[43,27,3],[79,8,2],[126,37,4],[208,20,3],[239,9,3]]){
    const cloud = night ? '#735489' : '#fff9df';
    box(x,y,15*size,2,cloud);box(x+4,y-3,9*size,3,cloud);
    box(x+9,y-5,4*size,2,cloud);box(x+13,y-7,2*size,2,cloud);
    box(x+8*size,y-2,4*size,2,cloud);
    box(x-5,y+4,9*size,1,night?'#88609b':'#f9edd9');
  }
  // The skyline is intentionally offset so the tower clears the monitor.
  for(let layer=0;layer<2;layer++){
    const shades = night ? ['#574977','#3d375d','#2a2b4b'] : ['#81b6c0','#6999ad','#527c96'];
    for(let x=0;x<260;){
      const w=6+choose(11),y=40+choose(18)+layer*11;
      box(x,y,w,77-y,shades[layer]);box(x+2,y-2,w-5,2,shades[layer]);
      box(x+w-3,y,3,77-y,shades[layer+1]);
      if(choose(3)===0)box(x+2,y-7,1,6,shades[layer]);
      for(let xx=x+2;xx<x+w-3;xx+=3)for(let yy=y+2;yy<75;yy+=4){
        if(choose(4))box(xx,yy,1,2,night?['#9e779e','#ffd790','#ffeeae'][choose(3)]:'#bcdee0');
      }
      x+=w+choose(4);
    }
  }
  const tower=night?'#403859':'#596f87';
  box(196,5,1,30,tower);box(196,5,1,2,'#e3475a');box(195,16,3,21,tower);
  box(194,25,5,2,glass);box(192,27,9,2,tower);box(189,29,15,5,tower);
  box(190,29,13,1,glass);box(190,31,13,1,night?'#fff8c8':'#d4e9ea');
  box(191,34,11,2,tower);box(193,36,7,2,tower);
  for(let y=38;y<76;y++){
    const w=1+Math.floor((y-34)/7);
    box(196-w,y,2*w+1,1,tower);box(196-w,y,2,1,night?'#f5a8be':'#f9e0b6');
  }
  box(0,75,260,11,frame);box(0,76,260,2,glass);box(0,79,260,3,edge);
  for(const x of [8,88,226,252]){
    box(x,0,5,76,frame);box(x+1,0,1,75,edge);box(x+4,0,1,75,glass);
  }
  box(0,0,260,3,frame);box(0,3,260,1,edge);
  box(0,85,260,22,night?'#4f405c':'#9d847e');
  for(let x=0;x<260;x+=9)box(x,85,1,22,edge);
  box(0,105,260,3,frame);
  for(let y=108;y<148;y+=8){
    box(0,y,260,8,night?'#665069':'#d6a179');
    box(0,y,260,1,night?'#473651':'#b3806a');
    for(let x=0;x<260;x+=28)box(x+choose(8),y+3,choose(20)+4,1,night?'#775c73':'#ebba88');
  }
  rooms.set(night,scene);
  return scene;
}

// The rover rolls to the test board, the CRT samples its signal, then the rover
// backs away before the next test. The midpoint also serves as the still frame.
const cycle = 7200;
function workbench(canvas, elapsed = 3200) {
 const c=canvas.getContext("2d"), ink="#263e52", navy="#35556a", aqua="#58cbc4";
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)};
 // Fill convex faces on the pixel grid, including their sloping edges.
 const poly = (points, color) => {
   const rows = points.map(point => point[1]);
   for (let y = Math.floor(Math.min(...rows)); y < Math.ceil(Math.max(...rows)); y++) {
     const scan = y + 0.5;
     const edges = [];
     points.forEach(([ax, ay], index) => {
       const [bx, by] = points[(index + 1) % points.length];
       if ((ay <= scan && by > scan) || (by <= scan && ay > scan))
         edges.push(ax + (scan - ay) * (bx - ax) / (by - ay));
     });
     if (edges.length === 2) {
       const left = Math.ceil(Math.min(...edges) - 0.5);
       const right = Math.ceil(Math.max(...edges) - 0.5);
       box(left, y, right - left, 1, color);
     }
   }
 };
 const line=(x,y,X,Y,col,size=1)=>{const n=Math.max(Math.abs(X-x),Math.abs(Y-y));for(let i=0;i<=n;i++)box(Math.round(x+(X-x)*i/n),Math.round(y+(Y-y)*i/n),size,size,col)};
 const iso=(x,y,w,d,h,top,front,side)=>{poly([[x,y],[x+w,y],[x+w+d,y-d*.5],[x+d,y-d*.5]],top);poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],front);poly([[x+w,y],[x+w+d,y-d*.5],[x+w+d,y+h-d*.5],[x+w,y+h]],side)};
 const night = document.documentElement.dataset.theme === "dark";
 c.drawImage(room(night),0,0);
 c.save();
 c.translate(0,4);
 // Cast shadow, feet, and a maple work surface with a dark routed edge.

 poly([[28,131],[208,131],[243,114],[63,114]], night ? "#3d354c" : "#996755");
 for (const [x,y] of [[55,104],[220,104],[33,114],[197,114]])
   iso(x,y,6,4,15,"#af8a69","#8c6652","#644d43");
 box(39,114,158,4,"#ab795b");
 iso(23,106,186,29,8,"#efc697","#cca47e","#956f62");line(23,112,208,112,"#a77b63");
 for(let i=0;i<9;i++)line(36+i*19,105,43+i*19,105,"#dcaf84");
 // CRT: lighten the case seams and keep the strongest contrast at the glass.
 iso(67,96,73,12,3,"#b3cbbf","#758e8b","#587375");
 iso(82,89,42,7,7,"#8fa9a0","#6c8987","#607b79");
 iso(58,44,82,16,46,"#d6e0c7","#acbfb0","#879f94");
 line(58,44,74,36,"#93aa9d");
 box(74,36,82,1,"#93aa9d");
 box(58,44,82,1,"#eff1d8");
 box(58,45,1,44,"#81988d");
 box(59,89,81,1,"#647b76");
 line(140,89,155,82,"#657a71");
 box(155,37,1,45,"#728c82");
 box(62,47,73,35,"#e5eada");
 box(65,49,67,31,"#5b786e");
 box(67,51,63,27,"#1e474f");
 for(let x=71;x<128;x+=7)box(x,52,1,25,"#285459");
 for(let y=54;y<77;y+=6)box(68,y,61,1,"#285459");

 const progress = (start,end) => Math.min(1,Math.max(0,(elapsed-start)/(end-start)));
 const sampling=progress(1050,2600) * (1-progress(5450,6550));
 const ready=sampling===1;
 const trace=[0,0,-1,-2,-6,-10,-2,4,2,0,0,-2,-4,-1,1,0,0,0];
 box(69,65,58,1,"#4a7771");
 for(let x=0;x<Math.floor(58*sampling);x++){
   const y=65+trace[x%trace.length];
   if(x===0)box(69,y,1,2,"#a1edcc");
   else line(68+x,65+trace[(x-1)%trace.length],69+x,y,"#a1edcc");
 }
 if(sampling>0 && !ready)box(69+Math.floor(57*sampling),53,1,24,"#d3dbc0");
 box(65,84,13,1,"#617971");
 box(124,84,3,2,ready?"#397858":"#9f562d");
 for(let i=0;i<5;i++)line(143,56+i*3,151,52+i*3,"#617d77");
 iso(73,101,52,7,2,"#e2e8cd","#8fa79c","#769084");
 for(let row=0;row<2;row++)for(let i=0;i<11;i++)box(78+i*4+row*2,97+row*2,3,1,"#73918c");

 // The sakura branches spread out from a woody trunk planted in a glazed bowl.
 poly([[38,101],[55,101],[64,96],[47,96]],"#ba8b68");
 poly([[38,98],[55,98],[58,99],[55,101],[39,101],[36,99]],"#765346");
 poly([[38,89],[57,89],[54,98],[41,98]],"#a55e56");
 poly([[40,90],[54,90],[52,96],[43,96]],"#d38c7d");
 poly([[39,85],[55,85],[59,88],[56,91],[39,91],[35,88]],"#e5b4a2");
 poly([[40,86],[54,86],[56,88],[53,89],[41,89],[38,88]],"#655041");
 for (const [ax,ay,bx,by,weight] of [
   [46,87,45,77,3],[45,78,40,68,3],[41,70,34,63,2],[35,64,29,63,2],
   [34,63,30,56,1],[41,70,44,60,2],[44,61,46,53,2],[45,59,51,54,1],
   [45,76,51,69,2],[50,70,55,63,2],[51,69,56,69,1],[36,65,26,70,2],
 ]) line(ax,ay,bx,by,"#684e43",weight);
 line(47,84,43,73,"#a07861");
 function blossom(x,y,light,dark) {
   // Five separate tips and a small stamen keep the flower readable at 1×.
   box(x-1,y-3,3,2,light);
   box(x-3,y-1,2,3,light);
   box(x+2,y-1,2,3,light);
   box(x-2,y+1,2,3,dark);
   box(x+1,y+1,2,3,dark);
   box(x-1,y-1,3,3,light);
   box(x,y,1,1,"#b35672");
 }
 for (const [x,y] of [[25,68],[29,62],[31,55],[36,58],[38,65],[44,53],[48,49],
                    [52,54],[47,59],[55,61],[56,67],[50,66],[34,69],[43,64]]) {
   blossom(x,y,"#f7c2cd","#e78ca6");
 }
 for (const [x,y] of [[27,54],[37,52],[48,56],[57,57],[22,64],[55,72]])
   box(x,y,2,2,"#e5a0b8");

 // The books sit behind the rover with room between the stack and the desk edge.
 poly([[198,101],[219,101],[227,97],[206,97]],"#b88b69");
 for (const [y,color] of [[97,"#a45d4c"],[94,"#6886a3"],[91,"#aa7b49"]]) {
   iso(199,y,17,6,3,"#e6d3a7",color,"#75664e");
   box(201,y+1,12,1,"#f2e4bc");
 }

 // The fixed board ends at x=149. The book stack starts at x=199.
 const pinLight=ready?"#a8efd1":"#ffd086";
 iso(127,102,16,6,2,"#68968e","#48726e","#375b59");
 box(133,99,5,3,ink);
 const activePin=Math.floor(elapsed/180)%3;
 for(let i=0;i<3;i++)box(130+i*4,102,2,1,ready||sampling>0&&i===activePin?pinLight:"#a7a982");

 // The rover rolls in a clear lane beside the fixed circuit board.
 const travel=progress(380,1480) * (1-progress(5200,6450));
 const laneStart=154, laneEnd=164;
 const rx=laneStart+Math.round((laneEnd-laneStart)*travel), ry=88;
 const moving=travel>0 && travel<1;
 const asleep=elapsed<300 || elapsed>=6900;
 const blink=asleep || (elapsed>=2700 && elapsed<2850) || (elapsed>=4530 && elapsed<4680);
 const indicator=ready?"#a8efd1":"#ffd086";
 poly([[rx,104],[rx+26,104],[rx+34,100],[rx+8,100]],"#ac8666");
 for(const wheel of [rx+3,rx+21]){
   box(wheel,100,7,5,ink);
   box(wheel+1+Math.floor((rx-laneStart)/2)%4,103,1,1,"#879899");
 }
 iso(rx,ry,27,5,13,"#87cbd0",aqua,"#468990");
 box(rx+3,ry+3,21,7,ink);
 const gaze=moving?(elapsed<5000?2:-2):0;
 for(const eye of [rx+6,rx+15])
   box(eye+gaze,ry+(blink?7:4),3,blink?1:4,"#e7fff2");
 box(rx+22,ry+10,3,2,indicator);
 const antenna=rx+13+(moving?2:0);
 line(rx+12,ry-2,antenna,ry-9,ink);
 box(antenna-1,ry-11,3,3,indicator);
 c.restore();
}
const display = document.querySelector("#workbench");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let visible = false;
let frame = 0;

function syncMotion() {
  if (reducedMotion.matches || !visible || document.hidden) {
    cancelAnimationFrame(frame);
    frame = 0;
    workbench(display);
    return;
  }
  if (frame) return;

  const started = performance.now();
  let lastDraw = started - 50;
  function draw(now) {
    if (now - lastDraw >= 50) {
      workbench(display,(now-started+3200) % cycle);
      lastDraw = now;
    }
    frame = requestAnimationFrame(draw);
  }
  frame = requestAnimationFrame(draw);
}

reducedMotion.addEventListener("change",syncMotion);
document.addEventListener("visibilitychange",syncMotion);
document.addEventListener("dexthemechange", () => workbench(display));

const artworkView = new IntersectionObserver(([entry]) => {
  visible = entry.intersectionRatio >= 0.45;
  syncMotion();
}, { threshold:0.45 });
artworkView.observe(display);
syncMotion();

// Each control advances one view. Keep only the active link in the tab order.
const controls = document.querySelector('.selectors');
const scenes = document.querySelectorAll('.screen > canvas, .screen > img');
const captions = document.querySelector('.readout').children;
let currentView = 0;
controls.hidden = false;
for (const button of controls.querySelectorAll('button')) {
  button.addEventListener('click', () => {
    currentView = (currentView + Number(button.dataset.step) + scenes.length) % scenes.length;
    scenes.forEach((scene, i) => {
      scene.hidden = captions[i].hidden = i !== currentView;
    });
  });
}
