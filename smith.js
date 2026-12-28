import {path,oval} from './dragon.js?v=20261228-guardian1';
import {ink,gold,cream,red,line,ease,brontes,zeus,spear} from './fighters.js?v=20261228-guardian1';
import {lift} from './breaker.js?v=20261228-guardian1';
const {sin,cos,PI}=Math;
export function sparks(c,x,y,t,n=24,scale=1){
 c.save();c.translate(x,y);c.scale(scale,scale);
 for(let i=0;i<n;i++){
   const k=(t*.95+i*.618)%1,v=(i*47%135)+36,u=(i*139%182)-91;
   const a=u*k,b=-v*k+72*k*k;
   line(c,a,b,a+u*.04,b-v*.035,i%3+1,i%3?'#ffaf40':cream);
 }
 c.restore();
}
export function kiln(c,t){
 c.save();c.lineJoin=c.lineCap='round';
 const p=(d,f,s=gold,w=3)=>path(c,d,f,s,w);
 p('M-114 0L-112 -103Q-111 -147 -59 -186L-44 -246H45L59 -186Q111 -147 112 -103L114 0Z','#743628',ink,7);
 for(let i=0;i<4;i++)line(c,-42-i*4,-239+i*15,42+i*4,-239+i*15,4,'#bb7344');
 p('M-109 -120H109V-91H-109Z',ink);
 for(let j=-99;j<104;j+=29){c.save();c.translate(j,-114);p('M0 18V0H22V17H7V7H14',null,gold,3);c.restore();}
 p('M-88 0V-35C-88 -113 88 -113 88 -35V0Z',ink,'#bf6436',8);
 const glow=c.createRadialGradient(0,-15,6,0,-17,108);
 glow.addColorStop(0,'#ffe894');glow.addColorStop(.4,'#ff7926cd');glow.addColorStop(1,'#f4390b00');
 oval(c,0,-23,116,96,glow);
 for(let j=0;j<10;j++){
   const x=-63+j*14,k=20+32*Math.abs(cos(j+t*3)),a=11*sin(t*6+j);
   c.save();c.translate(x,-4);
   p('M-12 0Q-21 -22 '+a+' '+(-k)+'Q'+(19+a)+' -15 11 0Z',j%2?'#ff8622':'#fff39e',null);
   c.restore();
 }
 sparks(c,0,-42,t,19,.59);
 line(c,-114,0,114,0,12,ink);c.restore();
}
function gallery(c,b,t,scroll){
 const sky=c.createLinearGradient(0,0,0,395);
 sky.addColorStop(0,'#241829');sky.addColorStop(1,['#d87035','#ca4320','#ffb633'][b.phase]);
 c.fillStyle=sky;c.fillRect(0,0,1000,480);
 // Far columns, vents and hanging chains travel at different speeds.
 for(let j=0;j<8;j++){
   const x=(j*164+1312-scroll*.21%1312)%1312-148;
   c.fillStyle='#2a1c27';c.fillRect(x,0,43,362);c.fillRect(x-10,32,63,25);
   for(let i=0;i<4;i++)line(c,x+7+i*9,55,x+7+i*9,362,2,'#653339');
   for(let i=0;i<8+j%5;i++)oval(c,x+104+sin(t+i*.08)*i*.6,i*13,4,9,ink);
 }
 for(let j=0;j<5;j++){
   const x=((j*349+1745-scroll*.52%1745)%1745)-261;
   c.save();c.translate(x,340);c.scale(.91,.96);kiln(c,t+j);c.restore();
 }
 path(c,'M0 355H1000V480H0Z','#592727',ink,7);
 for(let i=-2;i<14;i++){
   const x=i*94-scroll%94;
   path(c,'M'+x+' 342h93l24 47h-96Z','#b56a42',ink,3);
   c.fillStyle='#452229';c.fillRect(x,393,91,58);
   line(c,x+12,422,x+78,422,2,'#d68244');
 }
 line(c,0,391,1000,391,6,gold);
 line(c,0,449,1000,449,8,ink);
 for(let i=0;i<11;i++){
   const x=i*100;
   path(c,'M'+x+' 480q32 '+(-47-14*sin(t*4+i))+' 100 -18v30h-100Z','#fc8931',null);
 }
}
function billet(c,x,y,t,lit){
 c.save();c.translate(x,y);c.rotate(t*10);
 c.shadowBlur=21;c.shadowColor=lit?cream:'#ff5733';
 path(c,'M-26 -10L-20 -16H20L26 -10V10L20 16H-20L-26 10Z',lit?cream:red,gold,3);
 line(c,-16,-7,16,-7,4,cream);line(c,-16,5,16,5,3,ink);c.restore();
}
export function smithBattle(c,b,gear,reduced){
 const t=b.time,f=1-b.left/b.duration,mark=285+b.target,px=285+b.x;
 const warn=b.mode==='warn',impact=b.mode==='impact',open=b.mode==='open'||b.mode==='throw';
 const slam=b.attack==='slam',quake=b.attack==='quake',sweep=b.attack==='sweep',toss=b.attack==='ingot';
 const wind=warn?ease(f*1.65)*(1-ease((f-.67)*3.7)):0;
 const blow=warn?ease((f-.66)*3):impact?1-ease(f):0;
 const close=warn?ease(f*1.5):impact?1-ease(f):0;
 const fall=b.mode==='won'?1:0;
 const shift=b.mode==='dive'?sin(f*PI):0;
 const x=783+(slam?mark+238-783:sweep?px+219-783:0)*close+shift*63;
 const scroll=(b.track+b.x*.33)*(reduced?.1:1);
 c.save();c.lineCap=c.lineJoin='round';
 gallery(c,b,t,scroll);
 if(warn&&slam){
   c.fillStyle='#fe5722';c.fillRect(mark-90,355,180,20);
   for(let i=-75;i<90;i+=25)line(c,mark+i,358,mark+i-10,371,4,cream);
 }
 if(warn&&quake)for(let i=0;i<9;i++)line(c,605-i*63,364,561-i*63,364,2+6*f,gold);
 c.save();c.translate(x,371+fall*16);c.rotate(fall*-.21);
 const angle=toss?-2.5+wind:.2-2.48+1.12*wind-(sweep?.95:1.88)*blow;
 brontes(c,t,{angle,walk:Math.max(shift,Math.sin(PI*close)),strike:toss?0:blow,
   wind,stun:open?.74:fall,guard:true});
 c.restore();
 if(open){
   for(let i=0;i<14;i++){
     const a=i*PI/7;
     line(c,x+57+63*cos(a),194+63*sin(a),x+57+74*cos(a),194+74*sin(a),3,cream);
   }
 }
 if(impact&&(quake||slam)){
   const origin=slam?mark:568;
   sparks(c,origin,364,t,45,1.5-f);
   if(quake){
     for(let j=0;j<13;j++){
       const u=562-j*47,k=Math.max(0,1-Math.abs(f-.18-j*.022)*2);
       path(c,'M'+u+' 365l-26 '+(-75*k)+' -20 '+75*k+'Z','#da5824',cream,2);
     }
   }
 }
 c.save();c.translate(285,361);zeus(c,b,gear);c.restore();
 if((warn||impact)&&toss){
   const home=680,at=px+28;
   const p=warn?ease((f-.18)/.82):1-f;
   const u=impact&&b.parried?at+(817-at)*f:home+(at-home)*p;
   const y=warn?212+79*p-117*sin(PI*p):b.parried?291-97*f-58*sin(PI*f):291+185*f;
   sparks(c,u,y,t,14,.4);
   billet(c,u,y,t,b.left<=.42||b.parried);
   if(b.parried&&warn)line(c,px+23,250,px+27,341,12,cream);
 }
 if(b.mode==='throw'){
   const u=285+b.shot+(831-285-b.shot)*f;
   const y=(301-b.from)*(1-f)+194*f-103*sin(PI*f);
   spear(c,u,y,10*f,true);
   if(f>.75)sparks(c,u,y,t,22,.7);
 }
 if(b.hit){c.fillStyle='rgba(207,44,13,'+b.hit*.45+')';c.fillRect(0,0,1000,480);}
 c.restore();
}
