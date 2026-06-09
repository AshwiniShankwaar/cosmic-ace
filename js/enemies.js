// ================================================================
// ENEMIES
// ================================================================
function mkE(){return{alive:false,x:0,y:0,vx:0,vy:0,hp:20,maxHp:20,type:'fighter',state:'spawn',
  size:15,speed:60,fireTimer:0,fireRate:1,stateTimer:0,flash:0,angle:0,patrolDir:1,dmg:10,scoreVal:100,bCount:1,bSpd:1,bSpread:0};}
const enemies=new Pool(mkE,MAX_ENEMIES);
function spawnEnemy(type,x,y){
  const e=enemies.get();e.type=type;e.x=x||rnd(50*SCALE,W-50*SCALE);e.y=y||-40*SCALE;
  e.state='spawn';e.stateTimer=0.6;e.flash=0;e.angle=0;e.patrolDir=Math.random()<0.5?1:-1;
  const cfg={
    scout:      {hp:20, size:22,speed:120,fireRate:1.2,dmg:5, scoreVal:50, bCount:1,bSpd:0.75,bSpread:0},
    fighter:    {hp:40, size:26,speed:75, fireRate:1.0,dmg:8, scoreVal:100,bCount:1,bSpd:1.0, bSpread:0},
    heavy:      {hp:100,size:35,speed:35, fireRate:1.4,dmg:12,scoreVal:200,bCount:2,bSpd:0.9, bSpread:0.3},
    bomber:     {hp:70, size:32,speed:28, fireRate:1.8,dmg:18,scoreVal:150,bCount:3,bSpd:0.7, bSpread:0.4},
    interceptor:{hp:25, size:24,speed:150,fireRate:0.7,dmg:10,scoreVal:120,bCount:1,bSpd:1.4, bSpread:0},
    elite:      {hp:130,size:38,speed:55, fireRate:0.9,dmg:15,scoreVal:300,bCount:2,bSpd:1.2, bSpread:0.15},
  };
  const c=cfg[type]||cfg.fighter;
  // === LEVEL-BASED DIFFICULTY SCALING ===
  const lv=game.level;
  // Fire rate multiplier: level 1=3x slower, level 3=1.8x, level 5=1.2x, level 7+=normal
  const fireSlowdown=Math.max(1, 3.2 - lv * 0.35);
  // Bullet speed multiplier: level 1=70%, ramps to 100% by level 4
  const bulletSpdMult=Math.min(1, 0.6 + lv * 0.12);
  // Wave warm-up: first few enemies in each wave wait longer to shoot
  const waveDelay=Math.max(0.5, 2.5 - waves.current * 0.4);

  e.hp=c.hp*(1+lv*0.12);e.maxHp=e.hp;e.size=c.size;
  // Movement speed: 60% at level 1, 100% by level 5
  const spdMult=Math.min(1, 0.55 + lv * 0.1);
  e.speed=c.speed*SCALE*spdMult;
  // Damage: 50% at level 1, 100% by level 5
  const dmgMult=Math.min(1, 0.45 + lv * 0.12);
  e.fireRate=c.fireRate*fireSlowdown;e.dmg=Math.ceil(c.dmg*dmgMult);e.scoreVal=c.scoreVal;
  e.bCount=c.bCount;e.bSpd=c.bSpd*bulletSpdMult;e.bSpread=c.bSpread;
  // Give enemies an initial delay before they start shooting
  e.fireTimer=rnd(waveDelay, waveDelay+1.5);
}
function updateEnemy(e,dt){
  if(!e.alive)return;if(e.flash>0)e.flash-=dt*5;
  const fr=player.freezeTimer>0?0.2:1;e.stateTimer-=dt;
  switch(e.state){
    case'spawn':e.y+=e.speed*0.5*fr*dt;if(e.stateTimer<=0){e.state='patrol';e.stateTimer=rnd(2,4);}break;
    case'patrol':e.x+=e.patrolDir*e.speed*0.5*fr*dt;e.y+=20*SCALE*fr*dt;
      if(e.x<e.size*SCALE||e.x>W-e.size*SCALE)e.patrolDir*=-1;
      e.fireTimer-=dt;if(e.fireTimer<=0&&player.alive){e.fireTimer=e.fireRate;enemyShoot(e);}
      if(e.stateTimer<=0){e.state=Math.random()<0.4?'attack':'patrol';e.stateTimer=rnd(1.5,3);}break;
    case'attack':if(player.alive){const a=angleTo(e,player);e.x+=Math.cos(a)*e.speed*fr*dt;e.y+=Math.sin(a)*e.speed*0.4*fr*dt;}
      e.fireTimer-=dt;if(e.fireTimer<=0&&player.alive){e.fireTimer=e.fireRate*0.7;enemyShoot(e);}
      if(e.stateTimer<=0){e.state='patrol';e.stateTimer=rnd(2,4);e.patrolDir*=-1;}break;
  }
  if(e.y>H+e.size*SCALE*2)e.alive=false;
}
function enemyShoot(e){
  if(!player.alive)return;const ba=angleTo(e,player);const bs=380*SCALE*e.bSpd;
  const bSz=(3+e.size*0.06)*SCALE;const hues={scout:10,fighter:0,heavy:25,bomber:335,interceptor:280,elite:140};const bH=hues[e.type]||0;
  if(e.bCount===1){const b=eBullets.get();b.x=e.x;b.y=e.y+e.size*SCALE*0.4;b.vx=Math.cos(ba)*bs;b.vy=Math.sin(ba)*bs;b.dmg=e.dmg;b.size=bSz;b.type=1;b.life=6;b.hue=bH;b.homing=false;b.trail=[];
  }else if(e.bCount===2){for(let i=-1;i<=1;i+=2){const a=ba+i*e.bSpread;const b=eBullets.get();b.x=e.x+i*e.size*SCALE*0.2;b.y=e.y+e.size*SCALE*0.35;b.vx=Math.cos(a)*bs;b.vy=Math.sin(a)*bs;b.dmg=e.dmg*0.7;b.size=bSz;b.type=1;b.life=6;b.hue=bH;b.homing=false;b.trail=[];}
  }else{for(let i=-1;i<=1;i++){const a=ba+i*e.bSpread;const b=eBullets.get();b.x=e.x+i*e.size*SCALE*0.15;b.y=e.y+e.size*SCALE*0.4;b.vx=Math.cos(a)*bs;b.vy=Math.sin(a)*bs;b.dmg=e.dmg*0.5;b.size=bSz*0.9;b.type=1;b.life=6;b.hue=bH;b.homing=false;b.trail=[];}}
}

// --- WAVES ---
const waves={
  current:0,total:5,spawning:false,spawnTimer:0,spawnQueue:[],waveDelay:0,
  initLevel(lv){this.current=0;this.total=Math.min(3+lv,7);this.spawning=false;this.spawnTimer=1;this.spawnQueue=[];this.waveDelay=2;},
  nextWave(){this.current++;this.spawning=true;this.spawnTimer=0;this.waveDelay=1.5;
    game.waveReached=Math.max(game.waveReached,this.current);
    const w=this.current,lv=game.level;
    // Enemy count: level 1 wave 1 = 3, scales up with level and wave
    const baseCnt=Math.max(2, lv + 1);
    const cnt=Math.min(baseCnt + w + Math.floor(lv * 0.5), 15);
    this.spawnQueue=[];
    for(let i=0;i<cnt;i++){let t='scout';const r=Math.random();
      if(lv>=5){
        // Level 5+: all types, heavy mix
        if(w>=this.total)t=r<0.25?'elite':r<0.45?'heavy':r<0.65?'bomber':r<0.85?'interceptor':'fighter';
        else if(w>=3)t=r<0.2?'heavy':r<0.4?'interceptor':r<0.6?'bomber':'fighter';
        else t=r<0.3?'scout':r<0.55?'fighter':r<0.8?'interceptor':'bomber';
      }else if(lv>=3){
        // Level 3-4: introduce bombers/heavies later
        if(w>=this.total)t=r<0.15?'heavy':r<0.35?'interceptor':r<0.55?'bomber':'fighter';
        else if(w>=3)t=r<0.25?'interceptor':r<0.55?'fighter':'scout';
        else t=r<0.5?'scout':'fighter';
      }else if(lv===2){
        // Level 2: scouts + fighters, interceptors in later waves
        if(w>=3)t=r<0.2?'interceptor':r<0.55?'fighter':'scout';
        else t=r<0.55?'scout':'fighter';
      }else{
        // Level 1: mostly scouts, a few fighters in later waves
        if(w>=this.total)t=r<0.3?'fighter':'scout';
        else if(w>=3)t=r<0.2?'fighter':'scout';
        else t='scout'; // wave 1-2: ONLY scouts
      }
      this.spawnQueue.push(t);}},
  update(dt){if(game.state!=='playing'||boss.alive)return;
    if(game.bossDefeated){game.bossDefeated=false;game.state='upgrade';upgrades.generate();return;}
    if(this.spawning&&this.spawnQueue.length>0){this.spawnTimer-=dt;
      // Spawn gap: slower at low levels (0.8s at lv1, 0.4s at lv5+)
      const spawnGap=Math.max(0.35, 0.9 - game.level * 0.1);
      if(this.spawnTimer<=0){this.spawnTimer=spawnGap;spawnEnemy(this.spawnQueue.shift());if(!this.spawnQueue.length)this.spawning=false;}}
    if(!this.spawning&&!this.spawnQueue.length&&enemies.count===0&&!boss.alive){
      if(this.current>=this.total)boss.init(game.level);
      else{this.waveDelay-=dt;if(this.waveDelay<=0)this.nextWave();}}}
};

// --- COLLISIONS ---
function checkCollisions(){
  if(!player.alive)return;const ps=player.size*SCALE*0.55;
  pBullets.forEach(b=>{if(!b.alive)return;
    enemies.forEach(e=>{if(!e.alive)return;const es=e.size*SCALE*0.6;
      if(distSq(b,e)<(b.size+es)*(b.size+es)){b.alive=false;const c=Math.random()<0.15;const d=c?b.dmg*2:b.dmg;
        e.hp-=d;e.flash=0.4;audio.enemyHit();spawnDmg(e.x,e.y-es,d,c);spawnP(b.x,b.y,3,[255,200,100],80*SCALE,0.2,3*SCALE,0);if(e.hp<=0)killEnemy(e);}});
    if(boss.alive&&boss.active){const bs=boss.size*SCALE*0.7;
      if(distSq(b,boss)<(b.size+bs)*(b.size+bs)){b.alive=false;const c=Math.random()<0.1;const d=c?b.dmg*2:b.dmg;
        audio.enemyHit();boss.takeDmg(d);spawnDmg(boss.x+rnd(-20,20)*SCALE,boss.y-bs*0.3,d,c);spawnP(b.x,b.y,3,[255,150,50],60*SCALE,0.2,3*SCALE,0);}}
    asteroids.forEach(a=>{if(!a.alive)return;if(distSq(b,a)<(b.size+a.size)*(b.size+a.size)){b.alive=false;a.hp-=b.dmg;a.flash=0.3;
      if(a.hp<=0){a.alive=false;spawnExplosion(a.x,a.y,a.size/SCALE*0.5,[180,160,140]);game.score+=25;}}});});
  eBullets.forEach(b=>{if(!b.alive)return;if(distSq(b,player)<(b.size+ps)*(b.size+ps)){b.alive=false;player.takeDmg(b.dmg);spawnP(b.x,b.y,5,[255,100,100],60*SCALE,0.3,3*SCALE,0);}});
  enemies.forEach(e=>{if(!e.alive)return;const es=e.size*SCALE*0.5;
    if(distSq(e,player)<(es+ps)*(es+ps)){player.takeDmg(e.dmg);e.hp-=50;e.flash=0.4;if(e.hp<=0)killEnemy(e);}});
  asteroids.forEach(a=>{if(!a.alive)return;if(distSq(a,player)<(a.size+ps)*(a.size+ps)){player.takeDmg(15);a.alive=false;spawnExplosion(a.x,a.y,a.size/SCALE*0.5,[180,160,140]);}});
  powerups.forEach(pw=>{if(!pw.alive)return;if(distSq(pw,player)<(14*SCALE+ps)*(14*SCALE+ps)){pw.alive=false;collectPU(pw.type,pw.isReward);
    spawnP(pw.x,pw.y,12,PU_COLORS[pw.type]||[255,255,255],80*SCALE,0.5,5*SCALE,0);}});
}
function killEnemy(e){
  e.alive=false;audio.explosion();game.vibrate(10);spawnExplosion(e.x,e.y,e.size*0.7,[255,80,50]);
  game.score+=e.scoreVal*game.comboMult;
  player.combo++;player.comboTimer=3;player.killStreak++;player.totalKills++;
  if(player.combo>player.maxCombo)player.maxCombo=player.combo;
  // Normal powerup drop
  if(Math.random()<0.12)spawnPowerup(e.x,e.y);
  // === KILL-10 REWARD ===
  if(player.totalKills>0&&player.totalKills%10===0&&player.totalKills!==player.lastRewardAt){
    player.lastRewardAt=player.totalKills;
    spawnReward(e.x,e.y);
    game.rewardFlash=1.5;game.rewardText='★ REWARD ★';
  }
}
function collectPU(type,isReward){
  audio.powerup();game.vibrate(8);
  switch(type){
    case'health':player.hp=Math.min(player.hp+25,player.maxHp);break;
    case'shield':if(isReward){player.shieldHits+=5;}else{player.shield=Math.min(player.shield+25,player.maxShield);}break;
    case'rapid':player.rapidTimer+=isReward?12:5;break;
    case'doubleDmg':player.doubleDmgTimer+=isReward?15:5;break;
    case'magnet':player.magnetTimer+=8;break;
    case'freeze':player.freezeTimer+=3;break;
    case'bomb':enemies.forEach(en=>{en.hp-=100;if(en.hp<=0)killEnemy(en);});if(boss.alive)boss.takeDmg(50);effects.flash(0.6);effects.shake(10,0.3);break;
    case'invincible':player.invincibleTimer+=isReward?8:5;break;
    case'drone':if(drones.length<3)spawnDrone();break;
    case'subShips':spawnSubShip();if(subShips.length<4)spawnSubShip();break;
  }
}
