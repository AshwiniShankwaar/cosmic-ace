// ================================================================
// GAME
// ================================================================
const GAME_VERSION='1.0.0-playables';
const storage={
  statsKey:'cosmicAce.stats.v1',
  settingsKey:'cosmicAce.settings.v1',
  read(key,fallback){try{const raw=localStorage.getItem(key);return raw?JSON.parse(raw):fallback;}catch(_){return fallback;}},
  write(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch(_){}}
};

const game={
  state:'loading',score:0,level:1,paused:false,bossDefeated:false,asteroidTimer:0,time:0,goTimer:0,rewardFlash:0,rewardText:'',
  loadingProgress:0,loadingTimer:0,runBossesDefeated:0,waveReached:1,
  stats:storage.read(storage.statsKey,{highScore:0,bestCombo:0,totalEnemiesDestroyed:0,bossesDefeated:0}),
  settings:storage.read(storage.settingsKey,{soundMuted:false,musicMuted:false,vibration:true}),
  get comboMult(){if(player.combo>=50)return 2;if(player.combo>=20)return 1.5;if(player.combo>=10)return 1.25;if(player.combo>=5)return 1.1;return 1;},
  startGame(){if(this.state!=='title')return;audio.unlock();audio.uiClick();playables.gameStart();this.state='playing';this.score=0;this.level=1;this.paused=false;this.bossDefeated=false;
    this.asteroidTimer=3;this.time=0;this.goTimer=0;this.rewardFlash=0;
    this.runBossesDefeated=0;this.waveReached=1;
    player.init();pBullets.clear();eBullets.clear();enemies.clear();asteroids.clear();powerups.clear();dmgNums.clear();particles.clear();
    boss.alive=false;boss.active=false;waves.initLevel(1);waves.nextWave();bg.init();},
  restartGame(){if(this.state!=='gameover'||this.goTimer>0)return;this.state='title';this.startGame();},
  nextLevel(){this.level++;eBullets.clear();waves.initLevel(this.level);waves.nextWave();input.tapCB=null;this.state='playing';},
  togglePause(){if(this.state==='playing'){audio.uiClick();this.state='paused';this.paused=true;playables.post('playable:pause',{reason:'user'});}else if(this.state==='paused'){audio.uiClick();this.state='playing';this.paused=false;playables.post('playable:resume',{reason:'user'});}},
  saveSettings(){this.settings.soundMuted=audio.muted;this.settings.musicMuted=audio.musicMuted;storage.write(storage.settingsKey,this.settings);},
  toggleSound(){audio.toggleSound();this.saveSettings();},
  toggleMusic(){audio.toggleMusic();this.saveSettings();},
  toggleVibration(){this.settings.vibration=!this.settings.vibration;this.saveSettings();},
  resetHighScore(){this.stats.highScore=0;this.stats.bestCombo=0;storage.write(storage.statsKey,this.stats);},
  vibrate(ms){if(this.settings.vibration&&navigator.vibrate)navigator.vibrate(ms);},
  finishGame(){
    this.state='gameover';this.goTimer=1.0;audio.gameOver();
    this.stats.highScore=Math.max(this.stats.highScore,Math.floor(this.score));
    this.stats.bestCombo=Math.max(this.stats.bestCombo,player.maxCombo);
    this.stats.totalEnemiesDestroyed+=player.totalKills;
    this.stats.bossesDefeated+=this.runBossesDefeated;
    storage.write(storage.statsKey,this.stats);
    playables.gameOver(this.score,{combo:player.maxCombo,enemiesDestroyed:player.totalKills,waveReached:waves.current,bossesDefeated:this.runBossesDefeated});
  },
  update(dt){
    if(this.state!=='playing'||this.paused)return;this.time+=dt;
    if(this.rewardFlash>0)this.rewardFlash-=dt;
    player.update(dt);if(!player.alive){this.finishGame();return;}
    enemies.forEach(e=>updateEnemy(e,dt));boss.update(dt);waves.update(dt);
    pBullets.forEach(b=>{b.life-=dt;if(b.life<=0){b.alive=false;return;}
      if(b.homing){let cl=null,cd=Infinity;enemies.forEach(e=>{const d=distSq(b,e);if(d<cd){cd=d;cl=e;}});
        if(boss.alive&&boss.active){const d=distSq(b,boss);if(d<cd){cd=d;cl=boss;}}
        if(cl){const a=angleTo(b,cl);const ca=Math.atan2(b.vy,b.vx);let da=a-ca;while(da>PI)da-=TAU;while(da<-PI)da+=TAU;
          const na=ca+clamp(da,-4*dt,4*dt);const sp=Math.sqrt(b.vx*b.vx+b.vy*b.vy);b.vx=Math.cos(na)*sp;b.vy=Math.sin(na)*sp;}}
      b.x+=b.vx*dt;b.y+=b.vy*dt;b.trail.push({x:b.x,y:b.y,a:1});if(b.trail.length>8)b.trail.shift();for(const t of b.trail)t.a-=dt*3;
      if(b.y<-20||b.y>H+20||b.x<-20||b.x>W+20)b.alive=false;});
    eBullets.forEach(b=>{b.life-=dt;if(b.life<=0){b.alive=false;return;}b.x+=b.vx*dt;b.y+=b.vy*dt;
      b.trail.push({x:b.x,y:b.y,a:1});if(b.trail.length>6)b.trail.shift();for(const t of b.trail)t.a-=dt*3;
      if(b.y<-20||b.y>H+20||b.x<-20||b.x>W+20)b.alive=false;});
    this.asteroidTimer-=dt;if(this.asteroidTimer<=0&&asteroids.count<MAX_ASTEROIDS){this.asteroidTimer=rnd(3,6);spawnAsteroid();}
    asteroids.forEach(a=>{a.x+=a.vx*dt;a.y+=a.vy*dt;a.rot+=a.spin*dt;if(a.flash>0)a.flash-=dt*5;if(a.y>H+a.size*2)a.alive=false;});
    powerups.forEach(pw=>{pw.y+=pw.vy*dt;pw.rot+=dt*2;pw.pulse+=dt*4;if(pw.y>H+30*SCALE)pw.alive=false;});
    particles.forEach(p2=>{p2.life-=dt;if(p2.life<=0){p2.alive=false;return;}p2.x+=p2.vx*dt;p2.y+=p2.vy*dt;p2.vx*=0.98;p2.vy*=0.98;p2.alpha=p2.life/p2.maxLife;if(p2.type===1)p2.size+=300*SCALE*dt;});
    dmgNums.forEach(d=>{d.life-=dt;if(d.life<=0){d.alive=false;return;}d.y+=d.vy*dt;d.vy*=0.95;});
    checkCollisions();pBullets.update();eBullets.update();enemies.update();asteroids.update();powerups.update();particles.update();dmgNums.update();effects.update(dt);
  }
};

// ================================================================
// MAIN LOOP
// ================================================================
let lastTime=0,accumulator=0;
function loop(ts){requestAnimationFrame(loop);if(!lastTime)lastTime=ts;let dt=(ts-lastTime)/1000;lastTime=ts;if(dt>0.1)dt=0.1;
  if(game.state==='loading'){game.loadingTimer+=dt;game.loadingProgress=clamp(game.loadingTimer/0.9,0,1);if(game.loadingProgress>=1){game.state='title';playables.ready();}}
  bg.update(dt);if(game.state==='gameover'&&game.goTimer>0)game.goTimer-=dt;
  if(game.state==='playing'&&!game.paused){accumulator+=dt;while(accumulator>=FIXED_DT){game.update(FIXED_DT);accumulator-=FIXED_DT;}}
  render();}
audio.muted=!!game.settings.soundMuted;audio.musicMuted=!!game.settings.musicMuted;
input.init();bg.init();requestAnimationFrame(loop);
