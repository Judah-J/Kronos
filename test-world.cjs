// Browser regression for the island expansion. Fixture placements only exist in this browser response.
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
const fixture=true;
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
});
const click=selector=>mobile?p.tap(selector):p.click(selector);
await p.evaluate(async()=>{
 window.l=await mod('legends');window.f=await mod('footprints');
 window.d=s().deeds.legends;
 window.walk=p=>{
   if(a.distance(s(),p)<.5)return;
   test(g.goTo(p),'route '+JSON.stringify(p));waitFor(()=>a.distance(s(),p)<1.21||s().paused&&a.distance(s(),p)<=1.36,'reach '+JSON.stringify(p),170);
 };
 window.start=id=>{
   for(let k=0;k<16;k++)g.tick(.04);
   if(id[0]==='e')d.events=[{i:+id[1],end:d.t+150}];
   test(g.legend('walk',id),'start '+id);waitFor(()=>d.outing?.id===id,'visit '+id);
   test(d.outing.objects.every(p=>a.walkable(p.x,p.z)),'unreachable '+id);
 };
 window.finish=()=>{
   const q=d.outing;
   for(let i=0;d.outing&&i<22;i++){
     const [p]=f.trailStep(q);
     if(p.hp){walk(q);for(let j=0;j<10&&p.hp>0;j++){g.attack(null,true);for(let k=0;k<15;k++)g.tick(.04);}continue;}
     if(p.kind==='plug'){walk(p);g.attack(null,true);g.tick(.04);continue;}
     const n=q.n,carry=q.carry;
     walk(p);
     if(p.kind==='print'||q.surge)g.leap();
     waitFor(()=>!d.outing||q.n!==n||carry!==q.carry,'step '+JSON.stringify([q.id,n,p]),120);
   }
   test(!d.outing,'finish '+q.id);
 };
});
for(let i=0;i<3;i++){
 await p.evaluate(i=>{start('r'+i);finish();test(d.kiln===i+1,'kiln '+i);},i);
 await p.waitForSelector('#conversation:not([hidden])');await p.keyboard.press('Escape');
 await p.waitForFunction(()=>!s().paused);
}
console.log('Potters’ road complete');
await p.evaluate(()=>{
 test(d.gear.sail,'potters reward');d.next=100000;
 for(const i of [0,1,2,3,4,5]){
   start('e'+i);finish();
   test(d.rescues[l.calls[i][4]],'rescue '+i);
 }
 const tree=a.nodes.find(n=>n.item==='wood'&&g.available(n)&&n.x<0);
 for(let j=0;j<24;j++){
   const x=tree.x+1.85*Math.sin(j),z=tree.z+1.85*Math.cos(j);
   if(a.walkable(x,z)){g.seed({x,z});break;}
 }
 const n=g.count('provisions');g.leap();for(let k=0;k<17;k++)g.tick(.04);
 test(g.count('provisions')===n+1,'olive');
 g.leap();for(let k=0;k<17;k++)g.tick(.04);test(g.count('provisions')===n+1,'olive cooldown');
 g.saveNow();
});
console.log('All six rescues and olive jumps passed');
for(const id of ['firstStone','secondStone','thirdStone','vault']){
 await p.evaluate(id=>{
   if(id==='firstStone')g.seed({chapter:3,beat:1,x:-13,z:14});
   test(g.walkToPlace(id),'walk to '+id);waitFor(()=>d.outing?.id===id,'begin '+id);
   const q=d.outing;
   const signs=id==='vault'?a.vaultPattern:[a.vaultPattern[a.exploration[id].index]];
   for(const symbol of signs){
     const t=q.objects.find(p=>p.kind===symbol);
     walk(t);g.tick(.04);test(t.done||q.carry===symbol,'sign '+symbol+' '+JSON.stringify(q));
   }
   const site=a.exploration[id];
   test(g.walkToPlace(id),'return to '+id);
   waitFor(()=>a.distance(s(),site)<2.7,'proximity '+id,150);
   g.attack();test(!d.outing,'fitted '+id);
   if(id==='vault')test(s().deeds.vault,'opened vault');
 },id);
 if(id!=='vault'){await p.waitForSelector('#conversation:not([hidden])');await p.keyboard.press('Escape');await p.waitForFunction(()=>!s().paused);}
}
console.log('Three sign inlays, story scenes and vault door passed');
for(const key of ['wood7','flint2','flint5','wood10']){
 await p.evaluate(key=>{
   const node=a.nodes.find(o=>o.id===key);
   for(let i=0;i<32;i++){
     const x=node.x+Math.cos(i)*1.95,z=node.z+Math.sin(i)*1.95;
     if(a.walkable(x,z)){g.seed({x,z,wildlife:[]});break;}
   }
   if(node.item==='wood')g.leap();
   else g.attack(null,true);
   waitFor(()=>d.scraps[key],'memory '+key,24);
 },key);
 await p.waitForSelector('#conversation:not([hidden])');await p.keyboard.press('Escape');await p.waitForFunction(()=>!s().paused);
}
console.log('Red cords and painted potsherds passed');
await p.evaluate(()=>{test(g.legend('walk','games'),'stadium path');waitFor(()=>s().paused,'arrive at stadium');});
await click('[data-legend=play-g2]');await p.waitForSelector('#field');
const session=mobile?await p.context().newCDPSession(p):null;
const rect=await p.locator('#stage').boundingBox();
const x=rect.x+rect.width/2,y=rect.y+rect.height/2;
for(let j=0;j<2;j++){
 if(session)await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
 else{await p.mouse.move(x,y);await p.mouse.down();}
 await p.waitForFunction(()=>document.querySelector('#field meter').value>.88);
 if(session)await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 else await p.mouse.up();
 if(!j)await p.waitForFunction(()=>document.querySelector('.field-help span').textContent.endsWith(' m'));
}
await p.waitForSelector('#retry-play');
await p.evaluate(()=>test(d.wins[2]===1,'discus win'));
await click('#back-play');await p.waitForFunction(()=>!s().paused);
console.log('Aiming, charging, release and wreath passed',mobile);
await p.reload();await p.waitForSelector('#legends');
await p.evaluate(async()=>{
 const g=await import('./engine.js'+new URL(document.querySelector('script[src*="screen.js"]').src).search);
 const d=g.getState().deeds.legends;
 if(Object.keys(d.scraps).length!==4||d.wins[2]!==1||!d.gear.sail||d.kiln!==3||d.outing||!d.rescues.camp)throw Error('journey '+JSON.stringify([d.kiln,d.gear,d.rescues]));
});
console.log('Road persisted after reload');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
