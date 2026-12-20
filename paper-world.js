import * as T from './vendor/three.module.min.js';
import {plots,walls,indoors,palace,hallZ,columns,roomWalls,tables,roomSites,feast,closedBronze,siege} from './districts.js?v=20261220-kingdom1';
import {channel,widthAt,surface,lip} from './ridges.js?v=20261220-kingdom1';
import {places,height,terrainHeight,docks} from './island.js?v=20261220-kingdom1';
import {Clay,courtyard} from './terrain.js?v=20261220-kingdom1';
import {stationArt} from './work-art.js?v=20261220-kingdom1';
import {appearance} from './figures.js?v=20261220-kingdom1';

const ivory='#f8d497',umber='#59382c',ink='#2f2323',clay='#b65030',stone='#cca473',sea='#498789';
function clayModel(){
 const m=new Clay();m.collisionScale=1;m.solid=()=>{};return m;
}
function pot(m,x,y,z,s=1){
 m.ring(x,y,z,.25*s,.5*s,.78*s,12,clay);
 m.ring(x,y+.78*s,z,.5*s,.45*s,.2*s,12,ink);
 m.ring(x,y+.98*s,z,.45*s,.2*s,.22*s,12,clay);
 m.ring(x,y+1.2*s,z,.22*s,.32*s,.12*s,12,ink);
}
function column(m,x,y,z,h=4){
 m.box(x,y,z,.93,.22,.93,stone);
 m.ring(x,y+.22,z,.46,.34,h-.64,14,ivory);
 m.ring(x,y+h-.42,z,.38,.6,.22,12,stone);
 m.box(x,y+h-.2,z,1.17,.2,1.17,ivory);
}
function fret(m,x,y,z,n,unit=.6){
 m.box(x,y,z,n*unit,.48,.09,ink);
 for(let i=0;i<n;i++){
   const u=x+(i+.5-n*.5)*unit;
   m.box(u,y+.28,z+.055,unit*.8,.075,.04,ivory);
   m.box(u-unit*.34,y+.09,z+.055,.075,.19,.04,ivory);
   m.box(u-unit*.14,y+.09,z+.055,unit*.39,.065,.04,ivory);
 }
}
function panel(parent,texture,x,y,z,w,h){
 const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,transparent:true,side:T.DoubleSide,alphaTest:.15}));
 o.position.set(x,y,z);parent.add(o);return o;
}
function cord(parent,points,color=umber,width=.055){
 const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));
 const o=new T.Mesh(new T.TubeGeometry(path,20,width,5,false),new T.MeshBasicMaterial({color}));parent.add(o);return o;
}
function waterArt(scene){
 const g=new T.BufferGeometry(),pts=[],uv=[],indices=[];
 for(let i=0;i<=420;i++){
   const z=i/5-20.8,w=widthAt(z)-.18;
   for(const k of [-1,1]){
     pts.push(channel(z)+k*Math.max(.1,w),surface(z)+.08,z);uv.push((k+1)/2,z/9);
   }
   if(i&&(z<=-8.4||z>=-7))indices.push(i*2-2,i*2-1,i*2,i*2,i*2-1,i*2+1);
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);
 const c=document.createElement('canvas');c.width=512;c.height=384;
 const ctx=c.getContext('2d');
 ctx.fillStyle='#367979';ctx.fillRect(0,0,512,384);
 for(let i=0;i<43;i++){
   const x=12*i;
   ctx.beginPath();ctx.moveTo(x,0);ctx.bezierCurveTo(x+25,135,x-25,235,x,384);
   ctx.lineWidth=i%3===0?12:6;ctx.strokeStyle=i%2?'#55968a':'#418882';ctx.stroke();
   for(let j=0;j<3;j++){
     const y=16+(i*153+j*97)%321;
     ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x-6,y+23,x+2,y+45);
     ctx.lineWidth=i%7===0?2.1:1;ctx.strokeStyle=i%5?'#88b9a3':'#e5e2bc';ctx.stroke();
   }
 }
 for(const x of [0,512]){
   ctx.lineWidth=13;ctx.strokeStyle='#abc6a2';ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,384);ctx.stroke();
 }
 const tex=new T.CanvasTexture(c);tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;
 const river=new T.Mesh(g,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));scene.add(river);
 // Uneven torn edges and ink lines stay on the face of the falls.
 const sheet=clayModel();
 for(let i=0;i<38;i++){
   const x=channel(-8)-3.28+i*.169,y=5.42+.035*Math.sin(i),b=.33+.18*Math.sin(2*i)**2;
   const col=new T.Color(['#81b5a7','#8ebeb0','#b4cfaf','#88b5ae','#7cb7ac'][Math.floor(i/3)%5]);
   sheet.quad([x,y,-8.55],[x+.178,y,-8.55],[x-.19,b,-7.04],[x-.36,b,-7.04],col);
   if(i%2===0){
     const l=.7+(i%7)*.4;
     sheet.tri([x+.04,4.92,-8.17],[x+.1,4.8,-8.13],[x-.22,l,-6.98],new T.Color('#d4e3c5'));
   }
   sheet.tri([x-.32,b,-7.03],[x-.14,b,-6.58],[x-.05,b+.19,-6.99],new T.Color('#f1e7c6'));
 }
 const foam=sheet.finish();scene.add(foam);return tex;
}
// Painted paving. The motif has no collision and fades under attack warnings.
function pavement(){
 const c=document.createElement('canvas');c.width=c.height=1024;
 const g=c.getContext('2d');
 g.translate(512,512);
 g.fillStyle='#d7b887';g.fillRect(-512,-512,1024,1024);
 for(let i=-8;i<8;i++)for(let j=-8;j<8;j++){
   g.fillStyle=['#dbb886','#d9b689','#d5b482','#d4b181'][Math.abs(7*i+j*13+i*j)%4];
   g.fillRect(i*64+1,j*64+1,63,63);
 }
 g.strokeStyle='#764731';g.lineWidth=3;
 for(const r of [142,152,209,216,406,410]){g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke();}
 for(let i=0;i<24;i++){
   g.rotate(Math.PI/12);g.fillStyle=i%2?'#955537':'#774731';
   g.beginPath();g.moveTo(0,-21);g.quadraticCurveTo(-28,-74,0,-133);g.quadraticCurveTo(28,-74,0,-21);g.fill();
   g.beginPath();g.ellipse(0,-181,10,21,0,0,Math.PI*2);g.fill();
   for(let j=0;j<3;j++){
     g.rotate(Math.PI/36);g.beginPath();g.moveTo(0,-352);g.lineTo(-14,-400);g.lineTo(14,-400);g.fill();
   }
 }
 for(let i=0;i<4;i++){
   g.rotate(Math.PI/2);g.fillStyle='#5c3827';g.fillRect(-512,-512,1024,45);
   g.strokeStyle='#e2bc84';g.lineWidth=5;
   for(let j=0;j<16;j++){
     const x=-512+64*j;g.beginPath();g.moveTo(x,-475);g.lineTo(x,-503);g.lineTo(x+45,-503);
     g.lineTo(x+45,-484);g.lineTo(x+16,-484);g.lineTo(x+16,-493);g.lineTo(x+32,-493);g.stroke();
   }
 }
 for(let i=0;i<51000;i++){
   g.fillStyle=i%2?'#7f48241c':'#fae4be33';g.fillRect(Math.random()*1024-512,Math.random()*1024-512,2,2);
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const tile=new T.Mesh(new T.PlaneGeometry(30.48,30.48),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
 tile.rotation.x=-Math.PI/2;tile.position.set(0,1.025,260);return tile;
}
function furnishHomes(root,tex){
 const interiors=new Map();
 for(const [i,p] of plots.entries()){
   const room=new T.Group(),m=clayModel();
   root.add(room);interiors.set(p.id,room);
   fret(m,103,3.39,252.36,26);
   const flag=['#9f4428','#355459','#985537','#55694f'][i%4];
   for(const x of [98,108]){
     m.box(x,1.42,252.49,2.16,2.15,.094,flag);
     for(const y of [1.6,3.24])m.box(x,y,252.55,2.17,.12,.08,ivory);
     const symbol=({pen:'goat',mason:'moon',fisher:'ship'})[p.id];
     if(symbol==='goat')panel(room,tex('animal-goat-0'),x,2.49,252.59,1.8,1.2);
     else if(symbol==='moon'){
       for(let j=0;j<18;j++){
         const a=j*.19+1.37;m.box(x+.6*Math.cos(a),2.44+.59*Math.sin(a),252.6,.14,.15,.04,ivory);
       }
     }else if(symbol==='ship'){
       m.tri([x-.88,2.4,252.62],[x+.88,2.4,252.62],[x,1.98,252.62],new T.Color(ink));
       m.tri([x,2.45,252.63],[x+.62,2.45,252.63],[x+.02,3.12,252.63],new T.Color(ivory));
     }else panel(room,tex('vase.svg'),x,2.48,252.59,1.28,1.28);
   }
   if(p.station){
     const map=new T.TextureLoader().load(stationArt(p.station));map.colorSpace=T.SRGBColorSpace;
     panel(room,map,103,3.57,254.4,4.45,4.45);
   }else if(['house','mill','fisher'].includes(p.id)){
     m.ring(103,2.16,255,1.3,.74,1.18,16,clay);
     m.box(103,2.13,256.18,1.17,.59,.1,ink);
     for(let j=0;j<4;j++)m.ring(102.6+j*.24,2.1,256.25,.14,.02,.34,7,'#feb245');
     m.ring(103,3.32,255,.53,.53,.78,12,umber);
   }else if(p.id==='nets'){
     for(let j=0;j<10;j++)cord(room,[[101,3.96-.17*j,254],[103,3.3-.17*j,254],[105,3.96-.17*j,254]],umber,.039);
     for(let j=0;j<8;j++)m.box(101+j*.55,2,254,.04,1.64,.05,umber);
   }else{
     for(let j=-1;j<=1;j++)pot(m,103+j,2.16,255,.94);
   }
   if(p.id==='pen')panel(room,tex('animal-sheep-0'),108,1.91,255,2.75,1.88);
   if(p.id==='mason'||p.id==='quarryStore')for(let j=0;j<4;j++)m.box(108,1+j*.54,255,3-j*.43,.52,1.82,stone);
   room.add(m.finish());
 }
 return interiors;
}

export function installDistricts(scene,tex,person,clickables){
 const fixed=clayModel(),fades=[],insideGroup=new T.Group();
 scene.add(insideGroup);
 const bind=(o,id)=>{o.userData.target={kind:'place',id};clickables.push(o);};
 const veil=(o,x,z,w,d,h)=>fades.push({o,x,z,w,d,h});
 plots.forEach((p,i)=>{
   const {walls,roof}=courtyard(i+1),y=height(p.x,p.z);
   for(const o of [walls,roof]){
     scene.add(o);o.position.set(p.x,y,p.z);o.scale.y=1.24;bind(o,p.id);veil(o,p.x,p.z,2.28,2,4);
   }
   const m=clayModel();
   if(['house','weavery','jars','boats','smith'].includes(p.id)){
     const style=p.id==='boats'||p.id==='weavery'?sea:clay;
     for(let k=0;k<10;k++){
       const x=p.x-1.35+.27*k;
       m.quad([x,y+2.75,p.z+.73],[x+.274,y+2.75,p.z+.73],[x+.274,y+2.3,p.z+2.07],[x,y+2.3,p.z+2.07],new T.Color(k%2?style:ivory));
       m.tri([x,y+2.31,p.z+2.07],[x+.27,y+2.31,p.z+2.07],[x+.14,y+2.09,p.z+2.07],new T.Color(k%2?style:ivory));
     }
     for(const k of [-1,1])m.ring(p.x+1.28*k,y-.18,p.z+2,.064,.058,2.49,8,umber);
   }
   m.box(p.x,y-1,p.z,4.13,1,3.5,'#a88e6a');
   if(p.id==='pen'){
     for(let j=0;j<6;j++)m.ring(p.x-3-j*.83,y-.18,p.z,.085,.085,1.6,6,umber);
     for(const h of [.48,1.04])m.box(p.x-5,y+h,p.z,4.36,.11,.11,umber);
   }
   if(p.id==='granary'||p.id==='mason'){
     for(let j=0;j<3;j++)m.box(p.x+2.78,y+.51*j,p.z,1.45,.49,2.03,p.id==='mason'?stone:'#ae7541');
   }
   if(p.id==='potter'||p.id==='jars')for(let j=0;j<4;j++)pot(m,p.x-2.6,y,p.z-1+j*.7,.63);
   if(p.id==='smith'||p.id==='potter'){
     m.ring(p.x-1,y+2,p.z-1,.54,.42,2.35,8,umber);
     m.ring(p.x-1,y+4.32,p.z-1,.51,.51,.15,8,stone);
   }
   if(p.id==='nets'||p.id==='fisher'){
     for(const side of [-1,1])m.ring(p.x+side*2.8,y,p.z,.09,.09,2.9,8,umber);
     for(let j=0;j<8;j++)cord(scene,[[p.x-2.8,y+2.7-j*.12,p.z],[p.x,y+2.45-j*.12,p.z-.12],[p.x+2.8,y+2.7-j*.12,p.z]],ivory,.024);
   }
   const details=m.finish();scene.add(details);veil(details,p.x,p.z,2.4,2,4);

 });
 const race=clayModel();
 for(let j=0;j<20;j++){
   const x=69+j*.485,z=-3.5+j*.211,y=height(x,z);
   race.box(x,y-.32,z,.58,.51,1.09,umber);
   race.box(x,y+.195,z,.59,.04,.82,sea);
 }
 const millRace=race.finish();scene.add(millRace);
 const wheel=new T.Group();scene.add(wheel);wheel.position.set(78.6,height(79,0)+1.64,.5);
 const wheelModel=clayModel();
 for(let i=0;i<12;i++){
   const a=Math.PI*i/6;
   cord(wheel,[[0,0,0],[1.58*Math.cos(a),1.58*Math.sin(a),0]],umber,.073);
   cord(wheel,[[1.58*Math.cos(a),1.58*Math.sin(a),0],[1.58*Math.cos(a+Math.PI/6),1.58*Math.sin(a+Math.PI/6),0]],clay,.145);
 }
 wheelModel.ring(0,-.18,0,.25,.25,.36,10,ivory);wheel.add(wheelModel.finish());
 // Exterior masonry rises out of the same footprints used by collision.
 function buildWall(x,z,w,d,y,h,indoor=false){
   const m=clayModel(),n=Math.ceil(Math.max(w,d)/2.2),across=w>d;
   for(let i=0;i<n;i++){
     const a=x+(across?w*((i+.5)/n-.5):0),b=z+(across?0:d*((i+.5)/n-.5));
     const base=indoor?y:height(a,b);
     m.box(a,base-(indoor?.1:2),b,across?w/n:w,h+(indoor?.1:2),across?d:d/n,i%3?stone:'#c39a68');
     if(!indoor){
       for(let j=0;j<4;j++)m.box(a,base+j*.77+.2,b,across?w/n-.055:w+.035,.71,across?d+.032:d/n-.05,(j+i)%3?stone:'#b99167');
       if(across)fret(m,a,base+h-.52,b+d*.5+.036,4,w/n/4);
       if(i%2===0)m.box(a,base+h+.15,b,1,.53,.92,ivory);
     }
     m.box(a,base+h,b,across?w/n+.01:w+.14,.15,across?d+.14:d/n+.01,umber);
     if(indoor)m.box(a,base+.42,b,across?w/n:w+.02,.21,across?d+.02:d/n,clay);
   }
   const o=m.finish();scene.add(o);veil(o,x,z,w/2,d/2,h+1);return o;
 }
 for(const q of walls.slice(0,10))buildWall(...q,0,3.4);
 // The west lane ends in a small chamber of the palace, beside the watch post.
 const annex=clayModel(),threshold=height(31,-48);
 annex.box(31,threshold-1.2,-51,6,5.48,6,stone);
 annex.box(31,threshold,-47.94,2.18,3,.21,ink);
 for(const side of [-1,1])column(annex,31+side*1.61,threshold,-47.66,3.56);
 annex.box(31,threshold+3.56,-51,6.4,.79,7.63,clay);fret(annex,31,threshold+3.69,-47.12,10);
 const kitchenDoor=annex.finish();scene.add(kitchenDoor);veil(kitchenDoor,31,-51,3.3,3.8,5);
 const wicket=clayModel();wicket.box(31,threshold-.2,-47.79,2.1,3.2,.15,umber);
 for(let i=0;i<5;i++)wicket.box(30.14+i*.43,threshold,-47.68,.065,2.91,.06,stone);
 const bolts=wicket.finish();scene.add(bolts);
 for(const x of [-78,-74,-70,-66])for(let j=0;j<6;j++)fixed.ring(x+j*.4,height(x,-31),-31,.07,.07,3.6,6,ink);
 for(let i=0;i<6;i++)pot(fixed,-81+i*1.45,height(-81+i*1.45,-34),-34,.85);
 const bronze=clayModel(),gY=height(-52,-61);
 for(const x of [-54.8,-49.2])column(bronze,x,gY,-61,5);
 bronze.box(-52,gY+5,-61,7,.83,1.6,umber);fret(bronze,-52,gY+5.1,-60.17,11);
 const frame=bronze.finish();scene.add(frame);veil(frame,-52,-61,4,1,6);
 const leaves=[-1,1].map(side=>{
   const pivot=new T.Group(),m=clayModel();pivot.position.set(-52+side*2.32,gY,-61);
   m.box(-side*1.16,-.45,0,2.31,5.42,.28,umber);
   for(let i=0;i<5;i++)m.box(-side*(.28+i*.42),0,.16,.07,4.94,.05,stone);
   for(const y of [.16,2.25,4.44])m.box(-side*1.16,y,.18,2.29,.2,.09,clay);
   const leaf=m.finish();pivot.add(leaf);scene.add(pivot);bind(leaf,'gates');return {side,pivot};
 });
 // A tiled pediment and a continuous porch, in world units.
 const facade=clayModel(),y=height(45,-46),roof=clayModel();
 for(let i=0;i<3;i++)facade.box(45,y-1.65+i*.16,-53,22-i*.44,1.76,13-i*.24,stone);
 facade.box(45,y+.42,-54,18,5.65,9,'#b8895e');
 for(let i=0;i<8;i++)column(facade,35.9+2.6*i,y+.42,-47.5,5.7);
 for(const x of [35.9,54.1])for(let j=0;j<4;j++)column(facade,x,y+.42,-50-j*2.5,5.7);
 facade.box(45,y+.42,-49.4,4.1,4.8,.3,ink);
 for(let j=0;j<3;j++)facade.box(45,y+.13*j,-46+j*.43,4.32,.15,.55,ivory);
 roof.box(45,y+6.12,-53,21.5,.87,13,ivory);fret(roof,45,y+6.24,-46.45,34);
 for(const sign of [-1,1]){
   roof.tri([34,y+7,-53+sign*6.6],[56,y+7,-53+sign*6.6],[45,y+9.63,-53+sign*6.6],new T.Color(stone));
   for(let j=0;j<31;j++){
     const z=-59.7+j*.43,x=45+sign*11;
     roof.quad([x,y+7,z],[x,y+7,z+.44],[45,y+9.65,z+.44],[45,y+9.65,z],new T.Color(j%3?clay:'#ce7247'));
   }
 }
 facade.box(61,y-2,-52,10,2.53,10,stone);facade.box(61,y+.53,-53.2,10,4.9,7.6,'#d5b581');
 roof.box(61,y+5.42,-52,10.2,.51,10.25,ivory);fret(roof,61,y+5.45,-46.83,16);
 for(let i=0;i<5;i++){
   const h=1.88-.37*Math.abs(2-i);
   panel(scene,tex(['rhea','hades','kronos','poseidon','zeus'][i]),45+(i-2)*1.66,y+7.06+h/2,-46.37,h*.81,h);
 }
 const figures=[];
 for(let i=0;i<6;i++){
   const x=56.9+i*1.64;
   facade.box(x,y+.53,-47.6,1.18,.25,1.19,ivory);facade.box(x,y+5.18,-47.6,1.17,.24,1.17,ivory);
   figures.push(panel(scene,tex('caryatid.svg'),x,y+2.98,-47.6,1.56,4.52));
 }
 for(const o of [facade.finish(),roof.finish(),...figures]){
   scene.add(o);bind(o,'court');veil(o,50,-53,16,6.6,10);
 }
 const ramparts=[-1,1].map(k=>buildWall(45+k*7.6,-44,10.8,1,0,3.15));
 const bars=[-1,1].map(k=>{
   const m=clayModel();m.box(45+k*1.12,height(45,-44)-.3,-44,2.24,3.54,.5,umber);
   fret(m,45+k*1.12,height(45,-44)+2.4,-43.73,4,.51);
   const o=m.finish();scene.add(o);bind(o,'court');return o;
 });
 const water=waterArt(scene);

 const pierModel=clayModel(),dock=docks.cove,dx=dock.water.x-dock.land.x,dz=dock.water.z-dock.land.z,len=Math.hypot(dx,dz);
 const edge=(t,k)=>[dock.land.x+dx*t-k*dz/len,.58+(1-t)*.21,dock.land.z+dz*t+k*dx/len];
 for(let i=0;i<24;i++){
   const a=i/24,b=(i+.96)/24;
   pierModel.quad(edge(a,-1),edge(a,1),edge(b,1),edge(b,-1),new T.Color(i%2?'#a7754d':'#bc8656'));
   if(i%5===0)for(const k of [-1,1]){
     const [x,,z]=edge(a,k);pierModel.ring(x,-.6,z,.13,.13,1.93,8,umber);
   }
 }
 const pier=pierModel.finish();scene.add(pier);
 const boards=[],ties=[];
 for(let i=0;i<24;i++){
   const m=clayModel(),x=53.34+i*2/3;
   m.box(x,2.04,13,.64,.15,3.35,i%3?'#a36a3d':'#c2894f');
   for(const k of [-1,1])m.box(x,2.195,13+k*1.32,.13,.035,.34,ivory);
   const o=m.finish();scene.add(o);boards.push(o);bind(o,'ford');
 }
 for(const k of [-1,1]){
   const z=13+k*1.65;
   for(const x of [53,69]){
     fixed.ring(x,1.8,z,.17,.13,2.05,8,umber);
     fixed.ring(x,3.51,z,.175,.175,.17,8,ivory);
   }
   ties.push(cord(scene,[[53,3.59,z],[61,2.89,z],[69,3.59,z]]));
   ties.push(cord(scene,[[53,2.03,z],[61,1.84,z],[69,2.03,z]],umber,.11));
 }
 const cart=clayModel();cart.box(0,.56,0,2.5,.22,1.47,umber);
 for(const k of [-1,1]){
   cart.box(0,.72,k*.68,2.52,.44,.13,clay);
   for(const u of [-.78,.78])cart.ring(u,.04,k*.79,.45,.45,.79,12,umber,{sz:.27});
   pot(cart,k*.55,.8,0,.93);
 }
 const wagon=cart.finish();scene.add(wagon);
 const merchant=person(10,17,'potter',3);bind(merchant,'shop');
 const maker=person(74,33,'ferryman',3);bind(maker,'ropeEast');
 for(const x of [51,72]){
   fixed.ring(x,height(x,33)-.3,32.8,.25,.18,3.3,9,umber);
   fixed.ring(x,height(x,33)+2.74,32.8,.23,.23,.17,9,ivory);
 }
 const highLine=cord(scene,[[51,9.4,32.8],[61.5,9.1,32.8],[72,9.4,32.8]],umber,.085);
 const swingRope=cord(scene,[[61.5,9.1,32.8],[61.5,7,32.8],[61.5,4.3,32.8]],ivory,.08);
 const ladder=clayModel();
 for(const x of [77.52,78.48])for(let i=0;i<14;i++){
   const z=37+i*.5;ladder.ring(x,groundLadder(z),z,.065,.065,.61,6,umber);
 }
 function groundLadder(z){return 1.36+(44-z)*.8;}
 for(let i=0;i<14;i++)ladder.box(78,groundLadder(37+i*.5),37+i*.5,1.09,.12,.16,stone);
 const climb=ladder.finish();scene.add(climb);
 const counter=clayModel();counter.ring(79,terrainHeight(79,44),44,.27,.21,2,10,umber);pot(counter,79,terrainHeight(79,44)+1.95,44,.62);
 const weight=counter.finish();scene.add(weight);bind(weight,'beach');
 for(const [x,z] of [[51,34],[72,34],[78,37],[86,33],[62,-6],[31,-46]]){
   const u=x-1.3,h=height(u,z);
   fixed.ring(u,h-.4,z,.09,.075,2.72,6,umber);
   fixed.tri([u,h+2.35,z],[u,h+1.53,z],[u+.91,h+1.93,z],new T.Color(clay));
 }
 // Cut a rock arch above the grotto and carry the beach cliff to the cave mouth.
 for(const [x,z] of [[59.5,-8],[77,48]]){
   const base=height(x,z+2);
   if(z>0){for(const k of [-1,1])fixed.boulder(x+k*3.7,base-.99,z-.97,3.35,'#a4896a',k);continue;}
   for(const k of [-1,1])for(let i=0;i<4;i++){
     if(k===1&&z<0&&i>0)continue;
     const u=x+k*(3.1+i*1.86);
     fixed.boulder(u,base-.9,z,1.85+(i%2)*.36,'#987859',i*.41);
   }
   fixed.box(x,base-.3,z,3.5,3.85,.45,ink);
   fixed.boulder(x,base+2.56,z-.23,2.78,'#ae8e68',.41);
 }
 // The interior is an independent floor. The two side aisles share the same doors as the chart.
 const ground=clayModel(),banquet=clayModel(),house=clayModel();
 const tile=(m,x,z,w,d,c)=>m.box(x,.72,z,w,.28,d,c);
 tile(ground,0,260,72,40,'#d3b07e');tile(ground,0,233,40,14,'#cfab7c');tile(ground,0,287,40,14,'#cfab7c');
 for(const [a,b,w,d] of roomWalls)buildWall(a,hallZ+b,w,d,1,3.3,true);
 for(const [x,z] of columns)column(ground,x,1,260+z,4.17);
 for(const side of [-1,1]){
   for(let i=0;i<12;i++)ground.box(side*16,1,236-i*.5,6,(i+1)*.25,.51,stone);
   for(let i=0;i<22;i++){
     const a=-15.75+i*1.5,b=side*16;
     for(const [x,z] of [[a,260+b],[b,260+a]])ground.box(x,1,z,1.45,.026,1.45,i%2?umber:clay);
   }
   for(let i=0;i<8;i++)pot(ground,-33+i*1.39,1,side*18+260,1.13);
 }
 for(const [x,z,w,d] of tables){
   banquet.box(x,1.71,z+260,w,.32,d,umber);
   for(const k of [-1,1])for(const j of [-1,1])banquet.box(x+k,1,z+260+j*2.8,.33,.72,.33,clay);
   for(let i=-2;i<3;i++)banquet.ring(x,2.03,z+260+i,.29,.43,.16,14,ivory);
 }
 const feastTables=banquet.finish();insideGroup.add(feastTables);
 ground.box(0,1,228,4,1.42,2,umber);ground.box(0,2.4,227.15,4,3,.31,clay);fret(ground,0,4.68,227.32,6);
 for(let i=0;i<6;i++){
   const x=23+i*2;
   panel(insideGroup,tex('caryatid.svg'),x,3.26,278,1.64,4.68);
   ground.box(x,5.53,278,1.31,.22,1.32,stone);
 }
 ground.box(28,5.75,278,12,.61,1.42,ivory);fret(ground,28,5.83,278.73,19);
 ground.box(28,1,242,8,.88,1.6,umber);
 for(const k of [-1,1])ground.box(27+k*.32,1.91,242,.38,.14,.78,clay);
 for(let i=0;i<3;i++)ground.ring(-28+i,1,275,.66,.5,1,12,clay);
 house.box(103,.7,260,17,.3,16,'#d9b789');
 for(const [x,z,w,d] of [[103,252,17,.6],[94.6,260,.5,16],[111.4,260,.5,16],[98,268,6,.6],[108,268,6,.6]])buildWall(x,z,w,d,1,3.6,true);
 house.box(103,1,255,3.3,1.18,1.55,umber);
 for(let i=0;i<5;i++)pot(house,96+i*1.2,1,253.2,.8);
 for(let i=0;i<11;i++)house.box(103,1,258+i*.55,4.5,.019,.54,i%3?clay:umber);
 const paving=pavement(),interiors=furnishHomes(insideGroup,tex);
 insideGroup.add(ground.finish(),house.finish(),paving);
 scene.add(fixed.finish());
 const station=person(103,257,'baker',3),courtActor=person(0,260,'herald',3);
 const indoorsPeople=[station,courtActor];
 for(const o of indoorsPeople)clickables.push(o);
 const trail=new T.Mesh(new T.RingGeometry(.73,.9,32),new T.MeshBasicMaterial({color:0xffe488,side:T.DoubleSide}));
 trail.rotation.x=-Math.PI/2;scene.add(trail);
 const sparks=clayModel();
 for(const [x,z] of [[-28,-29],[-15,-19],[2,-4],[-4,16]]){
   const y=height(x,z);sparks.ring(x+3,y, z,.24,.1,1.89,7,umber);sparks.ring(x+3,y+1.88,z,.36,.04,1.16,6,'#ff8835');
 }
 const fires=sparks.finish();scene.add(fires);
 return (s,t,angle)=>{
   const d=s.deeds,r=d.reign,inside=indoors(s.z),q=r.route;
   insideGroup.visible=inside;
   if(inside){
     paving.material.opacity=s.encounter?.28:.79;
     for(const [id,room] of interiors)room.visible=id===r.house;
   }
   water.offset.y=-t*.09;
   pier.visible=!!r.chambers.tide;
   bolts.visible=s.chapter<1||siege(s)&&!r.breach&&!r.chambers.shade;
   millRace.visible=!!r.chambers.fall;
   if(r.chambers.fall)wheel.rotation.z=-t*.53;
   for(const {side,pivot} of leaves)pivot.rotation.y=closedBronze(s)?0:-side*1.5;
   for(const o of ramparts)o.visible=d.answers.works==='wall';
   bars.forEach((o,i)=>o.visible=d.answers.works==='wall'&&siege(s)&&!r.breach&&(r.hinges||0)<=i);
   for(const [i,o] of boards.entries())o.visible=i<4||i>=20||r.planks>=2&&i!==7&&i!==14||r.planks>=3&&i===7||!!r.bridge;
   ties.forEach(o=>o.visible=!!r.planks);
   const u=Math.max(0,Math.min(1,(s.clock-(r.cartStart??s.clock))/12));
   const x=72-62*u,z=x>53?13:x>34?13-(53-x)/19:x>20?12+3*(34-x)/14:15+2*(20-x)/10;
   wagon.position.set(x,height(x,z),z);wagon.visible=!r.bridge||u<1;
   merchant.visible=!!r.bridge&&!s.conversation;maker.visible=!r.swing&&!s.conversation;
   climb.visible=!!r.ladder;
   highLine.visible=true;swingRope.visible=!!q?.swing;
   if(q?.swing){
     const from=new T.Vector3(61.5,9.1,32.8),to=new T.Vector3(s.x,height(s.x,s.z)+s.lift+2,s.z);
     swingRope.position.copy(from);const delta=to.sub(from),scale=delta.length()/4.8;
     swingRope.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),delta.normalize());
     swingRope.scale.setScalar(scale);
     swingRope.position.sub(from.multiplyScalar(scale).applyQuaternion(swingRope.quaternion));
   }
   fires.visible=!!r.chambers.cliff;feastTables.visible=feast(s)&&!s.encounter;
   const sites=roomSites(s),goal=sites.find(p=>p.key==='court');
   for(const [i,o] of indoorsPeople.entries()){
     const p=i?goal:sites.find(o=>o.key==='work'||o.key==='kitchen');
     o.visible=!!p&&!s.encounter&&!s.conversation&&!(goal?.sprite===p?.sprite&&!i);
     if(!o.visible)continue;
     o.position.set(p.x,height(p.x,p.z),p.z);o.userData.target=p;o.material.map=tex(appearance(p.sprite,s));
   }
   trail.visible=!!goal&&!s.encounter&&!s.conversation;
   if(trail.visible)trail.position.set(goal.x,height(goal.x,goal.z)+.08,goal.z);
   const sn=Math.sin(angle),cs=Math.cos(angle);
   for(const {o,x,z,w,d,h} of fades){
     if(!o.visible)continue;
     let fade=false;
     for(let i=.1;i<h*1.28+1;i+=.5)if(Math.abs(s.x+i*sn-x)<w+.62&&Math.abs(s.z+i*cs-z)<d+.62){fade=true;break;}
     if(o.userData.cut===fade)continue;
     o.userData.cut=fade;o.userData.clickable=!fade;
     o.material.transparent=fade||!!o.material.map;o.material.depthWrite=!fade;o.material.opacity=fade?.16:1;o.material.needsUpdate=true;
   }
 };
}
