import {band,moon} from './landmarks.js?v=20261228-guardian1';
import * as T from './vendor/three.module.min.js';
import {floorZ,halls,underground} from './vaults.js?v=20261228-guardian1';

export function installHalls(scene,person){
  const root=new T.Group();
  root.position.z=floorZ;
  scene.add(root);
  const gold=0xe9b962,ink=0x352a2a,stone=0xbe9569;
  function box(x,y,z,w,h,d,color){
    const part=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color}));
    part.position.set(x,y,z);root.add(part);return part;
  }
  function column(x,z){
    box(x,1.22,z,1.12,.44,1.12,stone);
    box(x,2.55,z,.77,2.4,.77,0xd8bb89);
    box(x,3.69,z,1.1,.17,1.1,ink);
    box(x,3.9,z,1.3,.29,1.3,gold);
  }
  box(0,.18,0,350,.4,145,0x241f24);
  for(let i=0;i<68;i++){
    const x=(i%34)*2-33,z=(i<34?1:-1)*(11.7+.45*Math.sin(i));
    const rock=new T.Mesh(new T.IcosahedronGeometry(1.75),new T.MeshBasicMaterial({color:i%3?0x473838:0x584441}));
    rock.rotation.set(i,2*i,i/4);rock.scale.y=i<34?.56:1.7;rock.position.set(x,.65,z);root.add(rock);
  }
  const doors=[],chests=[],links=[],descents=[];
  for(const h of halls){
    const x=h.x;
    box(x,.75,0,20,.48,20,ink);
    for(let a=-9;a<=9;a+=2)for(let b=-9;b<=9;b+=2){
      box(x+a,.96,b,1.96,.08,1.96,(a+b)%4?h.color:new T.Color(h.color).multiplyScalar(.84));
    }
    for(const side of [-1,1]){
      for(const z of [-8,-4,4,8])column(x+side*9.45,z);
      box(x+side*8.6,1.02,0,.14,.05,19,gold);
      box(x+side*5.75,1.7,-5.5,8.5,1.4,.68,ink);
      box(x+side*5.75,2.42,-5.5,8.5,.1,.71,gold);
      column(x+side*1.94,-5.5);
      column(x+side*2.1,8.6);
    }
    box(x,2,-9.7,20,2,.45,ink);
    for(let j=0;j<5;j++)box(x,1.05+j*.12,6+j*.67,3.4,.25,.67,stone);
    box(x,4.25,8.6,5.6,.51,.98,stone);
    descents.push(Array.from({length:5},(_,j)=>box(x-6,1.1+.1*j,-6.3-j*.45,2.5,.21,.45,j%2?gold:ink)));
    doors.push(box(x,2,-5.5,3.6,2,.5,0x6e4132));
    box(x,1.23,-7.5,2,.55,1.2,ink);
    chests.push(box(x,1.62,-7.5,2.1,.26,1.3,gold));
  }
  for(const x of [-10,10]){
    for(const side of [-1,1])box(x,1.95,side*5.8,.72,1.9,8.4,ink);
    links.push(box(x,1.93,0,.7,1.86,3.6,stone));
  }
  const pool=box(0,1.13,0,12,.22,3,0x63bfc2);
  const ore=Array.from({length:5},(_,i)=>{
    const o=box(5.5+i*.29,1.43,-3+Math.sin(i)*.3,.51,1+i%3*.4,.54,0xffad4f);
    o.rotation.z=.6-i*.3;return o;
  });
  const plate=box(4,1.09,0,1.85,.15,1.85,gold);
  function put(o,x,y,z){
    o.position.set(x,y,z);root.add(o);return o;
  }
  function discAt(x,y,z,r,h,c){
    return put(new T.Mesh(new T.CylinderGeometry(r,r,h,18),new T.MeshBasicMaterial({color:c})),x,y,z);
  }
  const sluice=put(band('water'),0,3.37,-5.36);
  box(0,3.37,-5.53,4.1,1,.3,0x293f42);
  const foam=Array.from({length:16},(_,i)=>box(0,1.37,Math.sin(i*11)*1.25,.43,.025,.06,0xc0f7df));
  const spill=[];
  for(const side of [-1,1]){
    box(0,1.07,side*.82,10.55,.065,.14,0x85493c);
    box(0,1.03,side*2,14.5,.07,.24,0xb47d49);
    for(let j=0;j<5;j++){
      const x=side*(6.5+j*.52);
      box(x,1.15,0,.51,.31,1.83,0x354649);
      spill.push(box(x,1.32,0,.52,.04,1.38,0x6ad7c1));
      for(const k of [-1,1])box(x,1.3,k*.82,.49,.37,.23,0xb56f47);
    }
  }
  const cube=box(-4,1.79,0,1.5,1.6,1.5,0xb58752);
  for(const off of [-.53,.53]){
    const hoop=box(0,0,0,1.62,.12,1.6,ink);cube.add(hoop);hoop.position.y=off;
  }
  const face=band('water');face.scale.set(.38,.87,1);cube.add(face);face.position.z=.765;
  const guides=[];
  for(let i=0;i<4;i++)for(const side of [-1,1]){
    const o=box(-3+i*2,1.14,side*.2,.58,.04,.12,gold);o.rotation.y=side*.68;guides.push(o);
  }
  const goddess=person(-24,floorZ+1,'caryatid.svg',4);
  box(-24,1.17,1,1.5,.35,1.5,ink);
  const vane=box(-24,4.84,1,2.3,.13,.35,gold);
  const ray=box(-24,1.2,1,8,.1,.19,0xffd986);
  const disc=box(-16,1.67,1,1,1,1,gold);
  // Twin watch fires face one another across the path. The last wick controls all three pairs.
  put(band('eye'),20,3.37,-5.36);
  box(20,3.37,-5.53,4.1,1,.3,ink);
  const lamps=[],flames=[],footsteps=[];
  for(const z of [.8,-1.28,-3.36]){
    const beam=box(20,1.1,z,16.85,.045,.65,0xffab46);
    beam.material.transparent=true;beam.material.depthWrite=false;lamps.push(beam);
    for(const side of [-1,1]){
      const x=20+8.4*side;
      discAt(x,1.73,z,.24,1.46,ink);
      discAt(x,2.53,z,.47,.2,stone);
      flames.push(put(new T.Mesh(new T.OctahedronGeometry(.32),new T.MeshBasicMaterial({color:gold})),x,2.99,z));
    }
  }
  for(let i=0;i<17;i++){
    const step=discAt(20+Math.sin(i*.4)*1.5+(i%2?.18:-.18),1.035,6-i*.77,.12,.037,0xf1cf8e);
    step.scale.z=1.84;step.rotation.y=Math.cos(i*.4)*.6;footsteps.push(step);
  }
  discAt(20,1.52,-4,.62,1.04,ink);
  discAt(20,2.06,-4,.74,.24,0xaf6c39);
  put(moon(),20,1.58,-3.35);
  const fire=put(new T.Mesh(new T.OctahedronGeometry(.53),new T.MeshBasicMaterial({color:0xffcd62})),20,2.91,-4);
  return (s,t)=>{
    root.visible=goddess.visible=underground(s.z)&&s.z>-200;
    if(!root.visible)return;
    const d=s.deeds;
    halls.forEach(({id},i)=>{
      doors[i].visible=!d.rooms[id];
      for(const slab of descents[i])slab.visible=!!d.rooms[id];
      chests[i].rotation.x=d.looted[id]?1.19:0;
      chests[i].position.y=d.looted[id]?2:1.65+.06*Math.sin(t*3);
    });
    links[0].visible=!(d.rooms.cliff&&d.rooms.tide);
    links[1].visible=!(d.rooms.shade&&d.rooms.tide);
    ore.forEach((o,i)=>{o.visible=d.drained&&!d.vein;o.scale.y=s.gesture?.item==='ore'?1-s.gesture.progress*.7:1;o.rotation.y=t+i;});
    pool.visible=!d.drained;
    pool.position.y=1.23+.06*Math.sin(t*3);
    foam.forEach((o,i)=>{
      o.visible=!d.drained;o.position.x=((i*1.71+t*1.23)%11.6)-5.8;o.position.y=pool.position.y+.12;
    });
    spill.forEach(o=>o.visible=!!d.rooms.tide);
    guides.forEach(o=>o.visible=d.drained&&!d.rooms.tide&&o.position.x>-4+2*d.push);
    cube.position.x=-4+2*d.push;
    sluice.material.color.set(d.rooms.tide?0xafffff:0xffffff);
    plate.material.color.set(d.rooms.tide?0xcaffdf:gold);
    const a=(d.turn-2)*Math.PI/2;
    vane.rotation.y=a;goddess.material.rotation=.045*Math.sin(a);
    ray.rotation.y=a;ray.position.set(-24+4*Math.cos(a),1.24,1-4*Math.sin(a));
    disc.rotation.y=t;disc.rotation.z=Math.PI/4;
    disc.material.color.set(d.turn===2?0xffffbe:gold);
    for(const o of lamps){
      o.visible=!d.rooms.shade;
      o.material.opacity=s.veiled?.21:.61+.15*Math.sin(t*3);
      o.material.color.set(s.veiled?0xa7aeed:0xffab46);
    }
    flames.forEach((o,i)=>{o.visible=!d.rooms.shade;o.scale.y=1.51+Math.sin(t*6+i)*.36;});
    footsteps.forEach(o=>o.visible=!!d.rooms.shade);
    fire.scale.y=1.5+.26*Math.sin(t*5);
    fire.visible=!d.rooms.shade;fire.rotation.y=t*3;
  };
}
