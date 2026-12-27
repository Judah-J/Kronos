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
 await setup();
 await p.evaluate(()=>g.position({x:-49,z:90,chapter:4,beat:0,actor:'zeus',aboard:true,port:'main'}));
 await snap('world');
 await p.evaluate(()=>g.position({x:-50,z:90}));
 await p.keyboard.press('e');
 const mode=()=>p.locator('#crossing').getAttribute('data-mode');
 assert.equal(await mode(),'ready');
 await snap('ready');
 await p.reload();await p.locator('#continue-journey').click();await setup();
 await p.waitForFunction(()=>!g.getState().paused);
 assert.equal(await p.evaluate(()=>g.destination().place),'dragon');
 await p.keyboard.press('e');
 const tap=async selector=>mobile?p.locator(selector).tap():p.locator(selector).click();
 await tap('[data-start]');
 await p.evaluate(()=>step(1.8));assert.equal(await mode(),'warn');await snap('bite');await p.evaluate(()=>step(.92));await snap('jaws');
 await p.keyboard.press('Escape');assert.equal(await mode(),'paused');
 await p.keyboard.press('Space');await p.evaluate(()=>step(50));assert.equal(await mode(),'lost');
 await tap('[data-start]');await p.evaluate(()=>step(1.6));
 await p.keyboard.down('d');await p.evaluate(()=>step(.55));await p.keyboard.up('d');
 await p.evaluate(()=>step(1.1));assert.equal(await mode(),'open');
 await tap('[data-key="throw"]');await p.evaluate(()=>step(.5));
 assert.equal(await p.locator('#crossing meter').last().getAttribute('value'),'8');
 await p.keyboard.press('Escape');await tap('[data-retreat]');
 assert.equal(await p.evaluate(()=>g.count('scale')),0);
 await p.keyboard.press('e');await tap('[data-start]');
 async function defend(attacks){
 for(const label of attacks){
   await p.evaluate(label=>{
     const deck=document.querySelector('#crossing');
     for(let i=0;i<2400;i++){
       const {mode,phase,attack}=deck.dataset;
       if(mode==='won'||mode==='lost'||mode==='impact'&&attack===label||label==='last'&&phase==='3'&&mode==='open')break;
       const k=deck.querySelector('.lit')?.dataset.key;
       for(const [code,name] of Object.entries({KeyA:'left',KeyD:'right',KeyQ:'jump',KeyS:'duck',Space:'throw'}))
         window.dispatchEvent(new KeyboardEvent(k===name?'keydown':'keyup',{code}));
       step(.05);
     }
   },label);
   await snap(label);
 }
 assert.equal(await mode(),'won');
 }
 await defend(['wave','tail','breath','spines','last','won']);
 await p.reload();await p.locator('#continue-journey').click();await setup();
 assert.deepEqual(await p.evaluate(()=>[g.destination().place,g.count('scale'),g.count('ore'),g.count('flint'),g.count('silver'),g.walkToPlace('dragon')]),['smithy',1,1,2,6,false]);
 await p.waitForFunction(()=>!g.getState().paused);
 await p.evaluate(()=>g.position({x:-119,z:106,port:'west',aboard:false}));
 await snap('isle');
 await p.keyboard.press('e');assert.equal(await mode(),'ready');
 await snap('smith');
 await tap('[data-start]');await p.evaluate(()=>step(55));assert.equal(await mode(),'lost');
 await tap('[data-start]');await p.keyboard.press('Escape');await tap('[data-retreat]');
 assert.deepEqual(await p.evaluate(()=>[g.count('scale'),!!g.getState().deeds.isles.trialWon]),[1,false]);
 await p.keyboard.press('e');await tap('[data-start]');
 await defend(['slam','quake','sweep','ingot','won']);
 assert.deepEqual(await p.evaluate(()=>[g.count('scale'),g.getState().deeds.isles.trialWon]),[1,true]);
 await tap('[data-start]');await tap('.quit-work');
 await p.reload();await p.locator('#continue-journey').click();await setup();
 await p.waitForFunction(()=>!g.getState().paused);
 assert.deepEqual(await p.evaluate(()=>[g.count('scale'),g.getState().deeds.isles.trialWon]),[1,true]);
 await p.keyboard.press('e');await p.locator('.quit-work').waitFor();
 assert.equal(await p.locator('#crossing').count(),0);
 console.log('Both battles, losses, retries, retreats, rewards, reloads and return to crafting passed',mobile);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
