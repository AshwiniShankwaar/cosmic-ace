// ================================================================
// UI — HUD at TOP, pause button TOP-RIGHT
// ================================================================
const ui={
  buttons:[],settingsOpen:false,
  draw(){this.buttons=[];if(game.state==='loading'){this.drawLoading();return;}if(game.state==='title'){this.drawTitle();return;}if(game.state==='gameover'){this.drawGameOver();return;}if(game.state==='upgrade'){upgrades.draw();return;}this.drawHUD();if(game.paused)this.drawPause();},
  button(id,x,y,w,h,label,accent){this.buttons.push({id,x,y,w,h});ctx.fillStyle=accent||'rgba(40,80,140,0.86)';ctx.strokeStyle='rgba(130,210,255,0.75)';ctx.lineWidth=1.5*SCALE;roundRect(x,y,w,h,8*SCALE,true,true);ctx.fillStyle='#fff';ctx.font=`bold ${Math.min(17*SCALE,h*0.42)}px 'Segoe UI',sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,x+w/2,y+h/2);ctx.textBaseline='alphabetic';},
  handleTap(x,y){if(game.state==='loading')return true;for(const b of this.buttons){if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){audio.unlock();audio.uiClick();if(b.id==='start')game.startGame();if(b.id==='playAgain')game.restartGame();if(b.id==='settings')this.settingsOpen=true;if(b.id==='closeSettings')this.settingsOpen=false;if(b.id==='sound')game.toggleSound();if(b.id==='music')game.toggleMusic();if(b.id==='vibration')game.toggleVibration();if(b.id==='resetScore')game.resetHighScore();if(b.id==='pause')game.togglePause();if(b.id==='resume')game.togglePause();return true;}}if(game.state==='title'&&!this.settingsOpen){game.startGame();return true;}if(game.state==='gameover'&&game.goTimer<=0){game.restartGame();return true;}return false;},
  drawLoading(){bg.draw();ctx.fillStyle='rgba(0,0,0,0.42)';ctx.fillRect(0,0,W,H);ctx.textAlign='center';ctx.shadowBlur=24*SCALE;ctx.shadowColor='rgba(80,170,255,0.8)';ctx.fillStyle='#fff';ctx.font=`bold ${34*SCALE}px 'Segoe UI',sans-serif`;ctx.fillText('COSMIC ACE',CX,CY-48*SCALE);ctx.shadowBlur=12*SCALE;ctx.shadowColor='rgba(255,140,70,0.75)';ctx.fillStyle='#ffb24a';ctx.font=`bold ${17*SCALE}px 'Segoe UI',sans-serif`;ctx.fillText('ALIEN ASSAULT',CX,CY-15*SCALE);ctx.shadowBlur=0;const w=Math.min(W*0.62,280*SCALE),h=8*SCALE,x=CX-w/2,y=CY+32*SCALE;ctx.fillStyle='rgba(255,255,255,0.16)';roundRect(x,y,w,h,4*SCALE,true,false);ctx.fillStyle='#62d8ff';roundRect(x,y,w*game.loadingProgress,h,4*SCALE,true,false);ctx.fillStyle='#8faac6';ctx.font=`${10*SCALE}px 'Segoe UI',sans-serif`;ctx.fillText(`Loading ${Math.floor(game.loadingProgress*100)}%`,CX,y+24*SCALE);},
  drawTitle(){ctx.fillStyle='rgba(0,0,0,0.36)';ctx.fillRect(0,0,W,H);const pulse=0.5+Math.sin(performance.now()*0.003)*0.5;ctx.textAlign='center';ctx.shadowBlur=(22+18*pulse)*SCALE;ctx.shadowColor='rgba(50,170,255,0.85)';ctx.fillStyle='#fff';ctx.font=`bold ${Math.min(44*SCALE,W*0.12)}px 'Segoe UI',sans-serif`;ctx.fillText('COSMIC ACE',CX,H*0.22);ctx.shadowBlur=18*SCALE;ctx.shadowColor='rgba(255,115,50,0.72)';ctx.font=`bold ${Math.min(22*SCALE,W*0.06)}px 'Segoe UI',sans-serif`;ctx.fillStyle='#ffa040';ctx.fillText('ALIEN ASSAULT',CX,H*0.22+34*SCALE);ctx.shadowBlur=0;ctx.font=`${12*SCALE}px 'Segoe UI',sans-serif`;ctx.fillStyle='#9db5d6';ctx.fillText(`Best Score ${game.stats.highScore.toLocaleString()} | Best Combo ${game.stats.bestCombo}`,CX,H*0.22+60*SCALE);const bw=Math.min(230*SCALE,W*0.72),bh=48*SCALE;this.button('start',CX-bw/2,CY+10*SCALE,bw,bh,'TAP TO START','rgba(24,112,176,0.92)');this.button('settings',CX-bw/2,CY+70*SCALE,bw*0.48,36*SCALE,'Settings','rgba(50,62,92,0.9)');this.button('sound',CX+bw*0.02,CY+70*SCALE,bw*0.48,36*SCALE,audio.muted?'Sound Off':'Sound On','rgba(50,62,92,0.9)');ctx.font=`${10*SCALE}px 'Segoe UI',sans-serif`;ctx.fillStyle='#6f839c';ctx.fillText(`v${GAME_VERSION}`,CX,H-46*SCALE);ctx.fillText('Credits: Cosmic Ace production build',CX,H-26*SCALE);if(this.settingsOpen)this.drawSettings();},
  drawGameOver(){const fade=1-Math.max(0,game.goTimer);ctx.fillStyle=`rgba(0,0,0,${0.62+fade*0.16})`;ctx.fillRect(0,0,W,H);ctx.shadowBlur=20*SCALE;ctx.shadowColor='rgba(255,70,60,0.7)';ctx.fillStyle='#ff5950';ctx.font=`bold ${34*SCALE}px 'Segoe UI',sans-serif`;ctx.textAlign='center';ctx.fillText('GAME OVER',CX,H*0.2);ctx.shadowBlur=0;ctx.font=`bold ${22*SCALE}px 'Segoe UI',sans-serif`;ctx.fillStyle='#fff';ctx.fillText(`Final Score ${Math.floor(game.score).toLocaleString()}`,CX,H*0.2+42*SCALE);ctx.font=`${13*SCALE}px 'Segoe UI',sans-serif`;ctx.fillStyle='#c7d4e8';const lines=[`Highest Combo: ${player.maxCombo}`,`Enemies Destroyed: ${player.totalKills}`,`Wave Reached: Level ${game.level}, Wave ${waves.current}`,`Bosses Defeated: ${game.runBossesDefeated}`];lines.forEach((line,i)=>ctx.fillText(line,CX,CY-20*SCALE+i*23*SCALE));if(game.goTimer<=0)this.button('playAgain',CX-Math.min(220*SCALE,W*0.68)/2,CY+92*SCALE,Math.min(220*SCALE,W*0.68),46*SCALE,'PLAY AGAIN','rgba(170,54,66,0.92)');},
  drawSettings(){const panelW=Math.min(310*SCALE,W*0.86),panelH=270*SCALE,x=CX-panelW/2,y=CY-panelH/2;ctx.fillStyle='rgba(3,8,20,0.92)';roundRect(x,y,panelW,panelH,8*SCALE,true,false);ctx.strokeStyle='rgba(110,210,255,0.65)';ctx.lineWidth=1.5*SCALE;roundRect(x,y,panelW,panelH,8*SCALE,false,true);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font=`bold ${20*SCALE}px 'Segoe UI',sans-serif`;ctx.fillText('SETTINGS',CX,y+34*SCALE);const bw=panelW-48*SCALE,bh=36*SCALE,bx=x+24*SCALE;this.button('sound',bx,y+58*SCALE,bw,bh,audio.muted?'Sound Off':'Sound On','rgba(42,68,100,0.92)');this.button('music',bx,y+102*SCALE,bw,bh,audio.musicMuted?'Music Off':'Music On','rgba(42,68,100,0.92)');this.button('vibration',bx,y+146*SCALE,bw,bh,game.settings.vibration?'Vibration On':'Vibration Off','rgba(42,68,100,0.92)');this.button('resetScore',bx,y+190*SCALE,bw,bh,'Reset High Score','rgba(92,54,62,0.92)');this.button('closeSettings',CX-56*SCALE,y+232*SCALE,112*SCALE,30*SCALE,'Close','rgba(42,52,72,0.92)');},  drawHUD(){
    const p=10*SCALE,bw=120*SCALE,bh=11*SCALE;
    // === TOP-LEFT: HP + Shield ===
    ctx.fillStyle='rgba(0,0,0,0.45)';roundRect(p,p,bw+4*SCALE,bh+4*SCALE,3*SCALE,true,false);
    const hpP=player.hp/player.maxHp;
    const hG=ctx.createLinearGradient(p+2*SCALE,0,p+2*SCALE+bw*hpP,0);
    hG.addColorStop(0,hpP>0.3?'#2a2':'#a22');hG.addColorStop(1,hpP>0.3?'#4f4':'#f44');
    ctx.fillStyle=hG;roundRect(p+2*SCALE,p+2*SCALE,bw*hpP,bh,2*SCALE,true,false);
    ctx.font=`bold ${9*SCALE}px 'Segoe UI',sans-serif`;ctx.fillStyle='#fff';ctx.textAlign='left';
    ctx.fillText(`HP ${Math.ceil(player.hp)}/${player.maxHp}`,p+5*SCALE,p+bh);
    if(player.maxShield>0||player.shieldHits>0){const sy=p+bh+7*SCALE;
      ctx.fillStyle='rgba(0,0,0,0.45)';roundRect(p,sy,bw+4*SCALE,bh*0.7+4*SCALE,3*SCALE,true,false);
      const sP=player.shieldHits>0?1:player.shield/player.maxShield;
      ctx.fillStyle='rgba(80,160,255,0.8)';roundRect(p+2*SCALE,sy+2*SCALE,bw*sP,bh*0.7,2*SCALE,true,false);
      ctx.font=`${8*SCALE}px 'Segoe UI',sans-serif`;
      ctx.fillText(player.shieldHits>0?`🛡 ${player.shieldHits} hits`:`🛡 ${Math.ceil(player.shield)}`,p+5*SCALE,sy+bh*0.7+1*SCALE);}
    // === TOP-CENTER: Score ===
    ctx.textAlign='center';ctx.font=`bold ${16*SCALE}px 'Segoe UI',sans-serif`;ctx.fillStyle='#fff';
    ctx.fillText(game.score.toLocaleString(),CX,p+14*SCALE);
    ctx.font=`${9*SCALE}px 'Segoe UI',sans-serif`;ctx.fillStyle='#89a';
    ctx.fillText(`LV${game.level} W${waves.current}/${waves.total} WPN${player.weaponLevel}`,CX,p+27*SCALE);
    // Kill counter & next reward
    const nextReward=10-player.totalKills%10;
    ctx.fillStyle='#ffa040';ctx.fillText(`Kills: ${player.totalKills} | Reward in ${nextReward}`,CX,p+39*SCALE);
    // === TOP-RIGHT: Pause button ===
    this.button('pause',W-48*SCALE,p,38*SCALE,32*SCALE,'II','rgba(255,255,255,0.15)');
    // === COMBO (mid screen) ===
    if(player.combo>=5){ctx.textAlign='center';const cs=Math.min(26,13+player.combo*0.3)*SCALE;
      ctx.font=`bold ${cs}px 'Segoe UI',sans-serif`;const ch2=(performance.now()*0.3)%360;
      ctx.fillStyle=hsl(ch2,80,60);ctx.shadowBlur=10*SCALE;ctx.shadowColor=hsl(ch2,80,50,0.5);
      ctx.fillText(`${player.combo}x COMBO!`,CX,H*0.14);ctx.shadowBlur=0;
      ctx.font=`${10*SCALE}px 'Segoe UI',sans-serif`;ctx.fillStyle='#ff8';
      ctx.fillText(`+${Math.floor((game.comboMult-1)*100)}% Score`,CX,H*0.14+cs);}
    // Reward flash
    if(game.rewardFlash>0){ctx.textAlign='center';ctx.font=`bold ${22*SCALE}px 'Segoe UI',sans-serif`;
      ctx.shadowBlur=15*SCALE;ctx.shadowColor='rgba(255,200,0,0.8)';
      ctx.fillStyle=`rgba(255,220,50,${Math.min(1,game.rewardFlash)})`;
      ctx.fillText(game.rewardText,CX,H*0.25);ctx.shadowBlur=0;}
    // Boss HP + Shield
    if(boss.alive&&boss.active){const bx=W*0.12,by=p+48*SCALE,bbw=W*0.76,bbh=9*SCALE;
      // HP bar
      ctx.fillStyle='rgba(0,0,0,0.5)';roundRect(bx-2*SCALE,by-2*SCALE,bbw+4*SCALE,bbh+4*SCALE,3*SCALE,true,false);
      const bP=boss.hp/boss.maxHp;const bG=ctx.createLinearGradient(bx,0,bx+bbw*bP,0);
      bG.addColorStop(0,'#a22');bG.addColorStop(1,'#f44');ctx.fillStyle=bG;roundRect(bx,by,bbw*bP,bbh,2*SCALE,true,false);
      // Shield bar (below HP)
      if(boss.maxShield>0){const sy=by+bbh+4*SCALE;
        ctx.fillStyle='rgba(0,0,0,0.4)';roundRect(bx-2*SCALE,sy-1*SCALE,bbw+4*SCALE,6*SCALE,2*SCALE,true,false);
        const sP=boss.shield/boss.maxShield;
        ctx.fillStyle='rgba(80,160,255,0.7)';roundRect(bx,sy,bbw*sP,4*SCALE,1*SCALE,true,false);}
      ctx.textAlign='center';ctx.font=`bold ${10*SCALE}px 'Segoe UI',sans-serif`;ctx.fillStyle='#fff';
      const bn={destroyer:'ALIEN DESTROYER',cruiser:'VOID CRUISER',titan:'BIO-MECH TITAN',mothership:'QUANTUM MOTHERSHIP',queen:'ANCIENT HIVE QUEEN'};
      let bossLabel=bn[boss.type]||'BOSS';
      if(boss.phase>=2)bossLabel+=' — REGEN';if(boss.shield>0)bossLabel+=' 🛡';
      ctx.fillText(bossLabel,CX,by-3*SCALE);}
    // Powerup timers (bottom-left, safe area)
    const timers=[];
    if(player.rapidTimer>0)timers.push({t:player.rapidTimer,l:'⚡Rapid',c:'#ff0'});
    if(player.doubleDmgTimer>0)timers.push({t:player.doubleDmgTimer,l:'💥2×DMG',c:'#f44'});
    if(player.magnetTimer>0)timers.push({t:player.magnetTimer,l:'🧲Magnet',c:'#c6f'});
    if(player.freezeTimer>0)timers.push({t:player.freezeTimer,l:'❄Freeze',c:'#4ff'});
    if(player.invincibleTimer>0)timers.push({t:player.invincibleTimer,l:'⭐Star',c:'#fff'});
    if(subShips.length>0)timers.push({t:subShips[0].life,l:'⚔Wingmen',c:'#ffa040'});
    ctx.textAlign='left';ctx.font=`${9*SCALE}px 'Segoe UI',sans-serif`;
    timers.forEach((ti,i)=>{ctx.fillStyle=ti.c;ctx.fillText(`${ti.l} ${ti.t.toFixed(1)}s`,p,H-player.size*SCALE*2.5-(timers.length-1-i)*14*SCALE);});
    // Wave announcement
    if(waves.waveDelay>0.5&&waves.current<waves.total&&!boss.alive&&enemies.count===0){
      ctx.textAlign='center';ctx.font=`bold ${20*SCALE}px 'Segoe UI',sans-serif`;
      ctx.fillStyle=`rgba(255,255,255,${Math.min(1,waves.waveDelay)})`;ctx.fillText(`WAVE ${waves.current+1}`,CX,CY);}
    if(boss.alive&&!boss.active){ctx.textAlign='center';ctx.font=`bold ${24*SCALE}px 'Segoe UI',sans-serif`;
      ctx.shadowBlur=15*SCALE;ctx.shadowColor='rgba(255,50,0,0.7)';ctx.fillStyle='#f44';
      ctx.fillText('⚠ WARNING ⚠',CX,CY-20*SCALE);ctx.font=`bold ${16*SCALE}px 'Segoe UI',sans-serif`;
      ctx.fillStyle='#fa4';ctx.fillText('BOSS APPROACHING',CX,CY+12*SCALE);ctx.shadowBlur=0;}
    // Enemy HP bars
    enemies.forEach(e=>{if(!e.alive)return;const es=e.size*SCALE;const hp=e.hp/e.maxHp;if(hp>=1)return;
      const bw2=es*1.2,bh2=3*SCALE;ctx.fillStyle='rgba(0,0,0,0.5)';ctx.fillRect(e.x-bw2/2,e.y-es*0.8,bw2,bh2);
      ctx.fillStyle=hp>0.5?'#4f4':hp>0.25?'#fa4':'#f44';ctx.fillRect(e.x-bw2/2,e.y-es*0.8,bw2*hp,bh2);});
  },
  drawPause(){ctx.fillStyle='rgba(0,0,0,0.68)';ctx.fillRect(0,0,W,H);ctx.textAlign='center';ctx.font=`bold ${30*SCALE}px 'Segoe UI',sans-serif`;ctx.fillStyle='#fff';ctx.fillText('PAUSED',CX,CY-62*SCALE);this.button('resume',CX-105*SCALE,CY-30*SCALE,210*SCALE,42*SCALE,'RESUME','rgba(24,112,176,0.92)');this.button('settings',CX-105*SCALE,CY+24*SCALE,210*SCALE,38*SCALE,'Settings','rgba(50,62,92,0.92)');if(this.settingsOpen)this.drawSettings();}
};

// ================================================================
// RENDERING
// ================================================================
function drawBullet(b){ctx.save();
  for(let i=0;i<b.trail.length;i++){const t=b.trail[i];if(t.a<=0)continue;ctx.globalAlpha=t.a*0.4;ctx.fillStyle=hsl(b.hue,80,60);
    ctx.beginPath();ctx.arc(t.x,t.y,b.size*0.5*(i/b.trail.length),0,TAU);ctx.fill();}
  ctx.globalAlpha=1;ctx.shadowBlur=b.size*3;ctx.shadowColor=hsl(b.hue,90,60);
  if(b.type===5){ctx.fillStyle=hsl(b.hue,90,70);ctx.fillRect(b.x-b.size*0.3,b.y-b.size*2,b.size*0.6,b.size*4);
  }else if(b.type===6){ctx.fillStyle=hsl(b.hue,80,60);ctx.beginPath();ctx.arc(b.x,b.y,b.size,0,TAU);ctx.fill();
    ctx.fillStyle=hsl(b.hue,60,80);ctx.beginPath();ctx.arc(b.x,b.y,b.size*0.5,0,TAU);ctx.fill();
  }else if(b.type===4){ctx.strokeStyle=hsl(b.hue,80,60,0.7);ctx.lineWidth=b.size;ctx.beginPath();ctx.arc(b.x,b.y,b.size*2,0,PI);ctx.stroke();
  }else{ctx.fillStyle=hsl(b.hue,90,70);ctx.beginPath();ctx.arc(b.x,b.y,b.size,0,TAU);ctx.fill();
    ctx.fillStyle=hsl(b.hue,50,90);ctx.beginPath();ctx.arc(b.x,b.y,b.size*0.4,0,TAU);ctx.fill();}
  ctx.shadowBlur=0;ctx.restore();}
function drawAsteroid(a){ctx.save();ctx.translate(a.x,a.y);ctx.rotate(a.rot);
  ctx.fillStyle='#554';ctx.strokeStyle='#776';ctx.lineWidth=1.5*SCALE;ctx.beginPath();
  for(let i=0;i<a.verts.length;i++){const v=a.verts[i];const px=Math.cos(v.a)*v.r,py=Math.sin(v.a)*v.r;i===0?ctx.moveTo(px,py):ctx.lineTo(px,py);}
  ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='rgba(30,30,20,0.4)';ctx.beginPath();ctx.arc(a.size*0.2,-a.size*0.1,a.size*0.15,0,TAU);ctx.fill();
  if(a.flash>0){ctx.globalAlpha=a.flash;ctx.fillStyle='#fff';ctx.beginPath();
    for(let i=0;i<a.verts.length;i++){const v=a.verts[i];const px=Math.cos(v.a)*v.r,py=Math.sin(v.a)*v.r;i===0?ctx.moveTo(px,py):ctx.lineTo(px,py);}
    ctx.closePath();ctx.fill();ctx.globalAlpha=1;}ctx.restore();}
function drawPU(pw){ctx.save();ctx.translate(pw.x,pw.y);const s=pw.isReward?18*SCALE:14*SCALE;const pulse=1+Math.sin(pw.pulse)*0.15;
  const col=PU_COLORS[pw.type]||[255,255,255];
  ctx.shadowBlur=s*(pw.isReward?1.5:1);ctx.shadowColor=`rgb(${col[0]},${col[1]},${col[2]})`;
  // Reward = bigger golden ring
  if(pw.isReward){ctx.strokeStyle=`rgba(255,220,50,${0.5+Math.sin(pw.pulse)*0.3})`;ctx.lineWidth=2*SCALE;
    ctx.beginPath();ctx.arc(0,0,s*1.3*pulse,0,TAU);ctx.stroke();}
  ctx.fillStyle=`rgba(${col[0]},${col[1]},${col[2]},0.3)`;ctx.beginPath();ctx.arc(0,0,s*pulse,0,TAU);ctx.fill();
  ctx.fillStyle=`rgb(${col[0]},${col[1]},${col[2]})`;ctx.beginPath();ctx.arc(0,0,s*0.6*pulse,0,TAU);ctx.fill();
  ctx.fillStyle='#fff';ctx.font=`${(pw.isReward?12:10)*SCALE}px 'Segoe UI Emoji','Segoe UI',sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(PU_ICONS[pw.type]||'?',0,1*SCALE);
  if(pw.isReward){ctx.fillStyle='rgba(255,255,255,0.8)';ctx.font=`bold ${7*SCALE}px 'Segoe UI',sans-serif`;ctx.fillText('REWARD',0,s*0.9);}
  ctx.shadowBlur=0;ctx.restore();}
function render(){
  ctx.save();ctx.translate(effects.shakeX,effects.shakeY);bg.draw();
  asteroids.forEach(a=>drawAsteroid(a));powerups.forEach(pw=>drawPU(pw));
  eBullets.forEach(b=>drawBullet(b));
  enemies.forEach(e=>{if(e.alive)drawEnemyShip(e.x,e.y,e.size,e.type,Math.max(0,e.flash),e.angle);});
  boss.draw();pBullets.forEach(b=>drawBullet(b));player.draw();
  particles.forEach(p2=>{if(!p2.alive)return;ctx.globalAlpha=p2.alpha;
    if(p2.type===1){ctx.strokeStyle=`rgba(${p2.r},${p2.g},${p2.b},${p2.alpha*0.5})`;ctx.lineWidth=2*SCALE;ctx.beginPath();ctx.arc(p2.x,p2.y,p2.size,0,TAU);ctx.stroke();
    }else{ctx.fillStyle=`rgb(${clamp(p2.r,0,255)|0},${clamp(p2.g,0,255)|0},${clamp(p2.b,0,255)|0})`;ctx.shadowBlur=p2.size;ctx.shadowColor=ctx.fillStyle;ctx.beginPath();ctx.arc(p2.x,p2.y,p2.size*p2.alpha,0,TAU);ctx.fill();}});
  ctx.globalAlpha=1;ctx.shadowBlur=0;
  dmgNums.forEach(d=>{if(!d.alive)return;ctx.globalAlpha=d.life/d.maxLife;ctx.font=`bold ${d.size}px 'Segoe UI',sans-serif`;ctx.textAlign='center';
    if(d.crit){ctx.strokeStyle='#a00';ctx.lineWidth=2*SCALE;ctx.strokeText(d.text,d.x,d.y);}ctx.fillStyle=d.color;ctx.fillText(d.text,d.x,d.y);});
  ctx.globalAlpha=1;ctx.restore();
  if(effects.flashAlpha>0){ctx.fillStyle=`rgba(255,255,255,${effects.flashAlpha})`;ctx.fillRect(0,0,W,H);}
  ui.draw();
}
