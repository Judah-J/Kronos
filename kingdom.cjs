// Browser acceptance check. Run against the game with node kingdom.cjs [mobile].
const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL,args:['--enable-unsafe-swiftshader']});
try{
 const mobile=process.argv.includes('mobile');
 const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:800},hasTouch:mobile,isMobile:mobile});
 p.setDefaultTimeout(20000);
 p.on('pageerror',e=>{console.log('ERROR',e.message,e.stack);process.exitCode=1});
 p.on('response',r=>{if(r.status()>=400){console.log('HTTP',r.status(),r.url());process.exitCode=1}});
 const shot=async label=>{if(process.env.SHOTS)await p.screenshot({path:'../highshore-'+label+(mobile?'-m':'')+'.png'});};
 const btn=k=>p.locator('#realm [data-k="'+k+'"]');
 const press=k=>btn(k).filter({visible:true}).first().click();
 const assert=(flag,msg)=>{if(!flag)throw Error(msg)};
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('kronos.kingdom.1.'+sessionStorage.getItem('kronos.activeKingdom'))));
 const open=async name=>{await p.locator('#kr-new input').fill(name);await p.locator('#kr-new button').click();await p.locator('#kr-view').waitFor();};
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,145))});
 await p.goto(process.env.KRONOS_URL||'http://localhost:8000/');
 await p.locator('.skip').click();
 await p.locator('#codex').click();await p.locator('[data-act="kingdom"]').click();
 await open('Judah');await p.waitForTimeout(750);await shot('start');
 await press('get-wood');await press('get-clay');await p.waitForFunction(()=>document.querySelector('[data-k="get-clay"] b')?.textContent==='2');await press('plans');await shot('build');
 await press('plan-house');await p.waitForTimeout(400);await shot('place');
 await press('place');await btn('plans').waitFor();await p.waitForTimeout(500);await shot('home');
 const original=await read();assert(original.sites[0]?.type==='house'&&original.stock.wood===0&&original.stock.clay===0,'house cost');
 await p.reload();await p.locator('#kr-view').waitFor();
 assert((await read()).sites.length===1,'refresh restore');
 const canvas=p.locator('#kr-view');
 const clickHouse=async()=>{
    const saved=await read(),q=saved.sites[0],a=saved.hero;
    const r=await canvas.boundingBox();
    const scale=Math.min(1.3,Math.max(.58,r.width/1100),Math.max(.65,r.height/510));
    await canvas.click({position:{x:r.width/2+((q.x-a.x)-(q.z-a.z))*72*scale,y:r.height*.52+(((q.x-a.x)+(q.z-a.z))*38-30)*scale}});
 };
 await p.waitForTimeout(480);await clickHouse();await press('paint');await press('move');await press('place');await btn('plans').waitFor();
 const moved=(await read()).sites[0];assert(moved.paint===1&&(moved.x!==original.sites[0].x||moved.z!==original.sites[0].z),'paint and move');
 await press('list');
 const [file]=await Promise.all([p.waitForEvent('download'),p.locator('#kr-list button').last().click()]);
 await open('Second');assert(!(await read()).sites.length,'clean slot');
 await press('list');
 await p.locator('#kr-import').setInputFiles(await file.path());
 await p.locator('#kr-view').waitFor();
 const copy=await read();assert(copy.sites.length===1&&copy.id!==original.id&&copy.name!==original.name,'backup');
 await press('exit');await p.locator('.skip').waitFor();
 await p.locator('.skip').click();await p.locator('#codex').click();await p.locator('[data-act="kingdom"]').click();
 await p.locator('#kr-menu').waitFor();
 assert(await p.locator('.kr-profile').count()===3,'all profiles');
 await p.getByRole('button',{name:/^Judah /}).first().click();await press('exit');
 await p.reload();await p.locator('.skip').waitFor();
 console.log('Gathering, building, refresh, player separation, export, import, island and fresh story passed',mobile);
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
