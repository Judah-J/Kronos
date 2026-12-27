// Deck coordinates are relative to the mast. The hull carries Zeus with it as it rolls.
export const phases=['The hunting jaws','The rising sea','The storm throat'];
export const forgePhases=['The hammer falls','The long sweep','Trial by fire'];
const patterns=[
 [['bite'],['wave'],['bite']],
 [['tail','bite'],['wave','tail'],['bite','wave']],
 [['breath','wave'],['spines','breath'],['tail','bite','breath'],['wave','spines','tail']]
];
const forgePatterns=[
 [['slam'],['quake'],['slam']],
 [['sweep','slam'],['quake','sweep'],['slam','quake']],
 [['ingot','sweep'],['quake','ingot'],['slam','sweep','ingot'],['sweep','ingot','quake']]
];
const actions={bite:'run',spines:'run',wave:'jump',tail:'jump',breath:'duck',
 slam:'run',quake:'jump',sweep:'duck',ingot:'parry'};
export function response(b){return actions[b.attack];}
export function hint(b){
 if(b.mode==='open')return 'throw';
 if(b.mode!=='warn')return '';
 switch(response(b)){
 case 'run':return Math.abs(b.x-b.target)<=90?(b.target>0?'left':'right'):'';
 case 'jump':return b.left<=.52?'jump':'';
 case 'duck':return 'duck';
 case 'parry':return b.left<=.42&&!b.parried?'throw':'';
 }
}
const trials={story:[8,2,1.65],classic:[6,3,1.28],heroic:[5,4,1.06]};
export function battle(level,forge=false){
 const [health,per,lead]=trials[level]||trials.classic;
 return {forge,knee:0,land:0,step:0,track:0,health,life:health,per,lead,hp:3*per,max:3*per,phase:0,round:0,time:0,
   mode:'ready',left:0,duration:1,x:0,jump:0,duck:false,walking:false,walk:0,target:0,hit:0,shot:0};
}
function enter(b,mode,duration){
 b.mode=mode;b.duration=b.left=duration;
}
function warn(b,i){
 b.parried=false;b.attempt=false;
 b.index=i;b.attack=b.sequence[i];b.target=b.x;
 enter(b,'warn',b.lead-b.phase*.07);
}
function next(b){
 const moves=(b.forge?forgePatterns:patterns)[b.phase];
 b.sequence=moves[b.round++%moves.length];
 warn(b,0);
}
export function act(b,key){
 if(b.mode==='ready'&&key==='start'){enter(b,'rise',1.45);return true;}
 if(!['rise','warn','impact','open','dive','throw'].includes(b.mode))return false;
 if(key==='jump'&&!b.jump){b.jump=.84;b.duck=false;return true;}
 if(key==='throw'&&b.mode==='warn'&&b.attack==='ingot'&&!b.attempt){
   b.attempt=true;b.parried=b.left<=.42;return b.parried;
 }
 if(key==='throw'&&b.mode==='open'){
   b.shot=b.x;b.from=lift(b);enter(b,'throw',.42);return true;
 }
 return false;
}
export const lift=b=>440*(b.jump/.84)*(1-b.jump/.84);
export function tick(b,dt,keys={},cue=()=>{}){
 if(!['ready','lost','won'].includes(b.mode)){
   while(dt>0&&b.life&&b.hp){
     const step=Math.min(dt,1/60);dt-=step;
     update(b,step,keys,cue);
   }
 }
}
function update(b,dt,keys,cue){
 b.time+=dt;b.left-=dt;b.hit=Math.max(0,b.hit-dt);
 b.land=b.jump>0&&b.jump<=dt?.17:Math.max(0,b.land-dt);
 b.jump=Math.max(0,b.jump-dt);b.duck=!!keys.duck&&!b.jump;
 b.knee+=Math.max(-dt*9,Math.min(dt*9,Number(b.duck)-b.knee));
 const dx=(+!!keys.right- +!!keys.left)*(b.duck?140:310)*dt;
 const x=Math.max(-205,Math.min(205,b.x+dx));
 b.track+=Math.abs(x-b.x)*.32+dt*(b.mode==='dive'?155:12);
 b.walking=b.x!==x;b.step+=Math.max(-dt*9,Math.min(dt*9,Number(b.walking)-b.step));b.walk+=Math.abs(x-b.x);b.x=x;
 if(b.left>1e-8)return;
 switch(b.mode){
 case 'rise':case 'dive':case 'open':next(b);break;
 case 'warn':{
   const need=response(b);
   const safe=need==='run'?Math.abs(b.x-b.target)>90:need==='jump'?lift(b)>62:need==='duck'?b.duck:b.parried;
   b.missed=!safe;
   if(!safe){
     b.hit=.54;cue('duel-wound');
     if(--b.life===0){enter(b,'lost',1);break;}
   }else cue('duel-block');
   enter(b,'impact',.48);
   break;
 }
 case 'impact':
   if(b.missed)enter(b,'dive',.8);
   else if(b.index+1<b.sequence.length)warn(b,b.index+1);
   else enter(b,'open',b.lead+.46);
   break;
 case 'throw':
   b.hp--;cue('duel-hit');
   if(!b.hp){enter(b,'won',1);cue('relic');}
   else if(b.hp%b.per===0){b.phase++;b.round=0;enter(b,'rise',1.95);}
   else enter(b,'dive',.85);
   break;
 }
}
