import {deepFloor} from './depth.js?v=20261228-guardian1';
// Coordinates below the island use a separate floor beyond sailing range.
export const halls=[
  {id:'cliff',name:'Temple of the Sun',x:-20,color:0xb86a38},
  {id:'tide',name:'Drowned Ruins',x:0,color:0x427c79},
  {id:'shade',name:'House of Shadows',x:20,color:0x5c4863}
];
export const floorZ=-170;
export const underground=z=>z<-140;
export const onFloor=(x,z)=>deepFloor(x,z)||Math.abs(x)<29.6&&Math.abs(z-floorZ)<9.6;
export const hallAt=x=>halls[x<-10?0:x>10?2:1];
export const hallPosition=(hall,dx,dz)=>({x:hall.x+dx,z:floorZ+dz});
export const walls=[];
for(const x of [-10,10])for(let z=-10;z<=10;z++){
  walls.push({x,z:floorZ+z,r:.56,door:Math.abs(z)<2});
}
export function fixtures(hall,d){
  const things=[];
  function add(key,dx,dz,title){things.push({...hallPosition(hall,dx,dz),key,title});}
  const open=d.rooms[hall.id];
  if(hall.id==='tide'&&d.drained&&!d.vein)add('vein',6,-3,'Mine star bronze');
  add('exit',0,7,'Climb to the island');
  if(open)add('depth',-6,-7,'Take the lower stairs');
  if(!open){
    if(hall.id==='cliff'){
      add('statue',-4,1,'Turn sun statue');
      add('receiver',4,1,'Read the sun disc');
    }
    if(hall.id==='tide'){
      add('block',-4+2*d.push,0,d.drained?'Push stone east':'Inspect submerged stone');
      add('plate',4,0,'Inspect pressure plate');
    }
    if(hall.id==='shade')add('lamp',0,-4,'Extinguish lamp');
  }
  add('chest',0,-7,d.looted[hall.id]?'Read the inscription':open?'Open treasure':'Read the seal');
  return things;
}
export function newRooms(){
  return {rooms:{},looted:{},turn:0,push:0,drained:false};
}
export const clues={
  cliff:'Turn the statue toward the gold disc. Stand beside the disc and use Zeus’s lightning.',
  tide:'Use Poseidon’s Surge beside the water. Push the stone east onto the bronze plate.',
  shade:'The beams send intruders back. Use Hades’s Vanish, cross the light and extinguish the lamp.'
};
export const lore={
  cliff:'The reapers have seen the signal. No fire will cross the harvested field.',
  tide:'The channel runs west. Drink at the harbour cistern to restore health and power.',
  shade:'The last family made it through. Follow the moon stones between Watch Gate and the grove.'
};
export function roomBarriers(d){
  const fixed=walls.filter(p=>!p.door||!d.rooms[p.x<0?'cliff':'shade']||!d.rooms.tide);
  for(const h of halls){
    if(!d.rooms[h.id])for(let x=-10;x<=10;x++)fixed.push({...hallPosition(h,x,-5.5),r:.57});
  }
  if(!d.drained)for(let x=-5;x<=5;x++)fixed.push({...hallPosition(halls[1],x,0),r:1.1});
  else if(!d.rooms.tide)fixed.push({...hallPosition(halls[1],-4+2*d.push,0),r:.69});
  return fixed;
}
