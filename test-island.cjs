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
await click('#legends');await click('[data-legend=page-Duels]');
await p.getByText(/Storm scale/).first().waitFor();
await click('[data-legend=page-Gifts]');
await click('[data-legend=train-kronos]');await click('#close');
await p.evaluate(async()=>{
 window.l=await mod('legends');
 const d=s().deeds.legends;
 test(l.renown(s())===1,'renown');
 g.invoke();
 test(g.count('wood')>0,'harvest');
 const before=g.count('wood');g.invoke();test(before===g.count('wood'),'cooldown');
 g.seed({inventory:{...s().inventory,grain:3,silver:12}});
 test(g.legend('walk','stable'),'route to horse');
 waitFor(()=>d.gear.horse,'mare');
 test(s().near?.kind==='dismount','mounted action');
});
const dismount=async()=>{
 await p.locator('#action span',{hasText:'Dismount'}).waitFor();
 if(mobile)await click('#action');else await p.keyboard.press('e');
 await p.evaluate(()=>test(!s().deeds.legends.ride&&s().deeds.legends.gear.horse,'dismount and keep mare'));
};
await dismount();
await p.evaluate(()=>{
 test(g.legend('ride','horse'),'remount');
 test(g.legend('buy','cart'),'chariot');g.legend('ride','cart');
});
await dismount();
await p.evaluate(()=>{
 const d=s().deeds.legends;
 g.legend('ride','cart');
 waitFor(()=>d.events.length,'first active call');
 test(g.legend('walk','e0'),'fire trail');
 waitFor(()=>s().deeds.legends.outing?.id==='e0','fire');
});
await click('#road button');
await p.waitForFunction(()=>!s().paused);
await p.evaluate(()=>{
 test(g.legend('walk','games'),'route to games');
 waitFor(()=>s().paused,'arrive at stadium');
});
await click('[data-legend=play-g1]');await p.locator('#field').waitFor();
await click('[data-play=act]');await p.keyboard.press('Escape');
await p.waitForFunction(()=>!s().paused);
await p.evaluate(()=>{
 const d=s().deeds.legends;
 waitFor(()=>d.events.length===2,'two simultaneous events',3000);
 test(!d.rescues.fire,'leaving an activity grants no prize');
 const spot=l.landmarks(s()).find(p=>p.id==='s3');
 g.seed({x:spot.x,z:spot.z});g.legend('visit','s3');
});
await p.locator('#field').waitFor();
await p.evaluate(()=>{
 const press=k=>{const code='Key'+k;for(const e of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(e,{code}));};
 for(const c of 'WWW DDE DDDDDDDD SSSSSS AAE A WW AA WE S DD SS DE DDWWW'.replaceAll(' ',''))press(c);
});
await p.waitForSelector('#retry-play');await click('#back-play');
await p.waitForFunction(()=>!s().paused);
await p.evaluate(()=>{
 test(s().deeds.legends.secrets[3],'played song');
 g.saveNow();
});
await p.reload();await click('#continue-journey');await p.waitForSelector('#legends');
await p.evaluate(async()=>{
 const version=new URL(document.querySelector('script[src*="screen.js"]').src).search;
 const g=await import('./engine.js'+version),l=await import('./legends.js'+version);
 const before=g.getState(),d=before.deeds.legends;
 if(!d.gear.cart||!d.secrets[3]||d.skills.kronos!==1)throw Error('progress lost');
 d.xp=32;
 for(const actor of ['hades','demeter','hermes','rhea','persephone','poseidon','zeus']){
   const key=actor==='zeus'?'bolt':actor;
   const avatar={chapter:7,actor,x:-25,z:33,port:'main',wildlife:[]};g.seed(avatar);
   for(let n=0;n<l.paths[key].length;n++)g.legend('train',key);
   d.ready=0;g.invoke();
   if(d.ready<=g.getState().clock)throw Error('gift '+actor);
   for(let n=0;n<25;n++)g.tick(.04);
   if(g.getState().deeds.reign.route)throw Error('gift route '+actor);
 }
 g.seed({chapter:7,actor:'poseidon',aboard:true,x:50,z:121});
 const ports=l.landmarks(g.getState());
 if(ports.map(p=>p.id).sort().join(',')!=='t5,v0,v2,v3'||ports.some(p=>p.z>=160))throw Error('water positions '+JSON.stringify(ports));
 const legacy=structuredClone(g.getState());delete legacy.deeds.legends;legacy.deeds.hunt=false;legacy.deeds.fallen=true;legacy.deeds.storm=true;legacy.version=2;g.loadJourney(legacy);
 const t=g.getState().deeds.legends.trophies;
 if(!t.kronos||!t.ouranos||!t.typhon||t.boar||t.kronos.rank!==0)throw Error('old trophies');
 if(!g.getState().deeds.legends||g.getState().chapter!==7)throw Error('old save');
});
console.log('Gifts, horse, walks, overlapping calls, games, hymn, reload, sea positions and save upgrade passed',mobile);
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
