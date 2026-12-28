// The Bronze Gates. World units are pixels at 1000 × 480, feet on y=370.
export const phases=['The Awakening','Three Heads','The Pursuit','The First Bloom'];
const patterns=['bite','venom','roar'];
export const seeds=[435,146,558];
export function trial(level,echo=false,phase=0){
 const rank=echo?3:Math.max(0,['story','classic','heroic'].indexOf(level));
 const health=[8,6,5,5][rank];
 const b={level,echo,rank,phase,health,life:health,lamp:100,time:0,x:110,y:0,vy:0,mode:'ready',facing:1,
  stride:0,crouch:0,hurt:0,flash:0,bloom:0,hit:false,cast:0,fall:0,progress:0,elapsed:0,attack:'',cycles:0};
 resetStage(b);
 return b;
}
function resetStage(b){
 const chase=b.phase===2;
 b.x=chase?305:115;b.y=b.vy=b.fall=b.crouch=b.elapsed=b.progress=b.cast=b.flash=b.cycles=b.hurt=b.bloom=0;
 b.root=false;b.lamp=100;b.life=b.health;b.attack='';b.facing=1;b.hit=false;
 b.speed=chase?198+20*b.rank:239;
 b.end=chase?(b.echo?3550:2890):1680;
 b.gaps=(chase?[780,1590,2350,...(b.echo?[3100]:[])]:[445,865,1300]).map((x,i)=>({x,width:86+i*4,drop:0}));
 b.ruins=chase?[560,1205,1945,2670].map((x,i)=>({x,high:i%2===0,passed:false})):[];
 b.lead=1.48-.16*b.rank;
 b.next=b.phase===1?.65:b.phase===3?1.65:1.32;
 b.camera=0;b.floorStart=56;
}
export function action(b,key){
 if(key==='start'&&b.mode==='ready'){b.mode='run';return true;}
 if(b.mode!=='run'||b.fall)return false;
 if(key==='jump'&&b.y===0&&!b.vy){
   b.vy=525;b.crouch=0;return true;
 }
 if(key!=='throw'||b.cast>0)return false;
 if(b.phase===3&&b.root&&(!b.attack||b.hit)&&Math.abs(b.x-seeds[b.progress])<43&&b.y===0){
   b.root=false;b.bloom=1;b.progress++;b.cast=.36;b.lamp=Math.min(100,b.lamp+20);
   if(b.progress===3){b.mode='dawn';b.elapsed=0;b.attack='';}
   return true;
 }
 b.cast=.68;b.flash=.42;
 return true;
}
function hurt(b,cue,fall=false){
 if(b.hurt>0&&!fall)return;
 b.life--;b.hurt=1;b.lamp=Math.max(0,b.lamp-12);cue('duel-wound');
 if(b.life<=0||b.lamp===0)b.mode='lost';
}
function pass(b,cue,checkpoint){
 b.phase++;resetStage(b);b.mode='rise';cue('relic');checkpoint(b.phase);
}
export function tick(b,dt,keys={},cue=()=>{},checkpoint=()=>{}){
 while(dt>1e-7&&['run','rise','dawn'].includes(b.mode)){
   const d=Math.min(1/90,dt);dt-=d;
   b.time+=d;b.elapsed+=d;
   if(b.mode==='rise'){
     if(b.elapsed>1.55){b.mode='run';b.elapsed=0;}
     continue;
   }
   if(b.mode==='dawn'){
     if(b.elapsed>3.7){b.mode='won';cue('relic');}
     continue;
   }
   advance(b,d,keys,cue,checkpoint);
 }
}
function advance(b,dt,keys,cue,checkpoint){
 const chase=b.phase===2,road=chase||b.phase===0;
 for(const key of ['hurt','cast','flash','bloom'])b[key]=Math.max(0,b[key]-dt);
 b.lamp=Math.max(0,b.lamp-dt*(1.85+b.rank*.55));
 if(!b.lamp){b.mode='lost';cue('duel-wound');return;}
 if(b.fall){
   b.fall-=dt;b.y-=dt*370;
   if(b.fall<=0){b.fall=b.y=b.vy=0;b.x=b.reset;b.hurt=1;}
   return;
 }
 const move=Number(!!keys.right)-Number(!!keys.left);
 const duck=!!keys.duck&&!b.vy;
 b.crouch+=Math.min(1,dt*22)*(Number(duck)-b.crouch);
 const speed=chase?b.speed:move*b.speed*(duck?.5:1);
 if(speed)b.facing=Math.sign(speed);
 b.x=Math.max(b.floorStart||56,Math.min(road?b.end:588,b.x+dt*speed));
 b.stride+=Math.abs(speed)*dt*.037;
 b.walk=!!speed;
 b.vy-=dt*1200;b.y=Math.max(0,b.y+b.vy*dt);
 if(!b.y)b.vy=0;
 if(road){
   b.camera=Math.max(0,b.x-(chase?305:260));
   for(const gap of b.gaps){
     if(b.x>gap.x+gap.width){
       if(!gap.drop)cue('duel-crash');
       b.floorStart=gap.x+gap.width;
       gap.drop=Math.min(1,gap.drop+dt*2);
     }
     if(!b.y&&b.x>gap.x&&b.x<gap.x+gap.width){
       b.reset=gap.x-138;b.fall=.44;hurt(b,cue,true);return;
     }
   }
   for(const r of b.ruins)if(!r.passed&&b.x>=r.x){
     r.passed=true;if(r.high)cue('duel-crash');
     if(r.high?!duck:b.y<60)hurt(b,cue);
     else{b.lamp=Math.min(100,b.lamp+8);cue('duel-swing');}
   }
   if(b.x>=b.end)return pass(b,cue,checkpoint);
 }
 if(chase)return;
 if(!b.attack){
   if(b.elapsed<b.next)return;
   const sequence=b.phase===0?['claw','snap']:b.phase===1?(b.echo?['roar','bite','venom','roar','venom','bite']:patterns):['roar','venom','bite'];
   b.attack=sequence[(b.phase===1?b.progress:b.cycles)%sequence.length];
   b.target=b.x;b.left=b.lead;b.hit=false;b.cycles++;
   cue(b.attack==='venom'?'duel-hiss':b.attack==='roar'?'duel-roar':'duel-growl');
 }
 b.left-=dt;
 if(!b.hit&&b.left<=0){
   b.hit=true;
   const safe=b.attack==='venom'?duck:b.attack==='roar'?b.flash>0:b.attack==='bite'?b.y>58:Math.abs(b.x-b.target)>85||b.y>58;
   b.parried=safe;
   if(!safe)hurt(b,cue);
   else{
     if(b.phase===1)b.progress++;
     if(b.phase===3)b.root=true;
     b.lamp=Math.min(100,b.lamp+16);
     cue(b.phase===1||b.attack==='roar'?'duel-chains':'duel-block');
   }
 }
 if(b.left<-.51){
   b.attack='';
   if(b.phase===1&&b.progress===(b.echo?6:3))return pass(b,cue,checkpoint);
   b.next=b.elapsed+(b.phase===3?1.35:.46);
 }
}
export function obstacle(b){
 const gap=b.gaps.find(g=>g.x+g.width>b.x);
 const ruin=b.ruins.find(r=>!r.passed);
 return ruin&&(!gap||ruin.x<gap.x)?ruin:gap;
}
export function guide(b){
 if(b.mode!=='run'||b.fall)return '';
 if(b.phase===0||b.phase===2){
   const next=obstacle(b);
   if(next&&next.x-b.x<b.speed*(next.high?.52:.32)){
     if(next.high)return 'duck';
     if(!b.y&&next.x>=b.x)return 'jump';
   }
   return b.phase===0?'right':'';
 }
 if(b.attack&&!b.hit){
   if(b.attack==='venom')return 'duck';
   if(b.left<=(b.attack==='roar'?.36:.49))return b.attack==='roar'?'throw':'jump';
 }
 if(b.phase===3){
   const delta=seeds[b.progress]-b.x;
   if(Math.abs(delta)>35)return delta>0?'right':'left';
   if(b.root&&!b.y&&b.cast===0&&(!b.attack||b.hit))return 'throw';
 }
 return '';
}
export function order(b){
 const title=['I','II','III','IV'][b.phase]+' · '+phases[b.phase];
 if(b.mode==='won')return 'The guardian bows · The gate opens';
 if(b.mode==='lost')return b.lamp?'The hound caught you':'The lantern went dark';
 if(b.mode==='dawn')return 'Persephone  ·  “Easy, old friend. I know the way home.”';
 if(b.mode!=='run')return title;
 if(b.phase===1&&b.hit&&b.parried)return 'Chain shattered · '+b.progress+' / '+(b.echo?6:3);
 if(b.fall)return 'The ledge gave way!';
 if(b.hurt>.55)return 'Struck!  ·  Guard your flame';
 const k=guide(b);
 if(b.phase===0||b.phase===2){
   if(k==='jump')return 'Jump now · Q';
   if(k==='duck')return 'Duck under the arch · Hold S';
   if(b.phase===2)return 'III · Auto-run  ·  Duck arches, jump rubble';
   return b.attack&&!b.hit?'Keep moving! Leave the red mark':'I · Run right and jump the gaps';
 }
 if(b.attack&&!b.hit){
   if(b.attack==='venom')return 'Green jaws · Hold S under the venom';
   if(b.attack==='roar')return b.flash&&b.left<.36?'Raise the light!':k==='throw'?'Flash now · Space':'Golden jaws · Wait for the roar';
   return k==='jump'?'Jump the bite · Q':'Red jaws · Wait for the bite';
 }
 if(b.phase===1)return 'II · Break the chains  ·  '+b.progress+' / '+(b.echo?6:3);
 return 'IV · '+(k==='throw'?'Bloom here · Space':k==='left'?'Reach the seed ◀':k==='right'?'Reach the seed ▶':'Defend to wake the seed')+'  ·  '+b.progress+' / 3';
}
