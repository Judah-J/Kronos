// Shared ground plans, timings and hazards for the chart, simulation and painter.
export const newIsles=()=>({
 visited:{main:true},trialWon:false,drum:null,beats:0,bronze:false,spring:false,hot:null,forged:'',tries:0,
 rays:[0,0],pilot:false,homecoming:null,saved:[],quiet:0,buffet:0
});
export const ports={main:'Trident Cove',east:'Crete',west:'Cyclopes’ Isle',lamps:'Isle of Lamps'};
export const shoreSites={
 dragon:['Dragon Strait','sea',-53,90,'Face the sea dragon'],
 shields:['Shield Terrace','east',128,101,'Play the shields'],
 springBowl:['Shepherd’s Spring','east',122,122,'Drink at the spring'],
 pouring:['The Red Mouth','west',-133,96,'Pour the bronze'],
 quench:['Saltwater Foundry','west',-133,117,'Temper the bronze'],
 lanternHill:['Hill of the Heron','lamps',-21,126,'Turn the hill lamp'],
 southLens:['Dolphin Point','lamps',-6,137,'Turn the sea lamp'],
 saffron:['Saffron sail','sea',36,94,'Save the grain boat'],
 indigo:['Indigo sail','sea',57,101,'Save the smiths']
};
export const escort=d=>!!(d.bronze&&d.forged&&d.pilot);
export const crews=['saffron','indigo'];
export const rescue=s=>s.chapter===6&&s.beat===0;
export const islandStop={east:'cave',west:'smithy',lamps:'refuge',main:'harbor'};
export const shieldNames=['Sun','Wave','Owl'];
// Standing positions leave room for the shield stand and the foreground rack.
export const shieldSpot=i=>({kind:'bronze',id:'shields',slot:i,
 x:shoreSites.shields[2]+(i==='rack'?0:(i-1)*2.65),z:shoreSites.shields[3]+(i==='rack'?2.46:.02)});
export const verses=[[0,2,1],[1,2,0,1],[2,0,2,1,0]];
export const calling=(d,t)=>d.drum&&t<d.drum.start+verses[d.beats].length*.68;
export function litShield(d,t){
 if(!d.drum)return -1;
 const dt=t-d.drum.start,verse=verses[d.beats];
 if(calling(d,t))return dt<0||dt%.68>.55?-1:verse[Math.floor(dt/.68)];
 return t<d.drum.until?d.drum.lit:d.drum.guide?verse[d.drum.index]:-1;
}
// Pace the upper road between the anvil and the casting yard.
export function smithPosition(t){
 const phase=t*Math.PI/12,k=(1-Math.cos(phase))/2;
 return {x:-121-9*k,z:104-6*k,dir:Math.sin(phase)<0?-1:1,walk:Math.abs(Math.sin(phase))};
}
export const rollers=t=>[0,1,2].map(i=>({x:40+i*6+Math.sin(i+t*1.14)*2,z:96+i*1.5+Math.cos(i*1.27+t*1.47)*6}));
export const lightStyle=['Reeds','Shell','Star','Fish'];
export const bearingIndex=[2,3];
export const aligned=(d,i)=>d.rays[i]===bearingIndex[i];
export const reef={x:-1,z:151};
export function coastRoads(places,docks){
 const ridge={x:-142,z:88},grove={x:-112,z:128};
 const pt=id=>typeof id==='object'?id:places[id]||docks[id].land;
 const plan={
  east:[['east','cave'],['cave','shields'],['shields','springBowl'],['springBowl','cave']],
  west:[['west','smithy'],['smithy','pouring'],['pouring','quench'],['quench','smithy'],['pouring',ridge],['quench',grove],[grove,'smithy']],
  lamps:[['lamps','refuge'],['refuge','lampKiln'],['lampKiln','beacon'],['lampKiln','lanternHill'],['lanternHill','southLens'],['southLens','beacon']]
 };
 return Object.fromEntries(Object.entries(plan).map(([key,lines])=>[key,lines.map(([a,b])=>[pt(a),pt(b)])]));
}
export function laneDistance(lanes,x,z){
 let min=Infinity;
 for(const [a,b] of lanes){
   const dx=b.x-a.x,dz=b.z-a.z;
   const t=Math.min(1,Math.max(0,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)));
   min=Math.min(min,Math.hypot(x-a.x-dx*t,z-a.z-dz*t));
 }
 return min;
}
export function coastHeight(port,x,z){
 const rise=(a,b,r,h)=>h*Math.exp(-((x-a)**2+(z-b)**2)/(r*r));
 const base=1.3+.23*Math.sin(x*.3)*Math.cos(z*.22);
 if(port==='west')return base+rise(-133,95,11,5.7)+rise(-110,92,6,3.3)+rise(-140,87,7,4.2)+rise(-104,124,8,2.5);
 if(port==='east')return base+rise(128,100,9,5)+rise(113,97,6,2.9)+rise(99,115,7,2.1);
 return base+rise(-21,125,8,4.1)+rise(20,119,8,2.2)+rise(-7,136,5,1.3);
}
export function localJob(s){
 const d=s.deeds.isles;
 if(s.aboard||s.deeds.thread||s.encounter)return;
 switch(s.port){
 case 'east':return !d.bronze?'shields':!d.spring?'springBowl':null;
 case 'west':return d.hot?'quench':!d.forged?'pouring':null;
 case 'lamps':return ['refuge','lampKiln','beacon'][s.deeds.lamps]||(!d.pilot?(aligned(d,0)?'southLens':'lanternHill'):null);
 }
}
export function shoreHint(s){
 const d=s.deeds.isles,id=localJob(s);
 if(d.drum)return ['Hang the shields · '+(d.beats+1)+' / 3',calling(d,s.clock)?'Watch the order of the flashes':d.drum.carried!=null?'Carry the '+shieldNames[d.drum.carried]+' to the rack':'Pick up a shield · '+d.drum.index+' / '+verses[d.beats].length];
 if(d.hot)return ['Quench at the south pool',d.hot.guide?'Steady hands · Take your time':Math.max(0,Math.ceil(d.hot.until-s.clock))+'s · Keep the bronze hot'];
 if(id==='lanternHill'||id==='southLens'){
   const i=Number(id==='southLens');
   return [i?'Turn the sea lamp':'Turn the hill lamp',lightStyle[d.rays[i]]+' · Aim for the '+lightStyle[bearingIndex[i]]];
 }
 if(id==='shields')return ['Answer the Curetes','Follow the ridge to Shield Terrace'];
 if(id==='springBowl')return ['Drink at the spring','South of the bronze shields'];
 if(id==='pouring')return ['Pour the bronze','Follow the path to the Red Mouth'];
}
