import {dog} from './underworld.js?v=20261228-guardian1';
// Painted paper pieces on an oblique ground plane. Roofs and walls use the same
// projection as the plots so even adjacent houses meet at the correct edge.
import {radius} from './expeditions.js?v=20261228-guardian1';
import {deposits,orientation,turnable,cells,angleRadius,plans,has,here,same,snap,readyAt,distance,irrigated} from './polis.js?v=20261228-guardian1';
import {portrait} from './figures.js?v=20261228-guardian1';
export const iso=({x,z})=>[(x-z)*72,(x+z)*38];
export const inverse=(x,y)=>({x:x/144+y/76,z:y/76-x/144});
const charcoal='#38271f',bone='#f3d69f',paints=['#ac4930','#2a6869','#666738','#c88930'];
const rand=i=>{const r=Math.sin(i*423.79+1)*42684;return r-Math.floor(r);};
const TAU=Math.PI*2;
function brush(c){
 const poly=(pts,fill,edge=charcoal,w=1.25)=>{
   c.beginPath();for(const a of pts)c.lineTo(...a);c.closePath();
   if(fill){c.fillStyle=fill;c.fill();}
   if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke();}
 };
 function line(pts,color,w=1){
  c.beginPath();for(const a of pts)c.lineTo(...a);c.strokeStyle=color;c.lineWidth=w;c.stroke();
 }
 function oval(x,y,w,h,fill,a=0){
  c.fillStyle=fill;c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fill();
 }
 function diamond(x,y,w,h,color,edge=null,weight){poly([[x-w,y],[x,y-h],[x+w,y],[x,y+h]],color,edge,weight);}
 return {poly,oval,line,diamond};
}
function architecture(c,q,t){
 const {poly,line,oval,diamond}=brush(c);
 const ink=charcoal,red=paints[q.paint||0],stone='#edce97',shadow='#b48961';
 // Rotate about the ground normal before projection. Only the two near faces are visible.
 const r=q.turn||0,right=[1,-1,-1,1][r],front=[1,1,-1,-1][r];
 const v=(x,z,h=0)=>[(z*front-x*right)*(r%2?1:-1)*.72,(x*right+z*front)*.38-h];
 function face(side,a,b,deep,lo,hi,color,edge=ink){
   const u=(x,h)=>side?v(deep,x,h):v(x,deep,h);
   poly([u(a,lo),u(b,lo),u(b,hi),u(a,hi)],color,edge,1);
 }
 function box(x,z,w,d,lo,hi,facade=stone,side=shadow,top=bone){
   face(1,z-d,z+d,x+w*right,lo,hi,side);face(0,x-w,x+w,z+d*front,lo,hi,facade);
   poly([v(x-w,z-d,hi),v(x+w,z-d,hi),v(x+w,z+d,hi),v(x-w,z+d,hi)],top);
 }
 function pillar(x,z,h,base){
   box(x,z,6,6,base,base+4);
   const [X,Y]=v(x,z,base+4);
   poly([[X-4,Y],[X-3,Y-h],[X+3,Y-h],[X+4,Y]],bone);
   line([[X+2,Y],[X+1,Y-h]],shadow,2.4);
   line([[X-1,Y],[X-1,Y-h]],'#b89464',.8);
   box(x,z,5,5,h+base+1,h+base+6);
 }
 function roof(h,w,d,rise,shrine=false){
   box(0,0,w-2,d-2,h-4,h,red,'#793622');
   const near=d*front;
   for(let a=-w+4;a<w-4;a+=7)line([v(a,near-front,h),v(a,near-front,h-3)],bone,2);
   const p=(x,z)=>v(x,z,h+rise*(1-Math.abs(x)/w));
   poly([p(-w,-d),p(0,-d),p(0,d),p(-w,d)],red);
   poly([p(0,-d),p(w,-d),p(w,d),p(0,d)],red);
   poly([p(0,-d),p(w*right,-d),p(w*right,d),p(0,d)],'#44241538',null);
   for(let i=-d+3;i<d;i+=6){
     line([p(-w,i),p(0,i),p(w,i)],'#321f1d99',1.65);
     line([p(-w,i+1.2),p(0,i+1.2),p(w,i+1.2)],'#ffdc906b',1);
   }
   for(let j=-w+9;j<w;j+=10)line([p(j,-d),p(j,d)],'#4b2c2466',1);
   poly([p(-w,near),p(w,near),p(0,near)],shrine?ink:stone);
   line([p(-w,near),p(0,near),p(w,near)],ink,4);
   line([p(-w,near),p(0,near),p(w,near)],shrine?bone:'#ec9b62',2);
   line([p(0,near),p(0,-near)],'#ffca81',2);
   if(shrine&&front>0){
     const [x,y]=v(0,near,rise*.38+h);
     oval(x,y,5,5,'#f3ab43');oval(x,y,2.8,2.8,red);
     for(let k=1;k<=3;k++)for(let a of [-1,1]){const [i,j]=v(a*k*9,near,h+rise*.32-k);oval(i,j,2.5,1.35,bone,a*.64);}
   }else{const [x,y]=v(0,near,h+5);oval(x,y,2.4,2.4,ink);}
 }
 function facade(y,d){
  if(front<0){
    for(const x of [-22,6]){
      face(0,x,x+15,-d,y+15,y+30,ink);
      for(let j=2;j<14;j+=4)face(0,x+j,x+j+2,-d,y+16,y+29,red);
    }
    face(0,-d,d,-d,y+3,y+7,red);
    face(0,-d,d,-d,y+35,y+38,red);
    face(1,-d,d,d*right,y+35,y+38,red);
    face(1,-9,9,d*right,y+17,y+26,ink);
    return;
  }
  face(0,-24,-4,d,y+2,y+29,'#6a4330');face(0,-21,-7,d,y+3,y+27,ink);
  for(let a of [1,0]){
    const x=a?-26:5,u=a?d*right:d;
    face(a,x,x+17,u,y+14,y+27,ink);
    face(a,x+2,x+6,u,y+15,y+26,red);
    face(a,x+11,x+15,u,y+15,y+26,red);
  }
  face(0,-d,d,d,y+2,y+6,'#a65e44');
  face(0,-d,d,d,y+35,y+38,red);
  face(1,-d,d,d*right,y+35,y+38,red);
  line([v(-27,d,y+30),v(-2,d,y+30)],ink,3);
 }
 if(q.type==='wall'||q.type==='gate'){
  const gate=q.type==='gate',ruin=q.hp===0;
  const segment=(a,b,high)=>{
    for(let i=0;i<high;i++){
      const middle=(a+b)/2+(i%2?5:-5);
      for(const [u,w] of [[a,middle],[middle,b]]){
        if(w<=u)continue;
        box((u+w)/2,0,(w-u)/2,10,8*i,8*(i+1),q.obsidian?(i%2?'#373140':'#594259'):i%2?'#d4b695':'#e4c598',q.obsidian?'#211e2a':'#997454',q.obsidian?'#a18ba4':bone);
      }
    }
  };
  if(!ruin&&gate){
    for(const x of [-30,30])box(x,0,10,14,0,49);
    box(0,0,48,15,48,58,red);
    for(let i=-3;i<=3;i++)line([v(i*5,1,2),v(i*5,1,45)],ink,2.8);
    line([v(-19,1,17),v(19,1,17)],'#9d5829',4);
    line([v(-19,1,37),v(19,1,37)],'#9d5829',4);
    return;
  }
  segment(-50,50,ruin?1:5);
  if(!ruin)for(let i=-2;i<=2;i++)box(i*20,0,6,10,40,49);
  return;
 }
 if(q.type==='barracks'){
   box(0,0,42,37,0,5);box(0,0,35,31,5,51,'#d4ae7f','#936844');facade(5,31);roof(53,43,39,18);
   for(let i=0;i<3;i++){
     const [x,y]=v(35*right,i*17-19,15);
     line([[x,y+10],[x,y-48]],ink,2.8);
     poly([[x,y-55],[x-3,y-46],[x+3,y-46]],bone);
     oval(x,y,7,11,ink);oval(x,y,6,10,bone);oval(x,y,5,8,'#245a66');
     diamond(x,y,3,5,bone);
   }
   return;
 }
 if(q.type==='house'){
  box(0,0,39,39,0,5);box(0,0,33,33,5,48,'#f5d8a6','#ca9d6c');facade(4,33);
  if(front>0)box(-13,39,12,5,2,7);
  if(q.high){box(0,0,34,34,45,50,red);box(0,0,30,30,50,92);facade(49,30);if(front>0){box(-10,36,17,7,50,53);
    for(let i=-27;i<=7;i+=7)line([v(i,43,52),v(i,43,62)],ink,2);
    line([v(-28,43,62),v(8,43,62)],ink,2.8);}}
  roof(q.high?92:48,41,41,20);return;
 }
 if(q.type==='harbor'){
   for(let j=0;j<7;j++)box(-39+j*13,0,6,40,0,7,'#734535','#482d21','#c89153');
   for(let j of [-36,36])box(j,36,4,4,0,25,ink);
   box(-25,-5,2,2,8,99,ink);
   const [mx,my]=v(-25,-5,94),dir=front;
   poly([[mx,my],[mx+dir*43,my+39],[mx,my+54]],bone,ink);
   poly([[mx-dir*3,my+5],[mx-dir*28,my+45],[mx-dir*3,my+48]],red,ink);
   return;
 }
 if(q.type==='mine'){
   box(0,-10,38,25,0,39,shadow,ink,stone);
   box(0,-9,28,23,39,55,shadow,ink,stone);
   if(front<0){face(0,-16,16,-35,11,25,ink);return;}
   face(0,-18,18,16,0,39,ink);
   for(let x of [-20,20])box(x,18,3,3,0,42,red);
   box(0,18,25,4,39,44,red);return;
 }
 if(q.type==='guardian'){
   box(0,0,30,30,0,12,'#282134','#4a3543','#c6884e');
   box(0,0,25,25,12,19);
   c.save();c.translate(0,-19);c.scale(r===1||r===2?-.203:.203,.203);dog(c,0);c.restore();return;
 }
 if(q.type==='statue'){
   for(let j=0;j<3;j++)box(0,0,28-j*6,28-j*6,j*10,j*10+10);
   const p=image('zeus:g');if(r===1||r===2)c.scale(-1,1);if(p.naturalWidth)c.drawImage(p,-31,-105,62,78);return;
 }
 if(q.type==='acropolis'){
   for(let j=0;j<4;j++)box(0,0,47-j*3,47-j*3,10*j,10*j+10,stone,shadow);
   c.save();c.translate(0,-40);c.scale(.76,.76);architecture(c,{...q,type:'temple'},t);c.restore();return;
 }
 if(q.type==='temple'){
  for(let j=0;j<3;j++)box(0,0,46-3*j,46-3*j,j*4,j*4+4);
  box(0,-7,27,25,12,64,'#99603b','#694434');
  if(front>0)face(0,-10,10,18,12,48,ink);
  else face(0,-19,19,-32,24,41,red);
  for(let z of [-33,-11,11])pillar(33*right,z*front,47,12);
  for(let x of [-33,-11,11,33])pillar(x,33*front,47,12);
  box(0,0,41,41,65,71,stone,shadow);
  roof(75,45,45,22,true);return;
 }
 if(q.type==='well'){
  box(0,0,30,30,0,6);
  for(let i=0;i<3;i++)box(0,0,25,25,6+i*6,12+i*6);
  box(0,0,28,28,24,28);diamond(0,-28,29,15,'#336e71',ink);
  line([[-16,-28],[0,-23],[13,-31]],'#a7dbbb',1.5);
  for(let x of [-23,23])line([v(x,0,20),v(x,0,63)],ink,5);
  line([v(-23,0,49),v(23,0,49)],ink,3);line([[0,-50],[0,-30]],'#daa758',2);
  roof(63,30,26,14);return;
 }
 if(q.type==='market'){
  box(0,0,37,32,0,4);
  for(let x of [-31,31])for(let z of [-25,25])line([v(x,z,4),v(x,z,z<0?64:49)],ink,4);
  box(0,16,36,14,4,20,'#895330','#623927');
  for(let x=-28;x<=28;x+=14){const [i,j]=v(x,16,23);for(let k=0;k<8;k++)oval(i+rand(k+x)*11-6,j-rand(k+x+7)*7,3.3,3.3,['#eaa039','#a44426','#86853f'][k%3]);}
  for(let x=-40;x<40;x+=10){
   let color=x%20?bone:red;
   poly([v(x,-34,65),v(x+10,-34,65),v(x+10,35,51),v(x,35,51)],color);
   face(0,x,x+10,35,43,51,color);
  }
  return;
 }
 if(q.type==='kiln'){
  box(0,0,36,36,0,6);
  box(10,-16,9,9,25,68,'#b85a37','#7d422d');box(10,-16,12,12,66,73);
  poly([[-34,-9],[-34,-29],[-25,-44],[-10,-53],[12,-54],[28,-42],[35,-23],[35,-10],[14,0],[-15,-1]],'#b65e34',ink,2);
  for(let j=0;j<4;j++)line([[-32,-27+j*5],[-18,-21+j*5],[11,-20+j*5],[34,-30+j*5]],'#73382b',1.3);
  line([[-27,-36],[-11,-31],[12,-30],[28,-36]],red,5);
  for(let i=-2;i<=2;i++)diamond(i*8,-31-Math.abs(i)*1.1,2.4,2.2,bone);
  const [vent,vy]=v(10,-16,73),door=right<0?14:-14;
  if(front>0){
    oval(door,-13,15,17,bone);oval(door,-12,12,15,ink);
    line([[door-8,-8],[door+8,-11]],'#b3472c',3);
  }else for(let i=-1;i<=1;i++)oval(i*10,-13,3,6,ink);
  if(q.next){
    if(front>0){oval(door,-9,10,9+2*Math.sin(t*12),'#ffae48');oval(door-1,-7,4,5,bone);}
    for(let k=0;k<4;k++){let a=(t*.5+k*.25)%1;oval(vent+12*a,vy-a*30,4+a*7,6,'rgba(255,237,194,'+(.55-a*.52)+')');}}
  return;
 }
}
// Painted hull, stitched sail and oars at the landing.
function ship(c,t){
 const {poly,line,oval}=brush(c);
 c.translate(0,Math.sin(t*2)*1.8);
 oval(0,8,69,15,'#29484c55');
 line([[-3,-12],[-3,-105]],charcoal,5);
 poly([[-3,-103],[28,-96],[-3,-89]],'#ba4625');
 poly([[-48,-84],[35,-87],[46,-37],[-38,-33],[-28,-58]],bone);
 for(let i=0;i<4;i++)line([[-37+i*20,-83],[-20+i*19,-58],[-32+i*22,-34]],'#c2945c',1.3);
 oval(1,-61,13,14,'#a94327');oval(1,-61,9,10,bone);oval(1,-61,5,6,charcoal);
 poly([[-71,-38],[-49,-17],[44,-18],[70,-39],[62,-13],[43,6],[-38,9],[-61,-3]],charcoal);
 line([[-60,-24],[-42,-11],[44,-12],[62,-25]],'#e49b49',3);
 oval(46,-6,7,4,bone);oval(45,-6,3,3,charcoal);
 for(let j=-3;j<3;j++)line([[j*11,-7],[j*11-14,17]],'#d99a58',2.5);
}
function mount(c,p,t){
 const {line,oval,poly}=brush(c),ink='#261a18',gold='#dfac67';
 const a=p.walking?Math.sin(t*15)*7:0;
 for(let i=0;i<4;i++){
   const x=(i<2?-15:14)+i%2*5,dx=i%2?-a:a;
   line([[x,-24],[x+dx*.65,-12],[x+dx,0],[x+dx+4,0]],ink,4);
   line([[x+dx,-4],[x+dx+3,-4]],gold,1);
 }
 oval(0,-25,27,11,ink);line([[-22,-27],[-30,-24],[-36,-10],[-42,-9]],ink,5);
 poly([[9,-28],[14,-41],[22,-51],[24,-59],[29,-52],[44,-41],[41,-35],[28,-40],[24,-24]],ink);
 line([[13,-38],[22,-49],[28,-49],[39,-39]],gold,1.5);
 line([[39,-39],[34,-35],[14,-30],[3,-36]],gold,1.25);
 oval(29,-46,1.5,1.4,bone);
 poly([[-15,-33],[10,-34],[7,-20],[-11,-20]],p.hostile?'#9a3922':'#2b6b6a',gold,1.5);
 for(let i=-9;i<9;i+=5)oval(i,-24,1.4,1.4,bone);
}
function piece(c,q,t,spent=false,wet=false){
 const {line,poly,oval,diamond}=brush(c),type=q.type;
 function sprig(x,y,size,col){
   line([[x,y],[x,y-size]],'#765228',1.4);
   for(let i=1;i<=4;i++){for(const a of [-1,1])oval(x+3*a,y-size*.42-i*size*.11,2,4,col,a*.56);}
 }
 function plant(x,y,s,col){
   for(let i=0;i<7;i++)oval(x+Math.cos(i*.94)*s,y+Math.sin(i*.94)*s,s*.8,s*.8,col);oval(x,y,s*.65,3,'#ffc054');
 }
 if(type==='ship'){ship(c,t);return;}
 if(type==='tile'){
   for(let i=0;i<3;i++)for(let j=0;j<3;j++){
     const x=(i-1)*18,y=-j*8;poly([[x-8,y],[x-4,y-12],[x+10,y-11],[x+8,y+2]],'#b34529','#4f3126');
     line([[x-5,y-1],[x-1,y-10]],'#ffc373',2);
   }return;
 }
 if(type==='path'){if(q.turn%2)c.scale(-1,1);diamond(0,0,72,38,'#e6c58b',null);for(let n of [-1,1])line([[n*35,-18],[0,0],[n*35,18]],'#ab865563');line([[-28,13],[-17,8],[21,-12]],'#b79666',3);return;}
 if(type==='garden'||type==='grain'||type==='field'){
   if(!q.wild)diamond(0,0,65,34,type==='garden'?'#73834c':wet?'#83563a':'#a47048','#6e5737',1.5);
   if(q.turn%2)c.scale(-1,1);
   if(!q.wild)for(let j=-2;j<=2;j++)line([[-29-j*12,-14+j*6],[28-j*12,14+j*6]],'#3424165e',3);
   for(let j=-2;j<3;j++)for(let i=-2;i<3;i++){
    const x=(i-j)*12+rand(i*j)*3,y=(i+j)*6;
    if(type==='garden'){plant(x,y-4,3.5,i*j%2?'#fdefc2':'#bb4029');}
    else sprig(x,y,spent?6:20+rand(i+j*8)*14,spent?'#aeae57':i%2?'#ffc85f':'#f4db86');
   }
   return;
 }
 if(type==='lamp'){
   oval(0,0,14,6,charcoal);poly([[-6,0],[-3,-37],[3,-37],[6,0]],'#714a2b');
   poly([[-15,-40],[15,-40],[7,-31],[-7,-31]],charcoal);
   for(let n=-2;n<=2;n++)oval(n*3,-43,4,6+5*rand(n)+2*Math.sin(t*6+n),n%2?'#ffe595':'#ef893a',n*.23);return;
 }
 if(type==='clay'||type==='flint'){
   const rock=type==='flint';
   oval(0,0,48,18,rock?'#736e514d':'#a75a36');
   if(!rock)oval(-2,0,38,11,'#c68151');
   const [light,base,dark]=rock?['#e4d6ab','#999586','#696760']:['#efa26a','#bc5f39','#86432e'];
   for(let i=0;i<(spent?2:6);i++){
    let x=(rand(29+i)-.5)*55,y=-5+i*3,h=spent?5:(rock?21:13)*(.6+rand(i+66));
    poly([[x-17,y],[x-10,y-h],[x+9,y-h-3],[x+19,y+1],[x+7,y+6]],base,dark);
    poly([[x-17,y],[x-10,y-h],[x+9,y-h-3],[x-6,y-h*.55]],light,null);
    poly([[x+9,y-h-3],[x+19,y+1],[x+7,y+6],[x-1,y-1]],dark,null);
   }
   if(!rock){for(let i=0;i<4;i++)line([[31+i*3,2],[33+i*6,-12-4*rand(i)]],'#576342',2);}
   return;
 }
 if(type==='olive'||type==='wood'){
   line([[-4,0],[2,-21],[-5,-46]],'#4e3726',10);line([[3,-13],[13,-31],[25,-40]],'#573a28',5);
   if(spent){oval(-4,-46,6,2,bone);sprig(11,1,15,'#8a9d48');return;}
   for(const [x,y] of [[-23,-50],[22,-42],[15,-70],[-7,-63],[0,-45]]){
     oval(x,y,25,20,'#374d35');
     for(let i=0;i<25;i++)oval(x+38*(rand(4+i)-.5),y+32*(rand(13+i)-.6),7,3,['#6d8043','#879353','#536c43','#9a9e5a'][i%4],i);
     for(let i=0;i<4;i++)oval(x+rand(i+9)*29-14,y+rand(i+7)*20-9,2,3,charcoal);
   }
   return;
 }
 if(type==='pine'){
   line([[0,0],[0,-52]],charcoal,6);
   for(let i=0;i<19;i++)oval(Math.sin(i)*3,-25-i*4,17-i*.78,14,i%2?'#334a36':'#455a3b');
   return;
 }
 architecture(c,q,t);
}

const images=new Map();
function image(id){
 if(!images.has(id)){const img=new Image();img.src=portrait(id);images.set(id,img);}
 return images.get(id);
}
function coast(c,f,map){
 c.beginPath();
 for(let i=0;i<=220;i++){
   const a=i*TAU/220,r=(map?radius(map.id,a):angleRadius(a))*f;
   c.lineTo(...iso({x:(map?11.6:10.8)*r*Math.cos(a),z:(map?10.2:9.5)*r*Math.sin(a)}));
 }
 c.closePath();
}
function land(map){
 const back=document.createElement('canvas');back.width=2720;back.height=1540;
 const c=back.getContext('2d');c.translate(1360,770);
 const {oval,line}=brush(c);
 for(const [k,color] of [[1.053,'#77ada0'],[1.019,'#c9d7b1'],[1,'#e9c88e'],[.976,map?.sand||'#f4d598'],[.946,'#b6aa65'],[.94,map?.color||'#9caa64']]){
   coast(c,k,map);c.fillStyle=color;c.fill();
 }
 c.save();coast(c,.933,map);c.clip();
 for(let j=0;j<350;j++)oval(rand(j+2)*2300-1150,rand(j+40)*1280-640,60+rand(123+j)*150,55,j%3?'#52723a17':'#fbd27223');
 for(let i=0;i<40000;i++){
  let x=rand(4*i+11)*2400-1200,y=rand(4*i+20)*1300-650;
  oval(x,y,rand(i+8)*3+.4,rand(i+49)*1.3+.3,i%2?'#3c39171a':'#ffe1b328',i);
  if(i%57===0){
    for(let k=0;k<6;k++)line([[x+k*2,y],[x+k*3-2,y-5-rand(k+i)*6]],'#51602b65',1.4);
    if(i%3===0)for(let k=0;k<4;k++)oval(x+rand(k+i+4)*18-8,y-6+rand(k+i+20)*6,2,2,i%2?'#ffe2a1':'#b75432');
  }
 }
 c.restore();return back;
}
export function chart(canvas,map){
 canvas.width=300;canvas.height=180;
 const c=canvas.getContext('2d');c.translate(150,90);c.scale(.12,.12);
 for(const f of [1.06,1,.922]){coast(c,f,map);c.fillStyle=f>1?'#659797':f===1?map.sand:map.color;c.fill();}
 const {oval,diamond}=brush(c);
 for(const q of map.town){
   const [x,y]=iso(q);
   if(q.type==='path')diamond(x,y,75,42,'#edd6a2');
   else if(q.type==='treasury'){diamond(x,y,116,114,'#f5c677',charcoal,16);oval(x,y,38,38,charcoal);}
   else diamond(x,y,54,40,['gate','wall'].includes(q.type)?'#563723':'#9b4a2b');
 }
 for(const q of map.nodes)oval(...iso(q),27,27,'#fff2b5');
}
export function thumbnail(canvas,type){
 canvas.width=152;canvas.height=130;
 const c=canvas.getContext('2d');c.translate(76,92);c.lineJoin='round';c.scale(.85,.85);piece(c,{type},0);
}
export function painter(canvas){
 const c=canvas.getContext('2d'),base=land(),hits=[];
 let distant,island;
 let w,h,unit=1,dx,dy,lastRatio;
 const {line,oval,diamond,poly}=brush(c);
 const screen=p=>{const [x,y]=iso(p);return [dx+unit*x,dy+unit*y];};
 function pick(x,y,direct){
   const X=(x-dx)/unit,Y=(y-dy)/unit;
   if(!direct)for(const b of hits)if(Math.abs(b.x-X)<b.w&&Y<=b.y+10&&Y>b.y-b.h)return b.q;
   return snap(inverse(X,Y));
 }
 function paint(m){
   const {s,cam,selection,build,error,walkers,actor,job,trail,fx,motion}=m;
   const ratio=Math.min(1.65,devicePixelRatio||1);
   if(w!==canvas.clientWidth||h!==canvas.clientHeight||lastRatio!==ratio){
    w=canvas.clientWidth;h=canvas.clientHeight;lastRatio=ratio;canvas.width=w*ratio;canvas.height=h*ratio;
   }
   if(!w||!h)return;
   unit=cam.zoom*Math.min(1.3,Math.max(.58,w/1100),Math.max(.65,h/510));
   dx=w/2-cam.x*unit;dy=h*.52-cam.y*unit;
   const t=motion?s.t:0;
   c.setTransform(ratio,0,0,ratio,0,0);c.lineJoin='round';c.lineCap='round';
   const map=m.map;
   if(map&&map!==island){island=map;distant=land(map);}
   c.fillStyle=map?.sea||'#417e7e';c.fillRect(0,0,w,h);
   for(let i=0;i<250;i++){
    const x=rand(i+1)*w+18*Math.sin(t*.86+i),y=rand(i+9)*h;
    line([[x-23,y-1],[x,y+1],[x+12,y]],'#b9d7b537',1.55);
   }
   c.translate(dx,dy);c.scale(unit,unit);c.drawImage(map?distant:base,-1360,-770);
   for(let i=0;i<2;i++){coast(c,1.022+.014*Math.sin(t*1.5+i*2)+i*.035,map);c.strokeStyle='#fcf3cb99';c.lineWidth=1.8;c.stroke();}
   const visible=(x,y)=>x*unit+dx>-90*unit&&x*unit+dx<w+90*unit&&y*unit+dy>-50*unit&&y*unit+dy<h+150*unit;
   const at=(p,draw)=>{c.save();c.translate(...iso(p));draw();c.restore();};
   if(s.council?.fleet&&s.sites.some(q=>q.type==='harbor'))for(let i=0;i<s.council.fleet;i++){
     const a=t*.045+i*TAU/s.council.fleet;
     at({x:13.3*Math.cos(a),z:12*Math.sin(a)},()=>{
       poly([[-36,-8],[34,-8],[18,7],[-19,7]],charcoal);
       line([[0,-7],[0,-65]],charcoal,3);
       poly([[3,-62],[27,-17],[3,-18]],bone);
       poly([[-3,-54],[-29,-15],[-3,-19]],'#bb5a39');
     });
   }
   if(map){
     const shore=map.pier.z-.45;
     for(let i=7.4;i<shore;i+=.22)at({x:0,z:i},()=>{
       diamond(0,0,28,15,'#5a3a2a');
       poly([[-32,-12],[-15,-21],[32,4],[16,13]],i%1>.5?'#995c33':'#b37948',charcoal,1.4);
     });
     for(let i=1;i<76;i++){
       const a=TAU*i/76+Math.PI/2,r=radius(map.id,a)-.087;
       const p={x:11.6*r*Math.cos(a),z:10.2*r*Math.sin(a)};
       if(s.sites.some(b=>distance(p,b)<1.12)||map.nodes.some(b=>distance(p,b)<1.12))continue;
       at(p,()=>{
         if(i%6===2)piece(c,{type:map.id===1?'pine':'wood'},t);
         else{
           for(let j=0;j<6;j++){
             const x=rand(j+17*i)*47-23,y=rand(j+7*i)*15;
             line([[x,y],[x-5,y-8-j],[x-3,y]],'#525633',2.6);
             if(j%3===0)oval(x-4,y-9-j,3,2,map.id===2?'#ca4e28':'#ffe7a9');
           }
         }
       });
     }
   }
   for(const q of s.sites)if(q.type==='path')at(q,()=>piece(c,q,t));
   if(build)for(const p of cells){
     const [x,y]=iso(p);if(!visible(x,y))continue;
     const wet=build.type==='well'?distance(p,selection)<=3.01:['field','olive'].includes(build.type)&&irrigated(s,p);
     diamond(x,y,71,37,wet?'#52e5f568':'#ffefaf11',wet?'#c4f6f1':'#fff2bf94',1.2);
   }
   if(selection)at(selection,()=>{
     diamond(0,0,71,37,error?'#b6382d88':'#fff0a45c',error?'#ff9e8e':'#fff1a8',3);
     const spec=build||selection;
     if(!map&&turnable(spec.type)){
       const r=orientation(s,{...spec,...snap(selection)}),i=[-1,1,1,-1][r],j=[1,1,-1,-1][r];
       poly([[i*50,j*36],[i*71,j*23],[i*41,j*20]],bone,charcoal,2);
     }
   });
   if(trail.length){const points=[s.hero,...trail].map(iso);c.setLineDash([3,9]);line(points,'#fff2ad',3);c.setLineDash([]);}
   if(build&&selection)at(selection,()=>{c.globalAlpha=error?.4:.78;piece(c,{...build,turn:orientation(s,{...build,...snap(selection)})},t);});
   const d=s.defense;
   const entries=[...(map?map.nodes.filter(q=>!m.taken.includes(q.id)):deposits(s)),...s.sites.filter(q=>q.type!=='path'),...walkers.filter(q=>!q.hurt&&!q.safe),...d.roster.filter(q=>q.hp),...d.foes.filter(q=>q.hp),actor];
   for(const p of d.boats)at(p,()=>{
     diamond(0,0,64,34,'#e6502052','#fae3a5',3);
     line([[0,-54],[0,0]],charcoal,3);poly([[0,-53],[32,-44],[0,-34]],'#aa3820',bone,2);
   });
   if(job?.foundation)entries.push(job.foundation);
   const [hx,hy]=iso(s.hero);
   hits.length=0;
   // Draw (and pick) people above architecture, then order by their feet
   // within each layer. Keep Zeus readable when sharing a tile with a worker.
   const layer=q=>q===actor?2:q.role?1:0;
   for(const q of entries.sort((a,b)=>layer(a)-layer(b)||iso(a)[1]-iso(b)[1])){
     const [x,y]=iso(q);
     if(!visible(x,y))continue;
     if(q===job?.foundation){
       at(q,()=>{
         diamond(0,0,66,35,'#a984545e','#ffe698',2);
         if(!job.active)return;
         const rise=motion?Math.min(1,Math.floor(job.progress*4+1)/4):1;
         if(rise<1&&plans[q.type].solid){
           for(const [px,py] of [[-44,0],[0,-23],[44,0],[0,23]])line([[px,py],[px,py-58]],'#553822',3);
           diamond(0,-56,44,23,null,'#805331',3);
         }
         c.beginPath();c.rect(-77,40-170*rise,154,170*rise);c.clip();
         piece(c,q,t);
       });continue;
     }
     const person=!!q.role,live=q===actor;
     const spent=!person&&readyAt(s,q)>s.t;
     const height=person?(q.arm==='horse'?68:48):['temple','treasury','ship','acropolis'].includes(q.type)||q.high?112:q.type==='wood'||q.type==='olive'?82:q.type==='pine'?108:q.type==='field'||q.type==='grain'?22:q.type==='garden'?12:q.type==='clay'||q.type==='flint'?23:q.type==='lamp'?46:72;
     if(!live)hits.unshift({q,x,y,w:person?(q.arm==='horse'?33:18):q.type==='pine'?18:36,h:height});
     c.save();c.translate(x,y);
     if(!person&&y>hy&&y-hy<height+18&&Math.abs(x-hx)<48)c.globalAlpha=.45;
     if(!person&&(!q.wild||!spent)&&!['field','garden'].includes(q.type))oval(5,4,37,12,'#45361d40');
     if(person){
       oval(0,0,16,6,'#1c170f55');
       if(live){c.strokeStyle='#ffe694';c.lineWidth=2;c.beginPath();c.ellipse(0,0,22,10,0,0,TAU);c.stroke();}
       if(q.soldier&&q.wind){oval(0,0,26,12,'#e75c3970');line([[-13,-66],[0,-58],[13,-66]],'#ffbd71',3);}
       const tool=live&&job?.active?':'+job.tool:q.working?':'+({wood:'axe',grain:'sickle',flint:'hammer',clay:'bowl'})[q.work.type]:'';
       const frame=motion&&(q.walking||tool)?'-step-'+(Math.floor(t*(tool?13:9))%8):'';
       const id=q.role+':'+(live&&s.blessed?'g':'')+tool+frame;
       const img=image(id),size=live?66:q.arm==='horse'?45:53;c.scale(q.face||1,1);
       if(q.arm==='horse'){mount(c,q,t);c.translate(-4,-21);}
       if(q.soldier&&q.elite){
         poly([[-12,-59],[-16,-72],[-6,-68],[0,-78],[6,-68],[16,-72],[12,-59]],'#ffca56',charcoal,2);
       }
       if(img.naturalWidth)c.drawImage(img,-size*.405,-size*.96,size*.81,size);
       if(q.carry){
         poly([[4,-25],[23,-25],[20,-13],[7,-13]],'#a45332',charcoal,1.5);
         for(let j=0;j<3;j++)oval(9+j*5,-26,4,4,({wood:'#9a7343',grain:'#efc357',flint:'#a19886',clay:'#de7844'})[q.carry]);
         line([[6,-22],[21,-22]],bone,1.5);
       }
       if(q.soldier){
         const tint=q.hostile?'#ab3826':s.blades?'#713d86':'#23536a';
         line([[8,-47],[0,-55],[-10,-52],[-14,-45]],charcoal,7);
         line([[8,-47],[0,-55],[-10,-52],[-14,-45]],tint,4);
         oval(0,-43,8,5,'#bd8538');
         if(q.arm==='bow'){
           line([[-10,-19],[-14,-40]],tint,7);
           for(let i=0;i<3;i++)line([[-12+i,-40],[-19+i*4,-52]],bone,1.6);
           line([[9,-42],[19,-36],[23,-26],[21,-15],[13,-6]],charcoal,4);
           line([[9,-42],[19,-36],[23,-26],[21,-15],[13,-6]],'#f7c47c',1.9);
           line([[9,-42],[6,-25],[13,-6]],bone,1);
           line([[4,-25],[31,-27]],charcoal,2);
           poly([[32,-27],[25,-30],[25,-24]],bone);
         }else{
         line([[13,-3],[19,-57]],charcoal,2.4);poly([[19,-62],[16,-53],[21,-53]],bone);
         oval(6,-21,12,14,charcoal);oval(6,-21,11,12.8,bone);oval(6,-21,9,10.4,tint);
         line(q.hostile?[[0,-25],[6,-17],[12,-25]]:[[0,-17],[6,-26],[12,-17]],bone,2.2);
         }
       }
     }else{
       const working=job?.active&&!job.foundation&&same(q,job.dest);
       if(working&&motion)c.rotate(.036*Math.sin(t*34));
       if(map&&q.type==='treasury'){
         architecture(c,{type:'temple',paint:map.id},t);
         if(!m.raid.won){oval(0,-115,17,17,charcoal);diamond(0,-115,11,12,'#f5bc67');}
       }else if((q.type==='gate'||q.type==='wall')&&q.turn==null){
         const connects=(x,z)=>['gate','wall'].includes(here(s,{x:q.x+x,z:q.z+z})?.type);
         if(connects(0,1)||connects(0,-1)){
           c.save();c.scale(-1,1);piece(c,q,t);c.restore();
           if(q.type==='wall'&&(connects(1,0)||connects(-1,0)))piece(c,q,t);
         }else piece(c,q,t);
       }else{
         piece(c,q,t,spent,irrigated(s,q));
         if(q.type==='house'&&q.hp===0){
           line([[-31,-32],[31,-3]],'#782918',6);line([[-31,-3],[31,-32]],'#782918',6);
         }
       }
       if(map?q.wild:q.type==='kiln'&&q.next&&!spent||!q.wild&&!spent&&['field','olive'].includes(q.type)){
         const y=-height-10+Math.sin(t*3)*3;diamond(0,y,6,8,'#ffd375',charcoal);
       }
     }
     c.restore();
   }
   for(const q of entries){
     const max=q.max||({house:14,wall:18,gate:10}[q.type]);
     if(!max||q.hp==null||!q.soldier&&(map||q.hp===max))continue;
     at(q,()=>{
       const y=q.high?-126:q.soldier?(q.arm==='horse'||q.elite?-110:-79):q.type==='house'?-92:-68;
       c.fillStyle=charcoal;c.fillRect(-20,y,40,7);
       c.fillStyle=q.hostile?'#f36c47':'#9fe1cb';c.fillRect(-19,y+1,38*q.hp/max,5);
       if(!q.hp){line([[-5,y+3],[5,y+3]],bone,3);line([[0,y-2],[0,y+8]],bone,3);}
     });
   }
   for(const shot of m.shots){
     const [x,y]=iso(shot.a),[u,j]=iso(shot.b);
     if(shot.arm==='bow'){
       const f=Math.min(1,1-(shot.until-s.t)/.31);
       const a=x+(u-x)*f,b=y-32+(j-y)*f-Math.sin(f*Math.PI)*24;
       c.save();c.translate(a,b);c.rotate(Math.atan2(j-y-Math.cos(f*Math.PI)*75,u-x));
       line([[-25,0],[0,0]],charcoal,3);line([[-23,-1],[0,-1]],bone,1);
       poly([[5,0],[-4,-4],[-4,4]],'#fcdb95');c.restore();continue;
     }
     if(shot.charge){line([[x,y-23],[u,j-26]],'#fcc557',8);}
     const stroke=[[x,y-34],[(x+u)/2-6,(y+j)/2-42],[(x+u)/2+7,(y+j)/2-24],[u,j-26]];
     line(stroke,shot.storm?'#eea82b':shot.bad?'#a3311c':'#2d665b',shot.storm?8:4);line(stroke,'#fff6c0',shot.storm?4:1.5);
   }
   if(job?.active)at(job.dest,()=>{
     if(job.foundation)c.translate(0,-53);
     c.fillStyle=charcoal;c.fillRect(-30,-58,60,8);c.fillStyle=bone;c.fillRect(-28,-56,56*job.progress,4);
     if(motion)for(let i=0;i<12;i++)oval(Math.sin(i*21)*job.progress*40,-25-32*Math.abs(Math.sin(job.progress*6+i)),2,2,i%2?bone:'#e1923a');
   });
   if(fx&&fx.until>s.t&&motion)at(fx,()=>{
     const a=fx.until-s.t;
     for(let i=0;i<25;i++)oval((1-a)*72*Math.sin(i*37),-20-rand(i+24)*80*(1-a),2,2,i%2?'#fff6b9':'#e8a948');
   });
   if(fx?.label&&fx.until>s.t)at(fx,()=>{
     const y=-115+(motion?18*(fx.until-s.t):0);
     c.font='bold 18px Georgia';c.textAlign='center';c.fillStyle=charcoal;
     const w=c.measureText(fx.label).width;c.fillRect(-w/2-8,y-20,w+16,27);
     c.fillStyle=bone;c.fillText(fx.label,0,y);
   });
   const dusk=motion?Math.max(0,Math.sin(t*.037-1.8)):0;
   if(dusk){c.fillStyle='rgba(58,38,71,'+dusk*.31+')';c.fillRect(-dx/unit,-dy/unit,w/unit,h/unit);}
   for(const q of s.sites)if(q.type==='lamp'||dusk&&q.type==='house')at(q,()=>{
    let y=q.type==='lamp'?-46:-26;const glow=c.createRadialGradient(0,y,1,0,y,62);glow.addColorStop(0,'#ffd65ea8');glow.addColorStop(1,'#ffbb4400');oval(0,y,62,62,glow);
   });
   if(s.rain-s.t>42&&motion){
     c.fillStyle='#2e49553d';c.fillRect(-dx/unit,-dy/unit,w/unit,h/unit);
     for(let i=0;i<230;i++){const x=(rand(i)*w-dx)/unit,y=((rand(i+120)*h+t*480)%h-dy)/unit;line([[x,y],[x-4,y+17]],'#fff8ce8a',1.5);}
   }
 }
 return {paint,pick,screen,scale:()=>unit};
}
