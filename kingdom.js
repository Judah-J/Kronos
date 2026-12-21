import {assembly,vote} from './council.js?v=20261221-legend1';
import {muster,strength,recruit} from './watch.js?v=20261221-legend1';
import {plans,names,supplies,here,resource,key,inland,capacity,rank,has,extra,fireCost,allowed,missing,readyAt,irrigated,milestone,snap,village,fresh,restore} from './polis.js?v=20261221-legend1';
import {painter,thumbnail,iso} from './polis-art.js?v=20261221-legend1';
const prefix='kronos.kingdom.1.',current='kronos.activeKingdom';
const ident=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,11);
const clean=s=>String(s).replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';');
export function kingdoms({players,cue,icon,leave,victory,canBring,deliver,toggleSound}){
 const root=document.createElement('dialog');
 root.id='realm';root.ariaLabel='Zeus’s kingdom';
 root.innerHTML=`<div id="kr-main" hidden>
 <div class="kr-top"><button data-k="list" title="Kingdoms and backups" id="kr-title"></button>
 <div id="kr-stock"></div><button data-k="audio" aria-label="Sound">${icon('sound')}</button><button data-k="exit">Island</button></div>
 <div class="kr-land">
 <canvas id="kr-view" tabindex="0" aria-label="The High Shore. Tap to walk or gather. Drag to pan. B builds, E interacts and V calls rain."></canvas>
 <button id="kr-goal" data-k="goal"></button>
 <button id="kr-watch" data-k="watch" hidden></button>
 <div class="kr-camera"><button data-k="in" aria-label="Zoom in">+</button><button data-k="out" aria-label="Zoom out">−</button><button data-k="home" aria-label="Find Zeus">${icon('bolt')}</button></div>
 <div id="kr-note" role="status" hidden></div>
 </div>
 <div id="kr-tools"></div>
 </div>
 <section id="kr-menu"><div class="kr-sheet">
 <small>BEYOND THE FEAST &nbsp; ◆ &nbsp; ZEUS</small>
 <h2>Kingdoms of the High Shore</h2>
 <p>Start a settlement or continue building. Kingdoms belong to the active player. Sign in under Saves on the island for automatic sync.</p>
 <div id="kr-list"></div>
 <form id="kr-new"><input maxlength="28" placeholder="New settlement name" aria-label="New settlement name" required><button class="kr-gold">Found kingdom</button></form>
 <div class="kr-row"><button data-k="import">Import a copy</button><button data-k="resume">Resume</button><button data-k="exit">Return to island</button></div>
 <input type="file" id="kr-import" accept=".json,application/json" hidden>
 <p id="kr-msg" role="status"></p></div></section>`;
 document.querySelector('#game').append(root);
 const $=id=>root.querySelector(id),canvas=$('#kr-view'),main=$('#kr-main'),menu=$('#kr-menu'),controls=$('#kr-tools');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),keys=new Set();
 let s,v,m,draw,stored=true,tickSaved=0,view='roam',toast,drag,repeat=0,queue=[],lastHUD='',lastBar='',raf=0,prev=0;
 function note(msg){
   clearTimeout(toast);const n=$('#kr-note');n.hidden=!msg;n.textContent=msg;
   if(msg)toast=setTimeout(()=>n.hidden=true,3100);
 }
 function persist(){
   if(!s)return;
   tickSaved=s.t;
   stored=players.town(s);
 }
 function mark(id){
   try{const key=current+'-'+players.active().id;if(id)sessionStorage.setItem(key,id);else sessionStorage.removeItem(key);}catch{}
 }
 const btn=(id,label,primary=false,off=false)=>`<button data-k="${id}" ${primary?'class="kr-gold"':''} ${off?'disabled':''}>${label}</button>`;
 function profiles(){
   const rows=new Map();
   if(!players.unlocked())return rows;
   for(const [id,data] of Object.entries(players.active().towns)){
     if(/^[a-z0-9-]+$/.test(id))try{rows.set(id,restore(data,id));}catch{}
   }
   return rows;
 }
 function list(){
   persist();cancelAnimationFrame(raf);keys.clear();tap=null;drag=null;menu.hidden=false;main.hidden=true;
   $('#kr-msg').textContent=stored?'': 'Saving unavailable here. Export a copy before leaving.';
   $('[data-k="resume"]').hidden=!s;
   $('#kr-list').innerHTML=Array.from(profiles(),([id,q])=>`<div class="kr-profile">${btn('play-'+id,clean(q.name)+'<span>'+rank(q)+' · '+capacity(q)+' residents · '+q.sites.length+' plots</span>')}${btn('copy-'+id,'Export')}</div>`).join('');
   // Older settlements have no owner. Claim only the one selected on this device.
   try{
     for(let i=0;i<localStorage.length;i++){
       const k=localStorage.key(i);if(!k?.startsWith(prefix))continue;
       const id=k.slice(prefix.length);if(!/^[a-z0-9-]+$/.test(id)||localStorage.getItem('cronus.claim.'+id))continue;
       const q=restore(JSON.parse(localStorage.getItem(k)),id);
       $('#kr-list').insertAdjacentHTML('beforeend','<div class="kr-profile">'+btn('take-'+id,'Claim old settlement · '+clean(q.name))+'</div>');
     }
   }catch{}
   $('#kr-new input').value='';
   ($('#kr-list button')||$('#kr-new input')).focus({preventScroll:true});
 }
 function launch(next){
   s=next;view='roam';lastHUD=lastBar='';queue=[];keys.clear();tap=null;drag=null;
   const deeds=players.active().story?.deeds.legends;
   if(deeds?.rescues.wolf)s.council.hero=true;
   const laurels=Object.keys(deeds?.wins||{}).length;
   if(laurels>s.council.wreaths){
     s.council.gold+=laurels-s.council.wreaths;s.council.wreaths=laurels;
   }
   draw ||=painter(canvas);v=village(s,update,cue,!reduce.matches);m=v.m;
   note('');const gift=victory()&&!s.blessed;
   if(gift){s.blessed=true;s.stock.wood+=3;s.stock.clay+=2;cue('relic');}
   mark(s.id);persist();resume();center();
   if(gift)note('Feast gift · 3 olive wood, 2 clay and the golden sash of Zeus');
   else if(!s.sites.length)note('Tap wood and clay above to gather for your first house.');
 }
 function resume(){
   menu.hidden=true;main.hidden=false;canvas.focus({preventScroll:true});prev=performance.now();
   update();cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);
 }
 function exit(){
   persist();players.sync();cancelAnimationFrame(raf);mark(null);keys.clear();tap=null;s=m=v=null;drag=null;root.close();leave();
 }
 function open(id){
   if(root.open||!players.unlocked())return;
   root.showModal();
   const found=id&&profiles().get(id);
   if(found)launch(found);else list();
 }
 function reload(){
   try{if(!players.unlocked())return false;const id=sessionStorage.getItem(current+'-'+players.active().id);if(id&&profiles().has(id)){open(id);return true;}}catch{}
   return false;
 }
 $('#kr-new').onsubmit=e=>{
   e.preventDefault();const name=$('#kr-new input').value.trim();
   if(!name||[...profiles().values()].some(p=>p.name.toLowerCase()===name.toLowerCase())){$('#kr-msg').textContent='Choose a different settlement name or open the existing kingdom.';return;}
   launch(fresh(name,ident()));
 };
 $('#kr-import').onchange=async e=>{
   const file=e.target.files[0];e.target.value='';if(!file)return;
   try{
     if(file.size>110000)throw Error();
     const save=restore(JSON.parse(await file.text()),ident());
     if(!root.open||menu.hidden)return;
     const all=[...profiles().values()].map(p=>p.name.toLowerCase());
     let i=1,orig=save.name;
     while(all.includes(save.name.toLowerCase()))save.name=orig.slice(0,20)+' '+(++i);
     launch(save);
   }catch{$('#kr-msg').textContent='Choose a valid kingdom backup. Your existing kingdoms are unchanged.';}
 };
 function center(){
   m.cam.follow=true;[m.cam.x,m.cam.y]=iso(s.hero);
 }
 function costs(cost){
   return Object.entries(cost).map(([k,n])=>'<span class="'+(s.stock[k]<n?'kr-need':'')+'">'+n+' '+names[k].toLowerCase()+'</span>').join(' · ');
 }
 function update(msg,save=false){
   if(msg)note(msg);
   if(save)persist();
   if(!s||main.hidden)return;
   const goal=milestone(s),pop=capacity(s),d=s.defense;
   const fight=!!d.foes.length,watch=$('#kr-watch'),seconds=Math.max(0,Math.ceil((fight?d.end:d.due)-s.t));
   watch.hidden=!pop&&!fight&&!d.roster.length;
   watch.classList.toggle('alarm',fight||d.warning);
   const report=fight?'Raid '+d.wave+' · '+d.foes.length+' attackers · '+seconds+'s':d.warning?'Sails sighted · '+seconds+'s to land':'Watch · '+d.roster.length+' guards'+(d.due?' · Raid in '+Math.floor(seconds/60)+'m '+seconds%60+'s':'');
   if(watch.textContent!==report)watch.textContent=report;
   const hud=[...supplies.map(k=>s.stock[k]),goal[1],pop,stored,rank(s),s.blessed].join('|');
   if(lastHUD!==hud){
     $('#kr-title').innerHTML='<strong>'+clean(s.name)+' ▾</strong><span>'+rank(s)+' · '+pop+' '+(pop===1?'resident':'residents')+'</span>';
     $('#kr-stock').innerHTML=supplies.map(k=>`<button data-k="get-${k}" title="${names[k]}" aria-label="${names[k]} ${s.stock[k]}">${icon(k==='tile'?'haft':k)}<b>${s.stock[k]}</b><span>${names[k]}</span></button>`).join('');
     $('#kr-goal').innerHTML='<small>'+(!stored?'SAVE FAILED · EXPORT A COPY':s.blessed?'ZEUS · GOLDEN SHORE':'ZEUS · THE HIGH SHORE')+'</small><strong>'+goal[1]+'</strong>';
     lastHUD=hud;
   }
   const q=m.selection,b=m.build,busy=v.busy(),wait=Math.ceil(s.rain-s.t);
   const bar=[view,view==='council'?Math.floor(s.t):0,hud,fight,d.warning,d.roster.length,d.foes.length,q?.hp,fight&&Math.max(0,Math.ceil(d.bolt-s.t)),q&&key(q),b?.type,b?.move?.serial,m.error,q?.paint,q?.high,q&&Math.max(0,Math.ceil(readyAt(s,q)-s.t)),!!q?.next,has(s,'temple')?Math.max(0,wait):'',s.sites.length,busy,m.job?.active,canBring()?.count].join('|');
   if(bar===lastBar)return;
   lastBar=bar;
   let html='';
   const row=parts=>'<div class="kr-row">'+parts+'</div>';
   const info=(title,words)=>'<div class="kr-info"><strong>'+title+'</strong><span>'+words+'</span></div>';
   const cancel=btn('cancel','Cancel');
   if(view==='council'&&!fight&&!d.warning){
     html=assembly(m,btn);
   }else if(view==='watch'&&!fight){
     html=info('Town watch · '+d.roster.length+' / '+muster(s)+' guards',d.warning?'Follow the red pennants. Villagers are sheltering.':'Walls stop raiders. Gates let residents pass. Each barracks trains three guards for two barley and one wood each.')+
      row(btn('enlist',has(s,'barracks')?'Train guards':'Build barracks',true)+btn('plan-wall','Wall')+btn('plan-gate','Gate')+(d.warning?btn('front','Find landing'):btn('alarm','Signal raid',false,!pop))+btn('cancel','Back'));
   }else if(fight&&!q&&!busy){
     const wait=Math.ceil(d.bolt-s.t);
     html=info('Defend the homes · '+d.roster.filter(a=>a.hp).length+' guards','Tap red shields to rally your soldiers and strike. Space fires at the nearest raider. '+d.injured+' injured.')+
      row(btn('strike',wait>0?'Charging · '+wait+'s':'Lightning',true,wait>0)+btn('front','Find raiders')+btn('home','Zeus')+(has(s,'barracks')?btn('enlist','Recruit'):''));
   }else if(busy)html=info(m.job.active?'Working…':'Zeus is on the way',m.job.active?'Setting hand to the work':'Follow the gold trail')+(!m.job.active?cancel:'');
   else if(b){
     const spec=plans[b.type],need=b.move?'':missing(s,spec.cost);
     html=info((b.move?'Move ':'')+spec.label+(b.move?'':' · '+costs(spec.cost)),m.error||(need?'Gather '+need:'Tap a plot to preview. '+spec.note))+
     row(btn('place',b.move?'Move here':'Build here',true,!!m.error||!!need)+cancel);
   }else if(q){
     const spec=plans[q.type];
     let extraText=spec.note,items='';
     if(view==='recover'){
       html=info('Salvage '+spec.label+'?', 'All construction materials return to your stores.'+(q.type==='house'?' The household will leave.':''))+row(btn('scrap','Salvage',true)+cancel);
     }else{
       if(q.type==='house'){
         if(!q.high){extraText='Upper floor · '+costs(extra);items+=btn('upgrade','Add floor',true);}
         else extraText='Two households live here.';
       }
       if(q.type==='kiln'){
         extraText=q.next?(q.next>s.t?'Firing · '+Math.ceil(q.next-s.t)+'s':'Three tiles ready'):'3 roof tiles · '+costs(fireCost);
         items+=q.next?btn('collect','Collect',true,q.next>s.t):btn('fire','Fire tiles',true);
       }
       if(q.type==='market'){
         extraText='Two barley for four supplies';for(const id of ['wood','flint','clay'])items+=btn(id,names[id]);
       }
       if(['field','olive'].includes(q.type)){
         extraText=(irrigated(s,q)?'Watered · Double yield':'Add a well nearby')+(q.next>s.t?' · '+Math.ceil(q.next-s.t)+'s':'');
         if(q.next<=s.t)items+=btn('collect','Harvest',true);
       }
       if(q.type==='barracks'){
         extraText='Guards · '+d.roster.length+' / '+muster(s)+' · '+costs(recruit);
         items=btn('hire','Recruit',true,muster(s)<=d.roster.length);
       }
       if(strength[q.type]&&q.hp<strength[q.type]){
         extraText='Condition '+q.hp+' / '+strength[q.type];
         items=btn('mend','Repair · 1 flint',true)+items;
       }
       if(['temple','house','well','market','kiln','barracks'].includes(q.type))items+=btn('paint','Repaint');
       html=info(spec.label,extraText)+row((fight?(q.type==='barracks'||strength[q.type]?items:''):items+btn('move','Move')+btn('recover','Salvage'))+btn('cancel','Done'));
     }
   }else if(view==='plans'){
     html='<div class="kr-plans">'+Object.entries(plans).map(([id,p])=>`<button data-k="plan-${id}" aria-disabled="${!allowed(s,id)}"><canvas aria-hidden="true"></canvas><b>${p.label}</b><span>${allowed(s,id)?costs(p.cost):'Needs '+plans[p.requires].label}</span></button>`).join('')+'</div>'+btn('cancel','Back');
   }else if(view==='goal'){
     html=info(goal[1],goal[2])+row((goal[0]?btn(goal[0]==='tile'?'get-tile':'plan-'+goal[0],'Show me',true):'')+btn('cancel','Close'));
   }else if(view==='boat'){
     const delivery=canBring();
     html=info('Supply boat',delivery?'Move these materials from your satchel to this kingdom · '+costs(delivery.items).replaceAll('kr-need',''):'')+row(btn('bring','Deliver',true)+cancel);
   }else{
     html=info('Build as Zeus','Tap land to walk, supplies to gather, or a building to change it. Drag to look around.')+row(btn('plans','Build',true)+btn('near','Gather')+btn('council','Council',false,d.warning)+(canBring()?btn('boat','Supply boat'):'')+(has(s,'temple')?btn('rain',wait>0?'Rain · '+wait+'s':'Call rain',true,wait>0):'')+btn('list','Kingdoms'));
   }
   const offset=controls.querySelector('.kr-plans')?.scrollLeft||0;
   controls.innerHTML=html;
   for(const item of controls.querySelectorAll('canvas'))thumbnail(item,item.parentNode.dataset.k.slice(5));
   if(controls.querySelector('.kr-plans'))controls.querySelector('.kr-plans').scrollLeft=offset;
 }
 function cancel(){
   if(m.job?.active)return;
   queue=[];m.job=null;m.pursue=null;m.trail=[];m.actor.walking=false;view='roam';v.select(null);note('');update();
 }
 function interact(q){
   if(!q)return;
   view='roam';v.inspect(q);
 }
 function act(id){
   if(id==='list'){list();players.sync();return;}
   if(id==='resume'){resume();return;}
   if(id==='exit'){exit();return;}
   if(id==='import'){$('#kr-import').click();return;}
   if(id.startsWith('take-')&&players.unlocked()){
     const old=id.slice(5);
     if(!localStorage.getItem('cronus.claim.'+old)){
       const saved=restore(JSON.parse(localStorage.getItem(prefix+old)),ident());
       launch(saved);if(stored)localStorage.setItem('cronus.claim.'+old,players.active().id);
     }
     return;
   }
   if(id.startsWith('play-')||id.startsWith('copy-')){
      const data=profiles().get(id.slice(5));if(!data)return;
      if(id.startsWith('play-')){if(data.id===s?.id)resume();else launch(data);}
      else{
        const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
        a.download='Cronus-'+data.name.replace(/[^a-z0-9_-]+/gi,'_')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
      }
      return;
   }
   if(!s)return;
   if(id==='audio'){toggleSound();canvas.focus();return;}
   if(id==='home'){center();return;}
   if(id==='in'||id==='out'){m.cam.zoom=Math.min(1.75,Math.max(.36,m.cam.zoom*(id==='in'?1.25:.8)));return;}
   if(id==='cancel'){cancel();return;}
   if(v.busy()){
     if(id.startsWith('get-')&&queue.length<6&&id!=='get-tile'){queue.push(id.slice(4));note('Up next · '+queue.map(k=>names[k]).join(' · '));}
     return;
   }
   if(id==='council'){cancel();view='council';update();return;}
   if(id.startsWith('vote-')){
     if(vote(m,id.slice(5))){lastBar='';update('',true);cue('story');}
     return;
   }
   if(id==='watch'){
     if(s.defense.foes.length){act('front');return;}
     cancel();view='watch';update();return;
   }
   if(id==='front'){
     const loc=s.defense.foes[0]||s.defense.boats[0];if(!loc)return;
     cancel();m.cam.follow=false;[m.cam.x,m.cam.y]=iso(loc);return;
   }
   if(id==='enlist'){
     cancel();const post=s.sites.find(q=>q.type==='barracks');
     if(post){v.select(post);update();}else v.propose('barracks');return;
   }
   if(id==='alarm'){cancel();v.guard.warn();return;}
   if(id==='strike'){cancel();v.guard.strike();update();return;}
   if(id==='plans'||id==='goal'||id==='recover'||id==='boat'){
     if(id!=='recover')cancel();
     view=id;update();return;
   }
   if(id.startsWith('plan-')){const type=id.slice(5);if(allowed(s,type))view='roam';v.propose(type);return;}
   if(id.startsWith('get-')){cancel();v.seek(id.slice(4));return;}
   if(id==='collect'){const q=m.selection;cancel();interact(q);return;}
   if(id==='place'){v.place();return;}
   if(id==='rain'){v.rain();return;}
   if(id==='near'){
     const q=nearby(s);cancel();if(q)interact(q);else note('Give the land a moment to grow back.');return;
   }
   if(id==='bring'){
     const boat=canBring();
     if(boat&&deliver(boat.items)){
       for(const [k,n] of Object.entries(boat.items))s.stock[k]+=n;
       cancel();cue('relic');update('Supplies delivered from your satchel.',true);
     }
     return;
   }
   view='roam';v.work(id);
 }
 controls.addEventListener('wheel',e=>{const strip=controls.querySelector('.kr-plans');if(strip&&e.deltaY){e.preventDefault();strip.scrollLeft+=e.deltaY;}},{passive:false});
 root.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b)act(b.dataset.k);});
 root.addEventListener('cancel',e=>{e.preventDefault();escape();});
 function escape(){
   if(!menu.hidden){if(s)resume();else exit();}
   else if(m.selection||view!=='roam'||v.busy())cancel();
   else list();
 }
 function frame(now){
   const dt=Math.max(0,Math.min(.09,(now-prev)/1000));prev=now;
   if(main.hidden||!root.open)return;
   if(!document.hidden){
     if((tap||keys.size)&&!v.busy()&&s.t>=repeat){
       const key=tap||Array.from(keys).at(-1),dir=moves[key];repeat=s.t+.13;
       const origin=m.build?m.selection:snap(m.trail.at(-1)||s.hero);
       const next={x:origin.x+dir[0],z:origin.z+dir[1]};
       if(m.build){tap=null;if(inland(next)){v.select(next,m.build);update();[m.cam.x,m.cam.y]=iso(next);m.cam.follow=false;}}
       else if(!m.trail.length){tap=null;v.select(null);if(!resource(next)&&!plans[here(s,next)?.type]?.solid)v.go(next);else note('Blocked · Tap to inspect');}
     }
     v.tick(dt);
     if(s.defense.foes.length&&(m.build||view!=='roam'))cancel();
     if(!v.busy()&&queue.length)v.seek(queue.shift());
     if(m.cam.follow){
       const [x,y]=iso(s.hero),a=m.motion?Math.min(1,dt*9):1;
       m.cam.x+=(x-m.cam.x)*a;m.cam.y+=(y-m.cam.y)*a;
     }
     draw.paint(m);
     if(s.t-tickSaved>2)persist();
     if(Math.floor(s.t*5)!==Math.floor((s.t-dt)*5)||m.job)update();
   }
   raf=requestAnimationFrame(frame);
 }
 let tap=null;
 const moves={KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]};
 // Rebuilding the action bar removes focused buttons. Keep shortcuts available
 // while the settlement dialog owns input, even when focus returns to body.
 window.addEventListener('keydown',e=>{
   if(!root.open||main.hidden||!menu.hidden||e.ctrlKey||e.altKey||e.metaKey)return;
   if(e.code==='Escape')return;
   if(moves[e.code]){if(!e.repeat&&!v.busy()){tap=e.code;repeat=0;}keys.add(e.code);e.preventDefault();return;}
   const id={Space:s.defense.foes.length?'strike':null,KeyB:'plans',KeyE:'near',KeyV:'rain',Enter:m.build?'place':null}[e.code];
   if(id&&!e.repeat&&!(e.code==='Enter'&&e.target.matches('button'))){e.preventDefault();act(id);}
 });
 window.addEventListener('keyup',e=>keys.delete(e.code));
 window.addEventListener('blur',()=>{keys.clear();tap=null;persist();});
 window.addEventListener('pagehide',persist);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)persist();});
 canvas.onpointerdown=e=>{
   if(e.button!==0)return;canvas.setPointerCapture(e.pointerId);canvas.focus();
   drag={x:e.clientX,y:e.clientY,cx:m.cam.x,cy:m.cam.y};
 };
 canvas.onpointermove=e=>{
   if(!drag)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(Math.hypot(dx,dy)>6||drag.pan){
     drag.pan=true;m.cam.follow=false;
     m.cam.x=Math.max(-1100,Math.min(1100,drag.cx-dx/draw.scale()));
     m.cam.y=Math.max(-620,Math.min(620,drag.cy-dy/draw.scale()));
   }
 };
 canvas.onpointercancel=()=>drag=null;
 canvas.onpointerup=e=>{
   if(!drag)return;
   const skip=drag.pan;drag=null;if(skip||v.busy())return;
   const r=canvas.getBoundingClientRect(),p=draw.pick(e.clientX-r.left,e.clientY-r.top,!!m.build);
   if(m.build){v.select(p,m.build);update();return;}
   const q=p.role?p:here(s,p)||resource(p);
   cancel();
   if(q)interact(q);
   else if(inland(p))v.go(p);else note('Choose a spot inside the shore.');
 };
 canvas.onwheel=e=>{e.preventDefault();act(e.deltaY>0?'out':'in');};
 return {open,reload,active:()=>root.open};
}
