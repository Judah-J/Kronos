const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const mobile=process.argv.includes('mobile');
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||undefined,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1160,height:800},isMobile:mobile,hasTouch:mobile});
 p.setDefaultTimeout(18000);
 p.on('pageerror',e=>{console.error(e);process.exitCode=1;});
 // Fix the test clock, never ship a shortcut to the encounter.
 await p.route('**/screen.js?*',async r=>{
   const response=await r.fetch();
   await r.fulfill({response,body:(await response.text()).replace('seaFrame(dt);','if(!window.fixed)seaFrame(dt);')});
 });
 await p.route('**/engine.js?*',async r=>{
   const response=await r.fetch();
   await r.fulfill({response,body:await response.text()+'\nexport function position(part){stopTravel();Object.assign(state,part);refreshNear();changed();}'});
 });
 await p.goto(process.env.KRONOS_URL||'http://localhost:8000/');
 await p.locator('[data-trial="classic"]').click();await p.locator('.skip').click();
 const setup=()=>p.evaluate(async()=>{
   window.fixed=true;
   const mod=id=>import('./'+id+'.js'+new URL(document.querySelector('script[src*="screen.js"]').src).search);
   window.g=await mod('engine');window.a=await mod('island');window.step=(await mod('crossing')).seaFrame;
 });
 const snap=async id=>{if(process.env.SHOTS){await p.waitForTimeout(450);await p.screenshot({path:'../dragon-'+id+(mobile?'-m':'')+'.png'});}};
 await setup();await p.waitForFunction(()=>!g.getState().paused);
 await p.evaluate(()=>{
   const d=g.getState().deeds;
   d.flame=1e6;d.lit=d.storm=d.fallen=true;d.chaptersWon=127;
   g.position({x:-52,z:-57,chapter:7,beat:5,actor:'persephone',aboard:false,port:'main'});
   g.interact({kind:'place',id:'gates'});
   if(!document.querySelector('#crossing'))throw Error(JSON.stringify([g.destination(),g.getState().paused,d.flame,g.getState().near]));
 });
 const tap=selector=>mobile?p.locator(selector).tap():p.locator(selector).click();
 const mode=()=>p.locator('#crossing').getAttribute('data-mode');
 const play=async(phase,extra=0)=>p.evaluate(([phase,extra])=>{
   const deck=document.querySelector('#crossing');
   for(let i=0;i<1300;i++){
     if(['won','lost'].includes(deck.dataset.mode)||Number(deck.dataset.phase)===phase&&deck.dataset.mode==='run'&&extra--<=0)break;
     const keys=[...deck.querySelectorAll('.lit')].map(el=>el.dataset.key);
     for(const [code,name] of Object.entries({KeyA:'left',KeyD:'right',KeyQ:'jump',KeyS:'duck',Space:'throw'}))
       window.dispatchEvent(new KeyboardEvent(keys.includes(name)?'keydown':'keyup',{code}));
     step(.05);
   }
   return deck.dataset.phase;
 },[phase,extra]);
 assert.equal(await mode(),'ready');await snap('guard');
 await tap('[data-start]');await p.evaluate(()=>step(50));assert.equal(await mode(),'lost');
 await tap('[data-start]');
 assert.equal(await play(2,17),'2');await snap('three');
 await p.keyboard.press('Escape');assert.equal(await mode(),'paused');
 await tap('[data-retreat]');assert.equal(await p.evaluate(()=>g.getState().deeds.guardian),undefined);
 await p.reload();await p.locator('#continue-journey').click();await setup();
 await p.waitForFunction(()=>!g.getState().paused);
 assert.equal(await p.evaluate(()=>g.getState().deeds.gatePhase),1);
 await p.keyboard.press('e');await tap('[data-start]');
 assert.equal(await play(3,27),'3');await snap('pursuit');
 assert.equal(await play(4,88),'4');await snap('bloom');
 await play(5);assert.equal(await mode(),'won');await snap('dawn');
 assert.equal(await p.evaluate(()=>g.getState().deeds.guardian),true);
 await tap('[data-start]');assert.equal(await p.evaluate(()=>g.getState().beat),6);
 const reward=await p.evaluate(async()=>{
   const query=new URL(document.querySelector('script[src*="screen.js"]').src).search;
   const {gateGift,allowed,village,fresh,restore}=await import('./polis.js'+query);
   const d=g.getState().deeds;
   const s=fresh('Spring','a');
   const locked=!allowed(s,'guardian');
   const grant=gateGift(s,d);
   const v=village(s,()=>{},()=>{},false);
   Object.assign(s.stock,{clay:10,flint:12});
   for(const id of ['guardian','wall']){
     v.propose(id);v.place();
     for(let i=0;i<400&&v.busy();i++)v.tick(.04,{});
     v.select(s.sites.find(o=>o.type===id));v.work(id==='guardian'?'blades':'obsidian');
   }
   const town=restore(JSON.parse(JSON.stringify(s)),s.id);
   return [locked,grant,gateGift(town,d),town.shards,town.blades,town.sites.some(q=>q.obsidian),gateGift(town,{guardian:true,houndWins:1})];
 });
 assert.deepEqual(reward,[true,3,0,0,true,true,2]);
 console.log('Cerberus, phase retry, reload, story exit, guardian statue, wall, blades, town restore and rematch rewards passed',mobile);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
