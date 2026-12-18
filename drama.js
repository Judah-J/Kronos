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
    ['gaia','His name is Kronos. Let him finish. He starts again whenever you move.','speak','bow']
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
     share:['Open the stores. Sit the boy beside me.','Compassion','Market, shelters, cheaper trade and help for Rhea.'],
     keep:['Keep the reserve for the fleet.','Ambition','Sandals, cloak, six provisions and a faster ship.']
   }
 },
 works:{
   scene:()=>scene('The price of stone','harvest','stonecutter kronos',[
    ['stonecutter','I have enough stone for one great work. The wells on the hill are dry. The court still has no wall.','reach'],
    ['kronos','And whose hands will lay the last stone?','think'],
    ['stonecutter','My children’s. So tell me what they’ll have to defend.','point']
   ]),
   options:{
     canal:['Give the hill running water.','Care','Irrigate the farms. Poseidon can flood the court.'],
     wall:['Build a wall around my throne.','Power','Gain silver and a royal guard. Your sons must breach the wall.']
   }
 },
 guard:{
   scene:()=>scene('A bell at dusk','harvest','baker kronos',[
    ['baker','My boy wants a place in your service. He says he’ll keep the roads safe.','reach'],
    ['kronos','Give him the bronze. He can make a bell or a hundred small lamps.','think']
   ]),
   options:{
     shrine:['Build a roadside shrine.','Mercy','Light a refuge and give the family shelter.'],
     watch:['Raise a tower. Muster the watch.','Order','Receive armour. More guards watch Rhea and the tower targets Zeus.']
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
     trust:['Tell Rhea everything.','Loyalty','She will prepare the timbers in advance.'],
     hide:['Tell her the harvest will be good.','Fear','Double the watch. Keep the royal reserve.'],
     seek:['Ask Gaia how to hear a child in the dark.','Wisdom','Learn a signal that prolongs Rhea’s decoy.']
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
      ['gaia','Bind olive wood with flax. Lower the line at the cleft. My hands are too deep to pass you the sickle here.','point','bow']
    ]);
    case '0.2':return scene('Adamant','earth','gaia sickle',[
      ['sickle','The handle is warm.','kneel','reach'],
      ['gaia','I shaped it against my palm. See the hollow where my thumb was? Put yours there.','reach','draw'],
      ['sickle','How will I know when to strike?','think'],
      ['gaia','Cut the amber roots and wait. He always lowers his face to kiss the earth.','bow','listen']
    ],[['Who is still below?', [['gaia','The Cyclopes and the Hundred-Handed Ones. One family makes things. The other can move mountains. Keep faith with both.','point']]]]);
    case '0.3':return scene('Under the thorns','olympus','sickle ouranos',[
      ['sickle','Quiet. The stars have stopped moving.','kneel','reach','dark'],
      ['ouranos','I know the sound of your breathing, youngest. Come out.','point','draw'],
      ['sickle','Then listen for the others.','draw','shock','knock']
    ]);
    case '0.4':return scene('Daylight','earth','sickle ouranos',[
      ['ouranos','There. In your hand. Is that how you mean to keep them safe?','fall','shock','flash'],
      ['sickle','I can see the far end of the valley. There’s a river there.','joy','fall','rise'],
      ['chorus','Sky drew back. In the first light, every face turned toward the hand that held the blade.','speak','bow']
    ]);
    case '1.1':return scene('The first place at the table','harvest','kronos rhea',[
      ['rhea','You’ve been crowned for a day and you’ve already ruined my best basket.','point','shock'],
      ['kronos','I brought you the whole hillside.','joy','reach'],
      ['rhea','You brought me dirt. Come here. I missed you.','embrace','embrace'],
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
    ['poseidon','I want a ship. A good one. And I expect to steer it.','point','shock'],
    ['prince',s.deeds.answers.message==='love'?'Mother walked through the night for us. Can you two manage a field without arguing?':'I knew your names before I knew your faces. You sounded easier to manage then.','speak','anger'],
    ['hades','He means to ask who gets to say when we turn back. Last time, one man spoke for the whole family.','think','bow']
  ]),
  options:{
   council:['Any of us can call a retreat.','Loyalty','Your brothers hold the openings in the final fight longer.'],
   lead:['I’ll take the first blow. Follow my call.','Ambition','Zeus hits harder during the first phase.']
  }
 },
 farewell:{
   scene:s=>scene('A king on his knees','olympus','zeus kronos',[
     ['kronos','When I held the sickle I could see my father in the blade. Can you see me in yours?','kneel','think'],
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
   ['ferryman',shared?'Myrine was my grandmother. We still have the bowl she took to your table.':'I crewed the king’s ship. We ate well. My family on shore had to sell our nets.','bow','listen'],
   ['rhea','If I tell you what I carry, they can make you tell them too.','fear','listen'],
   ['ferryman',shared?'Then say nothing. I can lose a guard in the fish market. Bring the timbers to the boatyard.':'I know what a hungry child sounds like. Mend the skiff and I’ll take my chances.','reach','bow']
  ]);
  case '2.2':return scene('The watch','aegean','rhea weaver',[
    ['weaver','Two torches below the reeds. When you move, leave a bundle in your place.','point','kneel'],
    ['rhea',({seek:'Two taps. Wait. I can keep them listening a little longer.',trust:'I cut these timbers the night he woke me. I thought we might leave together.',hide:'A third guard. He said it would be a good harvest.'})[d.omen]||'I know the way through the reeds.','think'],
    ['weaver',shared?'Philon’s led one away. Use your decoy and run.':'When the little one draws breath, go. Use your decoy.','point','reach']
  ]);
  case '2.3':return scene('Out of earshot','aegean','rhea ferryman',[
   ['rhea','He’s crying. Turn back. They’ll hear us.','fear'],
   ['ferryman','Listen to the waves against the hull. Even I can barely hear him.','speak','bow'],
   ['ferryman','East, toward that pale cave. Don’t look back at the fires.','point','listen','rise']
  ]);
  case '2.4':return scene('The hollow of her arm','aegean','rhea ida',[
   ['rhea',decisions.message.options[d.message][0],'embrace','embrace'],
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
   ['metis','Suppose I give you a sword. Where do you strike?','think','draw'],
   ['prince','Through his heart.','anger','fear'],
   ['metis','And where, precisely, is your sister?','point','shock','silence'],
   ['prince','Put the sword away. What’s in the cup?','bow','reach'],
   ['metis','A way to bring them back. See that he drinks it all.','reach','listen']
  ],[['Why help me?', [['metis','I want a king who can change his mind before the blade comes down. Today you did.','think']]]]);
  case '3.2':return scene('The first breath','earth','prince kronos',[
    ['kronos','Your mother folded the linen just so. How did you get out?','shock','point'],
    ['prince','I never went in. Drink.','reach','fear'],
    ['chorus','The stone came first. Then five voices, all speaking at once.','speak','fall','flash'],
    ['hestia','Give them room. Poseidon, move your elbow. Are you the little one?','reach','bow'],
    ['prince',d.message==='love'?'She walked a whole night with me. I thought about you every step home.':'Hestia. Demeter. Hera. Hades. Poseidon. Did I get it right?','embrace','embrace']
  ]);
  case '3.3':return scene('Terms of war','harvest','prince hades',[
    ['prince',decisions.command.options[d.command][0],'reach'],
    ['hades',d.command==='council'?'Then I’ll keep the door open until the last of us gets through.':'You have your command. You’ll have to earn the next one.','bow','listen'],
    ['poseidon','I’m still steering.','joy','joy']
  ]);
  case '4.1':return scene('The sound of bronze','olympus','zeus cyclops',[
    ['cyclops','My brothers have finished the trident and the helm. Hold out your hand.','draw','reach'],
    ['zeus','It moves.','shock','joy','flash'],
    ['cyclops','So did you, when they tried to hold you. Aim at the seal above the spring.','point','draw']
  ]);
  case '4.2':return scene('The old scar','olympus','zeus gaia',[
    ['gaia','Your father stood just there. He told me '+(vows[d.promise]||'he was ready.') ,'think','listen'],
    ['zeus','Did you believe him?','bow'],
    ['gaia','Yes. Strike down the seam where his blade fell.','point','draw','flash']
  ]);
  case '4.3':return scene('Under the spring','aegean','poseidon metis',[
    ['poseidon','My brother cracks a rock and everyone applauds. I have to move an entire river.','anger'],
    ['metis','You’ll want both hands, then.','point','draw'],
    ['poseidon','Stairs! Hades, take the torch.','joy','bow','rise']
  ]);
  case '4.4':return scene('The footfall','underworld','hades keeper',[
    ['keeper','Who goes there?','fear','think'],
    ['hades','Five of us learned to move in the dark. Only one of us learned to enjoy it.','reach','shock','dark'],
    ['chorus','A bronze latch lifted from the inside.','speak','leave']
  ]);
  case '4.5':return scene('One small finger','underworld','hades giant',[
    ['giant','Two knocks. Did anyone hear?','kneel','listen','knock'],
    ['hades','I heard you from inside my father. I thought it was his heart.','bow','reach'],
    ['giant','Bring the light nearer. Let me see what a free hand can do.','joy','draw','rise'],
    ['chorus','Kottos, Briareos and Gyes hurled a storm of stone. The Titans broke ranks.','speak','draw','flash']
  ]);
  case '4.6':return scene('When the thunder stops','olympus','zeus kronos',[
    ['zeus','Stay down. Please.','draw','fall'],
    ['kronos','That last word. Your mother used to say it just like that.','kneel','bow','silence']
  ]);
  case '4.7':return scene('Three lots','olympus','zeus kronos',[
    ['zeus',decisions.farewell.options[d.farewell][0],'bow','kneel'],
    ['kronos',d.farewell==='doubt'?'I was afraid too. I should have said so.':'Keep those words somewhere you can find them.','leave','think'],
    ['poseidon','The sea! You can all get off my boat.','joy','speak'],
    ['hades','The dark below for me. The sky for Zeus. Read the last line aloud.','point','listen'],
    ['zeus','Earth and high Olympus belong to us all.','reach','bow','rise']
  ]);
  case '5.1':return scene('The keeper’s orders','underworld','defeated keeper',[
    ['keeper',({mercy:'He asked me to leave a lamp for you.',judge:'He made me cut five names into this door.',doubt:'He said to tell you his hand shook too.'})[d.farewell]||'The gate closes at dusk.','reach','bow'],
    ['defeated','Could you wait until the sun clears the hill?','think','listen'],
    ['keeper','I can make the hinges take a little longer.','bow','listen']
  ]);
  case '5.2':return scene('The last sliver of sky','underworld','defeated',[
    ['defeated',vows[d.promise]||'I will.','reach','kneel','knock'],
    ['defeated','I was so sure I knew what a father ought to do.','cry','listen'],
    ['chorus',shared?'Above him, a family sets an extra bowl at supper.':'Above him, a fisher mends a net beneath a sail that still bears his mark.','speak','bow','dark']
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
