// Each bar is sixteen steps. Rests leave space for the boss's audible tells.
const scores={
 cerberus:{root:49,bpm:103,bass:[0,-2,3,-5],melody:[null,7,null,null,3,null,8,null,null,5,null,3,null,null,1,null],drum:'D..d.tD...d.t.dt'},
 typhon:{root:55,bpm:132,bass:[0,1,-5,-2],melody:[12,13,null,18,19,null,25,24,null,13,12,6,null,7,3,1],drum:'D.tD.dt.D.tD.dtt'},
 ouranos:{root:73.42,bpm:100,bass:[0,7,3,5],melody:[12,null,19,24,null,22,19,null,17,null,15,19,null,14,12,null],drum:'D...t.d.D..t..d.'},
 boar:{root:82.41,bpm:124,bass:[0,0,3,-2],melody:[0,7,null,0,3,null,0,null,7,0,null,3,5,3,0,null],drum:'D.dtD.t.D.dtDtt.'},
 kronos:{root:65.41,bpm:114,bass:[0,1,-2,-5],melody:[12,13,null,19,12,null,10,7,8,null,13,12,null,7,3,1],drum:'D..d.tD.D..dt.td'}
};
const buffers=new WeakMap();
function air(ctx,at,duration,freq,end,gain){
 let buf=buffers.get(ctx);
 if(!buf){
   buf=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
   const data=buf.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
   buffers.set(ctx,buf);
 }
 const sound=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),env=ctx.createGain();
 sound.buffer=buf;filter.type='bandpass';filter.Q.value=1.3;
 filter.frequency.setValueAtTime(freq,at);filter.frequency.exponentialRampToValueAtTime(end,at+duration);
 env.gain.setValueAtTime(.0001,at);env.gain.exponentialRampToValueAtTime(gain,at+.014);
 env.gain.exponentialRampToValueAtTime(.0001,at+duration);
 sound.connect(filter).connect(env).connect(ctx.destination);sound.start(at);sound.stop(at+duration);
}
function tone(ctx,t,hz,end,vol,length,type='sine',attack=.008){
 const sound=ctx.createOscillator(),env=ctx.createGain();
 sound.type=type;sound.frequency.setValueAtTime(hz,t);
 sound.frequency.exponentialRampToValueAtTime(end,t+length*.78);
 env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(vol,t+attack);
 env.gain.exponentialRampToValueAtTime(.0001,t+length);
 sound.connect(env).connect(ctx.destination);sound.start(t);sound.stop(t+length+.02);
}
export function barStep(ctx,b,i,at){
 const score=scores[b.kind],beat=i%16,root=score.root;
 const pitch=n=>root*2**(n/12);
 const d=score.drum[beat],n=score.melody[beat];
 if(i%4===0){
   const bass=pitch(score.bass[Math.floor(i/4)%4]);
   tone(ctx,at,bass,bass,.072,.72,'triangle',.034);
   if(b.phase>=2)tone(ctx,at,bass*1.5,bass*1.51,.034,.6);
 }
 if(d==='D'||d==='d')tone(ctx,at,d==='D'?170:125,46,d==='D'?.145:.08,.25);
 if(d==='t'||b.phase>=2&&beat%4===2)air(ctx,at,.16,1850,530,.062);
 if(n!==null){
   const f=pitch(n)*(b.kind==='boar'?1:2);
   tone(ctx,at,f*1.008,f,.043,b.kind==='ouranos'?.72:.39,'triangle');
   if(b.kind==='ouranos')tone(ctx,at,f*2.01,f*2,.018,.73,'sine',.08);
   if(b.phase===3)tone(ctx,at+.04,f*1.5,f*1.498,.021,.4);
 }
 return 15/(score.bpm+8*(b.phase-1));
}
export function duelCue(ctx,id){
 const now=ctx.currentTime;
 const hit=(freq,end,vol,duration,delay=0,wave)=>tone(ctx,now+delay,freq,end,vol,duration,wave);
 const hiss=(freq,end,vol,duration,delay=0)=>air(ctx,now+delay,duration,freq,end,vol);
 switch(id){
 case 'growl':
   for(let i=0;i<4;i++){hit(97+i*12,43+i*4,.063,.64,i*.045,'sawtooth');hiss(270,110,.13,.6,i*.05);}
   break;
 case 'chains':
   for(let i=0;i<6;i++){hit(1480+i%3*560,780,.039,.18,i*.056,'triangle');hiss(5400,2200,.079,.097,i*.06);}
   break;
 case 'hiss':hiss(420,6700,.29,.8);hiss(5800,410,.16,.5,.52);break;
  case 'roar':
    for(const f of [78,101,148,207])hit(f*2,f*.6,.055,1.18,0,'triangle');
    hiss(1200,160,.29,.89);break;
  case 'sky':hit(265,760,.073,.85);hiss(560,3800,.16,.86);break;
 case 'steel':case 'eclipse':
   for(let i=0;i<3;i++)hit(360*(i+1),id==='steel'?440*(i+1):146*(i+1),.049,.6,i*.083);
   hiss(600,5400,.094,.44);break;
 case 'snort':hiss(270,110,.49,.66);hit(121,56,.103,.49,.08,'triangle');break;
 case 'cut':case 'whistle':hiss(5300,360,.28,.52);hit(970,168,.061,.4);break;
 case 'swing':case 'dodge':hiss(id==='swing'?800:4200,235,.19,.215);break;
 case 'gallop':for(let i=0;i<5;i++)hit(99,42,.1,.14,i*.14);break;
 case 'thunder':case 'bolt':case 'crash':
   hiss(5000,198,.45,.63);hiss(520,66,.44,.83,.09);
   hit(142,36,.21,.87);break;
 case 'wound':case 'hit':hit(190,42,.18,.27);hiss(1460,200,.29,.28);break;
 case 'cover':case 'parry':case 'block':
   for(const f of [550,820,1420,2250])hit(f,f*.986,.048,id==='block'?.19:.52);
   if(id==='parry')hit(860,1720,.07,.48,.04);break;
 case 'echo':case 'phase':case 'win':
   (id==='win'?[146,220,294,370,440,588]:[292,220,147,98]).forEach((f,i)=>hit(f,f,.071,.7,i*.091,'triangle'));
   break;
 }
}
