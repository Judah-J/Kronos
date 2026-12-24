import {act,battle,tick,lift,phases} from './breaker.js?v=20261224-strait1';
import {dragon,foam,oval,path} from './dragon.js?v=20261224-strait1';
import {appearance,portrait} from './figures.js?v=20261224-strait1';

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
function spear(c,x,y,angle){
 c.save();c.translate(x,y);c.rotate(angle);
 path(c,'M-62 -2H42V2H-62Z',gold,ink,1.8);
 path(c,'M35 0L42 -7 65 0 42 7Z',cream,ink,2);
 c.restore();
}
function paint(c,b,frames,reduced){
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
 if(b.mode!=='won')dragon(c,t,dive,open,lunging,bx+b.target+62-dx,deck+b.target*tilt-82-dy);c.restore();
 sea(c,t,398,6,31,3.1,'#0e4144','#92c2aa');
 foam(c,dx+32,391,131,t);
 c.save();c.translate(bx,deck);c.rotate(tilt);hull(c,t);
 if(warning&&bite){
   c.save();c.beginPath();c.rect(-215,-205,430,219);c.clip();
   c.fillStyle='#e14c314f';c.fillRect(b.target-90,-158,180,158);
   c.fillStyle='#ff613d';c.fillRect(b.target-90,-8,180,12);
   for(let i=-74;i<90;i+=24)path(c,'M'+(b.target+i-6)+' -23l6 10 6 -10',null,'#ffe28f',3);
   c.restore();
 }
 const h=lift(b),stride=b.walking?Math.floor(b.walk/14)%8:b.jump?2:0;
 c.save();c.translate(b.x,-6-h);
 if(b.hit>0)c.globalAlpha=.48;
 if(b.duck)c.scale(1.15,.51);
 if(b.mode==='throw')c.rotate(.12*sin(f*PI));
 const frame=frames[stride];
 if(frame.naturalWidth)c.drawImage(frame,-47,-111,94,116);
 if(b.mode!=='throw')spear(c,15,-58,open?-.26:-.98);
 c.restore();
 if(warning&&b.attack==='wave'||impact&&b.attack==='wave'){
   c.save();c.translate(warning?525-f*281:244-f*580,-6);
   if(warning){
     c.fillStyle='#d4f6c56b';c.fillRect(-738,-5,494,8);
   }
   path(c,'M112 61 Q40 53 29 -42 Q7 -139 -63 -91 Q-95 -66 -60 -49 Q-34 -43 -38 -62 Q-36 -88 -20 -67 Q-4 -14 -104 46Z','#2e8e8d',cream,4);
   path(c,'M-20 -100Q20 -85 18 -49Q15 -4 56 25 M-44 31Q0 11 0 -26',null,'#98d4be',4);c.restore();
 }
 if(impact&&bite){
   c.save();c.translate(b.target,0);c.scale(.9,.22+sin(f*PI)*.34);
   path(c,'M-95 49L-92 -98 -67 -51 -52 -115 -27 -52 -5 -139 17 -50 38 -120 63 -44 89 -98 95 50Z','#3d9796cc',cream,4);c.restore();
 }
 if((warning||impact)&&b.attack==='breath'){
   c.save();c.translate(323,-87);
   const mouthX=dx+14*sin(t*1.73)-155-bx-323,mouthY=dy-200-deck+87-tilt*323;
   path(c,'M'+mouthX+' '+mouthY+' Q-5 -18 -144 -4 Q-44 26 '+mouthX+' '+mouthY+'Z',impact?'#ffa745':'#9c4935',cream,2);
   path(c,'M0 0Q-68 -25 -130 0L-114 -8 -104 4 -90 -18 -48 -13Z',cream,red);
   c.fillStyle=impact?'#ffb95d':'#f05d3588';c.fillRect(-538,-19,582,impact?40:5);
   if(impact)for(let i=0;i<13;i++)oval(c,-520+45*i,sin(20*t+i)*8,34,10,cream);
   c.restore();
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
 switch(b.mode){
 case 'ready':return 'Brontes needs a scale to hold the lightning. Take the ship’s spear.';
 case 'rise':return names[b.phase]+'  ·  '+phases[b.phase]+(b.phase===2?'   •   Dodge the whole sequence':'');
 case 'warn':
   if(b.attack==='bite')return Math.abs(b.x-b.target)>90?'Bite  ·  Hold clear of the red planks':'Bite  ·  Run off the red planks';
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
let running=null;
export const atSea=()=>!!running;
export function seaFrame(dt){running?.(dt);}
export function startCrossing(stage,s,cue,award,leave){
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
 stage.append(dialog);
 const el=q=>dialog.querySelector(q),c=el('canvas').getContext('2d');
 c.scale(1.5,1.5);
 const frames=Array.from({length:8},(_,i)=>{
   const img=new Image();img.src=portrait(appearance('zeus',s,true)+'-step-'+i);return img;
 });
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const ctrl=new AbortController();
 const on=(o,type,fn)=>o.addEventListener(type,fn,{capture:true,signal:ctrl.signal});
 let b=battle(s.difficulty),paused=false,keys={},idle=0;
 const meters=dialog.querySelectorAll('meter'),labels=dialog.querySelectorAll('b');
 const start=el('[data-start]'),withdraw=el('[data-retreat]'),pause=el('[data-pause]');
 const waiting=()=>paused||['ready','lost','won'].includes(b.mode);
 function close(){
   ctrl.abort();running=null;dialog.close();dialog.remove();leave();stage.focus({preventScroll:true});
 }
 function launch(){
   if(b.mode==='won')return close();
   if(b.mode==='lost')b=battle(s.difficulty);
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
   if(value&&act(b,key)&&key==='throw')cue('duel-swing');
 }
 function draw(dt){
   const old=b.mode;
   if(!paused)tick(b,dt,keys,cue);
   if(old!=='won'&&b.mode==='won')award();
   if(old!==b.mode&&waiting())keys={};
   idle+=dt;
   paint(c,b.mode==='ready'?{...b,time:idle}:b,frames,reduced);
   const order=paused?'Crossing paused':command(b);
   if(el('strong').textContent!==order)el('strong').textContent=order;
   dialog.dataset.mode=paused?'paused':b.mode;dialog.dataset.attack=b.attack||'';
   dialog.dataset.phase=b.phase+1;
   const fraction=['warn','open'].includes(b.mode)?clamp(b.left/b.duration):0;
   el('.orders i').style.transform='scaleX('+fraction+')';
   for(const [i,a] of [[0,b.life],[1,b.hp]]){
     const max=i?b.max:b.health;
     if(meters[i].max!==max||meters[i].value!==a){
       meters[i].max=max;meters[i].value=a;
       labels[i].textContent=i?names[b.phase]+'  ·  '+a+'/'+max:a+'/'+max;
     }
   }
   const wait=waiting();
   el('.brief').hidden=!wait;el('.helm').hidden=wait;pause.disabled=wait;
   if(wait){
     const text=paused?'Your place on deck is safe.':b.mode==='lost'?'Dodge the entire attack before throwing.':b.mode==='won'?'The scale is safe in your satchel.':'Run along the deck. Jump waves, duck spray and throw when the throat shines.';
     if(el('p').textContent!==text)el('p').textContent=text;
     const label=paused?'Resume':b.mode==='lost'?'Try again':b.mode==='won'?'Sail on':'Take the deck';
     if(start.textContent!==label)start.textContent=label;
     withdraw.hidden=b.mode==='won';
     if(old!==b.mode)start.focus({preventScroll:true});
   }
   for(const btn of dialog.querySelectorAll('[data-key]')){
     const k=btn.dataset.key;
     btn.classList.toggle('lit',b.mode==='open'&&k==='throw'||b.mode==='warn'&&
       (b.attack==='wave'&&b.left<=.52&&k==='jump'||b.attack==='breath'&&k==='duck'||b.attack==='bite'&&Math.abs(b.x-b.target)<=90&&k===(b.target>0?'left':'right')));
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
   if(codes[e.code])press(codes[e.code],down);
 });
 dialog.showModal();draw(0);start.focus({preventScroll:true});
}
