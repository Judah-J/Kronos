// Shared island geometry, gathering sites and story destinations.
export const places = {
  grove:  {name:"Gaia’s Grove", x:-16, z:6, npc:"Gaia", sprite:"gaia", visit:"The branches of the oldest olive tree bend toward Gaia."},
  forge:  {name:"Flint Quarry", x:-24, z:-6, npc:"The Stonecutter", sprite:"stonecutter", visit:"“Take loose flint from the pale seams. Leave the hillside standing.”"},
  altar:  {name:"Sky Altar", x:-5, z:-19, npc:"The Oracle", sprite:"oracle", visit:"The oracle watches the clouds gather above the offering bowl."},
  field:  {name:"Barley Fields", x:7, z:9, npc:"The Reaper", sprite:"reaper", visit:"“The golden heads are ripe. Gather a sheaf while the light holds.”"},
  court:  {name:"Titan Court", x:14, z:-9, npc:"The Herald", sprite:"herald", visit:"The herald keeps the painted genealogy of the Titan house."},
  cave:   {name:"Dikte Cave", x:23, z:3, npc:"Ida, the Nymph", sprite:"ida", visit:"“The cave muffles every sound. Even a child could sleep here.”"},
  harbor: {name:"Trident Cove", x:3, z:22, npc:"The Ferryman", sprite:"ferryman", visit:"“Flax grows along this shore. Twist the stems and the fibers hold fast.”"},
  gates:  {name:"Bronze Gates", x:-18, z:-17, npc:"The Gatekeeper", sprite:"keeper", visit:"Something stirs beyond the bronze. You hear more hands than footsteps."}
};
export const goods = {
  wood: {name:"Olive wood",icon:"wood",from:"fallen branches"},
  flint:{name:"Flint",icon:"flint",from:"flint outcrops"},
  flax: {name:"Flax",icon:"flax",from:"blue flax"},
  grain:{name:"Barley",icon:"grain",from:"ripe barley"},
  haft:{name:"Bound haft",icon:"haft"}, bundle:{name:"Swaddled stone",icon:"bundle"}, torch:{name:"Pitch torch",icon:"torch"}
};
export const recipes = {
  haft:{cost:{wood:2,flax:1},note:"A handle for Gaia’s blade."},
  bundle:{cost:{flint:1,flax:2},note:"A stone wrapped in woven flax."},
  torch:{cost:{wood:1,flax:1,flint:1},note:"Carry light below the bronze gates."}
};
// Each row follows the beats of its corresponding chronicle chapter.
const stop=(place,needs={})=>({place,needs});
export const journey=[
  [stop('grove'),stop('forge',{haft:1}),stop('altar')],
  [stop('field',{grain:2}),stop('altar'),...Array.from({length:5},()=>stop('court'))],
  [stop('cave'),stop('harbor',{bundle:1}),stop('court')],
  [stop('grove'),stop('court'),stop('field')],
  [stop('altar'),stop('harbor'),stop('gates'),stop('gates',{torch:1}),stop('court')],
  [stop('gates'),stop('gates')]
];
const deposits = {
  wood:[[-12,9],[-18,10],[-14,2],[-22,4],[-22,-8],[-7,-14],[8,5],[19,5],[0,17],[-15,-13],[11,-8]],
  flint:[[-12,3],[-23,-4],[-20,-8],[-25,1],[-9,-16],[15,-6],[20,6],[-14,-18],[4,18]],
  flax:[[-10,10],[-17,12],[-6,13],[3,18],[8,20],[18,10],[4,5],[20,-3],[-13,-11]],
  grain:[[3,10],[7,13],[10,8],[6,6],[10,14],[-7,7],[-4,-13],[15,-3]]
};
export const nodes = Object.entries(deposits).flatMap(([item,coords])=>coords.map(([x,z],i)=>({id:item+i,item,x,z})));
export const spawn={x:-11,z:7};
export function coast(a){return 1+.09*Math.sin(a*3+.3)+.05*Math.cos(a*5-.6)+.037*Math.sin(a*8+.9);}
export function shore(x,z){const a=Math.atan2(z/28,x/36);return coast(a)-Math.hypot(x/36,z/28);}
const hill=(x,z,cx,cz,width,high)=>high*Math.exp(-((x-cx)**2+(z-cz)**2)/(width*width));
export function height(x,z) {
  const edge=shore(x,z), inside=Math.max(0,Math.min(1,edge/.13));
  const land=1.05+hill(x,z,-6,-18,8,4.4)+hill(x,z,21,-11,8,2.7)+hill(x,z,-21,-14,7,2.0)+.28*Math.sin(x*.19)*Math.cos(z*.23);
  return edge<0 ? Math.max(-2.1,.16+edge*7) : .16+inside*land;
}
export const solids=[];
const block=(x,z,r)=>solids.push({x,z,r});
block(-19.53,2.2,.46);block(-16.07,2.2,.46);block(-17.67,2.45,.60);block(16.7,-12.5,2.0);block(24.6,.1,1.8);block(-20.5,-19.9,1.65);
export function walkable(x,z) {return shore(x,z)>.036 && !solids.some(o=>(o.x-x)**2+(o.z-z)**2<o.r*o.r);}
export function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
export const trails=[['grove','forge'],['forge','gates'],['gates','altar'],['altar','court'],['court','cave'],['cave','field'],['field','harbor'],['field','grove'],['grove','altar'],['field','court']];
export function nearestPlace(x,z){return Object.keys(places).sort((a,b)=>distance({x,z},places[a])-distance({x,z},places[b]))[0];}
export function distance(a,b){return Math.hypot(a.x-b.x,a.z-b.z);}
export function activeResident(key,state) {
  const p=places[key];
  if(key==='court' && [2,3].includes(state.chapter)) return {name:'Kronos',sprite:'king',visit:'The king keeps one hand closed around the arm of his throne.'};
  if(key==='field' && state.chapter!==2) return {name:'Rhea',sprite:'rhea',visit:'Rhea runs a thumb over the figures painted on her spindle.'};
  if(key==='harbor' && state.chapter>=4 && state.actor!=='poseidon') return {name:'Poseidon',sprite:'poseidon',visit:'The sea grows quiet around the foot of the trident.'};
  if(key==='gates' && state.chapter>=4 && state.actor!=='hades') return {name:'Hades',sprite:'hades',visit:'The keeper of the unseen listens at the bronze doors.'};
  return {name:p.npc,sprite:p.sprite,visit:p.visit};
}
