import {scene} from './drama.js?v=20261228-guardian1';
const stop=(place,label,why,cast,lines,needs={})=>({
  place,label,why,cast,lines,needs,
  play:()=>scene(label,'earth',cast,lines)
});
export const tales={
 foam:{title:'A garland on the tide',chapter:1,reward:'Three silver',stops:[
   stop('harbor','Follow the white wake','Listen to the fisher at the cove.','ferryman aphrodite',[
    ['ferryman','After Sky fell back I saw foam moving against the wind. It passed Kythera, bound for Cyprus.','point'],
    ['aphrodite','The tide laid me down and grass came up under my heels. Would you weave me a wreath?','reach','bow']
   ]),
   stop('field','Weave a shore wreath','Bring two flax stems to the field.','weaver aphrodite',[
    ['weaver','A wreath won’t last through a crossing.','think'],
    ['aphrodite','That is the lovely thing about a wreath. Someone has to make another.','joy','reach'],
    ['chorus','The weaver painted the foam on the lip of a jar. Her children carried the pattern inland.','speak','bow','rise']
   ],{flax:2})
 ]},
 cave:{title:'The sound of shields',chapter:3,reward:'Two travel rations',stops:[
   stop('cave','Return to Ida','Sail east to hear how the infant survived.','ida prince',[
     ['ida','Amaltheia’s milk fed you. When you cried the Curetes struck bronze so the king would hear a dance.','reach'],
     ['prince','I used to think the whole mountain had a heartbeat.','think','joy','knock']
   ]),
   stop('smithy','Echo the shield rhythm','Take a flint to the western forge to sound the bronze.','prince cyclops',[
     ['cyclops','Tap the rim twice. Let the second note die.','draw','bow','knock'],
     ['prince','I remember falling asleep to that. A whole company of men keeping one small secret.','reach','listen']
   ],{flint:1})
 ]},
 smiths:{title:'The first smiths',chapter:4,reward:'Star bronze for the Seal',stops:[
   stop('gates','Read the old chains','Find three names underneath the bronze gate.','keeper cyclops',[
     ['keeper','Brontes. Steropes. Arges. The first king put them here. The next king sent them back.','point'],
     ['cyclops','A chain is a lesson in how metal bends. Bring me a torch and I’ll show you.','reach']
   ]),
   stop('smithy','Recast the link','Craft a torch and carry it across the sea.','cyclops zeus',[
     ['cyclops','Look at the iron. It remembers every hammer mark.','draw','think'],
     ['zeus','Then leave one on the new work. I want to remember what we used.','bow','reach','flash']
   ],{torch:1})
 ]},
 atlas:{title:'The edge of evening',chapter:5,reward:'A stronger heart',stops:[
   stop('forge','Trace the fault','Find the line where the quarry splits.','stonecutter atlas',[
     ['stonecutter','I can read a mountain by the way it cracks. Whatever is pressing down here is bigger than the hill.','kneel','bow'],
     ['atlas','Come up to the high altar. Bring wood enough for a brace.','reach','fear']
   ]),
   stop('altar','Brace the pillar','Carry two branches up the ridge.','atlas stonecutter',[
     ['atlas','Hesitate a moment before you lift. Can you feel the weight?','kneel','reach'],
     ['stonecutter','The wood is splitting. I can’t hold it.','fear','bow','knock'],
     ['atlas','Stay, then. Tell me what the sea looks like tonight.','bow','listen']
   ],{wood:2})
 ]},
 fire:{title:'Fire in the fennel',chapter:5,reward:'Four silver',stops:[
   stop('altar','Find the stolen flame','Bring a dry flax stem up the hill.','prometheus zeus',[
     ['zeus','Let them eat what they can grow without my fire.','anger','think'],
     ['prometheus','A hollow fennel stalk. An ember in the pith. Even the sky will see only a man walking home.','bow','leave']
   ],{flax:1}),
   stop('grove','Kindle a mortal hearth','Carry a crafted torch to the grove.','prometheus baker',[
     ['baker','Your fingers are burned. Give me your hand.','reach','bow'],
     ['prometheus','First take the coal. Then show your neighbor how to keep it alive.','reach','joy','rise']
   ],{torch:1})
 ]},
 jar:{title:'What stayed in the jar',chapter:5,requires:'fire',reward:'A Storm vessel',stops:[
   stop('court','Receive the gift','Listen as Hermes delivers Zeus’s answer.','hermes pandora',[
     ['hermes','Each of the gods has given you something. Now Epimetheus will welcome you.','bow','think'],
     ['pandora','You gave me words. Will you let me ask a question before you go?','reach','leave']
   ]),
   stop('field','Bind the lid','Gather two lengths of flax to seal the jar.','pandora weaver',[
     ['pandora','When I lifted the lid the air went black with troubles. I put it back as fast as I could.','shock','fear','dark'],
     ['weaver','There’s still a sound inside.','kneel','listen','knock'],
     ['pandora','Hope. I still wonder whether I kept her safe or shut her in.','think','bow']
   ],{flax:2})
 ]}
};
export function eligible(t,s){
 return s.chapter!==5&&(s.chapter>=t.chapter||t.chapter===5&&s.chapter===4&&s.beat>=7)&&(!t.requires||s.deeds.tales[t.requires]);
}
export function award(id,bag){
 const add=(key,n)=>bag[key]=(bag[key]||0)+n;
 switch(id){
  case 'foam':add('silver',3);break;
  case 'cave':add('rations',2);break;
  case 'smiths':add('ore',1);break;
  case 'atlas':add('heart',1);break;
  case 'fire':add('silver',4);break;
  case 'jar':add('energy',1);break;
 }
}
