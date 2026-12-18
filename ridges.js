// Local coordinates in world units. Walkable interiors, narrow edges and two approaches.
export const ridges=[
 {x:-36,z:-25,r:7,rise:5.8,id:'cliff',name:'Thunder Crag'},
 {x:51,z:32,r:7,rise:5,id:'lookout',name:'Cape of Swallows'}
];
export function ridgeAt(x,z,margin=0){
 return ridges.find(p=>Math.abs(x-p.x)<p.r+margin+1&&z>=p.z-p.r-4-margin&&z<=p.z+p.r+11+margin);
}
export function footing(x,z){
 const p=ridgeAt(x,z);
 if(!p)return;
 const dx=Math.abs(x-p.x),dz=z-p.z,r=Math.hypot(dx,dz);
 if(r<p.r-.6)return 'crest';
 if(dz>=p.r-1&&dz<=p.r+10){
   if(dx<=1.75)return 'steps';
   if(dx<2.32&&dz<p.r+9.7)return 'edge';
 }
 if(dz<=1-p.r&&dz>=-p.r-3){
   if(dx<=1.12)return 'ladder';
   if(dx<1.69)return 'edge';
 }
 if(r<p.r+.7)return 'edge';
}
export function elevation(x,z,base,terrain){
 const part=footing(x,z);
 if(!part||part==='edge')return base;
 const p=ridgeAt(x,z),peak=terrain(p.x,p.z)+p.rise;
 if(part==='crest')return peak;
 const length=part==='steps'?10:3,f=Math.min(1,Math.max(0,(Math.abs(z-p.z)-p.r)/length));
 return peak+(terrain(x,p.z+(part==='steps'?1:-1)*(p.r+length))-peak)*f;
}

// Test the exact intervals cut by a segment through the rims and stair sides.
// A single point sample can miss a thin slice of rock near a tread corner.
export function crossesRim(a,b){
 const dx=b.x-a.x,dz=b.z-a.z;
 for(const p of ridges){
   if(Math.min(a.x,b.x)>p.x+8||Math.max(a.x,b.x)<p.x-8||
      Math.min(a.z,b.z)>p.z+17||Math.max(a.z,b.z)<p.z-10)continue;
   const x=a.x-p.x,z=a.z-p.z,ts=[0,1];
   const add=t=>{if(t>0&&t<1)ts.push(t);};
   if(dx)for(const w of [1.12,1.69,1.75,2.32]){add((w-x)/dx);add((-w-x)/dx);}
   if(dz)for(const w of [-p.r-3,1-p.r,p.r-1,p.r+9.7,p.r+10])add((w-z)/dz);
   const aa=dx*dx+dz*dz,bb=x*dx+z*dz;
   for(const r of [p.r-.6,p.r+.7]){
     const disc=bb*bb-aa*(x*x+z*z-r*r);
     if(disc>=0&&aa){add((-bb+Math.sqrt(disc))/aa);add((-bb-Math.sqrt(disc))/aa);}
   }
   ts.sort((u,v)=>u-v);
   for(let i=1;i<ts.length;i++){
     const t=(ts[i]+ts[i-1])*.5;
     if(footing(a.x+dx*t,a.z+dz*t)==='edge')return true;
   }
 }
 return false;
}
