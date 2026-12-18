// The same height field is sampled by the ground, doors, chart and movement.
export const ridges=[
 {x:-28,z:-29,r:7,rise:6,id:'cliff',name:'Thunder Crag'},
 {x:84,z:31,r:7,rise:5,id:'lookout',name:'Cape of Swallows'}
];
export const smooth=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t));
export function channel(z){
 return 61+Math.max(0,13-z)*.34+1.55*Math.sin((z-13)*Math.PI/21)-Math.max(0,z-42)*.37;
}
export const widthAt=z=>(3.65+3.1*smooth((z-19)/12)+1.4*Math.exp(-((z+4)**2)/10))*smooth((z+21)/4);
export const lip=x=>40+1.1*Math.sin((x-79)*.31);
export const course=(x,z)=>z>=-20.8&&z<69&&Math.abs(x-channel(z))<widthAt(z)+.45;
export const deck=(x,z)=>x>=53&&x<=69&&Math.abs(z-13)<=1.57;
export const brook=Array.from({length:168},(_,i)=>({x:channel(i*.5-20),z:i*.5-20}));
export const surface=z=>.26+4.85*smooth((-z-7.6)/1.3)-.21*smooth((z-41)/17);
export function ridgeAt(x,z,margin=0){
 return ridges.find(p=>Math.abs(x-p.x)<p.r+margin+4&&Math.abs(z-p.z)<p.r+margin+8);
}
export function footing(x,z){
 if(course(x,z)&&!deck(x,z))return 'edge';
 if(z>-42&&z<-34&&Math.abs(x+28)<2)return 'ladder';
 if(x>=68&&x<89&&Math.abs(z-lip(x))<1.55)return 'edge';
 if(x>89&&x<96&&z>35&&z<47)return 'steps';
 const p=ridgeAt(x,z);
 if(p&&Math.hypot(x-p.x,z-p.z)<5.3)return 'crest';
}
export function relief(x,z,h){
 const mound=(a,b,w,d)=>Math.exp(-(((x-a)/w)**2+((z-b)/d)**2));
 // Tilted limestone spine, a gentler south approach and a high northern saddle.
 h+=6.2*mound(-28+.34*(z+29),-29,9,13)+1.7*mound(-15,-46,25,8);
 h+=4.5*mound(-63,-58,7,12)+5*mound(-41,-59,7,14);
 h+=2.3*mound(-94,11,11,9)-.76*mound(-49,37,21,5);
 const dx=Math.abs(x-channel(z)),w=widthAt(z);
 if(x>25&&z<75){
   const upper=smooth((z+42)/12)*smooth((x-37)/20)*smooth((111-x)/21);
   const face=smooth((-z-7.5)/(.95+Math.max(0,dx-4)*1.06));
   h+=(6.2-h)*upper*face;
   const gorge=smooth((z-17)/15)*smooth((x-28)/23)*smooth((111-x)/16);
   const ramp=smooth((x-85)/7),drop=smooth((z-lip(x)+1.5+ramp*8)/(3+ramp*16));
   h+=(6.65+.26*Math.cos(x*.38)-h)*gorge*(1-drop);
   const bridge=smooth((11-dx)/5)*smooth((8-Math.abs(z-13))/5);
   h+=(2.1-h)*bridge;
   // Cut a deep bed out of the land. The river is drawn below the banks.
   const cut=smooth((w+.15-dx)/1.45)*smooth((z+21)/2);
   h+=(surface(z)-.52-h)*cut;
 }
 return h;
}
export function crossesRim(a,b){
 const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.28);
 for(let i=1;i<=n;i++)if(footing(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n)==='edge')return true;
 return false;
}
