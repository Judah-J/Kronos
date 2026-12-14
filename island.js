// Shared island geometry, gathering sites and story destinations.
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
export const lands=[{id:'main',x:0,z:0,rx:54,rz:42},{id:'east',x:82,z:80,rx:17,rz:13},{id:'west',x:-87,z:75,rx:18,rz:14}];
export function coast(a){return 1+.09*Math.sin(a*3+.3)+.05*Math.cos(a*5-.6)+.037*Math.sin(a*8+.9);}
function edge(l,x,z){const dx=(x-l.x)/l.rx,dz=(z-l.z)/l.rz;return coast(Math.atan2(dz,dx))-Math.hypot(dx,dz);}
export function shore(x,z){return Math.max(...lands.map(l=>edge(l,x,z)));}
export function landAt(x,z){return lands.find(l=>edge(l,x,z)>0)?.id;}
function dock(l,angle){const point=k=>({x:l.x+l.rx*Math.cos(angle)*coast(angle)*k,z:l.z+l.rz*Math.sin(angle)*coast(angle)*k});return {land:point(.92),water:point(1.07)};}
export const docks={main:dock(lands[0],1.52),east:dock(lands[1],-2.55),west:dock(lands[2],-.55)};
basePlaces.harbor.x=docks.main.land.x/1.5;basePlaces.harbor.z=docks.main.land.z/1.5;
export const places=Object.fromEntries(Object.entries(basePlaces).map(([id,p])=>[id,{...p,x:p.x*1.5,z:p.z*1.5,land:'main'}]));
places.cave={name:'Dictaean Cave',x:84,z:80,land:'east',npc:'Ida & Adrasteia',sprite:'ida',visit:'“See how his little hand closes around my finger?” Ida smiles. Adrasteia keeps watch at the mouth of the cave.'};
places.smithy={name:'Cyclopes’ Forge',x:-90,z:75,land:'west',npc:'Brontes',sprite:'cyclops',visit:'The Cyclops holds a palm over the coals. “Hear that? Bronze sings before it bends.”'};
export const goods={wood:{name:'Olive wood',icon:'wood'},flax:{name:'Flax',icon:'flax'},flint:{name:'Loose flint',icon:'flint'},grain:{name:'Barley',icon:'grain'},line:{name:'Handline',icon:'haft'},repair:{name:'Lashed timbers',icon:'wood'},bundle:{name:'Swaddled stone',icon:'bundle'},torch:{name:'Pitch torch',icon:'torch'}};
export const recipes={line:{cost:{wood:1,flax:1},note:'Lower it into Gaia’s cleft to reach her sickle.'},repair:{cost:{wood:2,flax:2},note:'Fit the timbers at the mainland landing to repair the skiff.'},bundle:{cost:{flint:1,flax:2},note:'Take the wrapped stone to Kronos at court.'},torch:{cost:{wood:1,flax:1,flint:1},note:'Light the cinder path for the Hundred-Handed Ones.'}};
const deposits = {
  wood:[[-12,9],[-18,10],[-14,2],[-22,4],[-22,-8],[-7,-14],[8,5],[19,5],[0,17],[-15,-13],[11,-8]],
  flint:[[-12,3],[-23,-4],[-20,-8],[-25,1],[-9,-16],[15,-6],[20,6],[-14,-18],[4,18]],
  flax:[[-10,10],[-17,12],[-6,13],[3,18],[8,20],[18,10],[4,5],[20,-3],[-13,-11]],
  grain:[[3,10],[7,13],[10,8],[6,6],[10,14],[-7,7],[-4,-13],[15,-3]]
};
const baseNodes = Object.entries(deposits).flatMap(([item,coords])=>coords.map(([x,z],i)=>({id:item+i,item,x,z})));

export const nodes=baseNodes.map(n=>({...n,x:n.x*1.5,z:n.z*1.5}));
for(const [id,item,x,z] of [['east-stone','flint',80,78],['east-flax','flax',82,76],['east-flax2','flax',85,76],['pier-wood','wood',5,30],['pier-flax','flax',3,33],['pier-wood2','wood',8,31]])nodes.push({id,item,x,z});
export const spawn={x:-20,z:10};
const hill=(x,z,cx,cz,width,high)=>high*Math.exp(-((x-cx)**2+(z-cz)**2)/(width*width));
export function height(x,z){const e=shore(x,z);if(e<0)return 0;
 const lx=x/1.5,lz=z/1.5;
 const h=landAt(x,z)==='main'?1.05+hill(lx,lz,-6,-18,8,4.4)+hill(lx,lz,21,-11,8,2.7)+hill(lx,lz,-21,-14,7,2)+.28*Math.sin(lx*.19)*Math.cos(lz*.23):1.45+.4*Math.sin(x*.3)*Math.cos(z*.1);
 return .16+Math.min(1,e/.13)*h;}
export const solids=[[-19.53,2.2,.46],[-16.07,2.2,.46],[-17.67,2.45,.6],[16.7,-12.5,2],[24.6,.1,1.8]].map(([x,z,r])=>({x:x*1.5,z:z*1.5,r:r*1.5}));
export const barrier={x:-7.8,z:11.25,r:1.8};
export function walkable(x,z){return shore(x,z)>.036 && !solids.some(o=>(o.x-x)**2+(o.z-z)**2<o.r*o.r);}
export function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
export const trails=[['grove','forge'],['forge','gates'],['gates','altar'],['altar','court'],['court','metis'],['metis','field'],['field','harbor'],['field','grove'],['grove','altar'],['field','court'],['grove','cleft'],['gates','threshold']];
export const mainlandArt={places:basePlaces,nodes:baseNodes,spawn:{x:spawn.x/1.5,z:spawn.z/1.5},height:(x,z)=>height(x*1.5,z*1.5),shore:(x,z)=>edge(lands[0],x*1.5,z*1.5)};
export function nearestPlace(x,z){return Object.keys(places).sort((a,b)=>distance({x,z},places[a])-distance({x,z},places[b]))[0];}
export function distance(a,b){return Math.hypot(a.x-b.x,a.z-b.z);}
export function activeResident(id,s){
 const p=places[id];let name=p.npc,sprite=p.sprite,visit=p.visit;
 if(id==='court'&&[2,3].includes(s.chapter)){name='Kronos';sprite='king';visit='Kronos grips the throne. “This house is mine to keep.”';}
 if(id==='field'&&s.chapter!==2){name='Rhea';sprite='rhea';visit='Rhea sets a place for everyone who has come home.';}
 if(id==='altar'&&s.chapter===0){name='Ouranos';sprite='ouranos';visit='Above the waiting earth the sky folds his starry cloak.';}
 if(id==='grove'&&s.chapter===3){name='Hestia';sprite='hestia';visit='“I have kindled the hearth again. Come sit beside it.”';}
 if(s.chapter>=3&&(s.chapter>3||s.beat>=2)){
 const returned={forge:['Demeter','demeter','“The seed remembers the way out, even in the dark.”'],cleft:['Hera','hera','“I have had my fill of silence.”'],harbor:['Poseidon','poseidon','“Make room for the returning tide.”'],altar:['Hades','hades','“When a door opens, look for the one still waiting behind it.”'],grove:['Hestia','hestia','“Come warm yourself. I kept a place for you.”']}[id];
 if(returned&&returned[1]!==s.actor)[name,sprite,visit]=returned;}
 return {name,sprite,visit};}

export const journey=window.KronosStory.chapters.map(c=>c.beats);

export function residentVisible(id,state){
  const target=window.KronosStory.chapters[state.chapter].beats[state.beat]?.place;
  const identity=p=>p.sprite==='king'?'kronos':p.sprite;
  const person=identity(activeResident(id,state));
  if(person===state.actor)return false;
  const occurrences=Object.keys(places).filter(key=>identity(activeResident(key,state))===person);
  return id===(occurrences.includes(target)?target:occurrences[0]);
}
