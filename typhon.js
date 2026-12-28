import {ready,answer,guardDamage} from './valor.js?v=20261228-guardian1';
// The warning, hit test and painted circles all use the same terrain coordinates.
const patterns=[null,['pyre','gale'],['coil','pyre','gale'],['roar','coil','gale','pyre']];
const moves={
 pyre:[1.36,'Serpent fire · Leave the circles','hiss','thunder'],
 gale:[1.24,'Strike as the gale reaches you','whistle','roar'],
 coil:[1.18,'Closing coil · Jump the incoming ring','hiss','whistle'],
 roar:[1.8,'Roar · Hold and release Strike to interrupt','roar','crash']
};
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function storm(center,base){
 return {...base,kind:'typhon',home:center,x:center.x,z:center.z,name:'Typhon',hp:18,max:18,
   phase:1,mode:'arrival',timer:1.65,marks:[],flash:0,hint:'Strike when the eyes go dark'};
}
function set(b,mode,duration,hint){
 const factor=mode==='warning'?b.trial.warning:mode==='attack'?b.trial.action:b.trial.opening;
 b.mode=mode;b.timer=b.duration=duration*factor;b.hint=hint;
}
function open(b,extra=0){
 b.wave=0;b.lane=null;b.shaft=null;b.marks=[];
 set(b,'exposed',(b.echo?1.4:1.95)+extra+(b.bellows?.72:0),'Eyes dark · Cast lightning or hold Strike');
}
function breathe(b,hero,cue){
 ready(b);
 const pattern=patterns[b.phase];
 b.move=pattern[b.pattern++%pattern.length];b.hit=false;
 const [seconds,hint,sound]=moves[b.move];
 set(b,'warning',seconds-.065*(b.phase-1)-(b.echo?.18:0),hint);
 cue('duel-'+sound);
 const a=Math.atan2(hero.z-b.z,hero.x-b.x),x=Math.cos(a),z=Math.sin(a);
 switch(b.move){
  case 'roar':b.marks=[{x:b.x,z:b.z,r:8.5}];break;
  case 'coil':b.wave=12;break;
  case 'gale':b.lane={from:{x:b.x,z:b.z},to:{x:b.x+x*13,z:b.z+z*13},width:2};break;
  case 'pyre':
   b.marks=[{x:hero.x,z:hero.z,r:2.2}];
   for(const i of [-1,1]){
     b.marks.push({x:hero.x+x*i*3.9,z:hero.z+z*i*3.9,r:2.15});
     if(b.phase>1)b.marks.push({x:hero.x-z*i*5.7,z:hero.z+x*i*5.7,r:1.7});
   }
 }
}
export function tickStorm(b,hero,hurt,cue){
 function contact(){
   if(b.hit)return;
   b.hit=true;
   if(hurt(b)==='parry'){answer(b,'Parry');open(b,1.1);b.stun=.75;b.glow=.3;}
 }
 if(b.mode==='attack'){
   const t=Math.min(1,1-b.timer/b.duration);
   if(b.lane){
     const {to,width}=b.lane;
     b.shaft={x:b.x+(to.x-b.x)*t,z:b.z+(to.z-b.z)*t};
     if(gap(hero,b.shaft)<width)contact();
   }else{
     b.wave=12-11*t;
     if(Math.abs(gap(hero,b)-b.wave)<.89)contact();
   }
   if(b.timer<=0)open(b);
   return;
 }
 if(b.timer>0)return;
 if(b.mode==='exposed')return set(b,'approach',.64,'Watch the serpent eyes');
 if(b.mode!=='warning')return breathe(b,hero,cue);
 b.pulse=.31;cue('duel-'+moves[b.move][3]);
 if(b.wave)return set(b,'attack',1.52,'Jump or dodge through the ring');
 if(b.lane)return set(b,'attack',.86,'Clear the gold lane');
 b.impacts=b.marks;
 open(b);
 if(b.impacts.some(p=>gap(p,hero)<p.r))contact();
}
export function strikeStorm(b,heavy,hero,bonus){
 if(hero.actor!=='zeus')return false;
 if(b.mode==='attack'&&b.move==='gale'&&b.shaft&&gap(hero,b.shaft)<3.6){
   answer(b,'Gale returned');open(b,1);b.stun=.64;b.glow=.4;
 }else if(b.mode==='warning'&&b.move==='pyre'&&heavy&&b.timer<=b.duration*.52&&b.marks.some(o=>gap(hero,o)<o.r)){
   answer(b,'Fire stolen');open(b,.7);b.stun=.6;b.glow=.4;
 }else if(b.mode==='warning'&&b.move==='roar'&&heavy){
   answer(b,'Roar silenced');
   open(b,.85);b.stun=.72;b.glow=.36;b.hint='Silenced · Keep throwing';
 }
 if(b.mode!=='exposed')return false;
 const bronze=Number(hero.deeds.answers.legacy==='edge');
 const power=heavy?3+bronze+(hero.inventory.seal||0):1;
 const floor=b.max*(3-b.phase)/3;
 b.hp=Math.max(floor,b.hp-guardDamage(b,power+bonus,heavy));
 b.flash=.21;
 if(b.hp===floor&&floor){
   b.phase++;b.pattern=0;
   set(b,'arrival',1.36,b.phase===2?'Coils close from outside':'A hundred voices · Charge to silence them');
 }
 return true;
}
