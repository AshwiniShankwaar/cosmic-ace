// ================================================================
// PLAYER
// ================================================================
const player={
  x:0,y:0,targetX:0,
  hp:100,maxHp:100,shield:0,maxShield:50,shieldHits:0,
  weaponLevel:1,fireRate:5,fireTimer:0,
  dmgMult:1,speed:500,
  combo:0,comboTimer:0,maxCombo:0,killStreak:0,totalKills:0,lastRewardAt:0,
  flash:0,invTimer:0,
  rapidTimer:0,doubleDmgTimer:0,magnetTimer:0,freezeTimer:0,invincibleTimer:0,
  alive:true,size:34,
  init(){
    this.x=CX;this.y=playerSafeY(this.size);this.targetX=this.x;
    this.hp=100;this.maxHp=100;this.shield=0;this.maxShield=50;this.shieldHits=0;
    this.weaponLevel=1;this.fireRate=5;this.fireTimer=0;
    this.dmgMult=1;this.speed=500;this.combo=0;this.comboTimer=0;this.maxCombo=0;this.killStreak=0;this.totalKills=0;this.lastRewardAt=0;
    this.flash=0;this.invTimer=0;this.alive=true;
    this.rapidTimer=0;this.doubleDmgTimer=0;this.magnetTimer=0;this.freezeTimer=0;this.invincibleTimer=0;
    drones.length=0;subShips.length=0;
  },
  update(dt){
    if(!this.alive)return;
    let tx=this.targetX;
    if(input.active)tx=input.ix;
    if(input.keys['KeyA']||input.keys['ArrowLeft'])tx=this.x-this.speed*SCALE*dt;
    if(input.keys['KeyD']||input.keys['ArrowRight'])tx=this.x+this.speed*SCALE*dt;
    this.targetX=tx;this.x=lerp(this.x,this.targetX,0.18);
    const m=this.size*SCALE*0.75;this.x=clamp(this.x,m,W-m);
    this.y=playerSafeY(this.size);
    if(this.flash>0)this.flash-=dt*5;
    if(this.invTimer>0)this.invTimer-=dt;
    if(this.comboTimer>0){this.comboTimer-=dt;if(this.comboTimer<=0){this.combo=0;this.killStreak=0;}}
    if(this.rapidTimer>0)this.rapidTimer-=dt;
    if(this.doubleDmgTimer>0)this.doubleDmgTimer-=dt;
    if(this.magnetTimer>0)this.magnetTimer-=dt;
    if(this.freezeTimer>0)this.freezeTimer-=dt;
    if(this.invincibleTimer>0)this.invincibleTimer-=dt;
    const rate=this.rapidTimer>0?this.fireRate*2:this.fireRate;
    this.fireTimer-=dt;if(this.fireTimer<=0){this.fireTimer=1/rate;this.fire();}
    // Thruster particles
    if(Math.random()<0.7){const p=particles.get();p.x=this.x+rnd(-8,8)*SCALE;p.y=this.y+this.size*SCALE*0.45;
      p.vx=rnd(-12,12)*SCALE;p.vy=rnd(60,140)*SCALE;p.life=rnd(0.2,0.5);p.maxLife=p.life;p.size=rnd(2,5)*SCALE;
      p.r=60;p.g=160;p.b=255;p.type=0;}
    // Magnet pull
    if(this.magnetTimer>0){powerups.forEach(pw=>{const d=dist(this,pw);
      if(d<220*SCALE){const a=angleTo(pw,this);pw.x+=Math.cos(a)*300*SCALE*dt;pw.y+=Math.sin(a)*300*SCALE*dt;}});}
    // Drones
    for(const dr of drones){dr.angle+=dt*2;dr.x=this.x+Math.cos(dr.angle)*dr.orbitDist;dr.y=this.y+Math.sin(dr.angle)*dr.orbitDist;
      dr.fireTimer-=dt;if(dr.fireTimer<=0){dr.fireTimer=0.4;const b=pBullets.get();b.x=dr.x;b.y=dr.y;b.vx=0;b.vy=-500*SCALE;b.dmg=5*this.dmgMult;b.size=3*SCALE;b.type=0;b.life=2;b.hue=120;b.homing=false;b.trail=[];}}
    // Sub ships (wingmen)
    for(let i=subShips.length-1;i>=0;i--){
      const ss=subShips[i];ss.life-=dt;
      if(ss.life<=0){subShips.splice(i,1);continue;}
      ss.x=lerp(ss.x,this.x+ss.side*45*SCALE,0.1);ss.y=lerp(ss.y,this.y+12*SCALE,0.1);
      ss.fireTimer-=dt;if(ss.fireTimer<=0){ss.fireTimer=0.3;
        const b=pBullets.get();b.x=ss.x;b.y=ss.y-10*SCALE;b.vx=0;b.vy=-550*SCALE;b.dmg=7*this.dmgMult;b.size=4*SCALE;b.type=0;b.life=2;b.hue=40;b.homing=false;b.trail=[];}}
  },
  fire(){
    audio.laser();
    const dm=(this.doubleDmgTimer>0?2:1)*this.dmgMult;const baseDmg=10*dm;const spd=-600*SCALE;
    const ox=this.x,oy=this.y-this.size*SCALE*0.6;
    const shoot=(sx,sy,vx,vy,d,t,h,hm)=>{const b=pBullets.get();b.x=sx;b.y=sy;b.vx=vx;b.vy=vy;b.dmg=d;b.size=(t===5?7:5)*SCALE;b.type=t;b.life=2.5;b.hue=h;b.homing=hm||false;b.trail=[];};
    switch(this.weaponLevel){
      case 1:shoot(ox,oy,0,spd,baseDmg,0,200,false);break;
      case 2:shoot(ox-8*SCALE,oy,0,spd,baseDmg*0.7,0,200,false);shoot(ox+8*SCALE,oy,0,spd,baseDmg*0.7,0,200,false);break;
      case 3:shoot(ox,oy,0,spd,baseDmg*0.6,0,200,false);shoot(ox-12*SCALE,oy,-20*SCALE,spd*0.95,baseDmg*0.5,0,200,false);shoot(ox+12*SCALE,oy,20*SCALE,spd*0.95,baseDmg*0.5,0,200,false);break;
      case 4:for(let i=-2;i<=2;i++)shoot(ox+i*10*SCALE,oy,i*40*SCALE,spd,baseDmg*0.4,0,200,false);break;
      case 5:shoot(ox,oy,0,spd*1.2,baseDmg*1.5,5,180,false);break;
      case 6:shoot(ox,oy,0,spd,baseDmg*0.5,0,200,false);shoot(ox-14*SCALE,oy,0,spd*0.6,baseDmg*0.8,2,60,true);shoot(ox+14*SCALE,oy,0,spd*0.6,baseDmg*0.8,2,60,true);break;
      case 7:shoot(ox,oy,0,spd,baseDmg,0,200,false);shoot(ox-12*SCALE,oy,0,spd,baseDmg*0.5,0,200,false);shoot(ox+12*SCALE,oy,0,spd,baseDmg*0.5,0,200,false);break;
      case 8:default:shoot(ox,oy,0,spd*0.8,baseDmg*2,6,280,false);shoot(ox-12*SCALE,oy,0,spd,baseDmg*0.4,0,200,false);shoot(ox+12*SCALE,oy,0,spd,baseDmg*0.4,0,200,false);break;
    }
  },
  takeDmg(d){
    if(this.invTimer>0||this.invincibleTimer>0)return;
    // Shield hits system
    if(this.shieldHits>0){this.shieldHits--;this.flash=0.6;this.invTimer=0.08;effects.shake(3,0.08);game.vibrate(12);
      spawnP(this.x,this.y,5,[100,200,255],60*SCALE,0.3,3*SCALE,0);return;}
    if(this.shield>0){const ab=Math.min(d,this.shield);this.shield-=ab;d-=ab;}
    this.hp-=d;this.flash=1;this.invTimer=0.08;effects.shake(5,0.12);effects.flash(0.3);game.vibrate(18);
    if(this.hp<=0){this.hp=0;this.alive=false;spawnExplosion(this.x,this.y,35,[100,180,255]);}
  },
  draw(){
    if(!this.alive)return;
    if(this.invincibleTimer>0&&Math.sin(performance.now()*0.03)>0)ctx.globalAlpha=0.6;
    drawPlayerShip(this.x,this.y,this.size,Math.max(0,this.flash),game.level);
    // Shield visual
    if(this.shield>0||this.shieldHits>0){
      ctx.strokeStyle=`rgba(100,200,255,${0.3+Math.sin(performance.now()*0.005)*0.15})`;
      ctx.lineWidth=2.5*SCALE;ctx.beginPath();ctx.arc(this.x,this.y,this.size*SCALE*0.85,0,TAU);ctx.stroke();
      if(this.shieldHits>0){ctx.fillStyle='rgba(100,200,255,0.15)';ctx.beginPath();ctx.arc(this.x,this.y,this.size*SCALE*0.85,0,TAU);ctx.fill();}}
    ctx.globalAlpha=1;
    // Drones
    for(const dr of drones){ctx.save();ctx.translate(dr.x,dr.y);
      ctx.shadowBlur=8*SCALE;ctx.shadowColor='rgba(50,255,100,0.6)';ctx.fillStyle='#3a3';
      ctx.beginPath();ctx.moveTo(0,-6*SCALE);ctx.lineTo(6*SCALE,4*SCALE);ctx.lineTo(-6*SCALE,4*SCALE);ctx.closePath();ctx.fill();
      ctx.shadowBlur=0;ctx.restore();}
    // Sub ships (wingmen)
    for(const ss of subShips){ctx.save();ctx.translate(ss.x,ss.y);
      ctx.shadowBlur=6*SCALE;ctx.shadowColor='rgba(255,200,50,0.5)';
      const sc2=12*SCALE;
      ctx.fillStyle='#1a4a78';
      ctx.beginPath();ctx.moveTo(0,-sc2*0.6);ctx.lineTo(sc2*0.4,sc2*0.3);ctx.lineTo(sc2*0.15,sc2*0.4);
      ctx.lineTo(-sc2*0.15,sc2*0.4);ctx.lineTo(-sc2*0.4,sc2*0.3);ctx.closePath();ctx.fill();
      ctx.fillStyle='#ffa040';ctx.beginPath();ctx.arc(0,-sc2*0.1,sc2*0.12,0,TAU);ctx.fill();
      // wingman flame
      ctx.fillStyle='rgba(60,180,255,0.8)';ctx.beginPath();ctx.moveTo(-sc2*0.08,sc2*0.4);
      ctx.lineTo(0,sc2*(0.5+Math.sin(performance.now()*0.02)*0.06));ctx.lineTo(sc2*0.08,sc2*0.4);ctx.fill();
      ctx.shadowBlur=0;ctx.restore();}
  }
};
