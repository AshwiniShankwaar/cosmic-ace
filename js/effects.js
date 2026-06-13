'use strict';
// ============================================================
// COSMIC ACE: ALIEN ASSAULT — V3
// Evolved ships, colorful aliens, kill-10 rewards, top HUD
// ============================================================
const PI=Math.PI,TAU=PI*2,DEG=PI/180;
const FIXED_DT=1/60;
const MAX_PARTICLES=800,MAX_BULLETS=200,MAX_ENEMY_BULLETS=400,MAX_ENEMIES=40,MAX_POWERUPS=20,MAX_DAMAGE_NUMS=30,MAX_ASTEROIDS=10;

const canvas=document.getElementById('gc');
const ctx=canvas.getContext('2d',{alpha:false});
let W=0,H=0,CX=0,CY=0,SCALE=1;
function resize(){
  const dpr=Math.min(window.devicePixelRatio||1,2);
  const viewport=window.visualViewport;
  const cssW=Math.max(1,Math.floor(viewport?viewport.width:window.innerWidth));
  const cssH=Math.max(1,Math.floor(viewport?viewport.height:window.innerHeight));
  canvas.style.width=cssW+'px';
  canvas.style.height=cssH+'px';
  canvas.style.left=Math.floor(viewport?viewport.offsetLeft:0)+'px';
  canvas.style.top=Math.floor(viewport?viewport.offsetTop:0)+'px';
  W=canvas.width=Math.floor(cssW*dpr);
  H=canvas.height=Math.floor(cssH*dpr);
  CX=W/2;CY=H/2;SCALE=Math.min(W/400,H/700);
}
window.addEventListener('resize',resize);
if(window.visualViewport){
  window.visualViewport.addEventListener('resize',resize);
  window.visualViewport.addEventListener('scroll',resize);
}
resize();

function canvasPoint(clientX,clientY){
  const rect=canvas.getBoundingClientRect();
  return{x:(clientX-rect.left)*(W/rect.width),y:(clientY-rect.top)*(H/rect.height)};
}
function playerSafeY(size){
  const ship=size*SCALE;
  return H-Math.max(ship*1.45,58*SCALE);
}

// --- UTIL ---
function rnd(a,b){return a+Math.random()*(b-a)}
function rndInt(a,b){return Math.floor(rnd(a,b+1))}
function lerp(a,b,t){return a+(b-a)*t}
function clamp(v,mn,mx){return v<mn?mn:v>mx?mx:v}
function dist(a,b){const dx=a.x-b.x,dy=a.y-b.y;return Math.sqrt(dx*dx+dy*dy)}
function distSq(a,b){const dx=a.x-b.x,dy=a.y-b.y;return dx*dx+dy*dy}
function angleTo(a,b){return Math.atan2(b.y-a.y,b.x-a.x)}
function hsl(h,s,l,a){return a!==undefined?`hsla(${h},${s}%,${l}%,${a})`:`hsl(${h},${s}%,${l}%)`}

// --- POOL ---
class Pool{
  constructor(f,max){this.pool=[];this.active=[];this.f=f;this.max=max;for(let i=0;i<max;i++)this.pool.push(f());}
  get(){let o=this.pool.pop();if(!o){if(this.active.length>0)o=this.active.shift();else o=this.f();}this.active.push(o);o.alive=true;return o;}
  update(){for(let i=this.active.length-1;i>=0;i--){if(!this.active[i].alive){this.pool.push(this.active.splice(i,1)[0]);}}}
  forEach(fn){for(let i=this.active.length-1;i>=0;i--)fn(this.active[i],i);}
  clear(){while(this.active.length){const o=this.active.pop();o.alive=false;if(this.pool.length<this.max)this.pool.push(o);}}
  get count(){return this.active.length;}
}

// --- PARTICLES ---
function mkP(){return{alive:false,x:0,y:0,vx:0,vy:0,life:0,maxLife:1,size:2,r:255,g:255,b:255,alpha:1,type:0};}
const particles=new Pool(mkP,MAX_PARTICLES);
function spawnP(x,y,n,col,spd,life,sz,tp){
  for(let i=0;i<n;i++){const p=particles.get();const a=rnd(0,TAU);const s=rnd(spd*0.3,spd);
    p.x=x+rnd(-3,3);p.y=y+rnd(-3,3);p.vx=Math.cos(a)*s;p.vy=Math.sin(a)*s;
    p.life=rnd(life*0.5,life);p.maxLife=p.life;p.size=rnd(sz*0.5,sz*1.5);
    p.r=col[0]+rndInt(-20,20);p.g=col[1]+rndInt(-20,20);p.b=col[2]+rndInt(-20,20);p.alpha=1;p.type=tp||0;}
}
function spawnExplosion(x,y,sz,col){
  spawnP(x,y,sz*2|0,col||[255,200,50],sz*3,0.7,sz*0.5,0);
  spawnP(x,y,sz|0,[255,100,30],sz*2,0.9,sz*0.3,0);
  spawnP(x,y,sz*0.5|0,[255,255,200],sz*1.5,0.35,sz*0.2,0);
  const sw=particles.get();sw.x=x;sw.y=y;sw.vx=0;sw.vy=0;sw.life=0.4;sw.maxLife=0.4;sw.size=5;sw.r=255;sw.g=200;sw.b=100;sw.alpha=0.8;sw.type=1;
  effects.shake(sz*0.5,0.18);
}

// --- BULLET ---
function mkB(){return{alive:false,x:0,y:0,vx:0,vy:0,dmg:10,size:4,type:0,life:3,hue:200,homing:false,trail:[]};}
const pBullets=new Pool(mkB,MAX_BULLETS);
const eBullets=new Pool(mkB,MAX_ENEMY_BULLETS);

// --- DMG NUM ---
function mkD(){return{alive:false,x:0,y:0,vy:0,text:'',life:0,maxLife:0.8,size:14,color:'#fff',crit:false};}
const dmgNums=new Pool(mkD,MAX_DAMAGE_NUMS);
function spawnDmg(x,y,v,c){const d=dmgNums.get();d.x=x+rnd(-10,10);d.y=y;d.vy=-80*SCALE;d.text=Math.floor(v)+'';d.life=0.8;d.maxLife=0.8;d.size=(c?24:16)*SCALE;d.color=c?'#ff0':'#fff';d.crit=c;}

// --- EFFECTS ---
const effects={
  shakeX:0,shakeY:0,shakeMag:0,shakeDur:0,shakeTimer:0,flashAlpha:0,
  shake(m,d){this.shakeMag=m*SCALE;this.shakeDur=d;this.shakeTimer=d;},
  flash(a){this.flashAlpha=a;},
  update(dt){if(this.shakeTimer>0){this.shakeTimer-=dt;const t=this.shakeTimer/this.shakeDur;
    this.shakeX=(Math.random()-0.5)*this.shakeMag*t*2;this.shakeY=(Math.random()-0.5)*this.shakeMag*t*2;}else{this.shakeX=0;this.shakeY=0;}
    if(this.flashAlpha>0)this.flashAlpha-=dt*4;}
};

// --- INPUT ---
const input={
  touching:false,touchX:0,touchY:0,mouseDown:false,mouseX:0,mouseY:0,keys:{},tapCB:null,
  init(){
    canvas.addEventListener('touchstart',e=>{e.preventDefault();const t=e.touches[0];
      audio.unlock();this.touching=true;const p=canvasPoint(t.clientX,t.clientY);this.touchX=p.x;this.touchY=p.y;
      if(ui.handleTap(this.touchX,this.touchY))return;
      if(this.tapCB)this.tapCB(this.touchX,this.touchY);
    },{passive:false});
    canvas.addEventListener('touchmove',e=>{e.preventDefault();const t=e.touches[0];
      const p=canvasPoint(t.clientX,t.clientY);this.touchX=p.x;this.touchY=p.y;},{passive:false});
    canvas.addEventListener('touchend',e=>{e.preventDefault();this.touching=false;},{passive:false});
    canvas.addEventListener('mousedown',e=>{audio.unlock();this.mouseDown=true;const p=canvasPoint(e.clientX,e.clientY);this.mouseX=p.x;this.mouseY=p.y;
      if(ui.handleTap(this.mouseX,this.mouseY))return;
      if(this.tapCB)this.tapCB(this.mouseX,this.mouseY);});
    canvas.addEventListener('mousemove',e=>{const p=canvasPoint(e.clientX,e.clientY);this.mouseX=p.x;this.mouseY=p.y;});
    canvas.addEventListener('mouseup',()=>{this.mouseDown=false;});
    window.addEventListener('keydown',e=>{this.keys[e.code]=true;audio.unlock();
      if(e.code==='Enter'||e.code==='Space'){if(ui.handleTap(CX,CY))return;}
      if(e.code==='KeyP'||e.code==='Escape')game.togglePause();});
    window.addEventListener('keyup',e=>{this.keys[e.code]=false;});
  },
  get active(){return this.touching||this.mouseDown;},
  get ix(){return this.touching?this.touchX:this.mouseX;}
};

// --- BG ---
const bg={
  s1:[],s2:[],s3:[],neb:[],dust:[],
  init(){this.s1=[];this.s2=[];this.s3=[];this.neb=[];this.dust=[];
    for(let i=0;i<120;i++)this.s1.push({x:rnd(0,W),y:rnd(0,H),s:rnd(0.5,1.5)*SCALE,b:rnd(0.3,0.7)});
    for(let i=0;i<60;i++)this.s2.push({x:rnd(0,W),y:rnd(0,H),s:rnd(1.5,3)*SCALE,b:rnd(0.5,1),h:rndInt(180,240)});
    for(let i=0;i<20;i++)this.s3.push({x:rnd(0,W),y:rnd(0,H),s:rnd(2,4)*SCALE,b:rnd(0.7,1),h:rndInt(30,60),tw:rnd(0,TAU)});
    for(let i=0;i<5;i++)this.neb.push({x:rnd(0,W),y:rnd(-H,H),s:rnd(100,250)*SCALE,h:rndInt(0,360),a:rnd(0.02,0.06)});
    for(let i=0;i<30;i++)this.dust.push({x:rnd(0,W),y:rnd(0,H),s:rnd(1,2)*SCALE});},
  update(dt){
    for(const s of this.s1){s.y+=30*SCALE*dt;if(s.y>H){s.y=-2;s.x=rnd(0,W);}}
    for(const s of this.s2){s.y+=60*SCALE*dt;if(s.y>H){s.y=-2;s.x=rnd(0,W);}}
    for(const s of this.s3){s.y+=90*SCALE*dt;s.tw+=dt*3;if(s.y>H){s.y=-2;s.x=rnd(0,W);}}
    for(const n of this.neb){n.y+=15*SCALE*dt;if(n.y>H+n.s){n.y=-n.s;n.x=rnd(0,W);n.h=rndInt(0,360);}}
    for(const d of this.dust){d.y+=45*SCALE*dt;if(d.y>H){d.y=-2;d.x=rnd(0,W);}}},
  draw(){
    ctx.fillStyle='#050510';ctx.fillRect(0,0,W,H);
    for(const n of this.neb){const g=ctx.createRadialGradient(n.x,n.y,0,n.x,n.y,n.s);
      g.addColorStop(0,hsl(n.h,80,50,n.a));g.addColorStop(0.5,hsl(n.h+30,60,30,n.a*0.5));g.addColorStop(1,'transparent');
      ctx.fillStyle=g;ctx.fillRect(n.x-n.s,n.y-n.s,n.s*2,n.s*2);}
    ctx.fillStyle='rgba(150,150,200,0.15)';for(const d of this.dust){ctx.beginPath();ctx.arc(d.x,d.y,d.s,0,TAU);ctx.fill();}
    for(const s of this.s1){ctx.globalAlpha=s.b;ctx.fillStyle='#aab';ctx.fillRect(s.x,s.y,s.s,s.s);}ctx.globalAlpha=1;
    for(const s of this.s2){ctx.globalAlpha=s.b;ctx.fillStyle=hsl(s.h,60,80);ctx.beginPath();ctx.arc(s.x,s.y,s.s,0,TAU);ctx.fill();}ctx.globalAlpha=1;
    for(const s of this.s3){const b=0.5+Math.sin(s.tw)*0.5;ctx.globalAlpha=b;ctx.fillStyle=hsl(s.h,80,90);
      ctx.shadowBlur=s.s*3;ctx.shadowColor=hsl(s.h,80,70);ctx.beginPath();ctx.arc(s.x,s.y,s.s,0,TAU);ctx.fill();}
    ctx.shadowBlur=0;ctx.globalAlpha=1;}
};

// ================================================================
// PLAYER SHIP DRAWING — 8 DESIGNS evolving per level
// Inspired by futuristic flat-design: teal/blue + orange accents
// ================================================================
function drawPlayerShip(x,y,s,flash,shipLv){
  ctx.save();ctx.translate(x,y);
  const sc=s*SCALE;
  const lv=clamp(shipLv||1,1,8);
  const t=performance.now()*0.02;
  // Color palette (teal body + orange accents + blue energy)
  const bodyDk='#0c2540',bodyMd='#1a4a78',bodyLt='#2a6aaa';
  const accent='#e87020',accentLt='#ffa040';
  const energy='#40aaff',energyBright='#80ddff';

  // --- Thrusters (back, all levels) ---
  const thrCount=lv>=5?3:lv>=3?2:1;
  const flH=sc*(0.35+Math.sin(t)*0.08);
  for(let i=0;i<thrCount;i++){
    const tx2=(i-(thrCount-1)/2)*sc*0.25;
    // flame
    const fg=ctx.createLinearGradient(tx2,sc*0.5,tx2,sc*0.5+flH);
    fg.addColorStop(0,energyBright);fg.addColorStop(0.4,energy);fg.addColorStop(1,'transparent');
    ctx.fillStyle=fg;
    ctx.beginPath();ctx.moveTo(tx2-sc*0.06,sc*0.5);ctx.lineTo(tx2,sc*0.5+flH);ctx.lineTo(tx2+sc*0.06,sc*0.5);ctx.fill();
    // engine housing
    ctx.fillStyle='#334';ctx.fillRect(tx2-sc*0.07,sc*0.4,sc*0.14,sc*0.12);
    ctx.fillStyle=accent;ctx.fillRect(tx2-sc*0.05,sc*0.42,sc*0.1,sc*0.04);
  }

  // --- Engine glow ---
  const eg=ctx.createRadialGradient(0,sc*0.5,0,0,sc*0.7,sc*0.6);
  eg.addColorStop(0,'rgba(60,160,255,0.6)');eg.addColorStop(1,'transparent');
  ctx.fillStyle=eg;ctx.fillRect(-sc*0.8,sc*0.2,sc*1.6,sc*1);

  ctx.shadowBlur=sc*0.4;ctx.shadowColor='rgba(40,140,255,0.5)';

  // === Hull shape by level ===
  const hull=ctx.createLinearGradient(-sc*0.7,0,sc*0.7,0);
  hull.addColorStop(0,bodyDk);hull.addColorStop(0.3,bodyMd);hull.addColorStop(0.5,bodyLt);hull.addColorStop(0.7,bodyMd);hull.addColorStop(1,bodyDk);
  ctx.fillStyle=hull;

  if(lv<=2){
    // Lv1-2: Simple sleek fighter
    ctx.beginPath();ctx.moveTo(0,-sc*0.7);
    ctx.lineTo(sc*0.12,-sc*0.45);ctx.lineTo(sc*0.2,-sc*0.15);
    ctx.lineTo(sc*(lv===1?0.4:0.5),sc*0.15);ctx.lineTo(sc*(lv===1?0.35:0.45),sc*0.4);
    ctx.lineTo(sc*0.12,sc*0.45);ctx.lineTo(0,sc*0.38);
    ctx.lineTo(-sc*0.12,sc*0.45);ctx.lineTo(-sc*(lv===1?0.35:0.45),sc*0.4);
    ctx.lineTo(-sc*(lv===1?0.4:0.5),sc*0.15);ctx.lineTo(-sc*0.2,-sc*0.15);
    ctx.lineTo(-sc*0.12,-sc*0.45);ctx.closePath();ctx.fill();
  }else if(lv<=4){
    // Lv3-4: Wider wings with forward sweep
    ctx.beginPath();ctx.moveTo(0,-sc*0.75);
    ctx.lineTo(sc*0.15,-sc*0.5);ctx.lineTo(sc*0.22,-sc*0.2);
    ctx.lineTo(sc*0.55,sc*0.0);ctx.lineTo(sc*0.65,sc*0.2);ctx.lineTo(sc*0.5,sc*0.35);
    ctx.lineTo(sc*0.2,sc*0.48);ctx.lineTo(0,sc*0.4);
    ctx.lineTo(-sc*0.2,sc*0.48);ctx.lineTo(-sc*0.5,sc*0.35);
    ctx.lineTo(-sc*0.65,sc*0.2);ctx.lineTo(-sc*0.55,sc*0.0);
    ctx.lineTo(-sc*0.22,-sc*0.2);ctx.lineTo(-sc*0.15,-sc*0.5);ctx.closePath();ctx.fill();
    // Lv4 extra fin
    if(lv===4){ctx.fillStyle=bodyDk;
      ctx.beginPath();ctx.moveTo(0,-sc*0.6);ctx.lineTo(sc*0.05,-sc*0.78);ctx.lineTo(-sc*0.05,-sc*0.78);ctx.closePath();ctx.fill();}
  }else if(lv<=6){
    // Lv5-6: Heavy cruiser with dual wing pods
    ctx.beginPath();ctx.moveTo(0,-sc*0.78);
    ctx.lineTo(sc*0.18,-sc*0.5);ctx.lineTo(sc*0.25,-sc*0.2);
    ctx.lineTo(sc*0.6,-sc*0.05);ctx.lineTo(sc*0.72,sc*0.15);ctx.lineTo(sc*0.65,sc*0.35);
    ctx.lineTo(sc*0.35,sc*0.45);ctx.lineTo(sc*0.18,sc*0.5);ctx.lineTo(0,sc*0.42);
    ctx.lineTo(-sc*0.18,sc*0.5);ctx.lineTo(-sc*0.35,sc*0.45);ctx.lineTo(-sc*0.65,sc*0.35);
    ctx.lineTo(-sc*0.72,sc*0.15);ctx.lineTo(-sc*0.6,-sc*0.05);
    ctx.lineTo(-sc*0.25,-sc*0.2);ctx.lineTo(-sc*0.18,-sc*0.5);ctx.closePath();ctx.fill();
    // Wing pods
    ctx.fillStyle=accent;
    ctx.beginPath();ctx.ellipse(sc*0.55,sc*0.2,sc*0.08,sc*0.12,0.2,0,TAU);ctx.fill();
    ctx.beginPath();ctx.ellipse(-sc*0.55,sc*0.2,sc*0.08,sc*0.12,-0.2,0,TAU);ctx.fill();
  }else{
    // Lv7-8: Mothership — wide, armored, many weapons
    ctx.beginPath();ctx.moveTo(0,-sc*0.8);
    ctx.lineTo(sc*0.2,-sc*0.55);ctx.lineTo(sc*0.3,-sc*0.3);
    ctx.lineTo(sc*0.65,-sc*0.1);ctx.lineTo(sc*0.78,sc*0.1);ctx.lineTo(sc*0.75,sc*0.3);
    ctx.lineTo(sc*0.55,sc*0.42);ctx.lineTo(sc*0.3,sc*0.5);ctx.lineTo(sc*0.1,sc*0.48);
    ctx.lineTo(0,sc*0.42);ctx.lineTo(-sc*0.1,sc*0.48);ctx.lineTo(-sc*0.3,sc*0.5);
    ctx.lineTo(-sc*0.55,sc*0.42);ctx.lineTo(-sc*0.75,sc*0.3);ctx.lineTo(-sc*0.78,sc*0.1);
    ctx.lineTo(-sc*0.65,-sc*0.1);ctx.lineTo(-sc*0.3,-sc*0.3);
    ctx.lineTo(-sc*0.2,-sc*0.55);ctx.closePath();ctx.fill();
    // Side cannons
    ctx.fillStyle='#445';
    ctx.fillRect(sc*0.7,sc*0.0,sc*0.12,sc*0.22);ctx.fillRect(-sc*0.82,sc*0.0,sc*0.12,sc*0.22);
    ctx.fillStyle=accent;
    ctx.fillRect(sc*0.72,sc*0.05,sc*0.08,sc*0.04);ctx.fillRect(-sc*0.8,sc*0.05,sc*0.08,sc*0.04);
  }

  // --- Orange accent stripes on wings (all levels) ---
  ctx.shadowBlur=0;
  ctx.strokeStyle=accent;ctx.lineWidth=1.5*SCALE;
  const wSpan=lv<=2?0.3:lv<=4?0.5:lv<=6?0.6:0.7;
  ctx.beginPath();ctx.moveTo(sc*0.15,-sc*0.05);ctx.lineTo(sc*wSpan,sc*0.2);ctx.stroke();
  ctx.beginPath();ctx.moveTo(-sc*0.15,-sc*0.05);ctx.lineTo(-sc*wSpan,sc*0.2);ctx.stroke();
  // second stripe for higher levels
  if(lv>=3){ctx.beginPath();ctx.moveTo(sc*0.18,sc*0.1);ctx.lineTo(sc*(wSpan-0.05),sc*0.32);ctx.stroke();
    ctx.beginPath();ctx.moveTo(-sc*0.18,sc*0.1);ctx.lineTo(-sc*(wSpan-0.05),sc*0.32);ctx.stroke();}
  // orange panel bars
  if(lv>=2){for(let i=0;i<Math.min(lv,5);i++){
    ctx.fillStyle=accentLt;ctx.fillRect(-sc*0.06,-sc*0.1+i*sc*0.08,sc*0.12,sc*0.03);}}

  // --- Cockpit canopy (blue teardrop) ---
  const cpY=-sc*(lv>=5?0.28:0.2);const cpH=sc*(lv>=5?0.28:0.22);const cpW=sc*0.14;
  const cg=ctx.createRadialGradient(0,cpY,sc*0.02,0,cpY,cpH);
  cg.addColorStop(0,energyBright);cg.addColorStop(0.4,'#4499cc');cg.addColorStop(1,'#1a3355');
  ctx.fillStyle=cg;ctx.beginPath();ctx.ellipse(0,cpY,cpW,cpH,0,0,TAU);ctx.fill();
  // canopy highlight
  ctx.fillStyle='rgba(200,240,255,0.35)';
  ctx.beginPath();ctx.ellipse(-sc*0.03,cpY-cpH*0.4,sc*0.04,cpH*0.25,-0.3,0,TAU);ctx.fill();

  // --- Nose cannon ---
  ctx.shadowBlur=sc*0.3;ctx.shadowColor=energy;
  ctx.fillStyle=energy;ctx.beginPath();ctx.arc(0,-sc*(lv>=7?0.76:0.65),sc*0.035,0,TAU);ctx.fill();

  // --- Wing-tip weapons (grow with level) ---
  const wtCount=lv>=6?2:1;
  for(let w=0;w<wtCount;w++){
    const wy=sc*(0.15+w*0.12);
    ctx.fillStyle=energy;ctx.shadowColor=energy;ctx.shadowBlur=sc*0.4;
    ctx.beginPath();ctx.arc(-sc*wSpan,wy,sc*0.04,0,TAU);ctx.fill();
    ctx.beginPath();ctx.arc(sc*wSpan,wy,sc*0.04,0,TAU);ctx.fill();
  }

  // --- Lv indicator dots ---
  ctx.shadowBlur=0;ctx.fillStyle=accentLt;
  const dotY=sc*0.35;
  for(let i=0;i<Math.min(lv,8);i++){
    const dx=(i-Math.min(lv,8)/2+0.5)*sc*0.07;
    ctx.beginPath();ctx.arc(dx,dotY,sc*0.018,0,TAU);ctx.fill();
  }

  ctx.shadowBlur=0;
  if(flash>0){ctx.globalAlpha=flash;ctx.fillStyle='#fff';
    ctx.beginPath();ctx.moveTo(0,-sc*0.8);ctx.lineTo(sc*0.78,sc*0.3);ctx.lineTo(0,sc*0.45);ctx.lineTo(-sc*0.78,sc*0.3);ctx.closePath();ctx.fill();ctx.globalAlpha=1;}
  ctx.restore();
}

// ================================================================
// ENEMY SHIP DRAWING — colorful alien rockets
// Each type: unique color + organic/alien shape
// ================================================================
function drawEnemyShip(x,y,s,type,flash,angle){
  ctx.save();ctx.translate(x,y);if(angle)ctx.rotate(angle);
  const sc=s*SCALE;const t=performance.now()*0.003;
  // Unique palettes inspired by colorful rockets reference
  const pals={
    scout:    {bg:'#2255aa',mid:'#4488dd',accent:'#ff4444',eye:'#ffcc00',flame:'#ff6622'},
    fighter:  {bg:'#883311',mid:'#cc6622',accent:'#ffaa33',eye:'#44ddff',flame:'#ff4400'},
    heavy:    {bg:'#ddddee',mid:'#bbbbcc',accent:'#ffdd00',eye:'#44ccff',flame:'#ffcc00'},
    bomber:   {bg:'#aa1155',mid:'#dd3388',accent:'#44dddd',eye:'#88ff44',flame:'#ff2266'},
    interceptor:{bg:'#5522aa',mid:'#8844dd',accent:'#ff8800',eye:'#ffee44',flame:'#aa44ff'},
    elite:    {bg:'#226644',mid:'#33aa66',accent:'#ffaa22',eye:'#ff4444',flame:'#44ff88'},
  };
  const p=pals[type]||pals.fighter;

  // Engine flames (top = behind enemy, since they face down)
  const flH=sc*(0.2+Math.sin(t*5)*0.06);
  ctx.fillStyle=p.flame;ctx.globalAlpha=0.8;
  ctx.beginPath();ctx.moveTo(-sc*0.08,-sc*0.45);ctx.lineTo(0,-sc*0.45-flH);ctx.lineTo(sc*0.08,-sc*0.45);ctx.fill();
  if(type==='heavy'||type==='bomber'){
    ctx.beginPath();ctx.moveTo(-sc*0.22,-sc*0.35);ctx.lineTo(-sc*0.18,-sc*0.35-flH*0.7);ctx.lineTo(-sc*0.14,-sc*0.35);ctx.fill();
    ctx.beginPath();ctx.moveTo(sc*0.14,-sc*0.35);ctx.lineTo(sc*0.18,-sc*0.35-flH*0.7);ctx.lineTo(sc*0.22,-sc*0.35);ctx.fill();
  }
  ctx.globalAlpha=1;

  // Danger glow
  ctx.shadowBlur=sc*0.5;ctx.shadowColor=p.accent;

  // --- BODY per type ---
  ctx.fillStyle=p.bg;
  switch(type){
    case'scout': // Blue barrel with red dome + tentacles
      ctx.beginPath();ctx.moveTo(0,sc*0.55);ctx.lineTo(sc*0.22,sc*0.35);ctx.lineTo(sc*0.28,sc*0.05);
      ctx.lineTo(sc*0.2,-sc*0.25);ctx.lineTo(sc*0.12,-sc*0.45);ctx.lineTo(0,-sc*0.38);
      ctx.lineTo(-sc*0.12,-sc*0.45);ctx.lineTo(-sc*0.2,-sc*0.25);ctx.lineTo(-sc*0.28,sc*0.05);
      ctx.lineTo(-sc*0.22,sc*0.35);ctx.closePath();ctx.fill();
      // dome
      ctx.fillStyle=p.accent;ctx.beginPath();ctx.arc(0,-sc*0.2,sc*0.15,PI,0);ctx.fill();
      // portholes
      ctx.fillStyle=p.eye;
      for(let i=-1;i<=1;i+=2)ctx.beginPath(),ctx.arc(i*sc*0.12,sc*0.08,sc*0.05,0,TAU),ctx.fill();
      // tentacles
      ctx.strokeStyle=p.accent;ctx.lineWidth=2*SCALE;
      for(let i=-1;i<=1;i+=2){ctx.beginPath();ctx.moveTo(i*sc*0.15,sc*0.4);
        ctx.quadraticCurveTo(i*sc*0.25,sc*0.55,i*sc*0.12,sc*0.65);ctx.stroke();}
      break;
    case'fighter': // Orange beast with mandible mouth
      ctx.beginPath();ctx.moveTo(0,sc*0.65);ctx.lineTo(sc*0.15,sc*0.45);
      ctx.lineTo(sc*0.35,sc*0.25);ctx.lineTo(sc*0.4,sc*0.0);ctx.lineTo(sc*0.3,-sc*0.3);
      ctx.lineTo(sc*0.15,-sc*0.5);ctx.lineTo(0,-sc*0.42);
      ctx.lineTo(-sc*0.15,-sc*0.5);ctx.lineTo(-sc*0.3,-sc*0.3);ctx.lineTo(-sc*0.4,sc*0.0);
      ctx.lineTo(-sc*0.35,sc*0.25);ctx.lineTo(-sc*0.15,sc*0.45);ctx.closePath();ctx.fill();
      ctx.fillStyle=p.mid;ctx.beginPath();ctx.moveTo(0,sc*0.55);ctx.lineTo(sc*0.2,sc*0.15);
      ctx.lineTo(0,-sc*0.1);ctx.lineTo(-sc*0.2,sc*0.15);ctx.closePath();ctx.fill();
      // eye cockpit
      ctx.fillStyle=p.eye;ctx.beginPath();ctx.ellipse(0,-sc*0.1,sc*0.1,sc*0.14,0,0,TAU);ctx.fill();
      // chevrons
      ctx.strokeStyle=p.accent;ctx.lineWidth=2*SCALE;
      for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-sc*0.15,sc*(0.22+i*0.08));
        ctx.lineTo(0,sc*(0.16+i*0.08));ctx.lineTo(sc*0.15,sc*(0.22+i*0.08));ctx.stroke();}
      break;
    case'heavy': // White/silver robot with yellow stripes
      ctx.beginPath();ctx.moveTo(0,sc*0.6);ctx.lineTo(sc*0.3,sc*0.45);ctx.lineTo(sc*0.45,sc*0.15);
      ctx.lineTo(sc*0.4,-sc*0.15);ctx.lineTo(sc*0.3,-sc*0.4);ctx.lineTo(sc*0.12,-sc*0.55);
      ctx.lineTo(0,-sc*0.5);ctx.lineTo(-sc*0.12,-sc*0.55);ctx.lineTo(-sc*0.3,-sc*0.4);
      ctx.lineTo(-sc*0.4,-sc*0.15);ctx.lineTo(-sc*0.45,sc*0.15);ctx.lineTo(-sc*0.3,sc*0.45);ctx.closePath();ctx.fill();
      // side fins
      ctx.fillStyle=p.mid;
      ctx.beginPath();ctx.moveTo(sc*0.42,sc*0.1);ctx.lineTo(sc*0.58,sc*0.0);ctx.lineTo(sc*0.55,sc*0.3);ctx.lineTo(sc*0.4,sc*0.25);ctx.closePath();ctx.fill();
      ctx.beginPath();ctx.moveTo(-sc*0.42,sc*0.1);ctx.lineTo(-sc*0.58,sc*0.0);ctx.lineTo(-sc*0.55,sc*0.3);ctx.lineTo(-sc*0.4,sc*0.25);ctx.closePath();ctx.fill();
      // yellow stripes
      ctx.fillStyle=p.accent;
      ctx.fillRect(-sc*0.25,-sc*0.15,sc*0.5,sc*0.04);ctx.fillRect(-sc*0.2,sc*0.0,sc*0.4,sc*0.04);
      // portholes
      ctx.fillStyle=p.eye;
      ctx.beginPath();ctx.arc(-sc*0.12,-sc*0.3,sc*0.06,0,TAU);ctx.fill();
      ctx.beginPath();ctx.arc(sc*0.12,-sc*0.3,sc*0.06,0,TAU);ctx.fill();
      ctx.beginPath();ctx.arc(0,-sc*0.3,sc*0.06,0,TAU);ctx.fill();
      break;
    case'bomber': // Magenta/pink organic alien with claws
      ctx.beginPath();ctx.moveTo(0,sc*0.7);ctx.lineTo(sc*0.2,sc*0.5);
      ctx.quadraticCurveTo(sc*0.45,sc*0.3,sc*0.4,sc*0.0);
      ctx.lineTo(sc*0.35,-sc*0.3);ctx.lineTo(sc*0.2,-sc*0.5);ctx.lineTo(0,-sc*0.45);
      ctx.lineTo(-sc*0.2,-sc*0.5);ctx.lineTo(-sc*0.35,-sc*0.3);
      ctx.quadraticCurveTo(-sc*0.45,sc*0.3,-sc*0.2,sc*0.5);ctx.closePath();ctx.fill();
      // center vein
      ctx.fillStyle=p.mid;
      ctx.beginPath();ctx.ellipse(0,sc*0.0,sc*0.12,sc*0.35,0,0,TAU);ctx.fill();
      // side claws
      ctx.fillStyle=p.accent;
      ctx.beginPath();ctx.moveTo(sc*0.35,sc*0.2);ctx.lineTo(sc*0.55,sc*0.35);ctx.lineTo(sc*0.4,sc*0.4);ctx.closePath();ctx.fill();
      ctx.beginPath();ctx.moveTo(-sc*0.35,sc*0.2);ctx.lineTo(-sc*0.55,sc*0.35);ctx.lineTo(-sc*0.4,sc*0.4);ctx.closePath();ctx.fill();
      // eyes
      ctx.fillStyle=p.eye;ctx.beginPath();ctx.arc(-sc*0.1,-sc*0.15,sc*0.06,0,TAU);ctx.fill();
      ctx.beginPath();ctx.arc(sc*0.1,-sc*0.15,sc*0.06,0,TAU);ctx.fill();
      // dots
      ctx.fillStyle=p.eye;
      for(let i=0;i<4;i++){ctx.beginPath();ctx.arc(0,-sc*0.35+i*sc*0.07,sc*0.025,0,TAU);ctx.fill();}
      break;
    case'interceptor': // Purple viper with blade wings
      ctx.beginPath();ctx.moveTo(0,sc*0.75);ctx.lineTo(sc*0.1,sc*0.35);ctx.lineTo(sc*0.15,sc*0.05);
      // blade
      ctx.lineTo(sc*0.55,-sc*0.05);ctx.lineTo(sc*0.6,-sc*0.2);ctx.lineTo(sc*0.35,-sc*0.15);
      ctx.lineTo(sc*0.15,-sc*0.45);ctx.lineTo(0,-sc*0.55);
      ctx.lineTo(-sc*0.15,-sc*0.45);ctx.lineTo(-sc*0.35,-sc*0.15);
      ctx.lineTo(-sc*0.6,-sc*0.2);ctx.lineTo(-sc*0.55,-sc*0.05);
      ctx.lineTo(-sc*0.15,sc*0.05);ctx.lineTo(-sc*0.1,sc*0.35);ctx.closePath();ctx.fill();
      ctx.fillStyle=p.mid;
      ctx.beginPath();ctx.ellipse(0,sc*0.1,sc*0.08,sc*0.25,0,0,TAU);ctx.fill();
      // eye
      ctx.fillStyle=p.eye;ctx.beginPath();ctx.ellipse(0,-sc*0.1,sc*0.06,sc*0.1,0,0,TAU);ctx.fill();
      ctx.fillStyle=p.accent;ctx.beginPath();ctx.arc(-sc*0.45,-sc*0.12,sc*0.04,0,TAU);ctx.fill();
      ctx.beginPath();ctx.arc(sc*0.45,-sc*0.12,sc*0.04,0,TAU);ctx.fill();
      break;
    case'elite': // Green command ship with lattice
      ctx.beginPath();ctx.moveTo(0,sc*0.65);ctx.lineTo(sc*0.25,sc*0.4);ctx.lineTo(sc*0.5,sc*0.15);
      ctx.lineTo(sc*0.55,-sc*0.1);ctx.lineTo(sc*0.4,-sc*0.35);ctx.lineTo(sc*0.2,-sc*0.55);
      ctx.lineTo(0,-sc*0.6);ctx.lineTo(-sc*0.2,-sc*0.55);ctx.lineTo(-sc*0.4,-sc*0.35);
      ctx.lineTo(-sc*0.55,-sc*0.1);ctx.lineTo(-sc*0.5,sc*0.15);ctx.lineTo(-sc*0.25,sc*0.4);ctx.closePath();ctx.fill();
      // lattice X pattern
      ctx.strokeStyle=p.accent;ctx.lineWidth=2*SCALE;
      ctx.beginPath();ctx.moveTo(-sc*0.15,-sc*0.3);ctx.lineTo(sc*0.15,sc*0.15);ctx.stroke();
      ctx.beginPath();ctx.moveTo(sc*0.15,-sc*0.3);ctx.lineTo(-sc*0.15,sc*0.15);ctx.stroke();
      // cockpit dome
      ctx.fillStyle=p.eye;ctx.beginPath();ctx.ellipse(0,-sc*0.25,sc*0.1,sc*0.12,0,0,TAU);ctx.fill();
      // side orbs
      ctx.fillStyle=p.accent;
      ctx.beginPath();ctx.arc(sc*0.4,sc*0.0,sc*0.06,0,TAU);ctx.fill();
      ctx.beginPath();ctx.arc(-sc*0.4,sc*0.0,sc*0.06,0,TAU);ctx.fill();
      break;
  }

  // Glowing eye pupils (all types, centered)
  ctx.shadowBlur=sc*0.3;ctx.shadowColor=p.eye;
  ctx.fillStyle='#fff';
  const eyeY=type==='heavy'?-sc*0.3:type==='bomber'?-sc*0.15:-sc*0.1;
  if(type!=='heavy'){ctx.beginPath();ctx.arc(0,eyeY,sc*0.03,0,TAU);ctx.fill();}

  ctx.shadowBlur=0;
  if(flash>0){ctx.globalAlpha=flash;ctx.fillStyle='#fff';ctx.fillRect(-sc*0.7,-sc*0.6,sc*1.4,sc*1.4);ctx.globalAlpha=1;}
  ctx.restore();
}

// --- ASTEROID ---
function mkA(){return{alive:false,x:0,y:0,vx:0,vy:0,size:20,hp:30,maxHp:30,rot:0,spin:0,verts:[],flash:0};}
const asteroids=new Pool(mkA,MAX_ASTEROIDS);
function spawnAsteroid(){const a=asteroids.get();a.size=rnd(15,40)*SCALE;a.hp=a.size*2;a.maxHp=a.hp;
  a.x=rnd(a.size,W-a.size);a.y=-a.size*2;a.vx=rnd(-30,30)*SCALE;a.vy=rnd(40,100)*SCALE;
  a.rot=0;a.spin=rnd(-2,2);a.flash=0;a.verts=[];const n=rndInt(7,12);
  for(let i=0;i<n;i++)a.verts.push({a:TAU/n*i,r:a.size*(0.7+rnd(0,0.3))});}
