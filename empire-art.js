import * as T from './vendor/three.module.min.js';
import {places,height} from './island.js?v=20261218-olive1';
import {ventures,availableVenture,incidents,road} from './reign.js?v=20261218-olive1';
import {depthSites,origin,radar,deep} from './depth.js?v=20261218-olive1';

const ink=0x281f21,bronze=0xc66b36,cream=0xe1c38d,red=0xaf3b25,gold=0xffc864,sea=0x54cfca;
const group=parent=>{const g=new T.Group();parent.add(g);return g;};
const block=new T.BoxGeometry(),stone=new T.DodecahedronGeometry(.5),pillar=new T.CylinderGeometry(.43,.53,1,10);
const hoop=new T.TorusGeometry(1,.065,6,40),disc=new T.CircleGeometry(1,36);
// Baked ceramic planes keep the relief readable in the unlit paper world.
for(const geometry of [block,stone,pillar,hoop,disc]){
 const n=geometry.getAttribute('normal'),colors=[];
 for(let j=0;j<n.count;j++){
   const light=.7+.23*n.getY(j)-.17*n.getX(j)+.12*n.getZ(j);
   colors.push(light,light*.97,light*.91);
 }
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
}
const palette=new Map();
function shape(parent,geo,c,x,y,z,w,h,d,alpha=1){
 const k=c+'/'+alpha;
 if(!palette.has(k)){
   const params={color:c,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1};
   palette.set(k,new T.MeshBasicMaterial({...params,vertexColors:c!==gold&&alpha===1}));
 }
 const o=new T.Mesh(geo,palette.get(k));o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o;
}
const box=(g,c,...args)=>shape(g,block,c,...args);
function circle(g,c,x,z,r,y=.09,solid=false,opacity=1){
 const o=shape(g,solid?disc:hoop,c,x,y,z,r,r,r,opacity);o.rotation.x=-Math.PI/2;return o;
}
function column(g,x,z,h=3){
 box(g,cream,x,.24,z,1.05,.48,1.05);
 shape(g,pillar,cream,x,h/2,z,.82,h,.82);
 box(g,bronze,x,h-.34,z,.91,.18,.91);
 box(g,cream,x,h,z,1.12,.33,1.12);
}
function lintel(g,x,h,z,w){
 box(g,bronze,x,h+.33,z,w,.62,1.05);
 box(g,ink,x,h+.34,z+.54,w,.37,.045);
 for(let i=-w*.5+.35;i<w*.5;i+=.65)box(g,cream,x+i,h+.34,z+.58,.2,.2,.045).rotation.z=.785;
 box(g,cream,x,h+.72,z,w+.42,.22,1.28);
}
function wheel(g,x,y,z,r){
 shape(g,hoop,gold,x,y,z,r,r,r);
 for(let k=0;k<4;k++)box(g,bronze,x,y,z,r*2,.092,.16).rotation.z=k*Math.PI/4;
 box(g,gold,x,y,z,.22,.22,.24);
}
function stairs(g,x,z){
 for(let i=0;i<4;i++)box(g,i%2?bronze:cream,x,.1+i*.12,z+.44*i,3,.23,.46);
}
function chest(g,c=gold){
 box(g,bronze,0,.53,0,1.8,1,.95);
 for(const x of [-.67,.67])box(g,ink,x,.57,0,.15,1.15,1);
 box(g,c,0,.83,.52,1.88,.14,.1);
 box(g,c,0,.69,.55,.35,.41,.09);
}
function spring(g){
 for(let i=-2;i<=2;i++)shape(g,stone,0x817066,i*1.1,1.15,-.85,2.2,3.8-Math.abs(i)*.5,2.25);
}
function sapling(g){
 shape(g,pillar,0x613520,0,1.7,0,.66,3.4,.66);
 for(let i=0;i<5;i++){
   const x=Math.cos(i*2.45),z=Math.sin(i*2.45);
   shape(g,stone,i%2?0x52603b:0x88813d,x,3.75+.6*z,z,2.35,1.86,2.2);
   shape(g,stone,bronze,x*1.57,3+.4*z,z*1.4,.33,.42,.32);
 }
}
export function installReign(scene,person,clickables){
 const sites=[],fires=[],liquid=[],world=group(scene),lower=group(scene);
 const actor=(parent,name,h,x,z)=>{
   const o=person(0,0,name,h);parent.add(o);o.position.set(x,.08,z);
   if(name.startsWith('animal-'))o.scale.x=h*1.5;
   return o;
 };
 function bind(o,target){o.userData.target=target;clickables.push(o);}
 for(const id of Object.keys(ventures)){
   const p=places[id],g=group(world);
   g.position.set(p.x,height(p.x,p.z),p.z);
   const target={kind:'place',id};
   const circleMark=circle(g,gold,0,0,1.05,.11,false,.7);
   const sign=shape(g,stone,gold,0,3.3,0,.34,.57,.34);
   sites.push({id,g,sign,circleMark});
   if(incidents[id])actor(g,({blaze:'weaver',caravan:'herald',sail:'ferryman',camp:'baker'})[id]||'reaper',2.85,-1,0);
   if(id==='charter'){
     actor(g,'reaper',2.95,-1.25,0);box(g,bronze,0,.75,0,.26,1.5,.27);
     box(g,cream,0,1.44,0,2.25,.61,.25);box(g,red,0,1.44,.14,1.73,.1,.12);
   }else if(id==='kid'||id==='lamb'){
     actor(g,id==='kid'?'animal-goat-0':'animal-sheep-0',1.18,.9,.46);
     box(g,id==='kid'?0x64331c:red,1,.65,.68,id==='kid'?2.6:.17,.2,.21).rotation.z=-.3;
   }else if(id==='caravan'){
     box(g,bronze,.86,.86,0,2.6,.49,1.45);
     for(const x of [.25,1.45]){
       wheel(g,x,.65,.79,.56);
       shape(g,stone,cream,x,1.44,0,1.34,1.38,1.4);
     }
   }else if(id==='blaze'){
     sapling(g);
     for(const x of [-.68,0,.68])fires.push(shape(g,stone,x?0xff5a1b:gold,x,1,.7,.74,2,1,.92));
   }else if(id==='house'||id==='tower'){
     const h=id==='tower'?5:3;
     box(g,cream,0,h/2,-1.26,4.6,h,2.4);
     box(g,ink,0,1.2,.05,1.53,2.4,.2);
     for(const side of [-1,1]){
       column(g,side*1.8,.48,h);
       box(g,red,side*1.24,h+1.13,-.85,3,.32,4.85).rotation.z=-side*.28;
     }
     lintel(g,0,h,.5,5);
     if(id==='tower')actor(g,'watchman',2.72,1,1);
   }else if(id==='monument'||id==='camp'){
     for(const k of [-1,1])column(g,k*1.44,-1);
     lintel(g,0,3,-1,4.1);box(g,bronze,0,.45,-1,1.9,.86,.8);
     shape(g,stone,gold,0,1.27,-1,.4,.91,.42);
   }else if(id==='ropeWest'||id==='ropeEast'||id==='ford'){
     for(const side of [-1,1]){
       shape(g,pillar,bronze,0,1,side,.39,2,.39);
       for(const y of [1.5,1.76])box(g,cream,0,y,side,.48,.12,.48);
     }
     if(id==='ropeWest'){
       box(g,cream,6,2.4,0,12,.1,.1);
       box(g,cream,0,1.5,0,.09,2,.1);
     }
     if(id==='ford')for(let i=1;i<=11;i++)box(g,bronze,i*.68,.22+.43*Math.sin(i*Math.PI/12),i*.26,.6,.15,1.87).rotation.y=-.35;
   }else if(id==='fall'||id==='den'||id==='landslip'||id==='springboard'){
     spring(g);
     if(id==='fall')for(let j=-2;j<=2;j++)liquid.push(box(g,j%2?sea:0xc3ffeb,j*.4,1.65,.27,.42,3.4,.25,.72));
     if(id==='den')shape(g,stone,ink,0,.32,.12,2.5,3,1.6);
   }else if(id==='track')sapling(g);
   else if(id==='reeds')for(let i=0;i<13;i++)shape(g,pillar,0x888240,Math.sin(i),.97,Math.cos(i),.13,1.7+.07*i,.14).rotation.z=.1*Math.sin(i);
   else if(id==='herd')actor(g,'animal-sheep-0',1.65,1,0);
   else{
     box(g,bronze,.8,.42,0,3,.83,1.41).rotation.z=-.16;
     box(g,ink,1,1.5,0,.17,2.8,.19).rotation.z=.37;
     box(g,cream,.58,1.95,0,1.57,1.08,.13).rotation.z=.37;
   }
   for(const o of g.children)bind(o,target);
 }
 // Structures around the court change with the decrees and take damage during the siege.
 const works=group(world),ramparts=[],canal=group(works),watch=group(works),shrine=group(works);
 const court=places.court;
 works.position.set(court.x,height(court.x,court.z),court.z);
 for(const side of [-1,1]){
   const g=group(works);ramparts.push(g);
   for(let i=0;i<4;i++){
     box(g,i%2?0x9c7356:0xb99165,side*5.21,i*.68+.35,2.5,5.42,.63,.91);
     box(g,cream,side*(3+i*1.39),2.94,2.5,.84,.56,.91);
   }
   column(g,side*2.7,2.5,3.25);
   column(canal,side*2.55,-4,3.7);
   column(shrine,side*1.18,0,2.3);
 }
 lintel(canal,0,3.7,-4,7);
 box(canal,sea,0,4.66,-4,7,.22,.65,.85);
 circle(canal,sea,0,1,3,.15,true,.48);
 for(const x of [-2.1,2.1])liquid.push(box(canal,sea,x,2.28,-3.46,.45,4.66,.44,.77));
 watch.position.set(-5,0,-4);actor(watch,'watchman',3,0,0);
 shrine.position.set(-6,0,1);lintel(shrine,0,2.3,0,3.5);shape(shrine,stone,gold,0,1,0,.7,1.55,.76);
 const paved=group(world),farm=group(world);
 for(let i=0;i<44;i++){
   const {x,z}=road(i/43);
   box(paved,i%2?0xccac79:0xd5b98c,x,height(x,z)+.045,z,2.88,.12,.92).rotation.y=-.62;
 }
 for(let i=0;i<5;i++)for(let j=0;j<7;j++){
   const x=places.charter.x-3+i*1.31,z=places.charter.z-2-j*.63,y=height(x,z);
   const crop=shape(farm,pillar,i%2?0xd99f42:0xe5b357,x,y+.41,z,.46,.82,.38);
   crop.rotation.z=.23*Math.sin(i+j);
   shape(farm,stone,cream,x,y+.91,z,.48,.58,.43);
 }
 const field=circle(scene,sea,0,0,1,0,true,.45);

 // One shared lower stage. All interactive props have a matching pointer target.
 lower.position.set(0,1,origin);
 box(lower,0x161820,0,-.67,0,110,1,110);
 const floors={};
 for(const [id,color] of Object.entries({tide:0x27626b,shade:0x56424a,cliff:0x936044,vault:0x7c4631,house:0xac7650})){
   const g=floors[id]=group(lower);
   box(g,color,0,-.12,0,20,.24,20);
 }
 for(const x of [-9.7,9.7]){
   box(lower,bronze,x,.25,0,.6,.5,20);
   for(let z=-9;z<=9;z+=4)column(lower,x,z,2.7);
 }
 box(lower,ink,0,.8,-10,20,1.6,.54);
 for(let i=-8;i<=8;i+=4)column(lower,i,-10,3.67);
 lintel(lower,0,3.67,-10,19.4);
 for(let j=0;j<2;j++){
   const k=j?1:-1;
   for(let i=-8;i<=8;i+=2)box(lower,cream,i,.039,k*9.38,.52,.05,.52).rotation.y=.785;
   const border=circle(lower,bronze,0,0,7+j*.67,.05);
   border.scale.z=.51;border.scale.x=border.scale.y=7+j*.67;
   if(j)for(let i=0;i<30;i++){
     const a=i*Math.PI/15;
     box(lower,cream,7.33*Math.cos(a),.054,7.33*Math.sin(a),.33,.035,.31).rotation.y=a+.78;
   }
   for(let i=-7;i<=7;i+=2)box(lower,cream,k*8.95,.039,i,.39,.04,.39).rotation.y=.785;
   box(floors.cliff,ink,0,.046,k*4,19.5,.09,1.08);
   for(const offset of [-.58,.58])box(floors.cliff,0xff633a,0,.09,k*4+offset,19.5,.06,.11,.93);
   circle(floors.shade,ink,k*4,1,1.9,.13,true,.82);
   column(floors.shade,k*4,-.2,2.53);
 }
 const ripples=[];
 for(let i=0;i<34;i++)ripples.push(box(floors.tide,0x92d3c7,Math.sin(3.4*i)*8.5,.11,-8+(i*1.69)%12,.57+i%3*.36,.025,.092,.55));
 box(floors.tide,bronze,0,.025,6.58,18.7,.1,5.5);
 const guard=actor(floors.shade,'watchman',3.2,0,0);
 const patrol=circle(floors.shade,0xf35331,0,0,3.15,.12,false,.83);
 const captive=actor(floors.shade,'reaper',2.6,5,-7);
 const wreck=group(floors.tide);
 for(let i=-3;i<=3;i++)box(wreck,i%2?bronze:ink,i*.89,.41,-3+.15*i,1,.93,3.5-i*i*.23).rotation.z=i*.17;
 box(wreck,bronze,0,1.51,-3,.26,5,.21).rotation.z=-.91;
 const ward=group(floors.tide);ward.position.z=-5;
 const wake=circle(ward,0xffca6a,0,0,1,.16,false,.9);
 shape(ward,stone,ink,0,1.3,0,2.2,2.2,1.42);
 for(const side of [-1,1]){
   shape(ward,stone,gold,side*.45,1.55,.59,.51,.2,.24);
   for(let k=0;k<3;k++)box(ward,bronze,side*1.04,1+k*.33,0,2,.15,.34).rotation.z=side*(k-1)*.39;
 }
 const tracks=Array.from({length:7},(_,i)=>circle(floors.vault,gold,i%2?.2:-.2,4-i*1.4,.22,.14,true));
 const props=new Map();
 function prop(item){
   if(props.has(item.key))return props.get(item.key);
   const g=group(lower),k=item.key;
   g.position.set(item.x,0,item.z-origin);
   props.set(k,g);
   circle(g,gold,0,0,1.21,.17,false,.83);
   if(k==='out')stairs(g,0,-.67);
   else if(k==='key'){
     shape(g,hoop,gold,-.51,1.17,0,.42,.42,.42);box(g,gold,.35,1.17,0,1,.14,.14);box(g,gold,.67,.98,0,.14,.46,.14);
   }else if(k==='cell'){
     for(let i=-1;i<=1;i+=.5)box(g,ink,i,1.5,.53,.14,3,.17);
     box(g,bronze,0,3,.5,2.42,.26,.38);
   }else if(k==='diver')actor(g,'ferryman',2.6,0,0);
   else if(k.startsWith('wheel'))wheel(g,0,1.42,0,1.3);
   else if(k.startsWith('rod')){
     column(g,0,0,2);
     shape(g,stone,gold,0,3,0,.6,2.15,.61);
     for(let i=0;i<+k.at(-1);i++)box(g,ink,0,1+i*.27,0,1,.13,1);
   }else if(k.startsWith('tile')){
     box(g,bronze,0,.21,0,2,.26,2);
     if(k==='tile0')actor(g,'animal-goat-0',1.8,0,0);
     else if(k==='tile1'){
       shape(g,hoop,gold,0,1.32,0,.85,.85,.85);shape(g,stone,ink,.36,1.52,0,1.7,1.7,.6);
     }else{
       box(g,ink,0,.68,0,2,.42,.56);box(g,cream,.2,1.35,0,1.03,.96,.13);box(g,gold,-.36,1.4,0,.13,1.73,.13);
     }
   }else if(k==='door'){
     for(const side of [-1,1])column(g,side*1.74,0);
     lintel(g,0,3,0,4.5);
   }else if(k==='tablet'){
     box(g,cream,0,1,0,1.7,2,.5);
     for(let i=0;i<4;i++)box(g,ink,0,.7+i*.3,.26,1.2,.12,.1);
   }else if(k==='baker')actor(g,'baker',3,0,0);
   else if(k==='oven'){
     shape(g,stone,bronze,0,.7,0,3,3.2,3);shape(g,stone,ink,0,.6,.68,1.86,2.21,2);
     shape(g,stone,gold,0,.69,1.55,.92,1.41,.6);
   }else chest(g,k==='sea'?sea:gold);
   for(const obj of g.children)bind(obj,item);
   return g;
 }
 return s=>{
   const d=s.deeds,r=d.reign,t=s.clock,below=deep(s.z),a=d.answers;
   lower.visible=below;world.visible=s.z>-140;
   paved.visible=r.parcel==='road';farm.visible=r.parcel==='farm';
   for(const {id,g,sign,circleMark} of sites){
     g.visible=world.visible&&(!s.encounter||!incidents[id])&&availableVenture(id,s)&&Math.hypot(s.x-g.position.x,s.z-g.position.z)<35;
     if(!g.visible)continue;
     for(const o of g.children)if(o.isSprite)o.visible=!s.conversation;
     sign.visible=circleMark.visible=!r.resolved[id]&&!(id==='charter'&&r.parcel);
     sign.position.y=3.37+.21*Math.sin(t*3);sign.rotation.y=t;
   }
   for(const [i,o] of fires.entries()){
     o.visible=!r.resolved.blaze&&i>=(r.fire||0);
     o.scale.y=2.3+.5*Math.sin(t*13+i*3);o.rotation.z=Math.cos(i+t*6)*.14;
   }
   const b=s.encounter;
   ramparts.forEach((g,i)=>{g.visible=a.works==='wall';g.rotation.z=d.fallen||b?.kind==='kronos'&&b.rampart<=i?(i?1:-1)*.52:0;});
   canal.visible=a.works==='canal';watch.visible=a.guard==='watch'&&!r.resolved.tower&&!r.chambers.shade&&!d.fallen;
   shrine.visible=a.guard==='shrine';
   liquid.forEach((o,i)=>o.position.y=(i<5?1.61:2.26)+.12*Math.sin(8*t+i));
   field.visible=!!r.field&&!below;
   if(field.visible){field.position.set(r.field.x,height(r.field.x,r.field.z)+.2,r.field.z);field.scale.setScalar(r.field.radius*(.97+.03*Math.cos(t*5)));}
   for(const g of props.values())g.visible=false;
   if(!below)return;
   const room=r.room;
   const base=['fall','ruin'].includes(room)?'tide':floors[room]?room:'vault';
   for(const [id,g] of Object.entries(floors))g.visible=id===base;
   for(const item of depthSites(r))prop(item).visible=true;
   const p=radar(t);
   guard.visible=patrol.visible=!r.chambers.shade;guard.position.set(p.x,.09,p.z-origin);patrol.position.set(p.x,.16,p.z-origin);
   captive.visible=!r.chambers.shade;
   captive.position.set(r.puzzle.freed?s.x-1:5,.08,r.puzzle.freed?s.z-origin-1:-7);
   wreck.visible=room==='ruin';
   ward.visible=room==='tide'&&!r.chambers.tide;
   wake.scale.setScalar((1-(t%4)/4)*11);
   ripples.forEach((o,i)=>{o.position.x=Math.sin(i*3.4)*8.5+.56*Math.sin(t*1.7+i);});
   for(const o of tracks)o.visible=room==='den'&&(r.track.wisdom>=2||Math.sin(t*2)>=0);
 };
}
