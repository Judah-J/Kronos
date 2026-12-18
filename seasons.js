import * as T from './vendor/three.module.min.js';
import {height,places,walkable} from './island.js?v=20261217-chorus1';

export function season(s){
  if(s.deeds.thread==='hymn'&&s.deeds.part>=3)return 'famine';
  if(s.deeds.fallen||s.chapter===5)return 'dawn';
  if(s.chapter===4)return 'war';
  if(s.chapter===2||s.chapter===1&&s.beat>=3)return 'fear';
  if(s.chapter===0&&s.beat<4)return 'earth';
  return 'gold';
}
export const homeSites=[['field',-5,5],['court',8,2],['harbor',7,-5],['grove',-8,6]].map(([id,dx,dz])=>({
  x:places[id].x+dx,z:places[id].z+dz,r:1.63
}));
export const households=[
  ['field','reaper','Doros','Kleon','Our children take turns scaring the birds. Look at that one. He’s feeding them.','My grandfather cut the first sheaf for Rhea. I keep the straw over my door.'],
  ['court','baker','Myrine','Melitta','I brought a bowl that holds just enough for one child. The king noticed.','I still serve broth from the feast bowl. My son will have it one day.'],
  ['grove','weaver','Thaleia','Ione','This red thread tells you which end of the rope is yours.','The women of our house have kept a line ready since the first king came down the hill.'],
  ['forge','stonecutter','Meles','Pherekles','The potter needs white stone for his slip. My hands stay white for days.','My grandfather taught me to hear which stones were already broken.'],
  ['harbor','ferryman','Nereus','Kymon','I find the fish by watching the birds. Then the birds find my lunch.','A boat can feed a family. Once, one carried a whole family’s future.'],
  ['field','herald','Lykos','Ion','I play the harvest song. People dance faster if I look at their feet.','I learned the old song from my father. It takes longer to sing now.']
];
const exchanges={
  gold:['Play the threshing song!','Only if you dance.'],
  fear:['Did you bolt the door?','Quiet. They’re coming.'],
  dawn:['My roof is mended.','Then let’s do mine!'],
  famine:['Anything coming up?','Only stones.']
};
export function inhabitants(s,t){
  const age=season(s);
  if(age==='earth'||s.aboard||s.z<-140)return [];
  return households.map(([home,sprite,first,heir,past,present],i)=>{
    const older=s.chapter>=3;
    const displaced=age==='war'&&i%2===0;
    const village=places[displaced?'grove':home];
    const phase=t*.23+i*2.12;
    const origin={x:village.x+(i%2?4:-4),z:village.z+(displaced?5:2)};
    const hour=t%32, duet=(i===0||i===5)&&age!=='war';
    const visitTime=duet?Math.min(1,Math.max(0,(hour-4)/5),Math.max(0,(21-hour)/5)):0;
    const x=origin.x+Math.sin(phase)*1.8*(1-visitTime)+(i===5?-2.4:2.4)*visitTime;
    const z=origin.z+Math.cos(phase)*1.7*(1-visitTime)+visitTime*2;
    const remark=visitTime===1&&(i===5?hour>12.5:hour<12.3)?exchanges[age]?.[i===5?1:0]:null;
    const pos=walkable(x,z)?{x,z}:origin;
    const visit=displaced?'We could see the roof burning from the road. My little boy thought it was sunrise.':
      age==='fear'?'Speak softly. The watch asks who comes to the door after dark.':
      i===1&&s.edict==='keep'?'The granary stayed locked. I had to tell my son there would be bread tomorrow.':
      age==='famine'?'The birds have gone. Even the spilled grain is gone.':older?present:past;
    return {...pos,id:'house'+i,sprite,name:older?heir:first,visit,phase,remark};
  });
}

export function createSeasons(scene,canvas,person,clickables,trees){
  const villagers=households.map(([,id],i)=>{
    const o=person(0,0,id,2.62);
    o.userData.target={kind:'villager',id:'house'+i};clickables.push(o);return o;
  });
  function shape(parent,geo,color,x,y,z){
    const m=new T.Mesh(geo,new T.MeshBasicMaterial({color}));
    m.position.set(x,y,z);parent.add(m);return m;
  }
  const homes=homeSites.map(({x,z})=>{
    const root=new T.Group();root.position.set(x,height(x,z),z);scene.add(root);
    const walls=shape(root,new T.BoxGeometry(3,2.25,2.5),0xe1be84,0,1,0);
    const roof=shape(root,new T.ConeGeometry(2.66,1.25,4),0x9f4f33,0,2.7,0);
    roof.rotation.y=Math.PI/4;
    shape(root,new T.BoxGeometry(.71,1.6,.14),0x412c20,0,.79,1.3);
    const lamp=shape(root,new T.OctahedronGeometry(.29),0xffbf4e,.7,1.67,1.44);
    const shutter=shape(root,new T.BoxGeometry(1.22,.14,.2),0x74432a,0,1,1.43);shutter.rotation.z=.42;
    const smoke=Array.from({length:5},()=>shape(root,new T.DodecahedronGeometry(.34),0x62534b,.61,3,0));
    return {root,walls,roof,lamp,shutter,smoke};
  });
  // The harbour fisher casts a line. The musician carries a small lyre.
  const rod=new T.Group(),lyre=new T.Group();scene.add(rod,lyre);
  const pole=shape(rod,new T.CylinderGeometry(.022,.043,2.3,6),0x60341e,0,.83,.78);
  pole.rotation.x=.75;
  shape(rod,new T.CylinderGeometry(.013,.013,2.7,4),0xd9c396,0,.3,1.56);
  shape(rod,new T.SphereGeometry(.087,6,5),0xb4452b,0,-1.04,1.56);
  shape(lyre,new T.TorusGeometry(.32,.052,5,14,Math.PI*1.35),0xd9923a,0,0,0).rotation.z=Math.PI*.825;
  shape(lyre,new T.BoxGeometry(.72,.065,.05),0xe8b568,0,.26,0);
  for(let i=-2;i<=2;i++)shape(lyre,new T.BoxGeometry(.017,.54,.02),0xffde8b,i*.1,0,0);
  const ship=new T.Group();scene.add(ship);
  shape(ship,new T.BoxGeometry(6,.8,1.7),0x743621,0,.45,0);
  shape(ship,new T.BoxGeometry(.15,5,.15),0x453127,0,2.8,0);
  shape(ship,new T.PlaneGeometry(4,3),0xf4dcb4,0,3.3,0).material.side=T.DoubleSide;
  const rain=new Float32Array(180*6);
  const drops=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xb6dad8,opacity:.5,transparent:true}));
  drops.geometry.setAttribute('position',new T.BufferAttribute(rain,3));drops.frustumCulled=false;scene.add(drops);
  const flock=Array.from({length:5},()=>person(0,0,'animal-bird-0',1.6));
  const overlay=document.createElement('div');overlay.id='weather';canvas.after(overlay);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let tint='';
  return function environment(s,t){
    const age=season(s),below=s.z<-140;
    const night=(1-Math.cos(s.clock*.031))/2;
    const shower=!below&&(age==='war'||Math.sin(s.clock*.077)<-.78);
    const color={war:'sepia(.28) saturate(.86)',fear:'saturate(.65)',earth:'sepia(.28)',gold:'saturate(1.12)',dawn:'saturate(1.06)',famine:'grayscale(.82)'}[age];
    const filter=below?'none':color+' brightness('+(1-.29*night-(age==='fear'||shower?.12:0)).toFixed(2)+')';
    if(filter!==tint){canvas.style.filter=filter;tint=filter;}
    overlay.hidden=below;
    overlay.style.opacity=(night*.36+(age==='war'?.38:.1)).toFixed(2);
    for(const [i,o] of villagers.entries()){
      const p=s.locals[i];
      o.visible=!!p&&!s.conversation&&!s.encounter;
      if(o.visible){
        o.position.set(p.x,height(p.x,p.z)+.1+.04*Math.cos(p.phase*8),p.z);
        o.material.rotation=Math.sin(p.phase*7)*.035;
      }
    }
    const fisher=villagers[4],player=villagers[5];
    rod.visible=fisher.visible&&age!=='war';
    if(rod.visible){
      rod.position.copy(fisher.position);rod.position.y+=1.05;
      rod.rotation.x=Math.sin(t*1.4)*.1;
    }
    lyre.visible=player.visible&&(age==='gold'||age==='dawn');
    if(lyre.visible){
      const a=s.angle+.72;
      lyre.position.copy(player.position);lyre.position.y+=1.21+.07*Math.sin(t*6);
      lyre.position.x+=.53*Math.sin(a);lyre.position.z+=.53*Math.cos(a);
      lyre.rotation.y=s.angle;lyre.rotation.z=.14*Math.sin(t*4);
    }
    for(const [i,h] of homes.entries()){
      h.root.visible=age!=='earth'&&!below;
      if(!h.root.visible)continue;
      const burning=age==='war'&&i%2===0;
      h.roof.rotation.z=burning?.37:0;
      h.roof.material.color.set(burning?0x493530:age==='dawn'?0xc56237:0x9f4f33);
      h.walls.material.color.set(burning?0x71422e:age==='fear'?0x9b805e:0xe1be84);
      h.shutter.visible=age==='fear'||age==='famine';
      h.lamp.visible=night>.38||burning||age==='fear'||age==='dawn';
      h.lamp.scale.set(1,(burning?8:1.6)+.35*Math.sin(11*t+i),1);
      h.smoke.forEach((o,j)=>{
        const f=(j*.2+t*.33)%1;
        o.visible=burning||age==='gold'&&i===1;
        o.position.set(.6+f*f*2,3+f*4,.12*Math.sin(j+t));
        o.scale.setScalar((burning?2.5:1)*(1-f));
      });
    }
    ship.visible=!below&&age!=='earth';ship.position.set(Math.sin(t*.045)*55,.1+Math.sin(t*2)*.12,63);
    for(const [i,o] of flock.entries()){
      const a=t*.28+i*.25;
      o.visible=!below&&age!=='famine';o.position.set(places.field.x+Math.cos(a)*10,6+i*.16,places.field.z+Math.sin(a)*8);
      o.material.rotation=.13*Math.sin(t*6+i);
    }
    if(reduced.matches)return;
    for(const o of trees)o.material.rotation=.024*Math.sin(t*1.8+o.position.x)*(shower?3:1);
    drops.visible=shower;
    if(shower){
      for(let i=0;i<rain.length;i+=6){
        const x=s.x+Math.sin(i*89)*18,z=s.z+Math.cos(i*23)*17,y=17-((i*1.72+t*15)%17);
        rain.set([x,y,z,x+.16,y-.84,z],i);
      }
      drops.geometry.attributes.position.needsUpdate=true;
    }
  };
}
