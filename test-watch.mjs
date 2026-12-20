// Simulate a defended town, a loss, and recovery without a browser.
import {village,fresh,restore,siteError,here,route} from './polis.js';
import {strength} from './watch.js';
import assert from 'node:assert/strict';
const start=()=>{
 const s=fresh('Port','a');
 for(const k in s.stock)s.stock[k]=100;
 const v=village(s,()=>{},()=>{}),run=t=>{for(let i=0;i<20*t;i++)v.tick(.05)};
 const add=(type,x,z)=>{
  assert.equal(siteError(s,{x,z},type),'');
  v.select({x,z},{type,paint:0});v.place();run(4);
  const q=here(s,{x,z});assert.equal(q.type,type);return q;
 };
 return {v,s,run,add};
};
{
 const {v,s,run,add}=start();
 const home=add('house',1,1);
 const post=add('barracks',-1,1);
 v.guard.hire(post);v.guard.hire(post);v.guard.hire(post);v.guard.hire(post);
 assert.equal(s.defense.roster.length,3);
 const gate=add('gate',2,1);const wall=add('wall',1,2);
 assert.ok(route(s,s.hero,gate));assert.equal(route(s,s.hero,wall),null);
 run(s.defense.due-s.t-20);assert.ok(s.defense.warning);
 run(21);const d=s.defense;assert.ok(d.foes.length>=4);
 assert.ok(v.m.walkers.every(w=>w.safe));
 const mid=restore(JSON.parse(JSON.stringify(s)),s.id);assert.equal(mid.defense.foes.length,d.foes.length);
 const again=village(mid,()=>{},()=>{});again.tick(.05);
 const f=d.foes[0];Object.assign(f,{x:2,z:2,think:0,trail:[]});
 for(const a of d.roster){a.x=-6;a.z=1;}
 run(1);assert.ok(gate.hp<strength.gate||wall.hp<strength.wall,'hit a defence');
 for(let i=0;i<40&&d.foes.length;i++){v.guard.strike();run(1.35);}
 assert.equal(d.wins,1);assert.ok(d.due>s.t);assert.ok(home.hp);
 const damaged=gate.hp<strength.gate?gate:wall;
 v.guard.mend(damaged);assert.equal(damaged.hp,strength[damaged.type]);
 run(d.due-s.t-20);assert.ok(d.warning);
}
{
 const {v,s,run,add}=start();const house=add('house',1,1);
 v.guard.warn();run(100);
 assert.equal(house.hp,0);assert.equal(s.defense.foes.length,0);
 v.guard.mend(house);run(1);assert.ok(house.hp>0&&s.defense.due>s.t);
}
console.log('Warning, shelter, guard cap, attack, gates and walls, mid-raid restore, lightning, victory, timed return, defeat and repair passed');
