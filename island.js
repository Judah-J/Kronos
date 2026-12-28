import {sites as thresholds} from './sites.js?v=20261228-guardian1';
import {grove,atGrove} from './judah.js?v=20261228-guardian1';
import {ventures,availableVenture} from './reign.js?v=20261228-guardian1';
import {plots,indoors,palace,floorOpen,gallery,roadGap,reserved,outdoorOpen} from './districts.js?v=20261228-guardian1';
import {relief,ridges,deck,surface,channel,widthAt,smooth} from './ridges.js?v=20261228-guardian1';
import {underground,onFloor} from './vaults.js?v=20261228-guardian1';
import './story.js?v=20261228-guardian1';
// Shared island geometry, gathering sites and story destinations.
import {shoreSites,coastHeight,coastRoads,rescue} from './coasts.js?v=20261228-guardian1';
const basePlaces = {
  grove:  {name:"Gaia’s Grove", x:-16, z:6, npc:"Gaia", sprite:"gaia", visit:"The branches of the oldest olive tree bend toward Gaia."},
  forge:  {name:"Flint Quarry", x:-24, z:-6, npc:"The Stonecutter", sprite:"stonecutter", visit:"“Take loose flint from the pale seams. Leave the hillside standing.”"},
  altar:  {name:"Sky Altar", x:-5, z:-19, npc:"The Oracle", sprite:"oracle", visit:"The oracle watches the clouds gather above the offering bowl."},
  field:  {name:"Barley Fields", x:7, z:9, npc:"The Reaper", sprite:"reaper", visit:"“The golden heads are ripe. Gather a sheaf while the light holds.”"},
  court:  {name:"Titan Court", x:14, z:-9, npc:"The Herald", sprite:"herald", visit:"The herald keeps the painted genealogy of the Titan house."},
  metis:   {name:"Metis’s Spring", x:23, z:3, npc:"Metis", sprite:"metis", visit:"“Listen for what is missing before you speak.”"},
  harbor: {name:"Trident Cove", x:3, z:22, npc:"The Ferryman", sprite:"ferryman", visit:"“Flax grows along this shore. Twist the stems and the fibers hold fast.”"},
  gates:  {name:"Bronze Gates", x:-18, z:-17, npc:"The Gatekeeper", sprite:"keeper", visit:"Something stirs beyond the bronze. You hear more hands than footsteps."}
};
basePlaces.cleft={name:"Earth Cleft",x:-19,z:3.6,npc:"Gaia",sprite:"gaia",visit:"Gaia rests one broad hand against the wall of the cleft."};
basePlaces.threshold={name:"Cinder Path",x:-23,z:-11.8,npc:"Briareos",sprite:"giant",visit:"Countless fingers trace the seams of the bronze."};
basePlaces.thorn={name:'Thorn seal',x:-5,z:-15.5,npc:'Thorn seal',sprite:'gaia',visit:'Gaia’s sickle can cut these roots.'};
export const mainScale=2.6;
export const lands=[{id:'main',x:0,z:0,rx:36*mainScale,rz:28*mainScale},{id:'east',x:112,z:108,rx:32,rz:25},{id:'west',x:-116,z:105,rx:41,rz:34},{id:'lamps',x:0,z:120,rx:36,rz:24}];
export function coast(a){return 1+.09*Math.sin(a*3+.3)+.05*Math.cos(a*5-.6)+.037*Math.sin(a*8+.9);}
export const coastX=x=>x*(x>0?1.28:1.17),coastZ=z=>z*(z<0?1.2:1);
let live={chapter:0,beat:0,deeds:{answers:{},open:{},reign:{resolved:{}}}};
export function setTerrainState(s){live=s;}
export const terrainOpen=(x,z)=>indoors(z)?floorOpen(x,z,live):outdoorOpen(x,z,live);
function edge(l,x,z){if(l.id==='main'){x/=x>0?1.28:1.17;z/=z<0?1.2:1;}const dx=(x-l.x)/l.rx,dz=(z-l.z)/l.rz;return coast(Math.atan2(dz,dx))-Math.hypot(dx,dz);}
export function shore(x,z){if(indoors(z))return floorOpen(x,z,live)?1:-1;if(underground(z))return onFloor(x,z)?1:-1;return Math.max(...lands.map(l=>edge(l,x,z)));}
export function landAt(x,z){if(indoors(z))return palace(x,z)?'palace':'home';if(onFloor(x,z))return 'below';return lands.find(l=>edge(l,x,z)>0)?.id;}
function dock(l,angle){const point=k=>({x:l.x+l.rx*Math.cos(angle)*coast(angle)*k*(l.id==='main'?1.28:1),z:l.z+l.rz*Math.sin(angle)*coast(angle)*k});return {land:point(.92),water:point(1.07)};}
export const docks={main:dock(lands[0],1.52),east:dock(lands[1],-2.55),west:dock(lands[2],-.55),lamps:dock(lands[3],-Math.PI/2)};
docks.cove=dock(lands[0],.87);
export const portOpen=(id,s)=>id!=='cove'||!!s.deeds.reign.chambers.tide;
for(const [id,x,z] of [['forge',-77,-2],['altar',-8,-68],['thorn',-8,-59],['gates',-52,-58],['threshold',-56,-69],['court',45,-42],['field',5,15],['metis',65,-18]])Object.assign(basePlaces[id],{x:x/mainScale,z:z/mainScale});
basePlaces.harbor.x=docks.main.land.x/mainScale;basePlaces.harbor.z=docks.main.land.z/mainScale;
export const places=Object.fromEntries(Object.entries(basePlaces).map(([id,p])=>[id,{...p,x:p.x*mainScale,z:p.z*mainScale,land:'main'}]));
places.boatyard={name:'Reed boatyard',x:5,z:40,land:'main',npc:'Boatbuilder',sprite:'baker',visit:'Bundles of flax dry beside the timbers.'};
places.cave={name:'Dictaean Cave',x:114,z:108,land:'east',npc:'Ida & Adrasteia',sprite:'ida',visit:'“See how his little hand closes around my finger?” Ida smiles. Adrasteia keeps watch at the mouth of the cave.'};
places.smithy={name:'Cyclopes’ Forge',x:-119,z:105,land:'west',npc:'Brontes',sprite:'cyclops',visit:'The Cyclops holds a palm over the coals. “Hear that? Bronze sings before it bends.”'};
export const goods={wood:{name:'Olive wood',icon:'wood'},flax:{name:'Flax',icon:'flax'},flint:{name:'Loose flint',icon:'flint'},grain:{name:'Barley',icon:'grain'},line:{name:'Handline',icon:'haft'},repair:{name:'Lashed timbers',icon:'wood'},bundle:{name:'Swaddled stone',icon:'bundle'},torch:{name:'Pitch torch',icon:'torch'}};
export const recipes={line:{activity:true,cost:{wood:1,flax:1},note:'Lower it into Gaia’s cleft to reach her sickle.'},repair:{activity:true,cost:{wood:2,flax:2},note:'Fit the timbers at the mainland landing to repair the skiff.'},bundle:{activity:true,cost:{flint:1,flax:2},note:'Take the wrapped stone to Cronus at court.'},torch:{activity:true,cost:{wood:1,flax:1,flint:1},note:'Light the cinder path for the Hundred-Handed Ones.'}};
const deposits = {
  clay:[[20,6],[22,5],[22,1]],
  wood:[[-12,9],[-18,10],[-14,2],[-22,4],[-22,-8],[-7,-14],[8,5],[19,5],[0,17],[-15,-13],[11,-8]],
  flint:[[-12,3],[-23,-4],[-20,-8],[-25,1],[-9,-16],[15,-6],[20,6],[-14,-18],[4,18]],
  flax:[[-13,7],[-10,10],[-17,12],[-6,13],[3,18],[8,20],[16,9],[4,5],[20,-3],[-13,-11]],
  grain:[[3,10],[7,13],[10,8],[6,6],[10,14],[-7,7],[-4,-13],[15,-3]]
};
const baseNodes = Object.entries(deposits).flatMap(([item,coords])=>coords.map(([x,z],i)=>({id:item+i,item,x,z})));

export const nodes=baseNodes.map(n=>({...n,x:n.x*mainScale,z:n.z*mainScale}));
for(const [id,item,x,z] of [['east-stone','flint',110,106],['east-rock','flint',116,111],['east-wood','wood',110,110],['west-ridge','flint',-140,86],['west-vein','flint',-144,90],['west-grove','wood',-115,129],['west-trees','wood',-108,127],['west-fibre','flax',-112,130],['west-stone','flint',-112,105],['west-wood','wood',-115,109],['west-flax','flax',-117,109],['east-flax','flax',112,104],['east-flax2','flax',115,104],['pier-wood','wood',1,39],['pier-flax','flax',4,43],['pier-wood2','wood',15,42]])nodes.push({id,item,x,z});
for(const [i,[item,x,z]] of [['clay',4,111],['clay',6,110],['flax',-5,115],['flax',11,120],['wood',-8,122],['wood',7,126],['flint',-4,125],['flint',13,115]].entries())
 nodes.push({id:'lamp'+i,item,x,z});
for(const [id,name,x,z] of [['refuge','Lamp Landing',0,112],['lampKiln','Lamp Kiln',-13,119],['beacon','The Eastern Beacon',17,123]])
 places[id]={name,x,z,land:'lamps',npc:'Doro',sprite:'potter',lamp:true,site:id!=='refuge',visit:'The potter holds a lamp up to the sea.'};
for(const [id,[name,land,x,z,visit]] of Object.entries(shoreSites))
 places[id]={name,x,z,land,visit,npc:name,sprite:'potter',shoreSite:true,site:true};
export const paths=coastRoads(places,docks);
export const spawn={x:-35,z:16};
const hill=(x,z,cx,cz,width,high)=>high*Math.exp(-((x-cx)**2+(z-cz)**2)/(width*width));
export function height(x,z){if(indoors(z))return 1+(palace(x,z)?gallery(x,z):0);if(deck(x,z)&&live.deeds.reign.bridge)return 2.19;return terrainHeight(x,z);}
export function terrainHeight(x,z){if(underground(z))return 1;const e=shore(x,z);if(e<0)return 0;
 const lx=x/mainScale,lz=z/mainScale;
 const h=landAt(x,z)==='main'?1.05+hill(lx,lz,16,-17,10,4)+hill(lx,lz,-6,-18,8,4.4)+hill(lx,lz,21,-11,8,2.7)+hill(lx,lz,-21,-14,7,2)+.28*Math.sin(lx*.19)*Math.cos(lz*.23):coastHeight(landAt(x,z),x,z);
 const y=.16+Math.min(1,e/.13)*(landAt(x,z)==='main'?relief(x,z,h):h);
 // A beach taper must never refill the channel. The bed continues beneath the sea.
 if(x>25&&z>42&&z<74){
   const cut=smooth((widthAt(z)+.24-Math.abs(x-channel(z)))/1.7)*smooth((z-42)/6);
   return y+(Math.min(y,surface(z)-.69)-y)*cut;
 }
 return y;}
export const solids=[];
export const skyRing=Array.from({length:28},(_,i)=>{
  const angle=i*Math.PI/14;
  return {x:places.altar.x+8*Math.sin(angle),z:places.altar.z+8*Math.cos(angle),r:.84,thorn:i<=1||i===27};
});
export const playerRadius=.34;
export function walkable(x,z){return terrainOpen(x,z)&&shore(x,z)>.036 && !solids.some(o=>(o.x-x)**2+(o.z-z)**2<(o.r+playerRadius)**2);}
export function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
export function nearestPlace(x,z){return Object.keys(places).sort((a,b)=>distance({x,z},places[a])-distance({x,z},places[b]))[0];}
export function distance(a,b){return Math.hypot(a.x-b.x,a.z-b.z);}
export function activeResident(id,s){
 const p=places[id];let name=p.npc,sprite=p.sprite,visit=p.visit;
 if(id==='court'&&[2,3].includes(s.chapter)){name='Cronus';sprite='king';visit='Cronus grips the throne. “This house is mine to keep.”';}
 if(id==='court'&&s.chapter===1&&s.edict==='keep')visit='The herald bows beside the sealed storehouse. Beyond the gate, the square has gone quiet.';
 if(id==='court'&&s.edict==='share'&&s.chapter===1)visit='The herald calls the bakers into the square. “The king has opened the stores. Set a place for every traveler.”';
 if(id==='field'&&s.chapter!==2){name='Rhea';sprite='rhea';visit='Rhea sets a place for everyone who has come home.';}
 if(id==='altar'&&s.chapter===0){name='Ouranos';sprite='ouranos';visit='Above the waiting earth the sky folds his starry cloak.';}
 if(id==='grove'&&s.chapter===3){name='Hestia';sprite='hestia';visit='“I have kindled the hearth again. Come sit beside it.”';}
 if(s.chapter>=3&&(s.chapter>3||s.beat>=2)){
 const returned={forge:['Demeter','demeter','“The seed remembers the way out, even in the dark.”'],cleft:['Hera','hera','“I have had my fill of silence.”'],harbor:['Poseidon','poseidon','“Make room for the returning tide.”'],altar:['Hades','hades','“When a door opens, look for the one still waiting behind it.”'],grove:['Hestia','hestia','“Come warm yourself. I kept a place for you.”']}[id];
 if(returned&&returned[1]!==s.actor&&!(s.chapter<=4&&s.deeds.brothers?.[returned[1]]))[name,sprite,visit]=returned;}
 if(!s.deeds.thread){
   if(id==='altar'&&(s.chapter===6||s.deeds.harvest)){name='Gaia';sprite='gaia';visit='The wind still sounds like a voice from below.';}
   if(s.chapter===7){
     if(id==='field'){
       sprite=s.beat===3?'baker':s.beat===0||s.beat===7?'persephone':s.beat===1?'hekate':'demeter';
       if(s.deeds.harvest)sprite=s.actor==='demeter'?'persephone':'demeter';
       name=sprite==='baker'?'The baker':sprite[0].toUpperCase()+sprite.slice(1);
       visit=s.deeds.harvest?'Come see. The track the wheels left has filled with flowers.':'Here. The grass is pressed flat. Can you see where it ends?';
     }
     if(id==='altar'&&!s.deeds.harvest){
       sprite=s.beat===3?'zeus':'helios';name=s.beat===3?'Zeus':'Helios';visit='Nothing that walks the earth is hidden from the sun.';
     }
     if(id==='threshold'){sprite='hades';name='Hades';visit='Come down the last step. The light fades quickly here.';}
   }
 }
 return {name,sprite,visit};}

export const journey=window.CronusStory.chapters.map(c=>c.beats);

export function residentVisible(id,state){
  if(!state.deeds.thread&&state.chapter>=3&&state.chapter<=4&&
     (id==='harbor'&&state.deeds.brothers?.poseidon||id==='altar'&&state.deeds.brothers?.hades))return false;
  if(!state.deeds.thread&&state.chapter===7&&(
    id==='field'&&state.beat===1||id==='gates'&&state.beat===5
  ))return false;
  if(id==='court'||id==='threshold'&&!(state.chapter===4&&state.beat>=4||state.chapter===7&&state.beat===4))return false;
  if(id==='boatyard')return state.chapter===2&&state.beat===1;
  if(id==='altar'&&state.chapter===0&&state.beat>=4)return false;
  if(places[id]?.site||id==='thorn')return false;
  const target=window.CronusStory.chapters[state.chapter].beats[state.beat]?.place;
  const identity=p=>p.sprite==='king'?'kronos':p.sprite;
  const person=identity(activeResident(id,state));
  if(person===state.actor)return false;
  const occurrences=Object.keys(places).filter(key=>key!=='thorn'&&!places[key].site&&identity(activeResident(key,state))===person);
  return id===(occurrences.includes(target)?target:occurrences[0]);
}

Object.assign(goods,{
 hide:{name:'Hide',icon:'bundle'},wool:{name:'Wool',icon:'flax'},provisions:{name:'Provisions',icon:'grain'},
 boots:{name:'Leather sandals',icon:'haft'},cloak:{name:'Wool cloak',icon:'weave'},rations:{name:'Travel rations',icon:'grain'}
});
Object.assign(recipes,{
 boots:{cost:{hide:3,flax:2},note:'Wear them to sprint faster across the island.'},
 cloak:{cost:{wool:3,flax:2},note:'Wear it for two extra health points.'},
 rations:{cost:{provisions:2,grain:1},note:'Press R or Eat to restore your health.'}
});

// Stations are map destinations as well as clickable objects in the landscape.
export const shops={
  spindle:['Grove spindle',-39,21,['line']],
  kiln:['Pottery workshop',92,6,['vessel']],
  loom:['Weaver’s hut',15,6,['cloak','boots','bundle']],
  slip:['Skiff cradle',9,39,['repair']],
  anvil:['Blacksmith’s forge',-85,-4,['seal']],
  fire:['Campfire',-26,22,['torch','rations']]
};
for(const [id,[name,x,z,work]] of Object.entries(shops))places[id]={name,x,z,work,r:1.01,land:'main',site:true};
// The two night markers lead to the same passage, away from the quest entrances.
const shoreWell={x:places.harbor.x+2.25,z:places.harbor.z-9};
for(const [id,name,x,z,need] of [
 ['lookout',ridges[1].name,ridges[1].x,ridges[1].z],
 ['well','Harbour cistern',shoreWell.x,shoreWell.z],
 ['nightGate','Road to the grove',thresholds.nightGate.x,thresholds.nightGate.z,'shade'],
 ['nightGrove','Road to Watch Gate',thresholds.nightGrove.x,thresholds.nightGrove.z,'shade']
])places[id]={x,z,name,land:'main',site:true,landmark:true,need};
for(const [id,[name,x,z]] of Object.entries(ventures))places[id]={name,x,z,site:true,venture:true,land:'main'};
for(const [id,p] of Object.entries(grove))places[id]={...p,site:true,land:'main',reflection:true};
for(const p of plots)places[p.id]={name:p.name,x:p.x,z:p.z+2.36,land:'main',site:true,door:true};
export const glyphs=['Goat','Crescent','Ship','Sun'];
export const vaultPattern=['Goat','Crescent','Ship'];
export const exploration={
 amphora:{name:'The Painted Jar',x:31,z:-18,kind:'clue',chapter:1},
 firstStone:{name:'Shepherd’s Carving',x:-13,z:18,kind:'glyph',index:0,chapter:1},
 secondStone:{name:'Quarry Carving',x:thresholds.secondStone.x,z:thresholds.secondStone.z,kind:'glyph',index:1,chapter:1},
 thirdStone:{name:'Shore Carving',x:-12,z:55,kind:'glyph',index:2,chapter:1},
 vault:{name:'The Sealed Vault',x:thresholds.vault.x,z:thresholds.vault.z,kind:'vault',chapter:1},
 arena:{name:'Bronze Boar Ring',x:-83,z:30,kind:'hunt',chapter:1},
 cliff:{name:'Thunder Crag',x:ridges[0].x,z:ridges[0].z,kind:'gift',actor:'zeus',r:1.7,chapter:4},
 tide:{name:'Tide Cave',x:77,z:51,kind:'gift',actor:'poseidon',r:1.7,chapter:4},
 shade:{name:'Watch Gate',x:-72,z:-22,kind:'gift',actor:'hades',r:1.6,chapter:4},
 brittle:{name:'Crumbling Wall',x:thresholds.brittle.x,z:thresholds.brittle.z,kind:'charge',r:1.7,chapter:1}
};
for(const [id,site] of Object.entries(exploration))places[id]={...site,name:site.name,land:'main',site:true};
// Scatter only within the original grove or patch, keeping roads and doorways free.
const used=[];
for(const n of nodes){
 if(n.id.startsWith('east-')||n.id.startsWith('west-')||n.id.startsWith('lamp'))continue;
 if(n.item==='clay')n.x=n.z>10?72:74;
 const valid=(x,z)=>!Object.values(docks).some(d=>distance(d.land,{x,z})<2.7)&&shore(x,z)>.057&&terrainOpen(x,z)&&!reserved(x,z,n.item==='wood'?1.45:.62)
   &&!Object.values(places).some(p=>Math.hypot(x-p.x,z-p.z)<2.35)
   &&!used.some(p=>Math.hypot(x-p.x,z-p.z)<2);
 for(let i=0;i<500;i++){
   const x=n.x+Math.sqrt(i)*.7*Math.cos(i*2.4),z=n.z+Math.sqrt(i)*.7*Math.sin(i*2.4);
   if(valid(x,z)){Object.assign(n,{x,z});break;}
 }
 used.push(n);
}
export const passages=Object.entries(exploration).filter(([,site])=>site.r);
export function siteAvailable(id,state){
 if(id==='dragon')return state.chapter===4&&state.beat===0&&!state.deeds.thread&&!state.inventory.scale;
 if(id==='thorn')return state.chapter===0&&state.beat<3;
 if(places[id]?.shoreSite)return places[id].land==='sea'?rescue(state)&&!state.deeds.isles.saved.includes(id):state.chapter>=2;
 if(places[id]?.door)return true;
 if(places[id]?.reflection)return atGrove(id,state);
 if(places[id]?.venture)return availableVenture(id,state);
 if(places[id]?.need)return !!state.deeds.rooms[places[id].need];
 const site=exploration[id];
 return !site||site.kind==='gift'||state.chapter>=site.chapter;
}
export function siteOnMap(id,state){
 if(places[id]?.reflection&&!state.deeds.thought.met)return false;
  if(!siteAvailable(id,state))return false;
 if(places[id]?.lamp)return state.chapter>=2;
 if(id==='boatyard')return state.chapter===2&&state.beat===1;
 if(id==='thorn')return state.chapter===0&&state.beat<3;
 const site=exploration[id];
 return !site||siteAvailable(id,state)&&(!['glyph','vault'].includes(site.kind)||state.deeds.seen[id]);
}
goods.scale={name:'Dragon scale',icon:'bolt'};
goods.silver={name:'Stamped silver',icon:'lot'};
goods.crest={name:'Bronze crest',icon:'bident'};


Object.assign(goods,{
  mirror:{name:'Sun mirror',icon:'lot'},ore:{name:'Star bronze',icon:'flint'},
  heart:{name:'Earth heart',icon:'grain'},energy:{name:'Storm vessel',icon:'bolt'},
  seal:{name:'Seal of the Three',icon:'weave'}
});
recipes.seal={cost:{ore:1,flint:2},note:'Star bronze from the sun temple strengthens charged blows and lightning.'};

goods.clay={name:'River clay',icon:'clay'};
goods.vessel={name:'Storage amphora',icon:'clay'};
recipes.vessel={cost:{clay:2,wood:1},note:'Carry a second portion of provisions from hunts.'};
for(const [station,[,,,items]] of Object.entries(shops)){
 for(const id of items)recipes[id].station=station;
}
