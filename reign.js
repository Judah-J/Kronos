import {sites} from './sites.js?v=20261228-guardian1';
// All consequences belong to one journey, including optional events the player passes by.
export function newReign(){
 return {resolved:{},track:{might:0,wisdom:0,influence:0},feats:{},chambers:{},active:null,route:null,found:{},trim:'ochre',aid:0,dive:0,ready:0,combo:0,hits:0};
}
export const paths={
 might:['Might','Parry a blow, plunge from a jump or win a fight.','End a three-hit chain with a sweep.'],
 wisdom:['Wisdom','Climb, decipher a stone or make a masterwork.','Survey a wider circle and see the tracks in the wolf den.'],
 influence:['Influence','Help households or finish a local story.','Call for provisions once per chapter.']
};
export function learn(s,track,key){
 const r=s.deeds.reign;
 if(r.feats[key])return;
 r.feats[key]=true;
 if(++r.track[track]===2)return paths[track][0]+' · '+paths[track][2];
}
export const ventures={
 charter:['A parcel of land',27,30,1,'Decide the field’s future'],
 kid:['A cry in the roots',-37,15,0,'Free the trapped kid'],
 lamb:['Lamb with a red cord',23,32,1,'Lead the lamb home'],
 herd:['A broken fence',-12,22,1,'Find the lost lamb'],
 caravan:['The wool cart',-63,3,1,'Defend the merchant'],
 blaze:['Fire in the olives',20,9,1,'Help the weaver'],
 house:['The baker’s house',-5,11,1,'Step inside'],
 ropeWest:['Ravine · west bank',51,34,0,'Swing east'],
 ropeEast:['Ravine · east bank',72,34,0,'Swing west'],
 fall:['Behind the waterfall',60,-6,0,'Enter the grotto'],
 tower:['Signal tower',27,-49,2,'Cut the signal rope'],
 sail:['The broken mast',-7,62,2,'Help the castaway'],
 reeds:['The reed cutter',-3,49,2,'Hide in reeds'],
 springboard:['Swallows’ ledge',78,37,0,'Descend to the beach'],
 track:['Old fig tree',-54,6,0,'Climb the fig tree'],
 ruin:['Sunken colonnade',85,49,1,'Swim to the wreck'],
 den:['Wolf den',sites.den.x,sites.den.z,1,'Search the den'],
 landslip:['Fallen ridge',-79,-15,1,'Break the rocks'],
 ford:['Rope bridge',53,13,0,'Catch the messenger cord'],
 camp:['The hidden family',-3,52,2,'Divert the patrol'],
 monument:['The king’s works',59,-42,1,'Visit the works'],
 beach:['Cove counterweight',78,44,0,'Lower the ladder'],
 shop:['Jar merchant',10,17,0,'Collect a storage jar'],
 sideGate:['Palace service lane',31,-46,1,'Enter by the kitchen'],
 springPath:['Spring passage',63,-14,0,'Go down to the millrace']
};
export const incidents={
 kid:['The hillside gives way. A little goat is caught under a branch.','Lift it free','Keep the bronze bell','A shepherd will remember the sound of your footsteps.'],
 herd:['I sent my girl to count the flock. One is still grazing east of the field.','Bring it home','Sell the wool','Look east for a lamb with a red cord.'],
 caravan:['I can hear them on both sides of the cart. Will you drive the wolves off?','Stand with the merchant','Take the purse and leave','Defeat the two wolves guarding the cart.'],
 blaze:['The leaves went up like lamp wicks. Help me save the loom.','Cut a firebreak','Take the stored wool','Strike all three smoking branches before the flames return.'],
 sail:['The mast snapped a stone’s throw from shore. My brother is clinging to the wreck.','Cast your handline','Strip the boat for timber','The brothers tow the boat in together.'],
 camp:['My mother cannot run. The watch will see our lamp from the track.','Lead the watch away','Collect the bounty','Use Decoy here or Vanish to draw the watch away.'],
 landslip:['The storm split the mountain. There’s a door behind the fallen stones.','Clear the passage','Sell the location','Land a jumping strike by the rubble.']
};
export function availableVenture(id,s){
 const d=s.deeds,r=d.reign;
 if(s.chapter<ventures[id][3])return false;
 if(id==='shop')return !!r.bridge;
 if(id==='springPath')return !!r.chambers.fall;
 if(id==='sideGate')return s.chapter!==4||s.beat!==5||!!r.chambers.shade||!!r.breach;
 if(id==='charter')return s.chapter===1||!!r.parcel;
 if(id==='lamb')return r.active==='herd';
 if(id==='kid')return s.chapter===0&&s.beat>0&&!r.resolved.kid;
 if(id==='tower')return d.answers.guard==='watch'&&!r.chambers.shade&&!r.resolved.tower&&s.chapter<5;
 if(id==='reeds')return s.chapter===2;
 if(id==='monument')return !!d.answers.works;
 if(id==='camp'&&!r.resolved.camp)return ['rhea','hades'].includes(s.actor);
 if(id==='den')return r.found.track||r.resolved.caravan==='help';
 if(id==='ruin')return !!r.chambers.tide;
 if(id==='track')return !r.found.track;
 return true;
}
export const testimony={
 kid:['When my girl was small, she followed the goat you saved everywhere. She knew your step before she knew your name.','The bell came back from market. The goat never did.'],
 herd:['I tied that red thread to my wrist when I left the fields. Today my daughter wears it.','For years we found scraps of red cord along the road to the wool stalls.'],
 caravan:['My mother sewed the torn sail you see above the shop from what you saved on that cart.','I can still hear the wheels turn while the wolves fed.'],
 blaze:['My grandmother cut your cloak on the very loom you saved.','When it rains the loom still smells of burnt olives.'],
 sail:['Two brothers came ashore that night. Now their sons crew my boat.','I could have built a boat with that timber. I could never have replaced my brother.'],
 camp:['I carried her lamp. For once the watch looked the other way.','The silver they paid you had my mother’s face on it.'],
 landslip:['On the day the ridge fell, you gave us a road through the mountain.','They put a price on a path we used to walk for free.']
};
export function legacyLines(play,s){
 const d=s.deeds,r=d.reign,b=s.chapter+'.'+s.beat;
 const add=(who,words)=>play.lines.splice(-1,0,[who,words,'point','think']);
 if(b==='1.1'&&r.resolved.kid)add('rhea',r.resolved.kid==='help'?'A shepherd came by with milk. He said a boy with dirt on his knees had earned it.':'I found a bronze bell in your things. How much did you get for the animal?');
 if(b==='1.2'){
  if(!r.parcel)add('baker','The reaper is waiting southeast of the field. He wants to know what to do with the last strip of land.');
  add('kronos',d.answers.works==='wall'?'Set my sickle in the stone above the gate. Nobody will come through it uninvited.':'Bring the water right to my court. Even the last house on the hill will have a fountain.');
  add('baker',d.answers.guard==='watch'?'My son has joined the watch. Will you remember his name when you give the order?':'I’ll light the first lamp at the shrine. You can see my boy’s thumbprint in the clay.');
 }
 if(b==='2.1'&&r.parcel)add('rhea',r.parcel==='road'?'My husband had a road laid for the army. Tonight it carries his son away from him.':'The farmers left bread between the reeds for me. I never told them I was leaving.');
 if(b==='2.1'&&d.answers.guard==='watch')add('ferryman','The tower can see the pier. Borrow the reed cutter’s coat west of the boatyard, or draw the watch away.');
 if(b==='3.3')add('hades',d.answers.works==='wall'?'The wall follows the slope. When the time comes, look for the hinges by the gate.':'I heard water through the paving. I used to wonder what that sound was.');
 if(b==='4.6'){
   add('kronos',d.answers.guard==='watch'?(r.resolved.tower||r.chambers.shade?'I waited for the signal. I thought they had forgotten me.':'That bell used to call the children in for supper.'):'The little shrine is still standing. I can see the lamp from here.');
   if(r.resolved.herd)add('zeus',r.resolved.herd==='help'?'A woman with a red thread on her wrist asked me to spare you.':'A shepherd watched us fight. He went home before I struck.');
 }
 if(b==='5.1'){
   const id=Object.keys(testimony).find(k=>r.resolved[k]);
   if(id)add('defeated',r.resolved[id]==='help'?'When I close my eyes, I can still hear them thanking me. Why is that the part that hurts?':'I thought the sound of silver would drown them out. It never did.');
 }
 return play;
}

// The road follows the field down to Trident Cove. Both it and the crop belong to the village.
export const road=t=>({x:3+.96*t,z:30+31*t});
export const onRoad=(x,z)=>z>=28&&z<=63&&Math.abs(x-road((z-30)/31).x)<2.2;
export const rainAt=s=>s.z>-140&&(s.deeds.legends?.rain>s.clock||s.chapter===4&&!s.deeds.fallen||Math.sin(s.clock*.077)<-.78);
