// Read the same record in dialogue, in the village and at the final gate.
export const marks=[
 ['The goat','Thaleia tied a red cord round the neck of every kid. At dusk the children counted the cords, then went back for the missing ones.'],
 ['The crescent','Meles cut a moon into each step. Even a hand in the dark could feel which way led up.'],
 ['The ship','Philon scratched his boat into the stone. Beside the mast he left a space for a passenger too small to walk.']
];
export const outcomes={
 hunt:['The broken tusk','Doros saw the boar turn. For the first time in three harvests his daughter led the flock to pasture alone.'],
 brittle:['The quarry stair','The first through the stair was a boy carrying his grandfather’s shoes. The old man came after, laughing at the bare rock.'],
 vault:['The seed jars','The mirror glittered. Myrine went straight past it to the jars. Her grandmother’s seed grain was still dry.'],
 cliff:['The first light','A flash from the crag warned the reapers. They cut a strip through the barley. The flames stopped there.'],
 tide:['The water line','An old channel filled above the harbour. They passed water hand to hand until the last beam stopped smoking.'],
 shade:['The dark road','The last watchman turned his lamp down. All night people crossed into the grove unseen. By morning the little ones were asleep among the roots.'],
 beacon:['One lamp more','Three boats sailed home from the war. One came in late, steered by a child who knew the light her mother made.'],
 foam:['The white garland','The girls at the landing bring a fresh wreath for every first crossing. Even the oldest pilot waits to have his hair done.'],
 cave:['Bronze lullaby','No child sleeps through the shield song. They all insist on bringing a spoon and a pot.'],
 smiths:['The open link','The smiths hung the broken chain above the forge. Every new apprentice hammers a link out flat.'],
 atlas:['The view west','The quarry boys take turns going up the ridge to tell Atlas how the sea looks.'],
 fire:['The first coal','Every new hearth in the village borrows its first coal from the house by the grove.'],
 jar:['The empty space','On every jar we leave a thumb’s breadth of bare clay under the lid. Pandora taught me to leave room for hope.'],
 shieldwatch:['The watch on Dicte','The last watch tapped the rim just once. A little hand inside the cave answered.'],
 casting:['The salt pool','Steam covered the shore. When it lifted, a bright piece of bronze lay in the tongs.'],
 channel:['Two lights','The pilot who once counted lamps now knows the channel well enough to bring us through it.'],
 hymn:['First green','On the day the seed came up, the baker’s daughter ran the length of the furrow barefoot, shouting for her mother.']
};
export function memories(d){
 const keys=['shieldwatch','casting','channel','hunt','brittle','vault','cliff','tide','shade','beacon','foam','cave','smiths','atlas','fire','jar','hymn'];
 const won={shieldwatch:d.isles?.bronze,casting:d.isles?.forged,channel:d.isles?.pilot,...d.rooms,...d.tales,hymn:d.harvest,hunt:d.hunt,brittle:d.open.brittle,vault:d.vault,beacon:d.lamps===3};
 return [...marks.filter((_,i)=>d.signed[i]),...keys.filter(k=>won[k]).map(k=>outcomes[k])];
}
export function correspondence(play,s){
 const d=s.deeds,beat=s.chapter+'.'+s.beat;
 const extra=[];
 function add(ok,speaker,words,pose='speak'){if(ok)extra.push([speaker,words,pose,'listen']);}
 if(beat==='1.2')add(d.vault,'baker','See the dark grains in your loaf? They came out of the jars you opened for us.','reach');
 if(beat==='2.1')add(d.signed[2],'ferryman','Remember the little space beside the mast? I kept it for your son.','point');
 if(beat==='2.2')add(d.open.brittle,'weaver','My cousins took the quarry stair. They’ll draw the watch uphill. You have three more breaths.','reach');
 if(beat==='2.3')add(d.signed[0],'ferryman','The weaver left this red cord. Tie it at the bow. The shepherds know whom to let pass.');
 if(beat==='3.3')add(d.vault,'hades','My father hid five children. He also opened the jars that fed the town. I want both deeds remembered.','think');
 if(beat==='4.2')add(d.rooms.cliff,'gaia','Look down. See that little flash? The reapers are answering you.','point');
 if(beat==='4.3')add(d.rooms.tide,'poseidon','I wanted the whole sea. A channel as wide as my hand saved the harbour.','think');
 if(beat==='4.4')add(d.rooms.shade,'keeper','I heard their feet passing in the dark. I counted every pair.','bow');
 if(beat==='4.5')add(d.signed[1],'giant','Someone carved moons on the steps. We followed them up by touch.','reach');
 if(beat==='4.6')add(d.hunt,'zeus','A shepherd came looking for you. He said you once stood between his little girl and a boar.','think');
 if(beat==='4.7')add(d.lamps===3,'poseidon','There! The last boat is following the lamp. My first duty is to bring her home.','point');
 if(beat==='5.1'){
   add(d.open.brittle,'keeper','My mother got out by the quarry stair. I was the boy with her father’s shoes.','bow');
   add(d.rooms.shade,'keeper','I let them pass. You needn’t ask how many. I remember all their names.');
   add(d.lamps===3,'keeper','A potter sent you a lamp. I shall have to look away while you carry it inside.','reach');

   add(d.rooms.tide,'defeated','I can hear water in the channels again. It used to wake me before dawn.','think');
   add(d.rooms.cliff,'defeated','The fields still shine. Somebody saved the barley.','reach');
 }
 if(extra.length)play.lines.splice(Math.max(1,play.lines.length-1),0,...extra);
 return play;
}
export function lastLamp(play,d){
 const stories=memories(d);
 if(!stories.length)return play;
 play.lines.splice(-1,0,['gaia','The potter sent me a jar. Look here, under the handles. See who walked beside us.','reach','bow'],
   ['gaia',stories.at(-1)[1],'speak','think']);
 play.questions=stories.slice(0,-1).map(([label,words])=>[label,[['gaia',words,'reach','listen']]]);
 return play;
}
export function lampScene(s,lines){
 const hero=s.actor;
 return {title:'The Isle of Lamps',art:'aegean',cast:[hero,'potter'],
   lines:lines.map((words,i)=>[i%2?hero:'potter',words,i%2?'think':'reach','listen']),
   questions:memories(s.deeds).map(([label,words])=>[label,[['potter',words,'reach','listen']]])};
}
export const errands=[
 ['Find the potter at Lamp Landing','The fishing boats have no light to steer by.'],
 ['Bring river clay to the Lamp Kiln','Dig one handful at the landing. The kiln stands west of the pier.'],
 ['Bring a pitch torch to the beacon','Gather olive wood, flax and flint here. Light the headland east of the kiln.'],
 ['The beacon burns','Visit the potter to read the stories on her jar.']
];
