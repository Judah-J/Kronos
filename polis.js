import {restoreFleet} from './expeditions.js?v=20261228-guardian1';
import {company,companies} from './forces.js?v=20261228-guardian1';
import {council,harvestDay} from './council.js?v=20261228-guardian1';
import {watch,watchSave,freshWatch,strength,fortress} from './watch.js?v=20261228-guardian1';
// The High Shore. One orthographic grid step is one building footprint.
// The settlement clock advances only during play. A backup never contains story state.
export const supplies=['wood','flint','clay','grain','tile'];
export const names={wood:'Olive wood',flint:'Flint',clay:'Clay',grain:'Barley',tile:'Roof tiles'};
const plan=(label,cost,note,solid=true,requires='')=>({label,cost,note,solid,requires});
export const plans={
 house:plan('House',{wood:3,clay:2},'One household. Add a second floor for another resident.'),
 barracks:plan('Barracks',{wood:3,flint:2},'Train spearmen, archers or horsemen. Three slots per barracks, six per town.',true,'house'),
 wall:plan('Stone wall',{flint:2},'Connect walls in a line around homes. Raiders must breach them.'),
 gate:plan('Gate',{wood:2,flint:1},'Only villagers, guards and Zeus may pass.',false),
 field:plan('Barley field',{grain:1,wood:1},'Reap barley every 25 seconds. Wells double the yield.',false),
 well:plan('Well',{flint:3,clay:1},'Waters planted fields and olive trees up to three plots away.'),
 olive:plan('Olive grove',{wood:2,grain:1},'Prune for wood every 30 seconds. Wells double the yield.'),
 kiln:plan('Kiln',{clay:4,flint:2},'Fire two clay and one wood into three roof tiles.',true,'house'),
 market:plan('Market',{wood:3,grain:3,tile:1},'Trade two barley for four wood, flint or clay.',true,'kiln'),
 temple:plan('Sanctuary',{flint:6,wood:4,tile:4},'Zeus can call a storm to renew all plants and deposits.',true,'market'),
 path:plan('Path',{flint:1},'Paved lanes speed your steps and the people who work here.',false),
 lamp:plan('Brazier',{clay:1,wood:1},'Bronze flames light up the coast at dusk.',false),
 garden:plan('Flowers',{grain:1},'A bed of poppies and white asphodel.',false),
 harbor:plan('Harbor',{wood:5,flint:3,tile:1},'Build on the shore. Outfit ships and lead your soldiers on overseas raids.',true,'market'),
 mine:plan('Silver mine',{wood:4,flint:3},'Assign miners to gather flint and clay.',true,'house'),
 guardian:plan('Cerberus',{clay:2,flint:1},'Guardian of the gates. Equip the watch here with obsidian blades.'),
 statue:plan('Victory statue',{clay:4,flint:3},'Raises morale with every harvest.',true,'house'),
 acropolis:plan('Acropolis',{tile:5,flint:7,wood:5},'Raises morale and strengthens the watch.',true,'temple'),
 pine:plan('Cypress',{wood:1},'Plant a windbreak along a lane.')
};
export const extra={wood:2,tile:2};
export const dye=['Terracotta','Aegean','Olive','Ochre'];
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const snap=p=>({x:Math.round(p.x),z:Math.round(p.z)});
export const same=(a,b)=>a.x===b.x&&a.z===b.z;
export const key=p=>p.x+','+p.z;
export const here=(s,p)=>s.sites.find(q=>same(q,p));
export const angleRadius=t=>1+.053*Math.sin(t*3+.9)+.06*Math.sin(5*t-.6)+.036*Math.cos(8*t);
export const inland=({x,z})=>Math.hypot(x/10.8,z/9.5)<angleRadius(Math.atan2(z/9.5,x/10.8))-.122;
export const cells=[];
for(let z=-10;z<11;z++)for(let x=-11;x<12;x++)if(inland({x,z}))cells.push({x,z});
export const sources=[];
for(const [type,points] of Object.entries({
 wood:[[-2,0],[-2,1],[-4,2],[-6,3],[-4,-4],[-6,-3],[3,-6],[5,-4],[6,-3],[6,0],[5,4],[-2,6]],
 flint:[[0,-3],[2,-3],[0,-6],[-2,-6],[-6,0],[-7,2],[7,-1],[4,5]],
 clay:[[1,3],[0,3],[-3,4],[-5,4],[-5,-2],[6,-1],[6,2],[2,6]],
 grain:[[3,0],[3,1],[4,1],[4,-3],[-3,-3],[-4,-2],[1,6]]
}))for(const [x,z] of points)if(inland({x,z}))sources.push({type,x,z,wild:true});
export const deposits=s=>s.cleared?.length?sources.filter(q=>!s.cleared.includes(key(q))):sources;
export const resource=(p,s)=>s?.cleared?.includes(key(p))?undefined:sources.find(q=>same(q,p));
export const turnable=type=>!!plans[type]&&!['pine','olive','lamp'].includes(type);
export function orientation(s,q){
 if(q.turn!=null)return q.turn;
 if(fortress(q)&&[-1,1].some(i=>fortress(here(s,{x:q.x,z:q.z+i}))))return 1;
 return 0;
}
const blocks=q=>!!(q?.wild||plans[q?.type]?.solid);
export const habitable=(s,p)=>inland(p)&&!resource(p,s)&&!blocks(here(s,p));
export function route(s,from,to,beside=false,raiding=false){
 const start=snap(from),work=[start],seen=new Map([[key(start),null]]);
 for(const cell of work){
   if(same(cell,to)||beside&&distance(cell,to)<=1.01){
     const steps=[];let p=cell;
     while(p){steps.unshift(p);p=seen.get(key(p));}
     if(distance(steps[0],from)<.015)steps.shift();
     return steps;
   }
   const choices=[{x:cell.x+1,z:cell.z},{x:cell.x-1,z:cell.z},{x:cell.x,z:cell.z+1},{x:cell.x,z:cell.z-1}];
   choices.sort((a,b)=>distance(a,to)-distance(b,to));
   for(const p of choices)if(!seen.has(key(p))&&(habitable(s,p)||raiding&&here(s,p)?.type==='wall')){seen.set(key(p),cell);work.push(p);}
 }
 return null;
}
export const irrigated=(s,p)=>s.sites.some(q=>q.type==='well'&&distance(q,p)<=3.01);
export const capacity=s=>s.sites.reduce((a,q)=>a+(q.type==='house'?(q.high?2:1):0),0);
export const has=(s,type)=>s.sites.some(q=>q.type===type);
export function gateGift(s,d){
 const won=d?.guardian?3+2*(d.houndWins||0):0;
 const grant=Math.max(0,won-s.gateGrant);
 s.shards+=grant;s.gateGrant+=grant;
 return grant;
}
export const allowed=(s,type)=>type==='guardian'?s.gateGrant>0:!plans[type].requires||s.learned.includes(plans[type].requires);
export const rank=s=>has(s,'temple')&&capacity(s)>=4?'City of the sky':has(s,'market')?'Trading port':has(s,'kiln')?'Village':capacity(s)?'Hamlet':'Unsettled shore';
export function milestone(s){
 if(!capacity(s))return ['house','Raise the first house','A family is waiting on the beach. They will help tend a field or olive grove.'];
 if(!has(s,'field'))return ['field','Sow a field','Residents bring a little extra barley home when they walk to your fields.'];
 if(!has(s,'well'))return ['well','Water the crops','Set a well near the barley. The blue rings show which plots it can water.'];
 if(!has(s,'kiln'))return ['kiln','Fire the first tiles','Build a kiln. Tap it and fire clay for a market or a second storey.'];
 if(!s.tilesMade)return ['tile','Learn to fire clay','Tap the kiln to make your first batch of roof tiles.'];
 if(!has(s,'market'))return ['market','Open a market','Exchange your barley for wood, flint and clay at a market.'];
 if(!has(s,'temple'))return ['temple','Build the sanctuary','The people ask for rain. A sanctuary gives Zeus power over the harvest.'];
 if(capacity(s)<4)return ['house','Welcome four settlers','Build houses or add upper floors. Four residents and a sanctuary make a city.'];
 return ['','City of the sky','The lamps are lit for you. Keep building, plant groves and make this coast your own.'];
}
export const missing=(s,cost)=>Object.entries(cost).filter(([k,n])=>s.stock[k]<n).map(([k,n])=>(n-s.stock[k])+' '+names[k].toLowerCase()).join(' · ');
export const pay=(s,cost,sign=-1)=>{for(const [k,n] of Object.entries(cost))s.stock[k]+=sign*n;};
export function siteError(s,p,type,move=null){
 if(!inland(p))return 'Choose grass inside the shore';
 if(type==='harbor'&&Math.hypot(p.x/10.8,p.z/9.5)<.67)return 'Build a harbor beside the shore';
 if(resource(p,s))return 'Exit Build and tap the resource to clear this plot';
 if(here(s,p)&&here(s,p)!==move)return 'That plot is occupied';
 if(!allowed(s,type)&&!move)return type==='guardian'?'Calm Cerberus at the Bronze Gates':'Build a '+plans[plans[type].requires].label.toLowerCase()+' first';
 if(!plans[type].solid)return '';
 if(same(snap(s.hero),p))return 'Step off this plot first';
 // Flood from Zeus’s position. Prevent creating pockets, unreachable doors or deposits.
 const wild=deposits(s);
 const solid=new Set(s.sites.filter(q=>q!==move&&blocks(q)).concat(wild,[p]).map(key));
 const start=snap(s.hero),work=[start],access=new Set([key(start)]);
 const neighbors=({x,z})=>[{x:x+1,z},{x:x-1,z},{x,z:z+1},{x,z:z-1}];
 for(const q of work)for(const n of neighbors(q)){
   const k=key(n);
   if(!access.has(k)&&!solid.has(k)&&inland(n)){access.add(k);work.push(n);}
 }
 if(work.length!==cells.length-solid.size||[...s.sites.filter(q=>q!==move&&blocks(q)),...wild,{...p,type}].some(q=>!fortress(q)&&!neighbors(q).some(n=>access.has(key(n)))))return 'Leave a lane to every building and resource';
 return '';
}
export const drop=q=>({olive:'wood',field:'grain',kiln:'tile'}[q.type]||q.type);
export const readyAt=(s,q)=>q.wild?s.rest[key(q)]||0:q.next||0;
const tools={wood:'axe',grain:'sickle',clay:'bowl',tile:'bowl',flint:'hammer'};
const yields={wood:3,flint:3,clay:2,grain:2};
const shoreline={wood:'Driftwood',clay:'Shore clay',grain:'Washed-up grain',flint:'Beach pebbles'};
function reap(s,q){
 const kind=drop(q),amount=q.beach?2:q.wild?yields[kind]:kind==='tile'?3:irrigated(s,q)?6:3;
 if(q.wild)s.rest[key(q)]=s.t+38;
 else if(kind==='tile'){q.next=0;s.tilesMade=true;}
 else q.next=s.t+(kind==='grain'?25:30);
 return amount;
}
export function harvest(s,q){
 const kind=drop(q),amount=reap(s,q);
 s.stock[kind]+=amount;
 return '+'+amount+' '+names[kind].toLowerCase();
}
export const nearby=s=>deposits(s).concat(s.sites.filter(q=>q.type==='olive'||q.type==='field'||q.type==='kiln'&&q.next))
 .filter(q=>readyAt(s,q)<=s.t).sort((a,b)=>distance(s.hero,a)-distance(s.hero,b))[0];
export const fireCost={clay:2,wood:1};
export const fresh=(name,id)=>({name,id,version:1,shards:0,gateGrant:0,blades:false,council:council(),defense:freshWatch(),routes:[],away:null,cleared:[],hero:{x:0,z:0},t:0,stock:{wood:0,clay:0,flint:0,grain:1,tile:0},sites:[],rest:{},learned:[],tilesMade:false,rain:0,blessed:false,serial:0});
export function restore(data,id){
 if(!data||data.version!==1||typeof data.name!=='string'||!data.name.trim()||data.name.length>28||!Array.isArray(data.sites)||data.sites.length>cells.length)throw Error('Unknown kingdom');
 const s=fresh(data.name.trim(),id);
 const num=(n,max=1e9)=>{if(!Number.isFinite(n)||n<0||n>max)throw Error('Bad count');return n;};
 s.council=council(data.council);
 s.gateGrant=Math.floor(num(data.gateGrant??0));s.shards=Math.floor(num(data.shards??0,s.gateGrant));s.blades=data.blades===true;
 s.t=num(data.t);s.defense=watchSave(data.defense,s.t);s.rain=num(data.rain,s.t+120);
 s.blessed=data.blessed===true;s.tilesMade=data.tilesMade===true;
 for(const k of supplies)s.stock[k]=Math.floor(num(data.stock[k]));
 s.cleared=sources.filter(q=>Array.isArray(data.cleared)&&data.cleared.includes(key(q))).map(key);
 for(const q of deposits(s))if(data.rest[key(q)]>s.t)s.rest[key(q)]=num(data.rest[key(q)],s.t+90);
 if(!data.hero||!Number.isFinite(data.hero.x)||!Number.isFinite(data.hero.z)||!habitable(s,snap(data.hero)))throw Error('Bad landing');
 s.hero={x:data.hero.x,z:data.hero.z};
 if(!Array.isArray(data.learned))throw Error('Missing plans');
 s.learned=Object.keys(plans).filter(k=>data.learned.includes(k));
 for(const q of data.sites){
   if(!Number.isInteger(q.x)||!Number.isInteger(q.z)||!Object.hasOwn(plans,q.type)||!inland(q)||resource(q,s)||here(s,q))throw Error('Bad plot');
   const attrs={};
   if(q.type==='wall'&&q.obsidian===true)attrs.obsidian=true;
   if(turnable(q.type)&&q.turn!=null)attrs.turn=Math.floor(num(q.turn,3));
   if(q.type==='barracks')attrs.train=company(q.train);
   if(q.type==='house'){
     const slots=q.high?[0,1]:[0],material=k=>supplies.includes(k)&&k!=='tile'?k:'';
     attrs.duties=slots.map(i=>material(q.duties?.[i]));
     attrs.loads=slots.map(i=>material(q.loads?.[i]));
     attrs.amounts=slots.map(i=>attrs.loads[i]?Math.max(1,Math.floor(num(q.amounts?.[i]??1,6))):0);
   }
   s.sites.push({x:q.x,z:q.z,type:q.type,...attrs,hp:strength[q.type]?num(q.hp??strength[q.type],strength[q.type]):0,next:num(q.next||0,s.t+90),paint:Math.floor(num(q.paint||0,3)),high:q.type==='house'&&q.high===true,serial:++s.serial});
 }
 if(!habitable(s,snap(s.hero)))throw Error('Obstructed landing');
 const solid=s.sites.find(blocks);
 if(solid&&siteError(s,solid,solid.type,solid))throw Error('No route');
 restoreFleet(s,data);
 return s;
}

const jobs=['reaper','weaver','potter','stonecutter','baker','ferryman','watchman'];
export function village(s,update,cue,motion=true){
 const actor={...s.hero,role:'zeus',face:1};
 const m={s,actor,shots:[],walkers:[],cam:{zoom:1,x:0,y:0,follow:true},motion,trail:[],selection:null,job:null,build:null,error:''};
 let stepsAt=0;
 function populate(){
   const previous=m.walkers;
   m.walkers=[];
   for(const house of s.sites)if(house.type==='house'){
     const spots=cells.filter(q=>distance(house,q)<=1.42&&habitable(s,q)).sort((a,b)=>distance(s.hero,b)-distance(s.hero,a)||b.x+b.z-a.x-a.z);
     for(let i=0;i<(house.high?2:1);i++){
       const n=m.walkers.length,home=spots.find(q=>distance(q,s.hero)>.72&&!m.walkers.some(w=>same(w.home,q)))||spots[i%spots.length];
       house.duties??=[];house.loads??=[];house.amounts??=[];
       const current=previous.find(w=>w.house===house&&w.slot===i);
       if(current&&habitable(s,snap(current))){
         current.home=home;current.index=n;
         if(current.work&&!current.work.wild&&!s.sites.includes(current.work))current.work=null;
         current.trail=route(s,current,current.work||home,!!current.work)||[];
         m.walkers.push(current);continue;
       }
       m.walkers.push({...home,home,house,slot:i,carry:house.loads[i]||null,role:jobs[n%jobs.length],name:['Kleon','Thalia','Ione','Melon','Chloe','Linos','Damon'][n%jobs.length],index:n,trail:[],next:s.t+2+n*.7,face:1});
     }
   }
 }
 populate();
 const guard=watch(m,update,cue,step);
 const busy=()=>!!m.job;
 const beach=from=>cells.filter(p=>habitable(s,p)&&Math.hypot(p.x/10.8,p.z/9.5)>.75).sort((a,b)=>distance(from,a)-distance(from,b))[0];
 const select=(p,build=null)=>{
   m.selection=p;m.build=build;
   m.error=build?siteError(s,p,build.type,build.move):'';
 };
 function done(text,q){
   m.job=null;select(null);actor.walking=false;
   if(q)m.fx={...q,until:s.t+1};
   update(text,true);
 }
 function begin(dest,tool,action){
   if(busy())return;
   const trail=route(s,s.hero,dest,!!tool||blocks(dest));
   if(!trail){update('No clear path to that plot');return;}
   select(null);m.cam.follow=true;m.trail=trail;
   m.job=action?{dest,tool,action,active:false,progress:0}:null;
   update();
 }
 function go(p){
   if(busy()||!inland(p))return;m.pursue=null;
   const building=here(s,p)||resource(p,s);
   if(building&&blocks(building)){inspect(building);return;}
   begin(p);
 }
 function inspect(q,direct=false){
   if(busy())return;
   if(q?.hostile){guard.strike(q);return;}
   if(q?.soldier){update(companies[q.arm].name+' · '+q.hp+' / '+q.max+' health');return;}
   if(q?.role||direct&&q?.wild){m.trail=[];select(q);update();return;}
   const plant=q&&(q.type==='field'||q.type==='olive');
   if(q?.wild||plant&&!m.selection&&readyAt(s,q)<=s.t||q?.type==='kiln'&&q.next&&q.next<=s.t){
     if(readyAt(s,q)>s.t){update('Returns in '+Math.ceil(readyAt(s,q)-s.t)+' seconds');return;}
     const kind=drop(q);
     for(const w of m.walkers)if(w.work===q){w.work=null;w.working=0;w.trail=[];}
     begin(q,tools[kind],()=>{
       cue(kind==='tile'?'relic':kind);done(harvest(s,q),q);
       if(plant){select(q);update();}
     });return;
   }
   if(q){m.trail=[];select(q);update();}
 }
 function seek(kind){
   if(busy())return;
   if(kind==='tile'){
     const kiln=s.sites.find(q=>q.type==='kiln'&&q.next&&q.next<=s.t)||s.sites.find(q=>q.type==='kiln');
     if(kiln)inspect(kiln);else update('Build a kiln to fire clay');return;
   }
   const all=deposits(s).concat(s.sites.filter(p=>['field','olive'].includes(p.type))).filter(p=>drop(p)===kind);
   all.sort((a,b)=>distance(a,s.hero)-distance(b,s.hero));
   const q=all.find(p=>readyAt(s,p)<=s.t);
   if(q){select(null);inspect(q);}
   else if(!all.length&&Object.hasOwn(shoreline,kind)){
     const shore=beach(s.hero);
     if(!shore)return update('Leave a free plot on the shore');
     begin(shore,tools[kind],()=>{s.stock[kind]+=2;done(shoreline[kind]+' · +2 '+names[kind],shore);});
   }else update('Next harvest in '+Math.ceil(Math.min(...all.map(p=>readyAt(s,p)))-s.t)+' seconds');
 }
 function propose(type,move=null){
   if(busy())return;
   if(s.defense.foes.length){update('Finish defending before building');return;}
   if(!allowed(s,type)&&!move){update(type==='guardian'?'Calm Cerberus at the Bronze Gates':'Build a '+plans[plans[type].requires].label.toLowerCase()+' first');return;}
   m.trail=[];actor.walking=false;
   const best=cells.slice().sort((a,b)=>distance(s.hero,a)-distance(s.hero,b)).find(p=>distance(p,s.hero)>.55&&!same(move||{},p)&&!siteError(s,p,type,move));
   if(!best){update('No free plot · move or salvage a building');return;}
   select(best,{type,move,paint:move?.paint||0,high:move?.high,turn:move?.turn});m.cam.follow=true;update();
 }
 function place(){
   if(!m.build||busy()||s.defense.foes.length)return;
   const {type,move,paint,turn}=m.build,p=snap(m.selection),cost=move?{}:plans[type].cost;
   const issue=siteError(s,p,type,move);
   if(issue||missing(s,cost)){update(issue||'Gather '+missing(s,cost));return;}
   begin(p,'hammer',()=>{
     pay(s,cost);
     const q=move||{type,hp:strength[type]||0,serial:++s.serial,next:type==='field'?s.t+12:type==='olive'?s.t+18:0};
     Object.assign(q,p,{paint,turn});if(!move)s.sites.push(q);
     if(!s.learned.includes(type))s.learned.push(type);
     for(const a of s.defense.roster)if(!habitable(s,snap(a)))Object.assign(a,snap(s.hero),{trail:[]});
     populate();cue('craft');done(plans[type].label+(move?' moved':type==='house'?' · A family arrives':' built'),q);
   });
   if(m.job)m.job.foundation={...p,type,paint,turn,high:move?.high};
 }
 function work(id){
   if(busy())return;
   const q=m.selection;
   if(id==='rotate'&&!s.defense.foes.length){
     const piece=m.build||q;
     if(!piece||!turnable(piece.type))return;
     piece.turn=(orientation(s,{...piece,...snap(q)})+1)%4;
     cue('cloth');update('',!m.build);return;
   }
   if(id==='clear'&&q?.wild&&resource(q,s)===q&&!s.defense.foes.length){
     for(const w of m.walkers)if(w.work===q){w.work=null;w.working=0;w.trail=[];}
     const kind=q.type;
     begin(q,tools[kind],()=>{
       const amount=readyAt(s,q)>s.t?1:yields[kind];
       s.cleared.push(key(q));delete s.rest[key(q)];s.stock[kind]+=amount;
       cue(kind);done('Plot cleared · +'+amount+' '+names[kind]+' · Ready to build',q);
     });return;
   }
   if(!q||!s.sites.includes(q))return;
   if(id==='hire'){guard.hire(q);return;}
   if(q.type==='barracks'&&id.startsWith('train-')){
     q.train=company(id.slice(6));update('',true);return;
   }
   if(id==='mend'){guard.mend(q);return;}
   if(s.defense.foes.length){update('Defend your people first');return;}
   if(id==='obsidian'&&q.type==='wall'&&!q.obsidian||id==='blades'&&q.type==='guardian'&&!s.blades){
     const wall=id==='obsidian',cost=wall?1:2;
     if(s.shards<cost)return update('Win more obsidian at the Bronze Gates');
     s.shards-=cost;
     if(wall)q.obsidian=true;else s.blades=true;
     cue('hammer');update(wall?'Obsidian wall · Half damage from raids':'Obsidian blades · Guards deal one extra damage',true);
     return;
   }
   if(id==='move'){propose(q.type,q);return;}
   if(id==='paint'){q.paint=((q.paint||0)+1)%4;cue('cloth');update(dye[q.paint]+' paint',true);return;}
   if(id==='scrap'){
      if(q.type==='barracks'&&s.defense.roster.length>(s.sites.filter(a=>a.type==='barracks').length-1)*3)return update('Move this barracks to keep your guard');
      if(q.obsidian)s.shards++;
      pay(s,plans[q.type].cost,1);if(q.high)pay(s,extra,1);
      if(q.type==='kiln'&&q.next)pay(s,fireCost,1);
      if(q.type==='house'){
        const first=m.walkers.findIndex(w=>w.house===q);
        if(first>=0)s.council.jobs.splice(first,q.high?2:1);
        q.loads?.forEach((kind,i)=>{if(kind)s.stock[kind]+=q.amounts[i]||1;});
      }
      s.sites.splice(s.sites.indexOf(q),1);populate();cue('wood');done('Salvaged · Materials returned',q);return;
   }
   const order=id==='upgrade'&&q.type==='house'&&!q.high?extra:id==='fire'&&q.type==='kiln'&&!q.next?fireCost:
    q.type==='market'&&['wood','flint','clay'].includes(id)?{grain:2}:null;
   if(!order)return;
   if(missing(s,order)){update('Gather '+missing(s,order));return;}
   begin(q,'hammer',()=>{
     pay(s,order);cue('craft');
     if(id==='upgrade'){
       const i=m.walkers.findIndex(w=>w.house===q)+1;
       if(s.council.jobs.length>i)s.council.jobs.splice(i,0,0);
       q.high=true;populate();done('Upper floor · A new neighbour',q);}
     else if(id==='fire'){q.next=s.t+7;done('Kiln fired · Collect three tiles in 7 seconds',q);}
     else{s.stock[id]+=4;done('Traded barley for four '+names[id].toLowerCase(),q);}
   });
 }
 function rain(){
   if(busy()||!has(s,'temple')||s.rain>s.t)return;
   s.rain=s.t+45;s.rest={};
   for(const q of s.sites)if(['field','olive'].includes(q.type))q.next=0;
   cue('thunder');update('Rain over the High Shore · All harvests renewed',true);
 }
 function step(p,trail,dt,speed){
   const target=trail[0];p.walking=!!target;if(!target)return;
   const d=distance(target,p),v=d<.001?1:Math.min(1,dt*speed*(here(s,snap(p))?.type==='path'?1.65:1)/d);
   p.face=target.x-p.x>target.z-p.z?1:-1;
   p.x+=(target.x-p.x)*v;p.z+=(target.z-p.z)*v;if(v===1)trail.shift();
 }
 function assign(w,kind){
   if(!m.walkers.includes(w)||s.defense.warning||s.defense.foes.length||!['','grain','wood','flint','clay'].includes(kind))return;
   w.house.duties[w.slot]=kind;
   s.council.jobs[w.index]=0;
   w.work=null;w.working=0;w.trail=[];w.next=s.t;
   cue('cloth');update(w.name+(kind?' · Gathering '+names[kind].toLowerCase():' · Tending the village'),true);
 }
 function gather(w,kind,dt){
   const home=w.house;
   if(w.carry){
     if(distance(w,w.home)>.1){w.trail=route(s,w,w.home)||[];return;}
     const material=w.carry,amount=home.amounts[w.slot]||1;
     s.stock[material]+=amount;
     home.loads[w.slot]='';home.amounts[w.slot]=0;w.carry=null;w.work=null;w.next=s.t+3;
     m.fx={...home,until:s.t+1,label:'+'+amount+' '+names[material]};update('',true);return;
   }
   if(!w.work){
     const choices=deposits(s).concat(s.sites.filter(q=>['olive','field'].includes(q.type)))
       .filter(q=>drop(q)===kind&&readyAt(s,q)<=s.t&&m.job?.dest!==q&&!m.walkers.some(other=>other.work===q))
       .sort((a,b)=>distance(w,a)-distance(w,b));
     if(!choices.length&&!deposits(s).concat(s.sites).some(q=>drop(q)===kind)){
       const shore=beach(w);if(shore)choices.push({...shore,beach:true,type:kind});
     }
     if(!choices.length){w.next=s.t+1.6;return;}
     w.work=choices[0];w.trail=route(s,w,w.work,true)||[];w.working=0;
     w.role=({wood:'reaper',flint:'stonecutter',grain:'reaper',clay:'potter'})[kind];
     return;
   }
   const p=w.work;
   if(distance(w,p)>1.05||readyAt(s,p)>s.t||m.job?.dest===p||p.wild&&!resource(p,s)){
     w.work=null;w.working=0;return;
   }
   w.face=p.x-w.x>=p.z-w.z?1:-1;
   w.working+=dt;
   if(w.working<1.6)return;
   home.amounts[w.slot]=reap(s,p);
   w.working=0;w.work=null;w.carry=home.loads[w.slot]=kind;w.trail=route(s,w,w.home)||[];
   m.fx={...p,until:s.t+1};
 }
 function tick(dt){
   s.t+=dt;
   step(actor,m.trail,dt,4.35);s.hero.x=actor.x;s.hero.z=actor.z;
   if(actor.walking&&stepsAt<s.t){cue('step');stepsAt=s.t+.28;}
   const j=m.job;
   if(!m.trail.length&&j){
     actor.face=j.dest.x-actor.x>=j.dest.z-actor.z?1:-1;j.active=true;
     const old=j.progress;
     j.progress+=dt/(j.foundation?1.05:.78);if(!old||Math.floor(j.progress*3)!==Math.floor(old*3))cue(j.tool==='axe'?'wood':j.tool==='hammer'?'hammer':'grain');
     if(j.progress>=1)j.action();
   }
   guard.tick(dt);
   harvestDay(m,update);
   if(s.defense.foes.length||s.defense.warning)return;
   for(const w of m.walkers){
     if(!w.house.hp)continue;
     step(w,w.trail,dt,1.05);
     if(w.trail.length||w.next>s.t)continue;
     const duty=w.house.duties[w.slot];
     if(duty||w.carry){gather(w,duty,dt);continue;}
     if(w.work){
       w.carry=w.house.loads[w.slot]=drop(w.work);w.house.amounts[w.slot]=1;w.work=null;
       w.trail=route(s,w,w.home)||[];w.next=s.t+2;continue;
     }
     const job=s.council.jobs[w.index]||0;
     if(s.council.active&&job){
       const site=s.sites.find(p=>p.type===['','field','mine','market'][job]);
       w.role=['','reaper','stonecutter','ferryman'][job];
       w.trail=site&&distance(site,w)>1.5?route(s,w,site,true)||[]:route(s,w,w.home)||[];
       w.next=s.t+5;continue;
     }
     w.role=jobs[w.index%jobs.length];
     const free=s.sites.filter(q=>['field','olive'].includes(q.type)&&!m.walkers.some(o=>o.work===q));
     if(free.length)w.work=free[w.index%free.length];
     // Roads affect walking speed, never the choice of destination.
     let point=w.work;
     if(!point){
       w.outings=(w.outings||0)+1;
       const spots=cells.filter(p=>distance(p,w)>=2&&distance(p,w)<=6&&distance(p,actor)>1&&
         habitable(s,p)&&!m.walkers.some(o=>o!==w&&same(o.trail.at(-1)||o,p)));
       point=w.outings%4===0||!spots.length?w.home:spots[(w.index*17+w.outings*31)%spots.length];
     }
     w.trail=route(s,w,point)||[];w.next=s.t+4;
   }
 }
 return {m,go,inspect,seek,propose,select,place,work,rain,tick,busy,guard,assign};
}
