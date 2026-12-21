import * as T from './vendor/three.module.min.js';
import {places,height} from './island.js?v=20261221-legend1';
import {grove,nextStop} from './judah.js?v=20261221-legend1';

export function installOlive(scene,person,clickables,shadow){
 const root=new T.Group();scene.add(root);
 const p=places.judah;
 const tree=person(p.x-.52,p.z-.4,'old-olive',8.4);
 tree.scale.x=9.3;
 const judah=person(p.x,p.z,'judah',3.42);
 judah.scale.x=2.96;
 judah.renderOrder=1;
 const shade=shadow(p.x,p.z,2.13,1.1);
 const items={};
 function bind(o,id){
   o.userData.target={kind:'place',id};clickables.push(o);
   (items[id]??=[]).push(o);root.add(o);return o;
 }
 bind(judah,'judah');root.add(tree,shade);
 tree.userData.target={kind:'node',id:'olive-judah'};clickables.push(tree);
 function obj(parent,geometry,color,x,y,z,opacity=1){
   const o=new T.Mesh(geometry,new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1}));
   o.position.set(x,y,z);parent.add(o);return o;
 }
 function stone(id,x,z,size,color,y=.27){
   const here=grove[id];
   const o=obj(root,new T.DodecahedronGeometry(1),color,here.x+x,height(here.x+x,here.z+z)+y,here.z+z);
   o.scale.set(size,size*.43,size*.76);return bind(o,id);
 }
 const cairn=[0,1,2].map((i)=>stone('cairn',(i-1)*1.37,0,.69-i*.09,[0x856752,0xa77b51,0xd6be8c][i]));
 const wash=obj(root,new T.CircleGeometry(1,40),0xb8e8dd,grove.cairn.x,0,0,.68);wash.rotation.x=-Math.PI/2;
 const base=stone('stillness',0,0,.8,0xb9956a,.11);
 const ring=obj(root,new T.RingGeometry(.94,1,44),0xffde89,0,0,0,.82);ring.rotation.x=-Math.PI/2;
 const cup=grove.bowl;
 stone('bowl',0,0,1.16,0x78574a);
 for(const [r,y,c,h] of [[.44,.78,0xad512b,.55],[.45,1,0x251c1b,.14],[.38,1.08,0x70c7bd,.04]])
   bind(obj(root,new T.CylinderGeometry(r,r-.11,h,18),c,cup.x,height(cup.x,cup.z)+y,cup.z),'bowl');
 const shoot=bind(person(grove.shoot.x,grove.shoot.z,'old-olive',1.45),'shoot');
 const leafGeometry=new T.OctahedronGeometry(.11);
 const leaves=Array.from({length:13},(_,i)=>obj(root,leafGeometry,i%2?0x989443:0xe6b461,0,0,0,.9));
 return (s,angle,still)=>{
   const j=s.deeds.thought,t=s.clock;
   root.visible=Math.hypot(s.x-p.x,s.z-p.z)<48;
   if(!root.visible)return;
   const stop=nextStop(j);
   for(const [id,list] of Object.entries(items))for(const o of list)o.userData.clickable=!s.conversation&&(id==='judah'||id===stop);
   judah.visible=!s.conversation;
    for(const [o,id] of [[tree,'olive-judah'],[shoot,'olive-shoot']]){
      if(o===shoot&&!j.planted)continue;
      o.userData.target={kind:'node',id};o.userData.clickable=!s.conversation;
      o.material.color.set(s.depleted[id]>Date.now()?0xafa088:0xffffff);
      o.material.rotation=!still&&s.gesture?.id===id?.04*Math.sin(s.gesture.t*Math.PI):0;
    }
    if(!j.planted){shoot.userData.target={kind:'place',id:'shoot'};shoot.material.color.set(0xffffff);}
   const dx=p.x-s.x,dz=p.z-s.z;
   tree.material.opacity=!s.conversation&&dx*Math.sin(angle)+dz*Math.cos(angle)>1&&Math.hypot(dx,dz)<6?.42:1;
   judah.material.rotation=still?0:.014*Math.sin(t*1.64);
   judah.position.x=p.x+.1*Math.cos(angle);
   const u=Math.min(1,Math.max(0,(t-(j.wash??t)-.35)/1.28));
   const q=grove.cairn;
   cairn.forEach((o,i)=>{
     const k=i<j.stones?1-u:0;
     o.position.x=q.x+(i-1)*1.37*(1-k);
     o.position.z=q.z+u*.6;
     o.position.y=height(o.position.x,o.position.z)+.23+i*.46*k;
   });
   wash.visible=u>0&&u<1;
   if(wash.visible){
     const tide=Math.sin(Math.PI*u);
     wash.position.set(q.x,height(q.x,q.z)+.35,q.z+5-5*tide);
     wash.scale.set(4.8,3,1);wash.material.opacity=.78*tide;
   }
   const size=j.planted?1.37+Math.min(1,(t-j.planted)*.43)*2.3:1.13;
   shoot.scale.set(size*1.07,size,1);
   ring.visible=!!stop&&!s.conversation&&!j.waiting;
   if(stop){
     const target=places[stop];
     ring.position.set(target.x,height(target.x,target.z)+.08,target.z);
     ring.scale.setScalar(j.waiting?1.53:1.22);
   }
   for(const [i,o] of leaves.entries()){
     o.visible=!still;
     const v=(t*.21+i*.17)%1;
     o.position.set(p.x+Math.sin(i*5)*3+v*1.37,height(p.x,p.z)+5.35*(1-v),p.z+Math.sin(v*9+i)*.75);
     o.rotation.z=t*2+i;o.scale.x=2.1;o.material.opacity=Math.sin(Math.PI*v);
   }
   base.visible=!j.waiting;
 };
}
