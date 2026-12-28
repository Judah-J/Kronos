import {keepClear,blocked} from './sites.js?v=20261228-guardian1';
import {channel,widthAt,course,deck,footing} from './ridges.js?v=20261228-guardian1';

// Coordinates are world units, +z is south. Door points face their lanes.
export const plots=[
 ['house','The baker’s house',-5,9,'baker','Break bread'],
 ['granary','Village granary',5,8,'reaper','Inspect the seed jars'],
 ['weavery','Loom house',15,9,'weaver','Work at the loom','loom'],
 ['pen','Shepherd’s house',-6,20,'reaper','Check the flock'],
 ['smith','Smith’s yard',-85,-10,'stonecutter','Work bronze','anvil'],
 ['mason','Mason’s house',-75,-10,'stonecutter','Read the mason’s stamp'],
 ['quarryStore','Stone yard',-88,3,'herald','Inspect the cart track'],
 ['nets','Net makers',-6,45,'ferryman','Mend the nets'],
 ['boats','Hull shed',12,46,'baker','Lash the hull','slip'],
 ['fisher','Ferryman’s house',-7,55,'ferryman','Share a meal'],
 ['potter','Kiln house',96,3,'potter','Turn the wheel','kiln'],
 ['mill','Water mill',81,0,'baker','Grind barley'],
 ['jars','Clay stores',106,9,'potter','Examine the jars']
].map(([id,name,x,z,sprite,action,station])=>({id,name,x,z,sprite,action,station}));
export const doors=Object.fromEntries(plots.map(p=>[p.id,p]));
export const roads=[
 [[-87,-2],[-77,-2],[-62,2],[-45,10],[-24,16],[-10,15],[5,15],[20,15],[34,12],[53,13]],
 [[69,13],[82,13],[94,13],[107,14]],
 [[-79,-2],[-79,-10],[-72,-15],[-61,-19],[-58,-26],[-60,-32],[-55,-45],[-52,-61],[-56,-69]],
 [[-53,-54],[-35,-52],[-20,-55],[-8,-68],[9,-63],[27,-52],[40,-44],[45,-43]],
 [[-42,16],[-42,10],[-49,9]],
 [[-42,10],[-39,-3],[-28,-15],[-28,-29],[-21,-43],[-9,-55],[-8,-60]],
 [[6,15],[14,3],[20,-12],[33,-25],[45,-34],[45,-43]],
 [[33,-25],[31,-36],[31,-46]],
 [[33,-25],[53,-30],[71,-28],[84,-18],[89,-3],[94,13]],
 [[71,-28],[65,-18],[63,-10],[60,-6]],
 [[5,15],[3,30],[3,41],[3,53],[4.6,65]],
 [[-85,-2],[-94,9],[-85,19],[-83,30]],
 [[-42,16],[-44,27],[-40,43],[-25,50],[3,53]],
 [[3,53],[20,44],[35,36],[51,34]],
 [[72,34],[82,32],[89,26],[94,13]],
 [[84,32],[93,34],[90,40],[94,45],[86,48],[77,51]],
 [[-9,15],[-9,11],[18,11],[18,21],[-9,22],[-9,15]],
 [[-91,-2],[-91,-7],[-74,-7],[-70,-3],[-71,6],[-90,6],[-91,-2]],
 [[-10,47],[13,48],[13,56],[-10,57],[-10,47]],
 [[80,13],[80,3],[85,3],[86,7],[101,6],[106,13]],
 [[-72,-15],[-72,-22],[-72,-31.7]],
 [[-62,-18],[-60,-14],[-58,-14]],
 [[-71,-3],[-69,-5],[-69,-9]],
 [[-40,43],[-44,45],[-47,44]],
 [[-71,6],[-76,9],[-76,13],[-72,12]],
 [[-83,30],[-74,30],[-69,30]]
];
export const lanes=[];
for(const [n,pts] of roads.entries()){
 const line=[pts[0]];
 for(let i=1;i<pts.length-1;i++){
  const p=pts[i],a=pts[i-1],b=pts[i+1];
  for(let j=0;j<=5;j++){
   const t=j/5;
   line.push(p.map((v,k)=>v+.24*((1-t)**2*(a[k]-v)+t*t*(b[k]-v))));
  }
 }
 line.push(pts.at(-1));roads[n]=line;
 for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],dx=line[i][0]-x,dz=line[i][1]-z;
   lanes.push({x,z,dx,dz,l:dx*dx+dz*dz||1,r:n<4||n===6||n===10?1.68:1.04});
 }
}
export function roadGap(x,z){
 let min=100;
 for(const a of lanes){
  const u=x-a.x,v=z-a.z;
  if(Math.abs(u)>Math.abs(a.dx)+7||Math.abs(v)>Math.abs(a.dz)+7)continue;
  const t=Math.max(0,Math.min(1,(u*a.dx+v*a.dz)/a.l));
  min=Math.min(min,Math.sqrt((u-t*a.dx)**2+(v-t*a.dz)**2)-a.r);
 }
 return min;
}
export const inArena=(x,z)=>Math.hypot(x+8,z+68)<12||Math.hypot(x+83,z-30)<12;
export const reserved=(x,z,r=1)=>keepClear(x,z,r)||inArena(x,z)||Math.hypot(x+63,z-3)<6||roadGap(x,z)<r||plots.some(p=>Math.abs(p.x-x)<4+r&&Math.abs(p.z-z)<4+r)
 ||Math.abs(x-54)<8+r&&Math.abs(z+39)<6+r||Math.abs(x+52)<13+r&&z<-57||Math.abs(x-31)<6+r&&z<-40&&z>-54||Math.abs(x-45)<19+r&&Math.abs(z+50)<10+r||Math.abs(x+72)<10+r&&z<-23&&z>-38
 ||z>-16&&z<51&&Math.abs(x-channel(z))<widthAt(z)+r+2;
export const indoors=z=>z>195;
export const palace=(x,z)=>indoors(z)&&x<60;
export const hallZ=260;
export const courtyard={x:0,z:260};
export const roomWalls=[
 // centre x, centre z relative to court, width, depth
 [0,-34,41,1],[-20,-27,1,13],[20,-27,1,13],
 ...[-1,1].flatMap(k=>[[k*20.25,-20,32.5,1],[k*20.25,20,32.5,1],[k*20,27,1,13],[k*12.25,34,16.5,1],
 [k*20,-15.75,1,7.5],[k*20,0,1,14],[k*20,15.75,1,7.5],
 [k*23.25,0,5.5,1],[k*32.75,0,5.5,1]]),
 [36,0,1,39],[-36,-8.75,1,21.5],[-36,13.75,1,11.5]
];
export const columns=[-1,1].flatMap(k=>[-17,-12,-6,0,6,12,17].map(n=>[k*17,n]).concat([-12,-6,6,12].map(n=>[n,k*17])));
export const tables=[-1,1].flatMap(k=>[-8,8].map(z=>[k*10,z,3,7]));
export const insideRect=(x,z,[a,b,w,d],m=.34)=>Math.abs(a-x)<w*.5+m&&Math.abs(b-z)<d*.5+m;
export const feast=s=>(s.chapter===1&&s.beat<3||s.deeds.harvest)&&!s.deeds.thread;
export const stair={edge:12,foot:237,tread:.5,rise:.2,count:10};
export function gallery(x,z){
 if(Math.abs(x)<stair.edge||z>=stair.foot)return 0;
 return Math.min(stair.count,Math.ceil((stair.foot-z)/stair.tread))*stair.rise;
}
export function courtLife(s){
 if(siege(s)||s.encounter)return [];
 const a=s.deeds.answers,hosted=feast(s);
 const list=[];
 function host(key,x,z,title,sprite,words){
   list.push({kind:'interior',key,x,z,title,sprite,words});
 }
 if(hosted){
   host('pour',-7,252,'The cup bearer','potter',s.deeds.harvest?'We brought the cups out of storage. Feel this one. The clay is still cool.':'I turned these cups with my mother. We left one thumbprint each, just under the lip.');
   host('meal',7,268,'The first loaf','reaper',a.stores==='keep'?'The guard weighed the loaves. I cut mine thinner. A late guest deserves a slice too.':s.deeds.harvest?'I carried seed here in a closed fist. Now I need both arms for the bread.':'Take the end with the seeds. The king will never know.');
   host('song',-7,268,'The weaver’s song','weaver',a.works==='wall'?'When the men on the wall change watch I can hear their boots above the singing.':'My loom keeps time for the dancers. Two steps for the shuttle and one for the thread.');
   host('cup',7,252,'A guest from the coast','ferryman','I tied up at dawn. They saved me the seat with a view of the doors. A sailor likes to see who comes in.');
 }else if(s.deeds.fallen){
   host('mend',7,253,'The broken seal','stonecutter','See where the bronze was pried away? I could smooth it over. The people asked me to leave it.');
   host('open',-7,266,'The open hall','potter','I came in through the front door today. My father spent his life delivering jars through the back.');
 }else if(s.chapter>=1){
   host('silent',-8,256,'A folded cloth','weaver','Five little hems. I finished every one. Nobody came to collect them.');
   host('patrol',8,265,'The night watch','watchman',a.works==='wall'?'The new wall keeps the wind out. It carries every whisper straight to the throne.':'I was told to count the footsteps in the hall. Even my own.');
 }
 host('east',15,230,'The eastern lookout','watchman',s.deeds.fallen?'From up here we saw the whole road fill with people. They waited until the palace opened.':a.works==='canal'?'The water catches the sun all the way down to the fields.':'Light the first lamp and the sentries down the road will light the next.');
 return list;
}
export function floorOpen(x,z,s){
 const v=z-hallZ;
 if(x>60)return Math.abs(x-103)<8&&Math.abs(v)<7.7&&v> -6.05&&!(Math.abs(x-103)<1.94&&v< -3.8)&&!(x>106&&v< -3.5);
 if(!(Math.abs(x)<35.65&&Math.abs(v)<19.7||Math.abs(x)<19.65&&Math.abs(v)<33.65))return false;
 if(roomWalls.some(q=>insideRect(x,v,q))||columns.some(([a,b])=>(a-x)**2+(b-v)**2<.74))return false;
 if(Math.abs(Math.abs(x)-stair.edge)<.52&&z<stair.foot+.1)return false;
 if(Math.abs(x)>23&&Math.abs(x)<34.6&&Math.abs(v)>14.55)return false;
 if((s.chapter===1&&s.beat>=3||s.chapter===2||s.chapter===3&&s.beat<2)&&insideRect(x,v,[28,-6,9.1,1]))return false;
 if(Math.abs(x)>12.5&&z<229.2&&Math.abs(Math.abs(x)-15.75)>1.62)return false;
 if(feast(s)&&tables.some(q=>insideRect(x,v,q)))return false;
 if(Math.abs(x)<3.96&&v< -30)return false;
 return true;
}

export const siege=s=>s.chapter===4&&s.beat===5&&!s.deeds.fallen;
export function courtSpot(s){
 if(s.deeds.thread)return {x:0,z:234,title:'Throne hall',sprite:'herald'};
 if(siege(s))return {...courtyard,title:'Challenge Cronus',sprite:'king'};
 if(s.chapter===1&&s.beat===1){
   if(!s.deeds.answers.stores)return {x:-28,z:249,title:'Open the west stores',sprite:'baker'};
   if(!s.deeds.answers.works)return {x:0,z:285,title:'Hear the mason',sprite:'stonecutter'};
   if(!s.deeds.answers.guard)return {x:15,z:231,title:'Hear the watch',sprite:'herald'};
   return {...courtyard,title:'Lay the feast',sprite:'rhea'};
 }
 if(s.chapter===1&&s.beat===3)return {x:28,z:250,title:'Enter the family rooms',sprite:'rhea'};
 return {x:0,z:234,title:'Throne hall',sprite:[2,3].includes(s.chapter)?'king':'herald'};
}
export function roomSites(s){
 if(!indoors(s.z))return [];
 const id=s.deeds.reign.house,p=doors[id];
 const site=(key,x,z,title,sprite)=>({kind:'interior',key,x,z,title,sprite});
 if(!palace(s.x,s.z))return [site('out',103,266,'Return to the street'),site('work',103,257,p.action,p.sprite)];
 const list=[site('out',0,292,'Leave the palace'),site('side',-34,265,'Service lane'),site('kitchen',-28,271,'At the hearth','baker'),
   site('porch',28,273,'Visit the porch'),site('throne',0,231,'Inspect the throne'),site('bins',-29,247,'Inspect the stores'),
   site('family',28,249,'The family bench'),site('gallery',-15,231,'Look over the road'),...courtLife(s)];
 const a=courtSpot(s);
 if((s.deeds.thread||window.CronusStory.chapters[s.chapter].beats[s.beat])&&
    (s.deeds.thread?s.deeds.reign.threadCourt:window.CronusStory.chapters[s.chapter].beats[s.beat]?.place==='court')){
   return [site('court',a.x,a.z,a.title,a.sprite),...list.filter(o=>Math.hypot(a.x-o.x,a.z-o.z)>4)];
 }
 return list;
}
export const closedBronze=s=>!(s.chapter===4&&s.beat>=4||s.chapter===5||s.chapter===7&&s.beat>=4||s.deeds.thread);
export const walls=[
 [-62,-29,1,14],[-82,-29,1,14],[-72,-36,21,1],[-78,-22,8,1],[-66,-22,8,1],
 [-52,-73,23,1],[-63,-67,1,12],[-41,-67,1,12],[-59,-61,9.6,1],[-45,-61,9.6,1],
 [45,-53,22,13],[61,-52,10,10],[31,-51,6,6]
];
export function outdoorOpen(x,z,s){
 if(course(x,z)&&!(deck(x,z)&&s.deeds.reign.bridge))return false;
 if(footing(x,z)==='edge')return false;
 if(plots.some(p=>insideRect(x,z,[p.x,p.z,4.15,3.45])))return false;
 if(walls.some(q=>insideRect(x,z,q)))return false;
 if(insideRect(x,z,[59,-8.5,14,2.8])||insideRect(x,z,[77,48,11,2.4]))return false;
 if(blocked(x,z,s)||insideRect(x,z,[-11,20,4.3,.34]))return false;
 if(insideRect(x,z,[78.6,.5,2.87,.58]))return false;
 if(closedBronze(s)&&insideRect(x,z,[-52,-61,5,1]))return false;
 if(!s.deeds.open.shade&&insideRect(x,z,[-72,-22,4,1]))return false;
 if(s.chapter>=1&&!s.deeds.reign.resolved.landslip&&insideRect(x,z,[-79,-16,4.7,1.2]))return false;
 if(s.deeds.answers.guard==='shrine'&&insideRect(x,z,[49,-35,3.8,2]))return false;
 if(s.deeds.answers.works==='canal'&&insideRect(x,z,[55,-40,6.4,1.8]))return false;
 if(s.deeds.answers.works==='wall'&&insideRect(x,z,[45,-44,26,1])&&Math.abs(x-45)>2.2)return false;
 return true;
}
