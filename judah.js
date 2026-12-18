// An unmarked corner of the coast. No quest reward depends on which answer the player gives.
export const grove={
 judah:{name:'Judah’s olive',x:-62,z:48},
 cairn:{name:'Tide stones',x:-65,z:54},
 bowl:{name:'A clay cup',x:-69,z:47},
 shoot:{name:'An olive shoot',x:-57,z:46},
 stillness:{name:'A patch of shade',x:-59.8,z:48.8}
};
export const newReflections=()=>({met:false,part:0,answers:[],stones:0,water:false,waiting:false});
export function nextStop(j){
 return [null,'cairn',null,'bowl','shoot',null,'stillness',null,null][j.part];
}
export function atGrove(id,s){
 const j=s.deeds.thought;
 return id==='judah'||id===nextStop(j);
}
export function actionAt(id,j){
 if(j.waiting&&(id==='judah'||id==='stillness'))return 'I’m ready';
 if(id==='judah')return j.met?'Sit with Judah':'Sit with the stranger';
 if(id==='cairn')return 'Stack a stone · '+j.stones+' / 3';
 if(id==='stillness')return 'Rest beside Judah';
 return id==='bowl'?'Fill the cup':'Water the shoot';
}
export function heading(j){
 if(!j.met)return '';
 return ['Sit under the olive','Stack three stones by the tide','Return to Judah','Fill the cup to the west','Carry it to the eastern shoot','Return to Judah','Rest in the shade beside Judah','Return to Judah',''][j.part];
}
export function touch(j,id,t){
 switch(id){
 case 'cairn':
   if(t<(j.next||0))return;
   j.next=t+.39;
   if(++j.stones===3){j.part=2;j.wash=t;return 'Watch the water.';}
   return j.stones===1?'One stone.':'Two stones.';
 case 'bowl':j.water=true;j.part=4;return 'The cup is full. Walk east to the sapling.';
 case 'shoot':j.water=false;j.part=5;j.planted=t;return 'A new leaf. Return to Judah.';
 case 'stillness':
   if(j.waiting){j.waiting=false;j.part=7;return 'Judah looks up.';}
   j.waiting=true;return 'Slow down and observe your own breath.';
 }
}
export function attention(j,s,active){
 if(!j.waiting)return;
 const p=grove.stillness;
 if(active||s.aboard||Math.hypot(s.x-p.x,s.z-p.z)>2.94){
   j.waiting=false;
   return 'You can rest here again whenever you like.';
 }
}

// The answers only change the conversation. The player can come back and change their mind.
const choices=['I’d build it again.','I’d leave the stones.','I don’t know yet.'];
const reply=[
 'Then build. The only moment is the now. You create your own meaning, and if that comes through building, then build.',
 'What would you do with the time you just gave yourself? I find that question harder than stacking stones.',
 'Sometimes I pick up the first stone just to see whether I want to pick up the second.'
];
const water='There’s a cup of water on the rock west of us. Would you carry it to the little olive east of here?';
const breathe='Come sit in the shade beside me. Slow down and observe your own breath. You’re alive.';
export function speakWithJudah(j,hero,show,save){
 const me=text=>['judah',text,'think','listen'];
 const you=text=>[hero,text,'think','listen'];
 const say=(lines,actions)=>show('judah '+hero,lines,actions);
 const update=part=>{j.part=part;j.met=true;save();};
 const answer=()=>choices.map((words,i)=>[words,()=>{
   j.answers[0]=i;j.revised=null;update(3);
   say([you(words),me(reply[i]),me(water)],[['I’ll get the cup.']]);
 }]);
 if(j.part===0){
   say([
     me('I’m Judah. I’ve been watching the tide knock down the same three stones all morning.'),
     you('Who keeps putting them back?'),
     me('I do.'),
     me('Try it. Stack three stones down by the water. See what you feel when the wave comes in.')
   ],[['I’ll try.',()=>update(1)],['I’ll come back later.']]);
 }else if(j.part===1){
   say([me('The three stones are just southwest of here. The flat one goes on the bottom.')],[['I’ll take a look.']]);
 }else if(j.part===2){
   say([
     you('If everything I build will disappear, why build anything?'),
     me('I don’t think the sea ruined anything. The stones fell. I’m the one who called that bad.'),
     me('For those few moments, when you were trying to get the top stone to balance, what else did you need?'),
     me('If you could do it over, knowing exactly what the water would do, would you?')
   ],answer());
 }else if(j.part===3||j.part===4){
   say([me(j.part===3?water:'You’ve got the water. See that little olive just east of me?')],[['I see it.']]);
 }else if(j.part===5){
   say([
     me('You were careful with that cup. Did you notice?'),
     you('The tree could die anyway. How do you know when to keep trying?'),
     me('It depends how much it means to me. I could water this tree every day for years. The real question is whether that’s the life I want to lead.'),
     me('When the stones fell, you said, “'+choices[j.answers[0]]+'” Do you still feel that way?')
   ],[['Yes. I meant it.',()=>change(false)],['I’ve changed my mind.',()=>{
     say([me('What would you choose now?')],choices.flatMap((text,i)=>i===j.answers[0]?[]:[[text,()=>{j.revised=i;change(true);}] ]));
   }],['Can I leave it open?',()=>change(null)]]);
 }else if(j.part===6){
   say([me(breathe)],[['I’ll sit here.']]);
 }else if(j.part===7){
   say([
     me('For a moment there, there was nothing left to finish.'),
     me('Where did your mind go?')
   ],['To the life I want.','Back to the stones.','I felt myself breathing.'].map((words,i)=>[words,()=>{
     j.answers[2]=i;update(8);
     const line=[
       'I remind myself that I’m the one creating my future. What’s one thing you could do today that would feel like living that life?',
       'I tell myself, “Nothing is good or bad. It simply is.” Some days I have to tell myself that with a wet sleeve and a stone in my hand.',
       'That’s the part I keep forgetting. I can spend a whole day wondering what my life means and miss the fact that I’m alive.'
     ][i];
     say([you(words),me(line),me('Stay as long as you like. I’ll be here.')],[['Thank you, Judah.']]);
   }]));
 }else{
   say([me('I put all these paths on the island, and most days I just want to sit right here.'),me(j.revised!=null?'I remember the day you changed your mind. You can change it again.':'Look at that olive. A little more shade than we had last time.'),me('What would you like to do with this moment?')],
     [['Sit with you.',()=>update(6)],['Ask me about the stones again.',()=>update(2)],['Just passing through.']]);
 }
 function change(changed){
   j.answers[1]=changed;
   const lines=[
     me(changed===true?reply[j.revised]:changed===false?'Then you get to choose it again.':'Of course. You don’t owe me an answer.'),
     me('I always tell myself that I’m under no obligation to be the person I was five minutes ago.'),
     you('And when do you let go?'),
     me('When I realize I’m working toward a life I don’t want to lead.'),me(breathe)
   ];
   update(6);
   say(lines,[['I’ll sit a while.']]);
 }
}
