// Run node test-polis.mjs to test a settlement without a browser.
await (async()=>{
 const {village,plans,capacity,sources,irrigated,rank,siteError,route,cells,habitable,here,restore,fresh}=await import('./polis.js');
 const s=fresh('Iris','story');let last='';
 s.defense.due=9999;
 const v=village(s,x=>{if(x)last=x;},()=>{}),m=v.m;
 const assert=(ok,msg)=>{if(!ok)throw Error(msg+' · '+last);};
 const run=(t=7)=>{for(let i=0;i<t*20;i++)v.tick(.05);};
 const add=(type,x,z)=>{
   v.propose(type);assert(m.build?.type===type,'locked '+type);
   v.select({x,z},m.build);assert(!m.error,'rejected '+type+' '+m.error);v.place();run();assert(here(s,{x,z})?.type===type,'failed to build '+type);
 };
 assert(sources.every(q=>route(s,s.hero,q,true)),'reachable supplies');
 v.propose('market');assert(!m.build,'market needs kiln');
 v.propose('house');v.place();assert(!m.job,'insufficient supplies');
 v.select(sources[0],m.build);assert(m.error,'blocked gathering spot');
 assert(siteError(s,{x:20,z:0},'house'),'sea');v.select(null);
 for(const k of ['wood','clay','flint','wood','clay','grain']){v.seek(k);run();}
 add('house',0,0);s.defense.due=9999;add('field',1,1);add('well',1,0);
 assert(irrigated(s,s.sites[1]),'well waters field');
 const n=s.stock.grain;run(28);assert(s.stock.grain>n,'settler delivers barley');
 for(const k of ['flint','clay','clay','clay']){v.seek(k);run();}
 add('kiln',0,-1);const kiln=s.sites[3];
 v.select(kiln);v.work('fire');run(2);assert(kiln.next>s.t,'kiln timer');run(11);v.inspect(kiln);run();assert(s.stock.tile===3,'fired');
 for(const k of ['wood','grain','clay','flint','flint']){v.seek(k);run();}
 add('market',-1,1);const market=s.sites[4];let clay=s.stock.clay;
 v.select(market);v.work('clay');run();assert(s.stock.clay===clay+4,'trade');
 v.seek('wood');run();const home=s.sites[0];v.select(home);v.work('paint');assert(home.paint===1,'paint');
 v.work('upgrade');run();assert(capacity(s)===2,'upgrade');
 for(let i=0;i<2;i++){
   v.seek('wood');run();v.select(kiln);v.work('fire');run(15);v.inspect(kiln);run();
 }
 for(const k of ['wood','wood','flint','clay','clay','wood','wood','wood','wood','flint','flint']){v.seek(k);run();}
 add('temple',1,-2);v.rain();assert(!Object.keys(s.rest).length&&s.rain>s.t,'storm');
 assert(siteError(s,{x:-1,z:-2},'house'),'preserve kiln access');add('house',-3,-1);add('house',2,2);
 add('path',0,1);add('garden',2,-1);add('lamp',1,-1);add('pine',-3,0);add('olive',2,1);
 const tree=s.sites.at(-2);v.select(tree);v.work('move');v.select({x:-3,z:1},m.build);v.place();run();assert(tree.z===1,'move');
 const wood=s.stock.wood;v.select(tree);v.work('scrap');assert(s.stock.wood===wood+1,'salvage');
 assert(rank(s)==='City of the sky','full city');
 assert(restore(JSON.parse(JSON.stringify(s)),'again').sites.length===s.sites.length,'valid city');
 assert(sources.every(q=>route(s,s.hero,q,true)),'kept resource access');
 assert(cells.every(q=>!habitable(s,q)||route(s,s.hero,q)),'no trapped plots');
 let rejected=false;
 try{restore({...s,sites:[...s.sites,s.sites[0]]},'bad');}catch{rejected=true;}
 assert(rejected,'reject duplicate plot');
 console.log('Full town, 11 plans, paths, settlers, irrigation, kiln, market, upper floor, rain, move, salvage, saves and collisions passed');
 return s;
})();
