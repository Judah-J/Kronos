import * as T from './vendor/three.module.min.js';
import {floorZ,halls,underground} from './vaults.js?v=20261217-wheel1';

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
  const doors=[],chests=[],links=[];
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
  const cube=box(-4,1.79,0,1.5,1.6,1.5,stone);
  const goddess=person(-24,floorZ+1,'caryatid.svg',4);
  box(-24,1.17,1,1.5,.35,1.5,ink);
  const vane=box(-24,4.84,1,2.3,.13,.35,gold);
  const ray=box(-24,1.2,1,8,.1,.19,0xffd986);
  const disc=box(-16,1.67,1,1,1,1,gold);
  const lamps=[0,-1.8,-3.6].map(z=>box(20,1.32,z,18,.23,.27,0xffbf7b));
  const fire=box(20,2.25,-4,.7,1,.7,0xffdc84);
  box(20,1.4,-4,1,.9,1,ink);
  return (s,t)=>{
    root.visible=goddess.visible=underground(s.z);
    if(!root.visible)return;
    const d=s.deeds;
    halls.forEach(({id},i)=>{
      doors[i].visible=!d.rooms[id];
      chests[i].rotation.x=d.looted[id]?1.19:0;
      chests[i].position.y=d.looted[id]?2:1.65+.06*Math.sin(t*3);
    });
    links[0].visible=!(d.rooms.cliff&&d.rooms.tide);
    links[1].visible=!(d.rooms.shade&&d.rooms.tide);
    ore.forEach((o,i)=>{o.visible=d.drained&&!d.vein;o.scale.y=s.gesture?.item==='ore'?1-s.gesture.progress*.7:1;o.rotation.y=t+i;});
    pool.visible=!d.drained;
    pool.position.y=1.23+.06*Math.sin(t*3);
    cube.position.x=-4+2*d.push;
    plate.material.color.set(d.rooms.tide?0xcaffdf:gold);
    const a=(d.turn-2)*Math.PI/2;
    vane.rotation.y=a;goddess.material.rotation=.045*Math.sin(a);
    ray.rotation.y=a;ray.position.set(-24+4*Math.cos(a),1.24,1-4*Math.sin(a));
    disc.rotation.y=t;disc.rotation.z=Math.PI/4;
    disc.material.color.set(d.turn===2?0xffffbe:gold);
    for(const o of lamps)o.visible=!d.rooms.shade;
    fire.visible=!d.rooms.shade;fire.rotation.y=t*3;
  };
}
