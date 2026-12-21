import assert from 'node:assert/strict';
import {competition,expedition,dirs} from './contests.js';
import {fresh,restore,siteError,cells} from './polis.js';
import {vote,harvestDay} from './council.js';

const held=new Set();
function route(m,end){
 const queue=[{x:m.x,y:m.y,keys:[]}],seen=new Set();
 for(const p of queue){
   const k=p.x+','+p.y;if(seen.has(k))continue;
   seen.add(k);if(p.x===end.x&&p.y===end.y)return p.keys;
   for(const [key,[dx,dy]] of Object.entries(dirs)){
     let x=p.x+dx,y=p.y+dy;
     const c=m.map[y]?.[x];
     if(!c||c==='#'||c==='~'&&!m.flip)continue;
     if(c==='~'&&y<6)y++;
     if(c===' '){
       if(m.q!==4||!dx||m.map[y]?.[x+dx]!=='.')continue;
       queue.push({x:x+dx,y,keys:[...p.keys,key,'act']});continue;
     }
     queue.push({x,y,keys:[...p.keys,key]});
   }
 }
 throw Error('No route in '+m.q+'/'+m.room+' from '+m.x+','+m.y+' to '+end.x+','+end.y);
}
for(const id of ['t0','t1','t2','t3','t4','t5','s2','s3','e0','e3','v0','v2','v3']){
 const {m,step,tick}=expedition(id);
 const go=p=>{for(const k of route(m,p))step(k);};
 const use=o=>{go(o);step('act');};
 for(let j=0;j<m.rooms;j++){
   tick(.4,held);
   const os=m.objects;
   if(m.q===0){use(os[0]);use(os[2]);use(os[3]);use(os[1]);}
   else if(m.q===2)for(const o of os){for(let turns=0;!o.done&&turns<4;turns++)use(o);}
   else if(m.q===8)for(const k of m.melody)use(os.find(o=>o.icon===k));
   else if(m.q===3)for(const o of [...os].sort((a,b)=>a.index-b.index))use(o);
   else for(const o of os)if(['fire','relic'].includes(o.icon))use(o);
   assert.equal(m.points,m.goal,id+' room '+j);
   go({x:10,y:3});
 }
 assert(m.won,id);
}
console.log('Paths and actions through all 18 halls, islands, song, storm and fire passed');
for(const id of ['e2','e5','v1']){
 const {m,step,tick}=expedition(id);
 for(let t=0;t<900&&m.points<m.goal&&!m.lost;t++){
   if(m.shot)step('guard');step('act');tick(.05,held);
   if(!m.water&&m.map[3][4]!=='=')step('guard');
 }
 assert.equal(m.points,m.goal,id);
}
for(let i=0;i<8;i++){
 const {m,step,tick}=competition(i);
 for(let t=0;t<1600&&!m.won&&!m.lost;t++){
   const keys=new Set();
   if(m.kind==='duel'){
     keys.add('right');
     if(m.cycle>1.31&&m.cycle<1.63)step('guard');else step('act');
   }else if(m.kind==='throw'){
     if(m.locked?m.power>.93:Math.abs(m.angle-45)<4)step('act');
   }else if(m.kind==='race'){
     const o=m.track.find(o=>!o.used&&o.x>m.dist);
     if(o&&o.gate&&o.y!==m.y)step(o.y>m.y?'down':'up');
     if(o&&!o.gate&&o.y===m.y)step(m.y?'up':'down');
   }else if(Math.abs(m.x-m.rival)<.45)step('act');else keys.add(m.x<m.rival?'right':'left');
   tick(.04,keys);
 }
 assert(m.won,'Games event '+i+' '+m.lost);
}
console.log('Serpent, wolves, raiders and eight winnable competitions passed');
const s=fresh('Test','one'),m={s,walkers:[]};
assert(!vote(m,'begin'));
for(const type of ['house','field','well','mine','market','harbor','statue','acropolis']){
 s.learned.push(type,'temple','kiln');const site=cells.find(p=>!siteError(s,p,type));
 assert(site,type);s.sites.push({...site,type,hp:type==='house'?14:0});
}
const house=s.sites[0];m.walkers=Array.from({length:3},(_,index)=>({index,house}));
assert(vote(m,'begin'));assert(vote(m,'work0'));
for(let i=0;i<2;i++)vote(m,'work1');
for(let i=0;i<3;i++)vote(m,'work2');
s.stock.wood=9;s.stock.tile=1;
assert(vote(m,'ship'));
s.t+=46;harvestDay(m,()=>{});
assert.equal(s.council.gold,6);assert.equal(s.stock.flint,2);assert.equal(s.stock.grain,3);
assert(vote(m,'colony'));assert(!vote(m,'colony'));assert(vote(m,'war'));
assert.deepEqual(restore(JSON.parse(JSON.stringify(s)),s.id).council,s.council);
delete s.council;assert.equal(restore(s,'old').council.active,false);
console.log('Work, fleet, taxes, outposts, war, restore and pre-council save passed');
