import {barStep} from './duel-audio.js?v=20261220-kingdom1';
// Original motifs. D anchors the changing intervals of each age.
const motifs={
  breakers:[0,7,3,7,8,5,3,0,2,7,10,8,5,3,2,-2],
  earth:[0,3,5,7], gold:[0,4,7,12,9,7], fear:[5,3,0,-5], war:[0,7,3,0],
  dawn:[7,9,12,7,4], famine:[7,5,3,0],
  sea:[0,7,9,12,9], gates:[3,0,-5,0], festival:[0,4,7,9,12,9,7,4],
  crown:[0,5,7,12], prison:[12,7,5,0]
};
function note(ctx,at,hz,duration,volume,voice){
  const osc=ctx.createOscillator(),env=ctx.createGain();
  osc.type=voice==='pipe'||voice==='choir'?'sine':'triangle';
  osc.frequency.setValueAtTime(hz,at);
  if(voice==='drum')osc.frequency.exponentialRampToValueAtTime(38,at+.14);
  env.gain.setValueAtTime(.0001,at);
  env.gain.exponentialRampToValueAtTime(volume,at+(voice==='choir'?.35:.016));
  env.gain.exponentialRampToValueAtTime(.0001,at+duration);
  osc.connect(env).connect(ctx.destination);
  osc.start(at);osc.stop(at+duration+.03);
}
export function makeScore(music){
  let last='',next=0,i=0;
  return (ctx,s,age,region,silence)=>{
    if(ctx?.state!=='running')return;
    const battle=!!s.encounter,chapter=s.chapter;
    silence=silence||s.deeds.thought.waiting;
    const key=silence?'rest':battle?s.encounter.kind:chapter===6&&s.beat===0?'breakers':chapter===5?'prison':
      chapter===0&&s.beat===4?'crown':s.aboard?'sea':s.z<-140||region==='Bronze Gates'?'gates':
      region==='Barley Fields'&&age==='gold'?'festival':age;
    const now=ctx.currentTime;
    if(last!==key){
      i=0;next=now;last=key;
      music.volume=silence?0:battle?.035:chapter===5?.17:.33;
    }
    if(silence||now+(battle?.065:0)<next)return;
    if(battle){
      if(now-next>.22)next=now;
      while(next<=now+.065)next+=barStep(ctx,s.encounter,i++,Math.max(next,now));
      return;
    }
    const phrase=motifs[key];
    const hz=146.83*2**(phrase[i%phrase.length]/12);
    const voice=key==='festival'||key==='sea'?'pipe':key==='prison'||key==='gates'?'choir':'lyre';
    note(ctx,now,voice==='pipe'?hz*2:hz,voice==='choir'?2:1,.034,voice);
    if(voice==='choir')note(ctx,now,hz*1.502,2,.019,'choir');
    if(key==='war'||key==='breakers')note(ctx,now,130,.28,i%2?.047:.1,'drum');
    i++;
    next=now+(key==='breakers'?.24:key==='prison'?1.08:key==='festival'?.32:.52);
    if(key!=='breakers'&&i%phrase.length===0)next+=key==='festival'?1:5;
  };
}
