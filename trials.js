import {portrait} from './figures.js?v=20261213-voyage8';
import {animalPortrait} from './animals.js?v=20261213-voyage8';

const width=680,height=352;
const keysByCode={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

export function playTrial(root,kind,finish,cue){
 const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d'),message=root.querySelector('[role=status]'),endButton=root.querySelector('[data-finish]');
 canvas.width=width;canvas.height=height;
 const controller=new AbortController(),events={signal:controller.signal};
 const pressed=new Set();
 const escape=kind==='escape';
 const playerImage=new Image(),otherImage=new Image();
 playerImage.src=portrait(escape?'rhea':kind);
 otherImage.src=escape?portrait('keeper'):animalPortrait('boar');
 let frame,last=performance.now(),time=0,goal=null,ended=false,decoyRequested=false,simulate,draw,reset;
 const player={x:0,y:0,facing:1};
 function controls(dt,speed){
   let x=Number(pressed.has('right'))-Number(pressed.has('left')),y=Number(pressed.has('down'))-Number(pressed.has('up'));
   if((x||y))goal=null;
   if(goal){
     x=goal.x-player.x;y=goal.y-player.y;
     if(Math.hypot(x,y)<speed*dt+2){goal=null;return;}
   }
   const length=Math.hypot(x,y);
   if(!length)return;
   if(Math.abs(x)>.1)player.facing=Math.sign(x);
   const nx=clamp(player.x+x/length*speed*dt,19,width-19),ny=clamp(player.y+y/length*speed*dt,28,height-21);
   if(!blocked(nx,player.y))player.x=nx;
   if(!blocked(player.x,ny))player.y=ny;
 }
 let blocked=()=>false;
 function place(x,y){Object.assign(player,{x,y});goal=null;}
 function status(text){if(message.textContent!==text)message.textContent=text;}
 function halt(won,text){
   ended=true;pressed.clear();goal=null;status(text);
   endButton.hidden=false;endButton.textContent=won?(escape?'Board the skiff':'Take the bronze crest'):'Try again';
   endButton.onclick=()=>{
     if(won){stop();finish();return;}
     ended=false;time=0;endButton.hidden=true;reset();canvas.focus({preventScroll:true});
   };
   endButton.focus({preventScroll:true});
 }
 function figure(image,p,h,w=h*.81){
   if(!image.complete||!image.naturalWidth)return;
   ctx.save();ctx.translate(p.x,p.y);ctx.scale(p.facing||1,1);
   ctx.drawImage(image,-w/2,-h+8,w,h);ctx.restore();
 }
 function circle(x,y,r,fill,stroke=null){
   ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
   if(stroke){ctx.strokeStyle=stroke;ctx.stroke();}
 }
 function rectangle(x,y,w,h,fill){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);}
 window.addEventListener('keydown',e=>{
   if(e.ctrlKey||e.metaKey||e.altKey||ended)return;
   if(keysByCode[e.code]){pressed.add(keysByCode[e.code]);e.preventDefault();}
   if(escape&&e.code==='KeyF'&&!e.repeat){decoyRequested=true;e.preventDefault();}
 },events);
 window.addEventListener('keyup',e=>pressed.delete(keysByCode[e.code]),events);
 window.addEventListener('blur',()=>pressed.clear(),events);
 canvas.addEventListener('pointerdown',e=>{
   if(ended||e.button!==0)return;
   const rect=canvas.getBoundingClientRect();
   goal={x:(e.clientX-rect.left)*width/rect.width,y:(e.clientY-rect.top)*height/rect.height};
 },events);
 root.querySelector('[data-decoy]')?.addEventListener('click',()=>{decoyRequested=true;},events);

 if(escape){
   const walls=[{x:122,y:108,w:185,h:33},{x:354,y:108,w:185,h:33},{x:148,y:230,w:166,h:33},{x:361,y:230,w:185,h:33}];
   const guards=[{x:88,y:187,home:88,phase:0},{x:335,y:187,home:335,phase:2.1},{x:580,y:173,home:580,phase:4.2}];
   let alarm,decoy,spent,cover,decoyButton=root.querySelector('[data-decoy]');
   const reeds=[{x:92,y:290,w:70,h:36},{x:327,y:287,w:75,h:36},{x:528,y:287,w:70,h:36}];
   const inside=(x,y,r)=>x>r.x&&x<r.x+r.w&&y>r.y&&y<r.y+r.h;
   blocked=(x,y)=>walls.some(r=>x>r.x-7&&x<r.x+r.w+7&&y>r.y-7&&y<r.y+r.h+7);
   reset=()=>{
     place(42,186);alarm=false;decoy=null;spent=false;cover=false;decoyRequested=false;
     guards.forEach(g=>Object.assign(g,{x:g.home,y:187}));
     decoyButton.disabled=false;decoyButton.textContent='Place decoy · F';
   };
   simulate=dt=>{
     controls(dt,alarm?185:145);
     cover=reeds.some(r=>inside(player.x,player.y,r));
     if(decoyRequested){
       decoyRequested=false;
       if(!spent&&!alarm){decoy={x:player.x,y:player.y,until:time+4.5};spent=true;decoyButton.disabled=true;decoyButton.textContent='Decoy placed';cue('cloth');}
     }
     for(const guard of guards){
       const patrol={x:guard.home+Math.sin(time*.8+guard.phase)*8,y:185+Math.cos(time*1.2+guard.phase)*107};
       const watching=decoy&&time<decoy.until;
       const target=alarm?player:watching?decoy:patrol;
       const distance=gap(guard,target)||1,speed=alarm?142:watching?112:69,move=Math.min(speed*dt,distance);
       const x=guard.x+(target.x-guard.x)/distance*move,y=guard.y+(target.y-guard.y)/distance*move;
       if(!blocked(x,guard.y))guard.x=x;
       if(!blocked(guard.x,y))guard.y=y;
       if(!watching&&!cover&&!alarm&&gap(guard,player)<48&&!walls.some(w=>inside((guard.x+player.x)/2,(guard.y+player.y)/2,w))){alarm=true;decoyButton.disabled=true;cue('flint');}
       if(alarm&&gap(guard,player)<15){halt(false,'A guard caught Rhea. Try the reeds or leave the decoy before crossing the courtyard.');return;}
     }
     if(player.x>628&&player.y>135&&player.y<217){halt(true,alarm?'Rhea reaches the skiff ahead of the guards.':'Rhea reaches the skiff unseen.');return;}
     status(alarm?'Spotted. Run to the skiff on the right.':cover?'Hidden in the reeds.':spent?'The guards are searching for the cradle.':'Reach the skiff on the right. Reed cover runs along the bottom.');
   };
   draw=()=>{
     rectangle(0,0,width,height,'#252e37');rectangle(13,26,609,302,'#35373c');
     rectangle(13,153,609,67,'#554e46');rectangle(15,46,605,47,'#404343');
     rectangle(13,274,609,55,'#374040');rectangle(622,0,58,height,'#203d48');
     for(const w of walls){rectangle(w.x+4,w.y+7,w.w,w.h,'#222321');rectangle(w.x,w.y,w.w,w.h,'#73675b');rectangle(w.x,w.y,w.w,5,'#a19778');}
     for(const r of reeds){rectangle(r.x,r.y,r.w,r.h,'#29382c');ctx.strokeStyle='#80865b';for(let i=0;i<12;i++){ctx.beginPath();ctx.moveTo(r.x+i*6,r.y+r.h-1);ctx.lineTo(r.x+i*6+4,r.y+5+i%3*5);ctx.stroke();}}
     rectangle(614,160,47,33,'#a18663');
     ctx.fillStyle='#cfab71';ctx.beginPath();ctx.ellipse(654,179,13,37,0,0,Math.PI*2);ctx.fill();
     rectangle(645,151,19,54,'#654834');
     if(decoy&&time<decoy.until){circle(decoy.x,decoy.y,11,'#a18056','#e9cba3');rectangle(decoy.x-9,decoy.y-14,18,8,'#e2c49d');}
     for(const guard of guards){circle(guard.x,guard.y,48,alarm?'#ad522640':'#e5b55930');figure(otherImage,guard,45);circle(guard.x+7,guard.y-25,5,'#ffb96a');}
     figure(playerImage,player,58);circle(player.x+player.facing*9,player.y-23,5,'#dec6a3');
   };
 }else{
   const pillars=[{x:172,y:96},{x:514,y:94},{x:340,y:282}];
   const boar={x:340,y:143};
   let phase,until,dirX,dirY,health,safeUntil;
   blocked=(x,y)=>pillars.some(p=>!p.broken&&gap({x,y},p)<26);
   reset=()=>{
     place(76,178);Object.assign(boar,{x:340,y:143,facing:-1});pillars.forEach(p=>p.broken=false);
     phase='stalk';until=1.4;health=4;safeUntil=0;dirX=-1;dirY=0;
   };
   simulate=dt=>{
     controls(dt,163);
     if(phase==='stalk'&&time>=until){
       const distance=gap(boar,player)||1;
       dirX=(player.x-boar.x)/distance;dirY=(player.y-boar.y)/distance;
       boar.facing=dirX<0?-1:1;phase='warning';until=time+.9;
     }else if(phase==='warning'&&time>=until){phase='charge';until=time+2;cue('wood');}
     else if(phase==='charge'){
       const x=boar.x+dirX*375*dt,y=boar.y+dirY*375*dt;
       const hit=pillars.find(p=>!p.broken&&gap({x,y},p)<31);
       if(hit){hit.broken=true;phase='recover';until=time+1.2;cue('flint');}
       else if(x<20||x>width-20||y<30||y>height-20||time>=until){phase='recover';until=time+1;}
       else{boar.x=x;boar.y=y;}
       if(!hit&&gap(boar,player)<24&&time>=safeUntil){health--;safeUntil=time+1.3;cue('flint');}
     }else if(phase==='recover'&&time>=until){phase='stalk';until=time+.65;}
     else if(phase==='stalk'){
       // Close in just enough to reopen the center of the arena between charges.
       const center={x:width/2,y:height/2},distance=gap(boar,center)||1;
       boar.x+=(center.x-boar.x)/distance*Math.min(distance,45*dt);
       boar.y+=(center.y-boar.y)/distance*Math.min(distance,45*dt);
     }
     const broken=pillars.filter(p=>p.broken).length;
     if(health<=0){halt(false,'The bronze boar drove you off. Put a pillar between you and its charge.');return;}
     if(broken===pillars.length){halt(true,'The third impact cracks its armor. The bronze boar bows and leaves its crest.');return;}
     status('Health '+health+' / 4 · Pillars '+broken+' / 3'+(phase==='warning'?' · Charge marked. Step aside.':''));
   };
   draw=()=>{
     rectangle(0,0,width,height,'#8c684c');rectangle(12,12,width-24,height-24,'#b28b65');
     ctx.strokeStyle='#715031';ctx.lineWidth=2;ctx.strokeRect(22,23,width-44,height-46);
     if(phase==='warning'){
       ctx.setLineDash([8,5]);ctx.strokeStyle='#fff0ab';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(boar.x,boar.y);ctx.lineTo(boar.x+dirX*800,boar.y+dirY*800);ctx.stroke();ctx.setLineDash([]);
     }
     for(const p of pillars){
       if(p.broken){for(let i=0;i<5;i++)circle(p.x+i*8-17,p.y+(i%2)*11,9,'#877460');continue;}
       circle(p.x,p.y,26,'#3f332b55');rectangle(p.x-14,p.y-42,28,48,'#e1c092');rectangle(p.x-19,p.y-45,38,8,'#c9a375');
       for(let i=0;i<4;i++)rectangle(p.x-10+i*6,p.y-35,2,36,'#9b7756');
     }
     circle(boar.x,boar.y,22,'#4b352b44');
     ctx.save();ctx.filter='sepia(.65) saturate(1.5) brightness(1.42)';figure(otherImage,boar,57,85);ctx.restore();
     figure(playerImage,player,60);
   };
 }
 endButton.hidden=true;
 reset();
 canvas.focus({preventScroll:true});
 function loop(now){
   const dt=document.hidden?0:Math.min(.05,(now-last)/1000);last=now;
   if(!ended){time+=dt;simulate(dt);}
   draw();frame=requestAnimationFrame(loop);
 }
 function stop(){controller.abort();cancelAnimationFrame(frame);pressed.clear();}
 frame=requestAnimationFrame(loop);
 return stop;
}
