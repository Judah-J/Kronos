import * as T from './vendor/three.module.min.js';
import {height} from './island.js?v=20261228-guardian1';

// Player-facing geometry uses the same coordinates, widths and clock as combat.js.
export function makeTells(scene,person){
 const root=new T.Group();scene.add(root);
 const ivory=0xffefb2,flame=0xff6b34,ice=0x99edff;
 const tile=new T.PlaneGeometry(1,1),ribbon=new T.RingGeometry(.91,1,72);
 function make(geometry,color,order=1){
   const o=new T.Mesh(geometry,new T.MeshBasicMaterial({color,transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide}));
   o.renderOrder=order;root.add(o);return o;
 }
 function floor(o,x,z,w,h,angle=0,alpha=1){
   o.position.set(x,height(x,z)+.19,z);o.rotation.set(-Math.PI/2,0,-angle);
   o.scale.set(w,h,1);o.material.opacity=alpha;
 }
 const wave=make(ribbon,ivory),heart=make(ribbon,ice);
 const stripe=make(tile,flame),rails=[make(tile,ivory),make(tile,ivory)];
 const teeth=Array.from({length:8},()=>make(new T.CircleGeometry(.42,3),ivory));
 const shaft=make(new T.CylinderGeometry(.09,.55,7,6),ice,3);
 const edge=make(new T.RingGeometry(.84,1,32,1,0,4.3),ivory,4);
 const haft=make(new T.PlaneGeometry(1.96,.16),0xb45720,4);edge.add(haft);haft.position.set(.1,-.62,0);
 const arc=make(new T.RingGeometry(.82,1,40,1,0,4.3),flame);
 const shelter=[make(ribbon,ice),make(ribbon,ice)];
 const echoes=Array.from({length:7},()=>{
   const figure=person(0,0,'kronos:',4.6);root.add(figure);
   figure.material.color.set(0xb996fe);
   return {figure,star:make(new T.OctahedronGeometry(.49),ivory,3),ray:make(new T.CylinderGeometry(.065,.15,1,5),ice)};
 });
 const sparks=Array.from({length:20},()=>make(new T.OctahedronGeometry(.085),ivory,3));
 return (s,still)=>{
   const b=s.encounter;
   root.visible=!!b;
   if(!b)return;
   const warning=b.mode==='warning',t=Math.max(0,Math.min(1,1-b.timer/(b.duration||1)));
   const tint=b.kind==='ouranos'?ice:b.phase===3?0xe4aeff:ivory;
   for(const [i,o] of shelter.entries()){
     o.visible=b.kind==='ouranos';
     if(o.visible){const p=b.pillars[i];floor(o,p.x,p.z,1.9,1.9,0,.8);}
   }
   const lane=b.lane;
   stripe.visible=!!lane;
   rails.forEach(o=>o.visible=!!lane);
   teeth.forEach(o=>o.visible=!!lane&&warning);
   if(lane){
     const {from,to,width}=lane;
     const dx=to.x-from.x,dz=to.z-from.z,len=Math.hypot(dx,dz),angle=Math.atan2(dz,dx);
     const x=from.x+dx*.5,z=from.z+dz*.5;
     floor(stripe,x,z,len,width*2,angle,warning?.21+.24*t:.12);
     rails.forEach((o,i)=>floor(o,x+Math.sin(angle)*width*(i?1:-1),z-Math.cos(angle)*width*(i?1:-1),len,.063,angle,warning?.95:.42));
     teeth.forEach((o,i)=>{
       const u=(i+1)/9;
       floor(o,from.x+dx*u,from.z+dz*u,.82,.82,angle,t>=u?1:.45);
     });
   }
   wave.visible=heart.visible=!!b.wave;
   if(b.wave){
     floor(wave,b.x,b.z,b.wave+.48,b.wave+.48,0,.91);wave.material.color.set(tint);
     floor(heart,b.x,b.z,b.wave,b.wave,0,.48);
   }
   shaft.visible=!!b.shaft;
   if(b.shaft)shaft.position.set(b.shaft.x,height(b.shaft.x,b.shaft.z)+3.55,b.shaft.z);
   edge.visible=!!b.blade;
   if(b.blade){
     edge.position.set(b.blade.x,height(b.blade.x,b.blade.z)+1.15,b.blade.z);
     edge.rotation.set(-.77,0,still?-.62:t*34);edge.scale.setScalar(1.14);
   }
   arc.visible=b.pulse>0&&b.move==='reap'||b.mode==='attack'&&b.move==='rush';
   if(arc.visible){
     const p=b.move==='reap'?b.focus:b;
     floor(arc,p.x,p.z,2.48,2.48,(still?.5:b.pulse)*9,.95);
   }
   echoes.forEach(({star,ray,figure},i)=>{
     const p=(warning?b.marks:b.impacts)[i];
     const echo=b.move==='echo';
     figure.visible=!!p&&echo;
     star.visible=!!p&&(b.move==='stars'||b.move==='pyre');
     ray.visible=star.visible;
      star.material.color.set(b.move==='pyre'?0xff8d3b:ivory);
      ray.material.color.set(b.move==='pyre'?0xff5328:ice);
     if(!p)return;
     const y=height(p.x,p.z);
     if(echo){
       figure.position.set(p.x,y,p.z);figure.material.opacity=warning?.23+t*.47:.78*b.pulse/.31;
     }else{
       const rise=warning?3.6+(still?1:3.25*(1-t)):Math.max(.2,b.pulse);
       star.position.set(p.x,y+rise,p.z);star.rotation.y=s.clock*1.4;
       ray.position.set(p.x,y+rise*.5,p.z);ray.scale.y=rise;ray.material.opacity=.74;
     }
   });
   sparks.forEach((o,i)=>{
     o.visible=!still&&(b.flash>0||b.glow>0||b.pulse>0);
     if(!o.visible)return;
     const p=b.flash?b:b.glow?s:b.impacts[i%Math.max(1,b.impacts.length)]||b;
     const u=Math.max(0,1-Math.max(b.flash,b.glow,b.pulse)/.34),a=i*2.4;
     const r=(1+i%4*.55)*u;
     o.position.set(p.x+r*Math.cos(a),height(p.x,p.z)+.25+u*(1-u)*(4+i%9),p.z+r*Math.sin(a));
     o.material.color.set(tint);o.material.opacity=1-u;o.scale.y=1+i%3;
   });
 };
}
