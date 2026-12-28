// With Playwright and Chromium installed, serve this folder over HTTP.
// KRONOS_URL defaults to http://localhost:8000/.
// node smoke.cjs [mobile] [fixture]
// The default plays the campaign. The fixture suite injects a local test save
// into the browser response to test rare combinations. No files are rewritten.
const {chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||undefined,args:['--enable-unsafe-swiftshader']});
try{
const mobile=process.argv.includes('mobile');
const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:850},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'});
p.setDefaultTimeout(15000);
p.on('pageerror',e=>{console.log('ERROR',e.message,e.stack);process.exitCode=1});
p.on('console',e=>{if(e.type()==='error')console.log('ERR',e.text().slice(0,170))});
p.on('response',r=>{if(r.status()>=400){console.log('HTTP error',r.status(),r.url());process.exitCode=1}});
const fixture=process.argv.includes('fixture');
if(fixture)await p.route('**/engine.js?*',async route=>{
 const resp=await route.fetch();
 await route.fulfill({response:resp,body:await resp.text()+'\nexport function seed(part){Object.assign(state,part);resetMotion();stopTravel();refreshNear();changed();}\n'});
});
await p.goto(process.env.KRONOS_URL||'http://localhost:8000/');
await p.locator('[data-trial="'+(fixture?'heroic':'classic')+'"]').click();await p.locator('.skip').click();
if(fixture){
 await p.reload();await p.locator('#continue-journey').click();await p.locator('#pause').click();await p.getByRole('button',{name:'Difficulty · Heroic'}).click();
 await p.locator('[data-trial="story"]').click();await p.locator('#pause').click();
 await p.getByRole('button',{name:'Difficulty · Story'}).click();await p.locator('[data-trial="classic"]').click();
}
await p.waitForTimeout(550);
await p.evaluate(async()=>{
  const version=new URL(document.querySelector('script[src*="screen.js"]').src).search;
  const mod=window.mod=id=>import('./'+id+'.js'+version);
  window.g=await mod('engine');window.a=await mod('island');
  window.s=g.getState;
  window.test=(value,msg)=>{if(!value)throw Error(msg+' '+JSON.stringify([s().actor,s().x,s().z,s().paused,s().chapter,s().beat,s().inventory,document.querySelector('#toast').textContent]))};
  window.waitFor=(predicate,msg,max=2000)=>{for(let i=0;i<max&&!predicate();i++)g.tick(.04);test(predicate(),msg)};
  window.shut=()=>{for(let i=0;i<6&&!document.querySelector('#conversation').hidden;i++){
    document.querySelector('.skip:not([hidden])')?.click();
    (document.querySelector('.answer')||[...document.querySelectorAll('.answers button')].find(b=>b.textContent==='Explore with the gods')||document.querySelector('.answers button:not(.main):not(.ask)')||document.querySelector('.answers button'))?.click()
  }};
  window.solveTask=()=>{
    const task=document.querySelector('#work').dataset.task;
    if(!task)return;
    const button=i=>document.querySelector('[data-object="'+i+'"]').click();
    if(task==='water')[0,1,1,2,2,3,1,2,0,1,1,2].forEach(button);
    else if(task==='lamps')[0,2,4].forEach(button);
    else for(const steps of task==='pour'?[15]:[10,16]){
      for(let i=0;i<steps;i++)window.dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowUp'}));
      for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code:'KeyE'}));
    }
    const accept=document.querySelector('#work .accept');
    test(accept&&!accept.hidden,'solve '+task);accept.click();
  };
  window.travel=id=>{test(g.walkToPlace(id),'travel '+id);waitFor(()=>s().paused||s().encounter||s().deeds.legends.outing?.id===id||a.distance(a.places[id],s())<.1,'destination '+id)};
  window.gather=item=>{let n=g.count(item);test(g.walkToMaterial(item),'locate '+item);waitFor(()=>g.count(item)>n,'pick '+item)};
  const {charted}=await mod('survey');
  test(charted(s(),a.places.grove)&&!charted(s(),a.places.altar),'chart starts locally');
  const {drawMap}=await mod('map');
  const canvas=document.createElement('canvas');
  canvas.style='width:360px;height:270px;position:fixed;top:-400px';
  document.body.append(canvas);
  for(const options of [{},{small:true},{local:true}]){
    const chart=drawMap(canvas,s(),'grove',options);
    test(chart.locations.every(p=>charted(s(),a.places[p.id])),'unseen map target');
    test(!chart.locations.some(p=>p.id==='shade'||p.id==='tide'),'secret location');
  }
  canvas.remove();
  travel('grove');shut();test(s().beat===1,'Gaia');gather('wood');if(!g.count('flax'))gather('flax')
});
await p.waitForTimeout(500);
await p.locator('#make').click();
await p.waitForTimeout(500);
async function drag(){
 const [a,b]=await Promise.all(['.handle','.socket'].map(c=>p.locator('#work '+c).boundingBox()));
 if(!a||!b)throw Error('no drag');
 if(mobile){
   const c=await p.context().newCDPSession(p);
   const fire=(type,x,y)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
   await fire('touchStart',a.x+a.width/2,a.y+a.height/2);
   await fire('touchMove',b.x+b.width/2,b.y+b.height/2);
   await fire('touchEnd');await c.detach();return;
 }
 await p.mouse.move(a.x+a.width/2,a.y+a.height/2);await p.mouse.down();await p.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:4});await p.mouse.up();
}
for(let i=0;i<3;i++){await p.locator('#work[data-step="'+i+'"]').waitFor();await drag()}
await p.locator('#work.inspecting').waitFor();
await p.locator('.steady').click();
await p.evaluate(()=>{test(g.count('line')===1&&s().deeds.quality.line===2,'line');travel('cleft')});
await p.waitForTimeout(500);
console.log('Line, Cleft OK',mobile);
if(!fixture){
 await p.evaluate(async()=>{
  window.advance=n=>{for(let i=0;i<n;i++)g.tick(.04)};
  window.goal=()=>{
   const item=g.destination(),prev=s().beat;
   if(item.actor)g.selectActor(window.CronusStory.chapters[s().chapter].cast.indexOf(item.actor));
   if(item.event==='escape'){
     test(g.usePower(),'decoy');
     for(const point of [{x:16,z:50},{x:15,z:56}]){
       test(g.goTo(point),'evade market patrol');waitFor(()=>a.distance(s(),point)<.4,'clear red rings');
     }
   }
   for(let i=0;i<10&&s().beat===prev&&!s().paused&&!s().encounter;i++){
     const boat=s().aboard,inside=s().z>195;
     test(g.walkToPlace(item.place),'go '+item.place);
     waitFor(()=>s().paused||s().encounter||s().aboard!==boat||inside!==(s().z>195)||a.distance(s(),a.places[item.place])<2.6,'walk '+item.place);
     advance(60);
     if(item.place==='court'&&s().chapter===1&&s().beat===1&&s().paused)shut();
     if(['bolt','shade','tide'].includes(item.event)&&s().beat===prev)g.usePower();
   }
   if(item.forge||item.encounter||item.event==='dragon')return;
   solveTask();shut();test(s().beat!==prev,'complete '+item.label);
  };
  window.makeItem=async(id)=>{
    for(let [k,n] of Object.entries(a.recipes[id].cost))while(g.count(k)<n)gather(k);
    test(g.craft(id),'craft '+id);waitFor(()=>s().paused,'bench '+id);
    await guided();test(g.count(id)>0,'made '+id)
  };
  window.guided=async()=>{
    const w=document.querySelector('#work');
    test(!w.hidden,'expected a workbench');
    for(let n=0;n<12&&!w.hidden;n++){
      w.querySelector('.steady').click();
      await new Promise(r=>setTimeout(r,150));
    }
    test(w.hidden,'finished work');
  };
  shut();test(g.walkToPlace('thorn'),'thorn');waitFor(()=>a.distance(s(),a.places.thorn)<3,'walk to seal');g.attack(null,true);shut();
  test(s().beat===3,'seal');goal();
  for(let i=0;i<9&&s().encounter;i++){
    waitFor(()=>s().encounter.mode==='warning'&&s().encounter.timer<.13,'warning');
    g.dodge();advance(10);const sky=s().encounter;
     waitFor(()=>sky.mode==='exposed','sky opening',70);g.goTo(sky);advance(20);g.attack(null,true);
  }
  test(g.atEnd()&&s().deeds.legends.trophies.ouranos?.wins===1,'first fight and Sky feather');
  test(document.querySelector('[data-id=sickle]').dataset.look.startsWith('kronos:'),'crown in scene');
  shut();g.nextChapter();goal();gather('grain');gather('grain');goal();test(s().deeds.answers.works==='canal'&&s().deeds.answers.guard==='shrine','irrigation and shrine');goal();goal();
  g.nextChapter();goal();
  await makeItem('repair');goal();goal();goal();
  test(g.walkToPlace('court'),'start return');waitFor(()=>s().aboard,'launch');
  test(g.walkToPlace('court'),'crossing');waitFor(()=>!s().aboard,'land');
  await makeItem('bundle');goal();g.nextChapter();goal();goal();
  for(const brother of ['poseidon','hades']){
    const call=g.destination();
    for(let i=0;i<5&&!s().paused;i++){
      const inside=s().z>195;
      test(g.walkToPlace(call.place),'find '+brother);
      waitFor(()=>s().paused||inside!==(s().z>195),'walk to '+brother);
    }
    shut();test(s().deeds.brothers?.[brother],brother+' joined');
  }
  goal();
  g.nextChapter();goal();
  const sea=await mod('crossing');
  const deck=document.querySelector('#crossing');
  test(deck?.open&&s().actor==='zeus'&&s().aboard,'dragon at sea');
  const ore=g.count('ore'),flint=g.count('flint');
  function duel(deck){
  deck.querySelector('[data-start]').click();
  const key=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}));
  for(let i=0;i<1800&&deck.dataset.mode!=='won';i++){
    const active=[...deck.querySelectorAll('.lit')].map(b=>b.dataset.key);
    for(const [code,name] of Object.entries({KeyA:'left',KeyD:'right',KeyS:'duck',KeyQ:'jump',Space:'throw'}))key(code,active.includes(name));
    sea.seaFrame(.04);
  }
  }
  duel(deck);
  test(deck.dataset.mode==='won'&&g.count('scale')===1&&g.count('ore')===ore+1&&g.count('flint')===flint+2,'won forge materials');
  deck.querySelector('[data-start]').click();
  goal();
  const trial=document.querySelector('#crossing');
  test(trial?.open&&s().port==='west'&&!s().aboard,'trial at the forge');
  duel(trial);
  test(trial.dataset.mode==='won'&&s().deeds.isles.trialWon&&g.count('scale')===1,'hammer earned');
  trial.querySelector('[data-start]').click();
  await guided();test(s().beat===1&&!g.count('scale'),'gifts consume scale');shut();
  window.cross=id=>{
    if(!s().aboard){test(g.walkToPlace(id),'launch to '+id);waitFor(()=>s().aboard,'leaving for '+id)}
    test(g.walkToPlace(id),'steer to '+id);waitFor(()=>!s().aboard,'sailing '+id);
  };
  cross('refuge');travel('refuge');shut();test(s().deeds.lamps===1,'arrived');
  gather('clay');travel('lampKiln');shut();test(s().deeds.lamps===2,'kiln');
  await makeItem('torch');travel('beacon');shut();test(s().deeds.lamps===3,'lit');cross('altar');
  goal();goal();goal();await makeItem('torch');goal();goal();
  test(s().encounter?.kind==='kronos','king fight');
  for(let i=0;i<10&&s().encounter;i++){
    const b=s().encounter;
    waitFor(()=>b.mode==='warning'&&b.timer<.13,'watch');
    g.dodge();advance(10);
    waitFor(()=>b.mode==='exposed','wait for sickle to return',70);
    g.goTo(b);advance(20);
    if(b.phase>1){
      g.selectActor(b.phase-1);if(s().powerWait)advance(Math.ceil(s().powerWait/.04)+1);
      test(g.usePower(),'break guard');g.selectActor(0);
    }
    for(let j=0;j<3&&b.mode==='exposed'&&s().encounter;j++){g.attack(null,true);advance(15)}
  }
  test(s().deeds.fallen&&s().deeds.legends.trophies.kronos?.wins===1,'fall of Cronus and Sickle clasp');
  test(document.querySelector('[data-id=kronos]').dataset.look.startsWith('defeated:'),'fallen costume');
  shut();goal();
   test(s().deeds.lots&&s().chapter===5&&a.distance(a.places.gates,s())<4,'taken to gates');
   const act=id=>{travel(id);shut();};
   act('gates');
   test(s().chapter===6&&s().actor==='poseidon'&&s().aboard&&s().deeds.answers.legacy,'Poseidon at sea');
   test(g.usePower(),'calm breakers');
   act('indigo');test(s().deeds.isles.saved[0]==='indigo'&&s().aboard,'bellows saved');
   test(!s().deeds.isles.breaker,'rescue route is clear');act('saffron');test(s().deeds.isles.saved.length===2&&!s().aboard&&s().actor==='zeus','both crews home');
   act('altar');travel('altar');
   test(!s().deeds.isles.convoy&&s().encounter?.bellows,'first cargo matters');
   test(s().encounter?.kind==='typhon'&&s().encounter.rescue&&s().encounter.ward,'Typhon arrives');
   window.stormFight=()=>{
     const b=s().encounter;
     const phases=new Set();
     for(let i=0;i<1500&&s().encounter;i++){
       phases.add(b.phase);
       if(b.mode==='exposed'||b.mode==='warning'&&(b.move==='roar'||b.move==='pyre'&&b.timer<=b.duration*.5)||
           b.mode==='attack'&&b.move==='gale'&&b.shaft&&a.distance(b.shaft,s())<3.25)g.attack(null,true);
       if(b.mode==='attack'&&b.wave>0&&Math.abs(b.wave-a.distance(b,s()))<2)g.leap();
       if(s().vitality<3)g.eat();
       g.tick(.04);
     }
     test(!s().encounter&&b.hp===0&&phases.size===3,'three phases');
   };
   stormFight();shut();
   test(s().chapter===7&&s().deeds.storm&&s().deeds.legends.trophies.typhon?.wins===1&&s().actor==='demeter','storm road and scale earned');
   act('field');test(s().beat===1&&g.powerName()==='Torchlight','search begins');
   const {traces}=await mod('hymn');
   for(const [i,p] of traces.entries()){
     test(a.walkable(p.x,p.z),'trace '+i);
     test(g.goTo(p),'approach clue');waitFor(()=>a.distance(p,s())<.4,'find clue');
     test(g.usePower(),'examine trace');test(s().deeds.traces===i+1,'trace saved');
   }
   shut();test(s().beat===2,'spoke with Hekate');
   test(g.fly('altar'),'fly to Helios');act('altar');
   test(s().beat===3&&!g.nearbyMaterial('grain'),'famine');
   test(g.fly('field'),'back to the hungry families');act('field');test(g.destination().place==='fisher','carry bread');act('fisher');test(s().actor==='hermes'&&g.powerName()==='Wing step','sent below');
   test(g.fly('gates'),'fly to gates');test(g.usePower(),'wing step');act('threshold');
   test(s().actor==='persephone'&&s().beat===5&&!g.fly('field'),'Persephone takes the road');
   test(g.usePower(),'kindle');travel('gates');shut();
   if(!document.querySelector('#crossing')&&s().beat===5){advance(36);g.usePower();act('gates');}
   const hound=document.querySelector('#crossing');
   test(hound?.open&&s().beat===5,'the guardian waits');
   duel(hound);test(hound.dataset.mode==='won'&&s().deeds.guardian,'three heads bow');
   hound.querySelector('[data-start]').click();shut();
   test(s().beat===6&&g.fly('field'),'return');act('field');
   test(s().actor==='demeter'&&g.powerName()==='Bloom','she hears her daughter');
   test(g.usePower(),'first green');shut();
   test(g.complete()&&s().deeds.harvest&&g.nearbyMaterial('grain'),'completed all chapters');
   test(g.fly('gates'),'guardian rematch');travel('gates');
   const rematch=document.querySelector('#crossing');
   test(rematch?.open,'gate rematch opens');duel(rematch);
   test(rematch.dataset.mode==='won'&&s().deeds.houndWins===1,'rematch reward');
   rematch.querySelector('[data-start]').click();
   test(g.fly('field'),'return after guardian');
   test(g.partyOpen(),'open party');
   g.selectActor(2);const {charted}=await mod('survey');
   test(g.powerName()==='Blooming lantern'&&g.usePower()&&s().deeds.nextBloom>s().clock&&charted(s(),{x:s().x+20,z:s().z}),'lantern chart and Bloom');
   g.selectActor(0);advance(45);test(g.usePower(),'healing bloom');
   g.selectActor(5);test(s().actor==='hades','brothers return');
   test(g.fly('altar'),'back to altar');act('altar');
   test(s().encounter?.echo&&s().actor==='zeus','storm echo');
   const n=g.count('energy');stormFight();test(g.count('energy')===n+1&&s().deeds.echoes===1,'echo vessel');
  const chartSize=s().deeds.chart.stamps.length;test(chartSize>30,'charted during campaign');
  g.replayChapter(0);test(s().deeds.chart.stamps.length===1,'replay chart');test(!g.count('line')&&s().beat===0,'replay');g.exitReplay();test(g.complete()&&s().deeds.chart.stamps.length===chartSize&&s().deeds.echoes===1,'return');
   g.replayChapter(7);test(s().chapter===7&&g.stormRoad().includes('gates')&&!s().deeds.echoes,'replay the hymn');g.exitReplay();test(g.complete()&&s().deeds.harvest,'return to feast');
   gather('wood');
 });
 await p.locator('#advance').click();await p.locator('.skip').click();
 await p.getByRole('button',{name:'Build a kingdom as Zeus'}).click();
 await p.locator('#kr-new input').fill('Aegina');await p.locator('#kr-new button').click();
 const cargo=await p.evaluate(()=>g.cargo());
 if(!cargo)throw Error('No provisions at the feast');
 await p.locator('[data-k="boat"]').click();await p.locator('[data-k="bring"]').click();
 await p.evaluate(c=>{
   const k='cronus.journeys.2.';const kingdom=Object.values(JSON.parse(localStorage.getItem(k+sessionStorage.getItem(k+'tab'))).towns)[0];
   test(kingdom.blessed&&kingdom.stock.wood===3+(c.items.wood||0)&&kingdom.stock.clay===2+(c.items.clay||0)&&!g.cargo(),'feast transfer');
 },cargo);
 await p.locator('#kr-main [data-k="exit"]').click();
 await p.evaluate(()=>test(g.complete()&&!s().paused,'return to island'));
 console.log('All eight chapters, four bosses, echo, replay and founding a kingdom after the feast passed');
}
if(fixture){
 await p.evaluate(()=>{
   shut();test(!s().paused,'cleft closed');
   const forest=a.nodes.filter(n=>n.wildOlive&&!n.groveTree);
   test(forest.length>20&&new Set(forest.map(n=>n.id)).size===forest.length,'harvestable olive IDs');
   const tree=forest.filter(n=>a.landAt(n.x,n.z)==='main').sort((a,b)=>Math.hypot(a.x-s().x,a.z-s().z)-Math.hypot(b.x-s().x,b.z-s().z))[0];
   const wood=g.count('wood');
   test(g.goTo(tree,{kind:'node',id:tree.id}),'path to wild olive');waitFor(()=>g.count('wood')===wood+1,'harvest wild olive');
   test(!g.available(tree),'only cut once');
   console.log(forest.length,'additional olives');
   g.seed({inventory:{wood:24,flax:24,grain:8,hide:6,wool:5,provisions:5,flint:9,ore:1},actor:'kronos',chapter:1,beat:0});
   gather('clay');gather('clay');gather('flint');gather('grain');
   test(s().inventory.clay===2,'clay');
   g.craft('bundle');
 });
 await p.locator('.quit-work').click();
 await p.evaluate(()=>{test(g.count('bundle')===0&&g.count('flax')===24,'cancel');});
 for(const id of ['vessel','boots','cloak','seal','rations','torch','bundle','repair','thunderbolt']){
   await p.evaluate(id=>{
     if(id==='thunderbolt'){
       g.seed({actor:'zeus',chapter:4,beat:0,inventory:{...s().inventory,scale:1},port:'west',...a.docks.west.land});s().deeds.isles.trialWon=true;travel('smithy');
     }else{
       if(id==='bundle')g.seed({actor:'rhea',chapter:2,beat:1});
       test(g.craft(id),'start '+id);waitFor(()=>s().paused,'arrive '+id);
     }
     test(!document.querySelector('#work').hidden,'work open '+id);
   },id);
   await p.waitForTimeout(150);
   if(id==='cloak')await p.locator('.dye').click();

   await p.evaluate(async id=>{
      const work=document.querySelector('#work'),sleep=ms=>new Promise(r=>setTimeout(r,ms));
      for(let i=0;i<9&&!work.classList.contains('inspecting');i++){
        const step=work.dataset.step;
        if(id==='torch'){document.querySelector('.steady').click();}
        else {
          const svg=work.querySelector('svg'),grip=work.querySelector('.handle'),socket=work.querySelector('.socket');
          const box=socket.getBoundingClientRect(),source=grip.getBoundingClientRect();
          svg.setPointerCapture=()=>{};
          const fire=(evt,b,x=0)=>svg.dispatchEvent(new PointerEvent(evt,{pointerId:5,clientX:b.x+b.width/2+x,clientY:b.y+b.height/2,button:0}));
          fire('pointerdown',source);
          const ring=work.querySelector('.loop-guide');
          if(ring){
            fire('pointerup',box);test(work.dataset.step===step,'must thread loop before tying');
            fire('pointerdown',source);fire('pointermove',work.querySelector('.loop-guide').getBoundingClientRect());
          }
          fire('pointerup',box,id==='bundle'?16*svg.getScreenCTM().a:0);
        }
        for(let k=0;k<50&&step===work.dataset.step&&!work.classList.contains('inspecting');k++)await sleep(25);
        test(step!==work.dataset.step||work.classList.contains('inspecting'),'motion '+step+' '+id);
      }
      test(work.classList.contains('inspecting'),'inspect '+id);
   },id);


   await p.locator('.steady').click();
   console.log(id,await p.evaluate(id=>{
     test(s().deeds.quality[id]===(id==='torch'?0:id==='bundle'?1:2),'grade '+id);
     if(id==='thunderbolt'){test(s().beat===1,'bolt');shut();}
     else test(g.count(id)>0,'own '+id);
     return s().deeds.quality[id]
   },id));
 }
 await p.evaluate(async()=>{
   const {appearance}=await mod('figures');
   const f=(id,chapter,beat,fallen=false)=>appearance(id,{...s(),chapter,beat,deeds:{...s().deeds,fallen}}).split(':')[0];
   for(const [id,c,b,k] of [['kronos',0,1,'young'],['young',0,2,'sickle'],['sickle',0,4,'kronos'],['king',5,0,'defeated'],['prince',4,1,'zeus'],['zeus',4,0,'prince'],['hades',3,3,'brother'],['hades',4,1,'hades'],['poseidon',4,1,'poseidon']])test(f(id,c,b)===k,'stage '+k);
   test(f('kronos',4,6,true)==='defeated','fallen');test(s().deeds.quality.line===2,'preserved');test(s().deeds.dye==='sea'&&appearance('zeus',s()).includes('d'),'dye');
   test(!s().deeds.vein,'vein');
   s().deeds.drained=true;g.seed({x:6,z:-173,actor:'poseidon'});const ore=g.count('ore');g.interact();
   waitFor(()=>g.count('ore')===ore+1,'mine');test(s().deeds.vein,'harvested');
 }); console.log('Costumes OK');
 await p.evaluate(()=>{
  g.seed({chapter:4,beat:1,actor:'zeus',x:0,z:113,port:'lamps'});
  travel('refuge');shut();gather('clay');travel('lampKiln');shut();travel('beacon');shut();
  test(s().deeds.lamps===3,'beacon from land');
  g.goTo({x:11,z:119});for(let i=0;i<80;i++)g.tick(.04);
 });
 await p.waitForTimeout(650);
 await p.evaluate(()=>{g.seed({chapter:3,beat:1,x:12,z:24,port:'main'});});
 await p.waitForTimeout(700);
 await p.evaluate(async()=>{
    window.leavePanel=async()=>{const panel=document.querySelector('#panel');if(panel.open)await new Promise(r=>{panel.addEventListener('close',r,{once:true});panel.close();})};
    for(const id of ['amphora','firstStone','secondStone','thirdStone','vault']){
      travel(id);const site=a.exploration[id];
      if(site.kind==='glyph'||id==='vault'){
        const task=s().deeds.legends.outing;
        test(task?.id===id,'stone trail');
        const signs=id==='vault'?a.vaultPattern:[a.vaultPattern[site.index]];
        for(const name of signs){
          const target=task.objects.find(p=>p.kind===name);
          test(g.goTo(target),'inlay '+name);
          waitFor(()=>target.done||task.carry===name,'carry '+name);
        }
        test(g.walkToPlace(id),'return '+id);waitFor(()=>a.distance(s(),site)<2.7,'strike range');g.attack();shut();
      }
      await leavePanel();
    }
    test(s().deeds.signed.every(Boolean),'all signs');
    g.seed({chapter:4,beat:1,x:12,z:24,actor:'poseidon'});
    test(g.walkToPlace('tide'),'approach tide');waitFor(()=>s().paused,'tide');await leavePanel();test(g.usePower(),'surge');test(g.walkToPlace('tide'),'enter');waitFor(()=>s().z<-140,'down the stairs');
    test(s().z<-140,'entered cave');
    window.walk=(x,z)=>{test(g.goTo({x,z}),'go '+x+','+z);waitFor(()=>a.distance({x,z},s())<.26,'approach '+x);};
    test(s().deeds.chart.halls.tide&&!s().deeds.chart.halls.shade,'one room drawn');
    walk(0,-167);test(g.usePower(),'drain');
    for(let j=0;j<4;j++){walk(-4+j*2,-168.6);g.interact();test(s().deeds.push===j+1,'push')}
    test(s().deeds.rooms.tide,'solved');walk(0,-163);g.interact();test(s().z>-140,'left cave');
    g.seed({vitality:1});test(g.usePower(),'surge on shore');test(s().powerWait>0,'power spent');
    test(g.walkToPlace('well'),'go to cistern');waitFor(()=>s().vitality===g.maxHealth()&&s().powerWait===0,'drink');
    test(a.distance(s(),a.places.well)<3,'reached the cistern');
    const {memories}=await mod('lamps');test(memories(s().deeds).length===6,'memory count');
    for(const [id,actor] of [['cliff','zeus'],['shade','hades']]){
      g.seed({actor,chapter:4,beat:1});test(g.walkToPlace(id),'approach '+id);waitFor(()=>s().paused,id);await leavePanel();
      test(g.usePower(),'open '+id);test(g.walkToPlace(id),'enter '+id);waitFor(()=>s().z<-140,'reach '+id);
      if(id==='cliff'){
        walk(-24,-169);g.interact();g.interact();walk(-16,-169);test(g.usePower(),'ray');walk(-20,-163);
      }else{test(g.usePower(),'vanish');walk(20,-174);g.interact();walk(20,-163);}
      test(s().deeds.rooms[id],'solved '+id);g.interact();test(s().z>-140,'out of '+id);
    }
    test(g.walkToPlace('nightGate'),'follow the moon');
    waitFor(()=>a.distance(s(),a.places.nightGrove)<2.2,'road to grove');
    g.interact({kind:'place',id:'nightGrove'});test(a.distance(s(),a.places.nightGate)<2,'road to gate');
    g.seed({inventory:{...s().inventory,crest:1},chapter:3,beat:1});
    test(g.walkToPlace('brittle'),'wall');waitFor(()=>s().paused,'ready to charge');await leavePanel();
    test(g.bronzeCharge(),'use crest');waitFor(()=>s().deeds.open.brittle,'crumbling wall');
    test(memories(s().deeds).length===9,'opening wall');
    const {ridges,footing}=await mod('ridges');
    for(const p of ridges){
      g.seed({x:p.x,z:p.z+17.6,angle:0,actor:'zeus',chapter:4,beat:1,wildlife:[]});
      const base=a.height(s().x,s().z);
      walk(p.x,p.z+2.1);
      test(a.height(s().x,s().z)>base+2.7&&s().deeds.chart.peaks[p.id],'climbed '+p.name);
    }
    g.seed({x:78,z:37,angle:0});g.keyMove('down',true);g.leap();
    for(let i=0;i<40;i++)g.tick(.04);g.keyMove('down',false);
    test(s().z<40,'no jumping through cliff');
    g.interact({kind:'place',id:'springboard'});waitFor(()=>s().z===44,'slide');
    g.interact({kind:'place',id:'beach'});test(s().deeds.reign.ladder,'ladder');
    g.interact({kind:'place',id:'beach'});waitFor(()=>s().z===37,'return');
 });console.log('Stones, vault, lamps, tide, shortcut and both heights OK')
 await p.evaluate(async()=>{
    const r=s().deeds.reign;
    const {depthSites,origin}=await mod('depth');
    const {makeWildlife}=await mod('animals');
    g.seed({wildlife:makeWildlife()});
    const run=n=>{for(let i=0;i<n;i++)g.tick(.04)};
    const at=(id,opts={})=>{
      const {x,z}=a.places[id];g.seed({x,z,...opts});
      g.interact({kind:'place',id});
    };
    const pick=i=>{
      document.querySelector('.skip:not([hidden])')?.click();
      const btn=document.querySelectorAll('.answers .answer')[i];test(btn,'choice '+i);btn.click();
    };
    const use=key=>{
      const obj=depthSites(r).find(p=>p.key===key);test(obj,'object '+key);
      g.seed({x:obj.x,z:obj.z});g.interact(obj);
    };
    const stairs=(x,actor)=>{
      g.seed({chapter:4,beat:1,x,z:-177,actor,port:'main'});
      test(s().near?.key==='depth','second stair '+actor);
      g.interact();test(s().z===origin+6,'entered');
    };
    at('kid',{chapter:0,actor:'kronos',beat:1});
    pick(0);test(r.resolved.kid==='help','rescue');
    at('court',{chapter:1,beat:1,edict:null,inventory:{grain:2,line:1}});
    for(let n=0;n<4;n++){
      test(g.walkInside('court'),'reach decision');waitFor(()=>s().paused,'palace decision');
      if(n<3)pick(1);else shut();
    }
    test(s().deeds.answers.guard==='watch'&&s().deeds.answers.works==='wall'&&s().beat===2,'royal decisions');
    at('charter');pick(1);test(r.parcel==='road','build coast road');
    at('herd');pick(0);test(a.siteAvailable('lamb',s()),'lost lamb');
    at('lamb');test(!a.siteAvailable('lamb',s()),'lamb returned');
    const ration=g.count('rations');g.requestAid();g.requestAid();
    test(g.count('rations')===ration+2,'aid once per chapter');
    at('blaze');pick(0);for(let i=0;i<3;i++){g.attack();run(14)}
    test(r.resolved.blaze==='help','firebreak');
    at('landslip');pick(0);g.leap();run(5);g.attack();
    test(r.resolved.landslip==='help','plunge at rock');
    at('caravan');pick(0);test(g.talent(),'rupture');
    for(let i=0;i<15&&!r.resolved.caravan;i++){run(10);g.attack(null,true);}
    test(r.resolved.caravan==='help','wolves');
    at('sail',{chapter:2,actor:'rhea'});pick(1);test(r.resolved.sail==='take','take salvage');
    at('ford');pick(1);test(!r.planks,'catch retry');at('ford');pick(0);run(30);
    for(let i=0;i<3;i++){at('ford');run(30)}
    test(r.bridge&&a.walkable(61,13)&&!a.walkable(61,17),'bridge opened');
    walk(69,13);walk(53,13);
    at('ropeWest');pick(0);run(10);g.interact();run(60);
    test(a.distance(s(),a.places.ropeWest)<.1&&!r.swing,'early release returns safely');
    at('ropeWest');pick(1);run(65);test(a.distance(s(),a.places.ropeEast)<2,'swing');
    at('vault');test(r.room==='vault','enter vault');
    use('tile0');test(!r.puzzle.step,'wrong tile');
    use('tile2');use('tile0');use('tile1');use('door');use('sea');
    test(r.trim==='sea','inlay');use('out');use('out');test(s().z>-140,'leave vault');
    at('court',{chapter:4,beat:5,actor:'zeus'});
    test(!s().encounter&&s().z<0,'gate blocks court');
    run(20);g.attack(null,true);run(20);g.attack(null,true);run(20);
    test(r.breach,'wall broken outside');at('court');test(g.walkInside('court'),'enter court');
    waitFor(()=>s().encounter,'king in court');test(s().encounter.watch&&!s().encounter.rampart,'watch active');
    const b=s().encounter;
    waitFor(()=>b.mode==='warning'&&b.timer<.12,'parry timing');
    g.keyMove('attack',true);run(5);g.keyMove('attack',false);test(s().counter,'parry');
    run(3);g.attack();run(15);g.attack(null,true);test(!b.rampart,'wall broken');
    stairs(-6,'poseidon');use('wheel1');use('wheel-1');
    g.seed({x:0,z:origin-7});test(g.talent(),'dive');g.interact();test(r.chambers.tide&&a.siteAvailable('ruin',s()),'rescue diver');use('out');
    stairs(14,'hades');use('key');use('cell');test(r.puzzle.freed,'free prisoner');
    test(g.usePower(),'vanish');walk(0,origin+8);g.interact();test(r.chambers.shade,'escort');
    stairs(-26,'zeus');use('rod2');test(!r.puzzle.step,'rod order');use('rod1');use('rod3');use('rod2');test(r.chambers.cliff,'storm charged');use('out');
    at('court',{chapter:4,beat:5,actor:'zeus'});
    test(g.walkInside('court'),'reenter court');waitFor(()=>s().encounter,'king returned');
    test(!s().encounter.watch&&!s().encounter.rampart,'prisoner cut the signal');
    r.breach=false;at('court',{chapter:4,beat:5,actor:'zeus'});test(s().z<0,'watch does not remove rampart');
    at('sideGate');test(s().z>200,'wicket unlocked by rescue');
 });console.log('Decisions, rescues, parry, wall, vault, storm, prison and dive passed');
 await p.evaluate(async()=>{
   const {grove}=await mod('judah');
   const j=s().deeds.thought;
   g.seed({chapter:0,beat:0,actor:'kronos',x:a.spawn.x,z:a.spawn.z,port:'main',aboard:false});
   const run=n=>{for(let i=0;i<n;i++)g.tick(.04)};
   const choose=i=>{
     for(let i=0;i<12&&!document.querySelector('.answers .answer');i++)document.querySelector('.read:not([hidden])')?.click();
     const button=document.querySelectorAll('.answers .answer')[i];
     test(button,'Judah answer '+i);button.click();
   };
   const meet=()=>{test(g.walkToPlace('judah'),'path to olive');waitFor(()=>s().paused,'sit by olive');};
   const stop=(id,condition)=>{
     test(g.walkToPlace(id),'walk to '+id);waitFor(condition,id);
   };
   test(!a.siteOnMap('judah',s()),'hidden easter egg');
   meet();choose(0);test(j.part===1&&a.siteOnMap('judah',s()),'met Judah');
   for(let i=1;i<=3;i++){
     stop('cairn',()=>j.stones===i);run(12);
   }
   run(40);meet();choose(0);choose(0);test(j.part===3,'meaning');
   stop('bowl',()=>j.water);stop('shoot',()=>j.part===5);meet();choose(1);choose(0);choose(0);
   test(j.part===6&&j.answers[1]===true&&j.revised===1,'change an answer');
   stop('stillness',()=>j.waiting);run(240);test(j.waiting&&j.part===6,'reflection lasts until player is ready');
   g.interact();test(j.part===7,'end silence');meet();choose(2);choose(0);
   test(j.part===8&&!s().paused&&s().beat===0,'complete without altering campaign');
   test(s().deeds.history.some(h=>h.words.includes('five minutes ago')),'Judah remembers');
   const {beginEncounter,tickEncounter}=await mod('combat');
   const sounds=new Set();
   for(const [kind,id,expected] of [['typhon','altar',['pyre','gale','coil','roar']],['ouranos','altar',['stars','tide','wind']],['kronos','court',['reap','rush','hook','echo']],['boar','arena',['charge','stomp']]]){
     const b=beginEncounter(kind,a.places[id]),moves=new Set();
     const times=['story','classic','heroic'].map(level=>{
       const fight=beginEncounter(kind,a.places[id],level);
       for(let t=0;t<160&&fight.mode!=='warning';t++)tickEncounter(fight,s(),.03,()=>{});
       test(fight.mode==='warning','first attack '+kind);return fight.duration;
     });
     test(times[0]>times[1]&&times[1]>times[2],'different warning times '+kind);
     const hero={...s(),x:b.x+2,z:b.z};
     for(let k=0;k<1100;k++){
       if(k===455)b.phase=kind==='kronos'||kind==='typhon'?3:2;
       if(k===455)b.pattern=0;
       tickEncounter(b,hero,.04,()=>{},id=>sounds.add(id));
       if(b.mode==='warning')moves.add(b.move);
       test(Number.isFinite(b.timer+b.x+b.z),'finite boss position');
     }
     test(expected.every(m=>moves.has(m)),'moves for '+kind);
   }
   const {duelCue,barStep}=await mod('duel-audio');
   const ctx=new OfflineAudioContext(1,44100,44100);
   for(const id of sounds)duelCue(ctx,id.slice(5));
   for(const kind of ['boar','ouranos','kronos','typhon'])barStep(ctx,{kind,phase:2},0,0);
   const mix=await ctx.startRendering();
   test(mix.getChannelData(0).some(x=>Math.abs(x)>.02),'combat audio');
 });console.log('Judah, boss moves and combat audio passed');
 await p.evaluate(async()=>{
 const {beginEncounter,tickEncounter,strikeEncounter,breakGuard}=await mod('combat');
 const hero={...s(),actor:'kronos',x:a.places.altar.x+2,z:a.places.altar.z};
 const runUntil=(b,predicate)=>{for(let i=0;i<360&&!predicate();i++)tickEncounter(b,hero,1/60,()=>{});test(predicate(),'timing '+b.mode+' '+b.move)};
 const sky=beginEncounter('ouranos',a.places.altar);runUntil(sky,()=>sky.mode==='warning');
 test(strikeEncounter(sky,true,hero)&&sky.mode==='exposed'&&sky.hp<8,'interrupt sky attack');
 const king=beginEncounter('kronos',a.places.court);
 hero.actor='zeus';hero.x=king.x+3;hero.z=king.z;king.phase=2;king.hp=10;
 runUntil(king,()=>king.mode==='attack'&&king.returning);
 test(strikeEncounter(king,true,hero)&&king.mode==='exposed'&&breakGuard(king,'poseidon'),'turn sickle');
 const b=beginEncounter('boar',a.places.arena);
 for(let i=0;i<3;i++){
   const goal=b.pillars.find(o=>!o.broken);
   hero.x=goal.x;hero.z=goal.z;
   const hp=b.hp;
   for(let n=0;n<540&&hp===b.hp;n++)tickEncounter(b,hero,1/60,()=>{});
   test(b.hp===hp-1,'pillar '+i+' '+b.hint);
 }
 test(!b.hp,'boar all pillars');
 const {answer,inDanger,winTrophy}=await mod('valor'),{unleash}=await mod('combat');
 for(const [level,hp] of [['classic',7],['heroic',8],['story',4]]){
   const q=beginEncounter('ouranos',a.places.altar,level);
   hero.actor='kronos';hero.x=q.x+9;hero.z=q.z;
   runUntil(q,()=>q.mode==='warning');hero.x-=8;runUntil(q,()=>q.mode==='exposed');
   strikeEncounter(q,true,hero);strikeEncounter(q,true,hero);
   test(q.hp===hp&&!q.answers,'idle '+level);
 }
 test(sky.valor===1,'starfall valor');
 answer(sky,'repeat');test(sky.valor===1&&!unleash(sky,hero),'one read per attack');
 runUntil(sky,()=>sky.mode==='warning');answer(sky,'Wave');
 test(unleash(sky,hero)&&!sky.valor&&sky.hp===4&&sky.phase===2,'phase floor');
 const rush=beginEncounter('boar',a.places.arena);
 hero.x=rush.x+3;hero.z=rush.z;
 runUntil(rush,()=>rush.mode==='warning'&&rush.timer<.15);
 test(inDanger(rush,hero)&&!inDanger(rush,{x:hero.x,z:hero.z+6}),'only a real near miss scores');
 test(strikeEncounter(rush,true,hero,false,0,true),'plunge steers the boar');
 runUntil(rush,()=>rush.hp===2);
 test(rush.answers===1&&rush.pillars.some(o=>o.broken),'plunge broke post');
 const lord=beginEncounter('kronos',a.places.court);lord.phase=2;lord.hp=10;lord.valor=2;
 hero.actor='zeus';runUntil(lord,()=>lord.mode==='warning');
 test(!unleash(lord,hero)&&lord.valor===2,'respect guard');
 test(breakGuard(lord,'poseidon',hero)&&unleash(lord,hero)&&lord.hp===5,'interrupt and spend');
 for(const i of [0,1]){
   const t=beginEncounter('typhon',a.places.altar);t.pattern=i;hero.x=t.x+5;hero.z=t.z;
   if(i)runUntil(t,()=>t.shaft&&a.distance(t.shaft,hero)<3.5);else runUntil(t,()=>t.mode==='warning'&&t.timer<t.duration*.48);
   test(strikeEncounter(t,true,hero)&&t.answers===1&&t.mode==='exposed','turn storm '+i);
 }
 const d={legends:{}},gains=[];
 const pay=(id,n)=>gains.push(id+n);
 winTrophy(sky,d,pay);sky.answers=0;winTrophy(sky,d,pay);
 test(d.legends.trophies.ouranos.rank===3&&d.legends.trophies.ouranos.wins===2&&gains.join()==='silver5,silver1','gold retained');
 const {restoreLegend,landmarks}=await mod('legends'),{sites,cellar}=await mod('sites');
 test(restoreLegend(JSON.parse(JSON.stringify(d.legends))).trophies.ouranos.best===2&&!!restoreLegend({}).trophies,'new and old trophy saves');
 g.seed({chapter:4,actor:'hades',beat:1,x:-72,z:-19,intro:true,aboard:false,paused:false});
 const deeds=s().deeds,wasOpen=deeds.open.shade,wasSafe=deeds.rooms.shade,found=deeds.reign.found.track;
 deeds.open.shade=false;deeds.rooms.shade=true;deeds.reign.found.track=true;
 test(!a.terrainOpen(-72,-22)&&!landmarks(s()).some(p=>p.id==='t3'),'shut gate hides descent');
 deeds.open.shade=true;g.seed({});
 test(landmarks(s()).some(p=>p.id==='t3'&&a.distance(p,cellar)<.05),'stairs inside yard');
 for(let z=-20;z>=-32;z-=.5)test(a.walkable(-72,z),'clear to steps '+z);
 for(const [id,q] of Object.entries(sites)){
   test(!a.terrainOpen(q.x,q.back)&&a.terrainOpen(q.x,q.z),'facade and doorstep '+id);
 }
 deeds.open.shade=wasOpen;deeds.rooms.shade=wasSafe;deeds.reign.found.track=found;g.seed({});
 const pit=a.places.arena;
 g.seed({x:pit.x,z:pit.z+2,actor:'zeus',wildlife:[]});
 g.interact({kind:'place',id:'arena'});
 const duel=s().encounter;
 test(duel?.kind==='boar','start the hunt');
 for(let i=0;i<2;i++){
   waitFor(()=>duel.mode==='warning','boar windup',150);
   g.leap();for(let j=0;j<5;j++)g.tick(.04);
   g.keyMove('attack',true);g.keyMove('attack',false);
   waitFor(()=>duel.hp===2-i,'leaping hit '+i,40);
 }
 test(duel.valor===2&&g.finisher()&&!s().encounter&&s().deeds.legends.trophies.boar&&g.count('crest'),'bronze rush and reward');
});console.log('Counters, finishers, ranks, the boar hunt, the gate and all cutout thresholds passed');
}
if(fixture){
 await p.evaluate(async()=>{
  const {plots,roadGap,roomSites}=await mod('districts');
  const {charted}=await mod('survey');
  g.seed({chapter:4,actor:'zeus',beat:1,x:53,z:13,wildlife:[],angle:0,port:'main',aboard:false,paused:false});
  const r=s().deeds.reign,run=n=>{while(n-->0)g.tick(.04)};
  for(const n of a.nodes.filter(n=>n.z<80)){
    test(roadGap(n.x,n.z)>.3,'road clear of '+n.id);
    test(Array.from({length:24},(_,i)=>i*.2618).some(b=>a.walkable(n.x+1.8*Math.cos(b),n.z+1.8*Math.sin(b))),'reachable '+n.id);
  }
  const cove=a.docks.cove;
  test(a.walkable(cove.land.x,cove.land.z)&&a.shore(cove.water.x,cove.water.z)<0,'cove landing');
  const old=r.bridge;r.bridge=false;
  test(!a.walkable(61,13)&&!g.goTo({x:61,z:13}),'river is closed');
  for(const ability of ['leap','dodge','bronzeCharge']){
    g.seed({x:53,z:13});g.keyMove('right',true);run(3);g[ability]();run(66);g.keyMove('right',false);
    test(s().x<58,ability+' obeys bank');
  }
  test(g.goTo({x:71,z:13}),'find detour');
  let north=99;
  for(let n=0;n<1600&&a.distance(s(),{x:71,z:13})>.22;n++){g.tick(.04);north=Math.min(north,s().z)}
  test(north< -20&&s().x>70,'headwater footpath');
  r.bridge=old;
  for(const plot of plots){
    test(g.walkToPlace(plot.id),'locate '+plot.id);
    waitFor(()=>s().z>195,'entered '+plot.id);
    test(r.house===plot.id,'right building');
    test(g.walkInside('work'),'walk to host');waitFor(()=>s().paused||s().near?.key==='work','reach host');
    if(s().paused)shut();
    test(g.walkInside('out'),'street door');waitFor(()=>s().z<100,'leave '+plot.id);
    test(a.distance(s(),a.places[plot.id])<3&&a.walkable(s().x,s().z),'safe return');
  }
  g.seed({x:45,z:-42,chapter:1,beat:3,actor:'kronos'});
  g.interact({kind:'place',id:'court'});
  test(s().z>280,'palace threshold');
   for(const x of [-15,15]){
     test(a.height(x,238)===1&&a.height(x,234.2)>1&&a.height(x,230)===3,'gallery steps');
     test(!a.walkable(Math.sign(x)*12,231)&&a.walkable(x,231),'gallery accessible from staircase');
   }
  for(const p of roomSites(s())){
    if(p.key==='out'||p.key==='side'||p.key==='court')continue;
    test(g.goTo(p),'walk to '+p.key);
    waitFor(()=>a.distance(s(),p)<.26,'reached '+p.key);
    test(charted(s(),p),'charted '+p.key);
  }
  test(g.walkInside('side'),'service exit');waitFor(()=>s().z<100,'outside via kitchen');
  test(a.distance(s(),a.places.sideGate)<3,'kitchen exit');
  g.seed({chapter:4,beat:1,actor:'poseidon',x:60,z:-6});
  g.interact({kind:'place',id:'fall'});
  const {origin,depthSites}=await mod('depth');
  test(r.room==='fall','grotto');
  g.seed({x:0,z:origin-6});test(g.talent(),'dive at the mill');
  const use=()=>g.interact(depthSites(r).find(p=>p.key==='cache'));
  use();test(r.chambers.fall,'millrace cleared');use();test(s().z>-100,'back to spring');
  g.seed({x:81,z:2.36,inventory:{grain:1}});g.interact({kind:'place',id:'mill'});
  g.walkInside('work');waitFor(()=>g.count('rations')===2,'mill makes food');
 });console.log('Crossing rules, high trail, materials, all village doors, palace rooms and mill passed');
 await p.evaluate(async()=>{
  g.restart();
  window.advance=n=>{for(let i=0;i<n;i++)g.tick(.04)};
  window.arrive=(id,done)=>{test(g.walkToPlace(id),'head for '+id);waitFor(done,'reach '+id);};
  window.take=i=>{
   document.querySelector('.skip:not([hidden])')?.click();
   const choice=document.querySelectorAll('.answers button.answer')[i];
   test(choice,'option '+i);choice.click();
  };
  window.cross=id=>{
    if(!s().aboard)arrive(id,()=>s().aboard);
    arrive(id,()=>!s().aboard);
  };
  const {calling,verses}=await mod('coasts');
  window.playAll=()=>{
    const d=s().deeds.isles;
    for(const verse of verses){
      waitFor(()=>!calling(d,s().clock),'hear the beat');
      for(const [slot,note] of verse.entries()){
        if(!slot&&!d.beats){
          test(g.hitShield(1),'lift an incorrect shield');waitFor(()=>d.drum.carried===1,'wrong pickup');
          test(g.hitShield('rack'),'walk to rack');waitFor(()=>d.drum.carried==null,'reject wrong shield');
          test(d.drum.index===0&&d.drum.guide,'retry without losing progress');
        }
        test(g.hitShield(note),'approach '+note);waitFor(()=>d.drum.carried===note,'lift shield '+note);
        test(g.hitShield('rack'),'walk to trestle');waitFor(()=>d.drum?.carried==null,'hang shield '+note);
        test(d.bronze||d.drum.index===(slot+1)%verse.length,'placed in order');
      }
    }
    test(d.bronze,'parry');shut();
  };
  g.seed({chapter:4,beat:1,actor:'zeus',port:'main',aboard:false,...a.docks.main.land,wildlife:[],paused:false});
  cross('cave');test(s().port==='east','Crete');
  arrive('shields',()=>s().paused);shut();
  test(s().deeds.isles.drum,'bronze call');
  playAll();
  arrive('springBowl',()=>s().paused);shut();test(s().deeds.isles.spring,'spring');
  cross('smithy');test(s().port==='west','West');
  arrive('pouring',()=>s().paused);solveTask();take(0);test(s().deeds.isles.hot,'took bronze');
  advance(255);test(!s().deeds.isles.hot,'cooling is recoverable');
  arrive('pouring',()=>s().paused);solveTask();take(1);advance(275);test(s().deeds.isles.hot.guide,'no timer route');
  arrive('quench',()=>s().paused);solveTask();take(1);
  test(s().deeds.isles.forged==='clasp','clasp');const hp=g.maxHealth();
  arrive('quench',()=>s().paused);solveTask();take(0);test(g.maxHealth()===hp-2&&s().vitality===g.maxHealth(),'free recast');
  cross('refuge');test(s().port==='lamps','lamps');
  s().deeds.lamps=3;
  const d=s().deeds.isles;
  window.turn=(id,i)=>{const n=d.rays[i];arrive(id,()=>d.rays[i]!==n);};
  turn('lanternHill',0);turn('lanternHill',0);test(!d.pilot,'two lights needed');
  turn('southLens',1);turn('southLens',1);
  turn('southLens',1);shut();test(s().deeds.isles.pilot,'pilot');
  test(g.ferry('east')&&s().port==='east'&&a.walkable(s().x,s().z),'pilot crosses');
  test(g.ferry('main')&&s().port==='main','mainland ferry');
  g.seed({chapter:5,beat:1});
  test(g.nextChapter()!==false&&s().actor==='poseidon'&&s().aboard,'storm');
  arrive('saffron',()=>s().paused);shut();
  test(s().deeds.isles.saved[0]==='saffron','baker first');
  test(!s().deeds.isles.breaker,'rescue route is clear');arrive('indigo',()=>s().paused);shut();
  test(s().actor==='zeus'&&!s().aboard&&s().beat===1&&s().deeds.isles.convoy,'both cargoes');

  g.seed({chapter:7,beat:3,actor:'demeter',port:'main',aboard:false,x:6,z:15,paused:false});
  const hearts=g.maxHealth();
  arrive('field',()=>s().paused);take(1);
  test(g.destination().place==='house','open the hearth');
  arrive('house',()=>s().paused);shut();
  test(s().actor==='hermes'&&g.maxHealth()===hearts+1&&s().z<100,'baker’s ending');
 });console.log('Shield rhythm, cooling, recasting, pilot, sea rescue and shared hearth passed');
}
if(!fixture){
 await p.reload();await p.locator('#continue-journey').click();await p.locator('#advance').waitFor();
 await p.evaluate(async()=>{
  const ver=new URL(document.querySelector('script[src*="screen.js"]').src).search;
  const g=await import('./engine.js'+ver);
  const t=g.getState().deeds.legends.trophies;
  if(!t.ouranos||!t.kronos||t.typhon?.wins!==2)throw Error('lost duel rewards on reload');
  if(!g.complete()||!g.getState().deeds.crownedCity||!g.getState().deeds.echoes)throw Error('lost finished journey');
 });
 await p.locator('#codex').click();await p.locator('[data-act="kingdom"]').click();
 await p.locator('.kr-profile').first().waitFor();
 console.log('Campaign reload and linked kingdom passed');await require('./kingdom.cjs')(p,mobile);
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
