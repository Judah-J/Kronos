import {residentLine} from './legends.js?v=20261221-legend1';
import {testimony,rainAt} from './reign.js?v=20261221-legend1';
import * as T from './vendor/three.module.min.js';
import {courtyard} from './terrain.js?v=20261221-legend1';
import {memories} from './lamps.js?v=20261221-legend1';
import {height,places,walkable} from './island.js?v=20261221-legend1';

import {inFamine} from './hymn.js?v=20261221-legend1';
export function season(s){
  if(inFamine(s))return 'famine';
  if(s.deeds.fallen||s.chapter===5)return 'dawn';
  if(s.chapter===4)return 'war';
  if(s.chapter===2||s.chapter===1&&s.beat>=3)return 'fear';
  if(s.chapter===0&&s.beat<4)return 'earth';
  return 'gold';
}
export const homeSites=[['refuge',-6,1],['refuge',9,5],['lampKiln',-2,6],['beacon',-13,7]].map(([id,dx,dz])=>({
  x:places[id].x+dx,z:places[id].z+dz,r:1.97
}));
export const households=[
  ['field','reaper','Doros','Kleon','Our children take turns scaring the birds. Look at that one. He’s feeding them.','My grandfather cut the first sheaf for Rhea. I keep the straw over my door.'],
  ['field','baker','Myrine','Melitta','I brought a bowl that holds just enough for one child. The king noticed.','I still serve broth from the feast bowl. My son will have it one day.'],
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
function protectedHome(d,i){
 const r=d.reign,help=id=>r.resolved[id]==='help';
 return [d.rooms.cliff||help('herd')||r.parcel==='farm',d.vault||d.answers.guard==='shrine'||help('camp'),
   d.rooms.tide||help('sail'),d.rooms.shade||d.open.brittle||help('blaze'),d.lamps===3][i];
}
export function inhabitants(s,t){
  const age=season(s);
  if(age==='earth'||s.aboard||s.z<-140)return [];
  const people=households.map(([home,sprite,first,heir,past,present],i)=>{
    const older=s.chapter>=3;
    const displaced=age==='war'&&i%2===0&&!protectedHome(s.deeds,[0,1,3,1,2,0][i]);
    const village=places[displaced?'grove':home];
    const phase=t*.23+i*2.12;
    const origin={x:village.x+(i===1?-9:i%2?4:-4),z:village.z+(displaced?5:i===1?-.3:2)};
    const hour=t%32, duet=(i===0||i===5)&&age!=='war';
    const visitTime=duet?Math.min(1,Math.max(0,(hour-4)/5),Math.max(0,(21-hour)/5)):0;
    const x=origin.x+Math.sin(phase)*1.8*(1-visitTime)+(i===5?-2.4:2.4)*visitTime;
    const z=origin.z+Math.cos(phase)*1.7*(1-visitTime)+visitTime*2;
    const remark=visitTime===1&&(i===5?hour>12.5:hour<12.3)?exchanges[age]?.[i===5?1:0]:null;
    const pos=walkable(x,z)?{x,z}:origin;
    const relief=[s.deeds.rooms.cliff&&'We saw the flash and cut the firebreak in time. My children slept under our own roof.',s.deeds.vault&&'From one jar, bread for every family. We kept a little back for sowing.',s.deeds.rooms.shade&&'We crossed in the dark. My youngest held on to the fringe of my dress.',s.deeds.open.brittle&&'The stair is open! I went down for my neighbours. They were already halfway up.',s.deeds.rooms.tide&&'We passed buckets along this very path. We saved the house, even the old sail.',s.deeds.hunt&&'I can hear bells on the hillside again. It means the flock is safe.'][i];
    const event=['herd','camp','blaze','landslip','sail','caravan'][i];
    const deed=s.deeds.reign.resolved[event];
    const visit=older&&deed?testimony[event][deed==='help'?0:1]:relief||(displaced?'We could see the roof burning from the road. My little boy thought it was sunrise.':
      age==='fear'?'Speak softly. The watch asks who comes to the door after dark.':
      i===1&&s.edict==='keep'?'The granary stayed locked. I had to tell my son there would be bread tomorrow.':
      age==='famine'?'The birds have gone. Even the spilled grain is gone.':older?present:past);
    return {...pos,id:'house'+i,sprite,name:older?heir:first,personal:residentLine(s,i),visit,phase,remark};
  });
  if(s.deeds.legends?.rescues.wolf&&s.chapter>=3){
    const a=.31*t,x=23+2.7*Math.cos(a),z=33+Math.sin(a);
    people.push({x:walkable(x,z)?x:23,z:walkable(x,z)?z:32,phase:a,sprite:'watchman',id:'house6',name:'Kora of the fold',
      visit:'I used to sleep with my ear against the door. Every branch on the roof was a wolf.',
      personal:'You stood between me and the pack. I stand the night watch now. If you ever need a captain, ask for Kora.'});
  }
  return people;
}

export function createSeasons(scene,canvas,person,clickables,trees){
  const villagers=households.concat([['field','watchman']]).map(([,id],i)=>{
    const o=person(0,0,id,2.62);
    o.userData.target={kind:'villager',id:'house'+i};clickables.push(o);return o;
  });
  function shape(parent,geo,color,x,y,z){
    const m=new T.Mesh(geo,new T.MeshBasicMaterial({color}));
    m.position.set(x,y,z);parent.add(m);return m;
  }
  const homes=homeSites.map(({x,z},i)=>{
    const root=new T.Group();root.position.set(x,height(x,z),z);scene.add(root);
    const {walls,roof}=courtyard(i);root.add(walls,roof);
    const lamp=shape(root,new T.OctahedronGeometry(.21),0xffbf4e,.72,1.56,-.03);
    const shutter=shape(root,new T.BoxGeometry(.85,1.51,.12),0x74432a,.17,1.02,-.10);
    const smoke=Array.from({length:5},()=>shape(root,new T.DodecahedronGeometry(.34),0x62534b,.61,3,0));
    return {root,walls,roof,lamp,shutter,smoke};
  });
  // An answering light, a fired clay jar and the three households' signal lamps.
  const light=new T.Group(),bp=places.beacon;
  light.position.set(bp.x,height(bp.x,bp.z),bp.z);scene.add(light);
  for(let j=0;j<9;j++){
    const o=shape(light,new T.CylinderGeometry(1.25-j*.065,1.31-j*.065,.41,10),[0xe1c591,0xbe9d75,0xa46c43][j%3],0,.19+j*.4,0);
    o.rotation.y=j%2*.31;o.userData.target={kind:'place',id:'beacon'};clickables.push(o);
  }
  shape(light,new T.CylinderGeometry(1.2,.63,.68,12),0x513224,0,3.91,0);
  const fires=Array.from({length:5},(_,j)=>shape(light,new T.OctahedronGeometry(.51),j%2?0xf99029:0xffdc78,Math.cos(j*1.26)*.4,4.7,Math.sin(j*1.26)*.4));
  const lamps=['firstStone','secondStone','thirdStone','vault','brittle','tide','shade','cliff','gates'].map(id=>{
    const p=places[id];return shape(scene,new T.OctahedronGeometry(.21),0xffbb52,p.x+.93,height(p.x,p.z)+1.9,p.z+.65);
  });
  const jar=new T.Group();scene.add(jar);jar.position.set(-2.6,height(-2.6,112),112);
  const canvasBand=document.createElement('canvas');canvasBand.width=768;canvasBand.height=112;
  const band=new T.CanvasTexture(canvasBand);band.colorSpace=T.SRGBColorSpace;
  const belly=shape(jar,new T.CylinderGeometry(.97,.9,.85,32),0xffffff,0,1.56,0);
  belly.material.map=band;
  for(const [top,foot,h,y,color] of [[.28,.61,.38,.19,0x251d17],[.9,.28,.8,.76,0xb6592b],[.54,.97,.53,2.24,0xb95928],[.56,.52,.39,2.7,0x251d17],[.7,.69,.1,2.94,0xc9854b]]){
    shape(jar,new T.CylinderGeometry(top,foot,h,28),color,0,y,0);
  }
  for(const side of [-1,1])shape(jar,new T.TorusGeometry(.33,.084,6,16),0x27170e,side*.75,2.45,0);
  let recorded=-1;
  function drawBand(n){
    if(n===recorded)return;recorded=n;
    const ctx=canvasBand.getContext('2d');
    ctx.fillStyle='#271813';ctx.fillRect(0,0,768,112);ctx.fillStyle='#f4b567';
    for(let j=0;j<3;j++)for(let x=0;x<768;x+=24){
      ctx.fillRect(x,2+j*4,22,2);ctx.fillRect(x,98+j*4,22,2);
    }
    for(let i=0;i<20;i++){
      const x=20+i*38;ctx.save();ctx.translate(x,55);ctx.fillStyle=i<n?'#ffbf68':'#6b3e25';
      ctx.beginPath();ctx.arc(0,-28,6,0,Math.PI*2);ctx.fill();
      ctx.beginPath();ctx.moveTo(-11,-17);ctx.lineTo(11,-17);ctx.lineTo(0,7);ctx.fill();
      ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=4;ctx.beginPath();
      ctx.moveTo(-16,-30);ctx.lineTo(-10,-15);ctx.lineTo(12,-14);ctx.lineTo(17,-28);
      ctx.moveTo(-10,34);ctx.lineTo(0,4);ctx.lineTo(10,34);ctx.stroke();ctx.restore();
    }
    band.needsUpdate=true;
  }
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
  // Taper the hull to a raised stem, then paint the gunwale and prow eyes.
  function hull(radius,depth,color,y){
    const geo=new T.SphereGeometry(1,24,10),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i);
      p.setXYZ(i,x*3.7,p.getY(i)*depth+.96*x**6,p.getZ(i)*radius);
    }
    shape(ship,geo,color,0,y,0);
  }
  hull(1,.68,0x4b2b22,.36);hull(1.05,.32,0xa7492c,.74);hull(1.06,.08,0xefba64,.9);
  shape(ship,new T.CylinderGeometry(.065,.11,5,8),0x453127,0,2.8,0);
  shape(ship,new T.CylinderGeometry(.05,.05,5.1,6),0x453127,0,4.85,0).rotation.z=Math.PI/2;
  const sail=new T.PlaneGeometry(4.7,3,12,8),cloth=sail.attributes.position;
  for(let i=0;i<cloth.count;i++){
    const x=cloth.getX(i),y=cloth.getY(i);
    cloth.setXYZ(i,x*(.89+y*.07),y+.25*(x/2.35)**2,.56*(1-(y/1.5)**2));
  }
  shape(ship,sail,0xf4dcb4,0,3.12,0).material.side=T.DoubleSide;
  for(const side of [-1,1]){
    shape(ship,new T.RingGeometry(.36,.51,24),0xac4223,0,3.12,side===1?.59:.46).material.side=T.DoubleSide;
    shape(ship,new T.SphereGeometry(.14,10,6),0xa14328,0,3.12,.54);
    shape(ship,new T.SphereGeometry(.18,10,6),0xffdf9a,2.96,1.03,.53*side);
    shape(ship,new T.SphereGeometry(.09,8,6),0x251c1a,3,1.03,.65*side);
    for(let i=-2;i<=2;i++)shape(ship,new T.CylinderGeometry(.04,.08,2.6,6),0xb68148,i*.8,.58,1.28*side).rotation.x=-side*1.17;
  }
  const rain=new Float32Array(180*6);
  const drops=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xb6dad8,opacity:.5,transparent:true}));
  drops.geometry.setAttribute('position',new T.BufferAttribute(rain,3));drops.frustumCulled=false;scene.add(drops);
  const flock=Array.from({length:3},()=>{const o=person(0,0,'animal-bird-0',.99);o.scale.x=1.46;return o;});
  const overlay=document.createElement('div');overlay.id='weather';canvas.after(overlay);
  const dusk=document.createElement('div');dusk.id='duel-light';canvas.after(dusk);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let tint='';
  return function environment(s,t,angle){
    const age=season(s),below=s.z<-140;
    const night=(1-Math.cos((s.deeds.legends.t-66)*Math.PI/90))/2;
    const shower=rainAt(s);
    const color={war:'sepia(.28) saturate(.86)',fear:'saturate(.65)',earth:'sepia(.28)',gold:'saturate(1.12)',dawn:'saturate(1.06)',famine:'grayscale(.82)'}[age];
    const boss=s.encounter;
    dusk.hidden=!boss;
    if(boss){
      const tone=boss.kind==='kronos'&&boss.phase===3?'eclipse':boss.kind;
      if(dusk.dataset.tone!==tone)dusk.dataset.tone=tone;
      dusk.style.opacity=boss.mode==='warning'?'.91':boss.mode==='exposed'?'.54':'.75';
    }
    const filter=boss?(boss.kind==='ouranos'?'saturate(.8) hue-rotate(12deg)':boss.kind==='boar'?'sepia(.24)':'saturate(1.19)')+
      ' brightness('+(boss.mode==='warning'?.86:boss.pulse&&!reduced.matches?1.13:1)+')':below?'none':color+' brightness('+(1-.29*night-(s.encounter?.kind==='ouranos'&&s.encounter.mode==='warning'?.27:0)-(age==='fear'||shower?.12:0)).toFixed(2)+')';
    if(filter!==tint){canvas.style.filter=filter;tint=filter;}
    overlay.hidden=below;
    overlay.style.opacity=(s.z>79?.10+night*.14:night*.36+(age==='war'?.38:.1)).toFixed(2);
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
      const dx=h.root.position.x-s.x,dz=h.root.position.z-s.z;
      const front=dx*Math.sin(angle)+dz*Math.cos(angle);
      const veil=front>-2.85&&front<5.8&&Math.abs(dx*Math.cos(angle)-dz*Math.sin(angle))<3.1;
      if(h.veil!==veil){
        h.veil=veil;
        for(const o of [h.walls,h.roof,h.shutter]){
          o.material.transparent=veil;o.material.depthWrite=!veil;
          o.material.opacity=veil?.21:1;o.material.needsUpdate=true;
        }
      }
      const safe=protectedHome(s.deeds,i);
      const burning=age==='war'&&i<4&&!safe;
      h.roof.rotation.z=burning?.37:0;
      h.roof.material.color.set(burning?0x654645:age==='dawn'&&!safe?0xdab29b:0xffffff);
      h.walls.material.color.set(burning?0x886952:age==='fear'?0xc1ab8c:0xffffff);
      h.shutter.visible=!safe&&(age==='fear'||age==='famine'||age==='war');
      h.lamp.visible=!!safe||night>.38||burning||age==='fear'||age==='dawn';
      h.lamp.scale.set(1,(burning?8:1.6)+.35*Math.sin(11*t+i),1);
      h.smoke.forEach((o,j)=>{
        const f=(j*.2+t*.33)%1;
        o.visible=burning||age==='gold'&&i===1;
        o.position.set(.6+f*f*2,3+f*4,.12*Math.sin(j+t));
        o.scale.setScalar((burning?2.5:1)*(1-f));
      });
    }
    const d=s.deeds,lit=d.lamps===3;
    const nearLamp=!below&&Math.abs(s.z-120)<48&&Math.abs(s.x)<50;
    light.visible=jar.visible=nearLamp;
    if(nearLamp){
      drawBand(memories(d).length+1);jar.rotation.y=t*.24;
      fires.forEach((o,j)=>{o.visible=lit;o.scale.y=1.9+.63*Math.sin(j+t*8);});
    }
    const active=[...d.signed,d.vault,d.open.brittle,d.rooms.tide,d.rooms.shade,d.rooms.cliff,lit];
    lamps.forEach((o,j)=>{o.visible=!below&&!!active[j];o.scale.y=1.45+.3*Math.sin(t*7+j);});
    ship.visible=!below&&age!=='earth'&&s.chapter!==6;ship.position.set(lit?16+Math.sin(t*.085)*7:Math.sin(t*.045)*55,.1+Math.sin(t*2)*.12,lit?88:85);
    for(const [i,o] of flock.entries()){
      const a=t*.11+i*.65;
      o.visible=!below&&!s.encounter&&age!=='famine';o.position.set(places.field.x+Math.cos(a)*10,1.81+i*.16,places.field.z+14+Math.sin(a)*3);
      o.material.rotation=.13*Math.sin(t*6+i);
    }
    if(reduced.matches)return;
    for(const o of trees)if(!o.userData.station&&!o.userData.olive)o.material.rotation=.024*Math.sin(t*1.8+o.position.x)*(shower?3:1);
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
