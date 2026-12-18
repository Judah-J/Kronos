// Reuse the same physical stage for interiors. The door determines the scenery and rules.
export const deep=z=>z<-200;
export const origin=-235;
export const titles={tide:'The submerged quarter',shade:'The night prison',cliff:'Steps of the storm',vault:'The counting house',treasury:'The buried treasury',house:'The baker’s kitchen',fall:'The hidden spring',ruin:'The keel below',den:'Den of the wolves',landslip:'A fault in the ridge'};
export const hints={
 tide:'Dive under rings · Turn both wheels · Rescue the diver',
 shade:'Key west · Vanish past the guard · Cage northeast',
 cliff:'Jump the red breaks. Charge all three rods in the order shown with Zeus’s power.',
 vault:'Tablet west · Balance three tiles · Door north',
 treasury:'Choose an inlay for your equipment. Change it whenever you return.',
 house:'Look in the oven, then talk to the baker about the war.',
 fall:'Dive at the north end to clear the millrace. The exposed passage leads to the spring.',
 ruin:'Dive under the hull and search the cargo. The current carries you back to the harbour.',
 den:'Wait for the footprints to turn gold. Search the hidden cache.',
 landslip:'Inspect the old rope. Open a passage to the quarry.'
};
export const deepFloor=(x,z)=>Math.abs(x)<10&&Math.abs(z-origin)<10;
export function depthSites(r){
 const list=[];
 const add=(key,x,z,title)=>list.push({kind:'inside',id:key,key,x,z:z+origin,title});
 add('out',0,8,r.room==='treasury'?'Return to the scales':'Leave');
 const done=r.chambers[r.room],o=r.puzzle;
 switch(r.room){
 case 'tide':
   for(const k of [-1,1])if(!o['wheel'+k])add('wheel'+k,k*6,-1,'Turn sluice wheel');
   add('diver',0,-7,done?'Read a sailor’s mark':'Free the diver');break;
 case 'shade':
   if(!done&&!o.key)add('key',-7,0,'Take the guard’s key');
   if(!done&&!o.freed)add('cell',5,-7,'Free the prisoner');
   break;
 case 'cliff':
   for(const [i,x,z] of [[1,-6,2],[2,6,-2],[3,0,-7]])add('rod'+i,x,z,'Charge rod '+i+' · V');
   break;
 case 'vault':
   add('tablet',-5,6,'Read the weights');
   for(const [i,x] of [-6,0,6].entries())add('tile'+i,x,-1,['Goat','Crescent','Ship'][i]+' tile');
   add('door',0,-8,'Enter treasury');break;
 case 'treasury':
   add('gold',-5,-4,'Inlay with gold · Relic pulse');add('sea',5,-4,'Inlay with sea glass · Wave step');break;
 case 'fall':add('cache',0,-6,done?'Climb to the spring':'Clear millrace · Dive');break;
 case 'house':add('oven',-5,0,'Share bread');add('baker',4,-3,'Speak to the baker');break;
 default:add('cache',0,-6,done?'Read the carving':'Search the cache');
 }
 return list;
}
export function swim(s){return ['tide','fall','ruin'].includes(s.deeds.reign.room)&&s.z<origin+4;}
export function deepHint(r){
 const o=r.puzzle;
 if(r.room==='den'&&r.track.wisdom>=2&&!r.chambers.den)return 'Follow the gold tracks · Search the cache';
 if(r.chambers.vault&&r.room==='vault')return 'Treasury open · Enter the north door';
 if(r.chambers[r.room]&&!['vault','house'].includes(r.room))return 'Return to the south door';
 if(r.room==='cliff')return 'Charge '+[1,3,2].slice(o.step).join(' → ')+' · Jump the breaks';
 if(r.room==='shade'&&o.freed)return 'Lead the prisoner south · stay unseen';
 if(r.room==='tide'&&o.wheel1&&o['wheel-1'])return 'Dive to the diver at the north wall';
 return hints[r.room];
}
export const radar=t=>({x:Math.sin(t*1.06)*6,z:origin-2+Math.cos(t*1.06)*1.2});
export const safeStone=(x,z)=>[-4,4].some(k=>Math.hypot(x-k,z-origin-1)<1.88);
export function tickDepth(s,dt,t,lift,invisible,notify){
 const r=s.deeds.reign,o=r.puzzle,z=s.z-origin;
 if(!o||r.chambers[r.room])return;
 if(r.room==='shade'){
   const guard=radar(t);
   if(Math.hypot(s.x-guard.x,s.z-guard.z)<3.15&&!invisible&&!safeStone(s.x,s.z)){
     o.freed=false;notify('Seen · The key stays with you. Hide in the shadows.');return 'caught';
   }
 }
 if(r.room==='tide'&&swim(s)){
   const wave=1-(t%4)/4;
   if(Math.abs(Math.hypot(s.x,z+5)-wave*11)<.42&&t>o.safe&&t>r.dive){
     o.safe=t+1.65;notify('The guardian’s wake · Dive as the ring reaches you');return 'wave';
   }
 }
 if(r.room==='cliff'&&Math.min(Math.abs(z-4),Math.abs(z+4))<.48&&lift<.31){
   notify('The stones fell away. Jump as you reach the red edge.');return 'ledge';
 }
}
