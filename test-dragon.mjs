import assert from 'node:assert/strict';
import {act,battle,tick,response} from './breaker.js';
for(const forge of [false,true])for(const level of ['story','classic','heroic']){
 for(const fps of [20,30,60,120]){
   for(const delay of [.22,.35,.5]){
     const b=battle(level,forge),seen=new Set(),attacks=new Set();
     act(b,'start');
     for(let i=0;i<fps*100&&b.mode!=='won';i++){
       const keys={};
       seen.add(b.phase);
       if(b.mode==='warn'){
         attacks.add(b.attack);
         if(b.duration-b.left>=delay){
           if(response(b)==='run')keys[b.target>0?'left':'right']=true;
           if(response(b)==='jump'&&b.left<=.42)act(b,'jump');
           if(response(b)==='duck')keys.duck=true;
           if(response(b)==='parry'&&b.left<=.35)act(b,'throw');
         }
       }
       if(b.mode==='open'&&b.duration-b.left>=delay){
         assert.ok(act(b,'throw'));assert.ok(!act(b,'throw'));
       }
       tick(b,1/fps,keys);
       assert.ok(Math.abs(b.x)<=205);
     }
     assert.equal(b.mode,'won');assert.equal(b.life,b.health);
     assert.equal(seen.size,3);assert.equal(attacks.size,forge?4:5);
   }
 }
 const idle=battle(level,forge);
 act(idle,'start');
 for(let i=0;i<2000&&idle.mode!=='lost';i++){act(idle,'throw');tick(idle,.04);}
 assert.equal(idle.mode,'lost');assert.equal(idle.hp,idle.max);
}
console.log('72 clean duels, three phases, all attacks, deck bounds and spam losses passed');
