import {warrior,stats,stride,volley,companies} from './forces.js?v=20261228-guardian1';
const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);

// Each island has a beachhead, roads, civilian plots, a defended stronghold and a storehouse.
// Home and expedition clocks never advance together. No one attacks a town left offscreen.
const islands=[
 {name:'Amber Strand',tag:'Farm country',color:'#a6af61',sand:'#f4d49b',sea:'#387f80',reward:6,
  detail:'Follow the grain road past the orchards. Break the spear line at the north gate.',
  fort:[0,-6],troops:[[-2,1,'spear'],[2,-3,'bow'],[0,-5,'spear']],
  roads:[[0,7,0,-5],[-7,1,6,1],[-5,1,-5,-4],[4,4,4,-3],[-4,-4,3,-4]],
  plots:{house:[[-2,3],[-4,2],[3,3],[5,2],[-6,0],[-6,-2],[3,-3]],market:[[2,0]],well:[[-1,0]],barracks:[[-2,-5]],
   field:[[-4,3],[-5,3],[-5,4],[4,2],[5,0],[6,0]],olive:[[-7,-1],[-7,-3],[6,2],[7,1]],garden:[[-1,-5],[1,-5],[1,4]],
   lamp:[[-1,6],[1,6],[-1,-3],[1,-3]],wall:[[-3,-2],[-2,-2],[-1,-2],[1,-2],[2,-2],[3,-2]],gate:[[0,-2]],pine:[[-4,-5],[4,-5],[-3,5],[7,-2]]},
  beds:{grain:[[-2,5],[2,4],[-3,3],[3,2],[2,-4]],wood:[[-4,5],[5,4],[7,0],[-6,-3]],clay:[[-3,0],[2,-1]],flint:[[5,-2]]}},
 {name:'Flintwatch',tag:'Quarry coast',color:'#99a178',sand:'#d6bf99',sea:'#3d7180',reward:10,
  detail:'Archers guard the eastern quarry. Advance along the west road to reach the hill fort.',
  fort:[-5,-3],troops:[[2,2,'horse'],[5,-2,'bow'],[-2,0,'spear'],[-5,-2,'bow'],[-4,-3,'horse']],
  roads:[[0,7,0,2],[-6,2,6,2],[-4,2,-4,-2],[5,2,5,-4],[5,-4,-3,-4],[-1,-3,-1,1]],
  plots:{house:[[-3,3],[2,3],[-5,3],[-6,1],[-6,-2],[2,-5],[6,-1]],mine:[[6,0],[3,-2],[4,-5]],kiln:[[3,1]],barracks:[[-6,-3]],
   well:[[1,1]],market:[[-1,3]],temple:[[-2,-5]],lamp:[[-3,1],[-5,1],[4,0],[3,-4],[-1,5]],pine:[[7,1],[3,5],[-5,4],[-7,0],[-7,-2],[-6,-4],[0,-6]],
   wall:[[-7,0],[-6,0],[-5,0],[-3,0],[-2,-1],[-2,-2],[-2,-3],[-2,-4]],gate:[[-4,0]],garden:[[-3,-3],[-4,-4]]},
  beds:{flint:[[-2,5],[2,5],[3,3],[6,1],[4,-2],[1,-4],[-5,-1]],wood:[[-3,4],[-6,3],[2,-2]],clay:[[0,-2],[7,0],[-3,-5]],grain:[[1,4]]}},
 {name:'Cape of Ash',tag:'Fortified kilns',color:'#ac925a',sand:'#e8b57f',sea:'#316d70',reward:16,
  detail:'Cavalry patrol the outer road. Use the storm at the twin gates and take the potters’ treasury.',
  fort:[3,-5],troops:[[-3,3,'horse'],[3,2,'horse'],[-5,0,'bow'],[2,-1,'spear'],[6,-2,'bow'],[2,-4,'bow'],[3,-4,'spear']],
  roads:[[0,7,0,2],[-6,2,6,2],[-5,2,-5,-3],[3,2,3,-4],[-5,-3,5,-3],[0,-3,0,-6],[6,2,6,-3]],
  plots:{house:[[-6,1],[-4,4],[-4,-1],[-1,3],[1,3],[5,3],[5,0],[-3,-5]],market:[[1,1]],barracks:[[5,-4],[-4,-4]],acropolis:[[0,-5]],
   kiln:[[-6,-2],[-4,-2],[-2,-2],[4,0]],mine:[[-3,0]],statue:[[2,-5]],pine:[[-7,2],[-5,4],[4,4],[6,0],[-6,-4],[-2,-6],[4,-5]],garden:[[1,-4],[4,-4]],
   lamp:[[-1,5],[1,5],[2,1],[4,1],[-5,-4],[4,-3]],wall:[[-1,-1],[0,-1],[1,-1],[3,-1],[4,-1],[5,-1],[7,-1],[-1,-2],[-1,-4],[-1,-5]],gate:[[2,-1],[6,-1]]},
  beds:{clay:[[-2,4],[2,4],[-6,-1],[-3,-2],[-4,0],[4,-2]],tile:[[4,3],[-3,-4],[5,-2],[1,-5]],grain:[[1,0],[-5,3]],wood:[[-2,1],[5,1]],flint:[[-6,0],[0,-4]]}}
];
const key=q=>q.x+','+q.z,point=([x,z])=>({x,z}),snap=p=>({x:Math.round(p.x),z:Math.round(p.z)});
const colors={grain:'Barley',flint:'Flint',wood:'Wood',clay:'Clay',tile:'Tiles'};
const empty=()=>({wood:0,grain:0,flint:0,clay:0,tile:0});
const closest=(from,list)=>list.reduce((a,b)=>!a||distance(from,b)<distance(from,a)?b:a,null);
export const landing={x:0,z:7};
export const radius=(i,t)=>1+.065*Math.sin(3*t+i*1.8)+.05*Math.cos(5*t+i)+.043*Math.sin(7*t-2*i);
function mapIsland(spec,id){
 const town=[],nodes=[],blocked=new Set(),roads=new Set(),busy=new Set(),tiles=[];
 const add=(p,type,solid=true)=>{
   if(busy.has(key(p)))return;
   busy.add(key(p));if(solid)blocked.add(key(p));
   town.push({...p,type,paint:(id+(p.x+p.z)%2+2)%3,high:type==='house'&&p.x%3===0,hp:18,turn:type==='wall'&&((id===1&&p.x===-2&&p.z<0)||(id===2&&p.x===-1&&p.z<-1))?1:0});
 };
 const fort={...point(spec.fort),type:'treasury'},pier={x:0,z:10.2*radius(id,Math.PI/2)+.7};
 add(fort,'treasury');add(pier,'ship');
 for(const [kind,list] of Object.entries(spec.beds))for(const pos of list){
   const p=point(pos);busy.add(key(p));nodes.push({...p,type:kind,wild:true,id:nodes.length});
 }
 for(const [type,list] of Object.entries(spec.plots))for(const pos of list)add(point(pos),type,!['field','gate','garden'].includes(type));
 for(const [x,z,u,v] of spec.roads)for(let j=0;j<=Math.abs(x-u)+Math.abs(z-v);j++){
   const p={x:x+Math.sign(u-x)*j,z:z+Math.sign(v-z)*j};
   if(!busy.has(key(p))){add(p,'path',false);roads.add(key(p));}
 }
 for(let x=-11;x<=11;x++)for(let z=-10;z<=10;z++){
   const a=Math.atan2(z/10.2,x/11.6);
   if(Math.hypot(x/11.6,z/10.2)<radius(id,a)-.122&&!blocked.has(key({x,z})))tiles.push({x,z});
 }
 const floor=new Set(tiles.map(key));
 return {...spec,id,town,nodes,fort,pier,tiles,roads,open:p=>floor.has(key(p))};
}
export const destinations=islands.map(mapIsland);
export function walk(map,from,to,reach=0){
 const start=snap(from),queue=[start],seen=new Map([[key(start),null]]);
 for(const q of queue){
   if(distance(q,to)<=reach+.01){
     const steps=[];for(let p=q;p;p=seen.get(key(p)))steps.unshift(p);
     if(distance(from,steps[0])<.015)steps.shift();
     return steps;
   }
   const options=[{x:q.x+1,z:q.z},{x:q.x-1,z:q.z},{x:q.x,z:q.z+1},{x:q.x,z:q.z-1}];
   for(const n of options.sort((a,b)=>distance(a,to)-distance(b,to)))if(map.open(n)&&!seen.has(key(n))){
     seen.set(key(n),q);queue.push(n);
   }
 }
 return null;
}
export function passage(s,i){
 if(!destinations[i])return 'Choose an island';
 if(s.defense.warning||s.defense.foes.length)return 'Defend your kingdom first';
 if(!s.sites.some(q=>q.type==='harbor'))return 'Build a harbor at the shore';
 if(!s.council.fleet)return 'Outfit a ship at your harbor';
 const wait=Math.ceil((s.routes?.[i]?.until||0)-s.t);
 return wait>0?'Restocking · '+wait+'s':'';
}
export const capacity=s=>12+s.council.fleet*4;
export const load=a=>Object.values(a.cargo).reduce((n,x)=>n+x,0);
export function depart(s,i){
 if(s.away||passage(s,i))return false;
 const map=destinations[i],spawn=[[-1,7],[0,6],[1,8],[1,7],[-2,7],[0,8]].map(point).filter(map.open);
 for(const p of map.tiles.filter(q=>distance(q,landing)>0&&distance(q,landing)<3))if(!spawn.some(o=>key(o)===key(p)))spawn.push(p);
 s.away={id:i,hero:{...landing},t:0,bolt:0,storm:0,hp:24,cargo:empty(),taken:[],won:false,advance:true,
   roster:s.defense.roster.map((a,j)=>warrior(spawn[j],false,j,a.arm)),
   engaged:false,foes:map.troops.map(([x,z,arm],j)=>warrior({x,z},true,j,arm,undefined,j===map.troops.length-1))};
 return true;
}
function count(x,max){return Number.isInteger(x)&&x>=0&&x<=max?x:0;}
export function restoreFleet(s,data){
 s.routes=destinations.map((_,i)=>({wins:count(data.routes?.[i]?.wins,1e6),until:count(data.routes?.[i]?.until,s.t+240)}));
 const old=data.away;
 if(!old||!Number.isInteger(old.id)||!destinations[old.id])return;
 const i=old.id,map=destinations[i],delay=s.routes[i].until;
 s.routes[i].until=0;
 if(!depart(s,i)){s.routes[i].until=delay;return;}
 const a=s.away;
 const position=(p,q)=>{
   if(Number.isFinite(q?.x)&&Number.isFinite(q.z)&&map.open(snap(q))){p.x=q.x;p.z=q.z;}
 };
 position(a.hero,old.hero);
 a.hp=count(old.hp,24)||1;a.t=Math.max(0,Math.min(1e6,Number(old.t)||0));
 const cool=t=>Number.isFinite(t)?Math.max(0,Math.min(a.t+10,t)):0;
 a.bolt=cool(old.bolt);a.storm=cool(old.storm);a.advance=old.advance!==false;a.engaged=!!old.engaged;
 for(const k of Object.keys(a.cargo))a.cargo[k]=count(old.cargo?.[k],capacity(s)-load(a));
 a.taken=map.nodes.filter(n=>Array.isArray(old.taken)&&old.taken.includes(n.id)).map(n=>n.id);
 for(const list of ['roster','foes'])for(const q of a[list]){
   const u=old[list]?.[q.index];if(!u)continue;
   position(q,u);q.hp=count(u.hp,q.max);q.attack=cool(u.attack);q.alert=!!u.alert;
 }
 a.won=!!old.won&&a.foes.every(f=>!f.hp);
}

export function expedition(s,cam,update,cue,returnHome,motion=true){
 const a=s.away,map=destinations[a.id],actor={...a.hero,role:'zeus',face:1},shots=[];
 const state={rest:{},hero:a.hero,sites:map.town,t:a.t,defense:{roster:a.roster,foes:a.foes,boats:[]},blessed:s.blessed,rain:0};
 const m={s:state,map,taken:a.taken,raid:a,cam,motion,actor,shots,walkers:[],trail:[],job:null,focus:null,selection:null};
 const enemies=()=>a.foes.filter(p=>p.hp>0),allies=()=>a.roster.filter(p=>p.hp>0);
 const available=()=>map.nodes.filter(q=>!a.taken.includes(q.id));
 const hit=(from,to,n)=>{
   volley(shots,a.t,from,to,from===actor);
   if(to===actor)a.hp=Math.max(0,a.hp-n);
   else{to.hp=Math.max(0,to.hp-n);to.alert=true;}
   cue(from===actor?'thunder':from.arm==='bow'?'cloth':'flint');
 };
 const at=p=>available().find(q=>key(q)===key(p))||map.town.find(q=>key(q)===key(p));
 function stop(){m.job=m.focus=m.selection=null;m.trail=[];actor.walking=false;}
 function travel(q,reach,task){
   const path=walk(map,actor,q,reach);
   if(!path){update('Use the roads to reach the other side');return false;}
   stop();m.trail=path;cam.follow=true;
   if(task!=='home')a.engaged=true;
   if(task){m.job={dest:q,task,active:false,progress:0,tool:({flint:'hammer',wood:'axe',grain:'sickle'})[q.type]||'bowl'};m.selection=q;}
   return true;
 }
 function strike(q=closest(actor,enemies())){
   if(!q?.hp)return update('The treasury is unguarded');
   if(distance(actor,q)>4.6){
     if(travel(q,4.15,'pursuit')){m.focus=q;update('Closing in for a lightning strike');}
     return;
   }
   if(a.t<a.bolt)return;
   stop();a.engaged=true;m.focus=q;actor.face=q.x-q.z>actor.x-actor.z?1:-1;
   a.bolt=a.t+.96;hit(actor,q,4);
 }
 function tempest(){
   if(a.t<a.storm)return;
   const group=enemies().filter(p=>distance(actor,p)<=4.9);
   if(!group.length)return update('Move closer · Storm reaches five plots');
   a.engaged=true;
   for(const p of group){hit(actor,p,5);p.attack=a.t+1.95;}
   a.storm=a.t+8;m.fx={...actor,until:a.t+1};update('Storm · Enemies staggered',true);
 }
 function seek(kind){
   const q=closest(actor,available().filter(n=>!kind||n.type===kind));
   if(load(a)>=capacity(s))return update('Hold full · Return home to unload');
   if(!q)return update(kind?'No more '+colors[kind].toLowerCase()+' on this island':'Everything has been gathered');
   travel(q,1,'gather');
 }
 function vault(){
   if(a.won)return update('Treasury secured · Return to your ship');
   if(enemies().length)return update('Defeat the defenders to open the treasury');
   travel(map.fort,1,'vault');
 }
 function go(p){
   if(p.hostile&&p.hp){strike(p);return;}
   if(p.soldier){update(companies[p.arm].name+' · '+p.hp+' / '+p.max+' health');return;}
   const q=at(p);
   if(q?.type==='ship')return home();
   if(q?.type==='treasury')return vault();
   if(q?.wild){
     if(load(a)>=capacity(s))return update('Hold full · Return home to unload');
     travel(q,1,'gather');
   }else if(map.open(p))travel(p,0);
   else update('Follow a lane or choose a supply marked in gold');
 }
 function home(){travel(landing,0,'home');update('Returning to the ship · Tap land to cancel');}
 function finish(lost){
   const bonus=a.won&&!lost?map.reward:0;
   const parts=[];
   for(const [id,n] of Object.entries(a.cargo)){
     const amount=lost?Math.floor(n/2):n;
     s.stock[id]+=amount;if(amount)parts.push(amount+' '+colors[id].toLowerCase());
   }
   s.routes??=[];const record=s.routes[a.id]??={wins:0,until:0};
   if(lost||a.won||a.taken.length)record.until=Math.ceil(s.t)+(lost?25:a.won?90:45);
   if(bonus){record.wins++;s.council.gold+=bonus;parts.push(bonus+' gold');}
   s.away=null;
   cue(lost?'knock':'relic');
   returnHome((lost?'Rescued · Half the cargo saved':map.name+' · Home')+(parts.length?' · '+parts.join(', '):' · Empty hold'));
 }
 function step(p,trail,dt,speed){
   const goal=trail[0];p.walking=!!goal;if(!goal)return;
   const dist=distance(goal,p),amount=Math.min(dist,dt*speed*(map.roads.has(key(snap(p)))?1.26:1));
   p.face=goal.x-goal.z>p.x-p.z?1:-1;
   if(amount>=dist){p.x=goal.x;p.z=goal.z;trail.shift();}
   else{p.x+=(goal.x-p.x)*amount/dist;p.z+=(goal.z-p.z)*amount/dist;}
   stride(p,amount);
 }
 function move(p,q,reach,dt,speed){
   if(p.think<=a.t||!p.trail.length){
     p.trail=walk(map,p,q,reach)||[];p.think=a.t+.62;
   }
   step(p,p.trail,dt,speed);
 }
 function task(dt){
   const j=m.job;if(!j||m.trail.length)return;
   if(j.task==='home')return finish(false);
   if(j.task==='pursuit'){if(!j.dest.hp)stop();else strike(j.dest);return;}
   j.active=true;actor.face=j.dest.x-j.dest.z>actor.x-actor.z?1:-1;
   if(!j.progress)cue(j.tool==='axe'?'wood':'hammer');
   j.progress+=dt/(j.task==='vault'?1.25:.84);
   if(j.progress<1)return;
   const q=j.dest;
   stop();m.fx={...q,until:a.t+1};
   if(j.task==='vault'){a.won=true;cue('relic');update('Treasury taken · '+map.reward+' gold on return',true);}
   else if(!a.taken.includes(q.id)){
     const n=Math.min(q.type==='tile'?2:4,capacity(s)-load(a));
     a.cargo[q.type]+=n;a.taken.push(q.id);
     cue('craft');update('Loaded '+n+' '+colors[q.type].toLowerCase()+' · '+load(a)+' / '+capacity(s),true);
   }
 }
 function tick(dt){
   a.t+=dt;state.t=a.t;
   for(let i=shots.length-1;i>=0;i--)if(shots[i].until<a.t)shots.splice(i,1);
   step(actor,m.trail,dt,4.4);a.hero.x=actor.x;a.hero.z=actor.z;
   if(m.job?.task==='pursuit'&&distance(actor,m.job.dest)<4.4)m.trail=[];
   task(dt);if(!s.away||!a.engaged)return;
   for(const u of allies()){
     const target=m.focus?.hp&&distance(u,m.focus)<6?m.focus:closest(u,enemies());
     const {speed,reach,damage}=stats(u,s.council);
     if(target&&distance(u,target)<=reach){
       u.walking=false;if(u.attack<=a.t)hit(u,target,damage);
     }else if(a.advance&&target&&distance(target,actor)<6.2)move(u,target,reach,dt,speed);
     else if(distance(u,actor)>1.8)move(u,actor,1.45,dt,speed*1.55);
     else u.walking=false;
   }
   const attackers=enemies();
   for(const f of attackers){
     const q=closest(f,[actor,...allies()]),d=distance(f,q),{reach,speed}=stats(f);
     if(!f.alert&&d>(f.elite?4.8:3.95))continue;
     f.alert=true;
     if(d<=reach){
       f.walking=false;
       if(f.attack<=a.t){
         if(!f.wind){f.wind=true;f.attack=a.t+.75;}
         else{f.wind=false;hit(f,q,f.elite||f.charge>=1.8?3:2);}
       }
     }else{f.wind=false;move(f,q,reach,dt,.64*speed);}
   }
   if(!a.hp)finish(true);
 }
 return {m,go,stop,strike,tempest,seek,home,tick,vault,enemies,available};
}
