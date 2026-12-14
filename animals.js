import {mainScale,lands,places,walkable,distance} from './island.js?v=20261213-voyage8';
export const animalKinds={
 boar:{name:'Wild boar',hp:4,speed:2.3,loot:{hide:2,provisions:2}},
 goat:{name:'Goat',hp:3,speed:2.1,loot:{hide:1,provisions:1}},
 sheep:{name:'Sheep',hp:2,speed:1.4,loot:{wool:2,provisions:1}},
 deer:{name:'Deer',hp:3,speed:2.8,loot:{hide:1,provisions:2}},
 bird:{name:'Shore bird',hp:1,speed:2,loot:{}}
};
export function makeWildlife(saved){
 const seeds=[['boar',-27,-5],['boar',-24,-13],['boar',-9,-7],['boar',19,16],['boar',23,12],
 ['goat',-26,-11],['goat',-22,-15],['goat',-19,-13],['goat',26,-5],
 ['sheep',12,17],['sheep',10,18],['sheep',14,19],['sheep',8,17],
 ['bird',-17,7],['bird',-18,7],['deer',-11,7],['deer',-13,10],['deer',-5,1],['deer',-9,0],['deer',-4,7],['bird',-9,24],['bird',-7,25],['bird',16,22],['bird',18,22],['bird',-27,9]];
 const animals=seeds.map(([kind,x,z],i)=>({id:'wild-'+i,kind,x:x*mainScale,z:z*mainScale,homeX:x*mainScale,homeZ:z*mainScale,hp:animalKinds[kind].hp,phase:i*1.7,mode:'roam',timer:1+i%4,downUntil:0,facing:1,anim:0}));
 for(const [i,kind] of ['goat','goat','bird','boar','bird'].entries()){
  const l=lands[i<3?1:2],x=l.x+(i%3-1)*5,z=l.z+6;
  animals.push({id:'outer-'+i,kind,x,z,homeX:x,homeZ:z,hp:animalKinds[kind].hp,phase:i*2.1,mode:'roam',timer:2+i,downUntil:0,facing:1,anim:0});
 }
 for(const a of animals)if(!walkable(a.x,a.z)){let found=false;for(let r=.6;r<=5&&!found;r+=.6)for(let i=0;i<16;i++){const x=a.homeX+Math.cos(i*Math.PI/8)*r,z=a.homeZ+Math.sin(i*Math.PI/8)*r;if(walkable(x,z)){Object.assign(a,{x,z,homeX:x,homeZ:z});found=true;break;}}}
 return animals.map(a=>{const old=saved?.find(s=>s.id===a.id);if(old&&Number.isFinite(old.x)&&Number.isFinite(old.z)&&Number.isFinite(old.hp)&&walkable(old.x,old.z))return {...a,...old};return a;});
}
function move(a,dx,dz,speed,dt){
 const len=Math.hypot(dx,dz)||1,steps=Math.max(1,Math.ceil(speed*dt/.15));let moved=false;
 for(let i=0;i<steps;i++){const x=a.x+dx/len*speed*dt/steps,z=a.z+dz/len*speed*dt/steps;if(!walkable(x,z)){a.phase+=1.7;break;}a.x=x;a.z=z;moved=true;}
 if(moved){a.facing=dx<0?-1:1;a.anim+=dt;}return moved;
}
export function tickWildlife(animals,hero,dt,time,hurt,veiled=false){
 for(const a of animals){
  if(a.hp<=0){if(time<a.downUntil)continue;Object.assign(a,{hp:animalKinds[a.kind].hp,x:a.homeX,z:a.homeZ,mode:'roam',timer:3,downUntil:0});}
  a.timer-=dt;const gap=distance(a,hero),safe=Object.values(places).some(p=>distance(hero,p)<4),near=!hero.aboard&&!veiled&&!safe&&gap<7;
  if(a.kind==='boar'){
   if(a.mode==='windup'){
    if(veiled){a.mode='recover';a.timer=1.3;continue;}
    if(a.timer<=0){a.mode='charge';a.timer=.8;}continue;
   }
   if(a.mode==='charge'){
    move(a,a.dx,a.dz,11,dt);if(!hero.aboard&&!veiled&&!safe&&distance(a,hero)<1.3)hurt();
    if(a.timer<=0){a.mode='recover';a.timer=1.4;}continue;
   }
   if(a.mode==='recover'){if(a.timer<=0)a.mode='roam';continue;}
   if(near){a.mode='windup';a.dx=hero.x-a.x;a.dz=hero.z-a.z;a.timer=.75;continue;}
  }
  let dx=Math.cos(a.phase+time*.14),dz=Math.sin(a.phase+time*.14),speed=animalKinds[a.kind].speed;
  if(near&&a.kind!=='boar'){dx=a.x-hero.x;dz=a.z-hero.z;speed*=1.7;}
  else if(distance(a,{x:a.homeX,z:a.homeZ})>8){dx=a.homeX-a.x;dz=a.homeZ-a.z;}
  else if(a.timer>1.3)continue;
  if(a.timer<=0){a.timer=2+Math.abs(Math.sin(a.phase))*2;a.phase+=1.1;}
  move(a,dx,dz,speed,dt);
 }
}
const cache=new Map();
export function animalPortrait(kind,frame=0){
 const key=kind+frame;if(cache.has(key))return cache.get(key);
 const ink='#27211e',line='#cc975e',swing=Math.sin(frame*Math.PI/2)*8;
 const p=(d,fill=ink,w=1.7)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+line+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 let svg='<svg xmlns="http://www.w3.org/2000/svg" width="360" height="240" viewBox="0 0 240 160">';
 if(kind==='bird'){
  svg+=p('M57 99q19-35 49-34l28-24 18 1 13 10 26 4-29 5q-3 20-26 28l-17 12-35 8z')+p('M112 77Q86 41 54 33q14 28 45 47M123 83q22-14 36-13','none')+p('m98 103-6 34-14 3m37-40 8 34 14 2','none')+p('m149 49 1 1','none',3);
 }else{
  const sheep=kind==='sheep',goat=kind==='goat',deer=kind==='deer',boar=kind==='boar';
  for(const [i,x] of [65,93,139,163].entries())svg+='<g transform="rotate('+(i%2?swing:-swing)+' '+x+' 96)">'+p('M'+x+' 88l9 2-4 38 11 13-3 4-18-2-2-9z')+'</g>';
  svg+=p(sheep?'M45 72q-2-25 26-25l9-8 13 5 14-8 14 7 14-3 15 8 14 5 7 20-7 28-20 8-19-3-17 4-14-8-17 2-22-10z':boar?'M41 88q-4-27 18-39l16-16 6 13 10-11 5 12 12-9 7 12q38-3 59 17l24 17 20 5-1 16-25 3-22-9-28 7-45-1-31-3z':'M43 82q1-30 39-33l61 4 24 10 11-27 15-12 18 9-3 24-19 23-16 20-55 7-51-6z');
  if(boar){svg+=p('M184 77 183 59l14 7m-3 36q21 10 15-7','none',3)+p('m206 93 4-1','none',3);}
  if(goat)svg+=p('M188 35q-38-43-43-11 5 18 23 11m28-7q-20-29-34-23m33 55-3 16 8-9','none',3);
  if(deer)svg+=p('M190 29 175 10m6 9-16-2m18 3 2-17m10 24 8-22m-5 13 15-5','none',3);
  if(sheep)for(let i=0;i<9;i++)svg+='<circle cx="'+(61+i%5*20)+'" cy="'+(62+Math.floor(i/5)*19)+'" r="7" fill="none" stroke="'+line+'" stroke-width="1.4"/>';
  svg+=p('M56 64q-24-17-24 4 0 10 11 8m15-7q25-18 37 0 12 22-12 22-20-2-12-16 7-7 12 1m30-15q21-4 34 10M112 96l29-3','none',1.5)+p('m197 43 1 1','none',3);
 }
 svg+='</svg>';const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);cache.set(key,url);return url;
}
