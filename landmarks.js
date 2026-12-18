import * as T from './vendor/three.module.min.js';
import {exploration,siteAvailable,places,height,solids,glyphs} from './island.js?v=20261218-ridges1';

const clay=0xc28455,stone=0xb4a080,bronze=0xb0874a,ink=0x41332c;
const color=value=>new T.MeshBasicMaterial({color:value});
function block(w,h,d,value){
 return new T.Mesh(new T.BoxGeometry(w,h,d),color(value));
}
function join(group,part,x,y,z){
 part.position.set(x,y,z);group.add(part);return part;
}
function rock(group,x,y,z,size,value){
 const part=new T.Mesh(new T.DodecahedronGeometry(size,0),color(value));
 part.rotation.set(.2,x*.4,.3);part.scale.set(1,.8,.75);
 return join(group,part,x,y,z);
}
function cylinder(radius,base,length,value,segments=12){
 return new T.Mesh(new T.CylinderGeometry(radius,base,length,segments),color(value));
}
function artwork(symbol){
 const c=document.createElement('canvas');c.width=c.height=128;
 const p=c.getContext('2d');
 p.strokeStyle='#ead39b';p.fillStyle='#ead39b';p.lineWidth=8;p.lineCap='round';p.lineJoin='round';
 if(symbol==='Goat'){
   p.beginPath();p.ellipse(59,73,32,17,0,0,Math.PI*2);p.fill();
   p.beginPath();p.moveTo(86,72);p.lineTo(96,45);p.lineTo(112,50);p.moveTo(96,45);p.quadraticCurveTo(92,20,72,29);p.moveTo(90,45);p.quadraticCurveTo(77,25,64,32);p.moveTo(45,81);p.lineTo(41,106);p.moveTo(72,81);p.lineTo(77,105);p.stroke();
 }else if(symbol==='Crescent'){
   p.beginPath();p.arc(66,64,41,.92,5.36);p.quadraticCurveTo(37,64,91,96);p.fill();
 }else if(symbol==='Ship'){
   p.beginPath();p.moveTo(21,80);p.quadraticCurveTo(55,116,108,78);p.closePath();p.fill();
   p.beginPath();p.moveTo(64,77);p.lineTo(64,29);p.lineTo(98,63);p.lineTo(63,63);p.stroke();
 }else{
   p.beginPath();p.arc(64,64,19,0,Math.PI*2);p.fill();
   for(let i=0;i<8;i++){const a=i*Math.PI/4;p.beginPath();p.moveTo(64+Math.cos(a)*28,64+Math.sin(a)*28);p.lineTo(64+Math.cos(a)*41,64+Math.sin(a)*41);p.stroke();}
 }
 return new T.CanvasTexture(c);
}

function painting(width,height,body){
 const svg='<svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" width="'+width*120+'" height="'+height*120+'" viewBox="0 0 240 120">'+body+'</svg>';
 const map=new T.TextureLoader().load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg));
 map.colorSpace=T.SRGBColorSpace;
 return new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.18}));
}
export function band(kind){
 const eye='<path d="M45 60Q120 -14 195 60Q120 134 45 60Z" fill="#efba65"/><ellipse cx="120" cy="60" rx="18" ry="34" fill="#382226"/><ellipse cx="120" cy="60" rx="10" ry="19" fill="#ffc76b"/>';
 const wave=[0,60,120,180].map(x=>'<path transform="translate('+x+')" d="M1 70Q20 6 50 47Q72 97 30 74" stroke="#a9d7c1" fill="none" stroke-width="9"/>').join('');
 return painting(3.72,.83,'<rect width="240" height="120" fill="'+(kind==='eye'?'#372524':'#265353')+'"/><path d="M0 9H240M0 111H240" stroke="#edb766" stroke-width="8"/>'+(kind==='eye'?eye:wave));
}
export function moon(){
 return painting(1.82,.91,'<path fill="#ffe1a4" d="M143 7A52 52 0 1 0 166 76A47 47 0 0 1 143 7"/><path fill="#ffe1a4" d="M146 23l4 14 14 3-14 4-4 15-4-15-14-4 14-3Z"/>');
}

export function installLandmarks(scene,clickables,person){
 const glyphMaps=Object.fromEntries(glyphs.map(symbol=>[symbol,artwork(symbol)]));
 const features={};
 for(const [id,site] of Object.entries(exploration)){
   const base=new T.Group();base.position.set(site.x,height(site.x,site.z),site.z);scene.add(base);
   const access=new T.Group();base.add(access);
   const partList=[];
   const activate=(part)=>{
     part.userData.target={kind:'place',id};clickables.push(part);partList.push(part);
   };
   let obstacle=null,mark=null,treasure=null,gate=null;
   if(site.kind==='clue'){
     activate(join(base,cylinder(.64,.78,1.1,clay),0,1.1,0));
     join(base,cylinder(.35,.52,.38,ink),0,1.82,0);
     join(base,cylinder(.53,.43,.15,clay),0,2.04,0);
     join(base,block(1.5,.36,1.6,stone),0,.2,0);
     const icons=['Goat','Crescent','Ship'];
     for(let i=0;i<icons.length;i++){
       const symbol=new T.Sprite(new T.SpriteMaterial({map:glyphMaps[icons[i]],depthTest:false}));
       symbol.scale.set(.47,.47,1);join(base,symbol,(i-1)*.49,1.19,.67);
     }
   }else if(site.kind==='glyph'){
     activate(join(base,block(1.12,1.55,.86,stone),0,.8,0));
     join(base,block(1.35,.28,1.04,ink),0,.15,0);
     mark=new T.Sprite(new T.SpriteMaterial({map:glyphMaps.Sun}));
     mark.scale.set(.73,.73,1);join(base,mark,0,1.02,.55);
   }else if(site.kind==='vault'){
     rock(base,0,1.5,-.45,2.16,stone);
     obstacle=join(base,block(2.45,2.22,.58,ink),0,1.15,.99);
     activate(obstacle);
     treasure=join(base,block(1.14,.66,.82,bronze),0,.43,1.39);
     activate(treasure);join(base,block(1.8,.22,1.3,clay),0,.12,1.45);
   }else if(site.kind==='hunt'){
     for(let i=0;i<12;i++){
       const a=i*Math.PI/6;
       if(i===2||i===3||i===4)continue;
       join(base,block(.57,.53,.47,stone),Math.cos(a)*2.16,.25,Math.sin(a)*2.16).rotation.y=-a;
     }
     activate(join(base,cylinder(.59,.72,.28,bronze),0,.15,0));
     rock(base,0,.56,0,.68,bronze);
   }else{
     if(id==='tide'){
       obstacle=new T.Group();base.add(obstacle);
       activate(join(obstacle,cylinder(1.75,1.75,.19,0x5caba5,28),0,.45,0));
       join(obstacle,cylinder(1.55,1.63,.15,0x9cc3ad,28),0,.47,0);
       for(const side of [-1,1])for(let j=0;j<4;j++){
         const o=rock(base,side*(2.25-j*.22),.54+j*.73,-1.5,1.19-j*.09,[0x987457,0xaa8561,0xc4976a,0xcfa978][j]);
         o.rotation.z=.19*side;
       }
       join(base,block(2.48,2.94,.34,0x233438),0,1.42,-1.51);
       join(base,block(4.34,.83,1.32,stone),0,3.32,-1.43);
       join(base,band('wave'),0,3.32,-.748);
       join(base,block(4.83,.19,1.55,0xd6b27c),0,3.82,-1.43);
       join(access,block(1.65,.17,2.2,ink),0,.14,.17);
       for(let i=0;i<4;i++)join(access,block(1.38,.12,.34,clay),0,.23+i*.045,.8-i*.42);
     }else if(id==='shade'){
       base.rotation.y=.41;
       for(const side of [-1,1]){
         const x=side*2.16;
         join(base,block(1.32,.47,1.65,stone),x,.23,0);
         join(base,cylinder(.42,.57,3.31,0x765347,14),x,1.96,0);
         for(const y of [.52,.81,3.22,3.52])join(base,cylinder(.598,.58,.13,bronze),x,y,0);
         join(base,block(1.42,.28,1.47,0xd5a572),x,3.74,0);
       }
       join(base,block(5.84,.87,1.43,ink),0,4.28,0);
       join(base,band('eye'),0,4.28,.732);
       join(base,block(6.25,.23,1.64,bronze),0,4.81,0);
       gate=new T.Group();base.add(gate);
       activate(join(gate,block(3.38,3.58,.24,ink),0,1.81,0));
       for(let i=0;i<9;i++)join(gate,block(.09,3.58,.31,bronze),-1.57+i*.39,1.81,0);
       for(const y of [.5,2.85])join(gate,block(3.41,.14,.4,0xc58b50),0,y,0);
       join(gate,moon(),0,1.66,.19);
       for(let i=0;i<5;i++)join(access,block(2.6,.12,.39,clay),0,.08+i*.08,1-i*.4);
     }else{
       obstacle=new T.Group();base.add(obstacle);
       for(const side of [-1,1]){
         rock(base,0,.78,side*2.15,1.2,stone);
         activate(rock(obstacle,0,.96,side*.73,1.26,id==='cliff'?stone:clay));
       }
       const vein=join(obstacle,block(.09,1.8,.08,id==='cliff'?0xe6c478:0xc9b195),-.86,1.04,0);
       vein.rotation.x=.35;
       for(const side of [-1,1])rock(access,.21,.18,side*.84,.39,stone);
     }
     if(id==='cliff'){
       const thunder=painting(1.2,2.1,'<path fill="#ffca63" stroke="#6a4020" stroke-width="7" d="M168 3L30 69 105 63 60 116 216 45 139 54Z"/>');
       join(obstacle,thunder,.5,1.57,1.71);
       thunder.rotation.y=.38;
       join(access,cylinder(1.45,1.62,.18,0x43291e,18),0,.145,0);
       for(let i=0;i<4;i++)join(access,block(1.65,.12,.32,bronze),0,.31-i*.04,.69-i*.33);
     }
     // The cache makes the passage worth finding even off the story route.
     join(access,cylinder(.21,.28,.18,bronze),1.86,.15,.57);
   }
   const pin=join(base,new T.Mesh(new T.OctahedronGeometry(.18),color(0xdfba75)),0,2.6,0);
   activate(pin);
   if(site.kind==='gift'){
     for(const o of base.children)if(o.isMesh&&o!==pin){
       o.userData.target={kind:'place',id};clickables.push(o);
     }
     for(const o of access.children)if(o.isMesh){
       o.userData.target={kind:'place',id};clickables.push(o);
     }
   }
   features[id]={base,access,partList,mark,obstacle,treasure,gate,pin};
 }
 const exterior=buildRoutes(scene,clickables,person);
 const market=new T.Group(),court=places.court;
 market.position.set(court.x-4,height(court.x-4,court.z+3),court.z+3);scene.add(market);
 const stands=[[-3,1],[0,3.2],[3,1.4]];
 for(const [x,z] of stands){
   const stand=new T.Group();join(market,stand,x,0,z);
   join(stand,block(2.3,.19,1.21,clay),0,.78,0);
   for(const side of [-1,1]){
     join(stand,block(.11,1.98,.11,ink),side*1.04,.99,-.55);
     join(stand,block(.12,.75,.64,stone),side*.77,.36,0);
   }
   for(let i=0;i<6;i++)join(stand,block(.42,.07,1.43,i%2?0xd9c08d:0x8f4e3b),-1.04+i*.42,2.03,-.04).rotation.x=-.13;
   for(let i=0;i<4;i++)join(stand,cylinder(.13,.17,.27,i%2?bronze:clay),-.74+i*.47,1,.16);
 }
 const royalBanner=new T.Group();royalBanner.position.set(court.x-1.3,height(court.x-1.3,court.z-2),court.z-2);scene.add(royalBanner);
 for(const side of [-1,1]){
   join(royalBanner,block(.08,3.6,.09,ink),side*1.15,1.8,0);
   join(royalBanner,block(.7,1.45,.09,0x904230),side*1.15,2.54,.08);
   join(royalBanner,block(.48,.11,.12,bronze),side*1.15,2.06,.11);
 }
 const marketSolids=stands.map(([x,z])=>({x:market.position.x+x,z:market.position.z+z,r:.7}));
 function update(s,dt,time){
   exterior(s,time);
   market.visible=s.edict==='share'||s.deeds.vault;
   royalBanner.visible=s.edict==='keep'&&s.chapter<4;
   for(const o of marketSolids){
     const index=solids.indexOf(o);
     if(market.visible&&index<0&&Math.hypot(o.x-s.x,o.z-s.z)>1.1)solids.push(o);
     else if(!market.visible&&index>=0)solids.splice(index,1);
   }
   for(const [id,f] of Object.entries(features)){
     const site=exploration[id],open=s.deeds.open[id],available=siteAvailable(id,s);
     f.base.visible=available;
     f.access.visible=!!open;
     f.pin.position.y=2.58+Math.sin(time*2)*.14;
     f.pin.rotation.y=time;
     if(id==='vault'){
       f.obstacle.visible=!s.deeds.vault;f.treasure.visible=s.deeds.vault;
     }else if(f.obstacle){
       const desired=open?-2.6:0;
       f.obstacle.position.y+=(desired-f.obstacle.position.y)*Math.min(1,dt*6);
       f.obstacle.visible=!open||f.obstacle.position.y>-.99;
     }
     if(f.gate)f.gate.position.y+=((open?-4.1:0)-f.gate.position.y)*Math.min(1,dt*7);
     if(f.mark){const symbol=s.deeds.carvings[site.index];f.mark.material.map=glyphMaps[symbol]||glyphMaps.Sun;f.mark.material.opacity=symbol?1:.45;}
     for(const part of f.partList) {
       part.userData.clickable=available&&(!open||part===f.pin)&&!(id==='vault'&&part===f.obstacle&&s.deeds.vault);
     }
   }
 }
 return update;
}

function buildRoutes(scene,clickables,person){
 const root=new T.Group();scene.add(root);
 function site(id){
   const {x,z}=places[id];return join(root,new T.Group(),x,height(x,z),z);
 }
 function clickable(part,id){
   part.userData.target={kind:'place',id};clickables.push(part);
 }
 const wet=0x519ca0,well=site('well'),water=new T.Group();well.add(water);
 // A dry lion spout, basin and clay race connect the blocked outlet to the harbour.
 for(const [r,y,h,c] of [[1.78,0,.23,stone],[1.42,.23,.55,clay],[1.53,.78,.13,bronze],[1.29,.91,.02,ink]])
   join(well,cylinder(r,r,h,c,24),0,y+h/2,0);
 join(water,cylinder(1.27,1.27,.08,wet,24),0,.95,0);
 join(well,block(3.4,2.69,.52,0xaf8057),0,1.35,-1.17);
 join(well,block(4.06,.89,.73,0x514535),0,3.06,-1.17);
 join(well,band('water'),0,3.06,-.78);
 join(well,block(4.48,.23,.89,0xe8c58b),0,3.61,-1.17);
 for(const k of [-1,1]){
   join(well,cylinder(.21,.29,2.51,0xe3bd87),k*1.54,1.29,-.66);
   join(well,block(.65,.24,.76,0x73432e),k*1.54,2.49,-.66);
 }
 const mask=join(well,cylinder(.68,.75,.22,bronze),0,1.8,-.76);
 mask.rotation.x=Math.PI/2;
 join(well,painting(1.22,1.22,'<path d="M18 5L68 15 120 8 172 15 222 5 200 70 152 109H88L40 70Z" fill="#ca863e"/><path d="M42 30Q86 20 103 47Q65 48 42 30M198 30Q154 20 137 47Q175 48 198 30M91 61H149L120 74Z" fill="#37221a"/><ellipse cx="120" cy="92" rx="35" ry="15" fill="#312520"/>'),0,1.82,-.63);
 const spout=new T.CatmullRomCurve3([new T.Vector3(0,1.49,-.58),new T.Vector3(0,1.46,-.19),new T.Vector3(0,.97,.31)]);
 join(water,new T.Mesh(new T.TubeGeometry(spout,10,.095,6),color(0x99e0ca)),0,0,0);
 const ripple=join(water,new T.Mesh(new T.TorusGeometry(.38,.031,6,24),color(0xd6efd7)),0,1.013,.31);ripple.rotation.x=Math.PI/2;
 for(const o of well.children)if(o.isMesh)clickable(o,'well');
 const a=places.tide,b=places.well,dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz)-2.6;
 const channel=join(root,new T.Group(),(a.x+b.x)*.5,1.28,(a.z+b.z)*.5);
 channel.rotation.y=-Math.atan2(dz,dx);
 join(channel,block(length,.24,.79,0x6e4330),0,0,0);
 for(const side of [-1,1])join(channel,block(length,.36,.13,clay),0,.035,.4*side);
 const flow=join(channel,block(length,.02,.64,wet),0,.16,0);
 const flecks=Array.from({length:14},(_,i)=>join(channel,block(.33,.025,.045,0xb1e6d2),0,.18,Math.sin(i*18)*.25));

 // Following either moon marker returns to its twin. Leave the main doors usable.
 const doors=['nightGate','nightGrove'].map(id=>{
   const marker=site(id);
   for(const [r,y,h,c] of [[1.32,0,.21,0xc78145],[1.05,.21,.05,0x30313c],[.49,.26,1.77,0x534843],[.64,2.03,.28,bronze]]){
     const o=join(marker,cylinder(r,r,h,c,8),0,y+h/2,0);clickable(o,id);
   }
   marker.rotation.y=.4;
   join(marker,moon(),0,1.23,.52);
   return marker;
 });
 const lamps=[];
 for(const side of [-1,1]){
   const x=places.shade.x+side*3.24,z=places.shade.z+1-side*.8;
   const y=height(x,z);
   join(root,cylinder(.15,.28,1.9,ink),x,y+.92,z);
   join(root,cylinder(.6,.22,.46,bronze),x,y+2.01,z);
   lamps.push(join(root,new T.Mesh(new T.OctahedronGeometry(.4),color(0xffb352)),x,y+2.66,z));
 }
 const refuge=[person(-37,8,'weaver',2.8),person(-36,8,'reaper',1.83)];
 const cape=site('lookout');
 const frieze=painting(2.72,1.45,'<path d="M5 34Q69 5 113 56Q168 7 235 24Q178 39 131 86L143 118 115 97 84 120 94 87Q60 45 5 34" fill="#2f221b" stroke="#dca954" stroke-width="4"/><path d="M58 31L111 74 173 31M40 30L72 33M162 47L200 27" fill="none" stroke="#dda365" stroke-width="4"/>');
 join(cape,frieze,0,1.95,-2.5);clickable(frieze,'lookout');
 for(const [r,y,h,c] of [[1.5,0,.22,stone],[1.28,.22,.12,ink],[.44,.34,1.11,0xe2b778],[.77,1.45,.16,clay]]){
   clickable(join(cape,cylinder(r,r,h,c),0,y+h/2,-2.5),'lookout');
 }
 const birds=[-1,1,2].map((k,i)=>{
   const o=frieze.clone();o.scale.setScalar(.58);root.add(o);return o;
 });
 return (s,t)=>{
   root.visible=s.z>-140;
   if(!root.visible)return;
   const d=s.deeds.rooms;
   flow.visible=water.visible=!!d.tide;
   ripple.scale.setScalar(.84+.55*Math.sin(t*4));
   flecks.forEach((o,i)=>{o.visible=!!d.tide;o.position.x=((i*.07143+t*.15)%1-.5)*length;});
   for(const door of doors)door.visible=!!d.shade;
   for(const o of refuge)o.visible=!!d.shade&&!s.conversation;
   lamps.forEach((o,i)=>{o.visible=!d.shade;o.scale.y=1.5+Math.sin(t*6+i)*.27;});
   birds.forEach((o,i)=>{
     const a=t*.49+i*2.1;
     o.position.set(cape.position.x+Math.sin(a)*7,cape.position.y+4+Math.sin(a*3),cape.position.z+Math.cos(a)*6);
     o.rotation.set(-.76,.3,.42*Math.sin(a*3));
   });
 };
}
