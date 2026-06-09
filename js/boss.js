// --- BOSS — FULL OVERHAUL ---
const boss={
  alive:false,active:false,x:0,y:0,hp:0,maxHp:500,size:60,phase:1,type:'destroyer',
  attackTimer:0,flash:0,moveDir:1,
  shield:0,maxShield:0,shieldRegenTimer:0, // SHIELD SYSTEM
  regenTimer:0,regenRate:0, // HP REGEN
  rotAngle:0, // for rotating shield visual
  init(lv){
    this.alive=true;this.active=false;this.x=CX;this.y=-100*SCALE;
    const types=['destroyer','cruiser','titan','mothership','queen'];this.type=types[(lv-1)%types.length];
    this.maxHp=400+lv*200;this.hp=this.maxHp;this.size=55+lv*5;
    this.phase=1;this.attackTimer=2;this.flash=0;this.moveDir=1;this.rotAngle=0;
    // Shield: absorbs damage, regenerates after delay
    this.maxShield=50+lv*30;this.shield=this.maxShield;this.shieldRegenTimer=0;
    // HP regen: slow heal per second, increases with level
    this.regenRate=2+lv*1.5;this.regenTimer=0;
  },
  update(dt){
    if(!this.alive)return;if(this.flash>0)this.flash-=dt*5;
    this.rotAngle+=dt*0.8;
    // Entrance
    if(!this.active){this.y=lerp(this.y,H*0.18,0.02);if(this.y>H*0.15)this.active=true;return;}
    const fr=player.freezeTimer>0?0.3:1;
    // Movement — more aggressive in later phases
    const moveSpd=(50+this.phase*15)*SCALE;
    this.x+=this.moveDir*moveSpd*fr*dt;
    if(this.x<this.size*SCALE||this.x>W-this.size*SCALE)this.moveDir*=-1;
    this.y+=Math.sin(performance.now()*0.001)*0.5*SCALE;
    // Shield regen: 4 seconds after last hit
    if(this.shield<this.maxShield){
      this.shieldRegenTimer+=dt;
      if(this.shieldRegenTimer>4){this.shield=Math.min(this.shield+40*dt,this.maxShield);}
    }
    // HP regen (slow, phase 2+)
    if(this.phase>=2&&this.hp<this.maxHp){
      this.hp=Math.min(this.hp+this.regenRate*dt*fr,this.maxHp);
    }
    // Attacks
    this.attackTimer-=dt*fr;if(this.attackTimer<=0&&player.alive){
      const bossCD=Math.max(0.5, 3.0 - game.level * 0.3 - this.phase * 0.25);
      this.attackTimer=bossCD;this.attack();}
    const hpPct=this.hp/this.maxHp;
    if(hpPct<0.25)this.phase=3;else if(hpPct<0.55)this.phase=2;else this.phase=1;
  },
  attack(){
    const allAtk=['sweep','barrage','circle','wave','mines','summon','spiral','beam'];
    const maxIdx=Math.min(allAtk.length-1, 2+this.phase+Math.floor(game.level/2));
    const atk=allAtk[rndInt(0,maxIdx)];
    // Bullet speed: reaches player reliably
    const spd=(220 + game.level * 25)*SCALE;
    const lv=game.level;
    switch(atk){
      case'sweep':{const n=Math.min(2+lv,6);for(let i=-n;i<=n;i++){const b=eBullets.get();b.x=this.x+i*14*SCALE;b.y=this.y+this.size*SCALE*0.5;b.vx=i*30*SCALE;b.vy=spd;b.dmg=12;b.size=5*SCALE;b.type=3;b.life=7;b.hue=30;b.homing=false;b.trail=[];}}break;
      case'barrage':{const n=Math.min(4+lv,8)+this.phase*2;for(let i=0;i<n;i++){setTimeout(()=>{if(!this.alive||!player.alive)return;const b=eBullets.get();b.x=this.x+rnd(-25,25)*SCALE;b.y=this.y+this.size*SCALE*0.5;const a=angleTo(this,player)+rnd(-0.15,0.15);b.vx=Math.cos(a)*spd;b.vy=Math.sin(a)*spd;b.dmg=10;b.size=5*SCALE;b.type=1;b.life=7;b.hue=0;b.homing=false;b.trail=[];},i*80);}}break;
      case'circle':{const cn=Math.min(8+lv*2,18)+this.phase*3;for(let i=0;i<cn;i++){const a=TAU/cn*i;const b=eBullets.get();b.x=this.x;b.y=this.y;b.vx=Math.cos(a)*spd*0.7;b.vy=Math.sin(a)*spd*0.7;b.dmg=8;b.size=4*SCALE;b.type=3;b.life=7;b.hue=50;b.homing=false;b.trail=[];}}break;
      case'wave':{const n=Math.min(2+lv,4);for(let i=-n;i<=n;i++){const b=eBullets.get();b.x=this.x+i*22*SCALE;b.y=this.y+this.size*SCALE*0.4;b.vx=0;b.vy=spd*0.8;b.dmg=15;b.size=7*SCALE;b.type=4;b.life=7;b.hue=180;b.homing=false;b.trail=[];}}break;
      case'mines':{const n=Math.min(2+this.phase,4+lv);for(let i=0;i<n;i++){const b=eBullets.get();b.x=this.x+rnd(-40,40)*SCALE;b.y=this.y+this.size*SCALE*0.3;b.vx=rnd(-50,50)*SCALE;b.vy=rnd(30,80)*SCALE;b.dmg=20;b.size=7*SCALE;b.type=5;b.life=8;b.hue=30;b.homing=false;b.trail=[];}}break;
      case'summon':for(let i=0;i<Math.min(2+this.phase,3+lv);i++)spawnEnemy(Math.random()<0.3?'fighter':'scout',this.x+rnd(-60,60)*SCALE,this.y+30*SCALE);break;
      case'spiral':{// Rotating spiral burst
        const cn=6+this.phase*2;const offset=this.rotAngle*3;
        for(let i=0;i<cn;i++){const a=TAU/cn*i+offset;const b=eBullets.get();b.x=this.x;b.y=this.y;
          b.vx=Math.cos(a)*spd*0.65;b.vy=Math.sin(a)*spd*0.65;b.dmg=9;b.size=4*SCALE;b.type=3;b.life=7;b.hue=280;b.homing=false;b.trail=[];}}break;
      case'beam':{// Focused beam toward player
        for(let i=0;i<5+this.phase*2;i++){const b=eBullets.get();b.x=this.x;b.y=this.y+this.size*SCALE*0.5+i*12*SCALE;
          const a=angleTo(this,player);b.vx=Math.cos(a)*spd*1.2;b.vy=Math.sin(a)*spd*1.2;
          b.dmg=8;b.size=6*SCALE;b.type=1;b.life=7;b.hue=10;b.homing=false;b.trail=[];}}break;
    }
  },
  takeDmg(d){
    // Shield absorbs damage first
    this.shieldRegenTimer=0;// reset regen timer on hit
    if(this.shield>0){
      const absorbed=Math.min(d,this.shield);
      this.shield-=absorbed;d-=absorbed;
      this.flash=0.2;
      if(d<=0)return;// shield absorbed all damage
    }
    this.hp-=d;this.flash=0.5;
    if(this.hp<=0){this.hp=0;this.die();}
  },
  die(){this.alive=false;this.active=false;audio.bossExplosion();game.vibrate(40);game.runBossesDefeated++;
    for(let i=0;i<8;i++){setTimeout(()=>{spawnExplosion(this.x+rnd(-60,60)*SCALE,this.y+rnd(-60,60)*SCALE,30,[255,200,50]);},i*120);}
    setTimeout(()=>{spawnExplosion(this.x,this.y,60,[255,255,200]);effects.shake(20,0.6);},1000);
    game.score+=5000*game.level;game.bossDefeated=true;
  },
  draw(){
    if(!this.alive)return;const sc=this.size*SCALE;const t=performance.now()*0.001;
    ctx.save();ctx.translate(this.x,this.y);
    // === DANGER AURA ===
    const auraR=sc*(1.5+Math.sin(t*2)*0.1);
    const ag=ctx.createRadialGradient(0,0,sc*0.3,0,0,auraR);
    ag.addColorStop(0,`rgba(255,30,0,${this.phase===3?0.25:this.phase===2?0.12:0.06})`);ag.addColorStop(1,'transparent');
    ctx.fillStyle=ag;ctx.beginPath();ctx.arc(0,0,auraR,0,TAU);ctx.fill();

    // === MAIN HULL — multi-layer armored body ===
    ctx.shadowBlur=sc*0.7;ctx.shadowColor=this.phase===3?'rgba(255,40,0,0.9)':'rgba(255,80,40,0.5)';
    // Outer armor plating
    const outerG=ctx.createLinearGradient(-sc,-sc*0.3,sc,sc*0.3);
    outerG.addColorStop(0,'#1a0808');outerG.addColorStop(0.2,'#4a1515');outerG.addColorStop(0.5,'#7a2525');outerG.addColorStop(0.8,'#4a1515');outerG.addColorStop(1,'#1a0808');
    ctx.fillStyle=outerG;
    ctx.beginPath();
    ctx.moveTo(0,sc*0.85);
    ctx.lineTo(sc*0.35,sc*0.65);ctx.lineTo(sc*0.65,sc*0.35);ctx.lineTo(sc*0.85,sc*0.1);
    ctx.lineTo(sc*0.95,-sc*0.1);ctx.lineTo(sc*0.85,-sc*0.4);ctx.lineTo(sc*0.6,-sc*0.6);
    ctx.lineTo(sc*0.3,-sc*0.75);ctx.lineTo(0,-sc*0.7);
    ctx.lineTo(-sc*0.3,-sc*0.75);ctx.lineTo(-sc*0.6,-sc*0.6);ctx.lineTo(-sc*0.85,-sc*0.4);
    ctx.lineTo(-sc*0.95,-sc*0.1);ctx.lineTo(-sc*0.85,sc*0.1);ctx.lineTo(-sc*0.65,sc*0.35);
    ctx.lineTo(-sc*0.35,sc*0.65);ctx.closePath();ctx.fill();

    // Inner hull detail
    const innerG=ctx.createRadialGradient(0,0,sc*0.1,0,0,sc*0.5);
    innerG.addColorStop(0,'#8a3030');innerG.addColorStop(1,'#3a1515');
    ctx.fillStyle=innerG;
    ctx.beginPath();ctx.moveTo(0,sc*0.55);ctx.lineTo(sc*0.4,sc*0.25);ctx.lineTo(sc*0.55,0);
    ctx.lineTo(sc*0.4,-sc*0.3);ctx.lineTo(sc*0.15,-sc*0.5);ctx.lineTo(0,-sc*0.45);
    ctx.lineTo(-sc*0.15,-sc*0.5);ctx.lineTo(-sc*0.4,-sc*0.3);ctx.lineTo(-sc*0.55,0);
    ctx.lineTo(-sc*0.4,sc*0.25);ctx.closePath();ctx.fill();

    // Armor panel lines
    ctx.strokeStyle='rgba(255,100,50,0.25)';ctx.lineWidth=1.5*SCALE;
    ctx.beginPath();ctx.moveTo(-sc*0.5,sc*0.3);ctx.lineTo(sc*0.5,sc*0.3);ctx.stroke();
    ctx.beginPath();ctx.moveTo(-sc*0.6,0);ctx.lineTo(sc*0.6,0);ctx.stroke();
    ctx.beginPath();ctx.moveTo(-sc*0.45,-sc*0.3);ctx.lineTo(sc*0.45,-sc*0.3);ctx.stroke();

    // Side weapon pods
    ctx.fillStyle='#2a1010';
    ctx.beginPath();ctx.ellipse(sc*0.75,sc*0.0,sc*0.12,sc*0.2,0.3,0,TAU);ctx.fill();
    ctx.beginPath();ctx.ellipse(-sc*0.75,sc*0.0,sc*0.12,sc*0.2,-0.3,0,TAU);ctx.fill();
    // weapon glow
    ctx.fillStyle=this.phase>=2?'#ff4422':'#cc6644';
    ctx.shadowBlur=sc*0.3;ctx.shadowColor='#ff4422';
    ctx.beginPath();ctx.arc(sc*0.75,sc*0.0,sc*0.05,0,TAU);ctx.fill();
    ctx.beginPath();ctx.arc(-sc*0.75,sc*0.0,sc*0.05,0,TAU);ctx.fill();

    // Front cannon
    ctx.fillStyle='#3a1818';ctx.fillRect(-sc*0.06,sc*0.55,sc*0.12,sc*0.2);
    ctx.fillStyle='#ff4422';ctx.shadowBlur=sc*0.4;
    ctx.beginPath();ctx.arc(0,sc*0.78,sc*0.04,0,TAU);ctx.fill();

    // === EYES — menacing triple eyes ===
    ctx.shadowBlur=sc*0.8;ctx.shadowColor=this.phase===3?'#ff0000':'#ff6600';
    const eyeCol=this.phase===3?'#ff2222':'#ff7744';
    ctx.fillStyle=eyeCol;
    ctx.beginPath();ctx.ellipse(-sc*0.22,sc*0.08,sc*0.09,sc*0.06,0,0,TAU);ctx.fill();
    ctx.beginPath();ctx.ellipse(sc*0.22,sc*0.08,sc*0.09,sc*0.06,0,0,TAU);ctx.fill();
    // Center eye (big, angry)
    ctx.beginPath();ctx.ellipse(0,-sc*0.08,sc*0.12,sc*0.08,0,0,TAU);ctx.fill();
    // Pupils track player
    const pupOff=clamp((player.x-this.x)/(W*0.5),-1,1)*sc*0.03;
    ctx.fillStyle='#fff';
    ctx.beginPath();ctx.arc(-sc*0.22+pupOff,sc*0.08,sc*0.035,0,TAU);ctx.fill();
    ctx.beginPath();ctx.arc(sc*0.22+pupOff,sc*0.08,sc*0.035,0,TAU);ctx.fill();
    ctx.beginPath();ctx.arc(pupOff,-sc*0.08,sc*0.04,0,TAU);ctx.fill();

    // === SHIELD VISUAL ===
    if(this.shield>0){
      const sPct=this.shield/this.maxShield;
      const sR=sc*1.15;
      ctx.save();ctx.rotate(this.rotAngle);
      // Hexagonal shield segments
      ctx.strokeStyle=`rgba(100,180,255,${sPct*0.6})`;ctx.lineWidth=3*SCALE;
      const segs=6;
      for(let i=0;i<segs;i++){
        const a1=TAU/segs*i;const a2=TAU/segs*(i+1);
        ctx.beginPath();ctx.arc(0,0,sR,a1+0.05,a2-0.05);ctx.stroke();
      }
      // Shield glow fill
      ctx.fillStyle=`rgba(80,160,255,${sPct*0.08})`;
      ctx.beginPath();ctx.arc(0,0,sR,0,TAU);ctx.fill();
      ctx.restore();
      // Shield HP indicator
      ctx.shadowBlur=0;
    }

    // Phase 2: warning cracks
    if(this.phase>=2){
      ctx.strokeStyle='rgba(255,100,0,0.4)';ctx.lineWidth=1.5*SCALE;
      ctx.beginPath();ctx.moveTo(-sc*0.3,sc*0.15);ctx.lineTo(-sc*0.1,sc*0.35);ctx.lineTo(-sc*0.25,sc*0.5);ctx.stroke();
      ctx.beginPath();ctx.moveTo(sc*0.2,-sc*0.1);ctx.lineTo(sc*0.35,sc*0.1);ctx.lineTo(sc*0.2,sc*0.3);ctx.stroke();
    }
    // Phase 3: enrage ring + sparks
    if(this.phase===3){
      ctx.strokeStyle=`rgba(255,40,0,${0.4+Math.sin(t*8)*0.2})`;ctx.lineWidth=3*SCALE;
      ctx.beginPath();ctx.arc(0,0,sc*(0.95+Math.sin(t*5)*0.05),0,TAU);ctx.stroke();
      // Regen visual: green particles rising
      ctx.fillStyle='rgba(80,255,80,0.3)';
      for(let i=0;i<3;i++){
        const rx=rnd(-sc*0.3,sc*0.3);const ry=-sc*0.2-Math.abs(Math.sin(t*3+i*2))*sc*0.3;
        ctx.beginPath();ctx.arc(rx,ry,sc*0.03,0,TAU);ctx.fill();
      }
    }

    ctx.shadowBlur=0;
    if(this.flash>0){ctx.globalAlpha=this.flash;ctx.fillStyle='#fff';ctx.fillRect(-sc,-sc*0.8,sc*2,sc*1.7);ctx.globalAlpha=1;}
    ctx.restore();
  }
};
