import {kiln} from './footprints.js?v=20261222-trail4';
import {cellar} from './sites.js?v=20261222-trail4';
// Optional activities live in a journey, never in a global high score.
import {places,walkable,shore,distance} from './island.js?v=20261222-trail4';
import {rainAt} from './reign.js?v=20261222-trail4';

export const temples=[
 ['Drowned Sanctuary','Tide Cave',86,46,'Pearl keel · faster sailing'],
 ['Forgotten Labyrinth','The fig woods',-51,9,'Thread · swifter running'],
 ['Cyclopean Foundry','Cyclopes’ Isle',-112,107,'Hot bronze · stronger blows'],
 ['Whispering Catacombs','Inside Watch Gate',cellar.x,cellar.z,'Shade · one extra heart'],
 ['Temple of Winds','Eastern heights',72,30,'Feather · quicker dodge'],
 ['Sunken Palace','Southern reef',50,121,'Gold scale · double prize silver']
];
export const games=[
 ['Foot race','Myrine','Skip between lanes and hurdle the gates.'],
 ['Archery','Doros','Lead the moving shield. Loose five arrows.'],
 ['Discus','Ione','Angle up or down, then release at full spin.'],
 ['Wrestling','Meles','Close the distance and throw your rival out.'],
 ['Javelin','Nereus','Aim high and plant two long throws.'],
 ['Boxing','Lykos','Block the red windup. Step in and strike.'],
 ['Chariot race','Kymon','Steer the turns. Cut through the gold gates.'],
 ['Naval race','Melitta','Slip between rocks and catch the wind.']
];
export const calls=[
 ['Smoke in the olives','Carry water from the spring or call down rain.',-28,12,'fire'],
 ['A purple sail','Recover two beams for the sailor’s chart and bronze.',5,52,'merchant'],
 ['A cry at the fold','Keep the wolves away from the shepherd’s daughter.',18,35,'wolf'],
 ['The storm recedes','Collect all three fragments before the surf returns.',-10,59,'surf'],
 ['A buried strongbox','Wedge the stone with flint. Break the lock and return the key.',11,14,'hoard'],
 ['Raiders at the forge','Defend the smith and rebuild the hearth.',-72,-3,'camp'],
 ['The wreath games','Win an event before the festival ends for extra silver.',-18,25,'festival']
];
export const paths={
 storm:['Rain','Whirlwind','Storm clouds','Tempest'],
 crown:['Inspire','Honour guard','Shelter','Army'],
 bolt:['Fork','Thunderhead','Flash step','Heaven’s strike'],
 kronos:['Wide arc','Stone cleaver'],rhea:['Borrowed cloak','False trail'],
 hades:['Shadow step','Summon shades'],poseidon:['Breakers','Causeway'],
 demeter:['Orchard','Thorn wall'],hermes:['Wave runner','Sky kick'],persephone:['Asphodel','Return']
};
export const lore={
 storm:'Douse fires and soak nearby foes • stun • widen the rain • strike every wet foe.',
 crown:'Recover a heart • call a guard • block one hit • rally three guards.',
 bolt:'Jump between targets • hit harder • blink ahead • call a heavy strike in battle.',
 kronos:'Reap nearby timber and barley • cleave flint too.',
 rhea:'Slip into a disguise • leave a decoy and cover your retreat for longer.',
 hades:'Tunnel through an obstacle • send two shades against nearby threats.',
 poseidon:'Push foes back and reveal submerged gold near the reef • bridge the ford.',
 demeter:'Regrow cut trees and summon a grove • trap attackers among thorn bushes.',
 hermes:'Run across shallows and gaps for a short burst • strike from the air.',
 persephone:'Heal and bloom • restore a second heart.'
};
export const secrets=[
 ['The silent hind','Keep pace with a deer for six seconds.'],
 ['Moon jar','Stand by the painted jar at midnight.'],
 ['Spray','Dive at the waterfall.'],
 ['The lost hymn','Play the notes of the olive shrine.'],
 ['The space between','Sit beside Judah while thunder rolls.'],
 ['An empty purse','Give three silver at the field.'],
 ['Red letters','Read the carving by the shore at sunset.']
];
export const clockName=t=>['Morning','Noon','Sunset','Midnight'][Math.floor(t/45)%4];
export const fittings={cart:['Chariot',5],sail:['Linen sail',3],crew:['Rowers',4],ram:['Bronze prow',5]};
export const freshLegend=()=>({kiln:0,scraps:{},fruit:{},outing:null,xp:0,skills:{},branch:'storm',wins:{},records:{},seals:{},prizes:{},secrets:{},visits:{},rescues:{},foes:{},trophies:{},gear:{},entries:[],events:[],turn:0,t:0,next:24,ready:0});
export function restoreLegend(raw){
 // Old journeys used a call’s Z coordinate as its record key.
 const d={...freshLegend(),...raw,outing:null,events:Array.isArray(raw?.events)?raw.events:[]};
 d.rescues={...raw?.rescues};d.scraps={...raw?.scraps};d.fruit={...raw?.fruit};d.kiln=[1,2,3].includes(raw?.kiln)?raw.kiln:0;
 [12,52,34,57,14,-3,25].forEach((z,i)=>{
   const key=calls[i][4];if(d.rescues[z])d.rescues[key]??=d.rescues[z];
 });
 return d;
}
export const renown=s=>2+s.chapter*3+s.deeds.legends.xp-Object.values(s.deeds.legends.skills).reduce((a,b)=>a+b,0);
export const giftKey=s=>s.actor==='zeus'?s.deeds.legends.branch:s.actor;
export function gift(s){
 const k=giftKey(s),rank=s.deeds.legends.skills[k]||0;
 return paths[k]?.[rank-1]||'';
}
export function log(s,text,points=0){
 const d=s.deeds.legends;
 d.xp+=points;d.entries.unshift([s.chapter,text]);d.entries.length=Math.min(40,d.entries.length);
}
export function settle(s,number,grant){
 const d=s.deeds.legends,id=calls[number][4];
 d.events=d.events.filter(e=>e.i!==number);
 d.rescues[id]=(d.rescues[id]||0)+1;grant('silver',number===6?6:3);
 log(s,calls[number][0]+' · Answered',2);
}
export function advanceLegends(s,dt,notice){
 const d=s.deeds.legends;
 d.t+=dt;
 if(d.t>=d.next){
   const i=d.turn++%calls.length;
   d.events.push({i,end:d.t+155});d.next=d.t+100;
   notice(calls[i][0]+' · Open Legends to follow');
 }
 for(const e of d.events)if(e.end<=d.t){
   if(e.i===0)d.ashes=d.t+75;
   log(s,calls[e.i][0]+' · Passed by');
 }
 if(d.events[0]?.end<=d.t)d.events=d.events.filter(e=>e.end>d.t);
 if(!d.secrets[0]){
   const deer=s.wildlife.find(a=>a.kind==='deer'&&a.hp>0&&distance(a,s)<6);
   if(deer&&s.moving&&d.follow===deer.id)d.trail=(d.trail||0)+dt;
   else if(!deer||d.follow!==deer?.id)d.trail=0;
   if(!d.follow&&deer)notice('Keep pace with the deer · Six seconds without striking');
   d.follow=deer?.id;
   if(d.trail>=6){d.follow=null;unveil(s,0);notice('The silent hind · A new painting and two renown');}
 }
}
export function unveil(s,i){
 const d=s.deeds.legends;
 if(!d.secrets[i]){d.secrets[i]=true;log(s,secrets[i][0],2);return true;}
 return false;
}
export const secretSites=['','amphora','fall','grove','judah','field','thirdStone'];
export function secretReady(s,i){
 const d=s.deeds.legends;
 return !d.secrets[i]&&[false,clockName(d.t)==='Midnight',true,true,rainAt(s)||d.rain>s.clock,s.inventory.silver>=3,clockName(d.t)==='Sunset'][i];
}
const pins=new Map();
export function plot(id,name,x,z,art,water=false){
 if(!pins.has(id)){
   let p;
   for(let r=0;r<10&&!p;r+=.6)for(let j=0;j<24;j++){
     const a=j*Math.PI/12,u=x+r*Math.cos(a),v=z+r*Math.sin(a);
     if(water?shore(u,v)<-.04:walkable(u,v)){p={x:u,z:v};break;}
   }
   pins.set(id,p||{x,z});
 }
 return {...pins.get(id),id,name,art,water,kind:'legend'};
}
export function landmarks(s){
 const d=s.deeds.legends;
 if(!d||s.replay||s.deeds.isles.drum||s.z<-104||s.z>165||!s.intro)return [];
 const pins=temples.map(([name,,x,z],i)=>plot('t'+i,name,x,z,'temple'+i,i===5)).filter(p=>p.id!=='t3'||s.deeds.open.shade);
 if(d.kiln<kiln.length){const [name,x,z]=kiln[d.kiln];pins.push(plot('r'+d.kiln,name,x,z,'jar'));}
 else pins.push(plot('sail','Try the sail',kiln[2][1]+1.6,kiln[2][2]+1.8,'sample-sail'));
 pins.push(plot('games','Wreath games',-18,25,'games'));
 if(!d.gear.horse)pins.push(plot('stable','Tame the bay mare',-24,29,'horse'));
 for(const {i} of d.events){
   const [name,,x,z,art]=calls[i];
   if(i!==6)pins.push(plot('e'+i,name,x,z,art));
 }
 for(let i=1;i<7;i++){
   const p=places[secretSites[i]];
   if(p&&secretReady(s,i))pins.push(plot('s'+i,secrets[i][0],p.x+2,p.z+1,'star'));
 }
 for(const [i,[name,x,z,art]] of [['Shell island',67,80,'islet'],['The sea serpent',-53,90,'serpent'],['Cave of pearls',-75,125,'cave'],['Fisher’s isle',-7,153,'islet']].entries()){
   pins.push(plot('v'+i,name,x,z,art,true));
 }
 return pins.filter(p=>p.water===s.aboard);
}
export function mounted(s){
 const d=s.deeds.legends;
 return d?.ride&&!s.aboard&&!s.encounter&&!s.gesture&&!s.conversation&&s.z>=-104&&s.z<=165&&!s.deeds.reign.route&&!s.strike;
}
export const householdLines=[
 ['The shepherd is my brother. I want to take his daughter to the games. She’s afraid to cross the meadow.','The girl you saved drills with the watch. My brother still carries her little sandals.'],
 ['Every night my son asks which houses have bread. I want to be able to say all of them.','The silver at the field bought grain. My mother kept the empty purse.'],
 ['My sister and I mean to raise a loom under these trees. Sometimes I wake up smelling smoke.','We dyed your cloak with the olives you saved.'],
 ['The smith took me in when my father died. If we lose his hearth I lose a second home.','The smith made a blade for you from the nails of his old door.'],
 ['My brother says I’ll never own a sail. He’s watched too many boats come back without one.','The purple sail came back for me. Tomorrow I take the tiller.'],
 ['I can sing at the threshing floor. But a crowd at the games? My knees go soft.','I sang your name at the games. I could hear my father singing with me.']
];
export function residentLine(s,i){
 const d=s.deeds.legends;
 if(!d)return '';
 if(d.kiln===3&&i===4&&d.visits[i])return 'Did you light those lamps? My sister sailed in last night. We watched them flicker in the cups on our table.';
 if(d.kiln>=2&&i===1&&d.visits[i])return 'I used to send my son uphill for water. This morning he had time to teach me to swim.';
 const done=[s.chapter>=3&&d.rescues.wolf,d.secrets[5],d.rescues.fire,d.rescues.camp,d.rescues.merchant,d.rescues.festival][i];
 return done?householdLines[i][1]:d.visits[i]?'You remembered the way here. '+householdLines[i][0]:householdLines[i][0];
}
