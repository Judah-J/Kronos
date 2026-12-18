import * as T from './vendor/three.module.min.js';
import {exploration,siteAvailable,places,height,solids,glyphs} from './island.js?v=20261217-wheel1';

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

export function installLandmarks(scene,clickables){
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
       rock(base,1.35,.95,-1.22,1.62,stone);rock(base,-1.35,.92,-1.31,1.52,stone);
       join(access,block(1.65,.17,2.2,ink),0,.14,.17);
       for(let i=0;i<4;i++)join(access,block(1.38,.12,.34,clay),0,.23+i*.045,.8-i*.42);
     }else if(id==='shade'){
       for(const side of [-1,1])join(base,block(.56,2.9,.63,stone),0,1.45,side*1.82);
       join(base,block(.7,.39,4.14,stone),0,3,0);
       gate=new T.Group();base.add(gate);
       activate(join(gate,block(.24,2.66,3.18,ink),0,1.34,0));
       for(let i=0;i<7;i++)join(gate,block(.26,2.53,.1,bronze),-.06,1.4,-1.49+i*.49);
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
     // The cache makes the passage worth finding even off the story route.
     join(access,cylinder(.21,.28,.18,bronze),1.86,.15,.57);
   }
   const pin=join(base,new T.Mesh(new T.OctahedronGeometry(.18),color(0xdfba75)),0,2.6,0);
   activate(pin);
   features[id]={base,access,partList,mark,obstacle,treasure,gate,pin};
 }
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
     if(f.gate)f.gate.position.y+=((open?2.72:0)-f.gate.position.y)*Math.min(1,dt*7);
     if(f.mark){const symbol=s.deeds.carvings[site.index];f.mark.material.map=glyphMaps[symbol]||glyphMaps.Sun;f.mark.material.opacity=symbol?1:.45;}
     for(const part of f.partList){
       part.userData.clickable=available&&(!open||part===f.pin)&&!(id==='vault'&&part===f.obstacle&&s.deeds.vault);
     }
   }
 }
 return update;
}
