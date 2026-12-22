// Browser-only placement helpers let each case exercise the real engine and sprite maps.
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||undefined,args:['--enable-unsafe-swiftshader']});
 try{
   const mobile=process.argv.includes('mobile');
   const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1100,height:750},hasTouch:mobile,isMobile:mobile});
   p.on('pageerror',e=>{console.error(e);process.exitCode=1;});
   await p.route('**/engine.js?*',async route=>{
     const response=await route.fetch();
     const body=(await response.text()).replace('export function tick(dt){','export function tick(dt){if(window.holdTicks)return;')+
       '\nexport function place(x,z,wildlife){resetMotion();stopTravel();Object.assign(state,{chapter:0,beat:0,x,z,wildlife,paused:false,vitality:5});refreshNear();changed();}';
     await route.fulfill({response,body});
   });
   await p.route('**/view.js?*',async route=>{
     const response=await route.fetch();
     const body=(await response.text()).replace('const wildlife=new Map();','const wildlife=window.sprites=new Map();');
     await route.fulfill({response,body});
   });
   await p.goto(process.env.KRONOS_URL||'http://localhost:8687/');
   await p.locator('[data-trial="classic"]').click();
   await p.locator('.skip').click();
   await p.waitForTimeout(450);
   await p.evaluate(async()=>{
     const version=new URL(document.querySelector('script[src*="screen.js"]').src).search;
     const mod=id=>import('./'+id+'.js'+version);
     const g=window.g=await mod('engine'),{makeWildlife,tickWildlife}=window.fauna=await mod('animals');
     const {distance,spawn,solids,walkable}=await mod('island');
     const check=window.check=(v,msg)=>{if(!v)throw Error(msg);};
     const pick=window.pick=id=>makeWildlife().find(a=>a.id===id);
     const hero={chapter:0,beat:0,difficulty:'classic',deeds:{reign:{},isles:{}}};
     for(const a of makeWildlife().filter(a=>a.hp&&(a.kind==='wolf'||a.kind==='boar'))){
       for(let i=0;i<80;i++)tickWildlife([a],{...hero,...spawn},.04,i*.04,()=>{throw Error('unsafe start');});
       check(a.anim>0&&walkable(a.x,a.z),'patrol '+a.id);
     }
     for(const id of ['hunter-0','hunter-1','wild-4']){
       const a=pick(id);
       g.place(a.x+7,a.z,[a]);
       const phases=new Set();
       for(let i=0;i<140&&g.getState().vitality===5;i++){
         g.tick(.04);phases.add(a.mode);
         check(walkable(a.x,a.z),'left terrain '+id);
       }
       check(a.anim>0&&phases.has('windup')&&phases.has('charge')&&a.mode==='recover'&&g.getState().vitality===4,'chase and damage '+id);
     }
     const resting=pick('hunter-0');
     resting.hp=0;resting.downUntil=10;
     const saved=makeWildlife([resting]).find(a=>a.id===resting.id);
     tickWildlife([saved],{...hero,...spawn},.04,9,()=>{});
     check(!saved.hp,'stay defeated through reload');
     tickWildlife([saved],{...hero,...spawn},.04,11,()=>{});
     check(saved.hp===3&&saved.wild,'wild wolf respawn');
     const boar=pick('hunter-1'),target={...hero,x:boar.x+4,z:boar.z};
     const fail=()=>{throw Error('unexpected hit');};
     tickWildlife([boar],target,.04,0,fail);
     check(boar.mode==='windup','warn before charging');
     target.z+=4;
     for(let i=0;i<45;i++)tickWildlife([boar],target,.04,i*.04,fail);
     check(boar.mode==='recover','sidestep charge');
     for(const mode of ['aboard','veiled','spawn']){
       const w=pick('hunter-0'),actor={...hero,...spawn,aboard:mode==='aboard'};
       if(mode!=='spawn'){actor.x=w.x+1;actor.z=w.z;}
       else {w.x=spawn.x+1;w.z=spawn.z;}
       for(let i=0;i<60;i++)tickWildlife([w],actor,.04,i*.04,fail,mode==='veiled');
       check(!w.alert,mode+' protected');
     }
     const wolf=pick('hunter-0'),player={...hero,x:wolf.x+7,z:wolf.z};
     const rock={x:wolf.x+3,z:wolf.z,r:1};solids.push(rock);
     let hit=false;
     for(let i=0;i<180&&!hit;i++){
       tickWildlife([wolf],player,.04,i*.04,()=>{hit=true;});
       check(distance(wolf,rock)>1.33,'walked through rock');
     }
     solids.pop();
     check(hit,'steer around rock');
     const deer=pick('wild-15');
     g.place(deer.x+4,deer.z,[deer]);
     for(let i=0;i<6;i++)g.tick(.04);
     check(g.getState().deeds.legends.follow===deer.id&&deer.anim>0,'moving tracked deer '+JSON.stringify([deer,g.getState().deeds.legends.follow,g.getState().intro]));
     window.holdTicks=true;
   });
   await p.waitForFunction(()=>window.sprites.get('wild-15')?.material.map.image?.complete);
   await p.evaluate(async()=>{
     const deer=g.getState().wildlife[0],img=window.sprites.get(deer.id).material.map.image;
     check(decodeURIComponent(img.src).includes('#211717')&&!decodeURIComponent(img.src).includes('#f4e1bb'),'tracked coat');
     for(let frame=0;frame<6;frame++){
       const svg=decodeURIComponent(fauna.animalPortrait('deer',frame));
       check(svg.includes('#211717')&&!svg.includes('#f4e1bb'),'coat frame '+frame);
     }
     const {advanceLegends}=await import('./legends.js'+new URL(document.querySelector('script[src*="screen.js"]').src).search);
     const s={...g.getState(),moving:true,x:deer.x,z:deer.z};
     for(let i=0;i<155;i++)advanceLegends(s,.04,()=>{});
     check(s.deeds.legends.secrets[0]&&!s.deeds.legends.follow,'tracking reward');
   });
   if(process.env.SHOTS)await p.locator('#stage').screenshot({path:'../tides-deer'+(mobile?'-m':'')+'.png'});
   console.log('Wildlife patrol, pursuit, damage, dodge, protection, obstacle, deer and tracking reward passed',mobile);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
