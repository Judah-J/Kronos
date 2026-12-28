import {laneDistance} from './coasts.js?v=20261228-guardian1';
import {paths} from './island.js?v=20261228-guardian1';
import {roadGap,reserved} from './districts.js?v=20261228-guardian1';
import {shore as margin} from './island.js?v=20261228-guardian1';
import {course,footing,channel,widthAt,smooth} from './ridges.js?v=20261228-guardian1';
import * as T from './vendor/three.module.min.js';
import {mainScale,coast,random,distance,solids,lands,docks,height as ground,terrainHeight,places as worldPlaces,nodes as worldNodes} from './island.js?v=20261228-guardian1';

const tau = Math.PI*2;
const v=(x,y,z)=>[x,y,z];
const mix=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t);
function paint(color,k=1){return new T.Color(color).multiplyScalar(k);}

export class Clay {
  constructor(){this.points=[];this.colors=[];this.collisionScale=mainScale;}
  solid(x,z,r){solids.push({x:x*this.collisionScale,z:z*this.collisionScale,r:r*this.collisionScale});}
  tri(a,b,c,color){this.points.push(...a,...b,...c);for(let i=0;i<3;i++)this.colors.push(color.r,color.g,color.b);}
  quad(a,b,c,d,color){this.tri(a,b,c,color);this.tri(a,c,d,color);}
  finish(){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(this.points,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(this.colors,3));
    const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:0.4,polygonOffsetUnits:0.4}));
    return mesh;
  }
  ring(x,y,z,low,high,h,n,color,options={}){
    const {angle=0,sx=1,sz=1,lean=0}=options;const rim=[];
    if(h>.7&&low>.18&&y<ground(x*this.collisionScale,z*this.collisionScale)+1.1)this.solid(x,z,low*Math.max(sx,sz));
    for(let i=0;i<n;i++){
      const a=angle+i*tau/n,b=angle+(i+1)*tau/n;
      const point=(ang,r,yy)=>v(x+Math.cos(ang)*r*sx+(yy?lean:0),y+yy,z+Math.sin(ang)*r*sz);
      const p=point(a,low,0),q=point(b,low,0),r=point(b,high,h),s=point(a,high,h);
      const light=.80+.26*Math.max(0,Math.cos((a+b)/2+1.9))+.035*Math.sin(i*6.1);
      this.quad(p,q,r,s,paint(color,light));rim.push(s);
    }
    for(let i=1;i<n-1;i++)this.tri(rim[0],rim[i],rim[i+1],paint(color,1.13));
  }
  box(x,y,z,w,h,d,color){const g=ground(x*this.collisionScale,z*this.collisionScale);if(h>.4&&y<g+1.05)this.solid(x,z,Math.hypot(w,d)/2);this.ring(x,y,z,1,1,h,4,color,{angle:Math.PI/4,sx:w/Math.SQRT2,sz:d/Math.SQRT2});}
  boulder(x,y,z,size,col,seed=0){
    this.solid(x,z,size*1.1);
    this.ring(x,y,z,size*.86,size,size*.42,7,col,{angle:seed,sx:1.1,sz:.84});
    this.ring(x,y+size*.42,z,size,size*.52,size*.52,7,col,{angle:seed,sx:1.1,sz:.84,lean:.12*size});
  }
}
export const foliage=[];
function olive(m,x,z,s,rng){m.solid(x,z,.34*s);foliage.push({x,z,s,kind:'olive',mirror:rng()>.5});}
function cypress(m,x,z,s,rng){m.solid(x,z,.23*s);foliage.push({x,z,s,kind:'cypress',mirror:rng()>.5});}

function wheat(m,x,y,z,s,seed,flax){
  for(let i=0;i<5;i++){
    const a=seed+i*2.4,dx=Math.cos(a)*s*.4,dz=Math.sin(a)*s*.35;
    const h=(.75+(i%3)*.15)*s;
    m.tri(v(x+dx-.04,y,z+dz),v(x+dx+.04,y,z+dz),v(x+dx*mainScale,y+h,z+dz*1.4),paint(flax?'#637550':'#b68637'));
    if(flax){m.ring(x+dx*mainScale,y+h*.93,z+dz*1.4,.14*s,.17*s,.11*s,5,'#819da5',{angle:a});}
    else{m.ring(x+dx*mainScale,y+h*.7,z+dz*1.4,.04*s,.105*s,.20*s,5,'#dfb244');m.ring(x+dx*mainScale,y+h*.7+.20*s,z+dz*1.4,.105*s,0,.24*s,5,'#e8c572');}
  }
}
function groundColor(x,z,edge){
  if(edge<.055)return mix('#dbbd87','#e4c992',edge*12);
  if(edge<.13)return mix('#d8bc89','#aaa36c',(edge-.055)/.075);
  const a=.5+.5*Math.sin(x*.17+z*.12)*Math.cos(z*.18);
  const color=mix('#8b9668','#bbb07e',a);
  color.lerp(mix('#657e5d','#899859',a),Math.exp(-((x+16)**2+(z-6)**2)/98));
  color.lerp(mix('#928469','#a69776',a),Math.min(1,Math.max(0,(-z-11)/9)));
  color.lerp(mix('#78936c','#6b8965',a),Math.exp(-((x-19)**2+(z-6)**2)/33));
  const field=Math.exp(-((x-10)**2+(z-10)**2)/85);
  const stone=Math.exp(-((x-17)**2+(z+17)**2)/120);
  const ridge=Math.exp(-((x+21)**2+(z+14)**2)/55);
  color.lerp(mix('#b8a36a','#c5ad73',a),field*.85);
  color.lerp(mix('#a29879','#b6a585',a),ridge*.75);
  return color.lerp(mix('#c4b796','#d8c9a5',a),stone*.94);
}

function amphora(m,x,z,s=1){
  const y=ground(x*m.collisionScale,z*m.collisionScale);
  m.solid(x,z,.38*s);
  m.ring(x,y,z,.24*s,.5*s,.65*s,12,'#af663b');
  m.ring(x,y+.65*s,z,.5*s,.22*s,.35*s,12,'#b47646');
  m.ring(x,y+1*s,z,.22*s,.24*s,.2*s,12,'#d09b5d');
  m.ring(x,y+.29*s,z,.43*s,.47*s,.13*s,12,'#382c28');
  for(const side of [-1,1])m.box(x+side*.39*s,y+.65*s,z,.12*s,.37*s,.15*s,'#9c603d');
}
function flowers(m,x,z,r,rng){
  const scale=m.collisionScale;
  for(let i=0;i<28;i++){
    const a=rng()*tau,d=Math.sqrt(rng())*r,xx=x+Math.cos(a)*d,zz=z+Math.sin(a)*d,y=ground(xx*scale,zz*scale);
    if(y<.5||footing(xx*scale,zz*scale))continue;
    const h=.16+rng()*.3;
    m.tri(v(xx-.06,y+.04,zz),v(xx+.06,y+.04,zz),v(xx+.09,y+h,zz),paint('#52674a'));
    m.ring(xx+.09,y+h,zz,.07,.095,.04,5,i%3===0?'#d6b981':i%3===1?'#b2b7bb':'#ac765f');
  }
}
function isletScenery(m,l,rng){
  const east=l.id==='east',ox=l.x-(east?82:-87),oz=l.z-(east?80:75);
  const startPoint=m.points.length,startSolid=solids.length;
  if(east){
    // Leave the forecourt and both nymphs in front of the rock face.
    for(const [x,z,r] of [[79,74,2.4],[81,72.8,2.5],[84,72,2.8],[87,73,2.5],[89,75,2.1]])
      m.boulder(x,ground(x,z),z,r,'#8d927d',x);
    const y=ground(84,76);
    m.quad(v(81.6,y,76),v(86.4,y,76),v(86.1,y+3.1,76),v(82,y+3.1,76),paint('#262f2b'));
    for(const side of [-1,1])m.boulder(84+side*3.1,ground(84+side*3.1,76),76,1.5,'#b1af91',side);
    m.boulder(84,y+3.2,75,2,'#a1a58b',2);
    for(let i=0;i<5;i++)m.box(84,y+.035+i*.06,78-i*.37,3.8-i*.3,.12,.5,'#c0b798');
    for(const [x,z] of [[89,81],[78,80],[87,86]])flowers(m,x,z,2.1,rng);
    amphora(m,87.8,80.8,.7);amphora(m,86.8,82,.5);
  }
  for(let i=startPoint;i<m.points.length;i+=3){m.points[i]+=ox;m.points[i+2]+=oz;m.points[i+1]+=ground(m.points[i],m.points[i+2])-ground(m.points[i]-ox,m.points[i+2]-oz);}
  for(let i=startSolid;i<solids.length;i++){solids[i].x+=ox;solids[i].z+=oz;}
  if(!east){
    m.solid(-119,100.8,1.9);
    for(const [x,z,r] of [[-146,86,1.45],[-144,84,1.85],[-141,82,1.1],[-137,84,.98]])m.boulder(x,ground(x,z),z,r,'#654842',x);
    for(const [x,z] of [[-116,126],[-111,131],[-107,129],[-137,92]])flowers(m,x,z,2,rng);
    amphora(m,-115.7,101,.92);amphora(m,-115,101.55,.64);
  }
  // Trees, low shrubs and flowers frame the route without sealing it.
  for(let i=0;i<(east?232:361);i++){
    const x=l.x+(rng()-.5)*l.rx*1.8,z=l.z+(rng()-.5)*l.rz*1.8;
    if(east&&Math.hypot(x-128,z-101)<6||margin(x,z)<.12||ground(x,z)<.8||worldNodes.some(n=>distance(n,{x,z})<2)||Object.values(worldPlaces).some(p=>distance(p,{x,z})<3.1)||solids.some(o=>distance(o,{x,z})<o.r+1.7))continue;
    if(laneDistance(paths[l.id],x,z)<2.2||(!east&&Math.abs(x+133)<6&&z>93&&z<120))continue;
    if(i%7===0){(east?olive:cypress)(m,x,z,.65+rng()*.4,rng);}
    else if(i%4===0){m.ring(x,ground(x,z),z,.65,.3,.5,7,east?'#65784d':'#82734e');}
    else flowers(m,x,z,.7,rng);
  }
}
// Paint paths into the ground vertices. Nothing floats on a second road surface.
function mainland(rng){
 const xyz=[],rgb=[],index=[],uv=[],cols=380,rows=256,k=.66;
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const x=i*k-111,z=j*k-97,edge=margin(x,z);
   let y=edge<0?Math.max(-2,edge*12):terrainHeight(x,z);
    // Shore triangles straddle the coast. Continue the estuary cut offshore as well.
    if(z>49&&z<74&&x>30){
      const w=widthAt(z)+.57-Math.abs(x-channel(z));
      y-=Math.max(0,y+.62)*smooth(w/1.8)*smooth((z-49)/6);
    }
   const slope=terrainHeight(x-.44,z-.35)-terrainHeight(x+.44,z+.35);
   const c=groundColor(x/mainScale,z/mainScale,edge);
   if(edge>.045){
     if(Math.abs(slope)>.41)c.lerp(paint('#8e7458'),Math.min(1,Math.abs(slope)*.84));
     const gap=roadGap(x,z);
     if(gap<.6&&!course(x,z))c.lerp(paint('#dec193'),Math.max(0,Math.min(1,.6-gap)));
   }
   c.multiplyScalar(.97+.06*rng()+Math.max(-.26,Math.min(.19,slope*.3)));
   xyz.push(x,y,z);rgb.push(c.r,c.g,c.b);uv.push(x*.135,z*.135+y*.06);
   if(i&&j&&edge>-.065){
     const a=j*cols+i;index.push(a-cols-1,a-1,a,a-cols-1,a,a-cols);
   }
 }
 const g=new T.BufferGeometry();
 for(const [key,data,size] of [['position',xyz,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(data,size));
 g.setIndex(index);
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
 mesh.userData.ground=true;
 return mesh;
}
// A continuous ink wash over the triangulated slope keeps roads smooth at all
// camera angles. The UVs come from world X/Z, also used by collision and the map.
function islandFloor(l,rng){
 const plane=new Clay(),uv=[],steps=144,rings=40;
 const pt=(i,r)=>{
   const a=i*tau/steps,x=l.x+Math.cos(a)*l.rx*coast(a)*r,z=l.z+Math.sin(a)*l.rz*coast(a)*r;
   return v(x,ground(x,z),z);
 };
 for(let j=0;j<rings;j++)for(let i=0;i<steps;i++){
   const a=pt(i,j/rings),b=pt(i+1,j/rings),c=pt(i+1,(j+1)/rings),d=pt(i,(j+1)/rings);
   const shade=.975+rng()*.03+Math.min(.025,(a[1]-c[1])*.09);
   plane.quad(a,b,c,d,paint('#ffffff',shade));
 }
 const mesh=plane.finish();
 for(let j=0;j<plane.points.length;j+=3)
   uv.push(.5+(plane.points[j]-l.x)/96,.5-(plane.points[j+2]-l.z)/96);
 mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const c=document.createElement('canvas');c.width=c.height=960;
 const pen=c.getContext('2d');
 pen.scale(10,10);pen.translate(48-l.x,48-l.z);
 pen.fillStyle='#e6c58c';pen.fillRect(l.x-48,l.z-48,96,96);
 pen.beginPath();
 for(let i=0;i<=steps;i++){
   const [x,,z]=pt(i,.928+.007*Math.sin(i*.6));
   if(i)pen.lineTo(x,z);else pen.moveTo(x,z);
 }
 pen.closePath();pen.fillStyle={west:'#967257',east:'#889759',lamps:'#a9a164'}[l.id];pen.fill();
 pen.save();pen.clip();
 const focus=worldPlaces[{east:'shields',west:'pouring',lamps:'lanternHill'}[l.id]];
 const wash=pen.createRadialGradient(focus.x,focus.z,3,focus.x,focus.z,18);
 wash.addColorStop(0,{west:'#663d41',east:'#69734b',lamps:'#a9714a'}[l.id]);wash.addColorStop(1,'#9f6e4400');
 pen.fillStyle=wash;pen.fillRect(l.x-48,l.z-48,96,96);
 if(l.id==='west'){
   for(const [x,z,r,col] of [[-112,127,16,'#78834a'],[-143,86,14,'#4a3941'],[-119,102,9,'#573733']]){
     const pool=pen.createRadialGradient(x,z,2,x,z,r);
     pool.addColorStop(0,col);pool.addColorStop(1,col+'00');pen.fillStyle=pool;pen.fillRect(x-r,z-r,r*2,r*2);
   }
 }
 pen.lineJoin=pen.lineCap='round';
 for(const [w,col] of [[2.48,'#5e372944'],[2.24,'#eecc92'],[1.93,l.id==='west'?'#c49169':'#d7b881']]){
   pen.strokeStyle=col;pen.lineWidth=w;
   for(const [a,b] of paths[l.id]){
     pen.beginPath();pen.moveTo(a.x,a.z);pen.lineTo(b.x,b.z);pen.stroke();
   }
 }
 pen.restore();
 for(let i=0;i<29000;i++){
   pen.fillStyle=i%2?'#24150b1a':'#fff7cd27';
   pen.fillRect(l.x-43+rng()*86,l.z-37+rng()*74,.08+rng()*.14,.06+rng()*.07);
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;mesh.material.map=map;
 return mesh;
}
export function buildWorld(){
  foliage.length=0;solids.length=0;
  // Rebuilds must use the same random stream and collision layout.
  while(worldNodes.at(-1)?.wildOlive)worldNodes.pop();
  const m=new Clay(),rng=random(1729);
  m.collisionScale=1;
  const island=mainland(rng);
  for(let i=0;i<1600;i++){
    const x=rng()*245-109,z=rng()*167-96;
    if(margin(x,z)<.07||reserved(x,z,2.4)||footing(x,z)||Math.abs(ground(x+.8,z+.7)-ground(x-.8,z-.7))>.7)continue;
    const p={x,z};
    if(Object.values(docks).some(d=>distance(d.land,p)<3.5)||worldNodes.some(n=>distance(n,p)<3)||Object.values(worldPlaces).some(n=>distance(n,p)<4)||solids.some(n=>distance(p,n)<3+n.r))continue;
    if(i%6===0)flowers(m,x,z,.77,rng);
    else if(i%5===0)m.boulder(x,ground(x,z)-.19,z,.67+rng()*.76,'#a99173',x);
    else (i%3?olive:cypress)(m,x,z,.69+rng()*.57,rng);
  }
  for(const x of [-5,0,5,10,15])for(let i=0;i<7;i++){
    const xx=x+i*.52,z=25+Math.sin(x)*.33;
    if(!reserved(xx,z,.5))wheat(m,xx,ground(xx,z),z,.79,i,false);
  }
  for(const n of worldNodes)if(n.item==='wood'||n.item==='flint')solids.push({x:n.x,z:n.z,r:n.item==='wood'?.39:.48});
  for(const [x,z] of [[-3,111],[-9,116],[3,122],[14,119],[1,128],[-14,127],[-19,117],[14,125]])flowers(m,x,z,1.5,rng);
  const floors=[];
  for(const l of lands.slice(1)){
    floors.push(islandFloor(l,rng));
    if(l.id==='lamps')lampShore(m,l,rng);
    else isletScenery(m,l,rng);
  }
  for(const [id,d] of Object.entries(docks)){
    if(id==='cove')continue;
    const len=distance(d.land,d.water),n=Math.ceil(len/.55);
    for(let i=0;i<n;i++){
      const t=i/n,x=d.land.x+(d.water.x-d.land.x)*t,z=d.land.z+(d.water.z-d.land.z)*t;
      m.box(x,Math.max(.18,ground(x,z)),z,1.8,.13,.57,'#9d7957');
    }
  }
  // Use the tree's original footprint. Coordinate IDs survive traversal and reload.
  for(const f of foliage)if(f.kind==='olive'){
    const {x,z,s,mirror}=f;
    worldNodes.push({id:'olive-'+Math.round(x*100)+'-'+Math.round(z*100),item:'wood',x,z,s,mirror,wildOlive:true});
  }
  for(const id of ['judah','shoot']){
    const p=worldPlaces[id];
    worldNodes.push({id:'olive-'+id,item:'wood',x:p.x-(id==='judah'?.52:0),z:p.z-(id==='judah'?.4:0),groveTree:id,wildOlive:true});
  }
  const sea=new Clay();
  for(let i=0;i<3100;i++){const x=rng()*205-103,z=rng()*165-85;if(margin(x,z)>-.025)continue;const l=.22+rng()*.8;sea.tri(v(x,0,z),v(x+l,.016,z+.035),v(x+l*.48,.012,z+.085),paint(i%5===0?'#a2c5b3':'#6b9e93'));}
  const land=m.finish(),geo=land.geometry,xyz=geo.getAttribute('position'),uv=[];
  for(let i=0;i<xyz.count;i++)uv.push(xyz.getX(i)*.135,xyz.getZ(i)*.135+xyz.getY(i)*.06);
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const paper=document.createElement('canvas');paper.width=paper.height=192;
  const ctx=paper.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,192,192);
  for(let i=0;i<3600;i++){const x=rng()*192,y=rng()*192;ctx.fillStyle=i%9?'rgba(78,60,34,.06)':'rgba(93,68,37,.13)';ctx.fillRect(x,y,.6+rng()*2.2,.6+rng()*.5);}
  for(let i=0;i<58;i++){const x=rng()*192,y=rng()*192;ctx.strokeStyle='rgba(98,74,43,.12)';ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+2+rng()*5,y-1.6);ctx.stroke();}
  const texture=new T.CanvasTexture(paper);texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.colorSpace=T.SRGBColorSpace;land.material.map=texture;
  island.material.map=texture;
  return [island,land,sea.finish(),...floors];
}

// A single vertex-coloured draw per shell keeps the tile courses and masonry inexpensive.
export function courtyard(variant){
 const shell=new Clay(),tiles=new Clay();
 shell.solid=tiles.solid=()=>{};
 const plaster=['#e3c391','#ebd6ae','#d4b483','#efe0b8'][variant%4],timber='#65402c';
 const glaze=['#94452d','#384f56','#883c28','#495f54'][variant%4];
 const box=(x,y,z,w,h,d,c)=>shell.box(x,y,z,w,h,d,c);
 const wall=(x,z,w,d,h)=>{
   box(x,-.32,z,w,.68,d,'#89735d');box(x,.36,z,w,h-.36,d,plaster);
   for(let j=0;j<2;j++)for(let i=0;i<7;i++)box(x+w*((i+.5)/7-.5),j*.18,z+d/2,w/7-.022,.16,.045,(i+j)%3?'#b5a285':'#897c6b');
   box(x,h-.29,z,w+.04,.105,d+.048,glaze);
   box(x,h-.12,z,w+.15,.14,d+.13,timber);
 };
 wall(0,-.95,3.82,1.47,2.27);
 wall(-1.43,.72,.96,1.98,1.9);
 if(variant%2)wall(1.56,.57,.73,1.65,1.89);
 const roof=(x,z,w,d,y,rise)=>{
   const count=Math.round(w/.23);
   for(const side of [-1,1]){
     for(let i=0;i<count;i++)for(let j=0;j<4;j++){
       const vertex=(a,b,h=0)=>v(x+w*((i+a)/count-.5),y+rise*(1-(j+b)/4)+h,z+side*d*(j+b)/8);
       tiles.quad(vertex(0,0),vertex(1,0),vertex(1,1),vertex(0,1),paint(['#ad5334','#c07047','#a24c34','#cc7649'][(i*7+j+variant)%4],side>0?1:.84));
       tiles.quad(vertex(0,0,.04),vertex(.17,0),vertex(.17,1),vertex(0,1,.04),paint('#e4a16d'));
       tiles.quad(vertex(0,1),vertex(1,1),vertex(1,1,-.035),vertex(0,1,-.035),paint('#6c3023'));
     }
     const xx=x+w*.49*side;
     tiles.tri(v(xx,y,z-d/2),v(xx,y+rise,z),v(xx,y,z+d/2),paint(plaster));
   }
   tiles.box(x,y+rise-.02,z,w+.07,.09,.13,'#d18b5d');
 };
 roof(0,-.56,4.3,2.95,2.27,.61);
 roof(-1.46,.88,1.35,2.26,1.9,.33);
 if(variant%2)roof(1.56,.72,1.03,1.98,1.9,.34);
 box(.17,-.06,.87,2.93,.17,2.05,'#bba383');
 box(.2,.11,.12,2.78,.17,.98,'#d9c398');
 box(.17,.28,-.19,.84,1.5,.1,'#33231c');
 box(.17,1.77,-.14,1.04,.12,.15,timber);
 for(const x of [-.83,.26,1.32]){
   shell.ring(x,.28,.65,.135,.1,1.72,10,'#e9d1a2');
   shell.ring(x,1.98,.65,.11,.2,.12,10,'#e5c293');box(x,2.1,.65,.38,.09,.36,'#f7dfab');
 }
 box(.22,2.17,.69,2.93,.12,.29,glaze);
 for(let i=0;i<14;i++)box(-1+i*.194,2.18,.845,.075,.083,.025,'#f7d8a4');
 box(-1.43,.67,1.725,.56,.68,.05,timber);
 for(let i=0;i<5;i++)box(-1.68+.12*i,.7,1.756,.035,.61,.04,'#af8257');
 for(const x of [-.72,1.17]){
   const z=x<0?1.66:1.16;
   shell.ring(x,.11,z,.12,.23,.35,11,'#b96539');
   shell.ring(x,.46,z,.235,.09,.13,11,'#3a2520');
   shell.ring(x,.59,z,.08,.13,.15,11,'#cb783f');
 }
 box(0,.1,1.85,1.28,.025,.42,glaze);
 for(let i=0;i<7;i++)box(-.52+.17*i,.126,1.85,.1,.01,.16,'#e6c997');
 return {walls:shell.finish(),roof:tiles.finish()};
}
function lampShore(m,l,rng){
 for(let i=0;i<85;i++){
   const x=(rng()-.5)*66,z=120+(rng()-.5)*45;
   if(margin(x,z)<.16||laneDistance(paths.lamps,x,z)<2.2||
      worldNodes.some(n=>distance(n,{x,z})<2)||Object.values(worldPlaces).some(p=>distance(p,{x,z})<3.2)||
      solids.some(o=>distance(o,{x,z})<o.r+1.7))continue;
   if(i%5===0)cypress(m,x,z,.72+rng()*.38,rng);
   else flowers(m,x,z,1.1,rng);
 }
 for(const [x,z] of [[-21,119],[-15,112],[-7,110],[-18,126],[10,113],[11,129],[17,118],[0,132],[-11,129],[9,134]]){
   if(laneDistance(paths.lamps,x,z)>2&&ground(x,z)>.9)(x%2?olive:cypress)(m,x,z,.88+rng()*.24,rng);
 }
 for(let i=0;i<5;i++){
   const x=12+i*1.6,z=127,y=ground(x,z);
   m.ring(x,y,z,.32,.23,i===2?1.25:3.4,12,'#e4ca95');
   if(i!==2)m.box(x,y+3.4,z,.79,.22,.8,'#f2d399');
 }
 for(let j=0;j<16;j++){
   const x=-20+j*2,z=125+Math.sin(j*1.9)*3;
   for(let k=0;k<4;k++)m.ring(x+k*.21,ground(x,z),z,.04,.11,.22+k*.06,5,j%2?'#bf5536':'#deb549');
 }
}
