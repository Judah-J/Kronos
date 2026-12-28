import {expedition,order} from './contests.js?v=20261228-guardian1';
import {athletics,sportRules} from './agon.js?v=20261228-guardian1';
import {temples,games} from './legends.js?v=20261228-guardian1';
import {hints} from './arena-games.js?v=20261228-guardian1';
const controls={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Space:'act',KeyE:'act',KeyC:'guard',KeyQ:'act'};
const echoes=[
 'The tide rubbed away every name on the wall except one, carved above a child’s reach.',
 'A strand of red wool is tied to each turn. Someone walked back in to lead the others out.',
 'An apprentice left the shape of a small palm beside three mighty hammers.',
 'Three places set for supper. Each cup bears the same mark beneath its foot.',
 'Lengths of linen knotted to the posts tell a sailor which way the air is moving.',
 'The last diver scratched a map of the air pockets inside a shell.'
];
const sailRule='Steer through the gold markers to catch the wind. Row for a burst of speed.';
const sportActions=['Jump','Draw','Spin','Throw','Run up','Punch','Gallop','Row'];
const tileActions=['Use','Take / Horn','Turn','Speak','Jump / Take','Dive','Strike','Cut','Play'];
function caption(m){
 if(m.kind==='tiles'){
   if(m.chat>0)return m.message;
   if(m.goal===m.points)return 'Pass through the gold arrow on the right';
   if(m.q===3)return 'Speak to the '+m.next;
   if(m.q===8)return m.melody.map((word,j)=>j<m.points?'✓':word).join('  ›  ');
   if(m.q===0)return m.flip?'Cross the water. Turn a lever to drain it.':'Lift the pearls or turn a lever to cross.';
   if(m.q===4)return 'Wind '+(Math.sin(m.time*2)>-.25?'→ Jump now':'← Wait for the turn');
   return hints[m.q];
 }
 if(m.flash>0)return m.text;
 if(m.kind==='throw'||m.kind==='aim')return m.held?'Release · '+Math.round(m.power*100)+'% power':m.kind==='aim'?'Drag to aim or use ← →. Hold and release.':'Adjust with ↑ ↓. Hold and release near full power.';
 if(m.wind)return 'Guard or sidestep the rush!';
 return m.practice?sailRule:sportRules[m.i];
}
function tally(m){
 if(m.kind==='tiles')return (m.rooms>1?'Hall '+(m.room+1)+' / '+m.rooms+'    ·    ':'')+m.points+' / '+m.goal+(m.q===5?'    ·    Air '+Math.ceil(m.air):m.q===6?'    ·    Health '+m.hp:'');
 if(m.kind==='race'){
   const progress=Math.min(m.finish,Math.floor(m.dist))+' / '+m.finish+' m   ·   '+m.points+' gates';
   return m.practice?progress:progress+'   ·   '+Math.round(Math.abs(m.dist-m.theirs))+' m '+(m.dist>=m.theirs?'ahead':'behind');
 }
 if(m.kind==='duel')return m.i===3?'Keep inside the white ring':'Health '+m.hp+'   ·   Rival '+Math.max(m.enemy,0);
 if(m.kind==='aim')return m.shots+' / 5 arrows   ·   '+m.points+' / 8 points';
 return Math.round(m.tilt)+'°    ·    '+m.shots+' / 2 throws    ·    '+m.points+' / '+(m.i===4?90:70)+' m';
}
export function festival(stage,game,venue,cue,resize){
 const root=document.createElement('section');
 root.id='field';root.hidden=true;root.setAttribute('aria-label','Playing field');
 stage.append(root);
 const get=q=>root.querySelector(q);
 let round=null;
 const held=new Map();
 function clear(){
   held.clear();
   if(!round)return;
   round.keys.clear();round.sim.m.held=false;
   for(const b of root.querySelectorAll('.held'))b.classList.remove('held');
 }
 function leave(){
   if(!round)return;
   clear();round=null;
   root.hidden=true;root.replaceChildren();stage.classList.remove('in-field');
   document.querySelectorAll('[data-standby]').forEach(el=>{el.inert=false;delete el.dataset.standby;});
   game.checkpointTrial(null);
   resize();game.pause(false);stage.focus({preventScroll:true});
   if(stage.getBoundingClientRect().top<0)stage.scrollIntoView({block:'center'});
 }
 function launch(id){
   clear();
   game.leaveTrail();game.pause(true);
   const practice=id==='sail';
   const s=game.getState(),i=practice?7:Number(id[1]),sport=practice||id[0]==='g',gear=s.deeds.legends.gear;
   const title=practice?'The potter’s skiff':({t:temples[i]?.[0],g:games[i]?.[0],s:i===2?'Beneath the waterfall':'The lost hymn',v:['Shell island','The sea serpent','Cave of pearls','Fisher’s isle'][i]})[id[0]];
   const sim=sport?athletics(i,gear,practice):expedition(id,gear),{m}=sim;
   game.checkpointTrial(title);
   round={id,s,sim,title,keys:new Set(),started:false,done:false};
   let actions=sport?sportActions[i]:tileActions[m.q];
   const guard=m.kind==='duel'||m.q===6;
   const dirs=m.kind==='aim'||m.kind==='race'?['left','right']:m.kind==='throw'?['up','down']:order;
   root.innerHTML='<div class="field-head"><div><b></b><small></small></div><button id="back-play">Leave</button></div>'+
     '<div class="field-help"><strong></strong><span></span><meter min="0" max="1" hidden></meter></div>'+
     '<div class="directions">'+dirs.map(k=>'<button aria-label="'+k+'" data-play="'+k+'">'+'↑→↓←'[order.indexOf(k)]+'</button>').join('')+'</div>'+
     '<div class="field-actions">'+(guard?'<button data-play="guard">Guard <kbd>C</kbd></button>':'')+
     '<button data-play="act">'+actions+' <kbd>Space</kbd></button></div>';
   get('b').textContent=title;get('small').textContent=tally(m);get('#back-play').onclick=leave;
   get('strong').textContent=practice?'Move or row to launch':sport?'Against '+games[i][1]+'  ·  Move or act to begin':id[0]==='t'?echoes[i]:'Move or act to begin';
   get('.field-help span').textContent=practice?sailRule:sport?sportRules[i]:hints[m.q];
   stage.classList.add('in-field');root.hidden=false;
   for(let branch=stage;branch.parentElement&&branch!==document.body;branch=branch.parentElement){
     for(const el of branch.parentElement.children)if(el!==branch&&!el.inert&&el.matches('nav,header,footer,section,div,main,button,aside')){
       el.inert=true;el.dataset.standby='';
     }
   }
   stage.focus({preventScroll:true});
   if(stage.getBoundingClientRect().bottom>innerHeight||stage.getBoundingClientRect().top<0)stage.scrollIntoView({block:'center'});
   venue.render(m,s,0);
 }
 function press(token,k){
   if(!round||round.done||held.has(token))return;
   const {keys,sim}=round;
   held.set(token,k);round.started=true;
   get('[data-play="'+k+'"]')?.classList.add('held');
   if(!keys.has(k))sim.step(k);
   keys.add(k);
 }
 function release(token){
   const k=held.get(token);held.delete(token);
   if(!round||!k||[...held.values()].includes(k))return;
   round.keys.delete(k);get('[data-play="'+k+'"]')?.classList.remove('held');
   round.sim.release?.(k);
 }
 function key(e){
   if(!round)return;
   if(e.code==='Tab'||e.code==='Enter')return;
   e.stopImmediatePropagation();
   if(e.code==='Escape'&&e.type==='keydown'){e.preventDefault();leave();return;}
   if(!controls[e.code])return;
   e.preventDefault();
   if(e.type==='keyup')release(e.code);
   else if(!e.repeat)press(e.code,controls[e.code]);
 }
 for(const type of ['keydown','keyup'])window.addEventListener(type,key,true);
 window.addEventListener('blur',clear);
 const aim=e=>round.sim.aim?.(...venue.unproject(e.clientX,e.clientY));
 root.addEventListener('pointerdown',e=>{
   if(!round||round.done||e.button!==0)return;
   const k=e.target.closest('[data-play]')?.dataset.play;
   if(!k&&e.target.closest('button'))return;
   if(!k&&!['throw','aim'].includes(round.sim.m.kind))return;
   e.preventDefault();root.setPointerCapture(e.pointerId);
   if(!k){round.aim=e.pointerId;aim(e);}
   press(e.pointerId,k||'act');
 });
 root.addEventListener('pointermove',e=>{if(round?.aim===e.pointerId)aim(e);});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(type,e=>{
   if(round?.aim===e.pointerId)round.aim=null;
   release(e.pointerId);
 });
 function frame(dt){
   const {sim,s,id,started,done,keys}=round,{m}=sim;
   if(started&&!done){
     for(let rest=dt;rest>0;rest-=1/60)sim.tick(Math.min(rest,1/60),keys);
     if(m.sound){cue(m.sound);m.sound=null;}
     if(m.tone){cue(({low:'wood',mid:'hammer',high:'relic'})[m.tone]);m.tone=null;}
     const update=(q,value)=>{if(get(q).textContent!==value)get(q).textContent=value;};
     update('small',tally(m));update('strong','');update('.field-help span',caption(m));
     const meter=get('meter');meter.hidden=!m.held;meter.value=m.power||0;
     if(m.won||m.lost){
       round.done=true;clear();meter.hidden=true;
       game.checkpointTrial(null);
       update('strong',m.won?(m.practice?'Back in harbor':'Victory · '+m.won):'Try again');
       update('.field-help span',m.won?(m.practice?'Your sail is ready. It will give the story skiff extra speed.':game.prize(id,m.won)):m.lost);
       get('.directions').remove();get('.field-actions').innerHTML='<button id="retry-play">Play again</button>';
       get('#retry-play').onclick=()=>launch(id);get('#back-play').textContent='Return';
     }
   }
   venue.render(m,s,dt);
 }
 return {active:()=>!!round,launch,frame};
}
