// Browser regression for the Titan Court, patrols, puzzles and story gifts. Fixture placements only exist in this browser response.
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
 await route.fulfill({response:resp,body:(await resp.text()).replace('export function tick(dt){','export function tick(dt){if(window.freezeGame)return;')+'\nexport function seed(part){Object.assign(state,part);resetMotion();if(state.actor!=="rhea"){powerReady=hiddenUntil=0;state.decoy=null;}stopTravel();refreshNear();changed();}\nexport function follow({x,z}){state.x=x;state.z=z;}\nexport {startFight};\n'});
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
const snap=async name=>{if(process.env.SHOTS){await p.waitForTimeout(700);await p.locator('#stage').screenshot({path:'../tides-'+name+(mobile?'-m':'')+'.png'});}};

await snap('path');
await p.evaluate(async()=>{
 const {makeScore}=await mod('score');
 const ctx={state:'running',currentTime:10,createOscillator:()=>{throw Error('extra music');}};
 const music={},score=makeScore(music);
 for(let i=0;i<8;i++){ctx.currentTime+=10;score(ctx,{...s(),chapter:i},false);}
 test(music.volume===.42,'recording only');
 const {pour,tend}=await mod('handiwork');
 test(String(pour([0,4,1],1,2))==='0,2,3','transfer conserves water');
 test(tend(10,2)===4,'adjacent lamps');
});
await p.keyboard.press('z');
await p.waitForFunction(()=>s().paused&&!document.querySelector('#conversation').hidden);
await p.evaluate(()=>document.querySelector('#stage').focus());
await p.keyboard.press('Space');
await p.evaluate(()=>test(!s().charging&&document.querySelector('.speech').textContent.includes('knocks'),'Space reads without attacking'));
await p.keyboard.press('Escape');
await p.evaluate(()=>{
 window.freezeGame=true;
 window.at=(id,props)=>g.seed({x:a.places[id].x,z:a.places[id].z,aboard:false,paused:false,...props});
 g.seed({chapter:1,beat:1,actor:'kronos',x:-28,z:249,angle:0});
});
await snap('stores');
await p.evaluate(()=>g.seed({x:28,z:249}));await snap('family');
await p.evaluate(()=>g.seed({x:0,z:248}));await snap('court');
await p.evaluate(()=>{
 at('harbor',{chapter:2,beat:2,actor:'rhea'});
 test(!g.usePower(),'cannot leave decoy on the pier');g.interact();
 test(s().beat===2&&!s().paused,'no passage before diversion');
 at('boatyard',{});test(g.usePower()&&s().patrol.some(o=>o.lured)&&s().patrol.some(o=>!o.lured),'road sentry remains');
 // Stay inside the moving sentry's ring for the full detection window.
 window.freezeGame=false;
 for(let i=0;i<14&&s().diversion;i++){
   g.follow(s().patrol[1]);g.tick(.04);
 }
 window.freezeGame=true;
 test(!s().diversion&&a.distance(a.places.boatyard,s())<3,'caught, ready to retry');
 g.usePower();g.seed({x:5,z:49});
});
await snap('escape');
await p.evaluate(()=>{
 at('metis',{chapter:3,beat:0,actor:'zeus'});g.interact();
});
await snap('jars');
await p.keyboard.press('Escape');
await p.evaluate(()=>{test(s().beat===0,'puzzle remains');g.interact();});
for(const n of '122334231223')await p.keyboard.press(n);
await p.locator('#work.solved').waitFor();
await p.keyboard.press('Space');await p.keyboard.press('Escape');
await p.evaluate(()=>{
 test(s().deeds.riddles.water&&s().beat===1,'measure solved');
 at('threshold',{chapter:4,beat:4,actor:'hades',inventory:{torch:1}});g.interact();
});
await snap('lamps');
for(const i of [0,2,4])await p.locator('[data-object="'+i+'"]').click();
await p.keyboard.press('Space');await p.keyboard.press('Escape');
await p.evaluate(()=>{
 test(s().beat===5&&s().deeds.riddles.lamps&&!g.count('torch'),'lamps solved');
 at('pouring',{chapter:4,beat:1,actor:'zeus',port:'west'});g.interact();
});
await snap('pour');
await p.keyboard.down('e');await p.waitForTimeout(490);await p.keyboard.up('e');
await p.evaluate(()=>test(+document.querySelector('.bronze').getAttribute('height')>0,'held pour'));
await p.keyboard.press('Escape');
await p.evaluate(()=>{
 test(!s().deeds.isles.hot,'exit before pouring');s().deeds.isles.hot={guide:true,burns:0};
 at('quench',{});g.interact();
});
await snap('quench');await p.keyboard.press('Escape');
await p.emulateMedia({reducedMotion:'no-preference'});
for(const [beat,id,actor,fx] of [[1,'altar','zeus','skybolt'],[2,'metis','poseidon','waters'],[3,'gates','hades','mist']]){
 await p.evaluate(([beat,id,actor])=>{
   s().deeds.isles.hot=null;
   at(id,{chapter:4,beat,actor,port:'main'});test(g.usePower(),'cast '+actor);
 },[beat,id,actor]);
 await p.locator('[data-invocation="'+fx+'"] .miracle').waitFor();
 await p.evaluate(()=>document.getAnimations().filter(a=>a.effect?.target?.closest('.miracle,.company')).forEach(a=>{a.pause();a.currentTime=815;}));
 await snap(fx);
 await p.keyboard.press('Escape');
}
await p.evaluate(()=>{
 g.seed({chapter:4,beat:5,x:0,z:263,actor:'zeus'});
 g.startFight('kronos',{x:0,z:260});Object.assign(s().encounter,{mode:'warning',timer:1,hp:10,phase:2});
});
await p.locator('#call-ally').waitFor();await snap('call');
await p.locator('#call-ally').click();
await p.evaluate(()=>test(s().actor==='poseidon','one tap calls the right brother'));
console.log('Tutorial, recording, Space, patrols, both puzzles, forge, story powers and switching passed',mobile);

}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
