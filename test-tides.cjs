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
 await route.fulfill({response:resp,body:(await resp.text()).replace('export function tick(dt){','export function tick(dt){if(window.testFreeze)return;')+'\nexport function seed(part){Object.assign(state,part);resetMotion();stopTravel();refreshNear();changed();}\nexport {startFight};\n'});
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
const snap=async id=>{
 if(!process.env.SHOTS)return;
 await p.waitForTimeout(700);
 await p.locator('#stage').screenshot({path:'../tides-'+id+(mobile?'-m':'')+'.png'});
};
await snap('lesson');
await p.keyboard.press('q');
await p.evaluate(()=>{g.tick(.1);test(s().lift>0,'jump with Q');
 g.seed({actor:'rhea',chapter:2,beat:0,x:a.places.harbor.x,z:a.places.harbor.z});
});
await p.keyboard.press('e');
await p.waitForSelector('#conversation:not([hidden])');
await snap('dialogue');
await p.evaluate(()=>{
 for(let i=0;i<60&&!document.querySelector('#conversation').hidden;i++){
  const area=document.querySelector('.speech'),top=document.querySelector('.bubble').getBoundingClientRect().top;
  test(area.scrollHeight<=area.clientHeight+1&&top>=document.querySelector('#stage').getBoundingClientRect().top-1,'bubble fits');
  test(!s().shake&&!s().moving,'stationary');
  window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE'}));
 }
 test(!s().paused&&s().beat===1,'resume play with E');
 g.keyMove('left',true);g.tick(.04);test(s().moving,'Rhea walks after dialogue');g.keyMove('left',false);
 });
await p.evaluate(async()=>{
 const spot=(await mod('coasts')).shieldSpot(0);
 const hold=s().deeds.isles;
 hold.drum={start:s().clock-10,index:0,guide:true,sound:-1,carried:null};
 g.seed({chapter:4,actor:'zeus',port:'east',x:spot.x,z:spot.z});
});
await p.keyboard.press('e');
await p.evaluate(()=>test(s().deeds.isles.drum.carried===0,'E picks up Sun'));
await p.keyboard.press('e');
await p.evaluate(()=>{
 waitFor(()=>s().deeds.isles.drum.index===1,'E returns shield to rack');
 s().deeds.isles.drum=null;
 let found=0;
 for(const land of a.lands){
  let landed=false;
  for(let i=0;i<16&&!landed;i++){
   const u=Math.cos(i*Math.PI/8),v=Math.sin(i*Math.PI/8);
   let r=1;
   while(a.shore(land.x+r*u,land.z+r*v)>0&&r<150)r+=.5;
   const water={x:land.x+r*u,z:land.z+r*v};
   if(a.shore(water.x,water.z)>=0)continue;
   g.seed({...water,aboard:true});
   if(s().near?.kind!=='beach')continue;
   g.interact();test(!s().aboard&&a.walkable(s().x,s().z)&&s().port===land.id,'land on '+land.id);
   g.interact();test(s().aboard&&a.distance(s(),water)<.01,'launch from '+land.id);
   found++;landed=true;
  }
 }
 test(found===4,'all four islands have a beach');
 g.seed({chapter:1,beat:2,actor:'kronos',edict:'keep',x:4,z:15,aboard:false,port:'main',vitality:5,inventory:{provisions:2}});
 const resident=s().locals.find(o=>o.grievance);
 g.seed({x:resident.x,z:resident.z});g.tick(.04);test(s().volley,'villager retaliates');
 waitFor(()=>s().vitality<5,'stone hurts');
 g.interact({kind:'villager',id:resident.id});
 document.querySelector('.skip').click();document.querySelector('.answer').click();
 test(!s().volley&&s().deeds.amends.stores&&!g.count('provisions')&&!s().locals.some(p=>p.grievance),'restitution');
 g.seed({chapter:4,beat:5,actor:'zeus',x:1,z:260});
 g.startFight('kronos',{x:0,z:260});const b=s().encounter;
 Object.assign(b,{phase:2,hp:10,mode:'warning',timer:10});
});
await p.keyboard.press('e');
await p.evaluate(()=>test(s().actor==='poseidon','E calls Poseidon'));
await p.keyboard.press('v');await p.keyboard.press('e');
await p.evaluate(()=>{
 const b=s().encounter;test(s().actor==='zeus'&&b.breached,'E calls Zeus');
 b.valor=2;test(g.canFinish(),'finisher unlocked');
});
await p.keyboard.press('f');
await p.evaluate(()=>test(!s().encounter.valor&&s().encounter.hp<10,'F spends Valor'));
await p.keyboard.press('Tab');
await p.evaluate(async()=>{
 test(s().actor==='poseidon','Tab cycles brothers');
 const {guardDamage}=await mod('valor');
 for(const name of ['Classic','Heroic']){
    const b={trial:{name},glances:0};
    for(let i=0;i<30;i++)test(!guardDamage(b,3,false),'idle tap blocked');
    b.answered=true;
    test(guardDamage(b,2,false)===2&&!guardDamage(b,2,false),'single quick counter');
 }
 g.seed({chapter:5,beat:1,actor:'hades',x:-52,z:-58});g.nextChapter();
 const d=s().deeds.isles;
 d.saved=['saffron'];d.breaker=(await mod('breaker')).beginBreaker(s());
 g.seed({vitality:1});waitFor(()=>s().vitality>1,'first crew saves Poseidon');
 test(d.saved.length===1&&d.breaker.hp===d.breaker.max,'retry at sea');
 waitFor(()=>d.breaker.mode==='warning','bite');window.testFreeze=true;
});
await snap('monster');
console.log('Keyboard, speech, beach landings, villagers, guard, allies, finishers and retry passed',mobile);
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
