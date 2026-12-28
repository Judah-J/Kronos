import {inArena,plots} from './districts.js?v=20261228-guardian1';
const roam=(x,z)=>walkable(x,z)&&!inArena(x,z)&&!(x<-60&&z<-20)&&!(x<-40&&x>-64&&z<-58)&&!(x>-15&&x<22&&z>8&&z<24)&&!(x>-13&&x<16&&z>38&&z<60)&&!(z<-38&&x>30&&x<67)&&!(x>49&&x<78&&z>9&&z<39)&&!plots.some(p=>Math.hypot(x-p.x,z-p.z)<4.5);
import {mainScale,lands,places,spawn,walkable,distance} from './island.js?v=20261228-guardian1';
const hostile=a=>a.kind==='wolf'||a.kind==='boar';
// Grazing areas keep herds clear of roads. A hunter can pursue across a road,
// but still has to navigate solid scenery, banks, closed gates and arena walls.
const huntingGround=(x,z)=>!inArena(x,z)&&walkable(x,z);
export const chargeSpeed=11;
export const animalKinds={
 wolf:{name:'Grey wolf',hp:3,speed:4,charge:.42,loot:{hide:1,provisions:1}},
 boar:{name:'Wild boar',hp:4,speed:2.3,charge:.8,loot:{hide:2,provisions:2}},
 goat:{name:'Goat',hp:3,speed:2.1,loot:{hide:1,provisions:1}},
 sheep:{name:'Sheep',hp:2,speed:1.4,loot:{wool:2,provisions:1}},
 deer:{name:'Deer',hp:3,speed:2.8,loot:{hide:1,provisions:2}},
 horse:{name:'Bay horse',hp:5,speed:3.1,loot:{hide:3,provisions:2}},
 bird:{name:'Shore bird',hp:1,speed:2,loot:{}}
};
export function makeWildlife(saved){
 const seeds=[['boar',-27,-5],['boar',-24,-13],['boar',-9,-7],['boar',26,13],['boar',23,8],
 ['goat',-26,-11],['goat',-22,-15],['goat',-19,-13],['goat',26,-5],
 ['sheep',12,17],['sheep',10,18],['sheep',14,19],['sheep',8,17],
 ['bird',-17,7],['bird',-18,7],['deer',-11,7],['deer',-13,10],['deer',-5,1],['deer',-9,0],['deer',-4,7],['bird',-9,24],['bird',-7,25],['bird',16,22],['bird',18,22],['bird',-27,9]];
 const animals=seeds.map(([kind,x,z],i)=>({id:'wild-'+i,kind,x:x*mainScale,z:z*mainScale,homeX:x*mainScale,homeZ:z*mainScale,hp:animalKinds[kind].hp,phase:i*1.7,mode:'roam',timer:1+i%4,downUntil:0,facing:1,anim:0}));
 for(const [i,kind] of ['goat','goat','bird','boar','bird'].entries()){
  const l=lands[i<3?1:2],x=l.x+(i%3-1)*5,z=l.z+6;
  animals.push({id:'outer-'+i,kind,x,z,homeX:x,homeZ:z,hp:animalKinds[kind].hp,phase:i*2.1,mode:'roam',timer:2+i,downUntil:0,facing:1,anim:0});
 }
 for(const [i,[kind,x,z]] of [['goat',129,114],['goat',97,110],['bird',122,120],['bird',-132,120],['sheep',-109,118],['bird',-22,128],['horse',-6,120],['horse',-9,117],['horse',7,126],['bird',5,110],['bird',3,109],['sheep',14,119],['horse',-26,24],['horse',19,23],['goat',-33,24]].entries()){
   animals.push({id:'herd-'+i,kind,x,z,homeX:x,homeZ:z,hp:animalKinds[kind].hp,phase:i*.94,mode:'roam',timer:2+i%4,downUntil:0,facing:1,anim:0});
 }
 // These packs hunt independently of the two caravan wolves.
 for(const [i,[x,z]] of [[-38,-10],[-48,-9],[35,28],[29,31],[-25,-34],[24,-28],[70,-3],[-10,40],[-60,28]].entries()){
   const kind=i%3===1?'boar':'wolf';
   animals.push({id:'hunter-'+i,wild:true,kind,x,z,homeX:x,homeZ:z,hp:animalKinds[kind].hp,phase:i,mode:'roam',timer:1,downUntil:0,facing:1,anim:0});
 }
 for(const side of [-1,1]){
   const x=places.caravan.x+side*2.2,z=places.caravan.z+.6;
   animals.push({id:'wolf-'+side,kind:'wolf',x,z,homeX:x,homeZ:z,hp:0,phase:0,mode:'roam',timer:0,downUntil:0,facing:-side,anim:0});
 }
 for(const a of animals)if(!roam(a.x,a.z)){let found=false;for(let r=.6;r<=18&&!found;r+=.6)for(let i=0;i<16;i++){const x=a.homeX+Math.cos(i*Math.PI/8)*r,z=a.homeZ+Math.sin(i*Math.PI/8)*r;if(roam(x,z)){Object.assign(a,{x,z,homeX:x,homeZ:z});found=true;break;}}}
 return animals.map(a=>{const old=saved?.find(s=>s.id===a.id);if(old&&Number.isFinite(old.x)&&Number.isFinite(old.z)&&Number.isFinite(old.hp)&&(hostile(a)?huntingGround:roam)(old.x,old.z))return {...a,...old};return a;});
}
function face(a,dx,dz,force=false){
 if(Math.abs(dx)>.22*Math.hypot(dx,dz)&&a.facing!==Math.sign(dx)&&(force||!(a.turn>0))){
   a.turn=.62;a.facing=Math.sign(dx);
 }
}
function move(a,dx,dz,speed,dt,open=roam){
 const len=Math.hypot(dx,dz);
 if(!len||dt<=0)return false;
 const travel=a.mode==='charge'?speed*dt:Math.min(speed*dt,len);
 const steps=Math.ceil(travel/.15),scale=travel/steps/len;
 let moved=false;
 for(let i=0;i<steps;i++){
   const x=a.x+dx*scale,z=a.z+dz*scale;
   if(!open(x,z))break;
   a.x=x;a.z=z;moved=true;
 }
 if(moved){face(a,dx,dz);a.anim+=dt;}
 return moved;
}
// Commit to a short sidestep when a tree or rock obstructs the chase.
// Reversing the turn each frame would pin the animal against the obstacle.
function pursue(a,dx,dz,speed,dt){
 if(a.steer>0){
   a.steer-=dt;
   if(move(a,a.sideX,a.sideZ,speed,dt,huntingGround))return;
   a.steer=0;
 }
 if(move(a,dx,dz,speed,dt,huntingGround))return;
 const side=a.side||1;
 for(const turn of [side,-side,2*side,-2*side]){
   const angle=Math.atan2(dz,dx)+turn*Math.PI/3;
   const x=Math.cos(angle),z=Math.sin(angle);
   if(!huntingGround(a.x+x*.45,a.z+z*.45))continue;
   if(move(a,x,z,speed,dt,huntingGround)){
     a.side=Math.sign(turn);a.sideX=x;a.sideZ=z;a.steer=.22;
     return;
   }
 }
}
function clearRun(a,hero){
 const count=Math.ceil(distance(a,hero)/.22);
 for(let i=1;i<count;i++){
   const t=i/count;
   if(!huntingGround(a.x+(hero.x-a.x)*t,a.z+(hero.z-a.z)*t))return false;
 }
 return true;
}
function recover(a,duration){
 a.mode='recover';a.timer=duration;
}
function hunt(a,hero,dt,gap,hurt,protectedHero){
 const wolf=a.kind==='wolf',easy=hero.difficulty==='story';
 if(a.mode==='recover'){if(a.timer<=0)a.mode='roam';return;}
 if(a.mode==='windup'||a.mode==='charge'){
   if(protectedHero){recover(a,.7);return;}
   if(a.mode==='windup'){
     if(a.timer<=0){a.mode='charge';a.timer=animalKinds[a.kind].charge;}
     return;
   }
   const moved=move(a,a.dx,a.dz,chargeSpeed,dt,huntingGround);
   if(distance(a,hero)<1.5&&clearRun(a,hero)){
     recover(a,1.4);hurt(a);
   }else if(!moved||a.timer<=0)recover(a,1.4);
   return;
 }
 const dx=hero.x-a.x,dz=hero.z-a.z;
 if(a.alert){
   if(gap>(wolf?3.3:6.5)||!clearRun(a,hero)){
     pursue(a,dx,dz,easy?4:wolf?6.8:5.3,dt);
     return;
   }
   a.mode='windup';a.timer=easy?.85:wolf?.48:.63;
   a.dx=gap?dx:a.facing;a.dz=dz;a.steer=0;
   face(a,a.dx,a.dz,true);
   return;
 }
 // Patrol the home range between encounters, including before meeting Gaia.
 if(a.returning){
   pursue(a,a.homeX-a.x,a.homeZ-a.z,3.4,dt);
   return;
 }
 if(a.timer<=0){a.phase+=1.8;a.timer=2.4;}
 if(a.timer<.38)return;
 if(!move(a,Math.cos(a.phase),Math.sin(a.phase),wolf?1.85:1.35,dt,roam)){
   if(!roam(a.x,a.z)){a.returning=true;pursue(a,a.homeX-a.x,a.homeZ-a.z,3.4,dt);}
   else a.timer=0;
 }
}
export function tickWildlife(animals,hero,dt,time,hurt,veiled=false){
 const quiet=hero.aboard||veiled||hero.deeds.isles.drum;
 const shelter=hero.chapter===0&&hero.beat===0&&distance(hero,spawn)<10||
   Object.values(places).some(p=>!p.venture&&!p.site&&distance(hero,p)<3);
 for(const a of animals){
  const wolf=a.kind==='wolf';
  if(wolf&&!a.wild&&(a.hp<=0||hero.deeds.reign.active!=='caravan')){a.hp=0;continue;}
  if(a.hp<=0){if(time<a.downUntil)continue;Object.assign(a,{hp:animalKinds[a.kind].hp,x:a.homeX,z:a.homeZ,mode:'roam',timer:3,downUntil:0});}
  a.turn=(a.turn||0)-dt;a.blocked=(a.blocked||0)-dt;
  const predator=hostile(a),easy=hero.difficulty==='story';
  const protectedHero=quiet||shelter&&(!wolf||a.wild);
  a.grazing=false;a.timer-=dt;
  const gap=distance(a,hero),range=predator?(easy?7:hero.difficulty==='heroic'?13:10)+(a.alert?2:0):a.alert?9:6;
  a.alert=!protectedHero&&gap<range;
  const homeGap=Math.hypot(a.homeX-a.x,a.homeZ-a.z);
  a.returning=homeGap>(a.returning?3:8);
  if(predator){hunt(a,hero,dt,gap,hurt,protectedHero);continue;}
  if(a.blocked>0)continue;
  let dx=Math.cos(a.phase+time*.14),dz=Math.sin(a.phase+time*.14),speed=animalKinds[a.kind].speed;
  if(a.alert&&homeGap<14){dx=a.x-hero.x;dz=a.z-hero.z;speed*=1.7;}
  else if(a.returning){dx=a.homeX-a.x;dz=a.homeZ-a.z;}
  else if(a.timer>1.3){a.grazing=true;continue;}
  if(a.timer<=0){a.timer=2+Math.abs(Math.sin(a.phase))*2;a.phase+=1.1;}
  if(!move(a,dx,dz,speed,dt)){a.phase+=1.7;a.blocked=.55;}
 }
}
const cache=new Map();
export function animalPortrait(kind,frame=0){
 const key=kind+frame;if(cache.has(key))return cache.get(key);
 const horse=kind==='horse',boar=kind==='boar',sheep=kind==='sheep',bird=kind==='bird';
 const ink=horse?'#953d1d':'#211717',line=horse?'#fbc67c':'#df9b50',clay='#ba562b';
 const p=(d,fill=ink,w=1.65,color=line)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const etch=(d,w=1.5)=>p(d,'none',w);
 const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const eye=(x,y)=>'<g transform="translate('+x+' '+y+')">'+p('M-6 0Q0 -6 6 0Q0 6 -6 0Z','#ffe4ac',1)+p('M-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0','#18120f',.5)+'</g>';
 const swing=frame>=4?0:Math.sin(frame*Math.PI/2)*18;
 let svg='<svg xmlns="http://www.w3.org/2000/svg" width="420" height="280" viewBox="0 0 240 160">';
 if(kind==='wolf'){
   for(const x of [62,80,151,171]){
     const stride=(x===62||x===171?swing:-swing);
     svg+='<g transform="rotate('+stride+' '+x+' 84)">'+p('M'+x+' 73l14 2 -9 30 4 26 12 7 -21 0 -10 -36z')+'</g>';
   }
   svg+=p('M71 64Q49 63 10 39Q17 68 54 82L40 96L66 90Q93 102 126 92L170 109L193 91L213 86L233 67L206 62L191 43L190 17L175 40L156 24L155 50L132 71Q95 63 71 64Z')+eye(194,58)
     +etch('M166 51L144 82L166 67L156 87L176 76L170 95M186 76L220 73M58 77Q75 63 84 78T71 83Q64 74 78 76M88 76Q113 86 132 78')
     +p('M196 75l6 9 3-10M210 74l3 6 5-7','#ffefd3');
 }else if(bird){
   svg+=p('M83 96L50 107L14 98L40 91L21 78L79 83')+etch('M33 95L69 94M40 104L71 89');
   svg+=etch('M108 107L103 132L81 142M102 133L123 140M140 103L157 128L144 137M156 129L176 135',3);
   svg+=p('M38 86Q91 50 152 74Q148 13 188 30L199 42L224 49L197 54Q183 56 177 77Q162 131 96 113Z')+eye(182,41);
   svg+=etch('M163 60Q166 37 174 36M157 57L172 64M157 63L171 70M155 69L168 76M104 106Q144 116 163 87');
   svg+='<g transform="rotate('+(-swing*1.8)+' 143 79)">'+p('M151 77Q120 34 66 41L35 51L53 63L27 68Q78 113 151 77Z',clay)+
    many(7,i=>etch('M'+(41+i*10)+' 71l10 13 9-12'))+etch('M50 56Q97 45 128 73M88 69q31-11 24 9q-8 9-11-1',3)+'</g>';
 }else{
   const legs=horse?[46,77,143,161]:[60,83,136,159];
   svg+=p(horse?'M52 63Q16 34 16 89Q18 115 3 136Q30 137 30 90Q28 55 51 73Z':'M73 68Q38 37 29 59Q22 80 39 76Q46 72 39 65L37 70Q26 60 36 57Q43 53 61 78Z')+
     (horse?etch('M40 58Q21 51 22 84Q23 122 13 131M19 125Q27 104 26 91'):'');
   legs.forEach((x,i)=>{
     const bend=i%2?swing:-swing;
     svg+='<g transform="rotate('+bend+' '+x+' 92) translate('+x+' 0)">'+
     p(i<2?'M-10 83Q-16 105 3 117L-9 141L-6 151H10L-2 140L15 115L14 87Z':'M-7 82L-5 116L-9 139L-4 151H13L0 140L7 114L17 83Z',i%2?ink:'#391f19')+
     etch(i<2?'M-6 141L0 140M-4 104L7 114':'M-5 141L2 140M0 108L1 118')+'</g>';
   });
   svg+=p(boar?'M42 98L43 66L56 47L65 55L79 31L86 43L101 28L107 39L127 24L138 40L151 34L181 61L185 94L142 111L90 102L59 111Z':
     horse?'M39 84Q41 44 85 56Q121 69 153 47L176 59Q178 106 141 103Q114 112 82 96L54 105Z':
     sheep?'M43 86Q36 67 54 60Q59 39 82 49Q92 33 112 46Q132 32 144 49Q168 44 171 65Q189 95 159 107Q128 119 110 108Q87 119 72 103Q48 111 43 86Z':
     'M45 79Q51 45 98 53L154 57L174 76L163 98Q120 112 88 94L53 107Z');
   if(sheep)svg+=many(15,i=>etch('M'+(66+(i%5)*19)+' '+(58+Math.floor(i/5)*17)+'q-13 6 -4 13q12 6 12-7q-3-7-9-1q1 6 4 2'));
   else svg+=etch('M60 93Q44 65 74 65Q95 65 91 82Q81 100 68 82Q65 72 77 72Q86 74 80 81M102 94Q117 103 139 93M134 78q8-13 22-11M128 85q16 17 29 0')+
    many(5,i=>p('M'+(100+i*7)+' 68l3-4 3 5-4 6Z',clay,1));
   if(horse)svg+=p('M90 56L93 85Q115 97 133 82L135 55Q116 61 90 56Z','#321e1b')+etch('M96 64L98 81Q115 90 129 78L130 63M103 72l7-7 7 7-7 6Z',2);
   svg+='<g transform="rotate('+(frame>=4?(boar?12:64)+(frame-4)*6:swing*.13)+' 155 82)">';
   if(boar)svg+=p('M150 53L176 53L188 36L192 62L214 77L232 79L226 100L194 104L171 96L149 102')+eye(190,74)+p('M196 99Q208 100 218 85Q213 110 196 109Z','#ffedbf')+etch('M223 83L224 89M167 68L179 91M155 53L163 71');
   else if(horse)svg+=p('M134 60Q147 0 192 23L205 13L201 30L230 62L221 74L193 56L185 50L179 90L154 101')+
     p('M134 58Q142 11 186 17L192 26Q161 24 149 60Z','#281a15')+many(6,i=>etch('M'+(143+5*i)+' '+(36-3*i)+'l8 6'))+
     eye(198,39)+etch('M187 22L181 47L222 70M213 56L225 50M221 61l3 3M158 51Q171 65 178 87M155 58Q159 76 170 84',2);
   else {
     svg+=p('M146 61L163 48L174 27L164 18L187 22L201 25L224 47L218 56L192 52L175 87L150 96')+eye(196,36)+etch('M204 49l13 2M166 59Q159 70 160 82');
     if(kind==='goat')svg+=p('M194 28Q167 -20 127 25Q156 4 179 34L186 36ZM200 54L189 74L189 50')+etch('M173 17L170 24M181 19L177 27');
     if(kind==='deer')svg+=etch('M191 27L169 8L151 5M177 15L159 15M180 17L181 3M195 24L204 5M199 15L216 8',3)+many(4,i=>etch('M'+(170+i*4)+' '+(49-i*4)+'l4 4'));
     if(sheep)svg+=p('M191 31Q158 9 151 36Q149 61 175 55Q196 39 173 31Q159 32 164 42L173 38Q175 44 168 47Q157 49 157 37Q165 21 184 37Z','#bf6935');
   }
   svg+='</g>';
 }
 svg+='</svg>';const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);cache.set(key,url);return url;
}
