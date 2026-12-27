// Compare each character in the real scene with a second draw of the same
// sprite in isolation. Instrument the test responses only, never the game.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const mobile=process.argv.includes('mobile');
const scenes=[
 ['stores','court',-28,249],['runner','court',0,285],['family','court',28,250],
 ['banquet','meal',7,268],['hearth','kitchen',-28,271],
 ['quarry','forge'],['cliffs','threshold'],['cave','cave'],['sister','cave'],['furnace','smithy'],
 ['village','field'],['gate','gates'],['grove','grove'],['shore','harbor'],['spring','metis'],['olive','judah'],['sky','altar']
];
function inspect(){
 const {renderer,scene,camera,frame,pick,hero}=window.audit;
 const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
 const pixels=()=>{
   renderer.render(scene,camera);
   const buf=new Uint8Array(w*h*4);
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,buf);
   return buf;
 };
 return ([name,id,x,z],i,measure)=>{
   const s=g.getState();
   const pos=x==null?island.places[id]:{x,z,land:'main'};
   const angle=i*Math.PI/2+.23;
   Object.assign(s,{x:pos.x+3.45*Math.cos(angle),z:pos.z-3.45*Math.sin(angle),
     angle,port:pos.land,clock:.01,zoom:1.3,chapter:id==='threshold'?4:x!=null?1:id==='smithy'?4:id==='cave'?3:0,
     beat:id==='threshold'?4:name==='family'?3:name==='hearth'?0:x!=null?1:0,actor:id==='smithy'||id==='cave'?'zeus':'kronos'});
   s.deeds={...s.deeds,reign:{...s.deeds.reign,house:id==='work'?name:null},answers:name==='runner'?{stores:'share'}:{}};
   frame(s,null,null,3,0);
   const found=[];
   scene.traverseVisible(o=>{
     const a=o.userData.target;
     if(o.isSprite&&(a?.key===id||a?.id===id)&&o.userData.figure&&(id!=='cave'||(o.scale.y===3)===(name==='sister')))found.push(o);
   });
   if(!measure)return;
   if(found.length!==1)throw Error(name+': '+found.length+' subjects');
   const o=found[0],before=pixels();
   const mask=camera.layers.mask;
   camera.layers.set(29);o.layers.enable(29);renderer.setClearColor(0);
   const ref=pixels();
   renderer.setClearColor(0xffffff);
   const white=pixels();
   o.layers.disable(29);camera.layers.mask=mask;renderer.setClearColor(0x588d85);
   const different=(image,j)=>Math.max(...[0,1,2].map(k=>Math.abs(ref[j+k]-image[j+k])))>45;
   const changed=[];
   let total=0,hit=0,tries=0;
   for(let j=0;j<ref.length;j+=4){
     if(white[j]-ref[j]>10)continue;
     total++;
     if(different(before,j))changed.push(j);
     if(total%91===0){
       const t=pick((j/4%w+.5)*gl.canvas.clientWidth/w,(h-.5-Math.floor(j/4/w))*gl.canvas.clientHeight/h)?.target;
       tries++;if(t?.key===id||t?.id===id)hit++;
     }
   }
   // The player can legitimately stand in front. Recheck only mismatches
   // with the hero hidden, keeping all props and NPCs in place.
   let missing=changed.length;
   if(missing&&hero.visible){
     hero.visible=false;
     const scenery=pixels();
     hero.visible=true;
     missing=changed.filter(j=>different(scenery,j)).length;
   }
   renderer.render(scene,camera);
   return {total,missing,hit,tries};
 };
}
(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||undefined,args:['--enable-unsafe-swiftshader']});
 try{
   const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:960,height:740},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'});
   p.on('pageerror',e=>{console.error(e.message);process.exitCode=1;});
   await p.route('**/view.js?*',async r=>{
     const response=await r.fetch();
     await r.fulfill({response,body:(await response.text()).replace('return {frame,resize,pick,','window.audit={frame,renderer,scene,camera,pick,hero};return {frame,resize,pick,')});
   });
   await p.goto(process.env.KRONOS_URL||'http://localhost:8000/');
   await p.locator('[data-trial="classic"]').click();await p.locator('.skip').click();
   await p.evaluate(async()=>{
     const mod=id=>import('./'+id+'.js'+new URL(document.querySelector('script[src*="screen.js"]').src).search);
     window.g=await mod('engine');window.island=await mod('island');window.plots=(await mod('districts')).plots;
   });
   for(const name of await p.evaluate(()=>plots.map(o=>o.id)))scenes.push([name,'work',103,257]);
   const results=[];
   await p.evaluate('window.compareFigure=('+inspect.toString()+')()');
   for(const sc of scenes){
     await p.evaluate(sc=>compareFigure(sc,0,false),sc);
     await p.waitForTimeout(160);
     const data=await p.evaluate(sc=>[0,1,2,3].map(i=>compareFigure(sc,i,true)),sc);
     if(process.argv.includes('shots')){
       const url=await p.evaluate(sc=>{
         compareFigure(sc,1,false);
         return audit.renderer.domElement.toDataURL();
       },sc);
       require('node:fs').writeFileSync('../dragon-layer-'+sc[0]+(mobile?'-m':'')+'.png',Buffer.from(url.split(',')[1],'base64'));
     }
     console.log(sc[0],data.map(a=>Math.round(a.missing*100/a.total)+'%').join(' '),data.reduce((n,a)=>n+a.tries-a.hit,0),'missed picks');
     results.push(...data);
   }
   assert.ok(results.every(r=>r.total>100&&r.missing/r.total<.01),'obstructed figure');
   assert.ok(results.every(r=>r.hit>=r.tries*.9),'painted character lost a tap to scenery');
   console.log(results.length,'camera checks passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
