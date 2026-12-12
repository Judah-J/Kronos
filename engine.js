import './story.js';
import {places,nodes,spawn,goods,recipes,journey,distance,walkable,solids,shore,activeResident,nearestPlace} from './island.js';
const {chapters,figures}=window.KronosStory;
const key='kronos.island.v1', range=2.75, regrow=55000;
const knownItems=Object.keys(goods);
const keys=new Set(), state={chapter:0,beat:0,actor:'kronos',x:spawn.x,z:spawn.z,inventory:{},depleted:{},angle:.43,zoom:1,paused:false};
let route=[],intent=null, moving=false,facing=1,elapsed=0,savedAt=0,dirty=false,anim=0,actionEffect=null,nearest=null;
let hooks={};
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
export function getState(){return {...state,inventory:{...state.inventory},depleted:{...state.depleted},moving,facing,anim,effect:actionEffect,near:nearest};}
function changed(){dirty=true;hooks.change?.(getState());}
function tell(text){hooks.notice?.(text);}
function save(){
  if(!dirty)return;try{localStorage.setItem(key,JSON.stringify({chapter:state.chapter,beat:state.beat,actor:state.actor,x:state.x,z:state.z,inventory:state.inventory,depleted:state.depleted,angle:state.angle,zoom:state.zoom}));}catch{}
  dirty=false;savedAt=elapsed;
}
function restore(){
  let data;try{data=JSON.parse(localStorage.getItem(key))||JSON.parse(localStorage.getItem('kronos.chronicle.v2'))||{};}catch{data={};}
  state.chapter=validInt(data.chapter,5);state.beat=validInt(data.beat,chapters[state.chapter].beats.length);
  state.actor=chapters[state.chapter].cast.includes(data.actor)?data.actor:chapters[state.chapter].cast[0];
  const islandSave=Number.isFinite(data.x)&&Number.isFinite(data.z)&&walkable(data.x,data.z);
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
export function keyMove(key,pressed){if(pressed&&!state.paused){keys.add(key);route=[];intent=null;}else keys.delete(key);}
export function camera(delta,zoom=0){state.angle+=delta;state.zoom=clamp(state.zoom+zoom,.7,1.35);changed();save();}
export function selectActor(index){
  const id=chapters[state.chapter].cast[index];if(!id||state.actor===id)return;
  state.actor=id;changed();refreshNear();save();tell(figures[id].name+' leads the way.');
}
export function restart(){
  Object.assign(state,{chapter:0,beat:0,actor:'kronos',x:spawn.x,z:spawn.z,inventory:{},depleted:{},angle:.43,zoom:1});
  route=[];intent=null;actionEffect=null;moving=false;keys.clear();refreshNear();changed();save();
}
function taken(id,n){state.inventory[id]=count(id)-n;}
export function craft(id){
  const r=recipes[id];if(!r)return false;
  if(!enough(r.cost)){tell('Still needed: '+shortage(r.cost)+'.');return false;}
  Object.entries(r.cost).forEach(([item,n])=>taken(item,n));state.inventory[id]=count(id)+1;changed();save();hooks.cue?.('craft');tell(goods[id].name+' crafted.');return true;
}
export function nearbyMaterial(item) {return nodes.filter(n=>n.item===item&&available(n)).sort((a,b)=>distance(a,state)-distance(b,state))[0];}
function refreshNear(){
  const target=destination();const candidates=[];
  for(const [id,p] of Object.entries(places)){
    const dist=distance(state,p);if(dist<=range)candidates.push({kind:'place',id,dist,priority:target?.place===id?0:2});
  }
  for(const n of nodes){
    const dist=distance(state,n);if(dist<=range&&available(n))candidates.push({kind:'node',id:n.id,dist,priority:1});
  }
  candidates.sort((a,b)=>a.priority-b.priority||a.dist-b.dist);
  const next=candidates[0]||null;
  if(next?.id!==nearest?.id){nearest=next;hooks.near?.(next);}else nearest=next;
}
export function actionLabel(target=nearest){
  if(!target)return 'Explore';
  if(target.kind==='node')return 'Gather '+goods[nodes.find(n=>n.id===target.id).item].name.toLowerCase();
  const visitor=activeResident(target.id,state);
  if(destination()?.place===target.id)return step().label;
  return 'Speak to '+visitor.name;
}
export function interact(target=nearest){
  if(state.paused||!target)return;
  if(target.kind==='node'){
    const n=nodes.find(v=>v.id===target.id);if(!n||distance(n,state)>range+.05)return;
    if(!available(n)){tell('This patch is growing back.');return;}
    state.inventory[n.item]=count(n.item)+1;state.depleted[n.id]=Date.now()+regrow;
    actionEffect={x:n.x,z:n.z,label:'+1 '+goods[n.item].name,until:elapsed+1.25};
    refreshNear();changed();save();hooks.cue?.('gather');tell('+1 '+goods[n.item].name);return;
  }
  const p=places[target.id];if(!p||distance(p,state)>range+.05)return;
  const dest=destination(),current=step(),who=activeResident(target.id,state);
  if(!dest||dest.place!==target.id){hooks.dialogue?.(who.name,who.visit);return;}
  if(current.actor&&current.actor!==state.actor){hooks.switcher?.(current.actor);return;}
  if(!enough(dest.needs)){hooks.missing?.(dest.needs);return;}
  Object.entries(dest.needs).forEach(([id,n])=>taken(id,n));
  state.beat++;actionEffect={x:p.x,z:p.z,label:'✦',until:elapsed+1.3};refreshNear();changed();save();hooks.cue?.('story');
  hooks.story?.(who.name,current.text);
}
export function nextChapter(){
  if(!atEnd()||complete())return;
  state.chapter++;state.beat=0;state.actor=chapters[state.chapter].cast[0];route=[];intent=null;refreshNear();changed();save();
}
function clearLine(a,b){
  const dx=b.x-a.x,dz=b.z-a.z,length2=dx*dx+dz*dz;
  if(length2<.000001)return walkable(b.x,b.z);
  for(const o of solids){
    const t=clamp(((o.x-a.x)*dx+(o.z-a.z)*dz)/length2,0,1);
    if((a.x+dx*t-o.x)**2+(a.z+dz*t-o.z)**2<o.r*o.r)return false;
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
  if(state.paused||!point||!walkable(point.x,point.z)){if(!state.paused)tell('Choose a spot on the island path.');return false;}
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
  if(actionEffect&&elapsed>actionEffect.until)actionEffect=null;
  for(const [id,t] of Object.entries(state.depleted))if(t<=Date.now()){delete state.depleted[id];changed();}
  let dx=0,dz=0;const prevX=state.x,prevZ=state.z;
  if(keys.size){
    const h=Number(keys.has('right'))-Number(keys.has('left')),v=Number(keys.has('down'))-Number(keys.has('up'));
    dx=h*Math.cos(state.angle)+v*Math.sin(state.angle);dz=-h*Math.sin(state.angle)+v*Math.cos(state.angle);
  }else if(route.length){
    const p=route[0],dist=distance(state,p);
    if(intent&&distance(state,route.at(-1))<=1.85){const target=intent;route=[];intent=null;interact(target);}
    else if(dist<.001){state.x=p.x;state.z=p.z;route.shift();}
    else{dx=p.x-state.x;dz=p.z-state.z;}
  }
  const length=Math.hypot(dx,dz),speed=7.5;
  if(length>.001){
    const delta=Math.min(speed*dt,route.length?distance(state,route[0]):100);
    const xx=state.x+dx/length*delta,zz=state.z+dz/length*delta;
    if(walkable(xx,zz)){state.x=xx;state.z=zz;}
    else if(!route.length){if(walkable(xx,state.z))state.x=xx;if(walkable(state.x,zz))state.z=zz;}
    else{route=[];intent=null;}
    const lateral=dx*Math.cos(state.angle)-dz*Math.sin(state.angle);if(Math.abs(lateral)>.07)facing=Math.sign(lateral);
  }
  moving=Math.hypot(state.x-prevX,state.z-prevZ)>.0001;
  if(moving){dirty=true;anim+=dt;}
  refreshNear();
  if(dirty&&elapsed-savedAt>1.5)save();
}
export function region(){return places[nearestPlace(state.x,state.z)].name;}
