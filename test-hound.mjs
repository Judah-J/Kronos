import {trial,action,tick,guide} from './hound.js';
import assert from 'node:assert/strict';
for(const level of ['story','classic','heroic'])for(const echo of [false,true])for(const fps of [20,30,60,120]){
 const b=trial(level,echo),seen=[],patterns=new Set();
 action(b,'start');
 for(let i=0;i<fps*100&&b.mode!=='won';i++){
   const k=guide(b);
   if(k==='throw'||k==='jump')action(b,k);
   if(b.attack)patterns.add(b.attack);
   tick(b,1/fps,{right:b.phase===0||k==='right',left:k==='left',duck:k==='duck'},undefined,phase=>seen.push(phase));
   assert.ok(b.life===b.health,JSON.stringify([level,echo,fps,b]));
 }
 assert.deepEqual(seen,[1,2,3]);assert.equal(b.mode,'won');assert.equal(patterns.size,5);
}
for(let i=0;i<4;i++){
 const b=trial('classic',false,i);action(b,'start');
 for(let j=0;j<1500;j++){action(b,'throw');tick(b,.05);}
 assert.equal(b.mode,'lost');
}
console.log('24 clean runs across difficulty, rematch and frame rates. Idle and spam fail all four phases.');
