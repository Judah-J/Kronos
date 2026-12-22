// Shared real-time rules for keyboard, pointer and touch. X/Z are metres on the field.
const limit=(n,min,max)=>Math.max(min,Math.min(max,n));
const norm=(x,z)=>Math.hypot(x,z)||1;
export const sportRules=[
 'Run for the gold arches. Steer around hurdles or jump over them.',
 'Aim left or right. Hold to draw, then release ahead of the moving target. Score 8 with 5 arrows.',
 'Tilt with up and down. Hold to spin and release near 45°. Throw 70 m in two tries.',
 'Circle your rival. Guard the rush and throw them out of the ring.',
 'Tilt with up and down. Hold for a run-up and release near 45°. Throw 90 m in two tries.',
 'Slip the rush or guard at impact. Step inside to counter. Land six hits.',
 'Steer between posts. Gallop through gold arches and dodge barricades.',
 'Steer clear of reefs. Row through gold arches to catch the wind.'
];
export function athletics(i,gear={},practice=false){
 const kind=['race','aim','throw','duel','throw','duel','race','race'][i];
 const m={kind,i,x:0,z:0,time:0,points:0,cool:0,boost:0,lift:0,shots:0,aim:0,target:0,
   tilt:32,power:0,held:false,charge:0,dist:0,theirs:0,hp:5,enemy:6,guard:0,punch:0,flash:0,wait:0};
 const say=(words,sound='relic')=>{m.text=words;m.flash=1.3;m.sound=sound;};
 if(kind==='race'){
   m.track=Array.from({length:13},(_,n)=>({dist:10+6*n,x:[0,3,3,0,-3,-3,3,0,0,-3,3,3,0][n],gold:n%3!==1}));
   m.practice=practice;
   m.finish=practice?42:90;
   if(practice)m.track=[
     {dist:8,x:0,gold:true},{dist:17,x:2.7,gold:true},
     {dist:26,x:2.7,gold:false},{dist:35,x:-2.7,gold:true}
   ];
   m.z=4.3;
 }else if(kind==='duel'){
   Object.assign(m,{x:-2.6,foe:{x:2.4,z:0},cycle:0,stun:0,face:1});
 }else if(kind==='aim')m.z=5;
 function aim(x,z){
   if(m.shot||m.won||m.lost)return;
   if(kind==='aim')m.aim=limit(x,-7,7);
   if(kind==='throw')m.tilt=limit(44-5*z,12,78);
 }
 function step(k){
   if(m.won||m.lost)return;
   if(k==='guard'&&kind==='duel'&&m.guard<-.25){m.guard=.49;m.sound='cloth';}
   if(k!=='act'||m.cool>0||m.shot)return;
   if(kind==='race'){
     m.boost=i===0?.68:.95;m.cool=i===0?1.16:1.65;m.sound=i===7?'wood':'creak';
   }else if(kind==='duel'){
     if(m.guard>0)return;
     const b=m.foe,x=b.x-m.x,z=b.z-m.z,r=norm(x,z);
     m.cool=i===3?.65:.38;m.punch=.24;m.sound='duel-swing';
     if(r>2.45)return;
     const counter=m.stun>0,knock=i===3?(counter?4.7:1.72):.45;
     b.x+=knock*x/r;b.z+=knock*z/r;
     m.enemy-=counter?2:1;
     if(i===5&&Math.hypot(b.x,b.z)>4.9){b.x*=.85;b.z*=.85;}
     m.stun=.22;
     say(counter?'Counter!':i===3?'Push to the rim':'Clean hit','duel-hit');
   }else if(!m.held){
     m.held=true;m.charge=.001;m.sound='cloth';
   }
 }
 function release(k){
   if(k!=='act'||!m.held||m.shot||m.won||m.lost)return;
   const range=(i===4?58:46)*Math.sin(m.tilt*Math.PI/90)*m.power;
   m.shot={time:0,duration:kind==='aim'?.54-.34*m.power:1.18,aim:m.aim,power:m.power,range,tilt:m.tilt};
   m.held=false;m.shots++;m.sound='wood';
 }
 function tick(dt,keys){
   if(m.won||m.lost)return;
   m.time+=dt;m.flash-=dt;m.cool-=dt;
   let u=Number(keys.has('right'))-Number(keys.has('left')),v=Number(keys.has('down'))-Number(keys.has('up'));
   const speed=1/Math.max(1,Math.hypot(u,v));u*=speed;v*=speed;
   if(kind==='race'){
     m.boost-=dt;
     m.lift=i===0&&m.boost>0?1.85*Math.sin(Math.PI*m.boost/.68):0;
     m.x=limit(m.x+u*dt*(i===6?7:6.3),-4.6,4.6);
     const pace=i===6?7.4:6;
     m.dist+=dt*pace*(.95+(m.boost>0?(i===0?.11:.25):0)+(i===7&&gear.sail?.05:0));
     if(!practice)m.theirs+=dt*pace*(1.105+.06*Math.sin(m.time*1.85));
     for(const p of m.track)if(!p.used&&m.dist>=p.dist){
       p.used=true;
       if(Math.abs(p.x-m.x)>1.35)continue;
       if(p.gold){m.points++;m.dist+=1.45;say('Tailwind · +1 gate');}
       else if(m.lift<.48){m.dist-=3;say('Clipped!','flint');}
       else{m.dist+=.7;say('Clear!');}
     }
     if(m.dist>=m.finish)m.won=Math.round(10000/m.time)+20*m.points;
     else if(!practice&&m.theirs>=m.finish)m.lost='Your rival crossed first. Steer into the gold arches and use your burst.';
   }else if(kind==='duel'){
     const b=m.foe;
     m.guard-=dt;m.punch-=dt;m.stun-=dt;
     m.x+=u*dt*4.7;m.z+=v*dt*4.7;m.moving=!!(u||v);
     const dx=m.x-b.x,dz=m.z-b.z,r=norm(dx,dz);
     m.face=dx>0?-1:1;
     if(m.stun<=0){
       m.cycle+=dt;
       if(m.cycle<1.53&&r>1.5){b.x+=dx/r*2.57*dt;b.z+=dz/r*2.57*dt;}
       if(m.cycle>=1.53&&!m.wind)m.wind={x:dx/r,z:dz/r};
       if(m.cycle>=2.14){
         const w=m.wind;m.wind=null;m.cycle=0;
         const contact=r<3.25&&dx*w.x+dz*w.z>.52*r;
         if(contact&&m.guard>0){m.stun=1.28;m.guard=0;say('Turned · Counter now','duel-parry');}
         else if(contact){
           m.x+=w.x*(i===3?2.25:.92);m.z+=w.z*(i===3?2.25:.92);
           m.hp--;say('Guard as the red line closes','duel-wound');
         }else{b.x+=w.x*1.6;b.z+=w.z*1.6;m.stun=.69;say('Missed · Step inside','cloth');}
       }
     }
     if(r<1.07){m.x=b.x+1.07*dx/r;m.z=b.z+1.07*dz/r;}
     if((i===3&&Math.hypot(b.x,b.z)>5.35)||(i===5&&m.enemy<=0))m.won=100+Math.round(1000/(m.time+1))+m.hp*10;
     else if(Math.hypot(m.x,m.z)>5.35||i===5&&m.hp<=0)m.lost='You lost the ring. Sidestep the red line or guard just before impact.';
   }else{
     if(kind==='aim'){
       m.aim=limit(m.aim+u*dt*8.6,-7,7);m.target=Math.sin(m.time*1.06)*5.6;
     }else if(!m.shot)m.tilt=limit(m.tilt-v*dt*42,12,78);
     if(m.held){
       m.charge+=dt;
       m.power=kind==='aim'?Math.min(1,m.charge*1.7):.16+.84*Math.abs(Math.sin(m.charge*(i===4?1.65:2)));
     }
     const b=m.shot;
     if(b&&(b.time+=dt)>=b.duration){
       if(kind==='aim'){
         const gap=Math.abs(b.aim-m.target);
         const add=b.power<.36?0:gap<.66?3:gap<1.62?2:0;
         say(add===3?'Bull’s-eye · +3':add?'+2':b.power<.36?'Draw longer':'Lead the target',add?'relic':'flint');
         m.points+=add;
       }else{m.points+=Math.round(b.range);say(Math.round(b.range)+' m');}
       m.power=0;m.shot=null;
       if(m.shots===(i===1?5:2)){
         if(m.points>=(i===1?8:i===4?90:70))m.won=m.points;
         else m.lost=i===1?'The target is moving. Aim a little ahead and draw fully.':'Try 45° and release near full power.';
       }
     }
   }
 }
 return {m,step,tick,release,aim};
}
