import {kiln,tracesOfHome} from './footprints.js?v=20261228-guardian1';
import {technique,trophies} from './valor.js?v=20261228-guardian1';
import {paths,lore,renown,giftKey,temples,games,calls,clockName,fittings,secrets,landmarks} from './legends.js?v=20261228-guardian1';
import {pottery} from './amphora.js?v=20261228-guardian1';
import {distance,landAt} from './island.js?v=20261228-guardian1';
import {rescue} from './coasts.js?v=20261228-guardian1';
import {startTrial} from './arena-games.js?v=20261228-guardian1';
const tabs=['Island','Gifts','Games','Duels','Travel','Secrets','Pottery'];
const safe=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const button=(id,str,disabled=false)=>'<button data-legend="'+id+'" '+(disabled?'disabled':'')+'>'+str+'</button>';
const card=(title,desc,action='')=>'<article><strong>'+title+'</strong><p>'+desc+'</p>'+action+'</article>';
export function journal({game,show,dismiss,panel,cue,notice,players,codex,atlas,launch}){
 const trial=id=>launch?dismiss(()=>launch(id)):startTrial({id,s:game.getState(),panel,show,cue,prize:game.prize,back:()=>id[0]==='g'?open('Games'):dismiss()});
 function open(tab='Island'){
   const s=game.getState(),d=s.deeds.legends,spots=landmarks(s);
   if(!s.intro||s.deeds.isles.drum||rescue(s)||s.replay||s.gesture||s.deeds.reign.route)return notice('Return to free exploration to open Legends');
   const walk=(id,text='Follow')=>{
     if(s.z<-104||s.z>165)return '<small>Return outside</small>';
     const p=spots.find(o=>o.id===id);
     if(id==='t3'&&!s.deeds.open.shade)return '<small>Open the gate with Hades</small>';
     if(!p)return '<small>'+(s.aboard?'Land at a dock':'Take the skiff')+'</small>';
     if(!s.aboard&&landAt(s.x,s.z)!==landAt(p.x,p.z))return '<small>Sail to '+(landAt(p.x,p.z)==='main'?'the main island':'Cyclopes’ Isle')+'</small>';
     return button('walk-'+id,distance(s,p)<2.5?'Enter':text+' · '+Math.ceil(distance(s,p))+' m',s.encounter);
   };
   let body='';
   if(tab==='Island'){
     body='<p>Island time · '+clockName(d.t)+' · The calls below pass with time. They return on a later day.</p>';
     if(!atlas){
       const n=d.kiln;
       body+=card('The potters’ road · '+n+'/3',n<3?kiln[n][3]:'Two lights burn beside the boatyard.',n<3?walk('r'+n):walk('sail','Try the sail'));
       for(let j=0;j<n;j++)body+='<details><summary>'+kiln[j][0]+'</summary><p>'+kiln[j][4]+'</p></details>';
     }
     body+='<h3>The quarry family · '+Object.keys(tracesOfHome).filter(k=>d.scraps[k]).length+' / 4</h3>';
     body+='<p>Jump by an olive tree to shake down food. Look for red cords on two trunks, and strike the golden cracks in two flint beds with a heavy blow. Search the northern hills on both sides of the island.</p>';
     for(const [id,[name,words]] of Object.entries(tracesOfHome))if(d.scraps[id])body+='<details><summary>'+name+'</summary><p>'+words+'</p></details>';
     for(const {i,end} of d.events)body+=card(calls[i][0]+' · '+Math.ceil(end-d.t)+'s',calls[i][1],walk(i===6?'games':'e'+i));
     if(!d.events.length)body+='<p>Next call in '+Math.ceil(d.next-d.t)+'s of exploration.</p>';
     body+='<h3>Beyond the island</h3><div class="lg-grid">'+temples.map(([name,site,,,benefit],i)=>card((d.seals[i]?'◆ ':'')+name,site+' · '+benefit,walk('t'+i))).join('')+'</div>';
   }
   if(tab==='Gifts'){
     const keys=s.actor==='zeus'?['storm','crown','bolt']:[s.actor];
     body='<p>Each new chapter gives three renown. Win games, answer calls and find secrets to earn more. Use your gift with H or the gold button.</p>';
     for(const key of keys){
       const n=d.skills[key]||0,levels=paths[key];if(!levels)continue;
       const active=key===giftKey(s);
       body+=card(({storm:'Storm',crown:'Sovereignty',bolt:'Lightning'})[key]||window.CronusStory.figures[s.actor].name,
       levels.map((v,i)=>i<n?'<b>◆ '+v+'</b>':'◇ '+v).join(' · ')+'<br>'+lore[key],
       (n<levels.length?button('train-'+key,'Learn '+levels[n]+' · 1',renown(s)<1):'')+(active&&n?' <small>Equipped</small>':n?button('equip-'+key,'Equip'):''));
     }
   }
   if(tab==='Games'){
     const near=spots.some(p=>p.id==='games'&&distance(p,s)<2.75);
     body='<p>Three different wreaths earn a sail. Five earn a bronze prow. Win during the festival for six extra silver.</p>'+(near?'':walk('games','Go to the stadium'));
     body+='<div class="lg-grid">'+games.map(([name,opponent,rule],i)=>{
       const lock=i===6&&!d.gear.cart?'Need a chariot':i===7&&!game.boat()?'Repair the skiff':'';
       return card(name+(d.wins[i]?' · ◆ '+d.wins[i]:''),opponent+' · '+rule+(d.records[i]?' Best '+d.records[i]+'.':''),button('play-g'+i,lock||(near?'Compete':'Go to stadium'),!!lock||s.encounter));
     }).join('')+'</div>';
   }
   if(tab==='Duels'){
     body='<p>Tap Strike just before impact to parry. Dodge at the last instant, jump a shock wave or use the tactics below. Each attack can earn one point of Valor. At ◆◆ tap Finisher or press E to stagger your foe and strike through their guard. Face Cronus as Zeus after a brother opens his guard.</p>'+
       '<p>Counter twice for silver rank. Win with two counters and no wounds for gold. Your rank pays extra silver. Each keepsake works for the rest of this story.</p>';
     for(const [id,[name,benefit]] of Object.entries(trophies)){
       const record=d.trophies?.[id];
       const rank=!record?'Unclaimed':!record.rank?'Kept from an earlier victory':
         ['','Bronze','Silver','Gold'][record.rank]+' · '+record.wins+' won · Best '+record.best+' counters';
       body+=card(({ouranos:'Ouranos',boar:'Bronze Boar',kronos:'Cronus',typhon:'Typhon'})[id]+' · '+rank,
         technique[id]+'<br><b>'+(record?'◆ ':'◇ ')+name+'</b> · '+benefit);
     }
   }
   if(tab==='Travel'){
     body=card('Bay mare','Bring barley or provisions to the meadow. Riding speeds up travel.',d.gear.horse?button('ride-horse','Ride')+(d.gear.cart?button('ride-cart','Drive'):'')+(d.ride?button('ride-','Dismount'):''):walk('stable','Find her'));
     const notes=['Faster rides and chariot racing','More speed at sea and in races','Faster sailing and two more hearts at sea','Longer, stronger attacks at sea'];
     Object.entries(fittings).forEach(([id,[name,cost]],i)=>{body+=card(name,notes[i],d.gear[id]?'<small>Fitted</small>':button('buy-'+id,'Buy · '+cost+' silver',s.inventory.silver<cost||id==='cart'&&!d.gear.horse));});
     body+='<h3>Beyond the chart</h3><p>Search open water between Crete and the cove, either side of the western isle, and south of the lamps. Sail close to a silhouette and interact.</p>';
     if(d.rescues.merchant)for(const p of spots.filter(p=>p.id.startsWith('v')))body+=walk(p.id,p.name);
   }
   if(tab==='Secrets')body='<p>'+clockName(d.t)+' · Look for a gold star when the moment is right.</p>'+secrets.map(([name,tip],i)=>card((d.secrets[i]?'◆ ':'◇ ')+name,tip,!d.secrets[i]&&spots.some(p=>p.id==='s'+i)?walk('s'+i):'')).join('');
   if(tab==='Pottery'){
     body='<div class="vase-page"><div><canvas width="1160" height="1568" aria-label="Your painted journey"></canvas>'+button('save','Save PNG')+'</div><div><h3>Painted chapters</h3><p>Touch a band to revisit its story. Stars mark your wreaths.</p>';
     window.CronusStory.chapters.slice(0,s.chapter+1).forEach((ch,i)=>body+=button('chapter-'+i,ch.title));
     body+='<p>'+Object.keys(d.foes).map(f=>safe(f==='kronos'?'Cronus':f)).join(' · ')+'</p><p>'+Object.entries(s.deeds.answers).map(([k,v])=>safe(k+' · '+v)).join('<br>')+'</p></div></div>';
     body+='<h3>City foundations</h3><p>'+(Object.values(players.active().towns).map(t=>safe(t.name)+' · '+(t.sites?.length||0)+' buildings').join('<br>')||'Complete the story to begin a kingdom.')+'</p>';
     body+='<h3>Island memories</h3>'+d.entries.map(([j,str])=>'<p>◆ '+(j+1)+' · '+safe(str)+'</p>').join('');
   }
   show('legends','<small class="panel-kicker">'+renown(s)+' renown · '+(s.inventory.silver||0)+' silver</small><h2 id="panel-title">Legends</h2><div class="lg-tabs">'+tabs.map(t=>button('page-'+t,t,t===tab)).join('')+'</div><section class="lg-body">'+body+'</section>');
   panel.scrollTop=0;
   if(tab==='Pottery'){
     const vase=panel.querySelector('canvas');
     pottery(vase,s,players.active());
     vase.onclick=e=>{
       const r=vase.getBoundingClientRect(),j=Math.floor(((e.clientY-r.top)/r.height*784-188)/48);
       if(j>=0&&j<=s.chapter)codex(j);
     };
   }
   for(const b of panel.querySelectorAll('[data-legend]'))b.onclick=()=>{
     const [k,id]=b.dataset.legend.split('-');
     if(k==='page')return open(id);
     if(k==='walk'||k==='play'&&(!spots.some(p=>p.id==='games'&&distance(p,s)<2.75)))return dismiss(()=>game.legend('walk',k==='play'?'games':id));
     if(k==='play')return trial(id);
     if(k==='chapter')return codex(Number(id));
     if(k==='save'){
       const a=document.createElement('a');a.href=panel.querySelector('canvas').toDataURL('image/png');a.download='Cronus-amphora.png';a.click();return;
     }
     if(game.legend(k,id)){cue('relic');open(tab);}
   };
 }
 return {open,trial};
}
