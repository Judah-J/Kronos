import {ridgeAt,footing} from './ridges.js?v=20261218-ridges1';
import * as T from './vendor/three.module.min.js';
import {mainScale,mainlandArt,trails,coast,random,distance,solids,lands,docks,height as ground,terrainHeight,places as worldPlaces,nodes as worldNodes} from './island.js?v=20261218-ridges1';

const {places,nodes,shore,height,spawn}=mainlandArt;
const tau = Math.PI*2;
const v=(x,y,z)=>[x,y,z];
const mix=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t);
function paint(color,k=1){return new T.Color(color).multiplyScalar(k);}

class Clay {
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

function meander(m,x,y,z,width){
 for(let i=0;i<width;i++){
   const xx=x+i*.42;m.box(xx,y,z,.34,.07,.025,'#453329');m.box(xx-.14,y-.13,z,.06,.28,.025,'#453329');m.box(xx+.05,y-.21,z,.23,.06,.025,'#453329');
 }
}
function sanctuary(m,x,z){
 const y=height(x,z),width=7.6,depth=10.4;
 // The raised precinct is solid. Its painted forecourt remains traversable.
 m.solid(x,z,5.6);
 for(let i=0;i<4;i++)m.box(x,y+i*.18,z,width-i*.28,.19,depth-i*.28,'#d8c395');
 const column=(xx,zz)=>{
   m.ring(xx,y+.72,zz,.3,.245,5.25,20,'#e2d0a4');
   m.ring(xx,y+5.97,zz,.25,.43,.24,12,'#ddc18e');
   m.box(xx,y+6.21,zz,.9,.22,.9,'#ebd5a5');
 };
 for(let i=0;i<8;i++)for(const side of [-1,1])column(x-3.0+i*6/7,z+side*4.35);
 for(let i=1;i<12;i++)for(const side of [-1,1])column(x+side*3,z-4.35+i*8.7/12);
 m.box(x,y+6.43,z,7.3,.65,9.55,'#c6ab7e');
 m.box(x,y+6.76,z,7.5,.14,9.75,'#824e38');
 for(const side of [-1,1]){
  const zz=z+side*4.9;
  m.tri(v(x-3.9,y+6.9,zz),v(x+3.9,y+6.9,zz),v(x,y+8.5,zz),paint('#d8bb8d'));
  m.tri(v(x-2.8,y+7.04,zz+side*.025),v(x+2.8,y+7.04,zz+side*.025),v(x,y+8.12,zz+side*.025),paint('#b88053'));
  meander(m,x-3.1,y+6.72,zz+side*.04,15);
  // Clay roof tiles, ridge and terracotta antefixes.
  for(let i=0;i<21;i++){
   const zt=z-4.8+i*.48;m.quad(v(x-3.95,y+6.92,zt),v(x-3.95,y+6.92,zt+.42),v(x,y+8.52,zt+.42),v(x,y+8.52,zt),paint(i%2?'#a66b4b':'#b77e55'));
   m.quad(v(x,y+8.52,zt),v(x,y+8.52,zt+.42),v(x+3.95,y+6.92,zt+.42),v(x+3.95,y+6.92,zt),paint(i%2?'#b27a52':'#c28a61'));
  }
 }
 m.ring(x,y+8.5,z,.15,.15,.18,8,'#d4b380',{sz:30});
}
function maidenPorch(m,x,z){
 const y=height(x,z);
 m.solid(x,z,3.7);m.box(x,y,z,6.2,.65,3.8,'#bca47d');
 for(let i=0;i<6;i++){
   const xx=x-2.35+i*.94,zz=z+1.75;
   m.ring(xx,y+.65,zz,.34,.2,2.7,16,'#d8c79e');
   m.ring(xx,y+3.35,zz,.2,.27,.66,12,'#d8c79e');
   m.ring(xx,y+4.01,zz,.1,.11,.16,9,'#c5ad85');
   m.boulder(xx,y+4.18,zz,.23,'#e4d1a5',0);
   m.box(xx,y+4.3,zz+.21,.1,.13,.11,'#e8d5aa');
   for(const side of [-1,1])m.box(xx+side*.08,y+4.4,zz+.21,.045,.025,.025,'#665943');
   for(const side of [-1,1])m.ring(xx+side*.22,y+3.15,zz,.07,.08,.68,8,'#c3b087');
   m.ring(xx,y+4.5,zz,.3,.35,.18,10,'#cab68f');
   m.box(xx,y+4.68,zz,.77,.16,.77,'#d5c49d');
 }
 for(const side of [-1,1])m.box(x+side*2.7,y+.65,z-.9,.55,4.18,.55,'#c7b48d');
 m.box(x,y+4.84,z,6.4,.65,4.1,'#dbc69b');
 meander(m,x-2.7,y+5.1,z+2.07,13);
}
function placeModels(m){
  sanctuary(m,16.5,-17);maidenPorch(m,25,-13.5); const {x,z}=places.altar,alt=height(x,z);
  for(let j=0;j<3;j++)m.ring(x-1.1,alt+j*.16,z-1.6,1.55-j*.22,1.55-j*.22,.16,10,'#d7ba89');
  m.ring(x-1.1,alt+.48,z-1.6,.53,.39,1.03,8,'#ceaa76');m.ring(x-1.1,alt+1.5,z-1.6,.48,.82,.35,10,'#8c5a44');
  for(const [px,pz,h] of [[-8,-20,2.6],[-3,-22,1.5],[-5,-23,2]])m.ring(px,height(px,pz),pz,.45,.38,h,9,'#d7b785');
  const gate=places.gates,gy=height(gate.x,gate.z);
  for(const side of [-1,1]){
    const xx=gate.x+side*1.55;m.box(xx,gy,gate.z-2,.67,3.8,.8,'#845b46');
    m.box(xx,gy+3.6,gate.z-2,.89,.33,1.0,'#b3875d');
  }
  m.box(gate.x,gy+3.89,gate.z-2,4,.46,.85,'#956f51');
  for(let i=0;i<10;i++){let a=i*.64;const x=24+Math.cos(a)*2.3,z=1+Math.sin(a)*1.1;if(z<1.6)m.boulder(x,height(x,z),z,1.55+i%3*.22,'#827661',a);}
  m.boulder(23.8,height(23.8,0)+1.55,.2,1.4,'#8e806a',1);
  for(const [px,pz] of [[-8,-20],[-3,-22],[-5,-23]])m.solid(px,pz,.45);
  const q=places.forge;for(let i=0;i<7;i++)m.boulder(q.x-2+Math.cos(i)*1.8,height(q.x-2,q.z-1),q.z-1+Math.sin(i)*1.6,.65+i%3*.35,'#a09888',i);
  for(let j=0;j<3;j++)for(let i=0;i<10;i++){
    let x=9+i*.38,z=9.5+j*.60;wheat(m,x,height(x,z),z,.73, i+j,false);
  }
  for(let i=0;i<8;i++){const z=23+i*.62;m.box(1.1,.97,z,2.15,.17,.52,'#956744');if(i%3===0)for(const x of [.13,2.09])m.ring(x,.1,z,.1,.1,1.3,5,'#654c38');}
  // The stone gate and painted floor make the grove recognizable from either path.
  const gx=-17.8,gz=2.2,groveY=height(gx,gz);
  m.ring(gx,groveY+.035,gz,2.7,2.6,.12,16,'#b68f67');
  m.ring(gx,groveY+.16,gz,2.22,2.18,.13,16,'#d4b583');
  for(const offset of [-1.73,1.73]){
    const xx=gx+offset;
    m.box(xx,groveY+.22,gz,1.0,.25,1.0,'#ac8a62');
    m.ring(xx,groveY+.46,gz,.37,.31,2.75,10,'#dfbd86');
    m.ring(xx,groveY+3.14,gz,.32,.48,.21,10,'#c49865');
    m.box(xx,groveY+3.34,gz,.93,.19,.95,'#dcbd87');
  }
  m.box(gx,groveY+3.53,gz,4.63,.46,.99,'#d4ae79');
  m.box(gx,groveY+3.69,gz,4.71,.12,1.02,'#8c563b');
  m.box(gx,groveY+3.99,gz,4.85,.15,1.12,'#d0ac78');
  for(let i=0;i<11;i++)m.box(gx-1.96+i*.39,groveY+3.57,gz+.51,.12,.12,.04,'#87603d');
  m.ring(gx+.13,groveY+.26,gz+.25,.62,.44,.9,8,'#995e40');
  m.ring(gx+.13,groveY+1.13,gz+.25,.44,.71,.17,8,'#b98250');
  for(const [x,z] of [[-20.2,1],[-21.6,5.4]])olive(m,x,z,1.12,random(7));

}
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
export const brook=Array.from({length:85},(_,i)=>({
  z:(4+i*.6)*mainScale/2,x:(44.3-.46*Math.min(48,i)+Math.sin(i*.43)*1.6+Math.max(0,i-48)*.18)*mainScale/2
}));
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
  const east=l.id==='east',ox=l.x-(east?82:-87),oz=l.z-(east?80:75),goal=worldPlaces[east?'cave':'smithy'],landing=docks[l.id].land;
  // A clear, curved approach links the landing to the encounter.
  let prev;
  const len=distance(landing,goal),dx=(goal.x-landing.x)/len,dz=(goal.z-landing.z)/len;
  for(let i=0;i<=40;i++){
    const t=i/40,x=landing.x+(goal.x-landing.x)*t,z=landing.z+(goal.z-landing.z)*t;
    const pair=[-1,1].map(side=>{const xx=x-dz*side*.85,zz=z+dx*side*.85;return v(xx,ground(xx,zz)+.075,zz);});
    if(prev)m.quad(prev[0],prev[1],pair[1],pair[0],paint(east?'#cdb68c':'#ac916e'));prev=pair;
  }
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
  }else{
    for(const [x,z,r] of [[-95,71,2.1],[-92,69,2.6],[-87,68.8,2.3],[-82,72,1.8]])m.boulder(x,ground(x,z),z,r,'#64594d',z);
    m.box(-93,ground(-93,74),74,2.2,1.1,1.15,'#444743');
    m.box(-93,ground(-93,74)+1.1,74,3,.3,1.6,'#62635a');
    amphora(m,-91,79,.85);amphora(m,-89.8,80,.65);
    for(let i=0;i<12;i++){const x=-96+i*.62,z=81;m.box(x,ground(x,z),z,.5,.45+(i%3)*.25,.6,'#9b8869');}
  }
  for(let i=startPoint;i<m.points.length;i+=3){m.points[i]+=ox;m.points[i+2]+=oz;m.points[i+1]+=ground(m.points[i],m.points[i+2])-ground(m.points[i]-ox,m.points[i+2]-oz);}
  for(let i=startSolid;i<solids.length;i++){solids[i].x+=ox;solids[i].z+=oz;}
  // Trees, low shrubs and flowers frame the route without sealing it.
  for(let i=0;i<160;i++){
    const x=l.x+(rng()-.5)*l.rx*1.8,z=l.z+(rng()-.5)*l.rz*1.8;
    if(ground(x,z)<.8||worldNodes.some(n=>distance(n,{x,z})<2)||Object.values(worldPlaces).some(p=>distance(p,{x,z})<3.1)||solids.some(o=>distance(o,{x,z})<o.r+1.7))continue;
    const t=Math.max(0,Math.min(1,((x-landing.x)*dx+(z-landing.z)*dz)/len));
    if(distance({x,z},{x:landing.x+(goal.x-landing.x)*t,z:landing.z+(goal.z-landing.z)*t})<2.2)continue;
    if(i%7===0){(east?olive:cypress)(m,x,z,.65+rng()*.4,rng);}
    else if(i%4===0){m.ring(x,ground(x,z),z,.65,.3,.5,7,east?'#65784d':'#82734e');}
    else flowers(m,x,z,.7,rng);
  }
}
export function buildWorld(){
  foliage.length=0;solids.length=0;
  const m=new Clay(), rng=random(1729);
  const R=42,N=168,rings=[];
  for(let j=0;j<=R;j++){
    const arr=[];for(let i=0;i<N;i++){
      const a=i*tau/N+((j%2)*.28)/N;
      const level=j===0?0:j===R?1:(j+(rng()-.5)*.38)/R;
      const x=Math.cos(a)*36*coast(a)*level,z=Math.sin(a)*28*coast(a)*level;
      arr.push(v(x,height(x,z),z));
    }rings.push(arr);
  }
  for(let j=0;j<R;j++)for(let i=0;i<N;i++){
    let k=(i+1)%N;const a=rings[j][i],b=rings[j][k],c=rings[j+1][k],d=rings[j+1][i];
    const cx=(a[0]+c[0])/2,cz=(a[2]+c[2])/2;
    const slope=height(cx-.55,cz-.55)-height(cx+.55,cz+.55);
    const col=groundColor(cx,cz,1-(j+.5)/R).multiplyScalar(1+Math.max(-.12,Math.min(.14,slope*.14)));
    m.tri(a,b,c,col.clone().multiplyScalar(.96+.06*rng()));m.tri(a,c,d,col.clone().multiplyScalar(.96+.06*rng()));
  }
  for(let i=0;i<N;i++){
    const a=rings[R][i],b=rings[R][(i+1)%N];
    for(const [from,to,color] of [[1,1.013,'#ead6a6'],[1.013,1.033,'#adc6a7'],[1.033,1.07,'#79a89c'],[1.07,1.14,'#62978e']]){
      const f=(p,n)=>v(p[0]*n,.08-(n-1)*1.1,p[2]*n);
      m.quad(f(a,from),f(b,from),f(b,to),f(a,to),paint(color,.97+rng()*.04));
    }
  }
  // Trail ribbons follow the elevation of each patch of ground.
  const paths=[];
  for(const [origin,end] of trails){
    const a=places[origin],b=places[end],len=distance(a,b),dx=(b.x-a.x)/len,dz=(b.z-a.z)/len,steps=Math.ceil(len/.65);
    let prev=null;
    for(let i=0;i<=steps;i++){
      const t=i/steps,bend=Math.sin(t*Math.PI)*Math.sin(len)*.83,x=a.x+(b.x-a.x)*t-dz*bend,z=a.z+(b.z-a.z)*t+dx*bend;
      const w=.65+.09*Math.sin(t*11);
      const side=(k)=>{const xx=x-dz*w*k,zz=z+dx*w*k;return v(xx,height(xx,zz)+.06,zz);};
      const pair=[side(-1),side(1)];
      if(prev)m.quad(prev[0],prev[1],pair[1],pair[0],paint('#d2b381',.98+.025*rng()));
      paths.push({x,z});prev=pair;
    }
  }
  for(let i=0;i<2400;i++){
    const x=rng()*78-39,z=rng()*62-30,e=shore(x,z);
    if(e<.06)continue;
    const y=height(x,z)+.065,sz=.08+rng()*.18;
    if(i%9===0 && e>.13){
      const col=paint('#74794d',.85+rng()*.22);for(let j=0;j<3;j++)m.tri(v(x+j*.07,y,z),v(x+.07+j*.07,y,z+.03),v(x+(j-1)*.15,y+sz*1.6,z-.07),col);
    }else m.tri(v(x,y,z),v(x+sz,y+.012,z+.02),v(x+sz*.25,y,z+sz*.32),paint(e<.13?'#bd9f71':'#92905c',.91+rng()*.2));
  }
  const decor=[];
  for(let i=0;i<700;i++){
    const x=rng()*72-36,z=rng()*58-29,e=shore(x,z);
    if(e<.12 || paths.some(p=>(p.x-x)**2+(p.z-z)**2<2.0) || Object.values(places).some(p=>distance(p,{x,z})<4.1) || nodes.some(p=>distance(p,{x,z})<1.15) || decor.some(p=>distance(p,{x,z})<2.4) || (x>4 && x<15 && z>4 && z<16))continue;
    if(distance({x,z},spawn)<3.6 || Math.hypot(x+17.8,z-2.2)<3.3)continue;
    decor.push({x,z});let s=.59+rng()*.67;
    if(ridgeAt(x*mainScale,z*mainScale,2)||Object.values(worldPlaces).some(p=>distance(p,{x:x*mainScale,z:z*mainScale})<3.4)){
      if(i%4!==0)rng();
      continue;
    }
    if(i%4===0)m.boulder(x,height(x,z),z,.45+s*.46,'#8c816a',x);
    else if(i%5===0 || x<-11 && z>0 && i%2===0)olive(m,x,z,s,rng);
    else cypress(m,x,z,s,rng);
  }
  placeModels(m);
  // Low precinct walls and a tree-lined procession route frame the sacred hill.
  for(let i=0;i<18;i++){
   const x=10.5+i*.68,z=-10.8;
   if(i>5&&i<10)continue;
   m.box(x,height(x,z),z,.62,.75,.5,'#bba77d');
  }
  for(const [x,z] of [[10,-15],[10,-19],[22,-21],[24,-20],[-6,6],[-3,7]])olive(m,x,z,1.05,rng);

  for(const [x,z] of [[12,-11],[18,-7],[-18,7],[-15,3],[3,18]])amphora(m,x,z,.6);
  for(const [x,z,r] of [[-23,7,2],[-12,6,2],[4,12,2],[17,-7,1.8],[20,6,2.2],[-24,-11,1.5]])flowers(m,x,z,r,rng);
  // A planted orchard and cultivated rows give the mainland readable districts.
  for(let row=0;row<5;row++)for(let i=0;i<16;i++){
    const x=6.7+i*.36,z=8+row*.85;wheat(m,x,height(x,z),z,.65,(row+i)*.7,false);
  }

  for(let i=0;i<m.points.length;i+=3){m.points[i]*=mainScale;m.points[i+2]*=mainScale;}for(const f of foliage){f.x*=mainScale;f.z*=mainScale;}
  m.collisionScale=1;
  const garden=random(883);
  for(let i=2;i<brook.length;i+=4){
    const {x,z}=brook[i],side=i%8===2?1:-1;
    flowers(m,x+side*1.55,z,.86,garden);
    for(let j=0;j<6;j++){
      const a=x+side*(.65+garden()*.28),b=z+garden()*.9,y=ground(a,b);
      if(y>.25)m.ring(a,y,b,.045,.012,.22+garden()*.54,4,j%2?'#706c30':'#526541');
    }
  }
  for(let i=7;i<paths.length;i+=25){
    const {x,z}=paths[i];
    flowers(m,x*mainScale+(i%2?2:-2),z*mainScale+1,1.12,garden);
  }
  for(const [x,z] of [[-3,111],[-9,116],[3,122],[14,119],[1,128],[-14,127],[-19,117],[14,125]])flowers(m,x,z,1.5,garden);
  for(const l of lands.slice(1)){
    const pt=(i,r)=>{const a=i*tau/80,x=l.x+Math.cos(a)*l.rx*coast(a)*r,z=l.z+Math.sin(a)*l.rz*coast(a)*r;return v(x,ground(x,z),z);};
    for(let j=0;j<12;j++)for(let i=0;i<80;i++)m.quad(pt(i,j/12),pt(i+1,j/12),pt(i+1,(j+1)/12),pt(i,(j+1)/12),paint(j===11?'#d8bc8c':l.id!=='west'?'#83915f':'#877366',.96+rng()*.08));
    if(l.id==='lamps')lampShore(m,l,rng);
    else isletScenery(m,l,rng);
    if(l.id==='west')m.ring(l.x,ground(l.x,l.z),l.z,1.6,1.3,1.1,10,'#dd7449');
  }
  for(const d of Object.values(docks))for(let i=0;i<=10;i++){const t=i/10,x=d.land.x+(d.water.x-d.land.x)*t,z=d.land.z+(d.water.z-d.land.z)*t;m.box(x,Math.max(.35,ground(x,z)),z,1.8,.18,.7,'#9d7957');}
  const sea=new Clay();
  for(let i=0;i<3100;i++){const x=rng()*205-103,z=rng()*165-85;if(shore(x,z)>-.025)continue;const l=.22+rng()*.8;sea.tri(v(x,0,z),v(x+l,.016,z+.035),v(x+l*.48,.012,z+.085),paint(i%5===0?'#a2c5b3':'#6b9e93'));}
  const land=m.finish(),geo=land.geometry,xyz=geo.getAttribute('position'),uv=[];
  for(let i=0;i<xyz.count;i++)uv.push(xyz.getX(i)*.135,xyz.getZ(i)*.135+xyz.getY(i)*.06);
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const paper=document.createElement('canvas');paper.width=paper.height=192;
  const ctx=paper.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,192,192);
  for(let i=0;i<3600;i++){const x=rng()*192,y=rng()*192;ctx.fillStyle=i%9?'rgba(78,60,34,.06)':'rgba(93,68,37,.13)';ctx.fillRect(x,y,.6+rng()*2.2,.6+rng()*.5);}
  for(let i=0;i<58;i++){const x=rng()*192,y=rng()*192;ctx.strokeStyle='rgba(98,74,43,.12)';ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+2+rng()*5,y-1.6);ctx.stroke();}
  const texture=new T.CanvasTexture(paper);texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.colorSpace=T.SRGBColorSpace;land.material.map=texture;
  return [land,sea.finish()];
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
 const route=(a,b)=>{
   let last;
   const length=distance(a,b);
   for(let i=0;i<=32;i++){
     const pair=[-1,1].map(side=>{
       const x=a.x+(b.x-a.x)*i/32+(a.z-b.z)*side*.82/length;
       const z=a.z+(b.z-a.z)*i/32+(b.x-a.x)*side*.82/length;
       return v(x,ground(x,z)+.045,z);
     });
     if(last)m.quad(last[0],pair[0],pair[1],last[1],paint('#d7b282',1-.06*(i%3)));
     last=pair;
   }
 };
 const {refuge,lampKiln,beacon}=worldPlaces;
 route(docks.lamps.land,refuge);route(refuge,lampKiln);route(lampKiln,beacon);
 for(const [x,z] of [[-21,119],[-15,112],[-7,110],[-18,126],[10,113],[11,129],[17,118],[0,132],[-11,129],[9,134]]){
   if(ground(x,z)>.9)(x%2?olive:cypress)(m,x,z,.88+rng()*.24,rng);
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

// The surface and the shaded wall are separate so the camera can cut away a
// face in the foreground. Movement and the two approach profiles use footing().
export function terrace(p){
 const wall=new Clay(),deck=new Clay();
 wall.solid=deck.solid=()=>{};
 const {x,z,r}=p,y=ground(x,z),rng=random(p.id==='cliff'?18:43);
 const n=36;
 const levels=[[-1,.6],[.29,.32],[.32,.16],[.7,.15],[.74,-.04],[.95,-.08],[1,0]];
 const rings=levels.map(([f,dr],j)=>Array.from({length:n},(_,k)=>{
    const a=k*tau/n,rad=r+dr+.26*Math.sin(5*a)+.14*Math.sin(13*a);
    const xx=x+rad*Math.cos(a),zz=z+rad*Math.sin(a);
    const base=terrainHeight(xx,zz);
    return v(xx,j?base+(y-base)*f+(f===1?0:.22*Math.sin(a*6)+rng()*.1):base-.55,zz);
 }));
 for(let i=0;i<n;i++){
   const k=(i+1)%n,shade=.84+.11*Math.sin((i+1)*tau/n)+.14*rng();
   const hues=p.id==='cliff'?['#867064','#b7956c','#ab886a','#806554','#b39770','#dfb67a']:['#9c856c','#d0b17e','#bc9f7d','#9d7857','#ccae7c','#e4c38a'];
   for(let j=0;j<levels.length-1;j++){
     const a=rings[j],b=rings[j+1];
     wall.quad(a[i],a[k],b[k],b[i],paint(hues[j],shade));
   }
   const rim=rings.at(-1);
   wall.tri(v(x,y,z),rim[i],rim[k],paint(p.id==='cliff'?'#b5a074':'#9c9d60',.98+.04*rng()));
   const vertex=(l,rad,h)=>v(x+Math.cos(l*tau/n)*rad,y+h,z+Math.sin(l*tau/n)*rad);
   wall.quad(vertex(i,5.3,.03),vertex(i,5.65,.03),vertex(k,5.65,.03),vertex(k,5.3,.03),paint(i%2?'#cdb584':'#e7cb94'));
   if(Math.abs(Math.cos(i*tau/n))>.48&&i%2){
     const [xx,,zz]=vertex(i,6.15,0);
     for(let j=0;j<4;j++)wall.tri(v(xx-.22,y,zz),v(xx+.17,y,zz),v(xx+.6*Math.cos(j*2),y+.35+rng()*.5,zz+.62*Math.sin(j*2)),paint(j%2?'#516443':'#657745'));
   }
 }
 // Dressed limestone treads on the south side and a lashed ladder on the north.
 for(let i=0;i<22;i++){
    const dz=r+10*(i+.5)/22,zz=z+dz,top=ground(x,zz),bottom=terrainHeight(x,zz)-.45;
    deck.box(x,bottom,zz,3.86,top-bottom,.48,i%2?'#c19a69':'#ba936a');
    deck.box(x,top,zz,3.94,.047,.46,i%3?'#e3c38c':'#d4b37e');
    for(const side of [-1,1]){
      deck.box(x+side*1.92,top,zz,.33,.23,.48,'#76543e');
      if(i%5===0)deck.box(x+side*1.92,top+.21,zz,.38,.34,.44,'#bc7039');
    }
 }
 for(let i=0;i<14;i++){
   const zz=z-r-3*(i+.5)/14,h=ground(x,zz);
   deck.box(x,h,zz,2.25,.14,.19,i%2?'#9c562b':'#ba7b42');
   for(const side of [-1,1]){
     deck.box(x+side*.94,h-.29,zz,.16,.62,.24,'#4b3224');
     deck.box(x+side*.94,h+.07,zz,.205,.1,.25,'#f4bf72');
   }
 }
 for(const side of [-1,1])deck.ring(x+side*.94,y-.3,z-r+.3,.132,.12,1.26,10,'#5a3421');
 const cliff=wall.finish(),walk=deck.finish();
 return {cliff,walk,p};
}
