// --- POWERUP ---
const PU_TYPES=['health','shield','rapid','doubleDmg','magnet','freeze','bomb','invincible','drone','subShips'];
const PU_COLORS={health:[0,255,100],shield:[100,200,255],rapid:[255,255,0],doubleDmg:[255,50,50],magnet:[200,100,255],freeze:[100,255,255],bomb:[255,150,0],invincible:[255,255,255],drone:[50,200,50],subShips:[255,200,50]};
const PU_ICONS={health:'♥',shield:'🛡',rapid:'⚡',doubleDmg:'2×',magnet:'M',freeze:'❄',bomb:'💣',invincible:'⭐',drone:'D',subShips:'⚔'};
const PU_LABELS={health:'HP Restore',shield:'Shield',rapid:'Rapid Fire',doubleDmg:'2× Damage',magnet:'Magnet',freeze:'Freeze',bomb:'Bomb',invincible:'Invincible',drone:'Drone',subShips:'Wingmen'};
function mkPU(){return{alive:false,x:0,y:0,vy:0,type:'health',rot:0,pulse:0,isReward:false};}
const powerups=new Pool(mkPU,MAX_POWERUPS);
function spawnPowerup(x,y,t){const p=powerups.get();p.x=x;p.y=y;p.vy=45*SCALE;p.rot=0;p.pulse=0;
  p.type=t||PU_TYPES[rndInt(0,PU_TYPES.length-1)];p.isReward=false;}

// === KILL-10 REWARD SYSTEM ===
const REWARD_TYPES=['doubleDmg','shield','subShips','rapid','invincible'];
const REWARD_LABELS={doubleDmg:'2× BULLETS 15s',shield:'SHIELD 5 HITS',subShips:'WINGMEN 20s',rapid:'RAPID FIRE 12s',invincible:'INVINCIBLE 8s'};
function spawnReward(x,y){
  const p=powerups.get();p.x=x;p.y=y;p.vy=35*SCALE;p.rot=0;p.pulse=0;
  p.type=REWARD_TYPES[rndInt(0,REWARD_TYPES.length-1)];p.isReward=true;
}

// --- DRONES & SUB SHIPS ---
const drones=[];
function spawnDrone(){drones.push({x:player.x,y:player.y,angle:drones.length*PI,fireTimer:0,orbitDist:50*SCALE,isSub:false});}
const subShips=[];
function spawnSubShip(){
  const side=subShips.length%2===0?-1:1;
  subShips.push({x:player.x+side*40*SCALE,y:player.y+15*SCALE,side:side,fireTimer:0,life:20});
}

// --- UPGRADES ---
const upgrades={
  options:[],showing:false,
  generate(){const all=[
    {name:'+20% Damage',icon:'⚔',apply(){player.dmgMult*=1.2;}},{name:'+15% Fire Rate',icon:'⚡',apply(){player.fireRate*=1.15;}},
    {name:'+30 Max HP',icon:'♥',apply(){player.maxHp+=30;player.hp=Math.min(player.hp+30,player.maxHp);}},
    {name:'Shield +25',icon:'🛡',apply(){player.maxShield+=25;player.shield=Math.min(player.shield+25,player.maxShield);}},
    {name:'Weapon Up',icon:'🔫',apply(){player.weaponLevel=Math.min(player.weaponLevel+1,8);}},
    {name:'Drone',icon:'🤖',apply(){if(drones.length<3)spawnDrone();}},
    {name:'Full Heal',icon:'💚',apply(){player.hp=player.maxHp;}},{name:'Full Shield',icon:'🔷',apply(){player.shield=player.maxShield;}},
  ];for(let i=all.length-1;i>0;i--){const j=rndInt(0,i);[all[i],all[j]]=[all[j],all[i]];}this.options=all.slice(0,3);this.showing=true;},
  select(i){if(i>=0&&i<this.options.length){audio.uiClick();this.options[i].apply();this.showing=false;game.nextLevel();}},
  draw(){if(!this.showing)return;
    ctx.fillStyle='rgba(0,0,0,0.75)';ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#fff';ctx.font=`bold ${28*SCALE}px 'Segoe UI',sans-serif`;ctx.textAlign='center';
    ctx.fillText('CHOOSE UPGRADE',CX,H*0.18);
    ctx.font=`${15*SCALE}px 'Segoe UI',sans-serif`;ctx.fillStyle='#aaa';
    ctx.fillText(`Level ${game.level} Complete! Ship upgraded!`,CX,H*0.18+28*SCALE);
    const cw=W*0.26,ch=H*0.22,gap=W*0.04;const tw=cw*3+gap*2;const sx=CX-tw/2+cw/2;const cy=CY;
    this.options.forEach((o,i)=>{const cx=sx+i*(cw+gap);
      ctx.fillStyle='rgba(30,40,70,0.9)';ctx.strokeStyle='rgba(100,150,255,0.5)';ctx.lineWidth=2*SCALE;
      roundRect(cx-cw/2,cy-ch/2,cw,ch,10*SCALE,true,true);
      ctx.font=`${36*SCALE}px 'Segoe UI Emoji','Segoe UI',sans-serif`;ctx.fillStyle='#fff';ctx.textAlign='center';ctx.fillText(o.icon,cx,cy-ch*0.05);
      ctx.font=`bold ${13*SCALE}px 'Segoe UI',sans-serif`;ctx.fillStyle='#cde';ctx.fillText(o.name,cx,cy+ch*0.22);
      ctx.font=`${10*SCALE}px 'Segoe UI',sans-serif`;ctx.fillStyle='#89a';ctx.fillText('TAP',cx,cy+ch*0.38);});
    input.tapCB=(tx,ty)=>{this.options.forEach((o,i)=>{const cx=sx+i*(cw+gap);
      if(tx>cx-cw/2&&tx<cx+cw/2&&ty>cy-ch/2&&ty<cy+ch/2)this.select(i);});};}
};
function roundRect(x,y,w,h,r,f,s){ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();if(f)ctx.fill();if(s)ctx.stroke();}
