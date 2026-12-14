import {portrait} from './figures.js?v=20261213-voyage8';
export function beginBattle(root,{victory,cue,retry,mode='kronos'}){
  const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d'),status=root.querySelector('[role=status]'),keys=new Set();
  const sickle=mode==='ouranos',heroId=sickle?'kronos-young':'zeus',bossId=sickle?'ouranos':'kronos',heroName=sickle?'Kronos':'Zeus',bossName=sickle?'Ouranos':'Kronos',maxHero=sickle?6:4,maxBoss=sickle?10:24;
  const images={};for(const id of [heroId,bossId]){const img=new Image();img.src=portrait(id);images[id]=img;}
  const hero={x:140,y:220,hp:maxHero,hurt:0},boss={x:500,y:160,hp:maxBoss},bolts=[],rocks=[],marks=[];
  const counter=root.querySelector('[data-counter]'),dodgeButton=root.querySelector('[data-battle=dodge]');
  let dash=null,dodgeReady=0,dodgeRequested=false,charged=false,facing=1;
  let time=0,last=performance.now(),shot=0,footstep=0,attack=1.2,frame,stopped=false,ended=false,firing=false;
  const walkImage=new Image();walkImage.src='./art/'+heroId+'-stride.webp';
  let heroWalking=false;
  const W=680,H=370,speed=155,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  canvas.width=W;canvas.height=H;
  const controls={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};
  function down(e){if(controls[e.code]){keys.add(controls[e.code]);e.preventDefault();}if(e.code==='Space'&&e.target?.tagName!=='BUTTON'){firing=true;e.preventDefault();}if(e.code.startsWith('Shift')&&!e.repeat){dodgeRequested=true;e.preventDefault();}}
  function up(e){keys.delete(controls[e.code]);if(e.code==='Space')firing=false;}
  function release(){keys.clear();firing=false;dodgeRequested=false;}
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',release);
  const controller=new AbortController();
  for(const b of root.querySelectorAll('[data-battle]')){
    b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);const key=b.dataset.battle;if(key==='fire')firing=true;else if(key==='dodge')dodgeRequested=true;else keys.add(key);},{signal:controller.signal});
    const end=()=>{const key=b.dataset.battle;if(key==='fire')firing=false;else keys.delete(key);};
    b.addEventListener('pointerup',end,{signal:controller.signal});b.addEventListener('pointercancel',end,{signal:controller.signal});
  }
  canvas.addEventListener('pointerdown',e=>{e.preventDefault();canvas.setPointerCapture(e.pointerId);firing=true;},{signal:controller.signal});
  canvas.addEventListener('pointerup',()=>firing=false,{signal:controller.signal});
  canvas.addEventListener('pointercancel',()=>firing=false,{signal:controller.signal});
  function hurt(){
    if(dash){
      if(!charged){charged=true;cue('craft');}
      return;
    }
    if(time<hero.hurt)return;
    hero.hp--;hero.hurt=time+1;cue('flint');
  }
  function shoot(){const a=Math.atan2(boss.y-hero.y,boss.x-hero.x);const reach=sickle?35:0,velocity=sickle?180:420;bolts.push({x:hero.x+Math.cos(a)*reach,y:hero.y-12+Math.sin(a)*reach,vx:Math.cos(a)*velocity,vy:Math.sin(a)*velocity,life:sickle?.25:1.8,power:charged?3:1});shot=time+.32;charged=false;cue('story');}
  function finish(won){
    ended=true;release();status.textContent=won?bossName+' is defeated. Your story continues.':heroName+' falls. Try again and move clear of the gold attack marks.';
    const button=root.querySelector('[data-finish]');button.hidden=false;button.textContent=won?'Claim victory':'Try again';button.onclick=()=>{cleanup();if(won)victory();else retry();};button.focus();
  }
  function drawPerson(id,p,h){
    ctx.save();if(id===heroId&&time<hero.hurt&&Math.floor(time*12)%2)ctx.globalAlpha=.4;
    ctx.fillStyle='#362a2455';ctx.beginPath();ctx.ellipse(p.x,p.y+10,21,7,0,0,Math.PI*2);ctx.fill();
    if(id===heroId&&facing<0){ctx.translate(2*p.x,0);ctx.scale(-1,1);}
    const img=images[id];if(id===heroId&&heroWalking&&walkImage.complete&&walkImage.naturalWidth){const frame=Math.floor(time/.12)%8;ctx.drawImage(walkImage,frame*408,0,408,504,p.x-h*.4,p.y-h+12,h*.8,h);}else if(img.complete&&img.naturalWidth)ctx.drawImage(img,p.x-h*.4,p.y-h+12,h*.8,h);
    ctx.restore();
  }
  function loop(now){
    if(stopped)return;const dt=document.hidden?0:Math.min(.04,(now-last)/1000);last=now;
    if(!ended){
      time+=dt;let dx=Number(keys.has('right'))-Number(keys.has('left')),dy=Number(keys.has('down'))-Number(keys.has('up')),len=Math.hypot(dx,dy)||1;
      if(dx)facing=Math.sign(dx);
      if(dash&&time>=dash.until)dash=null;
      if(dodgeRequested){
        dodgeRequested=false;
        if(time>=dodgeReady){
          const awayX=hero.x-boss.x,awayY=hero.y-boss.y,away=Math.hypot(awayX,awayY)||1;
          dash={x:dx||dy?dx/len:awayX/away,y:dx||dy?dy/len:awayY/away,until:time+.24};
          dodgeReady=time+.95;cue('cloth');
        }
      }
      if((dx||dy)&&time>=footstep){cue('step');footstep=time+.4;}
      heroWalking=!!(dash||dx||dy);
      hero.x=clamp(hero.x+(dash?dash.x*470:dx/len*speed)*dt,35,W-35);hero.y=clamp(hero.y+(dash?dash.y*470:dy/len*speed)*dt,100,H-30);
      if(firing&&!dash&&time>=shot)shoot();
      const angle=Math.atan2(hero.y-boss.y,hero.x-boss.x);
      boss.x=clamp(boss.x+Math.cos(angle)*24*dt,55,W-55);boss.y=clamp(boss.y+Math.sin(angle)*24*dt,105,H-45);
      if(time>=attack){attack=time+1.65;marks.push({x:hero.x,y:hero.y,hit:time+1,r:52,done:false});const a=Math.atan2(hero.y-boss.y,hero.x-boss.x);rocks.push({x:boss.x,y:boss.y,vx:Math.cos(a)*135,vy:Math.sin(a)*135,life:5});}
      for(const m of marks){if(!m.done&&time>=m.hit){m.done=true;cue('wood');if(Math.hypot(hero.x-m.x,hero.y-m.y)<m.r+10)hurt();}}
      for(let i=marks.length-1;i>=0;i--)if(time>marks[i].hit+.35)marks.splice(i,1);
      for(const r of rocks){r.x+=r.vx*dt;r.y+=r.vy*dt;r.life-=dt;if(Math.hypot(hero.x-r.x,hero.y-r.y)<23){hurt();r.life=0;}}
      for(const b of bolts){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(Math.hypot(b.x-boss.x,b.y-boss.y)<34){boss.hp-=b.power;b.life=0;}}
      for(const list of [rocks,bolts])for(let i=list.length-1;i>=0;i--)if(list[i].life<=0)list.splice(i,1);
      if(Math.hypot(hero.x-boss.x,hero.y-boss.y)<40)hurt();
      const health=heroName+' '+hero.hp+' / '+maxHero+' · '+bossName+' '+Math.max(0,boss.hp)+' / '+maxBoss;
      if(status.textContent!==health)status.textContent=health;
      const ready=time>=dodgeReady;
      if(dodgeButton){dodgeButton.disabled=!ready;dodgeButton.textContent=ready?'Dodge · Shift':'Dodge recovering';}
      const feedback=charged?'Counter ready · next hit deals triple damage':ready?'Dodge ready':'Dodge recovering';
      if(counter&&counter.textContent!==feedback)counter.textContent=feedback;
      if(boss.hp<=0)finish(true);else if(hero.hp<=0)finish(false);
    }
    ctx.fillStyle='#b68a56';ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#372a29';ctx.fillRect(0,0,W,70);ctx.strokeStyle='#e2b97b';ctx.lineWidth=2;
    for(let x=15;x<W;x+=36){ctx.strokeRect(x,15,24,26);ctx.strokeRect(x+7,22,10,12);}
    ctx.strokeStyle='#684b3655';for(let y=110;y<H;y+=45){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
    for(const m of marks){ctx.fillStyle=m.done?'#b85232cc':'#f4ce6555';ctx.strokeStyle='#fbe5a3';ctx.lineWidth=3;ctx.beginPath();ctx.arc(m.x,m.y,m.r*(m.done?1:clamp(1-(m.hit-time),.12,1)),0,Math.PI*2);ctx.fill();ctx.stroke();}
    if(dash||charged){ctx.strokeStyle=dash?'#f3da9d':'#fff0a3';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(hero.x,hero.y+5,26,11,0,0,Math.PI*2);ctx.stroke();}
    drawPerson(bossId,boss,sickle?140:115);drawPerson(heroId,hero,86);
    ctx.fillStyle='#4f4641';for(const r of rocks){ctx.beginPath();ctx.arc(r.x,r.y,11,0,Math.PI*2);ctx.fill();}
    for(const b of bolts){ctx.strokeStyle=b.power>1?'#fffdf2':'#fff2a1';ctx.lineWidth=b.power>1?8:4;ctx.beginPath();if(sickle){ctx.arc(b.x,b.y,19,-1.6,1.6);}else{ctx.moveTo(b.x-14,b.y-8);ctx.lineTo(b.x+2,b.y-2);ctx.lineTo(b.x-4,b.y+5);ctx.lineTo(b.x+13,b.y+9);}ctx.stroke();}
    frame=requestAnimationFrame(loop);
  }
  root.querySelector('[data-finish]').hidden=true;frame=requestAnimationFrame(loop);
  function cleanup(){stopped=true;cancelAnimationFrame(frame);release();controller.abort();window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',release);}
  return cleanup;
}
