// A route belongs to the current journey. Positions are island coordinates, also used by the renderer.
import {walkable,height,distance,nodes,exploration,glyphs,vaultPattern} from './island.js?v=20261221-world1';

// Scraps of the same account are hidden on ordinary resources, away from quest pins.
export const tracesOfHome={
 wood7:['The red cord','I tied my sash here the day the quarry fell. We called till dark. From below the rock, three knocks.'],
 flint2:['The answer','Three blows on a wedge, three answers through my feet. Everyone went quiet. Even the goats.'],
 flint5:['The tally','Eleven went down. Twelve came up. We counted twice before we heard the crying inside the mason’s coat.'],
 wood10:['The cradle','I slept through my rescue. Father says the whole island knew my voice before I knew his. This was the tree he cut my cradle from.']
};
export const kiln=[
 ['The two thumbprints',-32,17,'Look for a cracked jar just east of Gaia. Two thumbprints sit side by side in its clay.',
  'Someone pressed a child’s hand into the clay beside her own. Underneath, in a much smaller hand, “I can carry water too.” The same prints run east to the dry cistern.'],
 ['A thirsty wheel',-11,12,'East of the grove, follow the painted drops. The cistern has run dry.',
  'Water turns the wheel. Under the silt, two rows of strokes count the boats that came home. The last boat has no stroke. Its sail is marked with a flame.'],
 ['One last crossing',2,46,'South by the boatyard a lamp faces the sea. Its keeper never marked the final crossing.',
  '“Mother kept a lamp for me. I came home in fog, by the smell of her kiln.” The potter sets a second cup on the sill. “Tonight someone else will see us.”']
];
const water='Fill the jar at the blue spring';
const tile=(kind,x,z)=>({kind,x,z});
const layouts={
 r0:[['shard',3,2],['shard',2,6],['print',-3,4]],
 r1:[['plug',-2,-4],['spring',-2,-4],['bowl',4,3],['bowl',-4,2]],
 r2:[['fire',-4,-3],['lamp',3,-2],['lamp',-2,4],['lamp',5,3]],
 e0:[['spring',-4,2],['fire',-3,-3],['fire',3,3],['fire',4,-2]],
 e1:[['plank',-4,-3],['timber',-3,3],['boat',4,0]],
 e2:[['child',0,0],['wolf',-5,-3],['wolf',4,4],['wolf',5,-3]],
 e3:[['shard',-5,2],['shard',4,3],['shard',-2,-4]],
 e4:[['stone',-3,-3],['plug',3,1],['chest',-3,2]],
 e5:[['forge',0,0],['soldier',4,-3],['soldier',-4,3],['soldier',3,4],['timber',-2,-4]]
};
// Keep props clear of architecture, paths cut by water and standing resources.
function site(kind,x,z,placed,center){
 for(let radius=0;radius<=6;radius+=.5)for(let j=0;j<16;j++){
   const u=x+radius*Math.cos(j*Math.PI/8),v=z+radius*Math.sin(j*Math.PI/8);
   if(!walkable(u,v)||Math.abs(height(u,v)-height(center.x,center.z))>1.9)continue;
   if(placed.some(p=>Math.hypot(p.x-u,p.z-v)<2.3)||nodes.some(p=>Math.hypot(p.x-u,p.z-v)<1.1))continue;
   return tile(kind,u,v);
 }
 return tile(kind,center.x,center.z);
}
export function beginTrail(s,p){
 const d=s.deeds.legends,id=p.id;
 if(!Object.hasOwn(layouts,id)||d.outing?.id===id)return false;
 const objects=[];
 for(const [kind,u,v] of layouts[id]){
   const o=kind==='spring'&&id==='r1'?{...objects[0],kind}:u||v?site(kind,p.x+u,p.z+v,objects,p):tile(kind,p.x,p.z);
   if(kind==='wolf'||kind==='soldier')Object.assign(o,{hp:kind==='wolf'?1:2,homeX:o.x,homeZ:o.z,wait:.6+objects.length*.9});
   objects.push(o);
 }
 d.outing={x:p.x,z:p.z,name:p.name,id,objects,n:0,carry:'',t:0,health:4,chapter:s.chapter};
 return true;
}
const riddles=[
 'A red cord on each little neck. Find the herder’s sign.',
 'A sliver of night cut into every step. Find the mason’s sign.',
 'A mast with space for one more. Find the boatman’s sign.'
];
export function beginMarks(s,id){
 const center=exploration[id],vault=id==='vault',objects=[];
 const symbols=vault?['Ship','Goat','Crescent']:glyphs;
 const positions=[[-4,-2],[4,-2],[-3,4],[3,4]];
 for(let i=0;i<symbols.length;i++){
   const [x,z]=positions[(i+1+(center.index||0))%4];
   objects.push(site(symbols[i],center.x+x,center.z+z,[...objects,center],center));
 }
 s.deeds.legends.outing={id,x:center.x,z:center.z,name:center.name,marks:true,vault,objects,n:0,carry:'',t:0,chapter:s.chapter};
}
function fitMarks(s,a,hit,fx){
 const tile=a.objects.find(o=>!o.done&&distance(s,o)<1.28);
 if(a.vault&&a.n<3){
   if(!tile){a.on='';return false;}
   if(a.on===tile.kind)return false;
   a.on=tile.kind;
   if(tile.kind!==vaultPattern[a.n]){
     a.n=0;for(const b of a.objects)b.done=false;
     fx.note('The seals go dark. Start with the shepherd.');fx.sound('flint');
   }else{a.n++;tile.done=true;fx.sound('relic');}
 }else if(!a.vault&&!a.carry){
   if(tile){a.carry=tile.kind;a.n++;fx.sound('wood');}
   return false;
 }
 if(distance(s,a)>2.78||!hit)return false;
 s.deeds.legends.outing=null;
 fx.marks(a);
 return a;
}
export function trailStep(a){
 const {id,n,carry,objects:o}=a;
 if(a.marks){
   if(a.vault)return [a,n===3?'Strike the vault door':'Step on the signs · Shepherd, mason, boatman'];
   return [a,carry?'Carry the '+carry+' back and strike the carving':riddles[exploration[id].index]];
 }
 switch(id){
 case 'r0':return n<2?[o[n],'Follow the small footprints · Find the painted shard']:[o[2],'Jump on the clay print to lift the buried tile'];
 case 'r1':return !n?[o[0],'Strike the cracked stone to free the spring']:carry?[o[n+1],'Carry water to the glowing bowl']:[o[1],water];
 case 'r2':return carry?[o[n+1],'Run the flame to the next lamp · '+Math.ceil(a.heat)+'s']:[o[0],'Take a coal from the kiln'];
 case 'e0':return carry?[o[n+1],'Douse the marked fire']:[o[0],water];
 case 'e1':return !carry?[o[n],'Salvage a beam from the wreck']:[o[2],'Bring the beam to the purple sail'];
 case 'e3':return [o[n],a.surge?'High tide · Wait or jump to catch the shard':'Gather the shining fragment before the tide turns'];
 case 'e4':return [[o[0],'Pick up the flint wedge'],[o[1],'Hold Strike, then release to split the rock'],[o[2],'Fit the bronze key into the chest']][n];
 default:return n<3?[o.filter(b=>b.hp>0).sort((u,v)=>distance(u,a)-distance(v,a))[0],'Strike to drive them back · Guard '+a.health+'/4']:carry?[o[0],'Take the timber to the forge']:[o[4],'Find a beam to rebuild the hearth'];
 }
}
export function trailTotal(id){return ({firstStone:2,secondStone:2,thirdStone:2,vault:4,r0:3,r1:3,r2:3,e0:3,e1:2,e2:3,e3:3,e4:3,e5:4})[id];}
export function trailVisible(a,p){
 if(p.done)return false;
 if(a.id==='r1'&&p.kind==='spring')return a.n>0;
 if(a.id==='r0'||a.id==='e3')return p===a.objects[a.n];
 return true;
}
export function advanceTrail(s,dt,lift,hit,fx){
 const d=s.deeds.legends,a=d.outing;
 if(!a)return false;
 const {id,objects:o}=a;
 if(s.chapter!==a.chapter||s.aboard||distance(s,a)>16||id[0]==='e'&&!d.events.some(e=>e.i===+id[1])){
   d.outing=null;fx.note('Trail left · Open Legends to find your way back');return false;
 }
 if(a.marks)return fitMarks(s,a,hit,fx);
 const [target]=trailStep(a);
 const combat=(id==='e2'||id==='e5')&&a.n<3;
 a.t+=dt;
 if(a.heat>0&&(a.heat-=dt)<=0){a.carry='';fx.note('The wind took your flame. Relight it at the kiln.');}
 if(id==='e3')a.surge=a.t%5>3;
 let point=target;
 if(combat){
   const alive=o.filter(b=>b.hp>0);
   for(const b of alive){
     b.wait-=dt;
     if(b.wait>0)continue;
     const gap=distance(b,a),speed=id==='e5'?.84:1.08;
     if(gap<1){
       Object.assign(b,{x:b.homeX,z:b.homeZ,wait:1.6});a.health--;fx.sound('duel-wound');
       if(!a.health){d.outing=null;fx.note('The line broke. Return to try again.');return false;}
     }else{
       const x=b.x+(a.x-b.x)*dt*speed/gap,z=b.z+(a.z-b.z)*dt*speed/gap;
       if(walkable(x,z)){b.x=x;b.z=z;}
       else if(walkable(b.x,z))b.z=z;
       else if(walkable(x,b.z))b.x=x;
     }
   }
   if(!hit)return false;
   point=alive.sort((u,v)=>distance(u,s)-distance(v,s))[0];
   if(distance(point,s)>(hit.heavy?4.6:3.5))return false;
   point.hp-=hit.heavy||lift>.35?2:1;
   Object.assign(point,{x:point.homeX,z:point.homeZ,wait:1.8});
   fx.sound('duel-hit');
   if(point.hp>0)return point;
 }else{
   const strike=point.kind==='plug';
   if(strike!==!!hit||distance(s,point)>(strike?3.6:1.36))return false;
   if(strike&&id==='e4'&&!hit.heavy){fx.note('Hold Strike until the ring fills');return false;}
   if(point.kind==='print'&&lift!==-1||a.surge&&lift<.4)return false;
   if(['spring','plank','timber'].includes(point.kind)||id==='r2'&&point.kind==='fire'){
     a.carry=point.kind==='spring'?'water':point.kind==='fire'?'coal':'plank';
     if(a.carry==='coal')a.heat=6;
     else if(a.carry==='plank')point.done=true;
     fx.sound('wood');return false;
   }
   a.carry=id==='e4'?(a.n===0?'stone':'key'):'';a.heat=0;
   fx.sound(strike?'hammer':'relic');
 }
 point.done=point.kind!=='boat';a.n++;
 if(a.n===trailTotal(id)){d.outing=null;fx.finish(a);}
 return hit?point:false;
}
