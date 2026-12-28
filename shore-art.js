import {brontes} from './fighters.js?v=20261228-guardian1';
import {kiln} from './smith.js?v=20261228-guardian1';
import * as T from './vendor/three.module.min.js';
import {places,height} from './island.js?v=20261228-guardian1';
import {shieldSpot,verses,crews,smithPosition,rollers,aligned,litShield,bearingIndex,reef,rescue} from './coasts.js?v=20261228-guardian1';

const ink='#241b1d',clay='#d18148',ivory='#ffdc90',blue='#45777a';
const path=(d,c=ink,b=ivory,w=1.4)=>'<path d="'+d+'" stroke="'+b+'" stroke-width="'+w+'" fill="'+c+'"/>';
const disc=(x,y,r,c=clay,b=ink,w=2)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+w+'"/>';
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const at=(x,y,scale,art,rot=0)=>'<g transform="translate('+x+' '+y+') rotate('+rot+') scale('+scale+')">'+art+'</g>';
const scroll=path('M-37 3Q-31 -8 -22 -5Q-11 0 -22 4Q-28 6 -27 0 M-13 3Q-8 -8 1 -5Q12 0 1 4Q-6 6 -5 0 M10 3Q15 -8 24 -5Q35 0 24 4Q17 6 18 0','none',ivory,2.5);
const sun=disc(0,0,12,ivory,clay)+repeat(12,i=>at(0,0,1,path('M-3 -15L0 -27L3 -15Z',clay,ivory),i*30));
const wave=path('M-27 8Q-14 11 -9 -4Q1 -24 18 -10Q7 -12 9 -5Q19 -3 23 4Q3 -2 4 5Q-7 22 -27 8Z',blue,ivory,2.6);
const owl=path('M-18 -19L-8 -14Q0 -18 9 -14L18 -19L15 1Q17 16 0 24Q-17 14 -15 2Z',clay)+disc(-8,-4,6,ivory)+disc(8,-4,6,ivory)+disc(-8,-4,1,ink)+disc(8,-4,1,ink)+path('M-3 2H3L0 8Z');
const shield=(i,on)=>disc(0,0,42,on?ivory:clay,ink,3)+disc(0,0,36,ink,ivory)+repeat(20,k=>at(0,0,1,path('M-2 -28L0 -34L2 -28Z',on?ivory:clay,'none'),18*k))+[sun,wave,owl][i];
const fire=path('M-16 9Q-31 -4 -17 -22L-13 -10Q2 -22 -4 -42Q10 -36 11 -15L18 -27Q31 5 16 9Z','#db4824',ink,2)+path('M-9 8Q-7 -3 3 -18Q5 -4 12 8Z','#fff699');
const basin=wet=>path('M-35 45H35L28 35L10 27L15 17L33 11L42 -4H-42L-33 11L-15 17L-10 27L-28 35Z',ink,clay,3)+
  path('M-43 -4Q0 -17 43 -4Q0 5 -43 -4',wet?blue:'#ff773a',ivory,2)+at(0,8,.75,scroll)+path('M-23 35H23M-31 40H31','none',ivory,2)+
  (wet?path('M-24 -9Q-14 -18 -3 -9Q10 -17 20 -9M-15 -16Q-10 -34 1 -23Q14 -32 16 -16','none','#fff0cd',3):at(0,-6,.93,fire));
const lamp=on=>path('M-25 45L-19 36L-10 33L-6 3L-23 -9H23L6 3L10 33L19 36L25 45Z',ink,clay,3)+path('M-12 29H12M-17 35H17M-20 -5H20','none',ivory,2.7)+
  at(0,-23,.64,disc(0,0,27,on?ivory:clay,ink,4)+path('M-18 3Q0 -18 18 3Q0 21 -18 3Z',ivory,ink,2)+disc(0,1,6,on?clay:ink));
const hull=c=>path('M-42 11Q-43 22 -30 20H30Q44 17 45 7L48 13Q43 31 29 32L-22 32Q-38 31 -46 17Z',ink,clay,1.8)+
 path('M-2 20V-38M-25 -29L24 -29M-40 19L-2 -34L40 19','none',ink,1.5)+
 path('M-24 -28Q-17 -6 -26 14Q-1 10 27 14Q18 -8 23 -28Z',c,ink,2)+at(0,-7,.64,sun)+
 path('M-22 24L-27 38M-11 24L-16 38M0 24L-5 38M11 24L6 38M22 24L17 38','none',ivory,1.7)+disc(35,23,3,ivory);
const breaker=path('M-48 15Q-22 16 -15 1Q-3 -23 18 -16L29 -7Q16 -12 12 -3Q11 6 24 8L46 17Q19 8 -3 18Q-25 26 -48 15Z',blue,'#ffeabc',2.5)+
 path('M-25 13Q-10 7 -6 0Q0 -11 12 -10M-9 13Q-4 5 4 5','none','#ffedbe',2);

export function shoreArt(scene,clickables,foreground){
 const group=new T.Group();scene.add(group);
 const art=new Map();
 function texture(body){
   if(!art.has(body)){
     const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="384" height="384" viewBox="-50 -50 100 100" stroke-linejoin="round" stroke-linecap="round">'+body+'</svg>');
     const map=new T.TextureLoader().load(url);map.colorSpace=T.SRGBColorSpace;art.set(body,map);
   }
   return art.get(body);
 }
 function piece(p,body,size,id,offset=0){
   const o=new T.Sprite(new T.SpriteMaterial({map:texture(body),transparent:true,alphaTest:.15,depthWrite:false}));
   o.scale.set(size,size,1);o.center.y=.07;o.position.set(p.x,height(p.x,p.z)+offset,p.z);group.add(o);
   if(id){o.userData.target={kind:'place',id};clickables.push(o);}
   return o;
 }
 const bronzes=[0,1,2].map(i=>{
   const p={x:places.shields.x+(i-1)*2.65,z:places.shields.z-1.65};
   const support=path('M-18 40L-9 10H9L18 40L25 46H-25Z','#8e542e',ink,2);
   piece(p,support,2.92,null,0);
   const o=piece(p,shield(i,false),2.9,'shields',.18);
   o.userData.images=[texture(shield(i,false)),texture(shield(i,true))];return o;
 });
 // The foreground trestle holds one painted shield for each note already answered.
 const rackZ=places.shields.z+3.65;
 const hooks=Array.from({length:5},(_,i)=>{
   const p={x:places.shields.x+(i-2)*1.47,z:rackZ};
   const hook=piece(p,disc(0,0,1),1.54,'shields',.04);
   hook.userData.target=shieldSpot('rack');
   hook.renderOrder=3;
   return hook;
 });
 const carrying=piece(places.shields,shield(0,false),1.48);
 carrying.material.depthTest=false;carrying.renderOrder=4;
 const mount=path('M-50 -25H50V-9H-50Z M-10 -19H10L16 42H-16Z','#80502f',ink,3)+path('M-50-20H50M-5-4L-7 31','none','#d59352',3);
 const peg=disc(0,-11,12,ink,ivory);
 const hinge=disc(0,-11,18,clay,ivory,4)+path('M-8-11H8M0-19V-3','none',ivory,3);
 piece(places.pouring,basin(false),4.2,'pouring');
 piece(places.quench,basin(true),4,'quench');
 piece(places.springBowl,basin(true),3.4,'springBowl');
 // A horned anvil sits in front of the kiln at the story interaction point.
 const anvil=path('M-26 43L-21 31H-12Q-5 13 -16 6L-30 2 -47 -13H-21V-19H40V-3L21 3Q8 11 16 31H27L34 43Z',ink,clay,3)
   +path('M-44 -12H-19V-18H39M-14 4H20M-19 32H25','none',ivory,3)
   +path('M-6 -22L-3 -35 25 -27 22 -17Z',clay,ink,3)+path('M8 -25L-25 -9','none',ivory,4);
 piece({x:-117.6,z:104},anvil,2.8,'smithy');
 const crucible=piece(places.pouring,path('M-48 13L8 -5V2L-48 21Z M-3 -5H44Q40 22 21 22Q1 21 -3 -5',ink,clay,3)+path('M-3 -5Q19 -18 44 -5Q21 5 -3 -5','#ffb735',ivory,4),1.85);
 crucible.center.y=.5;
 function paper(w,h,size,actor=false){
   const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
   map.generateMipmaps=false;map.minFilter=T.LinearFilter;
   const o=new T.Sprite(new T.SpriteMaterial({map,alphaTest:.1,transparent:true,depthWrite:false}));
   if(actor)foreground(o);
   else{
     // The hillside used to shear the base off the painted kiln.
     o.material.depthTest=false;o.renderOrder=.2;
   }
   o.scale.set(size*w/h,size,1);o.center.y=15/h;
   o.userData.target={kind:'place',id:'smithy'};group.add(o);clickables.push(o);
   const c=canvas.getContext('2d');
   o.visible=false;
   function draw(x,z,paint){
     o.visible=true;
     o.position.set(x,height(x,z)+.035,z);
     c.clearRect(0,0,w,h);c.save();c.translate(w/2,h-15);paint(c);c.restore();map.needsUpdate=true;
   }
   return {o,draw};
 }
 const patrol=paper(540,440,6.9,true),hearth=paper(300,300,6.8);
 let lastPaint=-1;
 const mirrors=['lanternHill','southLens'].map((id,i)=>{
   const a=places[id],b=i?reef:places.southLens;
   const o=piece(a,lamp(false),3.9,id);
   const ray=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0xffe19d,side:T.DoubleSide,transparent:true,opacity:.84,depthWrite:false}));
   group.add(ray);
   return {o,a,b,ray};
 });
 const home=piece(reef,hull('#b7573b'),5);
 const boats=crews.map((id,i)=>piece(places[id],hull(i?'#4055a0':'#e09b2c'),5.6,id));
 const waves=rollers(0).map(p=>piece(p,breaker,5.3));
 return (s,still,angle)=>{
   const d=s.deeds.isles,t=s.clock;
   group.visible=s.z>61&&s.z<168&&!s.conversation;
   if(!group.visible)return;
   const flash=litShield(d,t);
   bronzes.forEach((o,i)=>{
     o.userData.target=d.drum?shieldSpot(i):{kind:'place',id:'shields'};
     o.material.map=o.userData.images[Number(i===flash||d.bronze)];
     o.scale.setScalar(i===flash?3.24:2.9);
     o.material.color.set(i===flash||!d.drum?0xffffff:0xb69876);
   });
   const task=d.drum;
   carrying.visible=task?.carried!=null;
   if(carrying.visible){
     carrying.material.map=texture(shield(task.carried,false));
     carrying.position.set(s.x+.58*s.facing*Math.cos(s.angle),height(s.x,s.z)+.85,s.z-.58*s.facing*Math.sin(s.angle));
   }
   const order=verses[d.beats]||[];
   hooks.forEach((o,i)=>{
     o.visible=!!task&&i<order.length;
     if(!o.visible)return;
     const x=places.shields.x+(i-(order.length-1)/2)*1.47;
     o.position.set(x,height(x,rackZ)+.03,rackZ);
     const item=i<task.index?at(0,-8,.91,shield(order[i],true)):i===task.index?hinge:peg;
     o.material.map=texture(mount+item);
   });
   crucible.visible=!!d.hot;
   if(d.hot){
     crucible.position.set(s.x+.9*Math.cos(s.angle),height(s.x,s.z)+1.26,s.z-.9*Math.sin(s.angle));
     const heat=d.hot.guide?1:Math.max(0,(d.hot.until-t)/9);
     crucible.material.color.setRGB(1,.28+.72*heat,.1+.9*heat);
   }
   if(Math.hypot(s.x+119,s.z-105)<36){
     const {x,z,dir,walk}=smithPosition(t);
     const sin=Math.sin(angle),cos=Math.cos(angle);
     const veils=(px,pz)=>{
       const dx=-119-px,dz=100.8-pz;
       const ahead=dx*sin+dz*cos;
       return Math.max(0,Math.min(1,ahead+.5,7-ahead,3.65-Math.abs(dx*cos-dz*sin)));
     };
     // Cut away only the obstructing portion of the camera orbit, even while paused.
     hearth.o.material.opacity=1-.73*Math.max(veils(x,z),veils(s.x,s.z));
     hearth.o.userData.clickable=hearth.o.material.opacity>.55;
     if(!patrol.o.visible||Math.abs(t-lastPaint)>=1/24){
       lastPaint=t;
       hearth.draw(-119,100.8,c=>kiln(c,still?0:t));
       patrol.draw(x,z,c=>{
         c.fillStyle='#301b1a66';c.beginPath();c.ellipse(0,-4,103,15,0,0,Math.PI*2);c.fill();
         c.scale(dir,1);brontes(c,t,{walk,angle:-2.38});
       });
     }
   }else patrol.o.visible=hearth.o.visible=false;
   mirrors.forEach(({o,a,b,ray},i)=>{
     const lit=s.deeds.lamps===3&&(!i||aligned(d,0));
     o.material.map=texture(lamp(lit));
     ray.visible=lit;
     if(!lit)return;
     const angle=Math.atan2(b.z-a.z,b.x-a.x)+(d.rays[i]-bearingIndex[i])*Math.PI/2;
     const len=aligned(d,i)?Math.hypot(b.x-a.x,b.z-a.z):7;
     const start=new T.Vector3(a.x,o.position.y+2.65,a.z);
     const end=new T.Vector3(a.x+Math.cos(angle)*len,aligned(d,i)?(i?1:height(b.x,b.z)+2.65):o.position.y+1.3,a.z+Math.sin(angle)*len);
     ray.position.lerpVectors(start,end,.5);
     ray.scale.set(start.distanceTo(end),.23,1);
     ray.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),end.sub(start).normalize());
     ray.material.opacity=aligned(d,i)?.82:.51;
   });
   const ret=d.pilot?Math.min(1,(t-d.homecoming)/5):0;
   home.position.set(reef.x-4*ret,.18,reef.z-6*ret);
   const active=rescue(s);
   boats.forEach((o,i)=>{
     o.visible=active&&!d.saved.includes(crews[i]);
     if(o.visible)o.material.rotation=still?0:.09*Math.sin(t*2+i);
   });
   const peaks=rollers(t);
   waves.forEach((o,i)=>{
     o.visible=active&&d.quiet<=t;
     if(o.visible)o.position.set(peaks[i].x,.12,peaks[i].z);
   });
 };
}
