// Playwright test of the actual Kingdoms dialog inside a disposable player profile.
// The fixture replaces the bootstrap in this browser context only.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||undefined});
 try{
 const mobile=process.argv.includes('mobile');
 const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1340,height:860},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'});
 p.setDefaultTimeout(25000);
 p.on('pageerror',e=>{console.error(e.stack);process.exitCode=1});
 p.on('response',r=>{if(r.status()>=400){console.log('HTTP error',r.status(),r.url());process.exitCode=1}});
 await p.route('**/screen.js?*',async route=>{
   const ver=new URL(route.request().url()).search;
   await route.fulfill({contentType:'text/javascript',body:`
    import {kingdoms} from './kingdom.js${ver}';
    import {fresh,plans} from './polis.js${ver}';
    const q=fresh('Asteria','test');
    q.defense.due=10000;q.learned=Object.keys(plans);
    q.sites=[{x:1,z:1,type:'house',hp:14},{x:-1,z:1,type:'barracks'},{x:-8,z:0,type:'harbor'}];
    for(const k of Object.keys(q.stock))q.stock[k]=24;
    const player={id:'test',towns:{test:JSON.parse(sessionStorage.getItem('fixture')||'null')||q}};
    window.read=()=>player.towns.test;
    const players={active:()=>player,unlocked:()=>true,sync:()=>{},town:s=>{sessionStorage.setItem('fixture',JSON.stringify(s));player.towns.test=structuredClone(s);return true;}};
    const icon=id=>'<svg class="icon"><use href="#i-'+id+'"/></svg>';
    const k=kingdoms({players,icon,cue:()=>{},victory:()=>false,canBring:()=>null,toggleSound:()=>{}});
    k.open('test');
   `});
 });
 await p.goto(process.env.KRONOS_URL||'http://localhost:8687/');
 const read=()=>p.evaluate(()=>window.read());
 const sel=id=>'#realm [data-k="'+id+'"]';
 const press=id=>mobile?p.tap(sel(id)):p.click(sel(id));
 const shot=async id=>{if(process.env.SHOTS)await p.screenshot({path:'../ceramic-port-'+id+(mobile?'-m':'')+'.png'})};
 const land=p.locator('#kr-view');
 const ground=async(x,z,h=0)=>{
   const r=await land.boundingBox(),u=Math.min(1.3,Math.max(.58,r.width/1100),Math.max(.65,r.height/510));
   const {hero:a}=await read();
   const position={x:r.width/2+(x-z-a.x+a.z)*72*u,y:r.height*.52+((x+z-a.x-a.z)*38-h)*u};
   if(mobile)await land.tap({position});else await land.click({position});
 };
 await land.waitFor();await p.waitForTimeout(400);
 await ground(1,1,26);await press('rotate');await press('cancel');
 assert.equal((await read()).sites[0].turn,1);
 await ground(0,-3,8);await press('remove');await press('clear');
 await p.waitForFunction(()=>read().cleared.length===1);
 await press('plans');await press('plan-house');await press('rotate');await p.waitForTimeout(200);
 await ground(0,-3);await press('place');await p.waitForFunction(()=>read().sites.length===4);
 assert.equal((await read()).sites[3].turn,1);
 await press('workers');await press('worker-0');await press('duty-wood');await press('cancel');
 await press('watch');await press('enlist');
 for(const id of ['spear','bow','horse']){await press('train-'+id);await press('hire');}
 await press('home');await p.waitForTimeout(200);await shot('training');await press('cancel');
 assert.deepEqual((await read()).defense.roster.map(q=>q.arm),['spear','bow','horse']);
 await press('sail');await press('outfit');await shot('chart');
 await press('sail-0');await p.waitForTimeout(330);await shot('landing');
 await press('get-wood');await p.waitForFunction(()=>read().away?.cargo.wood>0);
 const old=await read();assert.equal(old.away.cargo.wood,4);
 await p.reload();await land.waitFor();await p.waitForTimeout(200);assert.equal((await read()).away.cargo.wood,4);
 await shot('reload');await press('goal');await p.waitForTimeout(300);await shot('map');await press('home');
 for(let i=0;i<38&&!(await p.locator(sel('treasury')).isVisible());i++){
   for(const k of ['storm','strike']){
     const button=p.locator(sel(k));
     if(!mobile){await p.keyboard.press(k==='strike'?'Space':'v');continue;}
     if(await button.isVisible()&&await button.isEnabled()){
       // Touch the visible control. A cooldown or a killing blow can land during the tap.
       const r=await button.boundingBox();
       if(r)await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);
     }
   }
   await p.waitForTimeout(430);
 }
 await press('treasury');await p.waitForFunction(()=>read().away?.won);
 await shot('vault');await press('return');await p.waitForFunction(()=>!read().away);
 const home=await read();assert.equal(home.stock.wood,old.stock.wood+4);assert.equal(home.routes[0].wins,1);
 await p.reload();await land.waitFor();assert.equal((await read()).sites[0].duties[0],'wood');
 await press('sail');await press('sail-1');await press('return');await p.waitForFunction(()=>!read().away);
 await press('sail');await press('sail-2');await press('goal');await p.waitForTimeout(300);await shot('cape');await press('return');await p.waitForFunction(()=>!read().away);
 console.log('Clear, build, rotate, assign, train, sail, gather, reload, battle, loot and return passed',mobile);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
