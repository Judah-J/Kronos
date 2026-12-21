// Painted paper pieces on an oblique ground plane. Roofs and walls use the same
// projection as the plots so even adjacent houses meet at the correct edge.
import {sources,cells,angleRadius,plans,has,here,same,snap,readyAt,distance,irrigated} from './polis.js?v=20261221-legend1';
import {portrait} from './figures.js?v=20261221-legend1';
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
 const v=(x,z,h=0)=>[(x-z)*.72,(x+z)*.38-h];
 function face(side,a,b,deep,lo,hi,color,edge=ink){
   const u=(x,h)=>side?v(deep,x,h):v(x,deep,h);
   poly([u(a,lo),u(b,lo),u(b,hi),u(a,hi)],color,edge,1);
 }
 function box(x,z,w,d,lo,hi,front=stone,right=shadow,top=bone){
   face(1,z-d,z+d,x+w,lo,hi,right);face(0,x-w,x+w,z+d,lo,hi,front);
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
   for(let a=-w+4;a<w-4;a+=7)line([v(a,d-1,h),v(a,d-1,h-3)],bone,2);
   const p=(x,z)=>v(x,z,h+rise*(1-Math.abs(x)/w));
   poly([p(-w,-d),p(0,-d),p(0,d),p(-w,d)],red);
   poly([p(0,-d),p(w,-d),p(w,d),p(0,d)],red);
   poly([p(0,-d),p(w,-d),p(w,d),p(0,d)],'#44241538',null);
   for(let i=-d+3;i<d;i+=6){
     line([p(-w,i),p(0,i),p(w,i)],'#321f1d99',1.65);
     line([p(-w,i+1.2),p(0,i+1.2),p(w,i+1.2)],'#ffdc906b',1);
   }
   for(let j=-w+9;j<w;j+=10)line([p(j,-d),p(j,d)],'#4b2c2466',1);
   poly([p(-w,d),p(w,d),p(0,d)],shrine?ink:stone);
   line([p(-w,d),p(0,d),p(w,d)],ink,4);
   line([p(-w,d),p(0,d),p(w,d)],shrine?bone:'#ec9b62',2);
   line([p(0,d),p(0,-d)],'#ffca81',2);
   if(shrine){
     const [x,y]=v(0,d,rise*.38+h);
     oval(x,y,5,5,'#f3ab43');oval(x,y,2.8,2.8,red);
     for(let k=1;k<=3;k++)for(let a of [-1,1]){const [i,j]=v(a*k*9,d,h+rise*.32-k);oval(i,j,2.5,1.35,bone,a*.64);}
   }else{const [x,y]=v(0,d,h+5);oval(x,y,2.4,2.4,ink);}
 }
 function facade(y,d){
  face(0,-24,-4,d,y+2,y+29,'#6a4330');face(0,-21,-7,d,y+3,y+27,ink);
  for(let a of [1,0]){
    const x=a?-26:5;
    face(a,x,x+17,d,y+14,y+27,ink);
    face(a,x+2,x+6,d,y+15,y+26,red);
    face(a,x+11,x+15,d,y+15,y+26,red);
  }
  face(0,-d,d,d,y+2,y+6,'#a65e44');
  face(0,-d,d,d,y+35,y+38,red);
  face(1,-d,d,d,y+35,y+38,red);
  line([v(-27,d,y+30),v(-2,d,y+30)],ink,3);
 }
 if(q.type==='wall'||q.type==='gate'){
  const gate=q.type==='gate',ruin=q.hp===0;
  const segment=(a,b,high)=>{
    for(let i=0;i<high;i++){
      const middle=(a+b)/2+(i%2?5:-5);
      for(const [u,w] of [[a,middle],[middle,b]]){
        if(w<=u)continue;
        box((u+w)/2,0,(w-u)/2,10,8*i,8*(i+1),i%2?'#d4b695':'#e4c598','#997454');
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
     const [x,y]=v(35,i*17-19,15);
     line([[x,y+10],[x,y-48]],ink,2.8);
     poly([[x,y-55],[x-3,y-46],[x+3,y-46]],bone);
     oval(x,y,7,11,ink);oval(x,y,6,10,bone);oval(x,y,5,8,'#245a66');
     diamond(x,y,3,5,bone);
   }
   return;
 }
 if(q.type==='house'){
  box(0,0,39,39,0,5);box(0,0,33,33,5,48,'#f5d8a6','#ca9d6c');facade(4,33);
  box(-13,39,12,5,2,7);
  if(q.high){box(0,0,34,34,45,50,red);box(0,0,30,30,50,92);facade(49,30);box(-10,36,17,7,50,53);
    for(let i=-27;i<=7;i+=7)line([v(i,43,52),v(i,43,62)],ink,2);
    line([v(-28,43,62),v(8,43,62)],ink,2.8);}
  roof(q.high?92:48,41,41,20);return;
 }
 if(q.type==='harbor'){
   for(let j=0;j<7;j++)box(-39+j*13,0,6,40,0,7,'#734535','#482d21','#c89153');
   for(let j of [-36,36])box(j,36,4,4,0,25,ink);
   box(-25,-5,2,2,8,99,ink);
   poly([[-13,-96],[31,-54],[-13,-43]],bone,ink);
   poly([[-18,-90],[-42,-50],[-18,-44]],red,ink);
   return;
 }
 if(q.type==='mine'){
   box(0,-10,38,25,0,39,shadow,ink,stone);
   box(0,-9,28,23,39,55,shadow,ink,stone);
   face(0,-18,18,16,0,39,ink);
   for(let x of [-20,20])box(x,18,3,3,0,42,red);
   box(0,18,25,4,39,44,red);return;
 }
 if(q.type==='statue'){
   for(let j=0;j<3;j++)box(0,0,28-j*6,28-j*6,j*10,j*10+10);
   const p=image('zeus:g');if(p.naturalWidth)c.drawImage(p,-31,-105,62,78);return;
 }
 if(q.type==='acropolis'){
   for(let j=0;j<4;j++)box(0,0,47-j*3,47-j*3,10*j,10*j+10,stone,shadow);
   c.save();c.translate(0,-40);c.scale(.76,.76);architecture(c,{...q,type:'temple'},t);c.restore();return;
 }
 if(q.type==='temple'){
  for(let j=0;j<3;j++)box(0,0,46-3*j,46-3*j,j*4,j*4+4);
  box(0,-7,27,25,12,64,'#99603b','#694434');
  face(0,-10,10,18,12,48,ink);
  for(let z of [-33,-11,11])pillar(33,z,47,12);
  for(let x of [-33,-11,11,33])pillar(x,33,47,12);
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
  oval(0,-24,34,31,ink);oval(0,-24,32,30,red);
  oval(-4,-32,26,20,'#ffab6044');
  for(let j=0;j<3;j++)line([[-31,-25+j*7],[-18,-19+j*7],[10,-19+j*7],[30,-26+j*7]],'#502b23',1.3);
  oval(-13,-11,14,17,ink);
  if(q.next){oval(-13,-9,10,9+2*Math.sin(t*12),'#ffae48');oval(-14,-7,4,5,bone);
    for(let k=0;k<4;k++){let a=(t*.5+k*.25)%1;oval(19+12*a,-76-a*30,4+a*7,6,'rgba(255,237,194,'+(.55-a*.52)+')');}}
  return;
 }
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
 if(type==='path'){diamond(0,0,72,38,'#e6c58b',null);for(let n of [-1,1])line([[n*35,-18],[0,0],[n*35,18]],'#ab865563');return;}
 if(type==='garden'||type==='grain'||type==='field'){
   if(!q.wild)diamond(0,0,65,34,type==='garden'?'#73834c':wet?'#83563a':'#a47048','#6e5737',1.5);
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
function coast(c,f){
 c.beginPath();
 for(let i=0;i<=220;i++){
   const a=i*TAU/220,r=angleRadius(a)*f;
   c.lineTo(...iso({x:10.8*r*Math.cos(a),z:9.5*r*Math.sin(a)}));
 }
 c.closePath();
}
function land(){
 const back=document.createElement('canvas');back.width=2720;back.height=1540;
 const c=back.getContext('2d');c.translate(1360,770);
 const {oval,line}=brush(c);
 for(const [k,color] of [[1.053,'#77ada0'],[1.019,'#c9d7b1'],[1,'#e9c88e'],[.976,'#f4d598'],[.946,'#b6aa65'],[.94,'#9caa64']]){
   coast(c,k);c.fillStyle=color;c.fill();
 }
 c.save();coast(c,.933);c.clip();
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
export function thumbnail(canvas,type){
 canvas.width=152;canvas.height=130;
 const c=canvas.getContext('2d');c.translate(76,92);c.lineJoin='round';c.scale(.85,.85);piece(c,{type},0);
}
export function painter(canvas){
 const c=canvas.getContext('2d'),base=land(),hits=[];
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
   c.fillStyle='#417e7e';c.fillRect(0,0,w,h);
   for(let i=0;i<250;i++){
    const x=rand(i+1)*w+18*Math.sin(t*.86+i),y=rand(i+9)*h;
    line([[x-23,y-1],[x,y+1],[x+12,y]],'#b9d7b537',1.55);
   }
   c.translate(dx,dy);c.scale(unit,unit);c.drawImage(base,-1360,-770);
   for(let i=0;i<2;i++){coast(c,1.022+.014*Math.sin(t*1.5+i*2)+i*.035);c.strokeStyle='#fcf3cb99';c.lineWidth=1.8;c.stroke();}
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
   for(const q of s.sites)if(q.type==='path')at(q,()=>piece(c,q,t));
   if(build)for(const p of cells){
     const [x,y]=iso(p);if(!visible(x,y))continue;
     const wet=build.type==='well'?distance(p,selection)<=3.01:['field','olive'].includes(build.type)&&irrigated(s,p);
     diamond(x,y,71,37,wet?'#52e5f568':'#ffefaf11',wet?'#c4f6f1':'#fff2bf94',1.2);
   }
   if(selection)at(selection,()=>diamond(0,0,71,37,error?'#b6382d88':'#fff0a45c',error?'#ff9e8e':'#fff1a8',3));
   if(trail.length){const points=[s.hero,...trail].map(iso);c.setLineDash([3,9]);line(points,'#fff2ad',3);c.setLineDash([]);}
   if(build&&selection)at(selection,()=>{c.globalAlpha=error?.4:.78;piece(c,build,t);});
   const d=s.defense;
   const entries=[...sources,...s.sites.filter(q=>q.type!=='path'),...walkers.filter(q=>!q.hurt&&!q.safe),...d.roster.filter(q=>q.hp),...d.foes.filter(q=>q.hp),actor];
   for(const p of d.boats)at(p,()=>{
     diamond(0,0,64,34,'#e6502052','#fae3a5',3);
     line([[0,-54],[0,0]],charcoal,3);poly([[0,-53],[32,-44],[0,-34]],'#aa3820',bone,2);
   });
   if(job?.foundation)entries.push(job.foundation);
   const [hx,hy]=iso(s.hero);
   hits.length=0;
   for(const q of entries.sort((a,b)=>iso(a)[1]-iso(b)[1])){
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
     const height=person?48:q.type==='temple'||q.high?112:q.type==='wood'||q.type==='olive'?82:q.type==='pine'?108:q.type==='field'||q.type==='grain'?22:q.type==='garden'?12:q.type==='clay'||q.type==='flint'?23:q.type==='lamp'?46:72;
     if(!live)hits.unshift({q,x,y,w:person?16:q.type==='pine'?18:36,h:height});
     c.save();c.translate(x,y);
     if(!person&&y>hy&&y-hy<height+18&&Math.abs(x-hx)<48)c.globalAlpha=.45;
     if(!person&&(!q.wild||!spent)&&!['field','garden'].includes(q.type))oval(5,4,37,12,'#45361d40');
     if(person){
       oval(0,0,16,6,'#1c170f55');
       if(live){c.strokeStyle='#ffe694';c.lineWidth=2;c.beginPath();c.ellipse(0,0,22,10,0,0,TAU);c.stroke();}
       const tool=live&&job?.active?':'+job.tool:'';
       const frame=motion&&(q.walking||tool)?'-step-'+(Math.floor(t*(tool?13:9))%8):'';
       const id=q.role+':'+(live&&s.blessed?'g':'')+tool+frame;
       const img=image(id),size=live?66:53;c.scale(q.face||1,1);
       if(img.naturalWidth)c.drawImage(img,-size*.405,-size*.96,size*.81,size);
       if(q.soldier){
         const tint=q.hostile?'#ab3826':'#23536a';
         line([[8,-47],[0,-55],[-10,-52],[-14,-45]],charcoal,7);
         line([[8,-47],[0,-55],[-10,-52],[-14,-45]],tint,4);
         oval(0,-43,8,5,'#bd8538');
         line([[13,-3],[19,-57]],charcoal,2.4);poly([[19,-62],[16,-53],[21,-53]],bone);
         oval(6,-21,12,14,charcoal);oval(6,-21,11,12.8,bone);oval(6,-21,9,10.4,tint);
         line(q.hostile?[[0,-25],[6,-17],[12,-25]]:[[0,-17],[6,-26],[12,-17]],bone,2.2);
       }
     }else{
       const working=job?.active&&!job.foundation&&same(q,job.dest);
       if(working&&motion)c.rotate(.036*Math.sin(t*34));
       if(q.type==='gate'||q.type==='wall'){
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
       if(q.type==='kiln'&&q.next&&!spent||!q.wild&&!spent&&['field','olive'].includes(q.type)){
         const y=-height-10+Math.sin(t*3)*3;diamond(0,y,6,8,'#ffd375',charcoal);
       }
     }
     c.restore();
   }
   for(const q of entries){
     const max=q.max||({house:14,wall:18,gate:10}[q.type]);
     if(!max||q.hp==null||!q.soldier&&q.hp===max)continue;
     at(q,()=>{
       const y=q.high?-126:q.soldier?-72:q.type==='house'?-92:-68;
       c.fillStyle=charcoal;c.fillRect(-20,y,40,7);
       c.fillStyle=q.hostile?'#f36c47':'#9fe1cb';c.fillRect(-19,y+1,38*q.hp/max,5);
       if(!q.hp){line([[-5,y+3],[5,y+3]],bone,3);line([[0,y-2],[0,y+8]],bone,3);}
     });
   }
   for(const shot of m.shots){
     const [x,y]=iso(shot.a),[u,j]=iso(shot.b);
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
