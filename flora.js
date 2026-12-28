import {random,height,distance,shore,places,nodes,solids,walkable} from './island.js?v=20261228-guardian1';
import {reserved} from './districts.js?v=20261228-guardian1';
import {ridgeAt} from './ridges.js?v=20261228-guardian1';

// Cut paper flora. Each cluster shares a texture, including fine ochre incisions.
const art={};
export function illustration(kind){
 if(art[kind])return art[kind];
 const rng=random(604);
 const path=(d,c='#453529',stroke='#403124',w=1)=>'<path d="'+d+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
 const line=(d,c='#d0ad6f',w=1)=>path(d,'none',c,w);
 const group=(x,y,a,k,body)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+k+')">'+body+'</g>';
 let svg='';
 if(kind==='fig'||kind==='pine'){
   const pine=kind==='pine';
   svg+=path('M58 158 Q77 125 57 88 L26 61 32 57 64 75 69 36 78 30 76 86 116 46 118 55 78 104 Q82 150 96 157 L79 154 70 159 70 153Z','#644631')+
     line('M65 154 Q77 127 61 86 L34 63 M80 151 L73 132 73 91 68 84 73 45 M72 100 L111 59');
   for(const [x,y,k] of [[31,62,.8],[110,52,.85],[51,34,1],[89,26,.94],[75,54,1],[117,70,.57],[21,41,.59]]){
     const color=pine?(x%2?'#354b3d':'#456050'):(x%2?'#61743e':'#7d853c');
     svg+=group(x,y,0,k,path('M-34 3 Q-39 -9 -24 -13 Q-18 -25 0 -20 Q16 -25 24 -12 Q42 -5 31 9 Q13 22 -10 16 Q-31 22 -34 3',color));
     for(let i=0;i<15;i++){
       const dx=rng()*51-26,dy=rng()*26-12;
       svg+=group(x+dx*k,y+dy*k,rng()*162-81,k*(.72+rng()*.4),pine?
          line('M-5 -7 0 5 0 -8 M0 5 5 -8','#a8ac75',1.5):
          path('M0 6Q-18 0 -8 -5L-4 -3Q-6 -10 0 -11Q7 -9 4 -3L10 -5Q14 2 0 6',i%2?'#94a153':'#6f863f','#364a29',.8)+line('M0 7V-8M-6 -2L0 3 7 -2'));
     }
     if(!pine)svg+=group(x-8,y+9,0,k,path('M0 0Q-10 7 0 10Q9 8 0 0','#913f30','#eebb60')+line('M0 1V-3'));
   }
 }else{
   const reeds=kind==='reed',salt=kind==='salt',poppy=kind==='poppy';
   for(let i=0;i<18;i++){
     const a=(i-8.5)*6;
     svg+=group(75,157,a,(.5+rng()*.47),path('M0 0Q-25 -49 0 -119Q12 -65 0 0',salt?'#678578':i%2?'#5c733a':'#455b3c','#35432f',1.5)+line('M0 0Q-8 -49 0 -102','#b2b274',2));
   }
   for(let i=0;i<9;i++){
     const x=14+15*i,y=19+Math.abs(i-4)*8+rng()*33;
     svg+=line('M75 156 Q'+x+' 95 '+x+' '+y,'#50572f',3);
     let top='';
     if(reeds)top=path('M0 10Q-13 -5 0 -24Q13 -7 0 10','#af783a');
     else{
       for(let j=0;j<5;j++)top+=group(0,0,j*72,1,path('M0 0Q-17 -20 -2 -21Q14 -19 0 0',salt?'#b49ccc':poppy?'#d34b28':'#ed9585',poppy?'#892e16':'#b37358'));
       top+='<circle r="5" fill="'+(poppy?'#35201d':'#f1cc65')+'"/>';
     }
     svg+=group(x,y,i*11-45,.56+rng()*.43,top);
   }
 }
 return art[kind]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="320" viewBox="0 0 150 160">'+svg+'</svg>');
}

export function flora(){
 const rng=random(774),plants=[],sites=Object.values(places);
 function plant(kind,x,z){
   const tree=kind==='fig'||kind==='pine',space=tree?4:1.5;
   const p={x,z};
   if(!walkable(x,z)||reserved(x,z,tree?2:.42)||height(x,z)<.39||ridgeAt(x,z,1)||sites.some(o=>distance(o,p)<space)||
     nodes.some(o=>distance(o,p)<space*.73)||plants.some(o=>distance(p,o)<space*.8)||
     tree&&(solids.some(o=>distance(p,o)<o.r+2.2)))return;
   const size=(tree?4.6:kind==='reed'?1.67:1.06)*(.77+rng()*.51);
   plants.push({x,z,size,kind,w:tree?1.04:kind==='reed'?.77:1.55,mirror:rng()>.5});
   if(tree)solids.push({x,z,r:.39});
 }
 for(const [kind,x,z,rx,rz,n] of [
   ['pine',-91,-5,12,26,26],['fig',99,14,25,20,33],['rose',90,8,26,21,35],['reed',72,20,8,30,29],
   ['poppy',-73,32,25,16,30],['salt',83,46,15,8,32],['pine',39,-62,20,13,25],
   ['fig',-43,20,20,14,22],['fig',-24,2,10,10,6],['pine',-42,-30,26,16,28],
   ['pine',14,-45,12,12,12],['pine',62,30,10,11,7],['rose',-44,18,18,12,26],
   ['poppy',20,28,15,12,26],['poppy',-17,24,14,10,11],['salt',30,54,15,6,16],
   ['rose',54,10,10,8,18],['reed',7,46,10,10,13]
 ])for(let i=0;i<n;i++){
   const a=rng()*Math.PI*2,d=Math.sqrt(rng());
   plant(kind,x+Math.cos(a)*d*rx,z+Math.sin(a)*d*rz);
 }
 for(let i=0;i<55;i++){
   const a=i*2.4,x=88*Math.cos(a),z=66*Math.sin(a);
   if(shore(x,z)<.13)plant('salt',x,z);
 }
 return plants;
}
