import {beginBreaker} from './breaker.js?v=20261222-trail4';
import {escort,calling,verses,shieldNames,heat,vents,aligned,lightStyle,bearingIndex,ports,crews,rollers,rescue} from './coasts.js?v=20261222-trail4';
import {places,docks,distance,landAt,shore} from './island.js?v=20261222-trail4';
import {scene} from './drama.js?v=20261222-trail4';

// Steering from one harbour to another must clear the new headlands, even when
// the direct segment cuts across the middle island. Manual steering stays free.
export function sailingRoute(from,to){
 const clear=(a,b)=>{
   const n=Math.ceil(distance(a,b)*2.5);
   for(let i=1;i<=n;i++)if(shore(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n)>.001)return false;
   return true;
 };
 if(clear(from,to))return [to];
 const points=[from,to,...Object.values(docks).map(d=>d.water)];
 for(let z=-98;z<158;z+=12)for(let x=-162;x<168;x+=12)if(shore(x,z)<-.025)points.push({x,z});
 const open=new Set([0]),prev=[],cost=[0];
 while(open.size){
   let i,best=Infinity;
   for(const k of open){
     const f=cost[k]+distance(points[k],to);
     if(f<best){i=k;best=f;}
   }
   if(i===1){
     const route=[];
     for(let j=i;j;j=prev[j])route.unshift(points[j]);
     return route;
   }
   open.delete(i);
   for(let j=1;j<points.length;j++){
     const len=distance(points[i],points[j]),c=cost[i]+len;
     if(j>1&&len>28||c>=(cost[j]??Infinity)||!clear(points[i],points[j]))continue;
     cost[j]=c;prev[j]=i;open.add(j);
   }
 }
 return [];
}

export function voyages(s,{clock,notice,cue,save,rest,work,select,remember,finish,reveal,award,ready,travel}){
 const book=()=>s.deeds.isles;
 const say=(title,who,lines,reward)=>{
   save();
   remember(scene(title,'aegean',who+' '+s.actor,lines.map((line,i)=>[i%2?s.actor:who,line,i%2?'think':'reach','listen'])),reward);
 };
 function play(guide=false){
   const d=book();
   d.drum={start:clock()+.72,index:0,guide,sound:-1,carried:null};
   save();
 }
 function strike(i){
   const d=book(),r=d.drum;
   if(!r||s.paused)return false;
   if(i==='listen'){r.start=clock()+.48;r.sound=-1;return true;}
   if(i==='leave'){d.drum=null;save();notice('The watch will keep your place.');return true;}
   if(i==='guide'){r.guide=true;r.until=0;return true;}
   if(calling(d,clock())){notice('Wait for the reply');return false;}
   const pattern=verses[d.beats];
   if(Number.isInteger(i)&&i>=0&&i<3){
     r.carried=i;cue('wood');save();notice(shieldNames[i]+' shield · Take it to the wooden rack');return true;
   }
   if(i!=='rack'||r.carried==null){notice('Pick up a painted shield first.');return false;}
   i=r.carried;r.carried=null;
   if(i!==pattern[r.index]){
     r.guide=true;r.until=0;cue('wood');save();notice('The sound is wrong. Try the lit shield.');return false;
   }
   cue('shield'+i);r.index++;r.lit=i;r.until=clock()+.25;
   if(r.index<pattern.length)save();
   if(r.index===pattern.length){
     d.beats++;
     if(d.beats<verses.length){play(r.guide);notice('The line rings true. Watch the next call.');}
     else{
       d.drum=null;d.bronze=true;award('wisdom','shields');
       say('A child sleeps','watchman',[
         'When I took the first watch I set my shield down to eat. The whole hillside went quiet.',
         s.actor==='rhea'?'I remember. I held my breath until you began again.':'What did you hear?',
         'A baby hiccuped. I struck the rim so hard my thumb went numb. When you parry, catch the blow a little early.'
       ],'Bronze rhythm · Longer parries · Visit the spring to the south');
     }
   }
   return true;
 }
 function temper(){
   const d=book();
   select('cyclops','I saved enough bronze for one fitting. A barb for a cast, or a clasp for a cloak? Bring it back whenever you want it beaten out again.',
     ['Barb · Stronger charged bolts','Clasp · Two extra hearts'],index=>{
       if(book()!==d||distance(s,places.quench)>3)return;
       const perfect=!d.forged&&d.hot&&!d.hot.guide&&!d.hot.burns;
       if(perfect)ready('ore',1);
       if(!d.forged)award('might','casting');
       d.hot=null;d.forged=index===0?'barb':'clasp';rest();cue('hammer');save();
       notice((index===0?'Bronze barb · Charged lightning +1':'Sea clasp · Two more hearts')+(perfect?' · Flawless run +1 star bronze':''));
     });
 }
 function turn(i){
   const d=book();
   if(s.deeds.lamps<3)return notice('Fire the eastern beacon first · Ask Doro at the landing');
   if(d.pilot)return say('The pilot','potter',['She used to count the lights. Now she steers by them.','Can she take me across?','Choose a pier on your chart. She knows every port you’ve visited.']);
   if(i&&!aligned(d,0))return notice('Start at the Hill of the Heron to the west');
   if(aligned(d,i))return notice('Follow its light to Dolphin Point');
   d.rays[i]=(d.rays[i]+1)%4;cue('creak');
   if(aligned(d,i)){
     cue('relic');
     if(i){
       d.pilot=true;d.homecoming=clock();award('influence','pilot');
       say('Two lights together','potter',[
         'One moving light in the dark could be a boat. Two steady lights, one above the other, tell my daughter where the channel runs.',
         'I see the sail! She’s turning.',
         'She promised to carry whoever brought her home. Point to a harbour you know. She’ll take you there.'
       ],'Pilot’s ferry · Map opens passage between visited islands');
     }else notice('Star aligned · Take the south path to Dolphin Point');
   }else notice(lightStyle[d.rays[i]]+' · Turn toward the '+lightStyle[bearingIndex[i]]);
   save();
 }
 function visit(id){
   const d=book();
   switch(id){
     case 'shields':
       if(d.bronze)return say('The hillside answers','watchman',['The children practice the steps with wooden bowls.','What keeps them in time?','Somebody always starts. The hard part is listening.']);
       if(d.drum)return strike('listen');
       play();
       say('The watch on Dicte','watchman',[
         'We clashed bronze around the cave so that Cronus could never pick out one small voice.',
         s.actor==='zeus'?'I can still hear it in my sleep.':'How did you know when to strike?',
         'Watch the bronze flash. Lift a shield from each stack in turn and hang it on the wooden rack. Three calls will carry us to morning.'
       ]);break;
     case 'springBowl':{
       const first=!d.spring;
       d.spring=true;rest();reveal(35);cue('relic');
       if(first)say('Water in a horn','ida',[
         'When the shields stopped ringing I used to carry him up this way. He would not sleep unless he could hear water.',
         'How far does the path go?',
         'Look down. Every goat track on the mountain ends at this spring. You can see them all from here.'
       ],'Spring water · Health and powers restored · Eastern coast charted');
       else{save();notice('Health and powers restored');}
       break;
     }
     case 'pouring':
       if(d.forged)return notice('Recast your fitting at the Saltwater Foundry');
       if(d.hot)return notice('The casting is ready · Take it south to the pool');
       work('pour',()=>select('cyclops','Take the mould south to the pool. The vents glow red before they spit. A clean run earns star bronze. The covered ladle keeps the metal hot as long as you need.',
         ['Run the casting','Covered ladle · No time limit'],i=>{
           if(book()!==d||distance(s,places.pouring)>3)return;
           d.hot={guide:i===1,until:clock()+9,next:0,burns:0};cue('hammer');save();
           notice('To the sea · Follow the path south');
         }));break;
     case 'quench':
       if(d.forged)temper();
       else if(d.hot)work('quench',temper);
       else notice('Lift a casting from the Red Mouth to the north');break;
     case 'lanternHill':turn(0);break;
     case 'southLens':turn(1);break;
   }
 }
 function tick(){
   const d=book(),t=clock();
   if(d.drum){
     if(s.aboard||distance(s,places.shields)>7){d.drum=null;save();return;}
     const r=d.drum,i=Math.floor((t-r.start)/.68);
     if(i>=0&&i<verses[d.beats].length&&r.sound!==i){
       cue('shield'+verses[d.beats][i]);r.sound=i;
     }
   }
   if(d.hot){
     if(s.aboard||s.port!=='west'){d.hot=null;save();return;}
     if(!d.hot.guide){
       if(t>d.hot.next&&vents.some(p=>heat(p,t)>2.22&&distance(p,s)<2.15)){
         d.hot.burns++;d.hot.until-=3;d.hot.next=t+1.25;cue('flint');notice('Cinders · Three seconds lost');
       }
       if(t>d.hot.until){
         d.tries++;d.hot=null;save();notice('The casting cooled · Try the covered ladle at the Red Mouth');
       }
     }
   }
   if(rescue(s)&&!d.breaker&&d.quiet<t&&d.buffet<t&&rollers(t).some(p=>distance(s,p)<2.35)){
     d.buffet=t+1.3;cue('creak');notice('Caught in a breaker · Use Still water');
   }
 }
 function cast(){
   const d=book(),id=crews.find(k=>!d.saved.includes(k)&&distance(s,places[k])<3.8);
   d.quiet=clock()+(d.pilot?5:2.8);d.buffet=0;cue('creak');
   if(!id){notice('Clear water · Approach either sail and cast again');return true;}
   d.saved.push(id);cue('relic');
   if(d.saved.length===1){
     if(id==='saffron')ready('rations',3);
     d.breaker=beginBreaker(s);save();
     say('A hand over the gunwale',id==='saffron'?'baker':'stonecutter',id==='saffron'?[
       'I thought we’d have to throw the barley overboard. Take these loaves. The rest will go to the village.',
       'Whose light is that, under the blue sail?',
       'The smiths! Something is circling their hull. Steer out of its wake and strike when it surfaces.'
     ]:[
       'Get the bellows above water. The straps are soaked through.',
       'You kept hold of a pair of bellows in this sea?',
       'The grain boat needs us. Look at the wake behind her! When the serpent lunges, turn aside and cast your trident.'
     ],id==='saffron'?'Three loaves · Guard the indigo sail':'Dry bellows · Guard the saffron sail');
   }else{
     d.convoy=escort(d);
     if(d.convoy&&d.saved[0]==='indigo')ready('rations',3);
     finish();
   }
   return true;
 }
 function ferryPorts(){
   const d=book();
   if(!d.pilot||s.aboard||!travel()||d.hot||d.drum||landAt(s.x,s.z)!==s.port&&s.port!=='cove')return [];
   return Object.keys(ports).filter(id=>d.visited[id]&&id!==s.port);
 }
 return {strike,visit,tick,cast,ferryPorts};
}
