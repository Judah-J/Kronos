const assert=require('node:assert/strict');
const {chromium}=require('playwright');

(async()=>{
 const mobile=process.argv.includes('mobile');
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||undefined,args:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:850},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'});
  page.setDefaultTimeout(18000);
  page.on('pageerror',error=>{console.error(error);process.exitCode=1;});
  await page.route('**/engine.js?*',async route=>{
    const response=await route.fetch();
    await route.fulfill({response,body:await response.text()+'\nexport function seedBattle(){ const {x,z}=places.arena; Object.assign(state,{chapter:1,beat:0,x:x-2,z,wildlife:[]}); changed(); interact({kind:"place",id:"arena"}); }\n'});
  });
  await page.goto(process.env.KRONOS_URL||'http://localhost:8687/');
  await page.locator('[data-trial=classic]').click();
  await page.locator('.skip').click();
  await page.getByRole('status').filter({hasText:'Journey saved on this device'}).waitFor({state:'attached'});
  const attach=()=>page.evaluate(async()=>{
    const version=new URL(document.querySelector('script[src*="screen.js"]').src).search;
    window.g=await import('./engine.js'+version);
    window.f=await import('./footprints.js'+version);
    window.until=(test,label)=>{
      for(let i=0;i<2600&&!test();i++)g.tick(.035);
      if(!test())throw Error(label);
    };
    window.explore=id=>{
      if(!g.legend('walk',id))throw Error('Cannot follow '+id);
      until(()=>g.getState().deeds.legends.outing?.id===id,'Stopped before '+id);
    };
  });
  await attach();
  await page.locator('#legends').click();
  await page.locator('[data-legend=walk-r0]').click();
  await page.waitForFunction(()=>!document.querySelector('#panel').open);
  await page.evaluate(()=>until(()=>g.getState().deeds.legends.outing?.id==='r0','First trail'));
  await page.reload();
  await page.locator('#resume-journey').waitFor();
  assert.match(await page.locator('#resume-chapter').textContent(),/Chapter I ·/);
  assert.ok(await page.locator('#resume-objective').textContent());
  assert.match(await page.locator('#resume-recovery').textContent(),/The two thumbprints.*restart/);
  if(process.env.SHOTS)await page.locator('#resume-journey').screenshot({path:'../ceramic-resume'+(mobile?'m':'')+'.png'});
  await page.locator('#continue-journey').click();
  await attach();
  await page.evaluate(()=>{
    if(g.getState().deeds.legends.outing)throw Error('Partial trail carried through');
  });
  for(const id of ['r0','r1','r2']){
    await page.evaluate(id=>{
      explore(id);
      const d=g.getState().deeds.legends,a=d.outing,start=g.getState().clock;
      while(d.outing){
        const [p]=f.trailStep(a),n=a.n,carry=a.carry;
        const gap=()=>Math.hypot(p.x-g.getState().x,p.z-g.getState().z);
        if(gap()>1.2){
          if(!g.goTo(p))throw Error('Cannot reach '+p.kind);
          until(()=>gap()<=1.35||a.n!==n,'Walk to '+p.kind);
        }
        if(a.n!==n||carry!==a.carry||!d.outing)continue;
        if(p.kind==='plug')g.attack();
        if(p.kind==='print')g.leap();
        until(()=>!d.outing||a.n!==n||carry!==a.carry,'Act at '+p.kind);
      }
      if(id==='r0'&&(g.getState().clock-start>12||g.count('provisions')<2))throw Error('Opening payoff');
    },id);
    if(id!=='r2'){
      await page.locator('#conversation:not([hidden])').waitFor();
      await page.keyboard.press('Escape');
    }
  }
  // A narrow screen can split the potter’s speech across several pages.
  const sail=page.getByRole('button',{name:'Try the sail',exact:true});
  for(let i=0;i<12&&!await sail.isVisible();i++)await page.keyboard.press('e');
  await sail.click();
  await page.locator('#field').waitFor();
  assert.match(await page.locator('#field .field-head b').textContent(),/potter’s skiff/);
  assert.equal(await page.evaluate(()=>g.boat()),false);
  await page.reload();
  await page.locator('#resume-journey').waitFor();
  assert.match(await page.locator('#resume-recovery').textContent(),/The potter’s skiff.*restart/);
  await page.locator('#continue-journey').click();
  await attach();
  await page.waitForFunction(()=>!g.getState().paused);
  await page.evaluate(()=>{
    g.legend('walk','sail');
    until(()=>g.getState().paused,'Did not reach the skiff');
  });
  await page.locator('#field').waitFor();
  if(mobile)await page.locator('[data-play=act]').tap();
  else await page.keyboard.press('Space');
  await page.getByText('Back in harbor',{exact:true}).waitFor();
  await page.locator('#back-play').click();
  assert.equal(await page.evaluate(()=>g.getState().deeds.legends.gear.sail),true);

  await page.evaluate(()=>g.seedBattle());
  assert.equal(await page.evaluate(()=>g.getState().encounter?.name),'Bronze Boar');
  await page.reload();
  await page.locator('#resume-journey').waitFor();
  assert.match(await page.locator('#resume-recovery').textContent(),/Bronze Boar.*restart/);
  await page.locator('#continue-journey').click();
  await attach();
  assert.equal(await page.evaluate(()=>g.getState().encounter),null);
  assert.equal(await page.evaluate(()=>g.getState().deeds.legends.kiln),3);
  console.log('Opening payoff, sail trial, save confirmation, side quest restart and boss checkpoint passed',mobile);
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
