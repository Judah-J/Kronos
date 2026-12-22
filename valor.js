// A threat pays once. Standing outside it doesn't score, and repeated taps can't farm the same attack.
export const trophies={
 ouranos:['Sky feather','A successful parry restores a heart.'],
 boar:['Bronze tusk','Dodge recovers 20% faster.'],
 kronos:['Sickle clasp','Charged blows deal one more damage.'],
 typhon:['Storm scale','Divine gifts recharge in five seconds.']
};
export const technique={
 ouranos:'Interrupt stars with a charged hit. Jump over the wave or aim the lance at a column.',
 boar:'Use a pillar as cover. Jump and strike during the warning to steer the charge.',
 kronos:'Parry the sickle. Strike the returning blade with Zeus. Cast Surge or Vanish during later windups.',
 typhon:'Stand in a fire mark and release a charged bolt late. Jump the coil. Strike into the oncoming gale.'
};
export const initialValor=()=>({valor:0,answers:0,wounds:0,answered:false,play:'',cheer:0,stamp:0});
export function ready(b){
 b.answered=false;b.glances=0;b.hits=0;b.finish=false;b.play='';b.cheer=0;
}
export function answer(b,name){
 if(!b||b.answered||!['warning','attack','exposed','recover'].includes(b.mode))return;
 b.answered=true;b.answers++;b.valor=Math.min(2,b.valor+1);
 b.play=name;b.cheer=1.36;b.stamp++;
}
export function guardDamage(b,n,heavy){
 if(b.finish||b.trial.name==='Story')return n;
 // A successful read buys one quick counter and one charged follow-up.
 const hits=b.hits||0;
 if(b.answered&&hits<(b.trial.name==='Heroic'?1:2)&&(heavy||!hits)){
   b.hits=hits+1;return n;
 }
 if(!b.answered&&heavy&&b.trial.name!=='Heroic'&&!b.glances++){
   b.hint='Glancing blow · Dodge at impact for full damage';return 1;
 }
 b.hint=b.answered&&hits===1&&b.trial.name!=='Heroic'?'Hold Space and release for a second blow':'Guarded · Dodge or parry the next attack';
 return 0;
}
// Old journeys recorded wins, but no score. Do not infer a rank or pay the purse twice.
export function restoreKeepsakes(s){
 const d=s.deeds,records=d.legends.trophies;
 const cleared={ouranos:s.chapter>0||!!d.legends.foes?.ouranos,boar:d.hunt,kronos:d.fallen,typhon:d.storm};
 for(const [id,won] of Object.entries(cleared)){
   if(won&&!records[id])records[id]={rank:0,wins:1+(id==='typhon'?d.echoes||0:0),best:0};
 }
}
export function winTrophy(b,d,give){
 const records=d.legends.trophies??={};
 const before=records[b.kind],rank=b.answers>=2&&b.wounds===0?3:b.answers>=2?2:1;
 const silver=rank+(before?0:2);
 records[b.kind]={rank:Math.max(before?.rank||0,rank),wins:(before?.wins||0)+1,
   best:Math.max(before?.best||0,b.answers)};
 give('silver',silver);
 const [title,note]=trophies[b.kind];
 return ['','Bronze','Silver','Gold'][rank]+' · '+(before?b.name:title)+' · +'+silver+' silver'+(before?'':' · '+note);
}
export function counterHint(b){
 if(b.mode==='attack'&&b.move==='gale')return 'Strike as the gale reaches you';
 if(b.kind==='kronos'&&b.phase>1&&b.breached&&b.valor===2&&b.mode==='exposed')return 'Zeus · Unleash the finisher';
 if(b.mode==='warning'&&b.move==='pyre')return b.timer<=b.duration*.52?'Release in the fire circle!':'Hold Strike inside a circle';
 return b.hint;
}

export function inDanger(b,p){
 if(!b||b.mode!=='warning'||b.timer>.2+b.trial.parry)return false;
 if(b.marks.some(m=>Math.hypot(m.x-p.x,m.z-p.z)<m.r))return true;
 if(!b.lane)return false;
 const {from,to,width}=b.lane,dx=to.x-from.x,dz=to.z-from.z;
 const t=Math.min(1,Math.max(0,((p.x-from.x)*dx+(p.z-from.z)*dz)/(dx*dx+dz*dz||1)));
 return Math.hypot(p.x-from.x-t*dx,p.z-from.z-t*dz)<width;
}
