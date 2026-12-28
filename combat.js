import {initialValor,ready,answer,guardDamage} from './valor.js?v=20261228-guardian1';
import {storm,tickStorm,strikeStorm} from './typhon.js?v=20261228-guardian1';
import {walkable} from './island.js?v=20261228-guardian1';

export const trials={
 story:{name:'Story',warning:1.55,opening:1.45,action:1.16,parry:.14,marks:-1},
 classic:{name:'Classic',warning:1,opening:1,action:1,parry:0,marks:0},
 heroic:{name:'Heroic',warning:.78,opening:.8,action:.9,parry:-.055,marks:1}
};
export function beginEncounter(kind, center, level='classic') {
  const transient={...initialValor(),trial:trials[level]||trials.classic,trail:[],pattern:0,stun:0,pulse:0,glow:0,impacts:[],sample:0};
  if(kind==='typhon')return storm(center,transient);
  if(kind==='boar')return {
    ...transient,kind,home:center,x:center.x,z:center.z,hp:3,max:3,name:'Bronze Boar',
    phase:1,mode:'arrival',timer:1.5,cycle:0,hint:'Lure its charge through a pillar',marks:[],flash:0,
    pillars:[[-3,1],[0,-3],[3,2]].map(([x,z])=>({x:center.x+x,z:center.z+z}))
  };
  if(kind==='kronos')return {
    ...transient,kind,home:center,x:center.x,z:center.z,hp:15,max:15,name:'Cronus',
    phase:1,mode:'arrival',timer:1.8,cycle:0,hint:'The king raises his sickle',marks:[],flash:0
  };
  return {
    ...transient,kind, x:center.x, z:center.z, home:center, hp:8, max:8,
    pillars:[-1,1].map(i=>({x:center.x+4*i,z:center.z+2})),
    name:'Ouranos', phase:1, mode:'arrival', timer:1.5, cycle:0,
    hint:'Sky descends · Shelter by a gold column', marks:[], flash:0
  };
}

const point=p=>({x:p.x,z:p.z});
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const clamp=t=>Math.max(0,Math.min(1,t));
const along=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});

// The warning and the damaging pass share one world-space path, even if the hero turns.
function aim(b,p,length,width){
 const d=gap(b,p)||1,ux=(p.x-b.x)/d,uz=(p.z-b.z)/d;
 return {from:point(b),to:{x:b.x+length*ux,z:b.z+length*uz},width};
}
function shift(b,p,amount){
 const to=along(b,p,clamp(amount/(gap(b,p)||1)));
 if(gap(to,b.home)<(b.kind==='kronos'?12:6.6)&&walkable(to.x,to.z))Object.assign(b,to);
}
function clear(b){
 b.marks=[];b.lane=null;b.wave=0;b.blade=null;b.air=0;b.impacts=[];b.hit=false;b.shaft=null;
}
const moves={
 stars:[1.2,'Hold Strike to interrupt Starfall','sky'],
 tide:[.97,'Skybreak · Jump the wave','sky'],
 wind:[1.04,'Aim the lance into a gold pillar','sky'],
 reap:[1.19,'Parry · Press Strike just before impact','steel'],
 rush:[1.03,'Dodge through the king’s rush','steel'],
 hook:[.93,'Strike as the blade returns','steel'],
 echo:[1.22,'Echoes · Leave your footsteps','eclipse'],
 charge:[1.33,'Bait a pillar or jump and strike','snort'],
 stomp:[.84,'Tusk shock · Jump the ring','snort']
};
function windup(b,hero,cue){
 clear(b);ready(b);b.breached=false;
 const i=b.cycle++,late=b.phase>1;
 if(b.kind==='ouranos')b.move=(late?['wind','tide','stars']:['stars','tide','wind'])[i%3];
 else if(b.kind==='boar')b.move=late&&b.lastMove==='charge'?'stomp':'charge';
 else b.move=(b.phase===1?['reap','rush','hook']:b.phase===2?['hook','rush','reap']:['echo','hook','rush'])[b.pattern++%3];
 b.lastMove=b.move;
 const [duration,hint,sound]=moves[b.move];
 b.mode='warning';b.timer=b.duration=(duration-.065*(b.phase-1))*b.trial.warning;b.hint=hint;
 if(b.kind==='kronos'&&b.phase>1)b.hint=b.phase===2?'Poseidon · Surge now or turn the blade':'Hades · Vanish near Cronus';
 b.focus=point(hero);b.origin=point(b);
 const mark=(p,r)=>b.marks.push({...point(p),r});
 switch(b.move){
 case 'stars':
   mark(hero,2.15);
   const stars=(late?5:3)+b.trial.marks;
    for(let j=0;j<stars;j++){
      const a=j*Math.PI*2/stars+i;
     mark({x:hero.x+Math.sin(a)*3.55,z:hero.z+Math.cos(a)*3.55},1.44);
   }
   break;
 case 'tide':case 'stomp':mark(b,1.28);break;
 case 'wind':b.lane=aim(b,hero,12,1.46);break;
 case 'reap':mark(hero,2.53);mark(b,2.65);break;
 case 'echo':
   mark(hero,2.18);
   for(const p of b.trail.slice().reverse())if(b.marks.length<5+b.trial.marks&&b.marks.every(m=>gap(m,p)>1.4))mark(p,1.94);
   if(b.marks.length<2)mark(b,2.35);
   break;
 case 'charge':case 'rush':case 'hook':
   b.lane=aim(b,hero,b.move==='charge'?10:b.move==='rush'?7.5:11,b.move==='hook'?1.1:1.43);break;
 }
 if(b.kind==='boar'&&b.move==='charge'&&late){
   b.mode='feint';b.timer=b.duration=.65*b.trial.warning;
   b.hint='False start · Wait for the gold arrows';
 }
 if(b.watch)mark({x:hero.x+3.4,z:hero.z},2.1);
 cue('duel-'+sound);
}
function opening(b,hero,extra=0){
 clear(b);b.mode='exposed';
 b.timer=b.duration=(b.kind==='kronos'?(hero.deeds.answers.command==='council'?4.5:3.55):1.98)*b.trial.opening+extra;
 b.hint=b.phase===1?'Sky is open · Strike close':'Charge the sickle · Hold Strike';
 if(b.kind==='kronos'){
   b.breached=b.phase===1;
   b.hint=['','Zeus · Cast lightning','Poseidon · Surge near the king','Hades · Vanish beside the king'][b.phase];
 }
 if(b.kind==='boar'){
   b.mode='recover';b.timer=b.duration=1.08*b.trial.opening;
   b.hint=b.flash?'Pillar shattered · Watch its tusks':'Put a pillar between you';
 }
}
function contact(b,hero,impact,cue){
 if(b.hit)return false;
 b.hit=true;
 if(b.kind==='ouranos'&&b.pillars.some(p=>gap(hero,p)<1.9)){
   b.glow=.32;answer(b,'Column cover');cue('duel-cover');return false;
 }
 const result=impact(b);
 if(result==='parry'&&b.kind!=='boar'){
   opening(b,hero,1.15);answer(b,'Parry');
   b.hint='Staggered · '+b.hint;b.stun=.75;b.glow=.3;
   return true;
 }
 return false;
}
function release(b,hero,impact,cue){
 b.pulse=.31;
 const hit=b.marks.some(m=>gap(hero,m)<m.r);
 b.impacts=b.marks;b.marks=[];
 cue('duel-'+({stars:'thunder',tide:'thunder',reap:'cut',wind:'whistle',rush:'cut',charge:'gallop',stomp:'crash',echo:'echo',hook:'whistle'}[b.move]));
 if(hit&&contact(b,hero,impact,cue))return;
 const duration=({tide:1.05,stomp:.79,wind:.67,rush:.48,hook:1.54,charge:.93})[b.move];
 if(!duration){
   const marks=b.impacts;
   opening(b,hero);b.impacts=marks;
   return;
 }
 b.mode='attack';b.timer=b.duration=duration*b.trial.action;
 b.hint=({charge:'Sidestep the tusks',rush:'Sidestep the sickle',hook:'Zeus · Shoot as it returns',wind:'Stand beside a pillar',stomp:'Jump',tide:'Jump or shelter'})[b.move];
}
function advanceAttack(b,hero,dt,impact,cue){
 const t=clamp(1-b.timer/b.duration);
 const {from,to,width}=b.lane||{};
 if(b.move==='tide'||b.move==='stomp'){
   b.wave=1.12+t*(b.move==='tide'?11:6.9);
   if(Math.abs(gap(hero,b)-b.wave)<.86&&contact(b,hero,impact,cue))return;
 }else{
   // Sweep in small steps so even a returning blade cannot skip a collision on a slow phone.
   const steps=Math.max(1,Math.ceil(dt*110));
   for(let i=1;i<=steps;i++){
     const u=clamp(t-(steps-i)*dt/steps/b.duration);
     if(b.move==='wind'||b.move==='hook'){
       const returning=b.move==='hook';
       const p=along(from,to,returning?Math.sin(Math.PI*u):u);
       if(returning){
         if(u>=.5&&!b.returning){b.hit=false;b.returning=true;b.hint='Zeus · Strike now to turn the blade';cue('duel-whistle');}
         b.blade=p;
       }else{
         b.shaft=p;
         const mirror=b.pillars?.find(w=>gap(w,p)<1.16);
         if(mirror){
           answer(b,'Sky lance reflected');opening(b,hero,1.1);b.flash=.21;b.stun=.8;
           b.hp=Math.max(b.phase===1?5:1,b.hp-1);b.glow=.4;
           cue('duel-parry');return;
         }
       }
       if(gap(hero,p)<width&&contact(b,hero,impact,cue))return;
     }else{
       const p=along(from,to,u);
       const obstacle=b.pillars?.find(c=>!c.broken&&gap(c,p)<1.26);
       if(obstacle){
         obstacle.broken=true;answer(b,'Pillar broken');b.hp--;b.phase=Math.min(3,b.phase+1);b.flash=.32;b.pulse=.38;
         cue('duel-crash');opening(b,hero);return;
       }
       if(!walkable(p.x,p.z)||gap(p,b.home)>(b.kind==='boar'?7.4:b.kind==='kronos'?12:6.6)){b.timer=0;break;}
       Object.assign(b,p);
       if(gap(hero,p)<width&&contact(b,hero,impact,cue))return;
     }
   }
 }
 if(b.timer<=0)opening(b,hero);
}

export function breakGuard(b,actor,hero){
  if(b.kind!=='kronos')return false;
  const match=b.phase===2&&actor==='poseidon'||b.phase===3&&actor==='hades';
  if(hero&&match&&b.mode==='warning'){
    answer(b,b.phase===2?'Tide reversal':'Shadow reversal');
    opening(b,hero,.8);b.glow=.33;b.stun=.78;
  }
  if(b.mode!=='exposed')return false;
  if(b.phase===2&&actor==='poseidon'||b.phase===3&&actor==='hades'){
    answer(b,actor==='poseidon'?'Tide breach':'Night breach');b.breached=true;
    b.timer=b.duration=Math.max(4*b.trial.opening,b.timer);
    b.hint=actor==='poseidon'?'The tide opens his guard · Switch to Zeus':'Ambush now with Hades';
    return true;
  }
  return false;
}

export function tickEncounter(b,hero,dt,impact,cue=()=>{}){
 for(const key of ['flash','glow','pulse','stun','cheer'])b[key]=Math.max(0,b[key]-dt);
 if(!b.pulse)b.impacts.length=0;
 b.timer-=dt;
 if(b.kind==='typhon')return tickStorm(b,hero,impact,cue);
 if(b.kind==='kronos'){
   b.sample-=dt;
   if(b.sample<=0){b.trail.push(point(hero));if(b.trail.length>13)b.trail.shift();b.sample=.23;}
 }
 if(b.mode==='feint'){
   const t=clamp(1-b.timer/b.duration);
   const point=along(b.lane.from,b.lane.to,.087*Math.sin(Math.PI*t));
   if(walkable(point.x,point.z))Object.assign(b,point);
   if(b.timer<=0){
     b.lane=aim(b,hero,10,1.43);b.timer=b.duration=1.19*b.trial.warning;b.mode='warning';
     b.hint='Charge · Dodge behind a pillar';cue('duel-snort');
   }
   return;
 }
 if(b.mode==='attack')return advanceAttack(b,hero,dt,impact,cue);
 if(b.mode==='warning'){
   const u=clamp(1-b.timer/b.duration);
   b.air=b.move==='stars'?1.8*Math.sin(u*Math.PI):0;
   if(b.timer<=0){b.air=0;b.returning=false;release(b,hero,impact,cue);}
   return;
 }
 if(b.mode==='approach'){
   if(b.kind==='kronos'){
     const d=gap(hero,b);
     if(d>3.1)shift(b,hero,dt*(b.phase+4));
     else shift(b,{x:b.home.x+Math.sin(b.cycle*2.2)*3,z:b.home.z+Math.cos(b.cycle*2.2)*3},dt*4);
   }
   if(b.kind==='ouranos'){
     const a=b.cycle*2;
     shift(b,{x:b.home.x+Math.sin(a)*2.5,z:b.home.z+Math.cos(a)*2.5},dt*4);
   }
   if(b.kind==='boar')shift(b,b.home,dt*4);
 }
 if(b.timer>0)return;
 if(b.mode==='exposed'||b.mode==='recover'){
   b.mode='approach';b.timer=.64*b.trial.opening;b.hint=b.kind==='boar'?'Line up the next pillar':'Watch his hands';
 }else windup(b,hero,cue);
}

export function strikeEncounter(b,heavy,hero,ambush=false,bonus=0,plunge=false){
  if(b.kind==='typhon')return strikeStorm(b,heavy,hero,bonus);
  // Rewards for attacking during a tell. A missed window never locks a required phase.
  if(b.kind==='boar'){
    if(!plunge||b.mode!=='warning')return false;
    const target=b.pillars.filter(o=>!o.broken).sort((a,c)=>gap(a,b)-gap(c,b))[0];
    if(!target)return false;
    answer(b,'Tusk vault');b.lane=aim(b,target,Math.max(10,gap(b,target)+1),1.43);
    b.marks=[];b.move='charge';b.mode='attack';b.timer=b.duration=.8*b.trial.action;
    b.hit=true;b.flash=.2;b.hint='The boar turns on the pillar';return true;
  }
  if(b.kind==='ouranos'&&heavy&&b.mode==='warning'&&b.move==='stars'){
    answer(b,'Starfall broken');opening(b,hero,.5);b.glow=.3;b.stun=.61;b.hint='Starfall interrupted · Strike again';
  }
  if(b.kind==='kronos'&&b.mode==='attack'&&b.move==='hook'&&b.returning&&hero.actor==='zeus'){
    answer(b,'Returning blade');opening(b,hero,1.1);
    b.glow=.3;b.stun=.78;b.flash=.25;
    if(!b.breached){
      b.hint='Blade turned · '+(b.phase===2?'Surge with Poseidon':'Vanish with Hades');return true;
    }
    bonus+=1;
  }
  if(b.kind==='kronos'){
    if(b.mode!=='exposed'||!b.breached)return false;
    if(hero.actor!=='zeus'&&!(b.phase===3&&hero.actor==='hades'&&ambush))return false;
    const floor=15-b.phase*5;
    const lead=b.phase===1&&hero.deeds.answers.command==='lead'?1:0;
    b.hp=Math.max(floor,b.hp-guardDamage(b,lead+bonus+(ambush?4:heavy?3+(hero.inventory.seal||0)+(hero.deeds.quality.seal?1:0):1),heavy));
    b.flash=.2;
    if(b.hp===floor&&floor>0){
      b.phase++;b.pattern=0;b.mode='arrival';b.timer=1.7;b.breached=false;
      b.hint=b.phase===2?'Bronze guard · Call Poseidon':'Eclipse · Call Hades';
    }else if(b.phase===3)b.hint='Finish the opening with Zeus';
    return true;
  }
  if (b.mode !== 'exposed' || (b.phase === 2 && !heavy)) return false;
  b.hp = Math.max(b.phase === 1 ? 4 : 0, b.hp - guardDamage(b,(heavy ? (hero.deeds.answers.promise==='strike'?3:2) : 1)+bonus,heavy));
  b.flash = .2;
  if (b.hp === 4 && b.phase === 1) {
    b.phase = 2;
    b.mode = 'arrival';
    b.timer = 1.4;
    b.hint = 'Sky hardens · Charge your sickle';
  }
  return true;
}

// Spend two reads for an immediate stagger. Damage stops at the next phase,
// and the king still needs the appropriate brother to remove his guard.
export function unleash(b,hero){
 if(!b||b.valor<2||b.mode==='arrival'||b.mode==='feint')return false;
 if(b.kind==='kronos'&&b.phase>1&&(b.mode!=='exposed'||!b.breached))return false;
 if(['kronos','typhon'].includes(b.kind)&&hero.actor!=='zeus')return false;
 b.valor=0;b.finish=true;b.cheer=1.3;b.glow=.42;b.stun=.85;b.flash=.32;
 b.play=({boar:'Bronze rush',ouranos:'Sever the sky',kronos:'Threefold thunder',typhon:'Eye of the storm'})[b.kind];
 if(b.kind==='boar'){
   const post=b.pillars.find(o=>!o.broken);
   if(post){post.broken=true;b.hp--;b.phase=Math.min(3,b.phase+1);}
   opening(b,hero);
 }else{
   clear(b);b.mode='exposed';b.timer=b.duration=2.3*b.trial.opening;b.breached=true;
   b.hint='Staggered · Strike again';
   strikeEncounter(b,true,hero,false,2);
 }
 return true;
}
