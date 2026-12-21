import assert from 'node:assert/strict';
import {athletics} from './agon.js';
for(const i of [0,1,2,3,4,5,6,7]){
 const sim=athletics(i),m=sim.m,dt=1/60;
 const run=(n,keys=[])=>{for(let j=0;j<n;j++)sim.tick(dt,new Set(keys));};
 if(m.kind==='aim'){
   for(let j=0;j<5;j++){
     sim.step('act');run(36);sim.aim(5.6*Math.sin((m.time+.2)*1.06),0);sim.release('act');run(15);
   }
   assert.equal(m.points,15);
 }else if(m.kind==='throw'){
   run(19,['up']);
   for(let j=0;j<2;j++){
     sim.step('act');run(i===4?57:47);sim.release('act');run(73);
   }
 }else if(m.kind==='duel'){
   for(let j=0;j<2100&&!m.won&&!m.lost;j++){
     if(m.cycle>1.87)sim.step('guard');
     const gap=m.foe.x-m.x;
     if(gap<2.4&&m.stun>0)sim.step('act');
     run(1,gap>1.78?['right']:[]);
   }
 }else{
   for(let j=0;j<1200&&!m.won&&!m.lost;j++){
     const p=m.track.find(p=>!p.used);
     const x=p?.gold?p.x:p?.x===0?3:0;
     if(i!==0||p&&!p.gold&&p.dist-m.dist<2.5)sim.step('act');
     run(1,Math.abs(m.x-x)>.14?[x>m.x?'right':'left']:[]);
   }
 }
 assert.ok(m.won,'event '+i+' '+(m.lost||JSON.stringify(m)));
 const points=m.won;sim.step('act');run(10);assert.equal(m.won,points);
 const idle=athletics(i);
 for(let j=0;j<1200;j++)idle.tick(dt,new Set());
 assert.ok(!idle.m.won,'idle play');
}
console.log('All eight stadium events won with simulated player inputs. Idle play earns nothing.');
