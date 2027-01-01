import {kiln,beginTrail,advanceTrail,beginMarks,tracesOfHome} from './footprints.js?v=20270101-saddle1';
import {freshLegend,restoreLegend,paths as training,renown,giftKey,gift,fittings,calls,temples,games,advanceLegends,settle,unveil,log,landmarks,mounted,secrets} from './legends.js?v=20270101-saddle1';
import {smithPosition,newIsles,shoreSites,crews,ports,rescue,aligned,shieldSpot,shieldNames,calling} from './coasts.js?v=20270101-saddle1';
import {voyages,sailingRoute} from './voyages.js?v=20270101-saddle1';
import {traces,road,crossing,shadows,questActor,inFamine} from './hymn.js?v=20270101-saddle1';
import {indoors,palace,doors,roomSites,courtSpot,siege} from './districts.js?v=20270101-saddle1';
import {setTerrainState,terrainOpen,height,portOpen} from './island.js?v=20270101-saddle1';
import {newReflections,actionAt,nextStop,touch,attention,speakWithJudah} from './judah.js?v=20270101-saddle1';
import {deep,depthSites,origin,swim,titles,tickDepth} from './depth.js?v=20270101-saddle1';
import {newReign,learn,onRoad,rainAt,ventures,incidents,testimony} from './reign.js?v=20270101-saddle1';
import {freshChart,survey,charted} from './survey.js?v=20270101-saddle1';
import {footing,ridgeAt,crossesRim} from './ridges.js?v=20270101-saddle1';
import {lampScene,marks as storiesInStone} from './lamps.js?v=20270101-saddle1';
import {inhabitants,homeSites,season} from './seasons.js?v=20270101-saddle1';
import {tales,eligible,award} from './tales.js?v=20270101-saddle1';
import {decisions} from './drama.js?v=20270101-saddle1';
import {makeWildlife,tickWildlife,animalKinds} from './animals.js?v=20270101-saddle1';
import './story.js?v=20270101-saddle1';
import {halls,hallAt,hallPosition,underground,fixtures,roomBarriers,newRooms,clues,lore} from './vaults.js?v=20270101-saddle1';
import {answer,winTrophy,inDanger,restoreKeepsakes} from './valor.js?v=20270101-saddle1';
import {trials,breakGuard,unleash,beginEncounter,tickEncounter,strikeEncounter} from './combat.js?v=20270101-saddle1';
import {shops,skyRing,places,nodes,spawn,goods,recipes,journey,docks,landAt,playerRadius,distance,walkable,solids,shore,activeResident,residentVisible,nearestPlace,exploration,passages,siteAvailable,vaultPattern,glyphs} from './island.js?v=20270101-saddle1';
const {chapters,figures}=window.CronusStory;
const newDeeds=()=>({legends:freshLegend(),chaptersWon:0,isles:newIsles(),traces:0,flame:0,wing:0,glimmer:0,lit:false,storm:false,harvest:false,echoes:0,...newRooms(),thought:newReflections(),reign:newReign(),chart:freshChart(),signed:[false,false,false],lamps:0,quality:{},answers:{},traits:{},discoveries:{},tales:{},history:[],seen:{},carvings:[null,null,null],vault:false,hunt:false,open:{}});
const range=2.75, regrow=55000;
// Only stable points update a player’s story. Replays and duels never replace the checkpoint.
let savedJourney=null;
const knownItems=Object.keys(goods);
const keys=new Set(), state={chapter:0,beat:0,actor:'kronos',x:spawn.x,z:spawn.z,inventory:{},depleted:{},angle:.43,zoom:1,paused:false,aboard:false,port:"main",intro:false,vitality:5,wildlife:[],edict:null,deeds:newDeeds()};
setTerrainState(state);
let route=[],intent=null, moving=false,facing=1,elapsed=0,savedAt=0,dirty=false,anim=0,actionEffect=null,nearest=null;
let hooks={},gesture=null,attackReady=0,invulnerableUntil=0,strike=null,powerReady=0,hiddenUntil=0,windUntil=0,chargeReady=0,rush=null;
let fieldCheckpoint=null;
let encounter=null, held=null, dodgeUntil=0, dodgeReady=0, counterUntil=0, jump=null;
let freeze=0, shake=0, velocity=0, heading={x:1,z:0};
const crowned=()=>state.chapter>0||state.beat>=4;
const hasTrophy=id=>!!state.deeds.legends.trophies?.[id];
const quality=id=>state.deeds.quality[id]||0;
export const maxHealth=()=>5+Number(!!state.deeds.legends?.seals[3])+(state.deeds.isles.forged==='clasp'?2:0)+(count('cloak')?2+(quality('cloak')?1:0):0)+(crowned()?1:0)+count('heart');
function resetMotion(){
  volley=null;alertTime=0;
  fieldCheckpoint=null;
  encounter=null; held=null; jump=null; rush=null; strike=null;
  freeze=shake=velocity=dodgeUntil=dodgeReady=counterUntil=attackReady=invulnerableUntil=0;
  keys.clear();
}
function stopTravel(){route=[];intent=null;}
export function dodge(){
  if(state.paused||state.aboard||gesture||state.deeds.reign.route||jump||elapsed<dodgeReady)return;
  stopTravel();
  held=null;
  if(inDanger(encounter,state))answer(encounter,'Perfect dodge');
  dodgeUntil=elapsed+.31;
  dodgeReady=elapsed+(hasTrophy('boar')?.8:1)*(state.deeds.legends.seals[4]?.72:1)*(state.deeds.reign.trim==='sea'?.46:quality('boots')===2?.57:.86);
  rush={...heading,until:elapsed+.18};
  hooks.cue?.('cloth');
}
export function leap(){
  if(state.paused||state.aboard||gesture||state.deeds.reign.route||jump||rush||footing(state.x,state.z)==='ladder')return;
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
    if(!walkable(x,z))return true;
    target.x=x;target.z=z;
  }
}
function impact(){
  freeze=.062;shake=.18;if(!encounter)hooks.cue?.('hammer');
}
function startFight(kind,p){
  stopTravel();
  const fight=beginEncounter(kind,{...p,id:kind==='boar'?'arena':step()?.place},state.difficulty);
  saveCheckpoint({kind:'battle',name:fight.name});
  encounter=fight;
  powerReady=0;
  if(kind==='typhon'){
    // Leave room for the wings and for the first dodge, independent of camera yaw.
    for(let i=0;i<12;i++){
      const angle=state.angle+i*Math.PI/6;
      const x=p.x+5.4*Math.sin(angle),z=p.z+5.4*Math.cos(angle);
      if(walkable(x,z)){Object.assign(state,{x,z});break;}
    }
  }else if(distance(state,p)<2){
    for(let i=0;i<12;i++){
      const x=p.x+2.6*Math.cos(i*Math.PI/6),z=p.z+2.6*Math.sin(i*Math.PI/6);
      if(walkable(x,z)){Object.assign(state,{x,z});break;}
    }
  }
  held=null;
  const d=state.deeds;
  if(kind==='typhon'){
    encounter.ward=d.answers.legacy==='shield';
    encounter.rescue=d.lots;
    encounter.bellows=d.isles.convoy||d.isles.saved[0]==='indigo';
    if(d.harvest){
      encounter.echo=true;encounter.max=encounter.hp=27;
      encounter.name='Storm echo';encounter.home.id='altar';
    }
  }
  if(kind==='kronos'){
    encounter.watch=signal();
    encounter.canal=d.answers.works==='canal';
    encounter.rescue=!!d.brothers?.hades;
  }
  encounter.ward||=kind==='ouranos'&&state.deeds.answers.promise==='guard';
  hooks.cue?.('thunder');
  changed();
}
function winFight(){
  const first=!hasTrophy(encounter.kind),prize=winTrophy(encounter,state.deeds,give);
  log(state,'Defeated '+encounter.name,first?2:0);state.deeds.legends.foes[encounter.kind]=true;
  earn('might','win-'+encounter.kind);
  hooks.cue?.('duel-win');
  if(encounter.kind==='boar'){
    encounter=null;
    state.deeds.hunt=true;
    state.inventory.crest=1;
    if(first)give('hide',2);
    reward(prize+(first?' · Charge through the wall with X':''));
    return;
  }
  if(encounter.kind==='kronos'){
    state.deeds.fallen=true;
    state.actor='zeus';
    hiddenUntil=0;
  }
  if(encounter.kind==='typhon'&&encounter.echo){
    encounter=null;state.deeds.echoes++;
    if(jump&&!walkable(state.x,state.z)){state.x=jump.x;state.z=jump.z;}
    jump=null;
    if(state.deeds.echoes===1)give('energy');
    state.vitality=maxHealth();
    reward(prize+(state.deeds.echoes===1?' · Storm vessel':' · Echo silenced'));
    return;
  }
  const current=step();
  encounter=null;
  state.vitality=Math.min(maxHealth()+(current.event==='sky'?1:0),state.vitality+1);
  advanceObjective(places[current.place],activeResident(current.place,state),current,prize);
}
const hasGifts=()=>state.chapter>4||state.chapter===4&&state.beat>=1;
const royalShelters=['grove','field','harbor','court'];
export const royalChoiceAvailable=()=>state.chapter===1&&state.beat===1&&palace(state.x,state.z)&&distance(state,courtSpot(state))<=range&&!state.edict;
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
export const powerName=()=>rescue(state)?'Still water':state.deeds.thread?null:state.actor==='demeter'?(state.deeds.harvest||step()?.event==='bloom'?'Bloom':step()?.event==='trace'?'Torchlight':null):state.actor==='hermes'?'Wing step':state.actor==='persephone'?(state.deeds.guardian&&state.deeds.harvest?'Blooming lantern':'Lantern'):state.actor==='rhea'&&!state.aboard?'Decoy':hasGifts()?{zeus:'Chain lightning',poseidon:state.aboard?'Following wind':'Surge',hades:'Vanish'}[state.actor]:null;
export const boat=()=>state.chapter>2||state.chapter===2&&state.beat>=3;
export function chooseDifficulty(id){
 if(!Object.hasOwn(trials,id)||encounter||state.replay)return;
 state.difficulty=id;changed();if(state.intro)save();
}
export function finishIntro(){state.intro=true;changed();save();}
function validInt(value,limit){return Number.isInteger(value)?Math.max(0,Math.min(limit,value)):0;}
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const step=()=>chapters[state.chapter].beats[state.beat];
function errand(){
 if(state.chapter!==7||state.beat!==3||state.deeds.thread||!state.deeds.answers.winter)return;
 return state.deeds.answers.winter==='bread'?
   {place:'fisher',label:'Share bread at the cove',why:'Carry the loaf to the fisher’s house above Trident Cove. Break it with the ferryman inside.',needs:{}}:
   {place:'house',label:'Open the baker’s oven',why:'Enter the baker’s house west of the fields. Join the baker at the work table to welcome the families.',needs:{}};
}
function familyCall(){
 if(state.chapter!==3||state.beat!==2||state.deeds.thread)return null;
 const joined=state.deeds.brothers||{};
 if(!joined.poseidon)return {...step(),place:'harbor',label:'Find Poseidon at Trident Cove',why:'He went to see the sea. Ask him for a passage west.'};
 if(!joined.hades)return {...step(),place:'altar',label:'Meet Hades at the Sky Altar',why:'Follow the sound beneath the stone. Ask Hades what he heard.'};
 return null;
}
const needsScale=()=>siteAvailable('dragon',state);
const needsTrial=()=>state.chapter===4&&state.beat===0&&!state.deeds.thread&&count('scale')&&!state.deeds.isles.trialWon;
const crossingGoal={place:'dragon',event:'dragon',actor:'zeus',needs:{},label:'Hunt the sea dragon',why:'Take the skiff to Dragon Strait. Evade the jaws, leap over white water and duck the spray. Cast the ship’s spear into the golden throat. Brontes needs a scale for your lightning.'};
export const destination=()=>errand()||familyCall()||(needsScale()&&crossingGoal)||(needsTrial()&&{...step(),label:'Face Brontes at the forge',why:'Bring your scale to the western forge. Prove you can wield the Cyclops’s hammer before you shape the thunderbolt.'})||(rescue(state)?{...step(),place:crews.find(id=>!state.deeds.isles.saved.includes(id))||crews[0]}:state.deeds.thread?tales[state.deeds.thread].stops[state.deeds.part]:journey[state.chapter][state.beat] || null);
export const atEnd=()=>!state.deeds.thread&&!step();
export const complete=()=>state.chapter===chapters.length-1&&atEnd();
export const partyOpen=()=>!state.deeds.isles.drum&&!state.deeds.thread&&(state.chapter===4||state.chapter===3&&atEnd()||state.deeds.harvest)&&encounter?.kind!=='typhon';
export const available=node=>!(state.depleted[node.id]>Date.now())&&(node.groveTree!=='shoot'||!!state.deeds.thought.planted);
export const count=id=>state.inventory[id]||0;
export const enough=needs=>Object.entries(needs).every(([id,n])=>count(id)>=n);
export function shortage(needs){return Object.entries(needs).filter(([id,n])=>count(id)<n).map(([id,n])=>(n-count(id))+' '+goods[id].name.toLowerCase()).join(', ');}
let volley=null,alertTime=0;
export function diversion(){
 return step()?.event==='escape'&&state.decoy?.lure?Math.max(0,hiddenUntil-elapsed):0;
}
export function getState(){return {...state,volley,alertTime,diversion:diversion(),inventory:{...state.inventory},depleted:{...state.depleted},moving,facing,anim,encounter,clock:elapsed,locals:inhabitants(state,elapsed),patrol:patrol(),shake,lift:jumpHeight()+(state.deeds.reign.route?.lift||0),dodging:elapsed<dodgeUntil,
  counter:elapsed<counterUntil,charging:held===null?0:clamp((elapsed-held)/.55,0,1),
  hurt:elapsed<invulnerableUntil,effect:actionEffect&&{...actionEffect,left:actionEffect.until-elapsed},near:contextAction(),veiled:elapsed<hiddenUntil,decoy:state.actor==='rhea'&&elapsed<hiddenUntil?state.decoy:null,powerWait:Math.max(0,powerReady-elapsed),strike:strike&&{...strike,t:Math.min(1,(elapsed-strike.start)/.3)},wildlife:state.wildlife.map(a=>({...a})),gesture:gesture&&{...gesture,t:((elapsed-gesture.start)/gesture.period)%1,progress:(elapsed-gesture.start)/gesture.period/gesture.repeats}};}
function setSolid(object,solid){
 const index=solids.indexOf(object);
 if(solid&&index<0)solids.push(object);
 if(!solid&&index>=0)solids.splice(index,1);
}
const ventureSolids=['tower','track','monument'].map(id=>{
  const {x,z}=places[id];
  return {id,x,z:z-(id==='track'?0:.96),r:id==='track'?.46:1.33};
});
const huntStand={x:places.arena.x,z:places.arena.z-2.15,r:1.02};
const beaconSolids=[
 ...['quench','springBowl','lanternHill','southLens','pouring'].map(id=>({...places[id],r:id==='pouring'?1.25:.96})),
 ...[-1,0,1].map(i=>({x:places.shields.x+2.65*i,z:places.shields.z-1.65,r:1})),{x:places.judah.x-.68,z:places.judah.z-.35,r:.62},{...places.well,r:1.33},{...places.lookout,z:places.lookout.z-2.5,r:.94},{x:17,z:123,r:1.3},{x:-2.6,z:112,r:1.05},{x:-13,z:119,r:1}];
let dungeonSolids=[];
function syncBarrier(){
 for(const o of dungeonSolids)setSolid(o,false);
 dungeonSolids=underground(state.z)?roomBarriers(state.deeds):[];
 solids.push(...dungeonSolids);
 setSolid(huntStand,!encounter&&siteAvailable('arena',state));
 for(const mark of beaconSolids)setSolid(mark,true);
 for(const id of Object.keys(shops))setSolid(places[id],true);
 for(const o of ventureSolids)setSolid(o,siteAvailable(o.id,state));
 for(const home of homeSites)setSolid(home,season(state)!=='earth');
 for(const rock of skyRing)setSolid(rock,!encounter&&!crowned()&&(!rock.thorn||state.beat<3));
 for(const [id,site] of passages)setSolid(site,siteAvailable(id,state)&&!state.deeds.open[id]);
}
function changed(){survey(state);syncBarrier();dirty=true;hooks.change?.(getState());}
function tell(text){hooks.notice?.(text);}
function saveCheckpoint(activity=null){
  dirty=true;
  return save(activity);
}
export function checkpointTrial(name){
  fieldCheckpoint=name?{kind:'trial',name}:null;
  saveCheckpoint();
}
export function resumeActivity(){return savedJourney?.interrupted;}
function save(activity=null){
  if(!dirty||state.replay||encounter||state.deeds.reign.route||jump)return;
  const outing=state.deeds.legends.outing;
  const interrupted=activity||fieldCheckpoint||(outing?{kind:'trail',name:outing.name}:null);
  savedJourney=structuredClone({interrupted,difficulty:state.difficulty,clock:elapsed,chapter:state.chapter,beat:state.beat,actor:state.actor,x:state.x,z:state.z,inventory:state.inventory,depleted:state.depleted,angle:state.angle,zoom:state.zoom,version:2,aboard:state.aboard,port:state.port,intro:state.intro,vitality:state.vitality,wildlife:state.wildlife,edict:state.edict,deeds:state.deeds});
  dirty=false;savedAt=elapsed;
  return hooks.checkpoint?.(savedJourney)!==false;
}
function restore(){
  const data=savedJourney?structuredClone(savedJourney):{};
  elapsed=Number.isFinite(data.clock)?data.clock:0;savedAt=elapsed;
  state.difficulty=Object.hasOwn(trials,data.difficulty)?data.difficulty:'classic';
  state.chapter=validInt(data.chapter,chapters.length-1);state.beat=validInt(data.beat,chapters[state.chapter].beats.length);
  state.actor=chapters[state.chapter].cast.includes(data.actor)?data.actor:chapters[state.chapter].cast[0];
  state.intro=data.version===2?!!data.intro:Number.isInteger(data.chapter);state.port=Object.hasOwn(docks,data.port)?data.port:'main';state.aboard=boat()&&data.aboard===true&&shore(data.x,data.z)<.005;
  if(data.version!==2){data.x*=1.5;data.z*=1.5;state.beat=([ [0,1,2,3],[0,2,3,3,3,3,3,4],[0,2,3,4],[0,1,2,3],[0,2,3,4,5,6],[0,1,2] ][state.chapter][data.beat])||0;}
  state.deeds=data.deeds??newDeeds();state.deeds.isles??=newIsles();delete state.deeds.isles.breaker;state.deeds.legends=restoreLegend(state.deeds.legends);restoreKeepsakes(state);
  state.z=data.z??spawn.z;chargeReady=0;rush=null;
  syncBarrier();
  const islandSave=state.aboard||Number.isFinite(data.x)&&Number.isFinite(data.z)&&walkable(data.x,data.z);
  // A checkpoint beside an old staircase may now be inside its parapet.
  const landing=Number.isFinite(data.x)&&palace(data.x,data.z)?{x:0,z:290}:spawn;
  state.x=islandSave?data.x:landing.x;state.z=islandSave?data.z:landing.z;
  // A skiff saved off the old shore may now be inland.
  if(boat()&&data.aboard===true&&!state.aboard&&landAt(data.x,data.z)==='west'){
    Object.assign(state,docks.west.water);state.aboard=true;state.port='west';state.deeds.moor=null;
  }
  const oldMoor=state.deeds.moor;
  if(oldMoor?.port==='west'&&oldMoor.water&&shore(oldMoor.water.x,oldMoor.water.z)>.004)state.deeds.moor=null;
  state.inventory=Object.fromEntries(knownItems.map(item=>[item,validInt(data.inventory?.[item],99999)]));
  state.depleted=Object.fromEntries(nodes.filter(n=>Number.isFinite(data.depleted?.[n.id])&&data.depleted[n.id]>Date.now()).map(n=>[n.id,Math.min(Date.now()+regrow,data.depleted[n.id])]));
  if(inFamine(state))for(const n of nodes)if(n.item==='grain')state.depleted[n.id]=Infinity;
  state.edict=data.edict??null;powerReady=0;hiddenUntil=0;windUntil=0;
  state.wildlife=makeWildlife(data.wildlife);state.vitality=Number.isFinite(data.vitality)?clamp(data.vitality,1,maxHealth()):maxHealth();
  state.angle=Number.isFinite(data.angle)?data.angle:.43;state.zoom=Number.isFinite(data.zoom)?clamp(data.zoom,.7,1.35):1;
}
const voyage=voyages(state,{
  clock:()=>elapsed,notice:tell,cue:k=>hooks.cue?.(k),
  save:()=>{refreshNear();changed();save();},
  rest:()=>{state.vitality=maxHealth();powerReady=chargeReady=state.deeds.reign.ready=0;},
  work:(...args)=>hooks.challengeByHand(...args),
  select:(...args)=>hooks.prompt(...args),remember:(...args)=>hooks.memory(...args),
  reveal:r=>survey(state,r),award:earn,ready:give,
  travel:()=>!gesture&&!encounter&&!state.deeds.reign.route&&!state.deeds.thought.waiting&&!crossing(state)&&!indoors(state.z)&&!underground(state.z),
  finish:()=>{
    state.aboard=false;state.port='main';state.actor='zeus';state.vitality=maxHealth();
    resetMotion();stopTravel();powerReady=0;
    relocate({x:places.altar.x,z:places.altar.z+4});
    advanceObjective(places.altar,{sprite:'poseidon'},step());
  }
});
export function hitShield(i){
 const d=state.deeds.isles;
 if(!d.drum||state.paused)return false;
 if(i==='nearest'){
   i=d.drum.carried!=null?'rack':[0,1,2].sort((a,b)=>distance(state,shieldSpot(a))-distance(state,shieldSpot(b)))[0];
 }
 if(i==='guide'||i==='listen'||i==='leave'){
   stopTravel();return voyage.strike(i);
 }
 if(calling(d,elapsed)){tell('Watch and listen for the whole call.');return false;}
 if(i==='rack'&&d.drum.carried==null){tell('Pick up a shield first.');return false;}
 if(i!=='rack'&&![0,1,2].includes(i))return false;
 const p=shieldSpot(i);
 return goTo(p,p);
}
export const ferryPorts=()=>voyage.ferryPorts();
export function ferry(id){
  if(!ferryPorts().includes(id))return false;
  const prev=state.port;
  keys.clear();state.port=id;
  if(!relocate(docks[id].land)){state.port=prev;return false;}
  state.deeds.moor=null;hooks.cue?.('creak');reward('Passage with the pilot · '+ports[id]);return true;
}
export function saveNow(){return !state.replay&&!!saveCheckpoint();}
export function loadJourney(data){
 if(data&&data.version!==2)throw Error('Unknown journey');
 savedJourney=data||null;
 resetMotion();stopTravel();gesture=actionEffect=nearest=null;
 state.replay=false;state.decoy=null;state.paused=false;moving=false;heading={x:1,z:0};
 restore();refreshNear();changed();
}
export function start(callbacks,data){
  savedJourney=data||null;hooks=callbacks;restore();refreshNear();changed();
  window.addEventListener('pagehide',()=>save());
  window.addEventListener('blur',()=>{held=null;keys.clear();save();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){held=null;keys.clear();save();}});
}
export function pause(value,persist=true){
 state.paused=value;held=null;keys.clear();moving=false;
 if(value){shake=0;velocity=0;freeze=0;if(persist)save();}
}
export function enterDialogue(){
 stopTravel();rush=null;strike=null;
 if(jump&&!walkable(state.x,state.z)){state.x=jump.x;state.z=jump.z;}
 jump=null;
 pause(true);
}
export function keyMove(key,pressed){if(key==='attack'){
    if(pressed&&!state.paused){if(held===null&&elapsed>=attackReady)held=elapsed;}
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
  if(!partyOpen())return;
  const id=chapters[state.chapter].cast[index];if(!id||state.actor===id)return;
  if(encounter?.kind==='kronos'&&id!=='zeus'&&id===neededBrother())powerReady=0;
  held=null;state.actor=id;hiddenUntil=0;rush=null;changed();refreshNear();save();tell(figures[id].name+' leads the way.');
}
// Shipping supplies is explicit. Saved kingdoms never write into story progress.
export function cargo(){
 if(!complete()||state.replay||encounter||gesture||state.deeds.reign.route||state.aboard||indoors(state.z)||underground(state.z))return null;
 const items=Object.fromEntries(['wood','flint','grain','clay'].filter(k=>count(k)>0).map(k=>[k,count(k)]));
 return Object.keys(items).length?{items,count:Object.values(items).reduce((a,b)=>a+b,0)}:null;
}
export function sendCargo(items){
 const boat=cargo();
 if(!boat||Object.keys(items).some(k=>boat.items[k]!==items[k]))return false;
 for(const [k,n] of Object.entries(boat.items))taken(k,n);
 changed();save();return true;
}
export function restart(){
  elapsed=savedAt=0;savedJourney=null;
  Object.assign(state,{difficulty:'classic',chapter:0,beat:0,actor:'kronos',x:spawn.x,z:spawn.z,inventory:{},depleted:{},angle:.43,zoom:1,intro:false,aboard:false,port:"main"});gesture=null;resetMotion();state.deeds=newDeeds();rush=null;chargeReady=0;syncBarrier();state.wildlife=makeWildlife();state.vitality=5;state.edict=null;powerReady=0;hiddenUntil=0;windUntil=0;strike=null;attackReady=0;invulnerableUntil=0;
  route=[];intent=null;actionEffect=null;moving=false;keys.clear();refreshNear();changed();save();
}
function taken(id,n){state.inventory[id]=count(id)-n;}
export const unique=id=>['boots','cloak','seal','vessel','line','repair','bundle'].includes(id);
export const owned=id=>unique(id)&&(count(id)>0||['line','repair','bundle'].includes(id)&&Object.hasOwn(state.deeds.quality,id));
export function craft(id){
 const recipe=recipes[id];
 if(!recipe||state.paused)return false;
 if(state.aboard||gesture||encounter||jump||rush||state.deeds.reign.route||underground(state.z)){
   tell('Find steady ground on the island to work.');return false;
 }
 if(owned(id)){tell('Already made on this journey.');return false;}
 if(!enough(recipe.cost)){tell('Still needed · '+shortage(recipe.cost));return false;}
 if(['repair','cloak','boots','vessel','seal'].includes(id)){
   const station=places[recipe.station];
   const hosted=indoors(state.z)&&doors[state.deeds.reign.house]?.station===recipe.station;
   if(!hosted&&distance(state,station)>range+.05&&!(id==='repair'&&distance(state,places.boatyard)<=range+.05)){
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
   if(grade===2)earn('wisdom','master-'+id);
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

function fortified(){
 return siege(state)&&!state.deeds.thread&&state.deeds.answers.works==='wall'&&!state.deeds.reign.breach;
}
function enterBuilding(id,follow=false){
 const r=state.deeds.reign;
 if(id==='court'&&fortified()){
   tell('Barred gate · Lead with Zeus and release two charged strikes at the hinges.');return;
 }
 r.house=id;
 r.threadCourt=!!state.deeds.thread&&destination()?.place==='court';
 keys.clear();hooks.cue?.('creak');
 if(doors[id]){
   relocate({x:103,z:264});
   if(errand()?.place===id){
     tell(errand().label+' · Approach the work table');
     if(follow)walkInside('work');
   }else tell(doors[id].name+' · Work inside or leave by the south door');
   return;
 }
 relocate(id==='sideGate'?{x:-32,z:265}:{x:0,z:290});
 const goal=roomSites(state).find(p=>p.key==='court');
 tell(goal?goal.title+' · Follow the gold paving':'Titan Palace · The throne hall lies north');
 if(goal&&follow)goTo(goal,goal);
}
export function walkInside(key){
 const site=roomSites(state).find(p=>p.key===key);
 return !!site&&goTo(site,site);
}
function leaveBuilding(side){
 const r=state.deeds.reign,p=places[side?'sideGate':doors[r.house]?r.house:'court'];
 r.house=null;keys.clear();relocate({x:p.x,z:p.z+1.1});hooks.cue?.('creak');
}
function inRoom(target){
 const r=state.deeds.reign,p=roomSites(state).find(o=>o.key===target.key);
 if(!p||distance(state,p)>range+.05)return;
 stopTravel();
 if(p.key==='out'||p.key==='side'){leaveBuilding(p.key==='side');return;}
 if(p.words)return witness(p.sprite,p.words);
 if(p.key==='court'){
   const dest=destination();
   if(dest?.place!=='court')return;
   return storyAt('court',p);
 }
 if(p.key==='work'){
   const door=doors[r.house];
   if(errand()?.place===door.id){
     if(state.deeds.answers.winter==='bread')give('rations',4);
     else give('heart');
     state.vitality=maxHealth();
     leaveBuilding(false);
     return advanceObjective(places[door.id],{sprite:door.sprite},step());
   }
   if(door.station)return hooks.station?.(places[door.station]);
   if(door.id==='mill'){
     if(!r.chambers.fall)return witness('baker','Dry as dust. The millrace is blocked inside the waterfall. Go round the west side of the pool.');
     if(!count('grain'))return tell('Bring a sheaf of barley to grind.');
     taken('grain',1);give('rations',2);return reward('Fresh travel bread · Two rations');
   }
   if(door.id==='nets'&&r.swing)return witness('ferryman','I left the return line fastened. I can take the short way to my nets again.');
   const words={
     granary:state.deeds.vault?'The seal is broken. We have barley to sow again.':'We saved seed in the vault. The shepherd, mason and boatman each knew a sign.',
     pen:r.resolved.herd==='help'?'See the red cord? She’s back with her mother.':'The first mark is the goat from our pen. Look beside the orchard.',
     mason:'I stamp a crescent on every block. My mark comes second, after the goat.',
     quarryStore:r.resolved.landslip==='help'?'The wheels can turn on the north road again.':'The carts cannot get past the fall of stone north of the forge.',
     nets:'The rope in the gorge is still there. My brother is on the far bank.',
     fisher:'See the ship carved into the prow? It closes the seal after the crescent.',
     jars:r.bridge?'The cart is back. Pick up a jar at the field market.':'I carry one jar at a time over the high path. My whole cart waits for the bridge.'
   };
   if(['fisher','house'].includes(door.id)&&!r.chambers[door.id]){
     r.chambers[door.id]=true;give('rations',2);reward('A place at the table · Two rations');
   }
   return witness(door.sprite,words[door.id]||(r.resolved.camp==='help'?'We sleep here now. The lamp still burns by the door.':'The first loaf goes to the people who keep the oven warm.'));
 }
 const a=state.deeds.answers;
 const lines={
   kitchen:['baker',state.edict==='keep'?'A guard counts every measure of meal. I count the mouths.':'The first loaf of the morning goes to the upper street.'],
   bins:['baker',state.deeds.vault?'The village sent a jar of seed. We can plant in spring.':'Turn a bowl upside down. That’s how much came back from the upper street.'],
   family:['rhea',state.chapter>=2?'I still set their places. Habit is such a patient thing.':'He made that little bench himself. He says the children can paint it.'],
   porch:['rhea','From between the carved women I can see the sails at Trident Cove.'],
   gallery:['herald',a.works==='wall'?'The watchmen have come home for supper. The last stones are set.':a.works==='canal'?'A child is filling a cup at the fountain. She used to carry it up from the valley.':'Down there the cart road bends through the barley.'],
   throne:['herald',state.deeds.fallen?'The dust has settled. Nobody has taken his seat.':'Even the king’s chair is worn smooth by waiting.']
 };
 witness(...lines[p.key]);
}

function refreshNear(){
  if(indoors(state.z)){
    state.deeds.reign.threadCourt=!!state.deeds.thread&&destination()?.place==='court';
    nearest=encounter?null:roomSites(state).filter(o=>distance(state,o)<range).sort((a,b)=>distance(state,a)-distance(state,b))[0]||null;
    return;
  }
  if(encounter){nearest=null;return;}
  if(deep(state.z)){nearest=depthSites(state.deeds.reign).filter(p=>distance(state,p)<range).sort((a,b)=>distance(state,a)-distance(state,b))[0];return;}
  if(underground(state.z)){nearest=roomTarget();return;}
  const target=destination();const candidates=[];
  if(target?.event==='trace'&&distance(state,traces[state.deeds.traces])<=2.25)candidates.push({id:'trace',kind:'trace',dist:0,priority:-1});
  if(rescue(state)){
    const id=crews.find(k=>!state.deeds.isles.saved.includes(k)&&distance(state,places[k])<3.8);
    nearest=id?{kind:'place',id}:null;return;
  }
  if(state.aboard&&needsScale()&&distance(state,places.dragon)<5){
    nearest={kind:'place',id:'dragon'};return;
  }
  if(boat()&&!state.deeds.isles.drum){
    const moor=state.deeds.moor;
    if(state.aboard){
      const landing=beach();
      if(landing)candidates.push({kind:'beach',id:'sand',dist:0,priority:.6});
    }else if(moor&&distance(state,moor.land)<2.6)candidates.push({kind:'beach',id:'sand',dist:0,priority:.45});
  }
  if(boat())for(const [id,d] of Object.entries(docks)){if(!portOpen(id,state))continue;const dist=distance(state,state.aboard?d.water:d.land);if((state.aboard||state.port===id||portOpen('cove',state)&&['cove','main'].includes(id)&&['main','cove'].includes(state.port))&&dist<3.9)candidates.push({kind:"dock",id,dist,priority:.5});}
  if(!state.aboard)for(const [id,p] of Object.entries(places)){
    const dist=distance(state,p);if((id==='court'||p.site&&siteAvailable(id,state)||residentVisible(id,state)||target?.place===id)&&dist<=range)candidates.push({kind:'place',id,dist,priority:target?.place===id?0:p.reflection?.35:p.venture?.65:2});
  }
  if(!state.aboard&&state.port==='west'&&distance(state,places.smithy)>range&&distance(state,smithPosition(elapsed))<2.65)
    candidates.push({kind:'guide',id:'walksmith',dist:0,priority:1.6});
  if(!state.aboard)for(const n of nodes){
    const dist=distance(state,n);if(dist<=range&&available(n))candidates.push({kind:'node',id:n.id,dist,priority:state.chapter===0&&state.beat===1&&!count('line')&&!count(n.item)&&recipes.line.cost[n.item]?-.1:1});
  }
  if(!state.aboard)for(const a of state.wildlife){const dist=distance(a,state);if(a.hp>0&&a.kind!=='bird'&&dist<=range)candidates.push({kind:'animal',id:a.id,dist,priority:.8});}
  for(const p of inhabitants(state,elapsed)){
    const dist=distance(state,p);
    if(dist<2.65)candidates.push({kind:'villager',id:p.id,dist,priority:p.grievance?.18:1.8});
  }
  for(const p of landmarks({...state,clock:elapsed}))if(distance(state,p)<2.4&&!state.deeds.legends.outing)candidates.push({...p,dist:distance(state,p),priority:.71});
  candidates.sort((a,b)=>a.priority-b.priority||a.dist-b.dist);
  const next=candidates[0]||null;
  if(next?.id!==nearest?.id){nearest=next;hooks.near?.(next);}else nearest=next;
}
// Only the contextual key/button dismounts. Explicit map targets keep their own actions.
const dismount={kind:'dismount',id:'dismount'};
function contextAction(){
  return !encounter&&!gesture&&!state.deeds.isles.drum&&mounted(state)?dismount:nearest;
}
export function actionLabel(target=contextAction()){
  if(target===dismount)return 'Dismount';
  if(!target)return 'Explore';
  if(target.kind==='guide')return 'Meet Brontes at the anvil';
  if(target.kind==='legend')return target.name;
  if(target.kind==='bronze')return target.slot==='rack'?'Hang the shield':'Lift '+shieldNames[target.slot]+' shield';
  if(shoreSites[target.id]){
    const d=state.deeds.isles;
    if(target.id==='quench'&&d.forged)return 'Recast the fitting';
    if(target.id==='shields'&&d.drum)return 'Hear it again';
    if(target.id==='lanternHill'&&aligned(d,0))return 'Hill lamp aligned';
    if(target.id==='southLens'&&d.pilot)return 'Ask about passage';
    return shoreSites[target.id][4];
  }
  if(target.kind==='trace')return 'Examine by torchlight';
  if(target.kind==='interior')return target.key==='work'&&errand()&&state.deeds.reign.house===errand().place?errand().label:target.title;
  if(target.id==='harbor'&&step()?.event==='escape'&&!diversion())return 'Leave a decoy first · V';
  if(target.id==='gates'&&complete()&&!state.deeds.thread)return 'Cerberus · Guardian rematch';
  if(target.id==='altar'&&complete())return 'Challenge the storm echo';
  if(target.id==='court')return fortified()?'Break the hinges · Hold Strike':'Enter the palace';
  if(places[target.id]?.door)return 'Enter '+places[target.id].name;
  if(target.kind==='villager'){
    const p=inhabitants(state,elapsed).find(p=>p.id===target.id);
    return (p?.grievance?'Make peace with ':'Talk to ')+(p?.name||'islander');
  }
  if(places[target.id]?.reflection)return actionAt(target.id,state.deeds.thought);
  if(ventures[target.id])return ventureLabel(target.id);
  if(target.id==='vault')return state.deeds.vault?'Enter the counting house':'Match the three seals';
  if(target.id==='arena')return state.deeds.hunt?'Practise against the boar':'Challenge the Bronze Boar';
  if(target.kind==='inside'||target.kind==='room')return target.title;
  if(target.id==='brittle')return state.deeds.open.brittle?'Climb to the quarry':count('crest')?'Break through · Bronze charge':'Find the Bronze Boar';
  if(target.id==='forge'&&state.deeds.open.brittle&&destination()?.place!=='forge')return 'Descend to the boar ring';
  if(target.id==='well')return state.deeds.rooms.tide?'Drink from the cistern':'Inspect dry cistern';
  if(target.id==='lookout')return 'Survey the coast';
  if(places[target.id]?.need)return 'Take the '+places[target.id].name.toLowerCase();
  if(target.id==='thorn')return 'Hold Strike to cut';
  if(target.kind==='animal'){const a=state.wildlife.find(a=>a.id===target.id);return 'Strike '+animalKinds[a.kind].name.toLowerCase()+' · '+a.hp+' health';}
  if(target.kind==='beach')return state.aboard?'Land on the beach':'Launch from the beach';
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
export function neededBrother(){
 if(encounter?.kind!=='kronos'||encounter.breached)return 'zeus';
 return ['','zeus','poseidon','hades'][encounter.phase];
}
export function swapBrother(cycle=false){
 if(!encounter||!partyOpen()||state.paused)return;
 const cast=chapters[state.chapter].cast;
 const next=neededBrother();
 if(!cycle&&encounter.kind==='kronos'){
   if(next!==state.actor)selectActor(cast.indexOf(next));
   else if(next!=='zeus')usePower();
   else tell('Zeus leads · Tab to cycle · F at two Valor');
   return;
 }
 selectActor((cast.indexOf(state.actor)+1)%cast.length);
}
export function canFinish(){
 const b=encounter;
 if(!b||b.valor<2||b.mode==='arrival'||b.mode==='feint')return false;
 if(b.kind==='kronos'&&b.phase>1&&(!b.breached||b.mode!=='exposed'))return false;
 return !['kronos','typhon'].includes(b.kind)||state.actor==='zeus';
}
export function fightHint(){
 const b=encounter;
 if(!b)return '';
 if(canFinish())return 'F · Spend two Valor to stagger and strike';
 if(b.kind==='kronos'){
   const next=neededBrother();
   if(next!==state.actor)return (next==='zeus'?'Guard open':next==='poseidon'?'Bronze guard':'Eclipse')+' · E to switch to '+figures[next].name;
   if(next!=='zeus')return distance(state,b)>6?'Move closer to Cronus':!['warning','exposed'].includes(b.mode)?'Wait for the windup · Keep '+figures[next].name+' ready':'E or V now · '+(next==='poseidon'?'Surge':'Vanish')+' to break his guard';
 }
 return '';
}
export function finisher(){
  if(!encounter||state.paused||encounter.valor<2)return false;
  if(!unleash(encounter,state)){
    tell(encounter.mode==='arrival'||encounter.mode==='feint'?'Wait for the next tell':state.actor!=='zeus'?'Switch to Zeus':'Break the king’s guard first');
    return false;
  }
  held=null;stopTravel();counterUntil=0;attackReady=elapsed+.16;
  strike={kind:state.actor==='zeus'?'chain':'surge',x:state.x,z:state.z,start:elapsed,targets:[{x:encounter.x,z:encounter.z}]};
  impact();hooks.cue?.('duel-bolt');
  if(!encounter.hp)winFight();else changed();
  return true;
}
// Find a gently sloping, unobstructed patch on this coast. Never teleport across a rocky headland.
function beach(){
 if(!state.aboard||rescue(state)||shore(state.x,state.z)<-.12)return null;
 for(let r=.6;r<=6.1;r+=.45)for(let i=0;i<24;i++){
   const x=state.x+Math.sin(i*Math.PI/12)*r,z=state.z+Math.cos(i*Math.PI/12)*r;
   const edge=shore(x,z);
   if(edge<=.036||edge>.082||!walkable(x,z)||height(x,z)>1.45)continue;
   const port=landAt(x,z);
   if(!docks[port]||!portOpen(port,state))continue;
   if([.25,.5,.75].some(t=>shore(state.x+(x-state.x)*t,state.z+(z-state.z)*t)>.036))continue;
   return {port,land:{x,z},water:{x:state.x,z:state.z}};
 }
 return null;
}
export function interact(target=contextAction()){
  if(encounter)return swapBrother();
  if(!state.paused&&target?.id==='dragon'&&needsScale()&&state.aboard&&distance(state,places.dragon)<5)return meetDragon();
  if(state.paused||gesture||!target||rush)return;
  if(target===dismount){
    stopTravel();
    return legend('ride','');
  }
  if(target.kind==='guide')return walkToPlace('smithy');
  if(target.kind==='bronze'){
    if(state.deeds.isles.drum&&distance(state,shieldSpot(target.slot))<.52)voyage.strike(target.slot);
    return;
  }
  if(rescue(state)){usePower();return;}
  if(state.deeds.reign.route){const p=state.deeds.reign.route;if(p.swing&&!p.assist)p.release=(elapsed-p.start)/p.duration;return;}
  if(target.kind==='trace'&&destination()?.event==='trace'){usePower();return;}
  if(indoors(state.z)){inRoom(target);return;}
  if(deep(state.z)){inside(target);return;}
  if(underground(state.z)){interactRoom();return;}
  if(target.kind==='legend'){legend('visit',target.id);return;}
  if(target.kind==='villager'){
    const villager=inhabitants(state,elapsed).find(p=>p.id===target.id);
    if(villager?.grievance&&distance(villager,state)<=3){
      const key=villager.grievance,stores=key==='stores',item=stores?'provisions':'silver',n=stores?2:4;
      hooks.prompt(villager.sprite,stores?'The king’s ships are full. Our children went to bed hungry. Give us enough for tonight.':
        'That silver should have gone to the families who lost their living. Give it back and we’ll put down the stones.',
        [stores?'Share two provisions':'Return four silver','Refuse'],answer=>{
          if(answer)return;
          if(count(item)<n)return tell('Bring '+n+' '+item+' to make peace.');
          taken(item,n);(state.deeds.amends??={})[key]=true;volley=null;
          reward('The stones fall silent · Peace with '+villager.name);
        });
      return;
    }
    if(villager&&distance(villager,state)<=3){state.deeds.legends.visits[target.id.at(-1)]=true;dirty=true;hooks.dialogue?.(villager);}
    return;
  }
  if(target.id==='thorn'){tell('Hold Strike or Space until the gold ring fills, then release.');return;}
  if(target.kind==='animal'){attack(target.id);return;}
  if(target.kind==='beach'){
    const moor=state.aboard?beach():state.deeds.moor;
    if(!moor||!boat()||!state.aboard&&distance(state,moor.land)>2.7)return;
    state.aboard=!state.aboard;state.port=moor.port;
    Object.assign(state,state.aboard?moor.water:moor.land);
    state.deeds.moor=state.aboard?null:moor;
    state.deeds.isles.visited[moor.port]=true;
    state.deeds.isles.hot=null;
    stopTravel();refreshNear();changed();save();hooks.cue?.('creak');
    tell(state.aboard?'Under sail':'Beached · E beside the skiff to sail again');return;
  }
  if(target.kind==='dock'){const d=docks[target.id];if(!portOpen(target.id,state)||!boat()||distance(state,state.aboard?d.water:d.land)>4)return;state.deeds.moor=null;state.aboard=!state.aboard;state.port=target.id;
    const islands=state.deeds.isles;
    if(!state.aboard)islands.visited[target.id]=true;
    islands.drum=islands.hot=null;Object.assign(state,state.aboard?d.water:d.land);route=[];intent=null;refreshNear();changed();save();tell(state.aboard?'Choose a sea route on Map or steer over open water.':(ports[state.port]||'Cove')+' · Skiff moored');return;}if(state.aboard)return;
  if(target.kind==='node'){
    const n=nodes.find(v=>v.id===target.id);if(!n||distance(n,state)>range+.05)return;
    if(!available(n)){tell('This patch is growing back.');return;}
    if(n.item==='grain'&&state.chapter===0&&state.beat<2){tell('Receive Gaia’s sickle first.');return;}beginGather(n);return;
  }
  const p=places[target.id];if(!p||distance(p,state)>range+.05)return;
  if(target.id==='brittle'&&!state.deeds.open.brittle&&count('crest')&&!target.follow){bronzeCharge();return;}
  if(state.deeds.open.brittle&&(target.id==='brittle'||target.id==='forge'&&destination()?.place!=='forge')){
    const arriving=target.id==='brittle'?places.forge:places.brittle;
    relocate(arriving);hooks.cue?.('creak');tell('Quarry passage · '+arriving.name);return;
  }
  if(target.id==='court'||target.id==='sideGate'||p.door)return enterBuilding(target.id,!!target.follow);
  if(p.landmark){
    if(p.need){
      if(!state.deeds.rooms[p.need])return;
      const to=target.id==='nightGate'?'nightGrove':'nightGate';
      relocate({...places[to],z:places[to].z+1.72});hooks.cue?.('cloth');tell('The dark road · '+(to==='nightGrove'?'Gaia’s Grove':'Watch Gate'));
    }else if(target.id==='well'){
      if(!state.deeds.rooms.tide){tell('The cistern is dry. The old sea passage runs east to Tide Cave.');return;}
      state.vitality=maxHealth();powerReady=0;hooks.cue?.('craft');changed();save();
      tell('Fresh water · Health restored and power ready');
    }else{
      const inlet=places.tide;
      survey({...state,x:inlet.x,z:inlet.z},13);survey(state,27);changed();save();
      hooks.cue?.('story');tell('Follow the swallows · Tide Cave and the inlet are now on your chart.');
    }
    return;
  }
  if(p.shoreSite){
    if(!siteAvailable(target.id,state))return;
    if(target.id==='shields'&&!state.deeds.isles.bronze&&!state.deeds.isles.drum){
      keys.clear();held=null;state.angle=0;
      relocate({x:p.x-3.9,z:p.z+1.3});
    }
    voyage.visit(target.id);return;
  }
  if(p.lamp){visitLamp(target.id);return;}
  if(p.work){
    const id=target.recipe||p.work.find(k=>destination()?.needs[k]&&!count(k))||p.work.find(k=>!owned(k)&&enough(recipes[k].cost));
    if(id)craft(id);else hooks.station?.(p);
    return;
  }
  if(p.reflection){
    if(!siteAvailable(target.id,state))return;
    stopTravel();
    const j=state.deeds.thought;
    if(target.id==='judah'&&!j.waiting){
      speakWithJudah(j,state.actor,hooks.reflect,()=>{
        changed();refreshNear();save();
      });
    }else if(target.id===nextStop(j)||j.waiting){
      const notice=touch(j,j.waiting?'stillness':target.id,elapsed);
      if(j.waiting){
        const seat=places.stillness;
        if(walkable(seat.x,seat.z)){state.x=seat.x;state.z=seat.z;}
        facing=-1;keys.clear();jump=null;held=null;
      }
      if(notice){
        hooks.cue?.(target.id==='cairn'?'stone':target.id==='stillness'?'cloth':'clay');
        j.interact=elapsed;changed();refreshNear();save();tell(notice);
      }
    }
    return;
  }
  if(p.venture){if(siteAvailable(target.id,state))visitVenture(target.id);return;}
  if(target.id==='vault'&&state.deeds.vault){enterDepth('vault');return;}
  if(p.site){inspectSite(target.id);return;}
  return storyAt(target.id,p);
}
function storyAt(id,p){
  const target={id},dest=destination(),current=step(),who=activeResident(id,state);
  if(id==='smithy'&&needsScale()){
    hooks.prompt('cyclops','Ordinary bronze splits when the current enters it. Bring me a scale from the dragon east of here. The ship has a spear under the forward bench.',['Return to Dragon Strait'],()=>walkToPlace('dragon'));return;
  }
  if(familyCall()&&['harbor','altar'].includes(id)){
    const sea=id==='harbor',brother=sea?'poseidon':'hades',joined=state.deeds.brothers??={};
    if(joined[brother])return;
    hooks.prompt(brother,sea?
      'I had never seen a horizon. I stood here until I could tell a sail from a gull. Give me the tiller, Zeus. I can get us past those rocks to the smiths.':
      'I put my ear to the stone. A hand knocked twice, then a dozen more answered. I know what it costs to wait for someone outside to listen. Will we go back for them?',
      [sea?'Take the tiller. Meet us in the fields.':'We go together. Meet me in the fields.','Give me a moment'],choice=>{
       if(choice||!familyCall())return;
       joined[brother]=true;hooks.cue?.('relic');changed();refreshNear();save();
       tell(sea?'Poseidon joins · Faster sailing':'Hades joins · One rescue against Cronus');
      });
    return;
  }
  if(id==='gates'&&complete()&&!state.deeds.thread&&!state.replay){
    return meetHound(p,who,null,true);
  }
  if(id==='altar'&&complete()){
    const run=state.deeds;
    hooks.prompt('gaia','The mountain remembers the shape of his voice. Will you answer it again? The first victory wins a vessel that quickens your powers.',
      ['Fight as Zeus','Let the mountain sleep'],choice=>{
        if(choice!==0||state.deeds!==run||!complete()||distance(state,p)>range+.1)return;
        state.actor='zeus';hiddenUntil=0;strike=null;state.vitality=maxHealth();startFight('typhon',p);
      });
    return;
  }
  if(!dest||dest.place!==target.id){hooks.dialogue?.(who);return;}
  if(state.deeds.thread){
    if(!enough(dest.needs)){hooks.missing?.(dest.needs);return;}
    const d=state.deeds,id=d.thread,t=tales[id];
    for(const [key,n] of Object.entries(dest.needs))taken(key,n);
    d.discoveries[dest.place]=true;
    const finished=++d.part===t.stops.length;
    if(finished){
      if(!d.tales[id]) award(id,state.inventory);
      earn('influence','tale-'+id);d.tales[id]=true;
      d.thread=null;d.part=0;
      state.vitality=maxHealth();
    }
    changed();refreshNear();save();hooks.memory(dest.play(),finished?t.reward:null);
    return;
  }
  if(current.event==='trace'||current.event==='bloom'){usePower();return;}
  if(current.event==='lantern'&&state.deeds.guardian)return advanceObjective(p,who,current);
  if(current.event==='lantern'&&!state.deeds.gatePhase&&(!state.deeds.lit||state.deeds.flame<=elapsed)){
    tell(state.deeds.lit?'Relight your lantern · V':'Light the lantern on the Cinder Path first · V');return;
  }
  if(current.actor&&current.actor!==state.actor){hooks.switcher?.(current.actor);return;}
  if(['bolt','tide','shade'].includes(current.event)){
    tell('Use '+powerName()+' here · V');return;
  }
  if(current.encounter){startFight(current.encounter,p);return;}
  if(!enough(dest.needs)){hooks.missing?.(dest.needs);return;}
  if(current.event==='escape'&&!diversion()){tell('The ferryman is watched · Use Decoy (V) away from the pier, then return');return;}
  const puzzle=state.chapter===3&&state.beat===0?'water':current.event==='stones'?'lamps':null;
  if(puzzle){
    return hooks.challengeByHand(puzzle,()=>{
      if(step()!==current||distance(p,state)>range+.05||!enough(dest.needs))return;
      (state.deeds.riddles??={})[puzzle]=true;
      advanceObjective(p,who,current);
    });
  }
  if(current.event==='lantern')return meetHound(p,who,current,false);
  if(current.forge){
    if(needsTrial())return meetSmith(p,current);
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
const turningPoints={'5.0':'legacy','7.3':'winter','0.0':'promise','1.1':'stores','1.2':'omen','2.3':'message','3.2':'command','4.6':'farewell'};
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
function advanceObjective(p,who,current,battlePrize=''){
  const a=state.deeds.answers;
  let key=turningPoints[state.chapter+'.'+state.beat];
  if(key==='stores'&&a.stores)key=!a.works?'works':'guard';
  if(decisions[key]&&!state.deeds.answers[key]){
    const run=state.deeds;
    hooks.decision(key,answer=>{
      if(step()!==current||state.deeds!==run||run.answers[key]||!Object.hasOwn(decisions[key].options,answer))return;
      if(key==='stores')royalChoice(answer);
      else record(key,answer);
      if(key==='winter'){
        refreshNear();changed();save();tell(errand().why);return;
      }

       if(answer==='wall')state.inventory.silver=count('silver')+5;
       if(answer==='watch'){state.inventory.cloak=1;state.vitality=maxHealth();}
       if(answer==='shrine')earn('influence','shrine');
       if(answer==='free')state.inventory.flax=count('flax')+1;
      if(answer==='rule')state.inventory.silver=count('silver')+2;
      if(answer==='hide')state.inventory.provisions=count('provisions')+2;
      if(['stores','works','guard'].includes(key)){
        refreshNear();changed();save();
        tell(courtSpot(state).title+' · Follow the paving');
        return;
      }
      advanceObjective(p,who,current,battlePrize);
    });
    return;
  }
  if(state.chapter===2&&state.beat===0&&state.deeds.reign.parcel==='farm')give('rations',2);
  if(state.chapter===2&&state.beat===0&&state.deeds.answers.omen==='trust'){
    state.inventory.wood=count('wood')+2;
  }
  if(['bolt','tide','shade'].includes(current.event)){
    (state.deeds.signs??={})[current.event]=elapsed;
  }
  if(current.event==='return')for(const id of ['hestia','demeter','hera','hades','poseidon'])state.deeds.discoveries[id]=true;
  state.deeds.discoveries[current.place]=true;
  state.deeds.discoveries[who.sprite]=true;
  Object.entries(current.needs).forEach(([id,n])=>{if(id!=='line')taken(id,n);});
  if(current.event==='escape'||current.place==='boatyard'){
    state.decoy=null;alertTime=hiddenUntil=powerReady=0;
  }
  const d=state.deeds;
  if(current.event==='lots'){d.lots=true;state.vitality=maxHealth();}
  if(current.encounter==='typhon'){d.storm=true;state.vitality=maxHealth();}
  if(current.event==='bloom'){
    d.harvest=true;if(!state.replay&&state.chapter===7&&d.chaptersWon===127)d.crownedCity=true;give('rations',4);state.vitality=maxHealth();d.flower=elapsed;d.flowerX=state.x;d.flowerZ=state.z;
    for(const n of nodes)if(n.item==='grain'||n.item==='flax')delete state.depleted[n.id];
  }
  state.beat++;
  if(state.chapter===7){
    state.actor=questActor(state.beat);
    if(inFamine(state)&&state.beat===3)for(const n of nodes)if(n.item==='grain')state.depleted[n.id]=Infinity;
    d.wing=d.flame=0;powerReady=hiddenUntil=0;
    if(state.beat===5&&d.answers.winter==='bread'){d.lit=true;d.flame=elapsed+10;}
  }
  actionEffect=null;refreshNear();changed();save();hooks.cue?.('story');
  hooks.story?.(who,battlePrize?{...current,battlePrize}:current);
}
function arrival(){
  if(state.chapter<5)return;
  resetMotion();stopTravel();gesture=actionEffect=null;
  const d=state.deeds;
  d.moor=null;d.fallen=true;d.lots=true;d.reign.house=null;d.reign.route=null;d.reign.ready=0;
  d.isles.drum=d.isles.hot=null;
  if(state.chapter===6){
    state.aboard=true;state.port='main';state.actor='poseidon';state.vitality=maxHealth();
    state.x=46;state.z=98;state.angle=0;
    for(const id of crews)survey({...state,...places[id]},8);
    return;
  }
  if(state.chapter===7){
    d.storm=true;
    for(const id of ['altar','gates']){
      Object.assign(state,{x:places[id].x,z:places[id].z});survey(state);
    }
  }
  state.port='main';state.aboard=false;state.vitality=maxHealth();
  const id=['gates','altar','field'][state.chapter-5];
  syncBarrier();
  relocate({x:places[id].x,z:places[id].z+(id==='altar'?4:1.75)});
}
export function replayChapter(i){if(state.replay||encounter||!complete()||!chapters[i])return;saveCheckpoint();resetMotion();state.replay=true;Object.assign(state,{chapter:i,beat:0,x:spawn.x,z:spawn.z,port:'main',aboard:false,actor:chapters[i].cast[0],inventory:{},depleted:{},vitality:5,edict:null,deeds:newDeeds()});rush=null;chargeReady=0;powerReady=0;hiddenUntil=0;windUntil=0;syncBarrier();state.wildlife=makeWildlife();route=[];intent=null;gesture=null;arrival();refreshNear();changed();}
export function exitReplay(){if(!state.replay)return;resetMotion();state.replay=false;restore();route=[];intent=null;gesture=null;refreshNear();changed();}
export function nextChapter(){
  if(encounter||underground(state.z)){tell('Return to the island first.');return false;}
  if(!atEnd()||complete()||state.replay||gesture||state.deeds.reign.route)return false;
  state.deeds.reign.active=null;state.deeds.reign.ready=0;
  state.deeds.chaptersWon|=1<<state.chapter;
  state.chapter++;state.beat=0;powerReady=0;hiddenUntil=0;state.actor=chapters[state.chapter].cast[0];route=[];intent=null;arrival();refreshNear();changed();save();
}
function clearLine(a,b){
  const dx=b.x-a.x,dz=b.z-a.z,length2=dx*dx+dz*dz;
  if(length2<.000001)return walkable(b.x,b.z);
  for(const o of solids){
    const t=clamp(((o.x-a.x)*dx+(o.z-a.z)*dz)/length2,0,1);
    if((a.x+dx*t-o.x)**2+(a.z+dz*t-o.z)**2<(o.r+playerRadius)**2)return false;
  }
  if(crossesRim(a,b))return false;
  // Keep diagonal shortcuts off the little triangle between a bank and the deck.
  if(Math.min(a.x,b.x)<67&&Math.max(a.x,b.x)>55&&Math.min(a.z,b.z)<18&&Math.max(a.z,b.z)>8){
    for(const x of [56,57,58,65,66]){
      const t=(x-a.x)/dx;
      if(t>0&&t<1&&Math.abs(a.z+dz*t-13)>1.45&&Math.abs(a.z+dz*t-13)<3.3&&Math.min(Math.abs(a.z-13),Math.abs(b.z-13))<1.6)return false;
    }
  }
  const n=Math.ceil(Math.sqrt(length2)/.11);
  for(let i=1;i<=n;i++)if(!terrainOpen(a.x+dx*i/n,a.z+dz*i/n)||shore(a.x+dx*i/n,a.z+dz*i/n)<=.036)return false;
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
  for(let attempt=0;queue.length && attempt<28000;attempt++){
    let best=0;for(let i=1;i<queue.length;i++)if(queue[i].f<queue[best].f)best=i;
    const cur=queue.splice(best,1)[0],here={x:cur.x*cell,z:cur.z*cell};
    if(cur.g>cost.get(tag(cur.x,cur.z)))continue;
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
  if(state.paused||gesture||!point||state.deeds.reign.route)return false;
  if(encounter&&landAt(point.x,point.z)!==landAt(state.x,state.z))return false;
  if(encounter)target=null;
  if(indoors(state.z)!==indoors(point.z)){
    if(!indoors(state.z)||encounter)return false;
    return walkInside('out');
  }
  if(target?.id==='altar'&&!crowned()&&state.beat<3)return walkToPlace('thorn');
  if(deep(state.z)!==deep(point.z)||underground(state.z)!==underground(point.z)){tell('Use the stairs to leave the hall.');return false;}
  const port=landAt(point.x,point.z),here=landAt(state.x,state.z);
  if(state.aboard){if(rescue(state)){
    if(port||point.x<30||point.x>64||point.z<85||point.z>110){tell('Stay near the two sails · Map shows their positions');return false;}
  }else if(port){
    if(!target&&nearest?.kind==='beach'&&distance(point,state)<8){
      interact(nearest);return true;
    }
    const to=port==='main'&&portOpen('cove',state)&&distance(point,docks.cove.land)<24?'cove':port;point=docks[to].water;target={kind:'dock',id:to};}if(shore(point.x,point.z)>0)return false;const course=sailingRoute(state,point);if(!course.length){tell('Steer into open water first');return false;}keys.clear();route=course;intent=target;return true;}
  if(here&&port&&port!==here){if(!boat()){tell('Repair the skiff to cross.');return false;}const moor=state.deeds.moor;
  if(moor?.port===here)return goTo(moor.land,{kind:'beach',id:'sand',...moor.land});
  const from=here==='main'&&state.port==='cove'?'cove':here;return goTo(docks[from].land,{kind:'dock',id:from});}
  if(target?.id==='threshold'&&closedAtGates()){tell('The bronze doors are shut.');return false;}
  if(target?.kind==='place'&&!siteAvailable(target.id,state))return false;
  if(target&&!walkable(point.x,point.z)){
    const options=[];for(let r=.7;r<range-.15;r+=.55)for(let i=0;i<24;i++){const a=i*Math.PI/12,p={x:point.x+Math.cos(a)*r,z:point.z+Math.sin(a)*r};if(walkable(p.x,p.z))options.push(p);}
    options.sort((a,b)=>distance(state,a)-distance(state,b));
    for(const p of options){const path=findRoute(p);if(path.length){keys.clear();route=path;intent=target;return true;}}
  }
  if(!walkable(point.x,point.z)){if(!state.paused)tell('Choose a spot on the island path.');return false;}
  keys.clear();if(target&&distance(state,point)<(target.kind==='bronze'?.45:range)){route=[];intent=null;interact(target);return true;}
  route=findRoute(point);intent=route.length?target:null;
  if(!route.length){tell('That approach is blocked. Try the nearest trail.');return false;}
  return true;
}
function closedAtGates(){return !terrainOpen(-52,-61);}
export function walkToPlace(id){
 if(id==='dragon'){
   if(!needsScale())return false;
   if(indoors(state.z))return walkInside('out');
   if(!state.aboard)return walkToPlace(state.port==='west'?'harbor':'smithy');
   if(distance(state,places.dragon)<5){interact({id,kind:'place'});return true;}
   return goTo(places.dragon,{kind:'place',id});
 }
 if(id==='beached'&&state.deeds.moor&&!state.aboard){
   const p=state.deeds.moor.land;
   return goTo(p,{kind:'beach',id:'sand',...p});
 }
 if(crews.includes(id)&&!siteAvailable(id,state))return false;
 if(id==='field'&&destination()?.event==='trace'&&distance(state,places.field)<18){
   const pt=traces[state.deeds.traces];
   if(distance(pt,state)<=2.25)return usePower();
   state.deeds.glimmer=elapsed+12;
   return goTo(pt);
 }
 if(indoors(state.z)){
   if(id===errand()?.place&&state.deeds.reign.house===id)return walkInside('work');
   if(id==='court'&&palace(state.x,state.z))return walkInside('court');
   return walkInside('out');
 }
 return goTo(places[id],{kind:'place',id,follow:true});
}
export function walkToMaterial(item){
  const prey=state.wildlife.filter(a=>a.hp>0&&animalKinds[a.kind].loot[item]).sort((a,b)=>distance(a,state)-distance(b,state))[0];
  if(prey)return goTo(prey,{kind:'animal',id:prey.id});
  const n=nearbyMaterial(item);if(!n){tell('The patches are growing back. Try again shortly.');return false;}
  return goTo(n,{kind:'node',id:n.id});
}
export function waypoint(){return route.at(-1);}
function patrol(){
 if(state.deeds.thread||step()?.event!=='escape')return [];
 // These clear stretches between the reed yard, the houses and the pier are walkable.
 const lanes=[[4,44,4.3],[4,50,9],[4,58,8],[5,62,3.4]];
 if(state.edict==='keep')lanes.push([2,54,4]);
 if(signal()||state.deeds.answers.omen==='hide')lanes.push([6,47,3]);
 const drawn=diversion()>0,hard=state.difficulty==='heroic';
 return lanes.map(([mx,z,width],i)=>{
   const x=mx+Math.sin(elapsed*(hard?1.35:1)+i*2.42)*width;
   // The sentry on the market road keeps his post even when the dock watch turns away.
   const lured=drawn&&i!==1&&i!==4;
   const radius=state.difficulty==='story'?1.8:hard?3.15:2.55;
   if(!lured)return {x,z,radius,lured};
   const t=Math.min(1,(elapsed-state.decoy.time)*.95),goal=Math.max(mx-width,Math.min(mx+width,state.decoy.x));
   return {x:x+(goal-x)*t,z,radius,lured};
 });
}
// Only the ruler or traveller responsible faces reprisals. The stone follows a fixed arc.
function villageWatch(){
 if(encounter||state.aboard||indoors(state.z)||underground(state.z)||elapsed<hiddenUntil||
   !(state.deeds.offender||state.chapter===1&&state.edict==='keep')){
   volley=null;return;
 }
 if(volley){
   if(!volley.landed&&elapsed>=volley.hit){
     volley.landed=true;
     if(distance(state,volley)<1.65)hurt(volley.from);
   }
   if(elapsed>volley.hit+1.25)volley=null;
   return;
 }
 const angry=inhabitants(state,elapsed).find(p=>p.grievance&&distance(state,p)<8);
 if(!angry)return;
 volley={from:{x:angry.x,z:angry.z},x:state.x,z:state.z,start:elapsed,hit:elapsed+1.65};
 tell(angry.name+' raises a stone · Dodge or approach and press E');
 hooks.cue?.('stone');
}
export function tick(dt){
  if(state.paused)return;
  shake=Math.max(0,shake-dt);
  if(freeze>0){freeze-=dt;return;}
  elapsed+=dt;
  tickLegend(dt);
  if(state.paused)return;
  voyage.tick();
  if(tickReign(dt))return;
  if(crossing(state)&&elapsed>=hiddenUntil&&shadows(elapsed).some(p=>distance(p,state)<1.5)){
    const d=state.deeds;
    if(state.beat===5&&d.flame>elapsed){d.flame=0;powerReady=0;hooks.cue?.('cloth');tell('The flame went out · Relight it here with V');}
    if(state.beat===4&&!(d.snared>elapsed)){d.snared=elapsed+1.3;hooks.cue?.('cloth');tell('Shadows slow you · Wing step to slip through');}
  }
  if(step()?.event==='escape'&&!state.deeds.thread){
    const spotted=distance(state,places.boatyard)>3&&patrol().some(p=>!p.lured&&distance(p,state)<p.radius);
    if(spotted&&!alertTime)hooks.cue?.('knock');
    alertTime=spotted?alertTime+dt:0;
    if(alertTime>(state.difficulty==='story'?.85:state.difficulty==='heroic'?.22:.36)){
      keys.clear();held=jump=rush=gesture=null;alertTime=hiddenUntil=powerReady=0;state.decoy=null;
      relocate(places.boatyard);saveCheckpoint();
      tell('Spotted · Leave a new decoy and skirt the red patrols');return;
    }
  }
  if(underground(state.z)&&state.x>10&&!state.deeds.rooms.shade&&state.z<-169&&elapsed>=hiddenUntil){
    state.z=-166;stopTravel();rush=null;jump=null;tell('The lamps reveal you · Vanish before crossing');
  }
  if(jump&&elapsed-jump.start>=.51){
    if(!walkable(state.x,state.z)){state.x=jump.x;state.z=jump.z;}
    else if(!encounter&&!state.replay&&!state.deeds.legends.outing)shakeBranches();
    jump=null;
  }
  if(encounter){
    if(distance(state,encounter.home)>(encounter.kind==='kronos'?18:13)){
      encounter=null;changed();tell('You withdrew. Return when ready.');
    }else {
      const foe=encounter,old=foe.hp;
      tickEncounter(foe,state,dt,hurt,hooks.cue);
      if(foe.stamp!==foe.heard){if(foe.stamp&&foe.play!=='Parry'&&foe.play!=='Sky lance reflected')hooks.cue?.('duel-parry');foe.heard=foe.stamp;}
      if(encounter&&foe.hp<old){impact();if(!foe.hp)winFight();}
    }
  }
  villageWatch();
  tickWildlife(state.wildlife,state,dt,elapsed,hurt,!!encounter||elapsed<hiddenUntil);
  if(!volley&&!encounter&&!state.aboard&&state.vitality<maxHealth()&&(
    (state.edict==='share'||state.deeds.vault)&&royalShelters.some(id=>distance(places[id],state)<2.7)
    ||state.deeds.answers.guard==='shrine'&&distance(places.monument,state)<3)){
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
    const amount=n.item==='flax'&&state.deeds.legends.kiln>=2?2:n.item==='grain'&&state.deeds.answers.works==='canal'?2:n.item==='flax'&&quality('line')===2?2:1;
    state.inventory[n.item]=count(n.item)+amount;
    if(n.item==='ore')state.deeds.vein=true;
    else{
      const crop=n.item==='grain'||n.item==='flax';
      state.depleted[n.id]=Date.now()+regrow*(crop&&rainAt(state)?.7:1)*(crop&&state.deeds.reign.parcel==='farm'?.5:1);
    }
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
    if(intent&&intent.kind!=='villager'&&distance(state,route.at(-1))<=(intent.kind==='bronze'?.32:1.6)&&distance(state,intent.kind==='beach'||intent.kind==='legend'||intent.kind==='bronze'||intent.kind==='inside'||intent.kind==='interior'?intent:intent.kind==='animal'?state.wildlife.find(a=>a.id===intent.id):intent.kind==='node'?nodes.find(n=>n.id===intent.id):intent.kind==='dock'?(state.aboard?docks[intent.id].water:docks[intent.id].land):places[intent.id])<=range-.1){const target=intent;route=[];intent=null;interact(target);}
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
  let speed=rescue(state)&&state.deeds.isles.buffet>elapsed?2.6:swim(state)?(elapsed<state.deeds.reign.dive?9:5):surface==='ladder'?3.1:surface==='steps'?7.2:rush?22:state.aboard?(state.deeds.lots?3:0)+(state.actor==='poseidon'&&elapsed<windUntil?12:(state.edict==='keep'?8.5:6)+(quality('repair')===2?2:0)):keys.has('sprint')?(count('boots')?18+(quality('boots')?2:0):15):encounter?7.5:state.deeds.wing>elapsed?19:state.deeds.snared>elapsed&&elapsed>=hiddenUntil?3:10;
  const leg=state.deeds.legends;
  if(!rush&&!encounter&&!rescue(state)&&!underground(state.z)&&!indoors(state.z)){
    if(state.aboard)speed+=(state.deeds.brothers?.poseidon?2:0)+(leg.gear.sail?3:0)+(leg.gear.crew?2:0)+(leg.seals[0]?2:0);
    else if(mounted(state))speed=leg.ride==='cart'?20:16;
    else if(leg.seals[1])speed*=1.12;
  }
  const free=state.aboard?(x,z)=>shore(x,z)<.005&&Math.abs(x)<174&&z<160&&z>-104&&(!rescue(state)||x>=30&&x<=64&&z>=85&&z<=110):jump?(x,z)=>terrainOpen(x,z)&&shore(x,z)>.036&&!solids.some(o=>!o.low&&distance(o,{x,z})<o.r+playerRadius):walkable;
  if(length>.001){
    const paved=state.deeds.reign.parcel==='road'&&!rush&&!jump&&!state.aboard&&onRoad(state.x,state.z);
    const delta=Math.min((paved?speed*1.55:speed)*dt*(rush?1:velocity),route.length?distance(state,route[0]):100);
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
    if(peak){earn('wisdom','peak-'+peak);hooks.cue?.('story');tell(peak+' · The horizon fills your chart');}
    dirty=true;const step=state.aboard?1.6:.48,before=Math.floor(anim/step);anim+=dt*(keys.has('sprint')&&!state.aboard?1.5:1);if(before!==Math.floor(anim/step))hooks.cue?.(state.aboard?'creak':shore(state.x,state.z)<.16?'sand':heightUnderfoot());}
  refreshNear();
  if(dirty&&elapsed-savedAt>1.5)save();
}
export function region(){if(encounter?.kind==='typhon')return 'Sky Altar';if(indoors(state.z))return palace(state.x,state.z)?(state.x<-20?'West stores':state.x>20?'Family wing':state.z<240?'Throne hall':state.z>280?'Gate court':'Great courtyard'):doors[state.deeds.reign.house]?.name;if(deep(state.z))return titles[state.deeds.reign.room];if(underground(state.z))return hallAt(state.x).name;if(state.aboard)return rescue(state)?'The Broken Channel':'Cretan Sea';const part=footing(state.x,state.z);
  if(part&&ridgeAt(state.x,state.z))return ridgeAt(state.x,state.z).name+(part==='ladder'?' · Ladder':part==='steps'?' · Scree':'');
  const region=Object.entries(places).filter(([id,p])=>(id!=='thorn'||!crowned())&&(!p.reflection||state.deeds.thought.met)&&distance(state,p)<(p.site?4:11)&&siteAvailable(id,state)&&charted(state,p))
    .sort((a,b)=>distance(state,a[1])-distance(state,b[1]))[0];
  return region?.[1].name||'Open country';}

function heightUnderfoot(){
  if(indoors(state.z)||underground(state.z)||footing(state.x,state.z)==='steps')return 'stone';
  if(footing(state.x,state.z)==='ladder')return 'creak';
  return ['altar','court','gates','threshold','forge'].includes(nearestPlace(state.x,state.z))?'stone':'step';
}

function hurt(source){
 if(held!==null&&elapsed-held<(state.deeds.isles.bronze?.41:.25)+(encounter?.trial.parry||0)&&!state.aboard&&elapsed>=invulnerableUntil){
   counterUntil=elapsed+2;held=null;invulnerableUntil=elapsed+.4;attackReady=0;
   if(state.deeds.reign.trim==='gold'||hasTrophy('ouranos'))state.vitality=Math.min(maxHealth(),state.vitality+1);
   earn('might','parry');impact();changed();hooks.cue?.('duel-parry');tell('Parried · Strike to riposte');return 'parry';
 }
 if(held!==null&&elapsed-held>=.55&&elapsed>=invulnerableUntil&&!state.aboard){
   held=null;invulnerableUntil=elapsed+.35;recoil(state,source||{x:state.x-heading.x,z:state.z-heading.z},13);
   hooks.cue?.(encounter?'duel-block':'hammer');tell('Blocked · Charge broken');return;
 }
 if(elapsed<dodgeUntil){
   answer(encounter,'Perfect dodge');
   if(count('mirror')&&elapsed>=counterUntil){state.vitality=Math.min(maxHealth(),state.vitality+1);changed();}
   counterUntil=elapsed+2;earn('might','dodge');
   hooks.cue?.(encounter?'duel-dodge':'craft');tell('Perfect dodge · Counter now');
   return;
 }
 if(jumpHeight()>.52){answer(encounter,'Vaulted strike');return;}
 if(state.deeds.legends.ward&&elapsed>=invulnerableUntil){
   state.deeds.legends.ward=false;invulnerableUntil=elapsed+1;hooks.cue?.('relic');tell('The guard turns the blow');return;
 }
 if(encounter?.ward){
   encounter.ward=false;hooks.cue?.('relic');tell(encounter.kind==='typhon'?'The old shield bears the blow':'Gaia bears the blow');return;
 }
 if(rush||elapsed<invulnerableUntil||elapsed<hiddenUntil||state.aboard)return;
 if(source){recoil(state,source,8);stopTravel();}
 if(encounter)encounter.wounds++;
 impact();state.vitality--;invulnerableUntil=elapsed+(quality('cloak')===2?2:1.2);hooks.cue?.(encounter?'duel-wound':'flint');
 if(state.vitality<=0){
  if(encounter?.rescue){
    encounter.rescue=false;state.vitality=2;invulnerableUntil=elapsed+2.2;
    hooks.cue?.('relic');tell('Hades turns you back from his door · Two hearts');changed();return;
  }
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
  const port=indoors(state.z)?'main':landAt(state.x,state.z)||state.port;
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
function meetHound(p,who,current,echo){
  const d=state.deeds;
  const valid=()=>state.deeds===d&&state.paused&&(echo?complete():step()===current);
  stopTravel();pause(true,false);
  let won=false;
  const activity={kind:'battle',name:'Cerberus'};
  const checkpoint=phase=>{
    if(!valid()||echo)return;
    d.gatePhase=phase;saveCheckpoint(activity);
  };
  saveCheckpoint(activity);
  hooks.houndBattle(getState(),()=>{
    if(!valid()||won)return;
    won=true;delete d.gatePhase;
    d.guardian=true;
    if(echo)d.houndWins=(d.houndWins||0)+1;
    state.vitality=maxHealth();
    log(state,echo?'Cerberus · Guardian rematch':'Cerberus · The first bloom',2);
    refreshNear();changed();saveCheckpoint();
  },()=>{
    if(!valid())return;
    pause(false);refreshNear();changed();
    if(won&&!echo)advanceObjective(p,who,current,'Guardian statue · Obsidian ×3');
    else{
      saveCheckpoint();
      if(won)tell('Guardian rematch · Two obsidian shards for every kingdom');
    }
  },{echo,checkpoint,phase:echo?0:[1,2,3].includes(d.gatePhase)?d.gatePhase:0});
}
function meetSmith(p,current){
 stopTravel();
 const run=state.deeds;
 pause(true,false);changed();saveCheckpoint({kind:'battle',name:'Trial of the hammer'});
 hooks.crossing(getState(),()=>{
   if(run!==state.deeds||!needsTrial()||!state.paused)return;
   run.isles.trialWon=true;
   log(state,'Brontes · Earned the hammer',2);
   refreshNear();changed();saveCheckpoint();
 },()=>{
   if(run!==state.deeds)return;
   pause(false);refreshNear();changed();saveCheckpoint();
   if(run.isles.trialWon&&step()===current&&distance(state,p)<=range+.05)storyAt('smithy',p);
 },true);
}
function meetDragon(){
 if(!needsScale()||!state.aboard||state.paused||gesture||encounter)return;
 stopTravel();state.actor='zeus';hiddenUntil=powerReady=0;
 const run=state.deeds;
 pause(true,false);changed();saveCheckpoint({kind:'battle',name:'Dragon Strait'});
 hooks.crossing(getState(),()=>{
   if(run!==state.deeds||!needsScale()||!state.paused)return;
   give('scale');give('ore');give('flint',2);give('silver',6);
   run.isles.dragon=true;state.vitality=maxHealth();
   log(state,'Dragon Strait · Recovered the scale',2);
   refreshNear();changed();saveCheckpoint();
 },()=>{
   pause(false);refreshNear();changed();saveCheckpoint();
   if(count('scale'))tell('The scale is yours · Sail west to Brontes');
 });
}
export function attack(id=null,heavy=false){
 if(state.paused||state.aboard||gesture||state.deeds.reign.route||elapsed<attackReady)return false;
 if(!encounter&&!state.replay&&state.deeds.legends.outing){
   const p=advanceTrail(state,0,jumpHeight(),{heavy},trailFX);
   if(p){
     attackReady=elapsed+(heavy?.48:.31);
     strike={kind:state.actor==='kronos'?'sickle':'staff',x:state.x,z:state.z,tx:p.x,tz:p.z,heavy,start:elapsed};
     facing=Math.sign((p.x-state.x)*Math.cos(state.angle)-(p.z-state.z)*Math.sin(state.angle))||facing;
     impact();return true;
   }
 }
 if(fortified()&&distance(state,places.court)<5){
   if(state.actor!=='zeus'||!heavy){tell('Use Zeus · Hold Strike and release at the hinges');return false;}
   const r=state.deeds.reign;
   strike={kind:'bolt',x:state.x,z:state.z,tx:45,tz:-44,start:elapsed};
   r.hinges=(r.hinges||0)+1;r.breach=r.hinges>=2;
   attackReady=elapsed+.5;impact();hooks.cue?.('thunder');changed();save();
   tell(r.breach?'The doors give way · Enter the palace':'One hinge remains');return true;
 }
 const directional=['up','down','left','right'].some(key=>keys.has(key));
 const ahead=p=>(p.x-state.x)*heading.x+(p.z-state.z)*heading.z>-.35;
 const ambush=elapsed<hiddenUntil;
 const counter=elapsed<counterUntil;
 const r=state.deeds.reign,plunge=jumpHeight()>.38;
 const combo=elapsed<r.combo?r.hits+1:1;
 const sweep=!encounter&&combo===3&&r.track.might>=2;
 heavy=heavy||counter||ambush||plunge||sweep;
 counterUntil=0;
 if(!diversion())hiddenUntil=0;
 const divine=hasGifts(),reach=plunge||sweep?5.7:state.actor==='zeus'&&divine?(state.deeds.lots?15:11):heavy?4.6:3.5;
 const candidates=state.wildlife.filter(a=>a.hp>0&&a.kind!=='bird'&&(plunge||sweep||!id||a.id===id)&&distance(a,state)<=reach&&(!directional||plunge||sweep||id||ahead(a))&&clearLine(state,a)).sort((a,b)=>distance(a,state)-distance(b,state)),prey=candidates[0];
 attackReady=elapsed+(heavy?.48:.31);
 const gate=state.chapter===0&&step()?.event==='cut'&&distance(state,places.thorn)<4.6;
 const opponent=encounter|| (gate?places.thorn:prey);
 const aimed=opponent&&distance(state,opponent)<=reach&&(!directional||plunge||sweep||gate||id||ahead(opponent));
 if(aimed)facing=Math.sign((opponent.x-state.x)*Math.cos(state.angle)-(opponent.z-state.z)*Math.sin(state.angle))||facing;
 const kind=divine&&state.actor==='zeus'?'bolt':state.actor==='kronos'&&(state.chapter>0||state.beat>=2)?'sickle':'staff';
 strike={x:state.x,z:state.z,tx:aimed?opponent.x:state.x+heading.x*3,tz:aimed?opponent.z:state.z+heading.z*3,heavy,kind,start:elapsed};
 hooks.cue?.(encounter?'duel-swing':kind==='bolt'?'story':'wood');
 if(!encounter&&r.active==='landslip'&&distance(state,places.landslip)<4){
   if(!plunge){tell('Jump and strike in midair');return false;}
   impact();earn('might','plunge');resolveIncident('landslip','help');return true;
 }
 if(!encounter&&r.active==='blaze'&&distance(state,places.blaze)<4.5){
   impact();r.fire=elapsed>r.burnUntil?1:r.fire+1;r.burnUntil=elapsed+2.5;
   if(r.fire>=3)resolveIncident('blaze','help');else tell('Firebreak · '+r.fire+' / 3');
   return true;
 }
 if(aimed&&!gate&&(!encounter||encounter.mode==='exposed')){
   if(plunge)earn('might','plunge');
   r.hits=combo%3;r.combo=elapsed+1;
   if(sweep||plunge){strike.kind='surge';tell(plunge?'Plunging strike':'Three hits · Sweeping attack');}
 }
 if(gate){
   if(!heavy){tell('Hold until fully charged, then release.');return false;}
   impact();
   advanceObjective(places.thorn,{name:'Gaia',sprite:'gaia'},step());
   return true;
 }
 if(encounter){
   if(!aimed){tell('Move closer');return false;}
   const extra=smithBonus()+Number(heavy&&hasTrophy('kronos'))+(kind==='bolt'&&state.deeds.legends.branch==='bolt'&&(state.deeds.legends.skills.bolt||0)>1?1:0)+comboBonus(encounter,kind)+Number(heavy&&kind==='bolt'&&state.deeds.isles.forged==='barb');
   const phase=encounter.phase,health=encounter.hp;
   if(!strikeEncounter(encounter,heavy,state,ambush,extra,plunge)){
     hooks.cue?.('duel-block');return false;
   }
   if(health===encounter.hp){hooks.cue?.('duel-block');return false;}
   hooks.cue?.(phase!==encounter.phase?'duel-phase':kind==='bolt'?'duel-bolt':'duel-hit');
   if(extra&&encounter.phase>1&&encounter.answered)tell('Empowered strike · +'+extra);
   impact();
   if(encounter.hp<=0)winFight();
   return true;
 }
 if(!prey){
   if(heavy&&!state.replay&&!state.deeds.legends.outing&&!encounter){
     const rock=nodes.find(n=>n.item==='flint'&&tracesOfHome[n.id]&&!state.deeds.legends.scraps[n.id]&&distance(state,n)<3.5);
     if(rock){
       if(available(rock)){give('flint',2);state.depleted[rock.id]=Date.now()+regrow;}
       impact();readScrap(rock.id);return true;
     }
   }
   if(heavy&&state.deeds.reign.bridge&&distance(state,places.ford)<3&&state.x<53){
     const r=state.deeds.reign;r.bridge=false;r.planks=0;r.cartStart=0;stopTravel();changed();save();tell('Rope severed · Use the cord to rebuild');return true;
   }
   if(kind==='sickle'&&state.chapter!==5){
     const crop=nodes.find(n=>n.item==='grain'&&available(n)&&distance(n,state)<3.4&&(!directional||ahead(n)));
     if(crop){interact({kind:'node',id:crop.id});return true;}
   }
   return false;
 }
 if(sweep||plunge)for(const a of candidates.slice(1)){damageAnimal(a,3);recoil(a,state,10);}
 if(kind==='bolt'&&r.field&&r.field.until>elapsed&&distance(prey,r.field)<r.field.radius)arcThrough(r.field,r.field.radius,2,prey);
 const collision=recoil(prey,state,heavy?19:4);impact();
 damageAnimal(prey,smithBonus()+Number(heavy&&hasTrophy('kronos'))+(collision&&heavy?2:0)+(kind==='bolt'?2+(quality('thunderbolt')===2?1:0):1)+(heavy?2+count('seal')+(quality('seal')?1:0):0)+(ambush?2:0)+comboBonus(prey,kind));
 refreshNear();changed();save();return true;
}
function damageAnimal(prey,amount){
 prey.hp-=amount;
 if(prey.kind!=='boar'){prey.mode='recover';prey.timer=.3;}
 if(prey.hp<=0){state.deeds.legends.foes[prey.kind]=true;prey.hp=0;prey.downUntil=elapsed+65;const loot={...animalKinds[prey.kind].loot};
  if(count('vessel')&&loot.provisions)loot.provisions+=quality('vessel')?2:1;
  if(quality('vessel')===2&&loot.hide)loot.hide++;
  for(const [item,n] of Object.entries(loot))state.inventory[item]=count(item)+n;
  const label=Object.entries(loot).map(([item,n])=>'+'+n+' '+goods[item].name).join(' · ');
  actionEffect={x:prey.x,z:prey.z,label,until:elapsed+1.8};tell(label);
  if(prey.kind==='wolf'&&!prey.wild){
    prey.slain=true;
    if(state.wildlife.every(a=>a.kind!=='wolf'||a.wild||a.slain))resolveIncident('caravan','help');
  }
 }else tell(animalKinds[prey.kind].name+' · '+prey.hp+' health');
}

function green(){
  const d=state.deeds;
  if(!d.harvest){
    if(distance(state,places.field)>4){tell('Stand in the field to wake the seed.');return false;}
    advanceObjective(places.field,activeResident('field',state),step());
    hooks.cue?.('awakening');
    return true;
  }
  d.flower=elapsed;d.flowerX=state.x;d.flowerZ=state.z;powerReady=elapsed+15/(1+count('energy')*.5);
  state.vitality=Math.min(state.vitality+3,maxHealth());
  for(const n of nodes)if(['grain','flax'].includes(n.item)&&distance(n,state)<=16)delete state.depleted[n.id];
  reward('Bloom · Nearby plants restored · Health '+state.vitality+' / '+maxHealth());return true;
}
export function stormRoad(){
  if(!state.deeds.storm||state.aboard||encounter||gesture||state.deeds.reign.route||state.deeds.thought.waiting||
    landAt(state.x,state.z)!=='main'||crossing(state)&&state.beat===5)return [];
  return road.filter(id=>charted(state,places[id]));
}
export function fly(id){
  if(!stormRoad().includes(id))return false;
  const p=places[id];state.port='main';keys.clear();
  if(!relocate({x:p.x,z:p.z+(id==='altar'?3:1.7)}))return false;
  state.deeds.arrived=elapsed;
  reward('Storm road · '+p.name);
  return true;
}
function traceField(){
  const d=state.deeds,p=traces[d.traces];
  if(distance(state,places.field)>18){tell('Search near the barley fields.');return false;}
  hooks.cue?.('relic');d.glimmer=elapsed+12;
  if(distance(state,p)>2.25){
    tell('Follow the gold light · Use Torchlight at the trace');changed();return true;
  }
  stopTravel();d.traces++;
  if(d.traces===traces.length)advanceObjective(places.field,activeResident('field',state),step());
  else {tell(p.label+' · '+d.traces+' / 3');changed();save();}
  return true;
}
export function usePower(){
 const name=powerName();
 if(!name||state.paused||gesture||state.deeds.reign.route||elapsed<powerReady)return false;
 if(rescue(state)){
   stopTravel();return voyage.cast();
 }
 if(state.aboard&&state.actor!=='poseidon')return false;
 if(state.actor==='rhea'){
   const lure=step()?.event==='escape'&&!state.deeds.thread;
   if(lure&&(indoors(state.z)||distance(state,places.harbor)<4)){
     tell('Too close to the ferryman · Step away from the pier to leave the bundle');return false;
   }
   hiddenUntil=elapsed+(lure?(state.difficulty==='story'?14:state.difficulty==='heroic'?6:9):4)+(state.deeds.answers.omen==='seek'?3:0)+(state.deeds.open.brittle?3:0);
   powerReady=lure?hiddenUntil:elapsed+6/(1+count('energy')*.5);
   state.decoy={x:state.x,z:state.z,lure,time:elapsed};
   hooks.cue?.('cloth');tell(lure?'Blue guards are distracted · Avoid the red watch':'A decoy draws the watch · Slip away');
   return true;
 }
 if(deep(state.z))return depthPower();
 if(underground(state.z))return roomPower();
 if(encounter?.kind==='boar')return false;
 if(name==='Torchlight')return traceField();
 if(name==='Bloom')return green();
 if(name==='Wing step'){
   state.deeds.wing=elapsed+4;hiddenUntil=elapsed+4;
   powerReady=elapsed+6/(1+count('energy')*.5);hooks.cue?.('cloth');tell('Wing step · Swift and unseen');return true;
 }
 if(name==='Lantern'||name==='Blooming lantern'){
   const d=state.deeds;
   if(!d.harvest&&state.beat===5&&!d.lit&&distance(state,places.threshold)>4){
     tell('Return to the Cinder Path to kindle the first flame.');return false;
   }
   d.lit=true;d.flame=elapsed+8;powerReady=elapsed+1.1;
   hiddenUntil=elapsed+2;
   if(d.harvest){
     survey(state,26);changed();
     if(d.guardian&&elapsed>=(d.nextBloom||0)){
       d.nextBloom=elapsed+15;
       green();powerReady=elapsed+1.1;return true;
     }
   }
   hooks.cue?.('relic');tell('Lantern · Shadows part for two seconds');return true;
 }
 if(encounter?.kind==='typhon'){
   if(!attack(null,true))return false;
   powerReady=elapsed+2.6/(1+count('energy')*.5+quality('thunderbolt')*.25);return true;
 }
 if(encounter?.kind==='kronos'){
   if(distance(state,encounter)>6&&state.actor!=='zeus'){tell('Get closer to Cronus');return false;}
   if(state.actor==='zeus'){
     if(!attack(null,true))return false;
     powerReady=elapsed+3/(1+count('energy')*.5+quality('thunderbolt')*.25);return true;
   }
   if(!breakGuard(encounter,state.actor,state)){tell('Wait for the right opening');return false;}
   if(state.actor==='poseidon')flood(encounter,encounter.canal?8:5);
    powerReady=elapsed+1.4/(1+count('energy')*.5);
   if(state.actor==='hades')hiddenUntil=elapsed+4;
   else strike={x:state.x,z:state.z,kind:'surge',start:elapsed};
   hooks.cue?.('craft');return true;
 }
 const current=step(),goal=places[current?.place];
 if(!state.deeds.thread&&current?.actor===state.actor&&['bolt','tide','shade'].includes(current.event)&&distance(state,goal)<3.5){
   advanceObjective(goal,activeResident(current.place,state),current);
   if(current.event==='shade')hiddenUntil=elapsed+5;
   else strike={kind:current.event==='bolt'?'bolt':'surge',x:state.x,z:state.z,tx:goal.x,tz:goal.z,start:elapsed};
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
   damageAnimal(prey,lightning?4+comboBonus(prey,'bolt'):2);
 }
 hooks.cue?.(lightning?'story':'wood');refreshNear();changed();save();return true;
}

function visitLamp(id){
 const d=state.deeds;
 const say=(lines,reward)=>{changed();save();hooks.memory(lampScene(state,lines),reward);};
 if(d.lamps===3&&!d.isles.pilot){say(['From the kiln go southwest. Turn the hill lamp to the star. Then turn the lamp at Dolphin Point to the fish.']);return;}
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
   say(['Look past your hand. There, below the star.','A light on the water.','She’s answering me. But the channel has shifted. Turn the hill lamp to the star and the south lamp to the fish. Then she’ll know the way.'], 'Four silver · The Hill of the Heron lies west');return;
 }
 say(d.lamps===1?['Look east of the landing for red clay. My kiln stands to the west.']:
  d.lamps===2?['Flax, flint and olive wood. Bind the torch, then come east to the beacon.']:
  ['My daughter paints the little figures along the rim now.','I know some of those faces.','Turn the jar. Tell me whose story you want to hear.']);
}
function inspectSite(id){
 const site=exploration[id];
 if(!siteAvailable(id,state))return;
 if(site.kind==='gift'&&state.chapter>=5&&!state.deeds.harvest){tell('The gifts have passed to the sons of Cronus.');return;}
 state.deeds.seen[id]=true;
 if(site.kind==='hunt'){
   startFight('boar',site);
 }else if(site.kind==='gift'&&state.deeds.open[id]){
   enterHall(id);
 }else if(!hooks.atlas&&!state.replay&&site.kind==='glyph'){
   if(state.deeds.vault||state.deeds.carvings[site.index]===vaultPattern[site.index])witness('potter',storiesInStone[site.index][1]);
   else if(state.deeds.legends.outing?.id!==id)beginMarks(state,id);
 }else if(!hooks.atlas&&!state.replay&&site.kind==='vault'&&vaultPattern.every((name,i)=>state.deeds.carvings[i]===name)){
   if(state.deeds.legends.outing?.id!==id)beginMarks(state,id);
 }else hooks.site?.(id);
 changed();save();
}

export function setCarving(id,symbol){
 const site=exploration[id];
 if(site?.kind!=='glyph'||!state.deeds.seen[id]||distance(state,site)>range+.05||!glyphs.includes(symbol))return false;
 state.deeds.carvings[site.index]=symbol;
 if(symbol===vaultPattern[site.index]){state.deeds.signed[site.index]=true;earn('wisdom','mark-'+id);}
 changed();save();hooks.cue?.('craft');return true;
}

export function claimVault(){
 if(state.deeds.vault||!state.deeds.seen.vault||distance(state,exploration.vault)>range+.05)return false;
 if(!vaultPattern.every((symbol,i)=>state.deeds.carvings[i]===symbol))return false;
 state.inventory.mirror=1;state.deeds.vault=true;state.inventory.silver=count('silver')+8;state.inventory.provisions=count('provisions')+4;
 reward('Seed grain returned to the granary · Sun mirror heals perfect dodges');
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

 changed();save();hooks.cue?.(id==='cliff'?'story':id==='shade'?'cloth':'wood');
 tell(({cliff:'Lightning splits the crag. The quarry path is open.',tide:'The tide rolls back and reveals the cave.',shade:'Hades slips past the watch and lifts the gate.',brittle:'Families cross the quarry stair. Rhea has three extra seconds of cover.'})[id]+' +2 silver');
}

export function bronzeCharge(){
 if(state.deeds.reign.route||!count('crest')||state.paused||state.aboard||gesture||elapsed<chargeReady)return false;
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
    if(!landing){tell('The landing is blocked.');return false;}
    p=landing;
  }
  stopTravel();jump=null;rush=null;hiddenUntil=powerReady=0;
  Object.assign(state,{x:p.x,z:p.z});
  refreshNear();changed();save();return true;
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
  state.deeds.rooms[hall.id]=true;earn('wisdom','hall-'+hall.id);
  reward(lore[hall.id]+' · Take the treasure');
}
function interactRoom(){
  const target=roomTarget();
  if(!target)return;
  const hall=hallAt(state.x),id=hall.id,d=state.deeds;
  if(target.key==='depth'){enterDepth(id);return;}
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
  if(rescue(state)||encounter||gesture||underground(state.z)||step()?.event==='escape'||crossing(state)||state.chapter===5){
    tell('Finish the encounter or leave the hall first.');return false;
  }
  const d=state.deeds;
  if(id&&(!tales[id]||!eligible(tales[id],state)||d.thread||d.tales[id]))return false;
  d.thread=id;d.part=0;
  stopTravel();refreshNear();changed();save();return true;
}

// A replay borrows new reign data and leaves the player checkpoint untouched.
function earn(path,feat){
 const message=learn(state,path,feat);
 if(message){
   const r=state.deeds.reign;
   r.insight=message;r.announce=elapsed+2.6;
 }
}
function signal(){
 const d=state.deeds;
 return d.answers.guard==='watch'&&!d.reign.resolved.tower&&!d.reign.chambers.shade;
}
function give(id,n=1){state.inventory[id]=count(id)+n;}
function enterDepth(id){
 const r=state.deeds.reign;
 if(!deep(state.z))r.returnTo={x:state.x,z:state.z};
 r.room=id;r.puzzle={step:0,safe:0};r.dive=0;r.ready=0;
 relocate({x:0,z:origin+6});
 hooks.cue?.('creak');tell(titles[id]);
}
function finishDepth(label){
 const r=state.deeds.reign;
 if(!r.chambers[r.room]){
   r.chambers[r.room]=true;
   earn('wisdom','depth-'+r.room);
   give('silver',3);
 }
 reward(label);
}
function inside(target){
 const r=state.deeds.reign,o=r.puzzle;
 const item=depthSites(r).find(p=>p.key===target.key&&distance(state,p)<range+.05);
 if(!item)return;
 const k=item.key;
 stopTravel();
 if(k==='out'){
   if(r.room==='treasury')return enterDepth('vault');
   if(r.room==='shade'&&o.freed)finishDepth('The prisoner cuts the signal line · No reinforcements');
   const to=r.returnTo;
   r.room=r.puzzle=r.returnTo=null;r.dive=0;
   relocate(to);return;
 }
 if(k==='key'){o.key=true;reward('Guard’s key · The cage is in the northeast');return;}
 if(k==='cell'){
   if(!o.key)return tell('The key hangs on the west wall');
   o.freed=true;reward('Keep to the shadows · Return to the south door');return;
 }
 if(k.startsWith('wheel')){o[k]=true;reward('Water drains from the lock');return;}
 if(k==='diver'){
   if(r.chambers.tide)return tell('Find the wreck east of Tide Cave.');
   if(!o.wheel1||!o['wheel-1'])return tell('Open the east and west sluices first');
   if(r.dive<=elapsed)return tell('Dive first · G');
   return finishDepth('Diver rescued · Cove landing and eastern wreck opened');
 }
 if(k.startsWith('rod')){
   if(r.chambers.cliff)return tell('The sky answers your thunderbolt.');
   if(state.actor!=='zeus')return tell('Take the lead with Zeus.');
   if([1,3,2][o.step]!==+k.at(-1))return tell('Follow the conductor · Rod '+[1,3,2][o.step]+' next');
   strike={kind:'chain',x:state.x,z:state.z,start:elapsed,targets:[item]};
   hooks.cue?.('thunder');shake=.16;
   if(++o.step===3)return finishDepth('Storm bound · Lightning strikes harder');
   return reward('Rod '+k.at(-1)+' sings');
 }
 if(k==='tablet')return tell('First the boat. Then its cargo of goats. Above them the moon.');
 if(k.startsWith('tile')){
   if(r.chambers.vault)return tell('The treasury door stands open');
   o.step=[2,0,1][o.step]===+k.at(-1)?o.step+1:0;
   if(o.step===3)return finishDepth('The scales balance · Enter through the north door');
   reward(o.step?'A weight falls · '+o.step+' / 3':'The weights reset · Read the tablet');return;
 }
 if(k==='door')return r.chambers.vault?enterDepth('treasury'):tell('Balance the tiles first.');
 if(k==='sea'||k==='gold'){
   r.trim=k;
   reward(k==='gold'?'Gold inlay · Parrying restores health':'Sea glass · Shorter dodge recovery');return;
 }
 if(k==='oven'){
   if(r.chambers.house)return tell('The oven is cooling.');
   give('rations',2);
   return finishDepth('The baker gives you two loaves.');
 }
 if(k==='baker'){
   const id=Object.keys(testimony).filter(id=>r.resolved[id])[o.step++];
   if(!id)o.step=0;
   return witness('baker',id?memoryOf(id):state.edict==='share'?'We still bake for strangers here. The king opened his stores to us once.':'Every soldier eats two loaves a day. Who feeds the family that grows the wheat?');
 }
 if(r.room==='fall'){
   if(!r.chambers.fall&&elapsed>=r.dive)return tell('Dive to clear the millrace · G');
   if(!r.chambers.fall){give('heart');state.vitality=maxHealth();return finishDepth('The millrace runs again · Use the passage again to reach the spring');}
   return relocateFromPassage(r.returnTo.z< -10?places.fall:places.springPath);
 }
 if(r.chambers[r.room]&&r.room!=='landslip')return tell('Three strokes for the brothers. One for the hand that wrote them.');
 if(swim(state)&&elapsed>=r.dive)return tell('Dive to reach the chest · G');
 if(r.room==='den'&&r.track.wisdom<2&&Math.sin(elapsed*2)<0)return tell('Wait until the tracks shine gold');
 if(r.room==='landslip'){if(!r.chambers.landslip)earn('wisdom','quarry');r.chambers.landslip=true;relocateFromPassage(places.forge);return;}
 const loot={fall:'heart',ruin:'energy',den:'hide'}[r.room];
 give(loot,loot==='hide'?4:1);state.vitality=maxHealth();
 finishDepth(goods[loot].name+' · Three silver');
 if(r.room==='ruin')relocateFromPassage(places.harbor);
}
function relocateFromPassage(to){
 const r=state.deeds.reign;
 r.room=r.puzzle=r.returnTo=null;r.dive=0;relocate(to);
}
function depthPower(){
 const r=state.deeds.reign;
 if(r.room==='cliff'&&nearest?.key?.startsWith('rod')){inside(nearest);return true;}
 if(state.actor==='hades'){hiddenUntil=elapsed+4;powerReady=elapsed+5;hooks.cue?.('cloth');return true;}
 if(swim(state))return talent();
 return false;
}
function memoryOf(id){return testimony[id][state.deeds.reign.resolved[id]==='help'?0:1];}
function witness(who,words){hooks.prompt(who,words,['Listen and leave'],()=>{});}
function resolveIncident(id,result){
 const r=state.deeds.reign;
 if(r.resolved[id])return;
 r.resolved[id]=result;
 if(result==='take')(state.deeds.offender??={})[id]=state.actor;
 if(r.active===id)r.active=null;
 if(result==='take'){
   give('silver',4);
   if(id==='sail')give('wood',3);
   if(['herd','blaze'].includes(id))give('flax',3);
   reward('Four silver · The village remembers');return;
 }
 earn('influence','help-'+id);
 give('rations');state.vitality=maxHealth();
 const resultText={herd:'The lamb is safe',caravan:'Follow the trail west to the den',camp:'The family slips past the watch',blaze:'The loom still stands',landslip:'Enter the quarry passage'}[id];
 reward((resultText||incidents[id][3])+' · +1 ration');
}
function ventureLabel(id){
 const r=state.deeds.reign;
 if(r.route?.swing)return r.route.assist?'Hold tight':r.route.t<.49?'Wait for the rise':'Release now';
 if(id==='ford')return r.bridge?'Cross on foot':['Catch the cord','Haul the deck','Bind the first plank','Bind the last plank'][r.planks||0];
 if(id==='springboard'&&r.ladder)return 'Climb down';
 if(id==='beach'&&r.ladder)return 'Climb up';
 if(id==='shop'&&count('vessel'))return 'Visit the jar merchant';
 if(id==='charter'&&r.parcel)return r.parcel==='farm'?'Visit the farm':'Visit the paved road';
 if(id==='landslip'&&r.resolved[id]==='help')return 'Take the quarry passage';
 if(r.resolved[id])return 'Hear what happened';
 if(r.active===id)return ({blaze:'Strike three times',caravan:'Drive off the wolves',camp:'Decoy or Vanish',herd:'Look east for the lamb',landslip:'Jump and strike'})[id];
 return ventures[id][4];
}
function visitVenture(id){
 const d=state.deeds,r=d.reign;
 stopTravel();
 if(id==='charter'){
   if(r.parcel)return witness('reaper',r.parcel==='road'?'A child can run to the cove before her mother sees her go. So can a soldier.':'We kept the field. We bake a second loaf for anyone who needs to keep moving.');
   hooks.prompt('reaper','The soldiers want a road to the cove. My daughter wants to sow the land. Who gets the field?',[
     'Sow barley. We’ll need another harvest.','Pave the road. The carts sink in mud.','Leave it fallow'
   ],i=>{
     if(i===2)return;
     r.parcel=i?'road':'farm';
     if(!i){give('grain',2);earn('influence','farm');}
     reward(i?'The road to Trident Cove is open':'Two sheaves · The field will feed a family');
   });return;
 }
 if(id==='shop'){
   if(!count('vessel')){give('vessel');return reward('Storage amphora · The first cart has arrived');}
   return witness('potter','One wheel still squeaks. I can hear them coming all the way from the kiln.');
 }
 if(id==='springPath')return enterDepth('fall');
 if(id==='lamb')return resolveIncident('herd','help');
 if(id==='landslip'&&r.resolved[id]==='help')return enterDepth(id);
 if(r.resolved[id])return witness('reaper',memoryOf(id));
 if(incidents[id]){
   if(r.active===id)return tell(incidents[id][3]);
   const [words,help,take]=incidents[id];
   const who={sail:'ferryman',blaze:'weaver',camp:'baker',caravan:'herald'}[id]||'reaper';
   hooks.prompt(who,words,[help,take,'Pass by'],choice=>{
     if(choice===2)return;
     if(choice===1)return resolveIncident(id,'take');
     if(id==='sail'&&!owned('line'))return tell('Twist a handline first.');
     if(id==='kid'||id==='sail'){
       strike={x:state.x,z:state.z,tx:places[id].x,tz:places[id].z,kind:'staff',heavy:true,start:elapsed};
       return resolveIncident(id,'help');
     }
     r.active=id;
     if(id==='blaze')r.fire=0;
     if(id==='caravan')for(const a of state.wildlife.filter(a=>a.kind==='wolf'&&!a.wild&&!a.slain)){
       Object.assign(a,{x:a.homeX,z:a.homeZ,hp:3,timer:.8,mode:'roam'});
     }
     changed();save();tell(incidents[id][3]);
   });return;
 }
 if(['house','den','fall','ruin'].includes(id))return enterDepth(id);
 if(id==='tower'){
   if(elapsed>=hiddenUntil)return tell('The guard is looking. Use a decoy or vanish first.');
   r.resolved.tower='help';return reward('The bell falls silent · Watch recalled');
 }
 if(id==='reeds'){state.decoy={x:state.x,z:state.z};hiddenUntil=elapsed+14;reward('Reed cloak · 14 seconds unseen');return;}
 if(id==='monument'){
   state.vitality=maxHealth();
   return witness('herald',d.answers.works==='wall'?'The north gate finally shuts. My son can sleep at home tonight.':'The well is full. Nobody carries water up the hill anymore.');
 }
 function begin(to,duration,more={}){
   if(r.route)return;
   jump=rush=null;keys.clear();held=null;
   r.route={id,x:state.x,z:state.z,tx:to.x,tz:to.z,start:elapsed,duration,lift:0,...more};
   hooks.cue?.('creak');
 }
 if(id==='springboard'||id==='beach'){
   if(id==='beach'&&!r.ladder){r.ladder=true;return reward('Counterweight released · Ladder open in both directions');}
   return begin(id==='beach'?places.springboard:places.beach,r.ladder?1.85:1.05,{ladder:!!r.ladder,slide:!r.ladder});
 }
 if(id==='track')return begin(places.track,1.55,{tree:true});
 if(id==='ford'&&r.bridge)return goTo({x:70,z:13});
 if(id==='ford'){
   if(!owned('line'))return tell('Bring the handline from Gaia’s grove. The high trail winds north of the spring.');
   if(!r.planks)return hooks.prompt('potter','My cart is on the far bank. The cord is caught in that reed bed. Can you reach it?',[
    'Cast towards the reeds','Cast into the current','Take the high path'],i=>{
     if(i===1)return tell('The cord slips past. Aim for the reeds.');
     if(i===0)begin(state,.75,{repair:true});
   });
   return begin(state,.76,{repair:true});
 }
 if(id==='ropeWest'||id==='ropeEast'){
   const to=id==='ropeEast'?places.ropeWest:places.ropeEast;
   if(r.swing)return begin(to,1.65,{swing:true,assist:true});
   if(!owned('line'))return tell('Twist a handline first.');
   hooks.prompt('ferryman','A net maker is stranded on the cape. Loop your line over the fork. Release as you rise on the far side.',[
     'Swing · Tap Interact on the rise','Swing with assisted release','Stay here'],i=>{
     if(i<2){begin(to,2.25,{swing:true,assist:i===1});tell(i?'Hold tight':'Release on the rise · E or Interact');}
   });
 }
}
function tickReign(dt){
 const r=state.deeds.reign;
 const reflection=attention(state.deeds.thought,state,!!(encounter||gesture||jump||rush||strike||route.length||keys.size));
 if(reflection){refreshNear();changed();tell(reflection);}
 if(r.insight&&elapsed>=r.announce&&!encounter&&!gesture){
   tell(r.insight);r.insight=null;
 }
 if(r.active==='blaze'&&r.fire&&elapsed>r.burnUntil)r.fire=0;
 if(r.field&&r.field.until<=elapsed)r.field=null;
 if(r.route){
   const p=r.route,t=Math.min(1,(elapsed-p.start)/p.duration);
   p.t=t;
   const u=p.swing?.5-.5*Math.cos(t*Math.PI):p.slide?t*t:t;
   state.x=p.x+(p.tx-p.x)*u;state.z=p.z+(p.tz-p.z)*u;
   const arc=Math.sin(t*Math.PI);
   if(p.gift){
     const base=height(p.x,p.z)*(1-u)+height(p.tx,p.tz)*u-height(state.x,state.z);
     p.lift=base+arc*(p.gift==='hermes'?1.6:p.gift==='hades'?-2.1:2.2);
     if(p.gift==='hermes'&&state.deeds.legends.skills.hermes===2)for(const a of state.wildlife)if(a.hp&&a.kind!=='bird'&&distance(a,state)<3&&!p.hit?.includes(a.id)){
       (p.hit??=[]).push(a.id);damageAnimal(a,4);
     }
   }else if(p.swing||p.ladder||p.slide){
     p.lift=height(p.x,p.z)*(1-u)+height(p.tx,p.tz)*u-height(state.x,state.z)-(p.swing?2.85*arc*arc:0);
   }else p.lift=p.tree?5*arc:0;
   moving=true;anim+=dt;
   if(p.swing)nearest={id:p.id,kind:'place'};
   if(t>=1){
     r.route=null;state.x=p.x;state.z=p.z;
     if(p.repair){
       r.planks=(r.planks||0)+1;
       hooks.cue?.('wood');
       if(r.planks===4){r.bridge=true;r.cartStart=elapsed;earn('influence','bridge');reward('The cart road is open · Pick up a storage jar in the fields');}
       else reward(['','Line caught · Haul the deck','Deck raised · Lash both loose planks','One more binding'][r.planks]);
       return true;
     }
     if(p.swing&&!p.assist&&!(p.release>=.49&&p.release<=1)){
       tell('The line swung back · Try again or use assisted release');refreshNear();return true;
     }
     const hide=hiddenUntil,cool=powerReady;
     relocate({x:p.tx,z:p.tz});
     if(p.gift){hiddenUntil=hide;powerReady=cool;strike=null;}
     if(p.swing&&!r.swing){r.swing=true;earn('influence','nets');reward('The net maker ties a permanent return line');}
     if(p.slide)tell('Swallows’ beach · Release the counterweight to climb back');
     if(p.tree){survey({...state,x:places.den.x,z:places.den.z});r.found.track=true;give('silver',3);earn('wisdom','tree');reward('A trail runs west to the wolf den · Three silver');}
   }
   return true;
 }
  if(deep(state.z)&&tickDepth(state,dt,elapsed,jumpHeight(),elapsed<hiddenUntil,tell)){
   relocate({x:0,z:origin+6});r.puzzle.safe=elapsed+1;return true;
 }
 if(r.active==='camp'&&elapsed<hiddenUntil&&distance(state,places.camp)<5)resolveIncident('camp','help');
 if(!underground(state.z)&&!state.aboard&&!encounter){
   for(const id of Object.keys(incidents)){
     if(!r.found[id]&&siteAvailable(id,state)&&distance(state,places[id])<7.5){
       r.found[id]=true;tell(ventures[id][0]+' · '+ventures[id][4]);break;
     }
   }
 }
 return false;
}

function flood(center,radius){
 state.deeds.reign.field={x:center.x,z:center.z,radius,until:elapsed+6};
}
function comboBonus(target,kind){
 if(kind!=='bolt')return 0;
 const {field,chambers,ambush}=state.deeds.reign;
 return (chambers.cliff?1:0)+(ambush>elapsed?1:0)+(field&&distance(target,field)<field.radius?2:0);
}
export function talentName(){
 if(state.aboard||state.deeds.thread&&!deep(state.z))return '';
 if(deep(state.z))return swim(state)?'Dive':'';
 if(underground(state.z))return '';
 return state.actor==='kronos'&&crowned()&&state.chapter!==5?'Rupture':
   state.actor==='rhea'?'Quiet step':hasGifts()?({poseidon:'Flood',hades:'Nightfall',zeus:'Storm dash'})[state.actor]:'';
}
export function talent(){
 const r=state.deeds.reign,name=talentName();
 if(!name||state.paused||gesture||r.route||r.ready>elapsed||name==='Storm dash'&&(jump||rush))return false;
 if(state.actor==='rhea'&&diversion())return tell('The watch is already distracted · Make for the pier');
 r.ready=elapsed+5;
 if(name==='Dive'){
   r.dive=elapsed+2.8;r.ready=elapsed+3.3;
   hooks.cue?.('creak');tell('Underwater · 3 seconds');
 }else if(state.actor==='rhea'){
   hiddenUntil=elapsed+3;state.decoy=null;hooks.cue?.('cloth');tell('Keep walking · Three seconds unseen');
 }else if(state.actor==='hades'){
   r.ambush=elapsed+4;hiddenUntil=elapsed+4;hooks.cue?.('cloth');tell('The shadows deepen · Strike with Zeus');
 }else if(state.actor==='poseidon'){
   flood(state,7);hooks.cue?.('creak');tell('Wet ground · Switch to Zeus and electrify it');
 }else if(state.actor==='zeus'){
   dodgeReady=0;dodge();attackReady=0;attack(null,true);hooks.cue?.('thunder');
 }else{
   strike={kind:'surge',x:state.x,z:state.z,start:elapsed};impact();
   for(const a of state.wildlife)if(a.hp&&a.kind!=='bird'&&distance(state,a)<6&&clearLine(state,a)){
     damageAnimal(a,2);recoil(a,state,12);a.mode='recover';a.timer=2;
   }
   if(distance(state,places.landslip)<4.5&&r.active==='landslip')resolveIncident('landslip','help');
 }
 changed();return true;
}
export function requestAid(){
 const r=state.deeds.reign;
 if(r.track.influence<2||r.aid===state.chapter+1)return;
 r.aid=state.chapter+1;give('rations',2);reward('The village sends two loaves.');
}

// The story remains authoritative. Only stable island points can open optional activities.
const smithBonus=()=>Number(!!state.deeds.legends.seals[2])+Number(!!state.deeds.legends.rescues.camp);
function arcThrough(center,radius,damage,exclude){
 const targets=state.wildlife.filter(a=>a!==exclude&&a.hp&&a.kind!=='bird'&&distance(a,center)<radius).sort((a,b)=>distance(a,center)-distance(b,center)).slice(0,4);
 if(!targets.length)return;
 strike={x:state.x,z:state.z,start:elapsed,kind:'chain',targets:targets.map(({x,z})=>({x,z}))};
 for(const a of targets)damageAnimal(a,damage);
 hooks.cue?.('thunder');
}
function readScrap(id){
 const d=state.deeds.legends,record=tracesOfHome[id];
 if(!record||d.scraps[id])return;
 d.scraps[id]=true;
 const all=Object.keys(tracesOfHome).every(key=>d.scraps[key]);
 log(state,record[0],1);
 if(all){give('silver',6);give('ore',3);}
 stopTravel();hooks.cue?.('relic');changed();save();
 witness(state.actor,record[1]+(all?'  ◆  The quarry family · Six silver and three bronze':'  ◆  '+record[0]+' · +1 renown'));
}
function shakeBranches(){
 const d=state.deeds.legends;
 const nearby=nodes.filter(n=>n.item==='wood'&&distance(n,state)<2.65);
 const tree=nearby.find(n=>tracesOfHome[n.id]&&!d.scraps[n.id])||nearby.find(n=>available(n)&&!(d.fruit[n.id]>d.t));
 if(!tree)return;
 d.fruit[tree.id]=d.t+95;
 give('provisions');hooks.cue?.('wood');changed();
 actionEffect={x:tree.x,z:tree.z,label:'+1 Olives',until:elapsed+1.2};
 readScrap(tree.id);
}
export function leaveTrail(){
 const d=state.deeds.legends;
 if(d.outing){d.outing=null;refreshNear();changed();save();return true;}
 return false;
}
const trailFX={
 note:tell,sound:k=>hooks.cue?.(k),
 marks(a){
   stopTravel();
   if(a.vault){claimVault();return;}
   const n=exploration[a.id].index;
   if(setCarving(a.id,a.carry)){
     if(a.carry===vaultPattern[n]){
       witness('potter',storiesInStone[n][1]+'  ◆  '+state.deeds.signed.filter(Boolean).length+' of 3 households');
     }else tell('The shapes do not match. Inspect the stone to try another inlay.');
   }
 },
 finish(a){
   const d=state.deeds.legends,i=Number(a.id[1]);
   if(a.id[0]==='e'){
     if(i===1){give('ore',2);survey(state,30);}
     if(i===4)give('silver',2);
     tell(prize(a.id,1)+(i===1?' · Chart & bronze':i===4?' · Two in the chest':''));
     return;
   }
   if(i!==d.kiln)return;
   stopTravel();if(i===0)jump=null;
   d.kiln++;
   const title=kiln[i][0],reward=['Two provisions','Double flax harvest','A sail and eight silver'][i];
   if(!i)give('provisions',2);
   if(i===2){d.gear.sail=true;give('silver',8);}
   log(state,title+' · '+reward,2);refreshNear();changed();hooks.cue?.('relic');
   const words=kiln[i][4]+'  ◆  '+reward+' · +2 renown';
   if(i===2&&!hooks.atlas){
     hooks.prompt('potter',words+' Take my skiff around the harbor. See what that sail can do.',['Try the sail','Stay ashore'],choice=>{if(!choice)hooks.trial('sail');});
   }else witness(state.actor,words);
   save();
 }
};
function tickLegend(dt){
 const d=state.deeds.legends??=freshLegend();
 if(d.outing&&(state.aboard||encounter||state.deeds.reign.route||state.chapter!==d.outing.chapter||distance(state,d.outing)>16))d.outing=null;
 if(!state.intro||state.replay||state.deeds.isles.drum||rescue(state))return;
 if(!encounter&&!gesture&&!underground(state.z)&&!indoors(state.z)&&!state.deeds.reign.route){
   advanceLegends({...state,moving,clock:elapsed},dt,tell);
   if(d.outing)advanceTrail(state,dt,jump&&elapsed-jump.start>=.51?-1:jumpHeight(),null,trailFX);
   if(d.ashes>d.t&&!d.burned){
     d.burned=true;
     for(const n of nodes)if(n.item==='wood'&&Math.hypot(n.x+28,n.z-12)<9)state.depleted[n.id]=Date.now()+regrow;
     tell('Smoke clears · The olive trees need time to regrow');
   }
   if(d.t>=d.ashes)d.burned=false;
   if(elapsed-savedAt>9)dirty=true;
 }
 if(d.allies>elapsed&&elapsed>=(d.assist||0)){
   d.assist=elapsed+2;
   arcThrough(state,9,d.units);
   if(encounter?.mode==='exposed')encounter.timer+=.15*d.units;
 }
 if(d.thorns>elapsed)for(const a of state.wildlife)if(a.hp&&distance(a,d.grove)<6){a.mode='recover';a.timer=.6;}
}
function flash(distanceMax,through){
 let pos;
 for(let i=.4;i<=distanceMax;i+=.4){
   const x=state.x+i*heading.x,z=state.z+i*heading.z;
   if(landAt(x,z)!==landAt(state.x,state.z)&&shore(x,z)>.036)break;
   if(!terrainOpen(x,z)&&!through)break;
   if(state.actor==='hades'&&shore(x,z)<=.036)break;
   if((crossing(state)||closedAtGates())&&!terrainOpen(x,z)&&z<-43)break;
   if(walkable(x,z))pos={x,z};else if(!through)break;
 }
 if(!pos)return false;
 stopTravel();keys.clear();held=null;
 const duration=state.actor==='hermes'?.78:state.actor==='hades'?.55:.24;
 state.deeds.reign.route={id:'gift',gift:state.actor,x:state.x,z:state.z,tx:pos.x,tz:pos.z,start:elapsed,duration,lift:0};
 if(state.actor==='zeus'){strike={kind:'chain',x:state.x,z:state.z,start:elapsed,targets:[pos]};hooks.cue?.('thunder');}
 invulnerableUntil=elapsed+duration+.25;
 return true;
}
export function invoke(){
 const d=state.deeds.legends,k=giftKey(state),n=d.skills[k],name=gift(state);
 if(state.paused||gesture||rush||jump||state.deeds.reign.route||underground(state.z)||indoors(state.z)||rescue(state)||state.deeds.isles.drum)return;
 if(!name)return tell('Open Legends · Train a gift');
 if(k==='rhea'&&diversion())return tell('The watch is already distracted · Make for the pier');
 if(d.ready>elapsed)return tell('Gift ready in '+Math.ceil(d.ready-elapsed)+'s');
 if(state.aboard&&k!=='poseidon')return tell('Go ashore to use this gift');
 const here={x:state.x,z:state.z},near=p=>distance(p,state)<9;
 let label=name;
 strike={kind:'surge',...here,start:elapsed};
 if(k==='kronos'){
   const hit=nodes.filter(a=>near(a)&&available(a)&&(['wood','grain'].includes(a.item)||n>1&&a.item==='flint')&&terrainOpen(a.x,a.z)&&!crossesRim(state,a)).slice(0,6);
   if(!hit.length)return tell('Stand closer to a tree, crop or stone');
   for(const a of hit){give(a.item);state.depleted[a.id]=Date.now()+regrow;}
   label+=' · '+hit.length+' gathered';hooks.cue?.('wood');
 }else if(k==='rhea'){
   hiddenUntil=elapsed+(n===2?10:5);d.disguise=hiddenUntil;state.decoy=n===2?here:null;hooks.cue?.('cloth');
 }else if(k==='storm'){
   d.rain=elapsed+14;flood(state,n>2?14:8);hooks.cue?.('thunder');
   if(n>1)for(const a of state.wildlife)if(distance(a,state)<state.deeds.reign.field.radius){a.mode='recover';a.timer=3;}
   if(n===4)arcThrough(state,14,6);
   if(d.events.some(e=>e.i===0)&&near({x:calls[0][2],z:calls[0][3]})){if(d.outing?.id==='e0')d.outing=null;settle(state,0,give);label+=' · The grove survives';}
 }else if(k==='bolt'){
   if(n>=3&&!encounter)flash(9,false);
   arcThrough(state,13,n+1);
   if(encounter){attackReady=0;attack(null,n===4);}
 }else if(k==='crown'||k==='persephone'){
   state.vitality=Math.min(maxHealth(),state.vitality+(k==='persephone'?n:1));
   if(k==='crown'&&n>1){d.units=n===4?3:1;d.allies=elapsed+11;d.ward=n>=3;}
 }else if(k==='hades'){
   if(!encounter)flash(12,true);
   hiddenUntil=elapsed+3;
   if(n>1){d.units=2;d.allies=elapsed+9;}
 }else if(k==='poseidon'){
   flood(state,10);
   for(const a of state.wildlife)if(a.hp&&near(a))recoil(a,state,35);
   if(n>1&&Math.hypot(state.x-61,state.z-13)<14){Object.assign(state.deeds.reign,{bridge:true,planks:4,cartStart:elapsed});label+=' · Ford open';}
   if(state.aboard&&!d.reef&&distance(state,{x:50,z:121})<23){d.reef=true;give('silver',6);label+=' · Six silver surface';}
 }else if(k==='demeter'){
   for(const a of nodes)if(near(a)&&a.item==='wood')delete state.depleted[a.id];
   d.grove=here;d.leaves=elapsed+14;
   if(n===2)d.thorns=d.leaves;
 }else if(k==='hermes'){
   if(!encounter)flash(19,true);
   leap();state.deeds.wing=elapsed+5;
   if(n===2&&encounter)for(const a of state.wildlife)if(a.hp&&near(a)&&a.kind!=='bird')damageAnimal(a,4);
 }
 d.ready=elapsed+(hasTrophy('typhon')?5:8);hooks.cue?.('story');refreshNear();changed();save();tell(label);
}

export function legend(action,id){
 const s=state,d=s.deeds.legends;
 const finish=message=>{refreshNear();changed();save();if(message)tell(message);return true;};
 if(s.replay||gesture||s.deeds.reign.route||s.deeds.isles.drum||rescue(s))return false;
 if(action==='train'){
   if(!Object.hasOwn(training,id))return false;
   if(['storm','bolt','crown'].includes(id))d.branch=id;
   if(renown(s)>0&&(d.skills[id]||0)<training[id].length)d.skills[id]=(d.skills[id]||0)+1;
   return finish();
 }
 if(action==='equip'&&['storm','bolt','crown'].includes(id)&&d.skills[id]){d.branch=id;return finish();}
 if(encounter)return false;
 if(action==='buy'){
   const price=fittings[id]?.[1];if(!price||count('silver')<price||d.gear[id]||id==='cart'&&!d.gear.horse)return false;
   taken('silver',price);d.gear[id]=true;log(s,fittings[id][0]);return finish();
 }
 if(action==='ride'&&(!id||d.gear[id])&&!s.aboard){d.ride=id;return finish(id?'E · Dismount':'On foot · Ride again from Legends');}
 const p=landmarks({...s,clock:elapsed}).find(o=>o.id===id);
 if(!p)return false;
 if(jump||rush)return tell('Come to rest first');
 if(action==='walk'&&distance(s,p)>2.5)return goTo(p,p);
 if(distance(p,s)>2.75)return false;
 stopTravel();
 const i=Number(id[1]),type=id[0];
 if(id==='games')return hooks.legend?.('Games');
 if(id==='sail')return hooks.atlas?tell('Try the sail in 3D mode'):hooks.trial('sail');
 if(id==='stable'){
   if(!d.gear.horse&&!count('grain')&&!count('provisions'))return tell('Bring barley or provisions to tame her');
   if(!d.gear.horse){taken(count('grain')?'grain':'provisions',1);log(s,'Tamed the bay mare',2);}
   d.ride='horse';d.gear.horse=true;return finish('The mare trusts you · E to dismount');
 }
 if(type==='s'&&i===2)return hooks.trial(id);
 if(type==='s'&&i!==3){
   if(i===5)taken('silver',3);
   if(i===4)d.seated=elapsed+5;
   unveil(s,i);finish();
   return hooks.prompt(i===4?'judah':s.actor,[
    '','Inside, a second sky. The potter painted every star from memory.','Under the spray my hand closed around a tiny bronze dolphin.','',
    'Hear the thunder? For the space between the flash and the sound, we both stopped thinking. Stay for another breath.',
    'Three coins in an empty bowl. Tomorrow, six loaves.','I thought it was a scratch. The sun turned and the stone said, “I made this for my sister.”'
   ][i],['Stay a moment · +2 renown'],()=>{});
 }
 if((type==='r'||type==='e')&&!hooks.atlas){
   if(beginTrail(s,p)){hooks.cue?.('story');return finish();}
   return true;
 }
 if(type==='r')return tell('Explore this trail in 3D mode');
 if(type==='e'&&(i===1||i===4)){
   const cost=i===1?'wood':'flint';
   if(!count(cost))return tell(calls[i][1]);
   return hooks.prompt(i===1?'ferryman':'stonecutter',calls[i][1],['Offer one '+goods[cost].name,'Leave'],a=>{
     if(a||!count(cost))return;
     taken(cost,1);give(i===1?'ore':'silver',2);if(i===1)survey(s,30);
     settle(s,i,give);finish('Three silver · +2 renown');
   });
 }
 return hooks.trial(id);
}

export function prize(id,score){
 const s=state,d=s.deeds.legends,i=Number(id.slice(1)),type=id[0];
 if(s.replay||!Number.isFinite(score))return;
 if(type==='e'&&!d.events.some(e=>e.i===i))return 'This call has ended.';
 const first=!d.prizes[id];d.prizes[id]=true;
 const silver=(first?4:1)*(d.seals[5]?2:1);
 give('silver',silver);
 if(type==='e')settle(s,i,give);
 if(type==='s')unveil(s,i);
 if(type==='t'){
   d.seals[i]=true;
   if(i===3&&first)s.vitality++;
   log(s,temples[i][0]+' · '+temples[i][4],first?3:0);
 }
 if(type==='v'){give('ore');log(s,['Shell island','Sea serpent','Cave of pearls','Fisher’s isle'][i],first?2:0);}
 if(type==='g'){
   d.wins[i]=(d.wins[i]||0)+1;d.records[i]=Math.max(d.records[i]||0,score);
   if(d.events.some(e=>e.i===6))settle(s,6,give);
   if(Object.keys(d.wins).length>=3)d.gear.sail=true;
   if(Object.keys(d.wins).length>=5)d.gear.ram=true;
   log(s,games[i][0]+' · Laurel wreath',first?2:0);
 }
 refreshNear();changed();save();hooks.cue?.('duel-win');
 return '+'+silver+' silver'+(type==='t'?' · '+temples[i][4]:type==='g'?' · Wreath '+d.wins[i]:type==='v'?' · Bronze':type==='e'?' · Three more from the village':i===2?' · A tiny bronze dolphin':' · The lost hymn');
}
