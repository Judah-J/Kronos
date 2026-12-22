// Independent browser stores and a test double for Puter. No player credentials.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL,args:['--enable-unsafe-swiftshader']});
 const remote=new Map();
 try{
 async function device(user){
   const p=await browser.newPage({reducedMotion:'reduce'});
   p.setDefaultTimeout(18000);
   p.on('pageerror',e=>{console.log(e.message);process.exitCode=1;});
   await p.exposeFunction('readSlot',k=>remote.get(user+k)||null);
   await p.exposeFunction('writeSlot',(k,val)=>{remote.set(user+k,val);return true;});
   await p.addInitScript(id=>{
    window.puter={auth:{isSignedIn:()=>!!sessionStorage.testid,getUser:async()=>({uuid:id,username:id}),signIn:async()=>sessionStorage.testid=id,signOut:async()=>sessionStorage.removeItem('testid')},kv:{get:window.readSlot,set:window.writeSlot}};
   },user);
   await p.goto(process.env.KRONOS_URL||'http://localhost:8000/');
   await p.locator('[data-trial="classic"]').click();await p.locator('.skip').click();await p.locator('#save-players').click();return p;
 }
 const sign=async p=>{await p.locator('#ps-auth').click();await p.locator('#players').waitFor({state:'hidden'});};
 const read=async p=>p.evaluate(async()=>{
   const v=new URL(document.querySelector('script[src*="screen.js"]').src).search;
   const g=await import('./engine.js'+v);return [g.count('wood'),g.getState().beat];
 });
 const a=await device('A');
 await sign(a);
 await a.evaluate(async()=>{
   const ver=new URL(document.querySelector('script[src*="screen.js"]').src).search;
   const g=await import('./engine.js'+ver);
   g.walkToMaterial('wood');for(let i=0;i<900&&!g.count('wood');i++)g.tick(.04);
 });
 const original=await read(a);
 assert.ok(original[0]>0);
 await a.waitForFunction(()=>document.querySelector('#ps-status').textContent.includes('Synced'));
 await a.reload();await a.waitForFunction(()=>document.querySelector('#ps-status').textContent.includes('Synced'));
 await a.locator('#continue-journey').click();
 assert.deepEqual(await read(a),original);
 const b=await device('A');await sign(b);assert.deepEqual(await read(b),original);
 await b.locator('#save-players').click();await b.locator('#ps-auth').click();
 await b.locator('#challenge').waitFor();assert.equal((await read(b))[0],0);
 const c=await device('C');await sign(c);assert.equal((await read(c))[0],0);
 console.log('Account A resumed after refresh and on a second device. Sign-out and account C isolated.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
