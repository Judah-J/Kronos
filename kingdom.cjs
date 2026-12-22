// Execute against a real completed story, including both screens and the reload gate.
if(require.main===module)require('./smoke.cjs');
module.exports=async function kingdomChecks(p,mobile){
 const shot=async label=>{if(process.env.SHOTS)await p.screenshot({path:'../highshore-'+label+(mobile?'-m':'')+'.png'});};
 const btn=k=>p.locator('#realm [data-k="'+k+'"]');
 const press=k=>btn(k).filter({visible:true}).first().click();
 const assert=(flag,msg)=>{if(!flag)throw Error(msg)};

 const read=()=>p.evaluate(()=>{
   const k='cronus.journeys.2.',player=JSON.parse(localStorage.getItem(k+sessionStorage.getItem(k+'tab')));
   const id=sessionStorage.getItem('kronos.activeKingdom-'+player.id);
   return player.towns[id];
 });
 const open=async name=>{await p.locator('#kr-new input').fill(name);await p.locator('#kr-new button').click();await p.locator('#kr-view').waitFor();};

 await open('Judah');await p.waitForTimeout(400);
 const current=async()=>{await p.evaluate(()=>window.dispatchEvent(new Event('blur')));return (await read()).hero;};
 // The renderer limits simulated time per frame on slow displays.
 const settle=()=>p.evaluate(()=>new Promise(done=>{
   let elapsed=0,prev=performance.now();
   const next=now=>{
     elapsed+=Math.max(0,Math.min(90,now-prev));prev=now;
     if(elapsed>=750)done();else requestAnimationFrame(next);
   };
   requestAnimationFrame(next);
 }));
 await p.keyboard.press('d');await settle();
 assert((await current()).x===1,'single key press');
 await p.keyboard.down('a');await p.waitForTimeout(530);await p.keyboard.up('a');await settle();
 const step=await current();assert(step.x<1,'held movement');
 const land=p.locator('#kr-view'),r=await land.boundingBox();
 const u=Math.min(1.3,Math.max(.58,r.width/1100),Math.max(.65,r.height/510));
 const position={x:r.width/2+(0-step.x)*72*u-72*u,y:r.height*.52+(1-step.x)*38*u};
 if(mobile)await land.tap({position});else await land.click({position});
 await settle();await settle();
 assert((await current()).z===1,'walking to bare soil');
 await press('get-wood');await press('get-clay');
 await p.waitForFunction(()=>+document.querySelector('[data-k="get-clay"] b')?.textContent>=4);
 await press('plans');await press('plan-house');await p.waitForTimeout(300);await press('place');
 await btn('plans').waitFor();await p.waitForTimeout(300);
 await p.keyboard.press('b');await btn('plan-house').waitFor();await press('cancel');
 const original=await read();assert(original.sites[0]?.type==='house'&&original.stock.wood===3&&original.stock.clay===2,'house cost');
 await p.reload();await p.locator('#kr-view').waitFor();
 assert((await read()).sites.length===1,'refresh restore');
 await press('council');await press('vote-begin');await press('vote-work0');await press('vote-formation');
 assert((await read()).council?.jobs[0]===1&&(await read()).council.formation===1,'council jobs and tactics');
 await press('cancel');
 const canvas=p.locator('#kr-view');
 const clickHouse=async()=>{
    const saved=await read(),q=saved.sites[0],a=saved.hero;
    const r=await canvas.boundingBox();
    const scale=Math.min(1.3,Math.max(.58,r.width/1100),Math.max(.65,r.height/510));
    await canvas.click({position:{x:r.width/2+((q.x-a.x)-(q.z-a.z))*72*scale,y:r.height*.52+(((q.x-a.x)+(q.z-a.z))*38-30)*scale}});
 };
 await p.waitForTimeout(480);await clickHouse();await press('paint');await press('move');await press('place');await btn('plans').waitFor();
 const moved=(await read()).sites[0];assert(moved.paint===1&&(moved.x!==original.sites[0].x||moved.z!==original.sites[0].z),'paint and move');
 await press('get-flint');await p.waitForFunction(()=>+document.querySelector('[data-k="get-flint"] b')?.textContent>1);
 await btn('plans').waitFor();await press('watch');await press('enlist');await press('place');await btn('plans').waitFor();
 await press('get-grain');await btn('plans').waitFor();await press('get-wood');await btn('plans').waitFor();
 await press('watch');await press('enlist');await press('hire');await press('cancel');
 assert((await read()).defense.roster.length===1,'recruited a guard');
 await press('watch');await press('alarm');await p.waitForTimeout(500);await shot('warning');
 assert((await read()).defense.warning,'raid warning');
 await press('list');
 const [file]=await Promise.all([p.waitForEvent('download'),p.locator('#kr-list button').last().click()]);
 await open('Second');assert(!(await read()).sites.length,'clean slot');
 await press('list');
 await p.locator('#kr-import').setInputFiles(await file.path());
 await p.locator('#kr-view').waitFor();
 const copy=await read();assert(copy.sites.length===2&&copy.id!==original.id&&copy.name!==original.name,'backup');
 if(process.argv.includes('raid')){
   await press('watch');await press('front');
   await btn('strike').waitFor({timeout:70000});await p.waitForTimeout(900);await shot('raiders');
   await press('strike');await p.waitForTimeout(4900);const live=await current();
   const d=(await read()).defense;assert(d.foes.some(q=>q.hp<6)||d.foes.length<4,'lightning strike');
   console.log('Defence UI and Zeus in combat',live);
 }
 await press('exit');await p.locator('#save-players').click();await p.locator('#ps-new input').fill('Another player');await p.locator('#ps-new button').click();
 await p.locator('[data-trial="classic"]').click();await p.locator('.skip').click();await p.locator('#codex').click();
 assert(!await p.locator('[data-act="kingdom"],[data-act="after"]').count(),'new player locked');
 await p.locator('#close').click();await p.reload();await p.locator('#continue-journey').click();await p.locator('#codex').click();
 assert(!await p.locator('[data-act="kingdom"]').count(),'locked after reload');
 console.log('Real walking, gathering, editing, recruiting, raids, player isolation, story lock and backups passed',mobile);
};
