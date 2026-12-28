import {competition,expedition,order} from './contests.js?v=20261228-guardian1';
import {portrait,appearance} from './figures.js?v=20261228-guardian1';
import {animalPortrait} from './animals.js?v=20261228-guardian1';
import {temples,games,calls} from './legends.js?v=20261228-guardian1';
export const hints=[
 'Work the levers to flood the channel. Drain the floor to lift each pearl.',
 'Take the two gold relics. Sound the horn to stop the bull.',
 'Turn the bronze vanes until each arrow points at its gold mark.',
 'Speak to the shades in order. They remember who came next.',
 'Ride a feather east, or face the gap and jump with the wind.',
 'Collect the gold. Surface by a white air pocket to breathe.',
 'Hit enemies into pillars or over the rim. Reflect a red shot as it closes.',
 'Cut a firebreak at each flame before the fire spreads.',
 'Play the stones in order · low, high, middle, high.'
];
const arrows=['↑','→','↓','←'],ink='#251b1b',gold='#ffdd8b',clay='#ca7346';
const controls={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Space:'act',KeyE:'act',KeyC:'guard'};
export function startTrial({id,s,panel,show,cue,prize,back}){
 const i=Number(id[1]),sport=id[0]==='g',gear=s.deeds.legends.gear;
 const title=({t:temples[i]?.[0],g:games[i]?.[0],s:i===2?'Beneath the waterfall':'The lost hymn',e:calls[i]?.[0],v:['Shell island','The sea serpent','Cave of pearls','Fisher’s isle'][i]})[id[0]];
 const sim=sport?competition(i,gear):expedition(id,gear),{m}=sim;
 const act=sport?['Hurdle','Loose','Throw','Throw','Throw','Punch','Gallop','Row'][i]:['Use','Take / Horn','Turn','Speak','Ride / Take','Take','Strike','Cut','Play'][m.q];
 const keys=new Set(),buttons=sport?(m.kind==='race'?['up','down']:m.kind==='throw'?[]:['left','right']):order;
 const guard=m.kind==='duel'||m.q===6;
 const directions=buttons.map(k=>'<button aria-label="'+k+'" data-play="'+k+'">'+arrows[order.indexOf(k)]+'</button>').join('');
 const hint=sport?games[i][2]:hints[m.q];
 show('trial','<main class="arena-paper"><small>'+(sport?'Laurel games · Against '+games[i][1]:'Island legends')+'</small><h2 id="panel-title">'+title+'</h2><div class="arena-board"><canvas width="990" height="630"></canvas><div id="at-rest"><p>'+hint+'</p><button id="go-play">Begin</button></div></div><p id="signal">'+hint+'</p><div class="pad">'+directions+'<button data-play="act">'+act+'</button>'+(guard?'<button data-play="guard">Guard</button>':'')+'</div><small>Arrows / WASD · Space to act '+(guard?'· C to guard ':'')+'· Esc to leave</small></main>');
 const $=q=>panel.querySelector(q),canvas=$('canvas'),ctx=canvas.getContext('2d'),rest=$('#at-rest');
 const pics=new Map();
 function img(key,x,y,size,flip=false,w=.82){
   if(!pics.has(key)){
     const p=new Image();p.src=key[0]==='!'?animalPortrait(key.slice(1),0):portrait(key);pics.set(key,p);
   }
   const p=pics.get(key);
   if(p.naturalWidth){ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);ctx.drawImage(p,-size*w/2,-size,size*w,size);ctx.restore();}
 }
 const hero=appearance(s.actor,s);
 const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const circle=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();};
 function label(str,x,y,size=32,color=gold){
   ctx.font='bold '+size+'px Georgia,serif';ctx.fillStyle=color;ctx.textAlign='center';ctx.fillText(str,x,y);
 }
 function paper(){
   box(0,0,990,630,ink);
   const fade=ctx.createLinearGradient(0,0,0,630);
   fade.addColorStop(0,'#e9ac69');fade.addColorStop(1,m.water||sport&&i===7?'#52877e':'#b45d36');
   box(0,43,990,548,fade);
   for(let n=0;n<25;n++)label('◈',n*42,622,32,clay);
 }
 function tiles(){
   const x=p=>65+p.x*86,y=p=>91+p.y*75;
   label('Hall '+(m.room+1)+' / '+m.rooms+'      ◆ '+m.points+' / '+m.goal+(m.q===5?'     Air '+Math.ceil(m.air):m.q===4?'     Wind '+(Math.sin(m.time*2)>0?'→':'←'):m.q===6?'    ♥ '+m.hp:m.q===7?'     Spread '+Math.ceil(m.spread):''),495,33);
   m.map.forEach((row,j)=>row.forEach((c,k)=>{
     const a=65+k*86,b=91+j*75;
     box(a-42,b-36,84,72,c===' '?'#392429':c==='#'?ink:c==='~'&&m.flip?'#42787a':(j+k)%2?'#ffdb9526':'#44291b12');
     if(c==='#'){box(a-24,b-28,48,55,'#683c2a');for(let v=-1;v<=1;v++)box(a+v*13,b-25,3,48,clay);box(a-31,b-29,62,6,gold);box(a-31,b+23,62,6,gold);}
     if(c==='~'||c==='=')label(c==='='?'≡':'≈',a,b+13,50,m.flip?gold:ink);
   }));
   box(882,278,86,76,m.points===m.goal?'#3a7766':ink);
   label(m.points===m.goal?'→':'♜',925,333,48);
   if(m.room)label('←',65,333,48,ink);
   for(const o of m.objects)if(!o.done||o.icon==='gear'){
     const a=x(o),b=y(o);
     if(o.icon==='shade'){img('brother',a,b+26,77);box(a-58,b+18,116,32,ink);label(o.name,a,b+44,27);continue;}
     const mark={lever:'⚿',wind:'»',gear:arrows[o.angle],rock:'●',grass:'♨',relic:'◆',fire:'♨',low:'I',mid:'II',high:'III',air:'○'}[o.icon];
     circle(a,b,28,o.icon==='fire'?'#a12c1b':o.done?'#216657':ink);
     label(o.icon==='lever'?'⚙':mark,a,b+12,37,o.icon==='air'?'white':gold);
     if(o.icon==='gear')circle(a+[0,30,0,-30][o.need],b+[-30,0,30,0][o.need],7,gold);
   }
   for(const a of m.enemies)if(!a.down){
     if(a.charge)for(let t=1;t<5;t++)circle(x(a)+86*t*a.charge[0],y(a)+75*t*a.charge[1],9,'#b62314');
     if(a.icon==='wolf')img('!wolf',x(a),y(a)+29,69,a.x>m.x,1.52);
     else if(a.icon==='serpent'||a.icon==='bull'){
       ctx.save();ctx.translate(x(a),y(a));if(a.x>m.x)ctx.scale(-1,1);
       const body=new Path2D(a.icon==='serpent'?
        'M-64 26 Q-46 -9 -24 10 T13 9 Q31 -15 7 -13 L-5 -27 L18 -49 L30 -36 L47 -43 L40 -29 Q79 33 20 34 Q-27 13 -64 26Z':
        'M-56 26 L-48 5 Q-67 -23 -45 -29 L5 -29 L35 -18 L41 0 L59 25 L48 25 L24 6 L15 29 L5 29 L6 1 L-28 1 L-24 23 L-33 23 L-39 1 L-47 27Z');
       ctx.lineWidth=2.4;ctx.strokeStyle=gold;ctx.fillStyle=ink;ctx.fill(body);ctx.stroke(body);
       if(a.icon==='bull'){
         const horns=new Path2D('M13 -27 Q16 -49 2 -50 Q14 -57 28 -35 Q59 -32 53 -55 Q73 -39 49 -22 L59 -8 L46 -2 L28 -14Z');
         ctx.fill(horns);ctx.stroke(horns);circle(44,-20,3,gold);circle(-32,-13,10,clay);circle(-32,-13,6,ink);
       }else{circle(16,-29,4,gold);for(let j=0;j<5;j++)circle(35+6*Math.sin(j*.9),j*10-21,3,clay);}
       ctx.restore();
     }
     else img(a.icon,x(a),y(a)+35,89,a.x>m.x);
     if(a.hp)label('♥'+a.hp,x(a),y(a)-36,25,ink);
   }
   if(m.shot)circle(x(m.shot),y(m.shot),17,m.shot.reflected?gold:'#be2915');
   if(m.rock)circle(x(m.rock),y(m.rock),25,ink);
   if(m.blaze)label('♨',x(m.blaze),y(m.blaze)+25,82,'#b52411');
   circle(x(m),y(m)+21,29,m.invincible>0?'white':gold);
   img(hero,x(m),y(m)+28,93,m.dx<0);
   if(m.q===3&&m.chat>0){
     const p=m.objects.find(o=>m.message.startsWith(o.name));
     if(p){
       const by=y(p)>250?y(p)-122:y(p)+67;
       box(75,by,840,52,'#fff0c5');label(m.message,495,by+35,24,ink);
     }
   }
   if(m.hit>0)label('✷',x(m)+m.dx*46,y(m)+m.dy*46,72,gold);
   return m.chat>0?m.message:m.points===m.goal?'The bronze door is open · Walk through the arrow on the right':m.q===3?'Find the '+m.next:m.q===6&&!m.water?'Strike by the stone or grass. Guard at the bridge to cut or repair.':hint;
 }
 function ship(x,y){
   ctx.fillStyle=ink;ctx.beginPath();ctx.moveTo(x-71,y-41);ctx.lineTo(x+74,y-41);ctx.lineTo(x+38,y);ctx.lineTo(x-40,y);ctx.fill();
   box(x-2,y-125,5,96,ink);ctx.fillStyle=gold;ctx.beginPath();ctx.moveTo(x+6,y-119);ctx.lineTo(x+55,y-48);ctx.lineTo(x+7,y-48);ctx.fill();
 }
 function stadium(){
   const pos=a=>80+a*82;
   label(games[i][1]+'     ⋄     '+(m.kind==='duel'?'♥ '+m.hp+'   /   Rival '+(i===5?m.enemy:'· Push right'):m.kind==='race'?Math.floor(m.dist)+' / 94':m.kind==='bow'?m.points+' / 8   ·   '+m.shots+' shots':m.points+' / '+(i===4?66:57)+'   ·   '+m.shots+' throws'),495,33,31);
   circle(768,154,59,gold);
   for(let j=0;j<13;j++){box(j*80,76,36,127,'#8e54322e');box(j*80-6,72,48,13,'#8e54324d');}
   if(m.kind==='race'){
     for(let j=0;j<3;j++)box(0,250+154*j,990,4,ink);
     const run=(a,y,jump,heroId)=>{
       if(i===7)ship(a,y);else if(i===6){img('!horse',a+40,y,105,false,1.5);circle(a-48,y-26,28,ink);circle(a-48,y-26,17,gold);img(heroId,a-48,y-20,110);}
       else img(heroId+'-step-'+Math.floor(m.time*10)%8,a,y-jump,123);
     };
     const dist=a=>195+(a-m.dist)*63;
     ctx.globalAlpha=.53;run(dist(m.theirs),247,0,'reaper');ctx.globalAlpha=1;
     for(const o of m.track)if(!o.used)label(o.gate?'◈':i===7?'▲':'╫',dist(o.x),236+154*o.y,72,o.gate?gold:ink);
     run(195,247+m.y*154,i===0&&m.jump>0?Math.sin(m.jump/.68*Math.PI)*105:0,hero);
     return 'Rival '+(m.theirs>m.dist?'leads by ':'trails by ')+Math.abs(m.theirs-m.dist).toFixed(1)+' · '+hint;
   }
   box(0,505,990,8,ink);
   if(m.kind==='duel'){
     img(hero,pos(m.x),505,260);
     img(i===5?'watchman':'reaper',pos(m.rival),505,266,true);
     if(m.guard>0)label('◉',pos(m.x)+52,378,117,gold);
     if(m.action>0)label('✷',pos(m.x)+89,320,108);
     label(m.stagger>0?'Dazed':m.cycle>1.26?'!':'',pos(m.rival),220,61,'#9c2319');
     box(34,547,m.cycle*490,16,m.cycle>1.26?'#a02d1d':gold);
     return hint;
   }
   if(m.kind==='bow'){
     img('!deer',pos(m.rival),345,145,m.time%4.33>2.16,1.5);
     label('◎',pos(m.x),310,130,'#fffae2');img(hero,pos(m.x),510,151);
     if(m.flight>0)label('↑',pos(m.last),310+m.flight*270,82,ink);
     return 'Move left and right · '+hint;
   }
   img(hero,100,505,225);box(185,550,675,15,ink);box(185,550,675*m.power,15,gold);
   label(Math.round(m.angle)+'°',145,244,46,ink);
   if(m.flight>0){
     const t=1-m.flight/1.45;
     label(i===4?'➸':'●',150+m.last*t*13,357-830*t*(1-t)+145*t,62,ink);
   }else{
     ctx.save();ctx.translate(151,345);ctx.rotate(-m.angle*Math.PI/180);label('➸',65,23,96,ink);ctx.restore();
   }
   return m.flight>0?m.last+' paces':m.locked?'Release when the gold bar is full':'Lock the angle near 45°, then time the power.';
 }
 let raf,started=false,then=performance.now();
 function input(k){if(started&&!m.won&&!m.lost){sim.step(k);keys.add(k);}}
 const press=e=>{const k=controls[e.code];if(k&&started){e.preventDefault();if(!e.repeat)input(k);}};
 const release=e=>keys.delete(controls[e.code]),clear=()=>keys.clear();
 window.addEventListener('keydown',press);window.addEventListener('keyup',release);window.addEventListener('blur',clear);
 for(const b of panel.querySelectorAll('[data-play]')){
   const k=b.dataset.play;
   b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);input(k);};
   b.onlostpointercapture=()=>keys.delete(k);
   b.onclick=e=>{if(!e.detail){input(k);keys.delete(k);}};
 }
 function stop(){
   cancelAnimationFrame(raf);window.removeEventListener('keydown',press);window.removeEventListener('keyup',release);window.removeEventListener('blur',clear);panel.removeEventListener('close',stop);
 }
 panel.addEventListener('close',stop);
 $('#go-play').onclick=()=>{rest.hidden=true;started=true;canvas.tabIndex=-1;canvas.focus();};
 function frame(now){
   if(!canvas.isConnected||!panel.open){stop();return;}
   const dt=Math.min(.07,(now-then)/1000);then=now;
   if(started&&!document.hidden&&!m.won&&!m.lost)sim.tick(dt,keys);
   if(m.sound){cue(m.sound);m.sound='';}
   if(m.tone){cue(({low:'wood',mid:'hammer',high:'relic'})[m.tone]);m.tone=null;}
   paper();
   const msg=sport?stadium():tiles();
   if($('#signal').textContent!==msg)$('#signal').textContent=msg;
   if(m.won||m.lost){
     stop();
     rest.hidden=false;rest.innerHTML='<p>'+(m.won?prize(id,m.won):m.lost)+'</p><button id="again">Play again</button><button id="back-play">Return</button>';
     if(m.won&&(id[0]==='e'||id[0]==='s'))$('#again').hidden=true;
     $('#again').onclick=()=>startTrial({id,s,panel,show,cue,prize,back});$('#back-play').onclick=back;
   }else raf=requestAnimationFrame(frame);
 }
 raf=requestAnimationFrame(frame);
}
