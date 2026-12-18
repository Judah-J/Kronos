import {distance, walkable} from './island.js?v=20261218-reign1';

export function beginEncounter(kind, center) {
  if(kind==='boar')return {
    kind,home:center,x:center.x,z:center.z,hp:3,max:3,name:'Bronze Boar',
    phase:1,mode:'arrival',timer:1.5,cycle:0,hint:'Lure its charge through a pillar',marks:[],flash:0,
    pillars:[[-3,1],[0,-3],[3,2]].map(([x,z])=>({x:center.x+x,z:center.z+z}))
  };
  if(kind==='kronos')return {
    kind,home:center,x:center.x,z:center.z,hp:15,max:15,name:'Kronos',
    phase:1,mode:'arrival',timer:1.8,cycle:0,hint:'The king raises his sickle',marks:[],flash:0
  };
  return {
    kind, x:center.x, z:center.z, home:center, hp:8, max:8,
    pillars:[-1,1].map(i=>({x:center.x+4*i,z:center.z+2})),
    name:'Ouranos', phase:1, mode:'arrival', timer:1.5, cycle:0,
    hint:'Sky descends · Shelter by a gold column', marks:[], flash:0
  };
}

function warning(b, hero) {
  b.mode = 'warning';
  if(b.kind==='kronos'){
    b.timer=b.duration=1.4-b.phase*.16;
    const spin=b.cycle++%2;
    b.marks=[{x:hero.x,z:hero.z,r:2.4}];
    if(spin)b.marks.push({x:b.x,z:b.z,r:4.2});
    for(let i=1;i<b.phase;i++){
      const angle=b.cycle+i*2;
      for(const sign of [-1,1])b.marks.push({
        x:hero.x+sign*3.8*Math.sin(angle),z:hero.z+sign*3.8*Math.cos(angle),r:1.95
      });
    }
    if(b.watch)b.marks.push({x:hero.x+3.4,z:hero.z,r:2.2});
    b.hint=b.watch?'Tower volley · Dodge left':spin?'Reaping arc · Jump clear':'Falling stone · Dodge on the flash';
    return;
  }
  b.timer = b.phase === 1 ? 1.25 : .95;
  b.duration = b.timer;
  const burst = b.cycle++ % 2 === 1;
  b.marks = burst ? [{x:b.x,z:b.z,r:4.4}] : [{x:hero.x,z:hero.z,r:2.5}];
  if (b.phase === 2 && !burst) {
    for (const side of [-1,1]) b.marks.push({x:hero.x+side*4,z:hero.z,r:2});
  }
  b.hint = burst ? 'Skyfall · Jump or dodge the shock' : 'Starfall · Leave the red circles';
}

function advanceBoar(b,hero,dt,impact){
  if(b.mode==='charge'){
    for(let i=0;i<6;i++){
      const x=b.x+b.dx*dt*2,z=b.z+b.dz*dt*2;
      const pillar=b.pillars.find(p=>!p.broken&&distance(p,{x,z})<1.3);
      if(pillar){
        pillar.broken=true;b.hp--;b.phase++;b.flash=.24;
        b.mode='recover';b.timer=1.15;b.hint='Stone breaks · Find the next pillar';
        return;
      }
      if(!walkable(x,z)||distance({x,z},b.home)>7.2){b.timer=0;break;}
      b.x=x;b.z=z;
      if(distance(b,hero)<1.28)impact(b);
    }
    if(b.timer<=0){b.mode='recover';b.timer=.95;b.hint='Draw it toward the gold pillars';}
  }else if(b.timer<=0){
    if(b.mode==='warning'){
      b.mode='charge';b.timer=.92;b.marks=[];
    }else{
      const d=distance(hero,b)||1;
      b.dx=(hero.x-b.x)/d;b.dz=(hero.z-b.z)/d;
      b.mode='warning';b.duration=b.timer=1.45-b.phase*.15;
      b.marks=Array.from({length:6},(_,i)=>({x:b.x+b.dx*(i+1)*1.55,z:b.z+b.dz*(i+1)*1.55,r:.83}));
      b.hint='Sidestep the charge';
    }
  }
}

export function breakGuard(b,actor){
  if(b.kind!=='kronos'||b.mode!=='exposed')return false;
  if(b.phase===2&&actor==='poseidon'||b.phase===3&&actor==='hades'){
    b.breached=true;
    b.timer=4;
    b.hint=actor==='poseidon'?'The tide opens his guard · Switch to Zeus':'Ambush now with Hades';
    return true;
  }
  return false;
}

export function tickEncounter(b, hero, dt, impact) {
  b.flash = Math.max(0,b.flash-dt);
  b.timer -= dt;
  if(b.kind==='boar')return advanceBoar(b,hero,dt,impact);
  if (b.timer > 0) return;
  if (b.mode === 'warning') {
    const covered=b.kind==='ouranos'&&b.pillars.some(p=>distance(hero,p)<1.9);
    if (!covered&&b.marks.some(m => distance(hero,m) < m.r)) impact(b);
    b.mode = 'exposed';
    b.timer = b.kind==='kronos'?(hero.deeds.answers.command==='council'?5:3.6):2.25;
    b.marks = [];
    b.hint = b.phase === 1 ? 'Sky is open · Strike close' : 'Hold Strike, then release to break his guard';
    if(b.kind==='kronos'){
      b.breached=b.phase===1;
      b.hint=b.rampart?'Break the wall · Hold Strike':['','Zeus · Cast lightning','Poseidon · Surge near the king','Hades · Vanish beside the king'][b.phase];
    }
  } else {
    if(b.kind==='kronos'){
      const angle=b.cycle*2.4;
      const x=b.home.x+Math.cos(angle)*3,z=b.home.z+Math.sin(angle)*3;
      if(walkable(x,z)){b.x=x;b.z=z;}
    }
    warning(b,hero);
  }
}

export function strikeEncounter(b, heavy,hero,ambush=false,bonus=0) {
  if(b.kind==='boar')return false;
  if(b.kind==='kronos'){
    if(b.mode!=='exposed'||!b.breached)return false;
    if(hero.actor!=='zeus'&&!(b.phase===3&&hero.actor==='hades'&&ambush))return false;
    if(b.rampart){
      if(!heavy)return false;
      b.rampart--;b.flash=.2;
      b.hint=b.rampart?'Cracks spread · Another heavy bolt':'The wall falls · Strike the king';
      return true;
    }
    const floor=15-b.phase*5;
    const lead=b.phase===1&&hero.deeds.answers.command==='lead'?1:0;
    b.hp=Math.max(floor,b.hp-lead-bonus-(ambush?4:heavy?3+(hero.inventory.seal||0)+(hero.deeds.quality.seal?1:0):1));
    b.flash=.2;
    if(b.hp===floor&&floor>0){
      b.phase++;b.mode='arrival';b.timer=1.7;b.breached=false;
      b.hint=b.phase===2?'Bronze guard · Call Poseidon':'Eclipse · Call Hades';
    }else if(b.phase===3)b.hint='Finish the opening with Zeus';
    return true;
  }
  if (b.mode !== 'exposed' || (b.phase === 2 && !heavy)) return false;
  b.hp = Math.max(b.phase === 1 ? 4 : 0, b.hp - (heavy ? (hero.deeds.answers.promise==='strike'?3:2) : 1));
  b.flash = .2;
  if (b.hp === 4 && b.phase === 1) {
    b.phase = 2;
    b.mode = 'arrival';
    b.timer = 1.4;
    b.hint = 'Sky hardens · Charge your sickle';
  }
  return true;
}
