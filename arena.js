import {cutout,sheet} from './cutouts.js?v=20261228-guardian1';
import {hymnArt,typhonPortrait} from './storm-art.js?v=20261228-guardian1';
import {makeTells} from './duel-art.js?v=20261228-guardian1';
import {installHalls} from './halls-art.js?v=20261228-guardian1';
import * as T from './vendor/three.module.min.js';
import {height,skyRing,places} from './island.js?v=20261228-guardian1';

import {appearance} from './figures.js?v=20261228-guardian1';
export function arenaArt(scene,person,tex,shadow){
  function mesh(geometry,color,alpha=1){
    const o=new T.Mesh(geometry,new T.MeshBasicMaterial({color,transparent:alpha<1,opacity:alpha,side:T.DoubleSide}));
    scene.add(o);
    return o;
  }
  const rocks=skyRing.map(p=>({p,rock:cutout(scene,p.thorn?'thorn':'stela',p.x,height(p.x,p.z),p.z,p.thorn?4.8:4.3)}));
  function ring(color,opacity){
    const o=mesh(new T.RingGeometry(.86,1,54),color,opacity);
    o.rotation.x=-Math.PI/2;o.material.depthTest=false;o.material.depthWrite=false;o.renderOrder=1;
    return o;
  }
  const danger=Array.from({length:7},()=>[ring(0xff401a,.86),ring(0xffca6c,.93)]);
  const hymn=hymnArt(scene),heads=new Map();
  function mask(frame){
    if(!heads.has(frame)){
      const texture=new T.TextureLoader().load(typhonPortrait(frame));
      texture.colorSpace=T.SRGBColorSpace;heads.set(frame,texture);
    }
    return heads.get(frame);
  }
  const boss=person(0,0,'ouranos',5);
  const tells=makeTells(scene,person),motion=matchMedia('(prefers-reduced-motion: reduce)');
  const updateHalls=installHalls(scene,person);
  const guards=Array.from({length:6},()=>({soldier:person(0,0,'watchman',3.4),field:ring(0xffb450,.7)}));
  const reeds=Array.from({length:24},(_,i)=>{
    const o=mesh(new T.ConeGeometry(.15,1.55,5),i%2?0x827737:0xc29346);
    const x=places.boatyard.x+2.75*Math.cos(i*2.4),z=places.boatyard.z+2.75*Math.sin(i*2.4);
    o.position.set(x,height(x,z)+.7,z);o.rotation.z=Math.sin(i)*.4;
    return o;
  });
  const decoy=person(0,0,'rhea',3.5);
  const pillars=Array.from({length:3},()=>cutout(scene,'pillar',0,0,0,5.3));
  const shade=shadow(0,0,1.55,.78);
  const laurel=cutout(scene,'victor',0,0,0,8);
  laurel.visible=false;
  laurel.center.set(.5,.5);laurel.material.depthTest=false;laurel.renderOrder=4;
  const riposte=ring(0x9fffe0,.88);
  const charge=ring(0xffda74,.85);
  const crown=ring(0xffcf67,.9);
  const treasure=person(0,0,'vase.svg',2.2);
  treasure.material.depthTest=false;
  treasure.renderOrder=5;
  const light=ring(0xffda76,.92);
  const burst=Array.from({length:13},()=>mesh(new T.PlaneGeometry(.09,.31),0xffda8b));
  return (s,time)=>{
    updateHalls(s,time);tells(s,motion.matches);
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
    hymn(s,motion.matches);
    const b=s.encounter;
    for(const blade of reeds)blade.visible=s.chapter===2;
    guards.forEach(({soldier,field},i)=>{
      const guard=s.patrol[i];
      soldier.visible=field.visible=!!guard;
      if(!guard)return;
      const {x,z}=guard;
      soldier.position.set(x,height(x,z),z);
      field.position.set(x,height(x,z)+.08,z);
      field.material.color.set(guard.lured?0x80ecf5:0xff4335);
      field.scale.setScalar(guard.radius);
      field.material.opacity=guard.lured?.48:.92;
      soldier.material.rotation=guard.lured?-.1:0;
    });
    decoy.visible=!!s.decoy;
    if(s.decoy){decoy.position.set(s.decoy.x,height(s.decoy.x,s.decoy.z),s.decoy.z);decoy.material.opacity=.7;}
    pillars.forEach((o,i)=>{
      const p=b?.pillars?.[i];
      o.visible=!!p;
      if(o.visible){
        o.material.map=sheet(p.broken?'broken':'pillar');
        o.position.set(p.x,height(p.x,p.z)+.05,p.z);
        o.material.opacity=p.broken?.68:1;
      }
    });
    for(const {p,rock} of rocks){
      rock.visible=!b&&s.chapter===0&&s.beat<(p.thorn?3:4);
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
      if(b.kind==='typhon'){
        boss.scale.set(8.4,7.2,1);
        boss.material.map=mask(b.mode==='exposed'?8:motion.matches?0:Math.floor(time*(wind?10:4))%8);
      }else boss.material.map=tex(boar?'animal-boar-'+(wind?4:Math.floor(time*9)%4):appearance(b.kind,s)+'-step-'+frame,left);
      boss.material.depthTest=false;boss.renderOrder=1.6;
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
    // Three.js only hides explicit false. An absent encounter must hide the victory art too.
    laurel.visible=!!b?.finish&&b.cheer>.52;
    if(laurel.visible){
      const t=Math.max(0,(1.3-b.cheer)/.78),width=motion.matches?7:5.6+5*Math.sin(t*Math.PI/2);
      laurel.scale.set(width,width*.675,1);
      laurel.position.set(b.x,height(b.x,b.z)+(b.kind==='boar'?1.5:2.5),b.z);
      laurel.material.opacity=Math.min(1,1.7-t*1.7);
    }
    riposte.visible=b?.cheer>0||b?.valor===2;
    if(riposte.visible){
      const pulse=motion.matches?0:Math.max(0,(b.cheer-.82)/.54);
      riposte.material.color.set(b.valor===2?0xffdc7c:0x9fffe0);
      riposte.position.set(s.x,height(s.x,s.z)+.24,s.z);
      riposte.scale.setScalar(1.12+1.6*pulse);
      riposte.material.opacity=.8-.55*pulse;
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
      shard.rotation.set(-.37,0,i*2.4+k);shard.scale.setScalar(1.3-k);
    }
  };
}
