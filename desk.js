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
 c.clearRect(0,0,260,148);
 c.save();
 c.translate(0,-9);
 // Cast shadow, feet, and a maple work surface with a dark routed edge.
 const dark = document.documentElement.dataset.theme === "dark";
 poly([[28,131],[208,131],[243,114],[63,114]], dark ? "#213b3e" : "#bdd3c9");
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

 // A shallow, wide pot sits fully inside the tabletop, on a small saucer.
 poly([[38,100],[53,100],[62,95],[47,95]],"#c69570");
 poly([[39,97],[54,97],[56,98],[54,100],[39,100],[37,99]],"#795744");
 poly([[39,90],[56,90],[53,98],[42,98]],"#a66b52");
 poly([[40,91],[53,91],[51,97],[43,97]],"#c5876b");
 poly([[40,86],[54,86],[58,89],[55,92],[39,92],[36,89]],"#ddaa88");
 poly([[40,87],[53,87],[55,89],[52,90],[41,90],[39,89]],"#725a46");
 line(46,89,47,74,"#654d41",2);
 line(47,82,41,74,"#765847",2);
 line(47,80,54,71,"#765847",2);
 for (const [x,y] of [[37,72],[41,70],[45,66],[51,68],[54,72],[47,73]]) {
   box(x,y,5,4,"#c3848d");
   box(x+1,y-1,4,3,"#eab0a9");
   box(x+1,y,2,1,"#ffd3c9");
 }
 for(let [y,col] of [[98,"#ab694b"],[95,"#718ca5"],[92,"#ba855f"]])
   iso(213,y,15,7,3,"#e3d8b6",col,"#8f927d");

 // The rover rolls to the board. Its indicator changes as the trace completes.
 const travel=progress(380,1480) * (1-progress(5200,6450));
 const rx=163+Math.round(13*travel), ry=88;
 const moving=travel>0 && travel<1;
 const asleep=elapsed<300 || elapsed>=6900;
 const blink=asleep || (elapsed>=2700 && elapsed<2850) || (elapsed>=4530 && elapsed<4680);
 const indicator=ready?"#a8efd1":"#ffd086";
 poly([[rx,104],[rx+26,104],[rx+34,100],[rx+8,100]],"#ac8666");
 for(const wheel of [rx+3,rx+21]){
   box(wheel,100,7,5,ink);
   box(wheel+1+Math.floor((rx-163)/2)%4,103,1,1,"#879899");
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

 iso(133,102,19,6,2,"#68968e","#48726e","#375b59");
 box(140,99,5,3,ink);
 const activePin=Math.floor(elapsed/180)%3;
 for(let i=0;i<3;i++)box(136+i*5,102,2,1,ready||sampling>0&&i===activePin?indicator:"#a7a982");
 c.restore();
}
const display = document.querySelector("#workbench");
const motion = document.querySelector("#workbench-motion");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const preferenceKey = "project-dex-workbench-motion";
let motionEnabled = true;
try {
  motionEnabled = localStorage.getItem(preferenceKey) !== "off";
} catch {
  // The checkbox still controls motion for the current visit.
}

let visible = false;
let frame = 0;

function syncMotion() {
  const permitted = !reducedMotion.matches;
  motion.checked = permitted && motionEnabled;
  motion.closest("label").hidden = !permitted;
  const shouldAnimate = motion.checked && visible && !document.hidden;
  if (!shouldAnimate) {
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
      workbench(display,(now-started) % cycle);
      lastDraw = now;
    }
    frame = requestAnimationFrame(draw);
  }
  frame = requestAnimationFrame(draw);
}

motion.addEventListener("change", () => {
  motionEnabled = motion.checked;
  try {
    localStorage.setItem(preferenceKey,motionEnabled ? "on" : "off");
  } catch {
    // The current page's selection stays in effect.
  }
  syncMotion();
});
reducedMotion.addEventListener("change",syncMotion);
document.addEventListener("visibilitychange",syncMotion);
document.addEventListener("dexthemechange", () => { if (!frame) workbench(display); });

const artworkView = new IntersectionObserver(([entry]) => {
  visible = entry.intersectionRatio >= 0.45;
  syncMotion();
}, { threshold:0.45 });
artworkView.observe(display);
syncMotion();
