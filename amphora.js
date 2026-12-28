import {portrait} from './figures.js?v=20261228-guardian1';
const figures=[['young','gaia'],['kronos','baker'],['rhea','ida'],['prince','mariner'],['zeus','kronos'],['defeated','keeper'],['poseidon','zeus'],['demeter','persephone']];
const ink='#211917',yellow='#efa967';
const path='M200 48 Q290 36 380 48 L384 65 L363 72 Q332 135 426 166 Q560 226 475 446 Q445 543 359 628 L349 662 L395 679 L388 699 L192 699 L185 679 L231 662 L221 628 Q135 543 105 446 Q20 226 154 166 Q248 135 217 72 L196 65Z';
export function pottery(canvas,s,profile){
 const ctx=canvas.getContext('2d'),l=s.deeds.legends;
 const pics=new Map(),pot=new Path2D(path),chapters=window.CronusStory.chapters;
 const art=(id,x,y,h,f)=>{
   if(!pics.has(id)){const pic=new Image();pic.src=portrait(id+':');pics.set(id,pic);}
   const p=pics.get(id);
   if(p.naturalWidth){ctx.save();ctx.translate(x,y);if(f)ctx.scale(-1,1);ctx.drawImage(p,-h*.41,-h,h*.82,h);ctx.restore();}
 };
 const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const label=(v,x,y,size=18,c=ink)=>{ctx.fillStyle=c;ctx.font='bold '+size+'px Georgia';ctx.textAlign='center';ctx.fillText(v,x,y,480);};
 const border=(y,width=580)=>{
   box(0,y,width,24,ink);
   for(let x=-4;x<580;x+=24){
     ctx.strokeStyle=yellow;ctx.lineWidth=2.5;ctx.beginPath();
     ctx.moveTo(x-5,y+20);ctx.lineTo(x+14,y+20);ctx.lineTo(x+14,y+10);ctx.lineTo(x+9,y+10);ctx.lineTo(x+9,y+15);ctx.lineTo(x,y+15);ctx.lineTo(x,y+5);ctx.lineTo(x+19,y+5);ctx.lineTo(x+19,y+20);ctx.stroke();
   }
 };
 const count=r=>Object.keys(r).length;

 const choices=['promise','stores','message','command','farewell','legacy','oath','winter'];
 const memories=figures.map(([a,b],i)=>{
   const out=[a,b];
   if(i===1&&s.edict==='keep')out.push('watchman');
   if(i===2&&l.rescues.wolf)out.push('youth');
   if(i===4&&l.seals[2])out.push('cyclops');
   if(i===5&&l.rescues.camp)out.push('stonecutter');
   if(i===6&&l.gear.sail)out.push('ferryman');
   if(i===7&&count(profile.towns))out.push('zeus');
   return out;
 });
 let angle=0,last=0;
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function draw(now){
   if(!canvas.isConnected||!canvas.closest('dialog')?.open)return;
   if(now-last<56){requestAnimationFrame(draw);return;}
   last=now;if(!still)angle+=.005;
   ctx.setTransform(2,0,0,2,0,0);box(0,0,580,784,'#f2d19d');
   for(const flip of [1,-1]){
     ctx.save();ctx.translate(290,0);ctx.scale(flip,1);
     const handle=new Path2D('M63 114 C256 -46 285 174 188 271');
     for(const [color,w] of [[ink,37],[yellow,22],[ink,15]]){ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke(handle);}
     ctx.restore();
   }
   ctx.fillStyle=ink;ctx.fill(pot);ctx.save();ctx.clip(pot);
   const wash=ctx.createLinearGradient(0,0,580,0);
   for(const [f,c] of [[0,'#713822'],[.32,'#ec9958'],[.6,'#e38c49'],[1,'#5d2a1c']])wash.addColorStop(f,c);
   box(0,46,580,654,wash);border(48);border(160);border(585);border(667);
   for(let j=0;j<8;j++){
     const y=194+j*48;
     box(0,y-6,580,2,ink);
     if(j<=s.chapter)for(let i=-4;i<=4;i++){
       const phase=(i+angle%1)*.53;
       if(Math.abs(phase)>1.55)continue;
       const cast=memories[j],idx=((i-Math.floor(angle))%cast.length+cast.length)%cast.length;
       art(cast[idx],290+Math.sin(phase)*237,y+39,46,idx%2===0);
       if(l.wins[j])label('✶',290+Math.sin(phase+.23)*237,y+21,19);
     }
     else for(let x=125;x<470;x+=35)label('◇',x,y+26,22,'#9b522e');
     if(s.deeds.answers[choices[j]])label('◆',290,y+2,12);
   }
   label('C R O N U S',290,105,19);label('◆ '+(s.chapter+1)+' ◆',290,139,23);
   label('✧ '+count(l.seals)+'     ♜ '+count(profile.towns)+'     ✧ '+count(l.secrets),290,640,16);
   ctx.restore();ctx.strokeStyle=ink;ctx.lineWidth=5;ctx.stroke(pot);
   label(profile.name+' · '+chapters[s.chapter].title,290,736,26);
   label(count(l.foes)+' foes   /   '+count(l.prizes)+' feats   /   '+count(s.deeds.answers)+' choices',290,764,17);
   requestAnimationFrame(draw);
 }
 requestAnimationFrame(draw);
}
