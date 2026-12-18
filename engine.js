import {freshChart,survey,charted} from './survey.js?v=20261218-ridges1';
import {footing,ridgeAt,crossesRim} from './ridges.js?v=20261218-ridges1';
import {lampScene} from './lamps.js?v=20261218-ridges1';
import {inhabitants,homeSites,season} from './seasons.js?v=20261218-ridges1';
import {tales,eligible,award} from './tales.js?v=20261218-ridges1';
import {decisions} from './drama.js?v=20261218-ridges1';
import {makeWildlife,tickWildlife,animalKinds} from './animals.js?v=20261218-ridges1';
import './story.js?v=20261218-ridges1';
import {halls,hallAt,hallPosition,underground,fixtures,roomBarriers,newRooms,clues,lore} from './vaults.js?v=20261218-ridges1';
import {breakGuard,beginEncounter,tickEncounter,strikeEncounter} from './combat.js?v=20261218-ridges1';
import {shops,skyRing,ledges,places,nodes,spawn,goods,recipes,journey,docks,landAt,barrier,playerRadius,distance,walkable,solids,shore,activeResident,residentVisible,nearestPlace,exploration,passages,siteAvailable,vaultPattern,glyphs} from './island.js?v=20261218-ridges1';
const {chapters,figures}=window.KronosStory;
const newDeeds=()=>({...newRooms(),chart:freshChart(),signed:[false,false,false],lamps:0,quality:{},answers:{},traits:{},discoveries:{},tales:{},history:[],seen:{},carvings:[null,null,null],vault:false,hunt:false,open:{}});
const range=2.75, regrow=55000;
// Keep chapter replay snapshots within the current page only.
let savedJourney=null;
const knownItems=Object.keys(goods);
const keys=new Set(), state={chapter:0,beat:0,actor:'kronos',x:spawn.x,z:spawn.z,inventory:{},depleted:{},angle:.43,zoom:1,paused:false,aboard:false,port:"main",intro:false,vitality:5,wildlife:[],edict:null,deeds:newDeeds()};
let route=[],intent=null, moving=false,facing=1,elapsed=0,savedAt=0,dirty=false,anim=0,actionEffect=null,nearest=null;
let hooks={},gesture=null,attackReady=0,invulnerableUntil=0,strike=null,powerReady=0,hiddenUntil=0,windUntil=0,chargeReady=0,rush=null;
let encounter=null, held=null, dodgeUntil=0, dodgeReady=0, counterUntil=0, jump=null;
let freeze=0, shake=0, velocity=0, heading={x:1,z:0};
const crowned=()=>state.chapter>0||state.beat>=4;
const quality=id=>state.deeds.quality[id]||0;
export const maxHealth=()=>5+(count('cloak')?2+(quality('cloak')?1:0):0)+(crowned()?1:0)+count('heart');
function resetMotion(){
  encounter=null; held=null; jump=null; rush=null; strike=null;
  freeze=shake=velocity=dodgeUntil=dodgeReady=counterUntil=attackReady=invulnerableUntil=0;
  keys.clear();
}
function stopTravel(){route=[];intent=null;}
export function dodge(){
  if(state.paused||state.aboard||gesture||jump||elapsed<dodgeReady)return;
  stopTravel();
  held=null;
  dodgeUntil=elapsed+.31;
  dodgeReady=elapsed+(quality('boots')===2?.57:.86);
  rush={...heading,until:elapsed+.18};
  hooks.cue?.('cloth');
}
export function leap(){
  if(state.paused||state.aboard||gesture||jump||rush||footing(state.x,state.z)==='ladder')return;
  jump={x:state.x,z:state.z,start:elapsed};
  hooks.cue?.('creak');
}
function jumpHeight(){
  if(!jump)return 0;
  const t=Math.min(1,(elapsed-jump.start)/.51);
  return 6*t*(1-t);
}
function recoil(target,source,force){
  const d=distance(target,source)||1;
  const dx=(target.x-source.x)/d,dz=(target.z-source.z)/d;
  for(let i=0;i<force;i++){
    const x=target.x+dx*.13,z=target.z+dz*.13;
    if(!walkable(x,z))break;
    target.x=x;target.z=z;
  }
}
function impact(){
  freeze=.062;shake=.18;hooks.cue?.('hammer');
}
function startFight(kind,p){
  stopTravel();
  encounter=beginEncounter(kind,{...p,id:kind==='boar'?'arena':step()?.place});
  powerReady=0;
  if(distance(state,p)<2){
    for(let i=0;i<12;i++){
      const x=p.x+2.6*Math.cos(i*Math.PI/6),z=p.z+2.6*Math.sin(i*Math.PI/6);
      if(walkable(x,z)){Object.assign(state,{x,z});break;}
    }
  }
  held=null;
  encounter.ward=kind==='ouranos'&&state.deeds.answers.promise==='guard';
  hooks.cue?.('thunder');
  changed();
}
function winFight(){
  if(encounter.kind==='boar'){
    encounter=null;
    state.deeds.hunt=true;
    state.inventory.crest=1;
    state.inventory.hide=count('hide')+2;
    reward('Bronze crest · Charge through the wall with X');
    return;
  }
  if(encounter.kind==='kronos'){
    state.deeds.fallen=true;
    state.actor='zeus';
    hiddenUntil=0;
  }
  const current=step();
  encounter=null;
  state.vitality=Math.min(maxHealth()+(current.event==='sky'?1:0),state.vitality+1);
  advanceObjective(places[current.place],activeResident(current.place,state),current);
}
const hasGifts=()=>state.chapter>4||state.chapter===4&&state.beat>=1;
const royalShelters=['grove','field','harbor','court'];
export const royalChoiceAvailable=()=>state.chapter===1&&!state.edict;
export function royalChoice(edict){
 if(!royalChoiceAvailable()||!['share','keep'].includes(edict))return false;
 state.edict=edict;
 record('stores',edict);
 if(edict==='keep'){
  state.inventory.boots=1;state.inventory.cloak=1;state.inventory.provisions=count('provisions')+6;
  state.vitality=maxHealth();
 }else state.vitality=maxHealth();
 changed();save();
 tell(edict==='share'?'The people open their doors to travelers.':'The royal stores are yours.');
 return true;
}
export const chargeWait=()=>Math.max(0,chargeReady-elapsed);
export const powerName=()=>state.deeds.thread?null:state.actor==='rhea'&&!state.aboard?'Decoy':hasGifts()?{zeus:'Chain lightning',poseidon:state.aboard?'Following wind':'Surge',hades:'Vanish'}[state.actor]:null;
export const boat=()=>state.chapter>2||state.chapter===2&&state.beat>=3;
export function finishIntro(){state.intro=true;changed();save();}
function validInt(value,limit){return Number.isInteger(value)?Math.max(0,Math.min(limit,value)):0;}
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const step=()=>chapters[state.chapter].beats[state.beat];
export const destination=()=>state.deeds.thread?tales[state.deeds.thread].stops[state.deeds.part]:journey[state.chapter][state.beat] || null;
export const atEnd=()=>!state.deeds.thread&&!step();
export const complete=()=>state.chapter===5&&atEnd();
export const available=node=>!(state.depleted[node.id]>Date.now());
export const count=id=>state.inventory[id]||0;
export const enough=needs=>Object.entries(needs).every(([id,n])=>count(id)>=n);
export function shortage(needs){return Object.entries(needs).filter(([id,n])=>count(id)<n).map(([id,n])=>(n-count(id))+' '+goods[id].name.toLowerCase()).join(', ');}
export function getState(){return {...state,inventory:{...state.inventory},depleted:{...state.depleted},moving,facing,anim,encounter,clock:elapsed,locals:inhabitants(state,elapsed),patrol:patrol(),shake,lift:jumpHeight(),dodging:elapsed<dodgeUntil,
  counter:elapsed<counterUntil,charging:held===null?0:clamp((elapsed-held)/.55,0,1),
  hurt:elapsed<invulnerableUntil,effect:actionEffect&&{...actionEffect,left:actionEffect.until-elapsed},near:nearest,veiled:elapsed<hiddenUntil,decoy:state.actor==='rhea'&&elapsed<hiddenUntil?state.decoy:null,powerWait:Math.max(0,powerReady-elapsed),strike:strike&&{...strike,t:Math.min(1,(elapsed-strike.start)/.3)},wildlife:state.wildlife.map(a=>({...a})),gesture:gesture&&{...gesture,t:((elapsed-gesture.start)/gesture.period)%1,progress:(elapsed-gesture.start)/gesture.period/gesture.repeats}};}
function setSolid(object,solid){
 const index=solids.indexOf(object);
 if(solid&&index<0)solids.push(object);
 if(!solid&&index>=0)solids.splice(index,1);
}
const moonStones=[places.nightGate,places.nightGrove].map(p=>({...p,r:.63}));
const beaconSolids=[{...places.well,r:1.33},{...places.lookout,z:places.lookout.z-2.5,r:.94},{x:17,z:123,r:1.3},{x:-2.6,z:112,r:1.05},{x:-13,z:119,r:1}];
let dungeonSolids=[];
function syncBarrier(){
 for(const o of dungeonSolids)setSolid(o,false);
 dungeonSolids=underground(state.z)?roomBarriers(state.deeds):[];
 solids.push(...dungeonSolids);
 setSolid(barrier,!crowned());
 for(const o of moonStones)setSolid(o,!!state.deeds.rooms.shade);
 for(const mark of beaconSolids)setSolid(mark,true);
 for(const id of Object.keys(shops))setSolid(places[id],true);
 for(const home of homeSites)setSolid(home,season(state)!=='earth');
 for(const rock of skyRing)setSolid(rock,!crowned()&&(!rock.thorn||state.beat<3));
 for(const ledge of ledges)setSolid(ledge,true);
 for(const [id,site] of passages)setSolid(site,siteAvailable(id,state)&&!state.deeds.open[id]);
}
function changed(){survey(state);syncBarrier();dirty=true;hooks.change?.(getState());}
function tell(text){hooks.notice?.(text);}
function save(){
  if(!dirty||state.replay)return;savedJourney=structuredClone({chapter:state.chapter,beat:state.beat,actor:state.actor,x:state.x,z:state.z,inventory:state.inventory,depleted:state.depleted,angle:state.angle,zoom:state.zoom,version:2,aboard:state.aboard,port:state.port,intro:state.intro,vitality:state.vitality,wildlife:state.wildlife,edict:state.edict,deeds:state.deeds});
  dirty=false;savedAt=elapsed;
}
function restore(){
  const data=savedJourney?structuredClone(savedJourney):{};
  state.chapter=validInt(data.chapter,5);state.beat=validInt(data.beat,chapters[state.chapter].beats.length);
  state.actor=chapters[state.chapter].cast.includes(data.actor)?data.actor:chapters[state.chapter].cast[0];
  state.intro=data.version===2?!!data.intro:Number.isInteger(data.chapter);state.port=Object.hasOwn(docks,data.port)?data.port:'main';state.aboard=boat()&&data.aboard===true&&shore(data.x,data.z)<0;
  if(data.version!==2){data.x*=1.5;data.z*=1.5;state.beat=([ [0,1,2,3],[0,2,3,3,3,3,3,4],[0,2,3,4],[0,1,2,3],[0,2,3,4,5,6],[0,1,2] ][state.chapter][data.beat])||0;}
  state.deeds=data.deeds??newDeeds();state.z=data.z??spawn.z;chargeReady=0;rush=null;
  syncBarrier();
  const islandSave=state.aboard||Number.isFinite(data.x)&&Number.isFinite(data.z)&&walkable(data.x,data.z);
  state.x=islandSave?data.x:spawn.x;state.z=islandSave?data.z:spawn.z;
  state.inventory=Object.fromEntries(knownItems.map(item=>[item,validInt(data.inventory?.[item],99999)]));
  state.depleted=Object.fromEntries(nodes.filter(n=>Number.isFinite(data.depleted?.[n.id])&&data.depleted[n.id]>Date.now()).map(n=>[n.id,Math.min(Date.now()+regrow,data.depleted[n.id])]));
  state.edict=data.edict??null;powerReady=0;hiddenUntil=0;windUntil=0;
  state.wildlife=makeWildlife(data.wildlife);state.vitality=Number.isFinite(data.vitality)?clamp(data.vitality,1,maxHealth()):maxHealth();
  state.angle=Number.isFinite(data.angle)?data.angle:.43;state.zoom=Number.isFinite(data.zoom)?clamp(data.zoom,.7,1.35):1;
}
export function start(callbacks){
  hooks=callbacks;restore();refreshNear();changed();
  window.addEventListener('pagehide',save);
  window.addEventListener('blur',()=>{held=null;keys.clear();save();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){held=null;keys.clear();save();}});
}
export function pause(value){state.paused=value;held=null;keys.clear();moving=false;if(value)save();}
export function keyMove(key,pressed){if(key==='attack'){
    if(pressed&&!state.paused){if(held===null)held=elapsed;}
    else if(!pressed&&held!==null){
      const heavy=elapsed-held>=.55;
      held=null;
      attack(null,heavy);
    }
    return;
  }
  if(pressed&&!state.paused){keys.add(key);if(!['sprint','attack'].includes(key)){route=[];intent=null;}}else keys.delete(key);}
export function camera(delta,zoom=0){state.angle+=delta;state.zoom=clamp(state.zoom+zoom,.7,1.35);changed();save();}
export function selectActor(index){
  if(state.deeds.thread)return;
  const id=chapters[state.chapter].cast[index];if(state.chapter===3&&!atEnd()||!id||state.actor===id)return;
  held=null;state.actor=id;hiddenUntil=0;rush=null;changed();refreshNear();save();tell(figures[id].name+' leads the way.');
}
export function restart(){
  Object.assign(state,{chapter:0,beat:0,actor:'kronos',x:spawn.x,z:spawn.z,inventory:{},depleted:{},angle:.43,zoom:1,intro:false,aboard:false,port:"main"});gesture=null;resetMotion();state.deeds=newDeeds();rush=null;chargeReady=0;syncBarrier();state.wildlife=makeWildlife();state.vitality=5;state.edict=null;powerReady=0;hiddenUntil=0;windUntil=0;strike=null;attackReady=0;invulnerableUntil=0;
  route=[];intent=null;actionEffect=null;moving=false;keys.clear();refreshNear();changed();save();
}
function taken(id,n){state.inventory[id]=count(id)-n;}
export const unique=id=>['boots','cloak','seal','vessel','line','repair','bundle'].includes(id);
export const owned=id=>unique(id)&&(count(id)>0||['line','repair','bundle'].includes(id)&&Object.hasOwn(state.deeds.quality,id));
export function craft(id){
 const recipe=recipes[id];
 if(!recipe||state.paused)return false;
 if(state.aboard||gesture||encounter||jump||rush||underground(state.z)){
   tell('Find steady ground on the island to work.');return false;
 }
 if(owned(id)){tell('Already made on this journey.');return false;}
 if(!enough(recipe.cost)){tell('Still needed · '+shortage(recipe.cost));return false;}
 if(['repair','cloak','boots','vessel','seal'].includes(id)){
   const station=places[recipe.station];
   if(distance(state,station)>range+.05&&!(id==='repair'&&distance(state,places.boatyard)<=range+.05)){
     if(landAt(state.x,state.z)!=='main'){tell('Sail to the mainland for the '+station.name+'.');return false;}
     return goTo(station,{kind:'place',id:recipe.station,recipe:id});
   }
 }
 const {chapter,beat,deeds}=state;
 let claimed=false;
 stopTravel();
 hooks.crafting(id,(grade,dye)=>{
   if(claimed||deeds!==state.deeds||chapter!==state.chapter||beat!==state.beat||owned(id)||!enough(recipe.cost))return false;
   claimed=true;
   if(id==='cloak')deeds.dye=dye;
   const q=deeds.quality;
   q[id]=Math.max(q[id]||0,grade);
   for(const [item,n] of Object.entries(recipe.cost))taken(item,n);
   if(grade&&['line','repair','bundle','torch'].includes(id))state.inventory.flax=count('flax')+1;
   state.inventory[id]=count(id)+(id==='rations'?grade+1:1);
   if(id==='cloak'||id==='torch'&&grade===2)state.vitality=Math.min(maxHealth(),state.vitality+(id==='cloak'?(grade?3:2):1));
   if(id==='bundle'&&grade===2)state.inventory.rations=count('rations')+2;
   if(id==='seal'&&grade===2)state.inventory.energy=count('energy')+1;
   changed();save();hooks.cue?.('craft');tell(goods[id].name+' crafted.');
   return true;
 });
 return true;
}
export function nearbyMaterial(item) {return nodes.filter(n=>n.item===item&&available(n)&&landAt(n.x,n.z)===landAt(state.x,state.z)).sort((a,b)=>distance(a,state)-distance(b,state))[0];}
function refreshNear(){
  if(encounter){nearest=null;return;}
  if(underground(state.z)){nearest=roomTarget();return;}
  const target=destination();const candidates=[];
  if(boat())for(const [id,d] of Object.entries(docks)){const dist=distance(state,state.aboard?d.water:d.land);if((state.aboard||state.port===id)&&dist<3.9)candidates.push({kind:"dock",id,dist,priority:.5});}
  if(!state.aboard)for(const [id,p] of Object.entries(places)){
    const dist=distance(state,p);if((p.site&&siteAvailable(id,state)||residentVisible(id,state)||target?.place===id)&&dist<=range)candidates.push({kind:'place',id,dist,priority:target?.place===id?0:2});
  }
  if(!state.aboard)for(const n of nodes){
    const dist=distance(state,n);if(dist<=range&&available(n))candidates.push({kind:'node',id:n.id,dist,priority:1});
  }
  if(!state.aboard)for(const a of state.wildlife){const dist=distance(a,state);if(a.hp>0&&a.kind!=='bird'&&dist<=range)candidates.push({kind:'animal',id:a.id,dist,priority:.8});}
  for(const p of inhabitants(state,elapsed)){
    const dist=distance(state,p);
    if(dist<2.65)candidates.push({kind:'villager',id:p.id,dist,priority:1.8});
  }
  candidates.sort((a,b)=>a.priority-b.priority||a.dist-b.dist);
  const next=candidates[0]||null;
  if(next?.id!==nearest?.id){nearest=next;hooks.near?.(next);}else nearest=next;
}
export function actionLabel(target=nearest){
  if(!target)return 'Explore';
  if(target.kind==='villager')return 'Talk to '+(inhabitants(state,elapsed).find(p=>p.id===target.id)?.name||'islander');
  if(target.kind==='room')return target.title;
  if(target.id==='brittle'&&state.deeds.open.brittle)return 'Climb to the quarry';
  if(target.id==='forge'&&state.deeds.open.brittle&&destination()?.place!=='forge')return 'Descend to the boar ring';
  if(target.id==='well')return state.deeds.rooms.tide?'Drink from the cistern':'Inspect dry cistern';
  if(target.id==='lookout')return 'Survey the coast';
  if(places[target.id]?.need)return 'Take the '+places[target.id].name.toLowerCase();
  if(target.id==='thorn')return 'Hold Strike to cut';
  if(target.kind==='animal'){const a=state.wildlife.find(a=>a.id===target.id);return 'Strike '+animalKinds[a.kind].name.toLowerCase()+' · '+a.hp+' health';}
  if(target.kind==='dock')return state.aboard?'Moor the skiff':'Launch the skiff';
  if(target.kind==='node')return 'Gather '+goods[nodes.find(n=>n.id===target.id).item].name.toLowerCase();
  if(exploration[target.id]?.kind==='gift'&&state.deeds.open[target.id])return 'Enter '+halls.find(h=>h.id===target.id).name;
  if(places[target.id]?.lamp)return target.id==='beacon'?'Tend the beacon':target.id==='lampKiln'?'Work the lamp kiln':'Talk to Doro';
  if(places[target.id]?.work)return 'Work at '+places[target.id].name;
  if(exploration[target.id])return 'Inspect '+exploration[target.id].name;
  const visitor=activeResident(target.id,state);
  if(destination()?.place===target.id)return destination().label;
  return 'Speak to '+visitor.name;
}
function beginGather(n){
  const repeats={wood:3,flint:2,ore:3,flax:2}[n.item]||1;
  const turn=(n.x-state.x)*Math.cos(state.angle)-(n.z-state.z)*Math.sin(state.angle);
  facing=Math.sign(turn)||facing;
  gesture={...n,start:elapsed,repeats,hit:0,period:repeats>1?.41:.6};
  stopTravel();moving=false;
}
export function interact(target=nearest){
  if(state.paused||gesture||!target||encounter||rush)return;
  if(underground(state.z)){interactRoom();return;}
  if(target.kind==='villager'){
    const villager=inhabitants(state,elapsed).find(p=>p.id===target.id);
    if(villager&&distance(villager,state)<=3)hooks.dialogue?.(villager);
    return;
  }
  if(target.id==='thorn'){tell('Hold Strike or Space until the gold ring fills, then release.');return;}
  if(target.kind==='animal'){attack(target.id);return;}
  if(target.kind==='dock'){const d=docks[target.id];if(!boat()||distance(state,state.aboard?d.water:d.land)>4)return;state.aboard=!state.aboard;state.port=target.id;Object.assign(state,state.aboard?d.water:d.land);route=[];intent=null;refreshNear();changed();save();tell(state.aboard?'Steer with arrows or tap open water.':'Skiff moored.');return;}if(state.aboard)return;
  if(target.kind==='node'){
    const n=nodes.find(v=>v.id===target.id);if(!n||distance(n,state)>range+.05)return;
    if(!available(n)){tell('This patch is growing back.');return;}
    if(n.item==='grain'&&state.chapter===0&&state.beat<2){tell('Receive Gaia’s sickle first.');return;}beginGather(n);return;
  }
  const p=places[target.id];if(!p||distance(p,state)>range+.05)return;
  if(state.deeds.open.brittle&&(target.id==='brittle'||target.id==='forge'&&destination()?.place!=='forge')){
    const arriving=target.id==='brittle'?places.forge:places.brittle;
    relocate(arriving);hooks.cue?.('creak');tell('Quarry passage · '+arriving.name);return;
  }
  if(p.landmark){
    if(p.need){
      if(!state.deeds.rooms[p.need])return;
      const to=target.id==='nightGate'?'nightGrove':'nightGate';
      relocate({...places[to],z:places[to].z+1.72});hooks.cue?.('cloth');tell('The dark road · '+(to==='nightGrove'?'Gaia’s Grove':'Watch Gate'));
    }else if(target.id==='well'){
      if(!state.deeds.rooms.tide){tell('The cistern is dry. Follow the clay channel east to Tide Cave.');return;}
      state.vitality=maxHealth();powerReady=0;hooks.cue?.('craft');changed();save();
      tell('Fresh water · Health restored and power ready');
    }else{
      hooks.cue?.('story');tell('Swallows turn southwest, towards the low arches of Tide Cave.');
    }
    return;
  }
  if(p.lamp){visitLamp(target.id);return;}
  if(p.work){
    const id=target.recipe||p.work.find(k=>destination()?.needs[k]&&!count(k))||p.work.find(k=>!owned(k)&&enough(recipes[k].cost));
    if(id)craft(id);else hooks.station?.(p);
    return;
  }
  if(p.site){inspectSite(target.id);return;}
  const dest=destination(),current=step(),who=activeResident(target.id,state);
  if(!dest||dest.place!==target.id){hooks.dialogue?.(who);return;}
  if(state.deeds.thread){
    if(!enough(dest.needs)){hooks.missing?.(dest.needs);return;}
    const d=state.deeds,id=d.thread,t=tales[id];
    for(const [key,n] of Object.entries(dest.needs))taken(key,n);
    d.discoveries[dest.place]=true;
    const finished=++d.part===t.stops.length;
    if(finished){
      if(!d.tales[id])award(id,state.inventory);
      d.tales[id]=true;
      d.thread=null;d.part=0;
      state.vitality=maxHealth();
    }
    changed();refreshNear();save();hooks.memory(dest.play(),finished?t.reward:null);
    return;
  }
  if(current.actor&&current.actor!==state.actor){hooks.switcher?.(current.actor);return;}
  if(['bolt','tide','shade'].includes(current.event)){
    tell('Use '+powerName()+' here · V');return;
  }
  if(current.encounter){startFight(current.encounter,p);return;}
  if(!enough(dest.needs)){hooks.missing?.(dest.needs);return;}
  if(current.event==='escape'&&elapsed>=hiddenUntil){tell('Leave a decoy before you board · V');return;}
  if(current.forge){
    hooks.crafting?.(current.forge,grade=>{
      if(step()!==current||state.aboard||state.actor!==current.actor||distance(p,state)>range+.05)return false;
      state.deeds.quality.thunderbolt=grade;
      advanceObjective(p,who,current);
      return true;
    },true);
    return;
  }
  advanceObjective(p,who,current);
}
const turningPoints={'0.0':'promise','1.1':'stores','1.2':'omen','2.3':'message','3.2':'command','4.6':'farewell'};
function record(key,answer){
  const {answers,traits}=state.deeds;
  answers[key]=answer;
  const trait=decisions[key].options[answer][1];
  traits[trait]=(traits[trait]||0)+1;
}
export function remember(speaker,words,alias){
  const d=state.deeds;
  d.discoveries[speaker]=true;
  if(d.history.at(-1)?.words!==words)d.history.push({speaker,words,alias,chapter:state.chapter});
  if(d.history.length>300)d.history.shift();
  dirty=true;
}
function advanceObjective(p,who,current){
  const key=turningPoints[state.chapter+'.'+state.beat];
  if(decisions[key]&&!state.deeds.answers[key]){
    const run=state.deeds;
    hooks.decision(key,answer=>{
      if(step()!==current||state.deeds!==run||run.answers[key]||!Object.hasOwn(decisions[key].options,answer))return;
      if(key==='stores')royalChoice(answer);
      else record(key,answer);
      if(answer==='free')state.inventory.flax=count('flax')+1;
      if(answer==='rule')state.inventory.silver=count('silver')+2;
      if(answer==='hide')state.inventory.provisions=count('provisions')+2;
      advanceObjective(p,who,current);
    });
    return;
  }
  if(state.chapter===2&&state.beat===0&&state.deeds.answers.omen==='trust'){
    state.inventory.wood=count('wood')+2;
  }
  if(current.event==='return')for(const id of ['hestia','demeter','hera','hades','poseidon'])state.deeds.discoveries[id]=true;
  state.deeds.discoveries[current.place]=true;
  state.deeds.discoveries[who.sprite]=true;
  Object.entries(current.needs).forEach(([id,n])=>taken(id,n));
  if(current.event==='escape'||current.place==='boatyard')hiddenUntil=powerReady=0;
  state.beat++;actionEffect={x:p.x,z:p.z,label:'✦',until:elapsed+1.3};refreshNear();changed();save();hooks.cue?.('story');
  hooks.story?.(who,current);
}
export function replayChapter(i){if(!complete()||!chapters[i])return;resetMotion();state.replay=true;Object.assign(state,{chapter:i,beat:0,x:spawn.x,z:spawn.z,port:'main',aboard:false,actor:chapters[i].cast[0],inventory:{},depleted:{},vitality:5,edict:null,deeds:newDeeds()});rush=null;chargeReady=0;powerReady=0;hiddenUntil=0;windUntil=0;syncBarrier();state.wildlife=makeWildlife();route=[];intent=null;gesture=null;refreshNear();changed();}
export function exitReplay(){if(!state.replay)return;resetMotion();state.replay=false;restore();route=[];intent=null;gesture=null;refreshNear();changed();}
export function nextChapter(){
  if(encounter||underground(state.z)){tell('Return to the island first.');return false;}
  if(!atEnd()||complete())return false;
  state.chapter++;state.beat=0;powerReady=0;hiddenUntil=0;state.actor=chapters[state.chapter].cast[0];route=[];intent=null;refreshNear();changed();save();
}
function clearLine(a,b){
  const dx=b.x-a.x,dz=b.z-a.z,length2=dx*dx+dz*dz;
  if(length2<.000001)return walkable(b.x,b.z);
  for(const o of solids){
    const t=clamp(((o.x-a.x)*dx+(o.z-a.z)*dz)/length2,0,1);
    if((a.x+dx*t-o.x)**2+(a.z+dz*t-o.z)**2<(o.r+playerRadius)**2)return false;
  }
  if(crossesRim(a,b))return false;
  const n=Math.ceil(Math.sqrt(length2)/.35);
  for(let i=1;i<=n;i++)if(shore(a.x+dx*i/n,a.z+dz*i/n)<=.036)return false;
  return true;
}
// Search the walkable surface only when the direct line crosses a cliff or landmark.
function findRoute(goal){
  if(clearLine(state,goal))return [{...goal}];
  const cell=1.0,tag=(x,z)=>x+','+z,round=n=>Math.round(n/cell);
  const nearest=[];
  for(let ox=-2;ox<=2;ox++)for(let oz=-2;oz<=2;oz++){
    const p={x:round(state.x)+ox,z:round(state.z)+oz};
    if(clearLine(state,p))nearest.push(p);
  }
  if(!nearest.length)return [];
  nearest.sort((a,b)=>distance(state,a)-distance(state,b));
  const sx=nearest[0].x,sz=nearest[0].z;
  const start={x:sx,z:sz,g:0,f:distance(state,goal),prev:null};
  const queue=[start],cost=new Map([[tag(sx,sz),0]]);
  let found=null;
  for(let attempt=0;queue.length && attempt<5500;attempt++){
    let best=0;for(let i=1;i<queue.length;i++)if(queue[i].f<queue[best].f)best=i;
    const cur=queue.splice(best,1)[0],here={x:cur.x*cell,z:cur.z*cell};
    if(distance(here,goal)<1.6&&clearLine(here,goal)){found=cur;break;}
    for(const [dx,dz] of directions){
      const nx=cur.x+dx,nz=cur.z+dz,p={x:nx*cell,z:nz*cell};
      const g=cur.g+Math.hypot(dx,dz),k=tag(nx,nz);
      if(g>=(cost.get(k)??Infinity)||!walkable(p.x,p.z)||!clearLine(here,p))continue;
      cost.set(k,g);queue.push({x:nx,z:nz,g,f:g+distance(p,goal)/cell,prev:cur});
    }
  }
  if(!found)return [];
  const points=[{...goal}];while(found.prev){points.unshift({x:found.x*cell,z:found.z*cell});found=found.prev;}
  points.unshift({x:sx*cell,z:sz*cell});
  // Skip collinear grid stops and keep a clear walk across each bend.
  const route=[];
  let from=state;
  for(let i=0;i<points.length;){
    let j=Math.min(points.length-1,i+16);
    while(j>i&&!clearLine(from,points[j]))j--;
    from=points[j];route.push(from);i=j+1;
  }
  return route;
}
const directions=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
export function goTo(point,target=null){
  if(state.paused||gesture||!point)return false;
  if(encounter&&landAt(point.x,point.z)!==landAt(state.x,state.z))return false;
  if(encounter)target=null;
  if(target?.id==='altar'&&!crowned()&&state.beat<3)return walkToPlace('thorn');
  if(underground(state.z)!==underground(point.z)){tell('Use the stairs to leave the hall.');return false;}
  const port=landAt(point.x,point.z),here=landAt(state.x,state.z);
  if(state.aboard){if(port){point=docks[port].water;target={kind:'dock',id:port};}if(shore(point.x,point.z)>0)return false;keys.clear();route=[point];intent=target;return true;}
  if(here&&port&&port!==here){if(!boat()){tell('Repair the skiff to cross.');return false;}return goTo(docks[here].land,{kind:'dock',id:here});}
  if(target?.kind==='place'&&!siteAvailable(target.id,state))return false;
  if(target&&!walkable(point.x,point.z)){
    const options=[];for(let r=.7;r<range-.15;r+=.55)for(let i=0;i<24;i++){const a=i*Math.PI/12,p={x:point.x+Math.cos(a)*r,z:point.z+Math.sin(a)*r};if(walkable(p.x,p.z))options.push(p);}
    options.sort((a,b)=>distance(state,a)-distance(state,b));
    for(const p of options){const path=findRoute(p);if(path.length){keys.clear();route=path;intent=target;return true;}}
  }
  if(!walkable(point.x,point.z)){if(!state.paused)tell('Choose a spot on the island path.');return false;}
  keys.clear();if(target&&distance(state,point)<range){route=[];intent=null;interact(target);return true;}
  route=findRoute(point);intent=route.length?target:null;
  if(!route.length){tell('That approach is blocked. Try the nearest trail.');return false;}
  return true;
}
export function walkToPlace(id){return goTo(places[id],{kind:'place',id});}
export function walkToMaterial(item){
  const prey=state.wildlife.filter(a=>a.hp>0&&animalKinds[a.kind].loot[item]).sort((a,b)=>distance(a,state)-distance(b,state))[0];
  if(prey)return goTo(prey,{kind:'animal',id:prey.id});
  const n=nearbyMaterial(item);if(!n){tell('The patches are growing back. Try again shortly.');return false;}
  return goTo(n,{kind:'node',id:n.id});
}
export function waypoint(){return route.at(-1);}
function patrol(){
  if(step()?.event!=='escape')return [];
  const p=places.harbor;
  const guards=state.edict==='share'?[0]:[0,1];
  if(state.deeds.answers.omen==='hide')guards.push(2);
  return guards.map(i=>{
    const x=p.x+Math.sin(elapsed*1.4+i*3)*4,z=p.z-4-i*4;
    const lure=state.decoy;
    if(!lure||elapsed>=hiddenUntil)return {x,z};
    const t=clamp((elapsed-hiddenUntil+4)/1.2,0,1);
    return {x:x+(lure.x-x)*t+i,z:z+(lure.z-z)*t};
  });
}
export function tick(dt){
  if(state.paused)return;
  shake=Math.max(0,shake-dt);
  if(freeze>0){freeze-=dt;return;}
  elapsed+=dt;
  if(step()?.event==='escape'&&elapsed>=hiddenUntil&&distance(state,places.boatyard)>3&&patrol().some(p=>distance(p,state)<2.9)){
    relocate(places.boatyard);
    tell('Spotted · Leave a decoy in the reeds, then run for the skiff');
  }
  if(underground(state.z)&&state.x>10&&!state.deeds.rooms.shade&&state.z<-169&&elapsed>=hiddenUntil){
    state.z=-166;stopTravel();rush=null;jump=null;tell('The lamps reveal you · Vanish before crossing');
  }
  if(jump&&elapsed-jump.start>=.51){
    if(!walkable(state.x,state.z)){state.x=jump.x;state.z=jump.z;}
    jump=null;
  }
  if(encounter){
    if(distance(state,encounter.home)>13){
      encounter=null;changed();tell('You withdrew. Return when ready.');
    }else {
      const foe=encounter,old=foe.hp;
      tickEncounter(foe,state,dt,hurt);
      if(foe.hp<old){impact();if(!foe.hp)winFight();}
    }
  }
  tickWildlife(state.wildlife,state,dt,elapsed,hurt,!!encounter||elapsed<hiddenUntil);
  if(!encounter&&(state.edict==='share'||state.deeds.vault)&&!state.aboard&&state.vitality<maxHealth()&&royalShelters.some(id=>distance(places[id],state)<2.7)){
    state.vitality=maxHealth();changed();tell('The village offers you food and rest.');
  }
  if(strike&&elapsed-strike.start>.3)strike=null;

  if(actionEffect&&elapsed>actionEffect.until)actionEffect=null;
  if(gesture){
    const n=gesture,cycles=(elapsed-n.start)/n.period;
    if(cycles>=n.hit+.55&&n.hit<n.repeats){
      n.hit++;hooks.cue?.(n.item==='ore'?'hammer':n.item);
    }
    if(cycles<n.repeats)return;
    gesture=null;
    const amount=n.item==='flax'&&quality('line')===2?2:1;
    state.inventory[n.item]=count(n.item)+amount;
    if(n.item==='ore')state.deeds.vein=true;
    else state.depleted[n.id]=Date.now()+regrow;
    actionEffect={x:n.x,z:n.z,label:'+'+amount+' '+goods[n.item].name,until:elapsed+1};
    refreshNear();changed();save();return;
  }
  for(const [id,t] of Object.entries(state.depleted))if(t<=Date.now()){delete state.depleted[id];changed();}
  let dx=0,dz=0;const prevX=state.x,prevZ=state.z;
  if(['up','down','left','right'].some(key=>keys.has(key))){
    const h=Number(keys.has('right'))-Number(keys.has('left')),v=Number(keys.has('down'))-Number(keys.has('up'));
    dx=h*Math.cos(state.angle)+v*Math.sin(state.angle);dz=-h*Math.sin(state.angle)+v*Math.cos(state.angle);
  }else if(route.length){
    const p=route[0],dist=distance(state,p);
    if(intent?.kind==='villager'){
      const villager=inhabitants(state,elapsed).find(o=>o.id===intent.id);
      if(!villager){stopTravel();return;}
      if(distance(state,villager)<2.45){
        const target=intent;stopTravel();interact(target);return;
      }
      if(dist<.1&&route.length===1){route=findRoute(villager);return;}
    }
    if(intent&&intent.kind!=='villager'&&distance(state,route.at(-1))<=1.6&&distance(state,intent.kind==='animal'?state.wildlife.find(a=>a.id===intent.id):intent.kind==='node'?nodes.find(n=>n.id===intent.id):intent.kind==='dock'?(state.aboard?docks[intent.id].water:docks[intent.id].land):places[intent.id])<=range-.1){const target=intent;route=[];intent=null;interact(target);}
    else if(dist<.001){state.x=p.x;state.z=p.z;route.shift();if(!route.length&&intent?.kind==='animal'){const a=state.wildlife.find(a=>a.id===intent.id);if(a?.hp>0)route=findRoute(a);else intent=null;}}
    else{dx=p.x-state.x;dz=p.z-state.z;}
  }
  if(rush&&elapsed>=rush.until)rush=null;
  if(rush){
    if(rush.bronze){
      for(const a of state.wildlife)if(a.hp&&a.kind!=='bird'&&distance(state,a)<2.4&&!rush.hit.has(a.id)){
        rush.hit.add(a.id);damageAnimal(a,2);recoil(a,state,14);a.mode='recover';a.timer=2;impact();changed();
      }
      if(encounter?.kind==='kronos'&&!rush.hit.has('king')&&distance(state,encounter)<3){
        rush.hit.add('king');encounter.timer+=1.1;impact();
      }
    }
    dx=rush.x;dz=rush.z;
    if(rush.bronze&&!state.deeds.open.brittle&&distance(state,exploration.brittle)<2.8)openPassage('brittle');
  }
  const length=Math.hypot(dx,dz);
  if(length>.001&&!rush)heading={x:dx/length,z:dz/length};
  velocity=length>.001?Math.min(1,velocity+dt*10):0;
  const surface=footing(state.x,state.z);
  const speed=surface==='ladder'?3.1:surface==='steps'?7.2:rush?22:state.aboard?(state.actor==='poseidon'&&elapsed<windUntil?12:(state.edict==='keep'?8.5:6)+(quality('repair')===2?2:0)):keys.has('sprint')?(count('boots')?18+(quality('boots')?2:0):15):encounter?7.5:10;
  const free=state.aboard?(x,z)=>shore(x,z)<.005&&Math.abs(x)<165&&z<150&&z>-104:jump?(x,z)=>footing(x,z)!=='edge'&&shore(x,z)>.036&&!solids.some(o=>!o.low&&distance(o,{x,z})<o.r+playerRadius):walkable;
  if(length>.001){
    const delta=Math.min(speed*dt*(rush?1:velocity),route.length?distance(state,route[0]):100);
    const parts=Math.max(1,Math.ceil(delta/.16));
    for(let i=0;i<parts;i++){
    const xx=state.x+dx/length*delta/parts,zz=state.z+dz/length*delta/parts;
    if(encounter&&encounter.kind!=='boar'&&distance({x:xx,z:zz},encounter)<1.55&&distance(state,encounter)>=distance({x:xx,z:zz},encounter)){
      stopTravel();break;
    }
    if(free(xx,zz)){state.x=xx;state.z=zz;}
    else if(!route.length){if(free(xx,state.z))state.x=xx;if(free(state.x,zz))state.z=zz;}
    else{if(intent?.kind==='animal'){const a=state.wildlife.find(a=>a.id===intent.id);route=a?.hp>0?findRoute(a):[];if(!route.length)intent=null;}else{route=[];intent=null;}break;}
    }
    const lateral=dx*Math.cos(state.angle)-dz*Math.sin(state.angle);if(Math.abs(lateral)>.07)facing=Math.sign(lateral);
  }
  moving=Math.hypot(state.x-prevX,state.z-prevZ)>.0001;
  if(moving){
    const peak=survey(state);
    if(peak){hooks.cue?.('story');tell(peak+' · The horizon fills your chart');}
    dirty=true;const step=state.aboard?1.6:.48,before=Math.floor(anim/step);anim+=dt*(keys.has('sprint')&&!state.aboard?1.5:1);if(before!==Math.floor(anim/step))hooks.cue?.(state.aboard?'creak':shore(state.x,state.z)<.16?'sand':heightUnderfoot());}
  refreshNear();
  if(dirty&&elapsed-savedAt>1.5)save();
}
export function region(){if(underground(state.z))return hallAt(state.x).name;if(state.aboard)return 'Cretan Sea';const part=footing(state.x,state.z);
  if(part)return ridgeAt(state.x,state.z).name+(part==='ladder'?' · Ladder':part==='steps'?' · Steps':'');
  const region=Object.entries(places).filter(([id,p])=>distance(state,p)<(p.site?4:11)&&siteAvailable(id,state)&&charted(state,p))
    .sort((a,b)=>distance(state,a[1])-distance(state,b[1]))[0];
  return region?.[1].name||'Open country';}

function heightUnderfoot(){
  if(underground(state.z)||footing(state.x,state.z)==='steps')return 'stone';
  if(footing(state.x,state.z)==='ladder')return 'creak';
  return ['altar','court','gates','threshold','forge'].includes(nearestPlace(state.x,state.z))?'stone':'step';
}

function hurt(source){
 if(elapsed<dodgeUntil){
   if(count('mirror')&&elapsed>=counterUntil){state.vitality=Math.min(maxHealth(),state.vitality+1);changed();}
   counterUntil=elapsed+2;
   hooks.cue?.('craft');tell('Perfect dodge · Counter now');
   return;
 }
 if(jumpHeight()>.52)return;
 if(encounter?.ward){
   encounter.ward=false;hooks.cue?.('relic');tell('Gaia bears the blow');return;
 }
 if(rush||elapsed<invulnerableUntil||elapsed<hiddenUntil||state.aboard)return;
 if(source){recoil(state,source,8);stopTravel();}
 impact();state.vitality--;invulnerableUntil=elapsed+(quality('cloak')===2?2:1.2);hooks.cue?.('flint');
 if(state.vitality<=0){
  if(encounter){
    const home=encounter.home;
    resetMotion();stopTravel();
    state.vitality=maxHealth();
    for(let i=0;i<12;i++){
      const x=home.x+3*Math.sin(i*Math.PI/6),z=home.z+3*Math.cos(i*Math.PI/6);
      if(walkable(x,z)){Object.assign(state,{x,z});break;}
    }
    refreshNear();changed();tell('Recovered · Interact to challenge again');
    return;
  }
  const port=landAt(state.x,state.z)||state.port;
  Object.assign(state,docks[port].land);state.port=port;state.vitality=maxHealth();
  route=[];intent=null;gesture=null;invulnerableUntil=elapsed+4;tell('You recover at the landing. Watch for a boar’s warning before it charges.');
 }else tell('Hit · '+state.vitality+' health remains.');
 changed();
}
export function eat(){
 const item=count('rations')?'rations':'provisions';
 if(state.vitality>=maxHealth()){tell('Your health is full.');return;}
 if(!count(item)){tell('Hunt for provisions, or make travel rations.');return;}
 taken(item,1);state.vitality=Math.min(maxHealth(),state.vitality+(item==='rations'?maxHealth():2));changed();save();hooks.cue?.('craft');tell('Health restored · '+state.vitality+' / '+maxHealth());
}
export function attack(id=null,heavy=false){
 if(state.paused||state.aboard||gesture||elapsed<attackReady)return false;
 const directional=['up','down','left','right'].some(key=>keys.has(key));
 const ahead=p=>(p.x-state.x)*heading.x+(p.z-state.z)*heading.z>-.35;
 const ambush=elapsed<hiddenUntil;
 const counter=elapsed<counterUntil;
 heavy=heavy||counter||ambush;
 counterUntil=0;
 hiddenUntil=0;
 const divine=hasGifts(),reach=state.actor==='zeus'&&divine?11:heavy?4.6:3.5;
 const candidates=state.wildlife.filter(a=>a.hp>0&&a.kind!=='bird'&&(!id||a.id===id)&&distance(a,state)<=reach&&(!directional||id||ahead(a))&&clearLine(state,a)).sort((a,b)=>distance(a,state)-distance(b,state)),prey=candidates[0];
 attackReady=elapsed+(heavy?.48:.31);
 const gate=state.chapter===0&&step()?.event==='cut'&&distance(state,places.thorn)<4.6;
 const opponent=encounter|| (gate?places.thorn:prey);
 const aimed=opponent&&distance(state,opponent)<=reach&&(!directional||gate||id||ahead(opponent));
 if(aimed)facing=Math.sign((opponent.x-state.x)*Math.cos(state.angle)-(opponent.z-state.z)*Math.sin(state.angle))||facing;
 const kind=divine&&state.actor==='zeus'?'bolt':state.actor==='kronos'&&(state.chapter>0||state.beat>=2)?'sickle':'staff';
 strike={x:state.x,z:state.z,tx:aimed?opponent.x:state.x+heading.x*3,tz:aimed?opponent.z:state.z+heading.z*3,heavy,kind,start:elapsed};
 hooks.cue?.(kind==='bolt'?'story':'wood');
 if(gate){
   if(!heavy){tell('Hold until fully charged, then release.');return false;}
   impact();
   advanceObjective(places.thorn,{name:'Gaia',sprite:'gaia'},step());
   return true;
 }
 if(encounter){
   if(!aimed){tell('Move closer');return false;}
   if(!strikeEncounter(encounter,heavy,state,ambush))return false;
   impact();
   if(encounter.hp<=0)winFight();
   return true;
 }
 if(!prey){
   if(kind==='sickle'&&state.chapter!==5){
     const crop=nodes.find(n=>n.item==='grain'&&available(n)&&distance(n,state)<3.4&&(!directional||ahead(n)));
     if(crop){interact({kind:'node',id:crop.id});return true;}
   }
   return false;
 }
 recoil(prey,state,heavy?11:4);impact();
 damageAnimal(prey,(kind==='bolt'?2+(quality('thunderbolt')===2?1:0):1)+(heavy?2+count('seal')+(quality('seal')?1:0):0)+(ambush?2:0));
 refreshNear();changed();save();return true;
}
function damageAnimal(prey,amount){
 prey.hp-=amount;
 if(prey.kind!=='boar'){prey.mode='recover';prey.timer=.3;}
 if(prey.hp<=0){prey.hp=0;prey.downUntil=elapsed+65;const loot={...animalKinds[prey.kind].loot};
  if(count('vessel')&&loot.provisions)loot.provisions+=quality('vessel')?2:1;
  if(quality('vessel')===2&&loot.hide)loot.hide++;
  for(const [item,n] of Object.entries(loot))state.inventory[item]=count(item)+n;
  const label=Object.entries(loot).map(([item,n])=>'+'+n+' '+goods[item].name).join(' · ');
  actionEffect={x:prey.x,z:prey.z,label,until:elapsed+1.8};tell(label);
 }else tell(animalKinds[prey.kind].name+' · '+prey.hp+' health');
}

export function usePower(){
 const name=powerName();
 if(!name||state.paused||gesture||elapsed<powerReady)return false;
 if(state.aboard&&state.actor!=='poseidon')return false;
 if(state.actor==='rhea'){
   powerReady=elapsed+6/(1+count('energy')*.5);hiddenUntil=elapsed+(state.deeds.answers.omen==='seek'?7:4)+(state.deeds.open.brittle?3:0);
   state.decoy={x:state.x,z:state.z};
   hooks.cue?.('cloth');tell('A decoy draws the watch · Slip away');
   return true;
 }
 if(underground(state.z))return roomPower();
 if(encounter?.kind==='boar')return false;
 if(encounter?.kind==='kronos'){
   if(distance(state,encounter)>6&&state.actor!=='zeus'){tell('Get closer to Kronos');return false;}
   if(state.actor==='zeus'){
     if(!attack(null,true))return false;
     powerReady=elapsed+3/(1+count('energy')*.5+quality('thunderbolt')*.25);return true;
   }
   if(!breakGuard(encounter,state.actor)){tell('Wait for the right opening');return false;}
   powerReady=elapsed+1.4/(1+count('energy')*.5);
   if(state.actor==='hades')hiddenUntil=elapsed+4;
   else strike={x:state.x,z:state.z,kind:'surge',start:elapsed};
   hooks.cue?.('craft');return true;
 }
 const current=step(),goal=places[current?.place];
 if(!state.deeds.thread&&current?.actor===state.actor&&['bolt','tide','shade'].includes(current.event)&&distance(state,goal)<3.5){
   advanceObjective(goal,activeResident(current.place,state),current);
   return true;
 }
 const passage=passages.find(([id,site])=>(id!=='cliff'||footing(state.x,state.z)==='crest')&&!state.deeds.open[id]&&site.actor===state.actor&&distance(site,state)<(state.actor==='zeus'?10:4.8));
 if(passage&&!state.aboard){
   const [id,site]=passage;
   powerReady=elapsed+6/(1+count('energy')*.5);
   if(id==='shade')hiddenUntil=elapsed+5;
   if(id==='cliff')strike={x:state.x,z:state.z,kind:'chain',start:elapsed,targets:[site]};
   if(id==='tide')strike={x:site.x,z:site.z,kind:'surge',start:elapsed};
   openPassage(id);return true;
 }
 if(state.actor==='hades'){
   powerReady=elapsed+9/(1+count('energy')*.5);hiddenUntil=elapsed+5;
   hooks.cue?.('cloth');tell('Unseen for five seconds. Attacking reveals you.');return true;
 }
 if(state.aboard){
   powerReady=elapsed+8/(1+count('energy')*.5);windUntil=elapsed+5;hooks.cue?.('creak');tell('A following wind fills the skiff.');return true;
 }
 const lightning=state.actor==='zeus',reach=lightning?12:6;
 const targets=state.wildlife.filter(a=>a.hp>0&&a.kind!=='bird'&&distance(a,state)<=reach&&clearLine(state,a))
   .sort((a,b)=>distance(a,state)-distance(b,state));
 if(lightning&&!targets.length){tell('Move within range of wildlife to chain lightning.');return false;}
 powerReady=elapsed+7/(1+count('energy')*.5+quality('thunderbolt')*.25);
 const hit=lightning?targets.slice(0,4):targets;
 strike={x:state.x,z:state.z,kind:lightning?'chain':'surge',start:elapsed,targets:hit.map(({x,z})=>({x,z}))};
 for(const prey of hit){
   if(!lightning){recoil(prey,state,18);prey.mode='recover';prey.timer=2;}
   damageAnimal(prey,lightning?4:2);
 }
 hooks.cue?.(lightning?'story':'wood');refreshNear();changed();save();return true;
}

function visitLamp(id){
 const d=state.deeds;
 const say=(lines,reward)=>{changed();save();hooks.memory(lampScene(state,lines),reward);};
 if(d.lamps===0){
   d.lamps=1;
   say(['My daughter knows every rock between here and the harbour. In daylight.','And after sunset?','She counts the lights on this shore. The storm took our last one. Bring a handful of river clay to my kiln, west of the landing.']);return;
 }
 if(d.lamps===1&&id==='lampKiln'){
   if(!count('clay')){hooks.missing({clay:1});return;}
   taken('clay',1);d.lamps=2;
   say(['Put your thumb here. Pinch the lip. There.','A lamp this small?','A single flame is enough if the night is dark. Carry a pitch torch to the eastern beacon.']);return;
 }
 if(d.lamps===2&&id==='beacon'){
   if(!count('torch')){hooks.missing({torch:1});return;}
   taken('torch',1);d.lamps=3;state.inventory.silver=count('silver')+4;
   say(['Look past your hand. There, below the star.','A light on the water.','She’s answering me. My daughter’s coming home.'], 'Four silver · The beacon guides boats home');return;
 }
 say(d.lamps===1?['Look east of the landing for red clay. My kiln stands to the west.']:
  d.lamps===2?['Flax, flint and olive wood. Bind the torch, then come east to the beacon.']:
  ['My daughter paints the little figures along the rim now.','I know some of those faces.','Turn the jar. Tell me whose story you want to hear.']);
}
function inspectSite(id){
 const site=exploration[id];
 if(!siteAvailable(id,state))return;
 if(site.kind==='gift'&&state.chapter===5){tell('The gifts have passed to the sons of Kronos.');return;}
 state.deeds.seen[id]=true;
 if(site.kind==='hunt'&&!state.deeds.hunt){
   startFight('boar',site);
 }else if(site.kind==='gift'&&state.deeds.open[id]){
   enterHall(id);
 }else hooks.site?.(id);
 changed();save();
}

export function setCarving(id,symbol){
 const site=exploration[id];
 if(site?.kind!=='glyph'||!state.deeds.seen[id]||distance(state,site)>range+.05||!glyphs.includes(symbol))return false;
 state.deeds.carvings[site.index]=symbol;
 if(symbol===vaultPattern[site.index])state.deeds.signed[site.index]=true;
 changed();save();hooks.cue?.('craft');return true;
}

export function claimVault(){
 if(state.deeds.vault||!state.deeds.seen.vault||distance(state,exploration.vault)>range+.05)return false;
 if(!vaultPattern.every((symbol,i)=>state.deeds.carvings[i]===symbol))return false;
 state.inventory.mirror=1;state.deeds.vault=true;state.inventory.silver=count('silver')+8;state.inventory.provisions=count('provisions')+4;
 reward('Sun mirror · Perfect dodges restore health');
 return true;
}

export function tradeSupplies(){
 const price=state.edict==='share'||state.deeds.vault?1:2;
 if(count('silver')<price)return false;
 taken('silver',price);
 for(const id of ['wood','flax','flint','provisions'])state.inventory[id]=count(id)+2;
 changed();save();hooks.cue?.('craft');return true;
}

function openPassage(id){
 const site=exploration[id];
 state.deeds.open[id]=true;state.inventory.silver=count('silver')+2;
 if(id==='shade'){
   const direction=state.x<site.x?1:-1,x=site.x+direction*2.65,z=site.z;
   if(walkable(x,z)){state.x=x;state.z=z;route=[];intent=null;}
 }
 changed();save();hooks.cue?.(id==='cliff'?'story':id==='shade'?'cloth':'wood');
 tell(({cliff:'Lightning splits the crag. The quarry path is open.',tide:'The tide rolls back and reveals the cave.',shade:'Hades slips past the watch and lifts the gate.',brittle:'Families cross the quarry stair. Rhea has three extra seconds of cover.'})[id]+' +2 silver');
}

export function bronzeCharge(){
 if(!count('crest')||state.paused||state.aboard||gesture||elapsed<chargeReady)return false;
 const wall=exploration.brittle,aim=distance(wall,state)<7&&!state.deeds.open.brittle;
 const x=aim?wall.x-state.x:heading.x,z=aim?wall.z-state.z:heading.z;
 const length=Math.hypot(x,z)||1;
 route=[];intent=null;rush={x:x/length,z:z/length,until:elapsed+.34,bronze:true,hit:new Set()};
 chargeReady=elapsed+3;hooks.cue?.('creak');return true;
}


function reward(label){
  stopTravel();
  actionEffect={x:state.x,z:state.z,relic:true,until:elapsed+1.3};
  hooks.cue?.('relic');
  refreshNear();changed();save();tell(label);
}
function relocate(p){
  if(!walkable(p.x,p.z)){
    let landing=null;
    for(let r=.35;r<4&&!landing;r+=.35){
      for(let i=0;i<24;i++){
        const x=p.x+Math.sin(i*Math.PI/12)*r,z=p.z+Math.cos(i*Math.PI/12)*r;
        if(walkable(x,z)){landing={x,z};break;}
      }
    }
    if(!landing){tell('The landing is blocked.');return;}
    p=landing;
  }
  stopTravel();jump=null;rush=null;hiddenUntil=powerReady=0;
  Object.assign(state,{x:p.x,z:p.z});
  refreshNear();changed();save();
}
function enterHall(id){
  const hall=halls.find(h=>h.id===id);
  relocate(hallPosition(hall,0,6));
  tell(clues[id]);
}
function roomTarget(){
  const objects=fixtures(hallAt(state.x),state.deeds);
  const p=objects.filter(o=>distance(o,state)<2.55).sort((a,b)=>distance(a,state)-distance(b,state))[0];
  return p&&{...p,kind:'room',id:p.key};
}
function solve(hall){
  state.deeds.rooms[hall.id]=true;
  reward(lore[hall.id]+' · Take the treasure');
}
function interactRoom(){
  const target=roomTarget();
  if(!target)return;
  const hall=hallAt(state.x),id=hall.id,d=state.deeds;
  if(target.key==='vein'){beginGather({...target,item:'ore'});return;}
  if(target.key==='exit'){
    const entrance=exploration[id];
    relocate(entrance);return;
  }
  if(target.key==='statue'){
    d.turn=(d.turn+1)%4;
    tell(d.turn===2?'The ray meets the disc · Charge it with Zeus':'Turn the gold ray toward the disc');
  }else if(target.key==='block'&&d.drained){
    d.push++;
    if(d.push===4){solve(hall);return;}
    tell('Stone moved · '+d.push+' / 4');
  }else if(target.key==='lamp'&&hiddenUntil>elapsed&&state.actor==='hades'){
    solve(hall);return;
  }else if(target.key==='chest'&&d.rooms[id]){
    if(d.looted[id]){tell(lore[id]);return;}
    d.looted[id]=true;
    const item={cliff:'ore',tide:'energy',shade:'heart'}[id];
    state.inventory[item]=count(item)+1;
    if(item==='heart')state.vitality=maxHealth();
    reward({cliff:'Star bronze · Craft the Seal of the Three',tide:'Storm vessel · Faster divine recovery',shade:'Earth heart · +1 health'}[id]);
    return;
  }else{tell(clues[id]);return;}
  hooks.cue?.('creak');refreshNear();changed();save();
}
function roomPower(){
  const hall=hallAt(state.x),d=state.deeds;
  if(hall.id==='cliff'&&state.actor==='zeus'&&d.turn===2&&distance(state,hallPosition(hall,4,1))<3){
    strike={x:state.x,z:state.z,kind:'chain',start:elapsed,targets:[hallPosition(hall,4,1),hallPosition(hall,-4,1)]};
    solve(hall);
  }else if(hall.id==='tide'&&state.actor==='poseidon'&&Math.abs(state.z+170)<5){
    d.drained=true;strike={x:state.x,z:state.z,kind:'surge',start:elapsed};
    changed();tell('Push the stone onto the plate');
  }else if(state.actor==='hades'){
    hiddenUntil=elapsed+6;powerReady=elapsed+6;hooks.cue?.('cloth');
  }else{tell(clues[hall.id]);return false;}
  return true;
}
export function buyUpgrade(){
  if(count('boots')||count('silver')<4)return false;
  taken('silver',4);state.inventory.boots=1;reward('Leather sandals · Faster sprint');return true;
}

export function cancelStrike(){held=null;}

export function followTale(id){
  if(encounter||gesture||underground(state.z)||step()?.event==='escape'){
    tell('Finish the encounter or leave the hall first.');return false;
  }
  const d=state.deeds;
  if(id&&(!tales[id]||!eligible(tales[id],state)||d.thread||d.tales[id]))return false;
  d.thread=id;d.part=0;
  stopTravel();refreshNear();changed();save();return true;
}
