import './story.js?v=20261213-action4';
import {places,nodes,spawn,goods,recipes,journey,docks,landAt,barrier,playerRadius,distance,walkable,solids,shore,activeResident,residentVisible,nearestPlace} from './island.js?v=20261213-action4';
const {chapters,figures}=window.KronosStory;
const range=2.75, regrow=55000;
// Keep chapter replay snapshots within the current page only.
let savedJourney=null;
const knownItems=Object.keys(goods);
const keys=new Set(), state={chapter:0,beat:0,actor:'kronos',x:spawn.x,z:spawn.z,inventory:{},depleted:{},angle:.43,zoom:1,paused:false,aboard:false,port:"main",intro:false};
let route=[],intent=null, moving=false,facing=1,elapsed=0,savedAt=0,dirty=false,anim=0,actionEffect=null,nearest=null;
let hooks={},gesture=null,battleWon=false;
export const boat=()=>state.chapter>2||state.chapter===2&&state.beat>=2;
export function finishIntro(){state.intro=true;changed();save();}
function validInt(value,limit){return Number.isInteger(value)?Math.max(0,Math.min(limit,value)):0;}
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const step=()=>chapters[state.chapter].beats[state.beat];
export const destination=()=>journey[state.chapter][state.beat] || null;
export const atEnd=()=>!step();
export const complete=()=>state.chapter===5&&atEnd();
export const available=node=>!(state.depleted[node.id]>Date.now());
export const count=id=>state.inventory[id]||0;
export const enough=needs=>Object.entries(needs).every(([id,n])=>count(id)>=n);
export function shortage(needs){return Object.entries(needs).filter(([id,n])=>count(id)<n).map(([id,n])=>(n-count(id))+' '+goods[id].name.toLowerCase()).join(', ');}
export function getState(){return {...state,inventory:{...state.inventory},depleted:{...state.depleted},moving,facing,anim,effect:actionEffect,near:nearest,gesture:gesture&&{...gesture,t:(elapsed-gesture.start)/.55}};}
function changed(){const idx=solids.indexOf(barrier);if(state.chapter===0&&state.beat<3){if(idx<0)solids.push(barrier);}else if(idx>=0)solids.splice(idx,1);dirty=true;hooks.change?.(getState());}
function tell(text){hooks.notice?.(text);}
function save(){
  if(!dirty||state.replay)return;savedJourney=structuredClone({chapter:state.chapter,beat:state.beat,actor:state.actor,x:state.x,z:state.z,inventory:state.inventory,depleted:state.depleted,angle:state.angle,zoom:state.zoom,version:2,aboard:state.aboard,port:state.port,intro:state.intro});
  dirty=false;savedAt=elapsed;
}
function restore(){
  const data=savedJourney?structuredClone(savedJourney):{};
  state.chapter=validInt(data.chapter,5);state.beat=validInt(data.beat,chapters[state.chapter].beats.length);
  state.actor=chapters[state.chapter].cast.includes(data.actor)?data.actor:chapters[state.chapter].cast[0];
  state.intro=data.version===2?!!data.intro:Number.isInteger(data.chapter);state.port=Object.hasOwn(docks,data.port)?data.port:'main';state.aboard=boat()&&data.aboard===true&&shore(data.x,data.z)<0;
  if(data.version!==2){data.x*=1.5;data.z*=1.5;state.beat=([ [0,1,2,3],[0,2,3,3,3,3,3,4],[0,2,3,4],[0,1,2,3],[0,2,3,4,5,6],[0,1,2] ][state.chapter][data.beat])||0;}
  const islandSave=state.aboard||Number.isFinite(data.x)&&Number.isFinite(data.z)&&walkable(data.x,data.z);
  state.x=islandSave?data.x:spawn.x;state.z=islandSave?data.z:spawn.z;
  state.inventory=Object.fromEntries(knownItems.map(item=>[item,validInt(data.inventory?.[item],99999)]));
  state.depleted=Object.fromEntries(nodes.filter(n=>Number.isFinite(data.depleted?.[n.id])&&data.depleted[n.id]>Date.now()).map(n=>[n.id,Math.min(Date.now()+regrow,data.depleted[n.id])]));
  state.angle=Number.isFinite(data.angle)?data.angle:.43;state.zoom=Number.isFinite(data.zoom)?clamp(data.zoom,.7,1.35):1;
}
export function start(callbacks){
  hooks=callbacks;restore();refreshNear();changed();
  window.addEventListener('pagehide',save);
  window.addEventListener('blur',()=>{keys.clear();save();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();save();}});
}
export function pause(value){state.paused=value;keys.clear();moving=false;if(value)save();}
export function keyMove(key,pressed){if(pressed&&!state.paused){keys.add(key);if(key!=='sprint'){route=[];intent=null;}}else keys.delete(key);}
export function camera(delta,zoom=0){state.angle+=delta;state.zoom=clamp(state.zoom+zoom,.7,1.35);changed();save();}
export function selectActor(index){
  const id=chapters[state.chapter].cast[index];if(state.chapter===3&&!atEnd()||!id||state.actor===id)return;
  state.actor=id;changed();refreshNear();save();tell(figures[id].name+' leads the way.');
}
export function restart(){
  Object.assign(state,{chapter:0,beat:0,actor:'kronos',x:spawn.x,z:spawn.z,inventory:{},depleted:{},angle:.43,zoom:1,intro:false,aboard:false,port:"main"});gesture=null;battleWon=false;
  route=[];intent=null;actionEffect=null;moving=false;keys.clear();refreshNear();changed();save();
}
function taken(id,n){state.inventory[id]=count(id)-n;}
export function craft(id){
  const r=recipes[id];if(!r)return false;
  if(!enough(r.cost)){tell('Still needed: '+shortage(r.cost)+'.');return false;}
  Object.entries(r.cost).forEach(([item,n])=>taken(item,n));state.inventory[id]=count(id)+1;changed();save();hooks.cue?.('craft');tell(goods[id].name+' crafted.');return true;
}
export function nearbyMaterial(item) {return nodes.filter(n=>n.item===item&&available(n)&&landAt(n.x,n.z)===landAt(state.x,state.z)).sort((a,b)=>distance(a,state)-distance(b,state))[0];}
function refreshNear(){
  const target=destination();const candidates=[];
  if(boat())for(const [id,d] of Object.entries(docks)){const dist=distance(state,state.aboard?d.water:d.land);if((state.aboard||state.port===id)&&dist<3.9)candidates.push({kind:"dock",id,dist,priority:.5});}
  if(!state.aboard)for(const [id,p] of Object.entries(places)){
    const dist=distance(state,p);if((residentVisible(id,state)||target?.place===id)&&dist<=range)candidates.push({kind:'place',id,dist,priority:target?.place===id?0:2});
  }
  if(!state.aboard)for(const n of nodes){
    const dist=distance(state,n);if(dist<=range&&available(n))candidates.push({kind:'node',id:n.id,dist,priority:1});
  }
  candidates.sort((a,b)=>a.priority-b.priority||a.dist-b.dist);
  const next=candidates[0]||null;
  if(next?.id!==nearest?.id){nearest=next;hooks.near?.(next);}else nearest=next;
}
export function actionLabel(target=nearest){
  if(!target)return 'Explore';
  if(target.kind==='dock')return state.aboard?'Moor the skiff':'Launch the skiff';
  if(target.kind==='node')return 'Gather '+goods[nodes.find(n=>n.id===target.id).item].name.toLowerCase();
  const visitor=activeResident(target.id,state);
  if(destination()?.place===target.id)return step().label;
  return 'Speak to '+visitor.name;
}
export function interact(target=nearest){
  if(state.paused||gesture||!target)return;
  if(target.kind==='dock'){const d=docks[target.id];if(!boat()||distance(state,state.aboard?d.water:d.land)>4)return;state.aboard=!state.aboard;state.port=target.id;Object.assign(state,state.aboard?d.water:d.land);route=[];intent=null;refreshNear();changed();save();tell(state.aboard?'Steer with arrows or tap open water.':'Skiff moored.');return;}if(state.aboard)return;
  if(target.kind==='node'){
    const n=nodes.find(v=>v.id===target.id);if(!n||distance(n,state)>range+.05)return;
    if(!available(n)){tell('This patch is growing back.');return;}
    if(n.item==='grain'&&state.chapter===0&&state.beat<2){tell('Receive Gaia’s sickle first.');return;}gesture={...n,start:elapsed};route=[];intent=null;moving=false;return;
  }
  const p=places[target.id];if(!p||distance(p,state)>range+.05)return;
  const dest=destination(),current=step(),who=activeResident(target.id,state);
  if(!dest||dest.place!==target.id){hooks.dialogue?.(who.name,who.visit);return;}
  if(current.actor&&current.actor!==state.actor){hooks.switcher?.(current.actor);return;}
  if(current.encounter&&!battleWon){hooks.fight?.(current.encounter,()=>{battleWon=true;interact(target);});return;}
  battleWon=false;
  if(!enough(dest.needs)){hooks.missing?.(dest.needs);return;}
  Object.entries(dest.needs).forEach(([id,n])=>taken(id,n));
  state.beat++;actionEffect={x:p.x,z:p.z,label:'✦',until:elapsed+1.3};refreshNear();changed();save();hooks.cue?.('story');
  hooks.story?.(who,current);
}
export function replayChapter(i){if(!complete()||!chapters[i])return;state.replay=true;Object.assign(state,{chapter:i,beat:0,x:spawn.x,z:spawn.z,port:'main',aboard:false,actor:chapters[i].cast[0],inventory:{},depleted:{}});route=[];intent=null;gesture=null;refreshNear();changed();}
export function exitReplay(){if(!state.replay)return;state.replay=false;restore();route=[];intent=null;gesture=null;refreshNear();changed();}
export function nextChapter(){
  if(!atEnd()||complete())return;
  state.chapter++;state.beat=0;state.actor=chapters[state.chapter].cast[0];route=[];intent=null;refreshNear();changed();save();
}
function clearLine(a,b){
  const dx=b.x-a.x,dz=b.z-a.z,length2=dx*dx+dz*dz;
  if(length2<.000001)return walkable(b.x,b.z);
  for(const o of solids){
    const t=clamp(((o.x-a.x)*dx+(o.z-a.z)*dz)/length2,0,1);
    if((a.x+dx*t-o.x)**2+(a.z+dz*t-o.z)**2<(o.r+playerRadius)**2)return false;
  }
  const n=Math.ceil(Math.sqrt(length2)/.35);
  for(let i=1;i<=n;i++)if(shore(a.x+dx*i/n,a.z+dz*i/n)<=.036)return false;
  return true;
}
// Search the walkable surface only when the direct line crosses a cliff or landmark.
function findRoute(goal){
  if(clearLine(state,goal))return [goal];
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
  const points=[goal];while(found.prev){points.unshift({x:found.x*cell,z:found.z*cell});found=found.prev;}
  points.unshift({x:sx*cell,z:sz*cell});
  return points;
}
const directions=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
export function goTo(point,target=null){
  if(state.paused||gesture||!point)return false;
  const port=landAt(point.x,point.z),here=landAt(state.x,state.z);
  if(state.aboard){if(port){point=docks[port].water;target={kind:'dock',id:port};}if(shore(point.x,point.z)>0)return false;keys.clear();route=[point];intent=target;return true;}
  if(here&&port&&port!==here){if(!boat()){tell('Repair the skiff to cross.');return false;}return goTo(docks[here].land,{kind:'dock',id:here});}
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
  const n=nearbyMaterial(item);if(!n){tell('The patches are growing back. Try again shortly.');return false;}
  return goTo(n,{kind:'node',id:n.id});
}
export function waypoint(){return route.at(-1);}
export function tick(dt){
  if(state.paused)return;elapsed+=dt;
  if(gesture){if(!gesture.contact&&elapsed-gesture.start>=.32){gesture.contact=true;hooks.cue?.(gesture.item);}if(elapsed-gesture.start<.55)return;const n=gesture;gesture=null;state.inventory[n.item]=count(n.item)+1;state.depleted[n.id]=Date.now()+regrow;actionEffect={x:n.x,z:n.z,label:'+1 '+goods[n.item].name,until:elapsed+1};refreshNear();changed();save();tell(actionEffect.label);return;}
  if(actionEffect&&elapsed>actionEffect.until)actionEffect=null;
  for(const [id,t] of Object.entries(state.depleted))if(t<=Date.now()){delete state.depleted[id];changed();}
  let dx=0,dz=0;const prevX=state.x,prevZ=state.z;
  if(['up','down','left','right'].some(key=>keys.has(key))){
    const h=Number(keys.has('right'))-Number(keys.has('left')),v=Number(keys.has('down'))-Number(keys.has('up'));
    dx=h*Math.cos(state.angle)+v*Math.sin(state.angle);dz=-h*Math.sin(state.angle)+v*Math.cos(state.angle);
  }else if(route.length){
    const p=route[0],dist=distance(state,p);
    if(intent&&distance(state,route.at(-1))<=1.6&&distance(state,intent.kind==='node'?nodes.find(n=>n.id===intent.id):intent.kind==='dock'?(state.aboard?docks[intent.id].water:docks[intent.id].land):places[intent.id])<=range-.1){const target=intent;route=[];intent=null;interact(target);}
    else if(dist<.001){state.x=p.x;state.z=p.z;route.shift();}
    else{dx=p.x-state.x;dz=p.z-state.z;}
  }
  const length=Math.hypot(dx,dz),speed=state.aboard?6:keys.has('sprint')?15:10,free=state.aboard?(x,z)=>shore(x,z)<.005&&Math.abs(x)<130&&z<118&&z>-65:walkable;
  if(length>.001){
    const delta=Math.min(speed*dt,route.length?distance(state,route[0]):100);
    const parts=Math.max(1,Math.ceil(delta/.16));
    for(let i=0;i<parts;i++){
    const xx=state.x+dx/length*delta/parts,zz=state.z+dz/length*delta/parts;
    if(free(xx,zz)){state.x=xx;state.z=zz;}
    else if(!route.length){if(free(xx,state.z))state.x=xx;if(free(state.x,zz))state.z=zz;}
    else{route=[];intent=null;break;}
    }
    const lateral=dx*Math.cos(state.angle)-dz*Math.sin(state.angle);if(Math.abs(lateral)>.07)facing=Math.sign(lateral);
  }
  moving=Math.hypot(state.x-prevX,state.z-prevZ)>.0001;
  if(moving){dirty=true;const step=state.aboard?1.6:.48,before=Math.floor(anim/step);anim+=dt*(keys.has('sprint')&&!state.aboard?1.5:1);if(before!==Math.floor(anim/step))hooks.cue?.(state.aboard?"creak":"step");}
  refreshNear();
  if(dirty&&elapsed-savedAt>1.5)save();
}
export function region(){if(state.aboard)return 'Cretan Sea';return places[nearestPlace(state.x,state.z)].name;}
