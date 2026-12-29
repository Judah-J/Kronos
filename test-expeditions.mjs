// Run with Node. All fixtures are private in-memory towns.
import assert from 'node:assert/strict';
import {fresh,restore,sources,resource,habitable,siteError,here,village,key,plans,route} from './polis.js';
import {destinations,depart,expedition,capacity,load,walk,landing,passage} from './expeditions.js';
import {companies,stats} from './forces.js';
import {vote} from './council.js';
const round=s=>restore(JSON.parse(JSON.stringify(s)),s.id);
const town=()=>{
 const s=fresh('Helike','a');s.learned=Object.keys(plans);
 for(const k of Object.keys(s.stock))s.stock[k]=100;
 const v=village(s,()=>{},()=>{}),run=t=>{for(let i=0;i<t*20;i++)v.tick(.05)};
 const add=(type,x,z)=>{
   const p={x,z};assert.equal(siteError(s,p,type),'',type);v.select(p,{type,paint:0});v.place();run(5);
   const q=here(s,p);assert.equal(q.type,type);s.defense.due=99999;return q;
 };
 return {v,s,run,add};
};
{
 const {s,v,run,add}=town(),rock=sources.find(q=>q.type==='flint');
 assert(!habitable(s,rock));v.inspect(rock,true);v.work('clear');run(4);
 assert.equal(resource(rock,s),undefined);assert(habitable(s,rock));assert(route(s,s.hero,rock));
 assert.equal(resource(rock,fresh('Neighbour','b')),rock);
 const h=add('house',rock.x,rock.z);v.select(h);v.work('rotate');v.work('rotate');
 v.work('move');v.work('rotate');v.place();run(5);assert.equal(h.turn,3);
 const q=round(s);assert.equal(q.sites[0].turn,3);assert(!resource(rock,q));
 for(const r of sources.filter(o=>o.type==='flint'&&o!==rock)){v.inspect(r,true);v.work('clear');run(9);}
 const n=s.stock.flint;v.seek('flint');run(10);assert(s.stock.flint>n);
 assert.equal(round(s).cleared.length,sources.filter(q=>q.type==='flint').length);
}
{
 const {s,v,run,add}=town(),h=add('house',1,1);
 v.select(h);v.work('upgrade');run(4);const [u,w]=v.m.walkers;
 v.assign(u,'wood');v.assign(w,'flint');const stock={...s.stock};
 run(15);assert(s.stock.wood>=stock.wood+3&&s.stock.flint>=stock.flint+3);
 v.assign(w,'clay');v.assign(u,'grain');run(25);assert(s.stock.clay>stock.clay&&s.stock.grain>stock.grain,JSON.stringify([s.stock,u,w]));
 const q=round(s);assert.deepEqual(q.sites[0].duties,['grain','clay']);
 assert(vote(v.m,'begin'));assert(vote(v.m,'work1'));assert.equal(w.house.duties[1],'');
 v.assign(w,'grain');assert.equal(s.council.jobs[1],0);
 v.guard.warn();run(12);assert(v.m.walkers.every(o=>o.safe));
}
const port=()=>{
 const {s,v,add}=town();add('house',1,1);
 const b=add('barracks',-1,1);add('harbor',-8,0);
 assert(!depart(s,0));assert(vote(v.m,'ship'));
 for(const kind of Object.keys(companies)){v.select(b);v.work('train-'+kind);v.work('hire');}
 assert.equal(s.defense.roster.length,3);
 return round(s);
};
{
 const s=port(),[p,b,h]=s.defense.roster;
 assert.deepEqual([p.arm,b.arm,h.arm],['spear','bow','horse']);
 assert(stats(b).reach>stats(p).reach&&stats(h).speed>stats(p).speed&&p.hp>b.hp);
 const v=village(s,()=>{},()=>{});v.guard.warn();assert(!depart(s,0));
 for(let i=0;i<2000&&!s.defense.wins;i++)v.tick(.05);
 assert.equal(s.defense.wins,1,'mixed guard defended');
 const legacy=JSON.parse(JSON.stringify(s));for(const a of legacy.defense.roster)delete a.arm;
 delete legacy.away;delete legacy.cleared;delete legacy.routes;
 assert.equal(round(legacy).defense.roster[0].arm,'spear');
}
for(const map of destinations){
 for(const q of map.tiles)assert(walk(map,landing,q),'connected '+key(q));
 for(const q of [...map.nodes,map.fort])assert(walk(map,landing,q,1),'reachable '+key(q));
 for(const [x,z] of map.troops)assert(map.open({x,z}),'guard on free plot');
 let s=port();const time=s.t,old={...s.stock};
 assert(depart(s,map.id));let msg='';
 const crew=()=>expedition(s,{},()=>{},()=>{},x=>msg=x);
 let v=crew();const run=t=>{for(let j=0;j<20*t&&s.away;j++)v.tick(.05)};
 run(5);assert(s.away.foes.every(f=>f.hp===f.max),'safe arrival');
 v.seek();run(4);assert(load(s.away)>0);const cargo={...s.away.cargo};
 assert.deepEqual(s.stock,old);s=round(s);assert.deepEqual(s.away.cargo,cargo);v=crew();
 assert(!s.away.won);v.vault();assert(!v.m.job);
 for(let i=0;i<2400&&s.away&&v.enemies().length;i++){
   if(!v.m.job&&s.away.bolt<=s.away.t)v.strike();
   if(s.away.storm<=s.away.t)v.tempest();
   v.tick(.05);
 }
 assert(s.away&&!v.enemies().length,'clear '+map.name+' '+msg);
 v.vault();run(9);assert(s.away.won);s=round(s);v=crew();
 for(let i=0;i<6&&load(s.away)<capacity(s);i++){v.seek();run(9);}
 assert.equal(load(s.away),capacity(s));const haul={...s.away.cargo};
 v.home();run(10);assert(!s.away);assert.equal(s.t,time);
 for(const k of Object.keys(haul))assert.equal(s.stock[k],old[k]+haul[k]);
 assert.equal(s.council.gold,map.reward);assert(passage(s,map.id));assert(!depart(s,map.id));
 assert.equal(round(s).routes[map.id].wins,1);
 console.log(map.name,map.tiles.length,'walkable plots, hold delivered, treasury and return passed');
}
{
 const s=port();s.defense.roster=[];assert(depart(s,1));s.away.hp=1;s.away.cargo.clay=4;
 const before=s.stock.clay;
 const v=expedition(s,{},()=>{},()=>{},()=>{});v.go({x:2,z:2});
 for(let i=0;i<350&&s.away;i++)v.tick(.05);
 assert(!s.away);assert.equal(s.stock.clay,before+2);assert.equal(s.council.gold,0);
}
console.log('Clearing, rotation, workers, troop types, home defence, saves and rescue passed');

for(const kind of ['wood','clay','grain']){
 const {s,v,run,add}=town();
 s.defense.due=99999;
 const nodes=sources.filter(q=>q.type===kind);
 v.inspect(nodes[0]);run(6);
 assert(resource(nodes[0],s));
 for(const q of nodes){
   v.inspect(q,true);v.work('clear');run(10);
   assert(habitable(s,q));assert(!resource(q,round(s)));
   assert(resource(q,fresh('Other','b')));
 }
 const n=s.stock[kind];v.seek(kind);run(10);assert(s.stock[kind]>n);
 const p=nodes[0];add('house',p.x,p.z);
 assert.equal(here(round(s),p).type,'house');
}

{
 const {s,v,run,add}=town();
 add('house',1,1);add('path',1,0);add('path',2,0);
 const w=v.m.walkers[0],visited=new Set();
 for(let i=0;i<45;i++){
   run(1);
   const p={x:Math.round(w.x),z:Math.round(w.z)};
   assert(habitable(s,p));
   if(!here(s,p))visited.add(key(p));
 }
 assert(visited.size>5,'Villagers should roam beyond paved paths');
 const before=s.stock.wood;v.assign(w,'wood');run(35);
 assert(s.stock.wood>before);
}
