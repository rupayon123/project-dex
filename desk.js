// Original 256-pixel workbench illustration. The display trace and desk companion
// share one short, stepped loop. Draw one still frame when motion is paused.
function workbench(canvas, time) {
 const c=canvas.getContext("2d"), ink="#263e52", navy="#35556a", aqua="#58cbc4";
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 const poly=(pts,color)=>{c.fillStyle=color;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};
 const line=(x,y,X,Y,col,size=1)=>{const n=Math.max(Math.abs(X-x),Math.abs(Y-y));for(let i=0;i<=n;i++)box(Math.round(x+(X-x)*i/n),Math.round(y+(Y-y)*i/n),size,size,col)};
 const iso=(x,y,w,d,h,top,front,side)=>{poly([[x,y],[x+w,y],[x+w+d,y-d*.5],[x+d,y-d*.5]],top);poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],front);poly([[x+w,y],[x+w+d,y-d*.5],[x+w+d,y+h-d*.5],[x+w,y+h]],side)};
 c.clearRect(0,0,260,148);
 // Cast shadow, feet, and a maple work surface with a dark routed edge.
 poly([[20,129],[211,129],[251,109],[61,109]],document.documentElement.dataset.theme === "dark" ? "#1c3039" : "#abc7c6");
 for(const [x,y] of [[37,113],[201,113],[221,103],[58,103]])iso(x,y,5,3,13,"#a08164","#765f52","#514d4e");
 iso(23,106,186,29,8,"#efc697","#cca47e","#956f62");line(23,112,208,112,"#a77b63");
 for(let i=0;i<9;i++)line(36+i*19,105,43+i*19,105,"#dcaf84");
 // CRT, with a deep case, glass inset, keyboard and a cyan oscilloscope trace.
 iso(67,96,73,12,3,"#b3cbbf","#758e8b","#587375");
 iso(82,89,42,7,7,"#8fa9a0","#6c8987","#607b79");
 iso(58,44,82,16,46,"#d6e0c7","#acbfb0","#879f94");
 box(58,43,82,2,ink);line(140,43,156,35,ink);line(74,35,155,35,ink);
 box(58,45,2,46,ink);box(58,89,83,2,ink);line(141,90,156,83,ink);box(155,35,2,48,ink);
 box(62,47,73,35,"#e5eada");box(65,49,67,31,ink);box(68,52,61,24,"#1e474f");
 for(let x=71;x<128;x+=7)box(x,52,1,24,"#285459");
 for(let y=54;y<76;y+=6)box(68,y,61,1,"#285459");
 const trace=[0,0,0,-2,-6,-9,-3,4,2,0,0,0,0,0,0,0];
 for(let x=0;x<59;x++){const y=65+trace[(x+(time%16))%16];box(69+x,y,2,2,"#8ae4cc")}
 box(65,84,13,1,navy);for(let i=0;i<3;i++)box(121+i*4,83,2,2,i===2?"#e1a361":navy);
 for(let i=0;i<5;i++)line(143,56+i*3,151,52+i*3,"#617d77");
 iso(73,101,52,7,2,"#e2e8cd","#8fa79c","#769084");for(let row=0;row<2;row++)for(let i=0;i<11;i++)box(78+i*4+row*2,97+row*2,3,1,"#73918c");
 // Tiny original test-board rover. Its antenna ticks as the monitor trace travels.
 const offset=[0,0,1,1,1,0,0,-1][Math.floor(time/3)%8];const rx=170+offset,ry=87;
 box(rx+2,ry+14,6,4,ink);box(rx+22,ry+14,6,4,ink);
 iso(rx,ry,29,6,15,"#87cbd0",aqua,"#468990");
 box(rx+3,ry+3,23,8,ink);const blink=time%40===0;for(let i of [6,17])box(rx+i,ry+(blink?7:5),3,blink?1:4,"#e7fff2");
 box(rx+7,ry+12,10,1,"#397b83");box(rx+25,ry+11,2,2,"#fff1b6");line(rx+14,ry-3,rx+16+offset,ry-10,ink,1);box(rx+15+offset,ry-12,4,3,"#df785d");
 // A small cherry cutting and notebooks connect this workbench to the garden.
 iso(30,92,16,5,9,"#a46a53","#b66e54","#90533e");box(29,90,20,3,"#d88c68");
 line(39,90,41,74,"#635648",2);line(40,81,32,74,"#635648",2);line(40,79,48,69,"#635648",2);
 for (let [x,y] of [[28,70],[35,70],[42,65],[48,66],[42,74],[31,75]]){box(x,y,6,4,"#cf8e91");box(x+1,y-2,4,4,"#f1b6af");box(x+2,y-2,2,2,"#ffdbcd")}
 for(let [y,col] of [[98,"#ab694b"],[95,"#718ca5"],[92,"#ba855f"]]){iso(210,y,16,8,3,"#e3d8b6",col,"#8f927d")}
 // Grounded components and a pair of slow drifting petals.
 iso(138,102,18,6,2,"#68968e","#48726e","#375b59");box(145,99,5,3,ink);
 for(let i=0;i<3;i++)box(139+i*5,102,2,1,"#e2c77b");
 for (let i=0;i<2;i++){const k=(time+i*23)%52;box(44+Math.floor(k/5)+i*12,61+Math.floor(k*.63),2,1,"#d89599")}
}
const display = document.querySelector("#workbench");
if (display) {
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  let timer;
  const stop = () => { clearInterval(timer); workbench(display, 0); };
  stop();
  document.addEventListener("dexthemechange", () => workbench(display, 0));
  if (!preference.matches && !document.hidden) {
    const start = performance.now();
    timer = setInterval(() => {
      const elapsed = performance.now() - start;
      if (elapsed >= 2400) stop();
      else workbench(display, Math.floor(elapsed / 120));
    }, 120);
  }
  preference.addEventListener("change", stop);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
}
