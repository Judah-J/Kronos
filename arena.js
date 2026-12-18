import {makeTells} from './duel-art.js?v=20261218-olive1';
import {installHalls} from './halls-art.js?v=20261218-olive1';
import * as T from './vendor/three.module.min.js';
import {height,skyRing,ledges,places} from './island.js?v=20261218-olive1';

import {appearance} from './figures.js?v=20261218-olive1';
export function arenaArt(scene,person,tex,shadow){
  function mesh(geometry,color,alpha=1){
    const o=new T.Mesh(geometry,new T.MeshBasicMaterial({color,transparent:alpha<1,opacity:alpha,side:T.DoubleSide}));
    scene.add(o);
    return o;
  }
  const rocks=skyRing.map((p,i)=>{
    const rock=mesh(new T.DodecahedronGeometry(1),p.thorn?0x743824:i%2?0x504342:0x665354);
    rock.position.set(p.x,height(p.x,p.z)+.41,p.z);
    rock.rotation.y=i*1.7;
    rock.scale.set(1.03,p.thorn?1.35:1.8+.42*Math.cos(i*3),1);
    const cap=mesh(new T.CylinderGeometry(.55,.68,.14,8),p.thorn?0xffcc69:0xb9895a);
    cap.position.copy(rock.position);cap.position.y+=rock.scale.y*.8;
    if(p.thorn){
      for(let j=-1;j<=1;j++){
        const stem=mesh(new T.ConeGeometry(.14,1.6,5),0xf5bd5a);
        rock.add(stem);
        stem.position.set(j*.29,.86,0);stem.rotation.z=-j*.6;
      }
    }
    return {p,rock,cap};
  });
  for(const p of ledges){
    const ruin=mesh(new T.CylinderGeometry(.45,.45,p.r*2,10),0xd2b587);
    ruin.rotation.z=Math.PI/2;ruin.position.set(p.x,height(p.x,p.z)+.32,p.z);
  }
  function ring(color,opacity){
    const o=mesh(new T.RingGeometry(.86,1,54),color,opacity);
    o.rotation.x=-Math.PI/2;o.material.depthTest=false;o.material.depthWrite=false;o.renderOrder=3;
    return o;
  }
  const danger=Array.from({length:7},()=>[ring(0xff401a,.86),ring(0xffca6c,.93)]);
  const boss=person(0,0,'ouranos',5);
  const tells=makeTells(scene,person),motion=matchMedia('(prefers-reduced-motion: reduce)');
  const updateHalls=installHalls(scene,person);
  const guards=Array.from({length:4},()=>({soldier:person(0,0,'watchman',3.4),field:ring(0xffb450,.7)}));
  const reeds=Array.from({length:24},(_,i)=>{
    const o=mesh(new T.ConeGeometry(.15,1.55,5),i%2?0x827737:0xc29346);
    const x=places.boatyard.x+2.75*Math.cos(i*2.4),z=places.boatyard.z+2.75*Math.sin(i*2.4);
    o.position.set(x,height(x,z)+.7,z);o.rotation.z=Math.sin(i)*.4;
    return o;
  });
  const decoy=person(0,0,'rhea',3.5);
  const pillars=Array.from({length:3},()=>mesh(new T.CylinderGeometry(.55,.75,2.6,8),0xe9ac54));
  const ruins=Array.from({length:4},(_,i)=>{
    const x=places.court.x+Math.sin(i*1.57+.55)*5.5,z=places.court.z+Math.cos(i*1.57+.55)*5.5;
    const o=mesh(new T.CylinderGeometry(.55,.71,3.6,10),0xd6b381);
    o.position.set(x,height(x,z)+1.7,z);return o;
  });
  const shade=shadow(0,0,1.55,.78);
  const charge=ring(0xffda74,.85);
  const crown=ring(0xffcf67,.9);
  const treasure=person(0,0,'vase.svg',2.2);
  treasure.material.depthTest=false;
  treasure.renderOrder=5;
  const light=ring(0xffda76,.92);
  const stairs=Array.from({length:6},(_,i)=>{
    const o=mesh(new T.BoxGeometry(1.7,.25,.4),i%2?0xd2b589:0xb7946b);
    const {x,z}=places.brittle;o.position.set(x,height(x,z)+i*.16,z-i*.37);return o;
  });
  const burst=Array.from({length:13},()=>mesh(new T.OctahedronGeometry(.13),0xffda8b));
  return (s,time)=>{
    updateHalls(s,time);tells(s,motion.matches);
    for(const o of stairs)o.visible=!!s.deeds.open.brittle;
    treasure.visible=light.visible=!!s.effect?.relic;
    if(treasure.visible){
      const {x,z,left}=s.effect;
      const a=Math.sin(Math.PI*left/1.3);
      treasure.position.set(x,height(x,z)+2.8+a,z);
      treasure.material.rotation=.13*Math.sin(time*6);
      treasure.scale.setScalar(.1+a*2.1);
      light.position.set(x,height(x,z)+.16,z);
      light.scale.setScalar(1.2+2.6*(1-left/1.3));light.material.opacity=left*.7;
    }
    const b=s.encounter;
    for(const blade of reeds)blade.visible=s.chapter===2;
    guards.forEach(({soldier,field},i)=>{
      const guard=s.patrol[i];
      soldier.visible=field.visible=!!guard;
      if(!guard)return;
      const {x,z}=guard;
      soldier.position.set(x,height(x,z),z);
      field.position.set(x,height(x,z)+.08,z);
      field.material.color.set(s.decoy?0x8effdd:0xff9540);
      field.scale.setScalar(2.9);
    });
    decoy.visible=!!s.decoy;
    if(s.decoy){decoy.position.set(s.decoy.x,height(s.decoy.x,s.decoy.z),s.decoy.z);decoy.material.opacity=.7;}
    pillars.forEach((o,i)=>{
      const p=b?.pillars?.[i];
      o.visible=!!p&&!p.broken;
      if(o.visible)o.position.set(p.x,height(p.x,p.z)+1.25,p.z);
    });
    ruins.forEach((o,i)=>{
      const broken=s.deeds.fallen||b?.kind==='kronos'&&i<2*(b.phase-1);
      o.rotation.z=broken?1.46:0;
      o.position.y=height(o.position.x,o.position.z)+(broken?.42:1.7);
    });
    for(const {p,rock,cap} of rocks){
      rock.visible=cap.visible=s.chapter===0&&s.beat<(p.thorn?3:4);
    }
    boss.visible=shade.visible=crown.visible=!!b;
    if(b){
      const y=height(b.x,b.z);
      boss.position.set(b.x,y+.15+(motion.matches?0:(b.air||0)+(b.mode==='arrival'?b.timer*1.5:0)+Math.sin(time*3)*.1),b.z);
      const boar=b.kind==='boar';
      boss.scale.set(boar?5.1:4.1,boar?3.4:5,1);
      const wind=b.mode==='warning',swing=!!b.pulse&&b.mode!=='warning';
      const frame=wind?Math.min(3,Math.floor((1-b.timer/b.duration)*4)):swing?6:b.mode==='approach'?Math.floor(s.clock*10)%8:0;
      const left=(b.lane?.to.x??s.x)<b.x;
      boss.material.map=tex(boar?'animal-boar-'+(wind?4:Math.floor(time*9)%4):appearance(b.kind,s)+'-step-'+frame,left);
      boss.material.depthTest=false;boss.renderOrder=1;
      boss.material.rotation=(left?-1:1)*(b.stun?.32:b.flash?.2:wind?.16:swing?-.22:0);
      boss.material.color.set(b.flash?0xff7144:b.mode==='exposed'?0xffffff:0xd0b897);
      shade.position.set(b.x,y+.09,b.z);
      crown.position.set(b.x,y+.21,b.z);
      crown.scale.setScalar(1.35+.1*Math.cos(time*5));
      crown.material.color.set(b.mode==='exposed'?0xafffea:0xffbf5a);
    }
    for(const [i,pair] of danger.entries()){
      const m=b?.marks[i];
      for(const [j,o] of pair.entries()){
        o.visible=!!m;
        if(!m)continue;
        o.position.set(m.x,height(m.x,m.z)+.13,m.z);
        o.scale.setScalar(m.r*(j?1-b.timer/b.duration:1));
        o.material.color.set(j?0xffef93:b.move==='echo'?0xb581ff:0xff401a);
      }
    }
    charge.visible=s.charging>0||s.counter||s.dodging;
    charge.position.set(s.x,height(s.x,s.z)+.22,s.z);
    charge.scale.setScalar(s.counter?1.46:.56+s.charging*.75);
    charge.material.color.set(s.counter?0xb0fff8:s.charging===1?0xffed79:0xf3b766);
    for(const [i,shard] of burst.entries()){
      shard.visible=s.shake>0;
      if(!shard.visible)continue;
      const p=s.strike?.tx!==undefined?{x:s.strike.tx,z:s.strike.tz}:s;
      const k=1-s.shake/.18;
      shard.position.set(p.x+Math.sin(i*7)*k*2,height(p.x,p.z)+1+k*(i%4),p.z+Math.cos(i*7)*k*2);
      shard.scale.setScalar(1.3-k);
    }
  };
}
