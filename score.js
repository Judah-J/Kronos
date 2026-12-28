import {barStep} from './duel-audio.js?v=20261228-guardian1';

// The recorded soundtrack plays alone outside combat. Schedule only a short lookahead.
export function makeScore(music){
 let last=null,next=0,index=0;
 return (ctx,s,silence)=>{
   if(ctx?.state!=='running')return;
   const battle=s.encounter,quiet=silence||s.deeds.thought.waiting;
   const key=quiet?'rest':battle?.kind||'island';
   const now=ctx.currentTime;
   if(last!==key){
     next=now;index=0;last=key;
     music.volume=quiet||battle?0:.42;
   }
   if(quiet||!battle||s.paused)return;
   if(now-next>.22)next=now;
   while(next<=now+.065)next+=barStep(ctx,battle,index++,Math.max(next,now));
 };
}
