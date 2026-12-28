export function scene(title,art,pair,lines,questions=[]){
  return {title,art,cast:pair.split(' '),lines,questions};
}
export const dawn=[
  scene('Before the first footprint','earth','gaia',[
    ['chorus','First there was a gap. In the dark, something found its footing.','speak','kneel','dark'],
    ['gaia','Here. Put your weight on me. I can bear it.','reach','listen','rise']
  ]),
  scene('A roof of stars','olympus','gaia ouranos',[
    ['gaia','I brought forth the starry sky. He lay over me, as broad as I was.','reach','reach'],
    ['ouranos','Look at them, Earth. Twelve Titans. Our youngest is counting the stars on my sleeve.','joy','speak'],
    ['gaia','His name is Cronus. Let him finish. He starts again whenever you move.','speak','bow']
  ]),
  scene('The weight of the sky','underworld','gaia ouranos',[
    ['ouranos','One eye that sees through stone. A hundred hands on a single body. What will they do when they are grown?','fear','shock'],
    ['gaia','You pressed our children back into me. You could hear them clawing at the roots.','anger','leave','knock'],
    ['chorus','Deep in the earth Gaia made a sickle of adamant. She called the Titans to her side.','speak','draw','dark']
  ]),
  scene('The youngest answers','earth','gaia young',[
    ['gaia','Which of you will stand up when your father comes down?','draw','think'],
    ['young','I will.','point','shock'],
    ['chorus','Remember the hand that rose.','speak','reach','rise']
  ])
];
const vows={
 free:'“I will get them out.”',guard:'“Let him lay a hand on you again.”',
 strike:'“I want him to be afraid.”',rule:'“I will take his place.”'
};
export const decisions={
 legacy:{
   scene:()=>scene('A hand through the bars','underworld','defeated keeper',[
     ['keeper','There’s a boy at the gate with your old shield. Says he’ll carry it to the altar.','point','bow'],
     ['defeated','That dent in the rim. I made it the first time I tried to lift it.','reach','listen'],
     ['keeper','He wants to know if your son is to have it.','think','bow']
   ]),
   options:{
     shield:['Give it to him. Strap it high.','Protection','The shield takes the first hit in every battle with Typhon.'],
     edge:['Cut the bronze into points for his bolts.','Resolve','Charged lightning cuts deeper against Typhon.']
   }
 },
 winter:{
   scene:s=>scene('The very last sack','harvest','demeter baker',[
     ...(s.deeds.isles.saved.length?[['baker',s.deeds.isles.convoy?'We kept the oven going with the smiths’ bellows and the barley from the other boat. That bought us another week.':s.deeds.isles.saved[0]==='saffron'?'We milled the sacks your brother saved. For seven mornings this street smelled of bread.':'The smiths brought their bellows to the oven. A good hot fire. So little to put in it.','reach','bow']]:[]),
     ['baker',s.deeds.vault?'We opened the reserve you saved. We’re down to one sack.':'I turned the last jar upside down and swept the stones for grain.','kneel','listen'],
     ['demeter','I know the sound of a child going hungry. I hear all of them.','cry','bow'],
     ['baker','The families on the road will miss supper. Shall I carry it out to them or light the big oven here?','reach','think']
   ]),
   options:{
     bread:['Go out to them. I’ll carry a basket too.','Generosity','Four travel rations. The baker leaves a lantern on the road below.'],
     hearth:['Light the oven. Leave the doors open.','Hospitality','The shared hearth gives you one more heart for this journey.']
   }
 },
 promise:{
   scene:()=>scene('Two knocks','earth','gaia young',[
     ['gaia','Down here, little one. Put your ear to the ground.','point','kneel'],
     ['young','Two knocks. A pause. Then two more. Is someone answering?','kneel','listen','knock'],
     ['gaia','Briareos. A hundred hands, and he uses one small finger so he won’t hurt me.','cry','shock'],
     ['young','Why did the others go?','reach','bow'],
     ['gaia','They know how heavy the sky is. You know it too. Tell me why you stayed.','think','listen']
   ],[['What if the sky falls?', [['young','Who will hold it up?','fear'],['gaia','I have carried it since before you had a name. Give me room to straighten my back.','reach']]]]),
   options:{
     free:[vows.free,'Compassion','Gaia gives you flax for the line.'],
     guard:[vows.guard,'Loyalty','Gaia shelters you from the first blow.'],
     strike:[vows.strike,'Ruthlessness','Your charged sickle cuts deeper against Sky.'],
     rule:[vows.rule,'Ambition','Claim two pieces of silver for your future court.']
   }
 },
 stores:{
   scene:s=>scene('The last cart','harvest','rhea kronos',[
     ['rhea','The bakers have lit their ovens. Who has the key to the granary?','reach','sit'],
     ['kronos','I do. If we empty it today, what will the sailors eat in winter?','think','listen'],
     ['rhea','Myrine’s family hauled the grain here. Her boy is waiting outside with a bowl. You can explain winter to him.','point','think']
   ]),
   options:{
     share:['Open the stores. Sit the boy beside me.','Compassion','Feed the upper street today.'],
     keep:['Keep the reserve for the fleet.','Ambition','Set aside enough for the winter crossing.']
   }
 },
 works:{
   scene:()=>scene('The price of stone','harvest','stonecutter kronos',[
    ['stonecutter','I have enough stone for one great work. The wells on the hill are dry. The court still has no wall.','reach'],
    ['kronos','And whose hands will lay the last stone?','think'],
    ['stonecutter','My children’s. So tell me what they’ll have to defend.','point']
   ]),
   options:{
     canal:['Cut a channel. They carry water uphill every day.','Care','Fill the well and irrigate the fields.'],
     wall:['Close the gap. I want the watchmen home by dark.','Power','Finish the gate before the rains.']
   }
 },
 guard:{
   scene:()=>scene('A bell at dusk','harvest','baker kronos',[
    ['baker','My boy wants a place in your service. He says he’ll keep the roads safe.','reach'],
    ['kronos','Give him the bronze. He can make a bell or a hundred small lamps.','think']
   ]),
   options:{
     shrine:['Build a roadside shrine.','Mercy','Light a refuge and give the family shelter.'],
     watch:['Raise a tower. Muster the watch.','Order','Give the watch a post above the road.']
   }
 },
 omen:{
   scene:()=>scene('What the oracle heard','olympus','gaia kronos',[
     ['gaia','Your father and I agree on one thing. A child of yours will take your place.','speak','shock','silence'],
     ['kronos','Which child?','anger','listen'],
     ['gaia','You were the one he held on his lap. Would knowing your name have saved him?','bow','fear'],
     ['kronos','Rhea is waiting for me. She knows when I lie.','think','leave']
   ]),
   options:{
     trust:['Tell Rhea everything.','Loyalty','We have carried hard news together before.'],
     hide:['Tell her the harvest will be good.','Fear','Let the household sleep tonight.'],
     seek:['Ask Gaia how to hear a child in the dark.','Wisdom','There must be some sign I could hear.']
   }
 }
};
export function opening(s){
  const d=s.deeds.answers;
  const king=d.promise==='rule',fed=s.edict==='share';
  switch(s.chapter+'.'+s.beat){
    case '0.1':return scene('A line into the earth','earth','gaia young',[
      ['young',vows[d.promise],'reach','think'],
      ['gaia',({free:'Here is flax from the roots he tapped. When you pull, think of his hand.',guard:'Then take my blessing. When Sky first strikes you, I will bear the weight.',strike:'You have his temper. If you use it, make the first cut count.',rule:'Two silver pieces, then. Enough to pay one man to call you king.'})[d.promise],'speak','listen'],
      ['gaia','The sickle is on a shelf in the cleft. Twist flax around an olive branch to make a handline. I’ll guide you down.','point','bow']
    ]);
    case '0.2':return scene('Adamant','earth','gaia sickle',[
      ['sickle','The handle is warm.','kneel','reach'],
      ['gaia','I shaped it against my palm. See the hollow where my thumb was? Put yours there.','reach','draw'],
      ['sickle','How will I know when to strike?','think'],
      ['gaia','Follow the path north to the altar. Cut the amber roots with a heavy stroke. When the sky comes down, wait for him to strike first.','bow','listen']
    ],[['Who is still below?', [['gaia','The Cyclopes and the Hundred-Handed Ones. One family makes things. The other can move mountains. Keep faith with both.','point']]]]);
    case '0.3':return scene('Under the thorns','olympus','sickle ouranos',[
      ['sickle','Quiet. The stars have stopped moving.','kneel','reach','dark'],
      ['ouranos','I know the sound of your breathing, youngest. Come out.','point','draw'],
      ['sickle','Then listen for the others.','draw','shock','knock']
    ]);
    case '0.4':return scene('Daylight','earth','sickle ouranos',[
      ['ouranos','There. In your hand. Is that how you mean to keep them safe?','fall','shock','flash'],
      ['sickle','Look at the valley. For the first time there’s daylight all the way to the river.','joy','fall','rise'],
      ['chorus','Sky drew back. In the first light, every face turned toward the hand that held the blade.','speak','bow']
    ]);
    case '1.1':return scene('The first place at the table','harvest','kronos rhea',[
      ['rhea','The bakers lit their ovens before sunrise. Who gets the first loaf, my king?','point','shock'],
      ['kronos','You do. You stood beside me when no one else would.','joy','reach'],
      ['rhea','Then I’ll give it to the boy outside the granary. Come, help me feed the rest.','embrace','embrace'],
      ['rhea','Cut us two sheaves. I want to see that blade do something kind.','reach','bow']
    ],[['What did Gaia say?', [['rhea','She told me your first words to her. '+(vows[d.promise]||'She still worries for you.'),'think'],['kronos',king?'She remembers the price of every gift.':'Did she tell you how badly my hands shook?','bow']]]]);
    case '1.2':return scene('Bread for the crossing','harvest','kronos baker',[
      ['baker',fed?'My boy has eaten three loaves. He thinks you made the wheat yourself.':'We split the last loaf six ways. The fleet ought to sail well this winter.','reach','sit'],
      ['kronos',fed?'Tell him I only cut it. He can teach me the rest.':'When the storms come I’ll send the first boat for you.','speak','listen'],
      ['baker',fed?'My house will keep a place for yours. Even if you come in the night.':'My lord, there’s a place between the sea and the granary where people have to live.','bow','think'],
      ['chorus','For a time the earth gave freely. Then the king began to count the chairs.','speak','listen','dark']
    ]);
    case '1.3':return scene('The long walk home','harvest','kronos rhea',[
      ['kronos',({trust:'One of our children will take the crown. I was afraid to tell you.',hide:'A good harvest. That’s all they said. I’ve doubled the watch.',seek:'Mother taught me a signal. Two taps, then wait. She said I ought to learn to listen.'})[d.omen],'think','listen'],
      ['rhea',({trust:'Then when you’re afraid, wake me. Promise you’ll wake me first.',hide:'You’ve put two men with spears outside the nursery. What are they guarding, the wheat?',seek:'Show me. If the house goes quiet I’ll need to know it too.'})[d.omen],'reach','fear'],
      ['chorus','The boy who once listened under the earth now lay awake listening for a son.','speak','bow','silence']
    ]);
    case '1.4':return scene('Five empty places','underworld','rhea kronos',[
      ['rhea','Hestia. Demeter. Hera. Hades. Poseidon. Say their names.','cry','sit','silence'],
      ['kronos','They are alive inside me. No one can reach them.','fear','anger'],
      ['rhea',d.omen==='trust'?'You promised to wake me.':'I heard two knocks under your ribs. I know what they mean.','anger','bow','knock'],
      ['kronos','If I let them out, what becomes of me?','bow','listen'],
      ['rhea','My youngest will never lie in that cradle.','leave','fear','dark']
    ]);
  }
}

Object.assign(decisions,{
 message:{
  scene:()=>scene('What shall we tell him?','aegean','rhea ida',[
    ['ida','The Curetes will beat their shields when he cries. My sister has milk for him.','reach','cry'],
    ['rhea','He quiets if you walk a little faster than you think you should.','bow','listen'],
    ['ida','And the day he asks why you left him?','think','cry']
  ]),
  options:{
    love:['Tell him I walked all night to keep him.','Compassion','Zeus carries your words to his siblings.'],
    duty:['Teach him the names of the five.','Loyalty','He learns whom he must bring home.']
  }
 },
 command:{
  scene:s=>scene('Three brothers','harvest','prince poseidon',[
    ['poseidon','The west wind drops at dawn. We can reach the smiths before it turns.','point','shock'],
    ['prince','Hades heard prisoners under the mountain. To free them we have to go through Father’s watch.','speak','anger'],
    ['hades','And if one of us is trapped? Who decides when to turn back? Last time, one man spoke for the whole family.','think','bow']
  ]),
  options:{
   council:['Any of us can call a retreat.','Loyalty','Your brothers hold the openings in the final fight longer.'],
   lead:['I’ll take the first blow. Follow my call.','Ambition','Zeus hits harder during the first phase.']
  }
 },
 farewell:{
   scene:s=>scene('A king on his knees','olympus','zeus kronos',[
     ['kronos','I stood over my father once, certain I would rule better. Are you so sure of yourself, Zeus?','kneel','think'],
     ['zeus',s.deeds.answers.command==='council'?'There are three of us standing here.':'I gave the order. Look at me.','point','kneel'],
     ['kronos','Tell me what you will do when one of your children raises a hand.','kneel','fear','silence']
   ]),
   options:{
     mercy:['I hope I’ll take it in mine.','Compassion','Leave a light at the gate.'],
     judge:['I will remember the five you swallowed.','Ruthlessness','Carve their names into the bronze.'],
     doubt:['I don’t know. That frightens me.','Wisdom','Tell the keeper the truth about both kings.']
   }
 }
});
export function later(s){
 const d=s.deeds.answers;
 const shared=s.edict==='share';
 switch(s.chapter+'.'+s.beat){
  case '2.1':return scene('A debt at the water','aegean','rhea ferryman',[
   ['ferryman',shared?'My sister Myrine says the king once let her boy eat at his table. I owe your house a kindness.':'I crewed the king’s ship. We ate well. My family on shore had to sell our nets.','bow','listen'],
   ['rhea','Can you get us to Crete before the watch changes? The king must never know who sailed with me.','fear','listen'],
   ['ferryman',shared?'I’ll draw one of the guards away. The skiff needs mending. Take two lengths of olive wood and two bundles of flax to the reed yard.':'I know what it costs to defy him. I’ll sail if you mend the skiff. Take two lengths of olive wood and two bundles of flax to the reed yard.','reach','bow']
  ]);
  case '2.2':return scene('The watch','aegean','rhea weaver',[
    ['weaver','Philon can’t risk speaking to you while the guards are watching. They’re searching the road as well as the pier.','point','kneel'],
    ['rhea','Give me that scrap of linen. From the watchtower a wrapped bundle in the reeds will look just like a sleeping child.','think'],
    ['weaver','Leave the decoy here, then run south. The dock watch will turn away. Keep clear of the patrol on the road.','point','reach']
  ]);
  case '2.3':return scene('Out of earshot','aegean','rhea ferryman',[
   ['rhea','The bundle fooled them. But if he cries while we push off, the whole pier will hear.','fear'],
   ['ferryman','Listen to the waves against the hull. Even I can barely hear him.','speak','bow'],
   ['ferryman','Take the tiller. Launch here and steer east to Crete. Look for the pale cave above the beach.','point','listen','rise']
  ]);
  case '2.4':return scene('The hollow of her arm','aegean','rhea ida',[
   ['rhea',decisions.message.options[d.message][0],'embrace','embrace'],
   ['ida',s.deeds.isles.bronze?'I heard you answer the watch. Your son fell asleep on the last note.':'On the ridge to the east, the Curetes are beating bronze. If you want to know what he’ll hear at night, go and answer them.','point','listen'],
   ['ida','Here. Take this weight against your shoulder.','reach','cry'],
   ['rhea','A stone. I’ll need linen. His father will expect the same folds.','think','bow']
  ]);
  case '2.5':return scene('The bundle','underworld','rhea kronos',[
   ['kronos','Why is he so still?','sit','fear'],
   ['rhea','He has travelled a long way.','reach','think'],
   ['chorus','The stone went down in its wrappings. Rhea waited until the king opened his hand.','speak','bow','silence'],
   ['rhea','Now I can breathe.','cry','leave']
  ]);
  case '3.1':return scene('A question at the spring','olympus','prince metis',[
   ['metis','Four cups, exactly. Before I stir in the herbs, tell me how you meant to free your brothers and sisters.','think','draw'],
   ['prince','I thought I could strike my father through the heart.','anger','fear'],
   ['metis','And if your blade reaches Hestia first?','point','shock','silence'],
   ['prince','I hadn’t thought of that. What will the herbs do?','bow','reach'],
   ['metis','They’ll make him bring up everything he swallowed. Take this cup to the throne hall. See that he drinks it all.','reach','listen']
  ],[['Why help me?', [['metis','I want a king who can change his mind before the blade comes down. Today you did.','think']]]]);
  case '3.2':return scene('The first breath','earth','prince kronos',[
    ['kronos','Your mother folded the linen just so. How did you get out?','shock','point'],
    ['prince','I never went in. Drink.','reach','fear'],
    ['chorus','The stone came first. Then five voices, all speaking at once.','speak','fall','flash'],
    ['hestia','Give us a moment in the light. You’re Zeus, aren’t you?','reach','bow'],
    ['prince',d.message==='love'?'She walked a whole night with me. I thought about you every step home.':'Hestia. Demeter. Hera. Hades. Poseidon. Did I get it right?','embrace','embrace'],
    ['hestia','Poseidon ran down to the cove. Hades went up to the altar. Find them, then come to the fields. I’ll keep a fire for us.','point']
  ]);
  case '3.3':return scene('Terms of war','harvest','prince hades',[
    ['prince',decisions.command.options[d.command][0],'reach'],
    ['hades',d.command==='council'?'Then I’ll keep the door open until the last of us gets through.':'You have your command. You’ll have to earn the next one.','bow','listen'],
    ['poseidon','Meet me at the cove. I’ll have the skiff ready.','joy','joy']
  ]);
  case '4.1':return scene('The sound of bronze','olympus','zeus cyclops',[
    ['cyclops','The scale holds. See the lightning running along its edge? My brothers have finished the trident and helm. Open your hand, Zeus.','draw','reach'],
    ['zeus','It moves.','shock','joy','flash'],
    ['cyclops',s.deeds.isles.forged?'I recognise that bronze. You carried it down to the sea yourself.':'There’s a second pour on the western ridge. Take it to the salt pool and I’ll make a fitting for you.','reach','think'],
    ['cyclops','See that seam on the Sky Altar? Strike there. The spring below will change course.','point','draw']
  ]);
  case '4.2':return scene('The old scar','olympus','zeus gaia',[
    ['zeus','There! The seam runs from the altar to the spring. Stand clear.','draw','fear','skybolt'],
    ['gaia','Your father struck at this very spot. He wanted his brothers to see daylight.','think','listen'],
    ['zeus','Then let’s finish what he began. Poseidon, the water is rising at the spring.','point','bow']
  ]);
  case '4.3':return scene('Under the spring','aegean','poseidon metis',[
    ['poseidon','I can feel steps under the current. Give me room to turn the water.','draw','shock','waters'],
    ['metis','There’s the road to the bronze gates! Can you hold the water back while they cross?','point','draw'],
    ['poseidon','Go, Hades! Feel for the latch beyond the watch.','joy','bow','rise']
  ]);
  case '4.4':return scene('The footfall','underworld','hades keeper',[
    ['hades','Keep the light behind me. The guard mustn’t see us lift the latch.','reach','listen','mist'],
    ['keeper','Who goes there? I heard footsteps.','fear','think'],
    ['hades','Two knocks. I hear you. Stand away from the door.','reach','shock','dark'],
    ['chorus','The latch lifted from inside. Beyond the gate, five lamps marked the way to the prisoners.','speak','leave']
  ]);
  case '4.5':return scene('One small finger','underworld','hades giant',[
    ['giant','Two knocks. Did anyone hear?','kneel','listen','knock'],
    ['hades','I heard you knocking through the stone at the altar. Follow the lamps. My brothers are holding the gate.','bow','reach'],
    ['giant','Bring the light nearer. Let me see what a free hand can do.','joy','draw','rise'],
    ['chorus','Kottos, Briareos and Gyes hurled a storm of stone. The Titans broke ranks.','speak','draw','flash']
  ]);
  case '4.6':return scene('When the thunder stops','olympus','zeus kronos',[
    ['zeus','Stay down. Please.','draw','fall'],
    ['kronos','Your mother said “please” when I reached for each of you. I wish I had listened.','kneel','bow','silence']
  ]);
  case '4.7':return scene('Three lots','olympus','zeus kronos',[
    ['zeus',decisions.farewell.options[d.farewell][0],'bow','kneel'],
    ['kronos',d.farewell==='doubt'?'I was afraid too. I should have said so.':'Keep those words somewhere you can find them.','leave','think'],
    ['poseidon','My lot bears the wave. I’ll take the sea and keep the crossings open.','joy','speak'],
    ['hades','The dark below for me. The sky for Zeus. Read the last line aloud.','point','listen'],
    ['zeus','Earth and high Olympus belong to us all.','reach','bow','rise'],
    ['poseidon','I’ll take the first watch in the channel. There are still ships out in that storm.','joy','point'],
    ['hades','If I see you at my door, brother, I’ll turn you away. Once.','bow','think'],
    ['zeus','First we take our father to the bronze gates. He has a right to speak before they close.','draw','listen','flash']
  ]);
  case '5.1':{
    const last=epilogue(s);
    last.lines.unshift(['defeated',d.legacy==='shield'?'The strap goes over his left shoulder. His mother will know.':'Tell the smith to leave the dent in one of them. He’ll know whose it was.','reach','bow']);
    last.lines.push(['chorus','Far above the door the mountains begin to answer. A hundred voices, all at once.','speak','shock','dark']);
    return last;
  }
  case '6.1':return scene('What the sea kept','aegean','poseidon zeus',[
    ['poseidon',s.deeds.isles.convoy?'I heard the beat from Crete. The smiths answered with bronze. The pilot took her bearings from the sound and brought the second cargo in dry.':s.deeds.isles.saved[0]==='saffron'?'We got the grain ashore dry. The smiths had to throw their tools overboard.':'I saved the bellows. By the time I reached the grain boat the sacks were full of salt.','bow','listen'],
    ['zeus','How many did we lose?','think','bow'],
    ['poseidon','I counted them myself. Twice. Everyone came back.','reach','joy','rise'],
    ...(s.deeds.isles.pilot?[['poseidon','Doro’s daughter stood up in the bow and held a lamp above her head. I could see it through the spray.','point','listen']]:[]),
    ['zeus','When the water went quiet, I still heard voices.','listen','fear','knock'],
    ['poseidon','So did I. They were coming from under your feet. Ask our grandmother what woke up.','point','draw']
  ]);
  case '6.2':return scene('The last child of Earth','olympus','zeus gaia',[
    ['zeus','The men at the oars heard dogs barking under the sea. One swears he heard his own name.','point','bow'],
    ['gaia','Typhon. My child by Tartarus. A hundred serpent heads and fire under every lid.','reach','shock'],
    ['zeus',d.legacy==='shield'?'My father’s shield. Someone’s made the strap just my size.':'Brontes left a dent in this bronze. I used to run my thumb along it.','draw','listen'],
    ...(s.deeds.isles.bronze?[['zeus','I know how to hear one voice under a hundred. The shield men taught me.','listen','joy']]:[]),
    ['gaia','When he breathes in, listen. When the eyes go dark, throw.','point','draw','thunder']
  ]);
  case '6.3':return scene('What the wind carries','olympus','zeus gaia',[
    ['chorus','The earth runs like ore from a furnace. Zeus strikes Typhon down to Tartarus.','speak','fall','flash'],
    ['zeus','Listen. Is that my brother shouting?','bow','listen','silence'],
    ['gaia','The cruel winds will still reach them. Look down. One sail is coming home.','reach','think'],
    ['zeus','I know that patch on the sail. My mother sewed it.','joy','bow','rise']
  ]);
  case '7.1':return scene('The meadow','harvest','persephone demeter',[
    ['persephone','How many flowers can grow from one root? Mother, look at this one.','kneel','joy'],
    ['chorus','The ground split. Hades took Persephone against her will. She called out as the daylight narrowed.','speak','fear','dark'],
    ['demeter','I was right here. I was close enough to hear her draw breath.','cry','leave'],
    ['chorus','For nine days Demeter searched with burning torches.','speak','bow'],
    ['demeter','Hold the fire low. Even a wheel leaves a shadow.','reach','listen']
  ]);
  case '7.2':return scene('A second flame','harvest','hekate demeter',[
    ['hekate','Keep your torch a little to the left of mine. See the cut in the soil?','point','kneel'],
    ['demeter','You heard her. Did you see his face?','reach','bow'],
    ['hekate','Only the cry. Let’s go together to Helios. What can hide from the sun?','reach','listen','rise']
  ]);
  case '7.3':return scene('All that daylight saw','olympus','helios demeter',[
    ['helios','It was Hades. Zeus gave him leave to take her.','bow','shock','silence'],
    ['demeter','Her father gave him leave. Did either of them ask her?','anger','bow'],
    ['chorus','Demeter left the gods. At Eleusis she kept the seed beneath the earth. Oxen drew the plough through barren dust.','speak','bow','dark'],
    ['demeter','Let my brother wait for the smoke of his offerings. I can wait longer.','point','listen']
  ]);
  case '7.4':return scene('An empty altar','olympus',d.winter==='bread'?'demeter ferryman':'demeter baker',[
    ...(d.winter==='bread'?[
      ['ferryman','That’s my boy behind the door. He won’t ask. He thinks I’ve already eaten.','bow','listen'],
      ['demeter','Come help me break this. Hold the other end and pull.','reach','reach'],
      ['ferryman','He always saves the heel for me. Look. He’s doing it again.','cry','bow']
    ]:[
      ['baker','If I take the door off its hinges, even the last person in line can feel the heat.','think','listen'],
      ['demeter','Lift while I pull the pin. Now lay it on those two stools.','reach','reach','knock'],
      ['baker','A table. We haven’t sat at a table since the fields went bare.','joy','bow']
    ]),
    ['demeter','If my brother comes again with gifts, tell him what we had to divide.','point','listen'],
    ['chorus','The smoke stopped rising from the altars. On Olympus a father finally heard what a mother had asked.','speak','leave','dark'],
    ['zeus',d.winter==='bread'?'The baker set out before dawn. Even the last loaf is gone.':'A whole village is sleeping by one oven. Tomorrow they’ll have to burn the benches.','bow','listen'],
    ['hermes','I heard you sent gifts. What did she say?','think','bow'],
    ['zeus','The same thing she said before I sent them. Bring her daughter home.','reach','listen'],
    ['hermes','Then I’ll carry that message below.','point','leave','rise']
  ]);
  case '7.5':return scene('In the house below','underworld','hermes hades',[
    ['hermes','The earth is bare. Zeus sends me to bring Persephone back to her mother.','draw','listen'],
    ['hades','Go to her. You will have honour here when you return.','bow','leave'],
    ['chorus','Before she left, Hades gave her a pomegranate seed to eat. Hermes took the reins.','speak','bow','dark'],
    ['hermes','The hound knows my step. He has never heard yours on the road out.','think','listen'],
    ['persephone','Leave me the lamp. If he bares his teeth, I’ll show him what grows in the cracks.','reach','listen']
  ],[['What will you tell your mother?',[
    ['hermes','Shall I tell her what happened here?','think','listen'],
    ['persephone','You can tell her where to find me. The rest is mine to say.','reach','bow']
  ]]]);
  case '7.6':return scene('The first sound','earth','persephone hermes',[
    ['hermes','Three heads bowed to you. How did you know he would let us pass?','think','listen'],
    ['persephone','I didn’t. But he stopped growling when he smelled the first flower.','joy','listen'],
    ['hermes','Shall I tell her you’re coming?','point','listen'],
    ['persephone','Wait. That sound just there.','listen','think','silence'],
    ['hermes','A woman calling across a field.','bow','joy'],
    ['persephone','She still calls twice. She always thinks I haven’t heard.','joy','leave','rise']
  ]);
  case '7.7':return scene('What happened below','harvest','persephone demeter',[
    ['demeter','Come here. Let me look at you.','embrace','embrace'],
    ['persephone','There’s something I need to tell you. Please let me finish it.','reach','listen'],
    ['demeter','I’m listening.','bow','listen'],
    ['persephone','He made me eat a pomegranate seed. I didn’t want to.','cry','embrace','silence'],
    ['rhea','I bring the terms from Zeus. One third of each year below. Two thirds with your mother and the other gods.','bow','listen'],
    ['demeter','Stay beside me. Put your hand flat on the soil.','kneel','reach']
  ]);
  case '7.8':return scene('Bread at both ends of the table','harvest','persephone demeter',[
    ['persephone','It started under my smallest finger. Did you feel it?','reach','joy'],
    ['demeter','There. And there. All the way down to the sea.','point','joy','rise'],
    ['chorus',d.winter==='bread'?'The baker takes the road again. This time the children run out to help her carry the loaves.':'The oven doors stand open. There is flour in the hair of everyone in the village.','speak','bow'],
    ...(s.deeds.isles.pilot?[['potter','My daughter brought over all the plates we had. You’ll have to share the ones with the dolphins.','joy','listen']]:[]),
    ...(s.deeds.isles.forged?[['stonecutter','That bronze you carried down the mountain? We poured little bells with what was left. Listen.','point','joy','knock']]:[]),
    ['persephone','Will you tell me the story of the first feast?','think','listen'],
    ['demeter',shared?'Your grandfather opened the stores. They used a door for a table.':'They counted every sheaf. I still remember the child who broke his piece in two.','bow','reach'],
    ['persephone','Show me where to put the next table.','joy','embrace','knock']
  ]);
 }
}
export function epilogue(s){
 const d=s.deeds.answers,r=s.deeds.reign;
 const echo=r.resolved.herd||r.resolved.kid;
 const memory=echo==='help'?'A woman ties a red thread to the gate. Her daughter asks whose name to whisper into the knot.':
   'A woman comes up the road carrying a bell. She leaves it without ringing it.';
 return scene('The keeper waits','underworld','defeated gaia',[
   ['gaia',d.promise==='rule'?'Did you ever spend those two coins?':'When you first came to me you were small enough to sleep in the hollow of my hand.','reach','bow'],
   ['defeated',d.omen==='trust'?'I told Rhea I was afraid. I wish I’d listened when she answered.':d.omen==='hide'?'I told her it would be a good harvest.':'I remember the signal.','kneel','listen'],
   ...(echo?[
     ['chorus',memory,'speak','listen'],
     ['defeated',echo==='help'?'I remember those hands. They were so small I had to show her twice how to tie it.':'I know the note that bell would have made.','kneel','bow']
   ]:[]),
   ['chorus',d.command==='council'?'Three voices now argue over a single table.':'A single voice calls the council to order.','speak','bow'],
   ['defeated',({mercy:'Leave the lamp. Someone might need to find the way.',judge:'Hestia. Demeter. Hera. Hades. Poseidon. I can say them now.',doubt:'Tell him I was afraid. Tell him he can say it out loud.'})[d.farewell]||'Wait one more moment.','bow','listen'],
   ['chorus','Two knocks. A pause. From the other side of the door, a reply.','speak','reach','knock']
 ]);
}
