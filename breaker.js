// Poseidon's crossing. The first rescued boat is the checkpoint, whichever sail the player chose.
export function beginBreaker(s){
 const hp={story:2,classic:3,heroic:4}[s.difficulty]||3;
 return {hp,max:hp,round:0,mode:'circle',timer:1.6,x:s.x+(s.x>47?-6:6),z:s.z-3};
}
export function tickBreaker(s,dt,fx){
 const b=s.deeds.isles.breaker;
 if(!b)return;
 b.timer-=dt;
 const hard=s.difficulty==='heroic',easy=s.difficulty==='story';
 if(b.mode==='circle'){
   const a=b.round*2.4+b.timer*.8;
   const tx=Math.min(61,Math.max(32,s.x+Math.cos(a)*7)),tz=Math.min(109,Math.max(87,s.z-5+Math.sin(a)*2));
   b.x+=(tx-b.x)*Math.min(1,dt*4);
   b.z+=(tz-b.z)*Math.min(1,dt*4);
   if(b.timer>0)return;
   b.origin={x:b.x,z:b.z};
   b.mark={x:s.x,z:s.z};
   b.radius=b.round%2?5.3:3.8;
   b.mode='warning';b.timer=b.duration=hard?1.05:easy?2:1.46;
   fx.cue('duel-swing');
 }else if(b.mode==='warning'){
   const lunge=Math.max(0,1-b.timer/.29);
   for(const k of ['x','z'])b[k]=b.origin[k]+(b.mark[k]-b.origin[k])*lunge;
   if(b.timer>0)return;
   if(Math.hypot(s.x-b.mark.x,s.z-b.mark.z)<b.radius){
     fx.cue('duel-wound');
     if(--s.vitality<=0){
       s.vitality=fx.health();s.x=46;s.z=98;
       s.deeds.isles.breaker=beginBreaker(s);fx.stop();
       fx.tell('The crew hauls you back aboard · Steer clear of the red water');
       fx.checkpoint();return;
     }
     b.round++;b.mode='circle';b.timer=1.4;
     fx.tell('Hull struck · Move out or use V as the jaws close');
     fx.checkpoint();
   }else expose(b,fx);
 }else if(b.timer<=0){
   b.round++;b.mode='circle';b.timer=1.45;
 }
}
function expose(b,fx){
 b.mode='exposed';b.timer=2.4;fx.cue('duel-block');
 fx.tell('The throat is bare · Cast the trident with Space or E');
}
export function answerBreaker(s,surge,fx){
 const d=s.deeds.isles,b=d.breaker;
 if(!b)return false;
 if(surge){
   if(b.mode!=='warning'||b.timer>.62){
     fx.tell('Wait until the red ring turns gold');return false;
   }
   d.quiet=fx.clock()+3;d.buffet=0;
   fx.wave();expose(b,fx);return true;
 }
 if(b.mode!=='exposed'){fx.tell('Evade the bite before you cast');return false;}
 fx.strike(b);fx.cue('duel-hit');
 if(--b.hp){
   b.round++;b.mode='circle';b.timer=1.65;
 }else{
   d.breaker=null;d.serpentSlain=true;d.quiet=fx.clock()+9;
   fx.cue('relic');fx.reward();
 }
 fx.checkpoint();return true;
}
