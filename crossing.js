import {act as actOnDeck,battle,tick,lift,phases,forgePhases,hint} from './breaker.js?v=20261228-guardian1';
import {dragon,foam,oval,path,crest,tail,spray} from './dragon.js?v=20261228-guardian1';
import {zeus,spear} from './fighters.js?v=20261228-guardian1';
import {smithBattle} from './smith.js?v=20261228-guardian1';

const {PI,sin,cos}=Math,ink='#21191c',gold='#e1a156',cream='#ffdf9c',red='#bc452a';
const clamp=n=>Math.max(0,Math.min(1,n));
function sea(c,t,y,amp,w,speed,color,line){
 const at=x=>y+amp*(sin(x/w+t*speed)+.35*sin(2.1*x/w+t*speed*1.7));
 c.beginPath();c.moveTo(-12,540);
 for(let x=-12;x<=1012;x+=5)c.lineTo(x,at(x));
 c.lineTo(1012,540);c.fillStyle=color;c.fill();c.strokeStyle=line;c.lineWidth=2.3;c.stroke();
 for(let i=0;i<21;i++){
   const x=((i*217+1200-(t*speed*w)%1200)%1200)-90,v=at(x)+7+i%3*7;
   c.beginPath();c.moveTo(x,v);c.quadraticCurveTo(x+15,v-3,x+26+i%6*4,v+1);
   c.strokeStyle=line;c.lineWidth=1.4;c.stroke();
 }
}
function coast(c,t,phase){
 const sky=c.createLinearGradient(0,0,0,264);
 sky.addColorStop(0,['#9a4335','#604348','#212638'][phase]);sky.addColorStop(1,['#ffd08a','#f6aa69','#dd7250'][phase]);
 c.fillStyle=sky;c.fillRect(0,0,1000,510);
 c.save();c.translate(315,147+phase*25);
 for(let i=0;i<34;i++){
   c.rotate(PI/17);
   path(c,'M-3 -81L0 -104 3 -81Z','#fbd98b85',null);
 }
 oval(c,0,0,74,74,cream);
 c.restore();
 for(let i=0;i<6;i++){
   const x=((i*389+1470-t*9%1470)%1470)-380;
   c.save();c.translate(x,25+(i*67)%139);c.scale(.65+i*.1,.8);
   path(c,'M0 26 Q36 17 64 20 Q76 4 114 16 Q152 -16 187 9 Q227 3 234 18 Q291 16 325 26Z','#4b34464d',null);
   path(c,'M53 31H234M218 35H291',null,'#ffd5a666',2);c.restore();
 }
 for(let i=0;i<3;i++){
   const x=((i*535+1890-t*17%1605)%1605)-510;
   c.save();c.translate(x,243);
   path(c,'M-70 16 Q0 -28 86 -45 L111 -57 200 -59 Q239 -54 284 -20 L345 -41 403 -23 457 -21 502 0 590 12Z','#65434a',null);
   if(i===1){
     path(c,'M111 -58L111 -65H215V-58Z M107 -98L163 -120 218 -98V-91H107Z',ink);
     c.fillStyle=ink;for(let j=0;j<8;j++)c.fillRect(116+13*j,-93,7,31);
   }
   for(let j=0;j<9;j++)oval(c,222+j*5,-47+j*2,4,11+(j*17%21),'#65434a');
   c.restore();
 }
 c.fillStyle='#538783';c.fillRect(0,245,1000,242);
 for(let i=0;i<80;i++){
   const x=((i*171+1160-t*49%1160)%1160)-100;
   c.fillStyle=x>235&&x<395?'#fac37d':'#9bb9a3';c.fillRect(x,250+(i*19)%72,12+i%9*5,1.6);
 }
 sea(c,t,311,6,34,2.1,'#296867','#97b9a3');
 sea(c,t,360,10,58,2.8,'#195052','#6ca699');
}
function hull(c,t){
 const p=(d,f,stroke=ink,w=3)=>path(c,d,f,stroke,w);
 // Painted steering oar, mast, furled sail and gunwales.
 p('M-199 0L-274 95 -250 86 -190 1Z',gold);
 p('M-102 3L-98 -246 -94 -252 -88 0Z','#71412d');
 p('M-95 -236L-225 -4 M-94 -237L186 -2 M-94 -239L-147 -177 M-94 -239L29 -177',null,ink,2.5);
 p('M-97 -241Q-146 '+(-259+6*sin(5*t))+' -193 -230L-162 -227 -174 -213Q-126 -233 -97 -217Z',red,ink,2);
 p('M-176 -183H53L50 -175 -179 -176Z',gold);
 p('M-168 -171 Q-120 -148 39 -171 L34 -185 Q-75 -198 -165 -186Z','#e5ae6c');
 for(let i=-151;i<=35;i+=30)p('M'+i+' -188l3 23',null,'#57322a',4);
 p('M-213 -5 Q-242 -11 -248 -57 Q-265 -42 -256 -12 C-216 84 -153 74 124 75 Q201 77 241 51L285 43 242 34 263 -33 221 -9 196 -4Z',ink,gold,4);
 p('M-231 7Q-145 39 230 8L214 38Q-84 65 -213 31Z',red);
 p('M-224 14Q-132 43 227 16 M-183 49Q-3 80 186 49',null,gold,3);
 for(let j=-174;j<146;j+=31){
   c.save();c.translate(j,28-j*j*.00023);p('M0 0L23 0 23 12 6 12 6 6 16 6',null,cream,2.6);c.restore();
 }
 p('M160 30Q192 1 220 20Q197 47 160 30Z',cream);oval(c,193,24,9,10,ink);oval(c,190,21,3,3,cream);
 p('M-227 -8H222L216 4H-225Z',gold);
}
function paint(c,b,gear,reduced){
 if(b.forge)return smithBattle(c,b,gear,reduced);
 const t=b.time,phase=b.phase,open=b.mode==='open'||b.mode==='throw',f=clamp(1-b.left/b.duration);
 const dive=b.mode==='dive'?sin(f*PI):b.mode==='rise'?.78*(1-f):b.mode==='won'?1:0;
 const warning=b.mode==='warn',impact=b.mode==='impact',bite=b.attack==='bite';
 const roll=reduced?.28:1;
 const surge=(b.attack==='wave'&&impact?sin(PI*f):0);
 const tilt=roll*(.054*sin(t*2.38)+.023*cos(t*3.5)+.064*surge);
 const deck=341+roll*(12*sin(t*2.1)-surge*18);
 const bx=309+roll*7*sin(t*1.7);
 const dx=787+16*sin(t*1.22),dy=392+8*sin(t*2.6);
 const reach=bite?(warning?clamp(1-b.left/.4):impact?clamp(1-f*1.13):0):0;
 const lunging=reach*reach*(3-2*reach);
 c.save();c.lineCap=c.lineJoin='round';
 coast(c,t*(reduced?.28:1),phase);
 c.save();c.translate(dx,dy);
 if(b.mode!=='won')dragon(c,t,dive,open,lunging,bx+b.target+62-dx,deck+b.target*tilt-82-dy,b.attack==='breath'?(warning?f:impact?1-f:0):0);c.restore();
 sea(c,t,398,6,31,3.1,'#0e4144','#92c2aa');
 foam(c,dx+32,391,131,t);
 c.save();c.translate(bx,deck);c.rotate(tilt);hull(c,t);
 if(warning&&(bite||b.attack==='spines')){
   c.save();c.beginPath();c.rect(-215,-205,430,219);c.clip();
   c.fillStyle='#e14c314f';c.fillRect(b.target-90,-158,180,158);
   c.fillStyle='#ff613d';c.fillRect(b.target-90,-8,180,12);
   for(let i=-74;i<90;i+=24)path(c,'M'+(b.target+i-6)+' -23l6 10 6 -10',null,'#ffe28f',3);
   c.restore();
 }
 zeus(c,b,gear);
 if(warning||impact){
   const strike=warning?clamp(1-b.left/.55):1-f;
   if(b.attack==='wave'){
     const front=warning?500-(500-b.x)*f:b.x-(b.x+435)*f;
     crest(c,t,front,49+53*strike);
   }
   if(b.attack==='tail'){
     const front=warning?464-(464-b.x)*f:b.x-(b.x+382)*f;
     tail(c,t,Math.min(1,strike*1.75),front);
     foam(c,front,39,61,t*2);
   }
   if(b.attack==='spines'){
     for(let i=-1;i<=1;i++){
       const x=b.target+i*66;
       const u=warning?404+(x-404)*f:x;
       const y=warning?-176+166*f-147*sin(f*PI):65*f;
       c.save();c.translate(u,y);c.rotate(warning?-1.7*(1-f):0);
       path(c,'M0 8L-8 -28 -17 -42 0 -35 14 -50 8 -22Z',red,cream,2);
       c.restore();
     }
   }
   if(impact&&(bite||b.attack==='spines'))foam(c,b.target,1,93,t*2);
   if(b.attack==='breath'){
     const x=dx+14*sin(t*1.73)-158-bx;
     spray(c,t,x,dy-199-deck-tilt*x,impact?1-f*f:clamp((f-.44)/.56));
   }
 }
 c.restore();
 if(b.mode==='throw'){
   const sx=bx+b.shot,sy=deck-60-b.from+b.shot*tilt;
   const tx=dx-58+14*sin(t*1.73),ty=dy-188;
   spear(c,sx+(tx-sx)*f,sy+(ty-sy)*f-sin(f*PI)*48,Math.atan2(ty-sy-145*cos(f*PI),tx-sx));
 }
 sea(c,t,426,12,54,3.6,'#176062','#c0d6b1');sea(c,t,468,10,36,4.1,'#12383f','#4f9791');
 foam(c,bx+220,405,77,t*2);
 if(b.hit>0){c.fillStyle='rgba(207,44,13,'+b.hit*.43+')';c.fillRect(0,0,1000,500);}
 c.restore();
}

const names=['I','II','III'];
function command(b){
 if(b.forge){
   switch(b.mode){
   case 'ready':return 'Brontes  ·  “Show me you can wield the storm without breaking it.”';
   case 'rise':return names[b.phase]+'  ·  '+forgePhases[b.phase];
   case 'warn':
     if(b.attack==='slam')return hint(b)?'Hammer falling  ·  Run off the red tiles':'Stay clear of the hammer';
     if(b.attack==='quake')return b.left>.52?'The ground cracks  ·  Wait':'Jump now!';
     if(b.attack==='ingot')return b.parried?'Turn it back!':b.attempt?'Too soon!':b.left>.42?'Hot billet  ·  Wait for gold':'Parry now  ·  Space';
     return 'Long sweep  ·  Hold duck';
   case 'impact':return b.missed?'Struck!':b.index+1<b.sequence.length?'Another blow follows':'Ready your hammer';
   case 'open':return 'Shield exposed  ·  Throw now!';
   case 'throw':return 'Strike the bronze eye!';
   case 'dive':return 'Follow him to the next furnace';
   case 'lost':return 'Brontes  ·  “Watch my wrist. I turn it before I strike.”';
   case 'won':return 'Brontes  ·  “Take my hammer, Zeus. We have work to do.”';
   }
 }
 switch(b.mode){
 case 'ready':return 'Brontes needs a scale to hold the lightning. Take the ship’s spear.';
 case 'rise':return names[b.phase]+'  ·  '+phases[b.phase]+(b.phase===2?'   •   Dodge the whole sequence':'');
 case 'warn':
   if(b.attack==='bite')return Math.abs(b.x-b.target)>90?'Bite  ·  Hold clear of the red planks':'Bite  ·  Run off the red planks';
   if(b.attack==='spines')return hint(b)?'Spines  ·  Run off the red planks':'Stay clear of the spines';
   if(b.attack==='tail')return b.left>.52?'Tail sweep  ·  Wait':'Jump now!';
   if(b.attack==='wave')return b.left>.52?'Wave  ·  Wait for the crest':lift(b)>62?'Wave  ·  Above the crest':'Jump now!';
   return 'Scalding spray  ·  Hold duck';
 case 'impact':return b.missed?'Hull struck  ·  Watch the next attack':b.index+1<b.sequence.length?'Clear  ·  Another attack follows':'Clear  ·  Ready your spear';
 case 'open':return 'Golden throat  ·  Throw now!';
 case 'throw':return 'Spear away';
 case 'dive':return 'Watch the wake';
 case 'lost':return 'Swept overboard  ·  Your brothers bring you back to the channel.';
 case 'won':return 'Dragon scale, star bronze, flint and 6 silver  ·  Sail west to Brontes.';
 }
}
import * as hound from './hound.js?v=20261228-guardian1';
import {paint as underworld} from './underworld.js?v=20261228-guardian1';

let running=null;
export const atSea=()=>!!running;
export function seaFrame(dt){running?.(dt);}
export function startCrossing(stage,s,cue,award,leave,forge=false,gate=null){
 if(running)return;
 const dialog=document.createElement('dialog');
 dialog.id='crossing';dialog.setAttribute('aria-label','Zeus and the dragon of the western channel');
 dialog.innerHTML=`<header>
 <div><span>Zeus <b></b></span><meter min="0" aria-label="Zeus health"></meter></div>
 <button data-pause aria-label="Pause crossing">Ⅱ</button>
 <div><span>Sea dragon <b></b></span><meter min="0" aria-label="Dragon health"></meter></div></header>
 <div class="marine"><canvas width="1500" height="720" aria-label="The skiff in the western channel"></canvas></div>
 <div class="orders"><strong role="status"></strong><i></i></div>
 <footer>
 <div class="brief"><p></p><button data-start></button> <button data-retreat>Withdraw</button></div>
 <div class="helm"><button data-key="left" aria-label="Run left">◀ <kbd>A</kbd></button><button data-key="right" aria-label="Run right">▶ <kbd>D</kbd></button>
 <button data-key="duck">Duck <kbd>S</kbd></button><button data-key="jump">Jump <kbd>Q</kbd></button><button data-key="throw">Throw <kbd>Space</kbd></button></div>
 </footer>`;
 if(forge){
   dialog.setAttribute('aria-label','Brontes · Trial of the hammer');
   dialog.querySelector('[data-pause]').setAttribute('aria-label','Pause trial');
   dialog.querySelector('canvas').setAttribute('aria-label','Zeus faces Brontes on the furnace road');
   dialog.querySelector('header div:last-child span').firstChild.data='Brontes ';
   dialog.querySelector('meter:last-of-type[aria-label="Dragon health"]').setAttribute('aria-label','Brontes’ guard');
 }
 if(gate){
   dialog.setAttribute('aria-label','Persephone and Cerberus');
   dialog.querySelector('canvas').setAttribute('aria-label','The road through the Bronze Gates');
   dialog.querySelector('[data-pause]').setAttribute('aria-label','Pause battle');
   dialog.querySelector('header div span').firstChild.data='Persephone ';
   dialog.querySelector('header div:last-child span').firstChild.data='Lantern ';
   dialog.querySelector('meter').setAttribute('aria-label','Persephone health');
   dialog.querySelector('header div:last-child meter').setAttribute('aria-label','Lantern light');
   dialog.dataset.gate='true';
 }
 stage.append(dialog);
 const el=q=>dialog.querySelector(q),c=el('canvas').getContext('2d');
 c.scale(1.5,1.5);
 const gear=s.inventory;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const ctrl=new AbortController();
 const on=(o,type,fn)=>o.addEventListener(type,fn,{capture:true,signal:ctrl.signal});
 const fresh=phase=>gate?hound.trial(s.difficulty,gate.echo,phase):battle(s.difficulty,forge);
 const act=gate?hound.action:actOnDeck;
 let b=fresh(gate?.phase),paused=false,keys={},idle=0;
 const meters=dialog.querySelectorAll('meter'),labels=dialog.querySelectorAll('b');
 const start=el('[data-start]'),withdraw=el('[data-retreat]'),pause=el('[data-pause]');
 const waiting=()=>paused||['ready','lost','won'].includes(b.mode);
 function close(){
   ctrl.abort();running=null;dialog.close();dialog.remove();leave();stage.focus({preventScroll:true});
 }
 function launch(){
   if(b.mode==='won')return close();
   if(b.mode==='lost')b=fresh(b.phase);
   paused=false;keys={};act(b,'start');dialog.focus({preventScroll:true});draw(0);
 }
 function toggle(){
   if(paused){launch();return;}
   if(waiting()){if(b.mode==='won')close();return;}
   paused=true;keys={};draw(0);start.focus({preventScroll:true});
 }
 function press(key,value){
   if(waiting())return;
   keys[key]=value;
   if(value&&act(b,key)&&key==='throw')cue(gate&&b.bloom>.99?'relic':'duel-swing');
 }
 function draw(dt){
   const old=b.mode;
   if(gate){
     if(!paused)hound.tick(b,dt,keys,cue,gate.checkpoint);
     gate.score(b.phase,waiting()||b.mode==='dawn');
   }else if(!paused)tick(b,dt,keys,cue);
   if(old!=='won'&&b.mode==='won')award();
   if(old!==b.mode&&waiting())keys={};
   idle+=dt;
   const frame=b.mode==='ready'?{...b,time:idle}:b;
   if(gate)underworld(c,frame,reduced);else paint(c,frame,gear,reduced);
   const order=paused?'Paused':gate?hound.order(b):command(b);
   if(el('strong').textContent!==order)el('strong').textContent=order;
   dialog.dataset.mode=paused?'paused':b.mode;dialog.dataset.attack=b.attack||'';
   dialog.dataset.phase=b.phase+1;
   const fraction=gate?(b.attack?clamp(b.left/b.lead):0):['warn','open'].includes(b.mode)?clamp(b.left/b.duration):0;
   el('.orders i').style.transform='scaleX('+fraction+')';
   for(const [i,a] of [[0,b.life],[1,gate?Math.ceil(b.lamp):b.hp]]){
     const max=i?(gate?100:b.max):b.health;
     if(meters[i].max!==max||meters[i].value!==a){
       meters[i].max=max;meters[i].value=a;
       labels[i].textContent=gate&&i?['I','II','III','IV'][b.phase]+' · '+a+'%':i?names[b.phase]+'  ·  '+a+'/'+max:a+'/'+max;
     }
   }
   const wait=waiting();
   el('.brief').hidden=!wait;el('.helm').hidden=wait;pause.disabled=wait;
   if(wait){
     const text=gate?(paused?'The road will wait. Withdraw to return to the gates.':b.mode==='won'?(gate.echo?'Two obsidian shards for each kingdom.':'Bloom · Guardian statue · Three obsidian shards for each kingdom.'):b.mode==='lost'?'Retry from this phase with full health and light.':gate.echo?'Rematch · Faster pursuit, six chains. Win two obsidian shards.':'Run right and jump the gaps. Duck venom, leap bites and flash the lantern against roars.'):forge?(paused?'Brontes lowers his hammer.':b.mode==='won'?'Now set the dragon scale in the bronze.':b.mode==='lost'?'Leap the cracks, duck the sweep and parry only when the billet glows.':'Dodge his blows, then throw your hand hammer at the bronze shield.'):paused?'Your place on deck is safe.':b.mode==='lost'?'Dodge the entire attack before throwing.':b.mode==='won'?'The scale is safe in your satchel.':'Run along the deck. Jump waves, duck spray and throw when the throat shines.';
     if(el('p').textContent!==text)el('p').textContent=text;
     const label=paused?'Resume':gate?(b.mode==='lost'?'Retry phase':b.mode==='won'?(gate.echo?'Return to the gates':'Into daylight'):b.phase?'Resume phase':'Face Cerberus'):b.mode==='lost'?'Try again':b.mode==='won'?(forge?'To the anvil':'Sail on'):(forge?'Begin trial':'Take the deck');
     if(start.textContent!==label)start.textContent=label;
     withdraw.hidden=b.mode==='won';
     if(old!==b.mode)start.focus({preventScroll:true});
   }
   for(const btn of dialog.querySelectorAll('[data-key]')){
     const k=btn.dataset.key;
     if(gate)btn.hidden=b.phase===2&&!['jump','duck'].includes(k);
     btn.classList.toggle('lit',gate?(hound.guide(b)===k||k==='right'&&b.mode==='run'&&b.phase===0):hint(b)===k);
     if(k==='throw'){
        const verb=gate?(b.phase===3&&b.root&&(!b.attack||b.hit)?'Bloom ':'Flash '):b.mode==='warn'&&b.attack==='ingot'?'Parry ':'Throw ';
        if(btn.firstChild.data!==verb)btn.firstChild.data=verb;
      }
     btn.classList.toggle('held',!!keys[k]);
   }
 }
 running=draw;
 start.onclick=launch;withdraw.onclick=close;pause.onclick=toggle;
 on(dialog,'cancel',e=>{e.preventDefault();toggle();});
 on(window,'blur',e=>{if(e.target===window&&!waiting())toggle();});
 on(document,'visibilitychange',()=>{if(document.hidden&&!waiting())toggle();});
 for(const btn of dialog.querySelectorAll('[data-key]')){
   const key=btn.dataset.key;
   on(btn,'pointerdown',e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);press(key,true);});
   for(const ev of ['pointerup','pointercancel','lostpointercapture'])on(btn,ev,()=>press(key,false));
   on(btn,'click',e=>{if(!e.detail){press(key,true);press(key,false);}});
 }
 const codes={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyQ:'jump',KeyW:'jump',ArrowUp:'jump',KeyS:'duck',ArrowDown:'duck',KeyE:'throw',Space:'throw'};
 for(const ev of ['keydown','keyup'])on(window,ev,e=>{
   if(e.ctrlKey||e.metaKey||e.altKey||e.code==='Tab')return;
   e.stopImmediatePropagation();
   if(waiting()&&document.activeElement===withdraw&&['Space','Enter'].includes(e.code))return;
   e.preventDefault();const down=ev==='keydown';
   if(e.repeat)return;
   if(e.code==='Escape'||e.code==='KeyP'){if(down)toggle();return;}
   if(waiting()){if(down&&['Space','KeyE','Enter'].includes(e.code))launch();return;}
   if(gate&&e.code==='KeyV')return press('throw',down);
   if(codes[e.code])press(codes[e.code],down);
 });
 dialog.showModal();draw(0);start.focus({preventScroll:true});
}
