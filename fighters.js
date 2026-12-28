import {path,oval} from './dragon.js?v=20261228-guardian1';
import {lift} from './breaker.js?v=20261228-guardian1';
const {sin,cos,PI}=Math;
export const ink='#21171b',gold='#edb563',cream='#ffe2a2',red='#9f3925';
const mix=(a,b,t)=>a+(b-a)*t;
export const ease=t=>{t=Math.max(0,Math.min(t,1));return t*t*(3-2*t);};
export function line(c,x,y,u,v,w,color){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=color;c.stroke();
}
// Two rigid bones meet at a knee or elbow. Bend points to the outside of the joint.
function limb(c,x,y,u,v,length,bend,width,color=ink){
 const dx=u-x,dy=v-y,r=Math.max(.01,Math.hypot(dx,dy)),off=bend*Math.sqrt(Math.max(0,length*length-r*r*.25))/r;
 const k=(x+u)/2+dy*off,j=(y+v)/2-dx*off;
 line(c,x,y,k,j,width+2,gold);line(c,k,j,u,v,width*.78+2,gold);
 line(c,x,y,k,j,width,color);line(c,k,j,u,v,width*.78,color);
 line(c,mix(k,u,.2),mix(j,v,.2),mix(k,u,.62),mix(j,v,.62),width*.065,gold);
}
function sandal(c,x,y,rotation){
 c.save();c.translate(x,y);c.rotate(rotation);
 path(c,'M-4 -3L3 -4 7 0 13 2 13 5 -5 5Z',ink,gold,1);
 line(c,-3,-2,6,2,1,gold);c.restore();
}
export function spear(c,x,y,a,hammer=false){
 c.save();c.translate(x,y);c.rotate(a);
 line(c,-40,0,46,0,6,ink);line(c,-39,0,45,0,2,gold);
 if(hammer)path(c,'M34 -17H57V-9L54 -6V15H31L36 1Z',ink,gold,2);
 else path(c,'M36 0L43 -7 66 0 43 7Z',cream,ink,2);
 c.restore();
}
export function zeus(c,b,gear){
 const air=lift(b)/110,step=b.step*(1-air)*(1-b.knee),stride=sin(b.walk*.074)*step;
 const crouch=Math.max(b.knee,.52*sin(PI*b.land/.17)),throwing=b.mode==='throw';
 const release=throwing?sin(Math.min(1,(1-b.left/.42)*1.6)*PI):0;
 const hip=-50+crouch*33+3*Math.abs(stride),lean=.1+.71*crouch+.28*air+.34*release-.3*b.hit;
 const y=hip+sin(b.time*3)*.8;
 c.save();c.translate(b.x,-lift(b));c.lineCap=c.lineJoin='round';
 if(b.hit>.12)c.globalAlpha=.68;
 const ankle=(side)=>{
   const swing=side*stride,up=Math.max(0,-cos(b.walk*.074)*side)*step;
   const x=side*(12+9*crouch)+swing*17+air*(side>0?7:-12);
   const z=-5-up*12-air*(side>0?26:16);
   limb(c,side*4,hip,x,z,23,1,10,side<0?'#352020':ink);
   sandal(c,x,z,.46*air-.28*up);
 };
 ankle(-1);ankle(1);
 c.translate(0,y);c.rotate(lean);
 const reach=b.parried&&b.mode==='warn'||b.mode==='open';
 const hx=22+14*release-7*crouch,hy=-21-13*release-8*air-8*Number(reach);
 limb(c,-3,-30,-19+stride*15-air*12,-6-air*9-14*release,18,-1,8);
 if(gear.cloak)path(c,'M-9 -36Q-25 -14 -37 15L-24 19 -1 1Z','#6e3127',gold,1);
 // Profile, hair and a tied fillet.
 path(c,'M-8 -30L-8 -43Q-19 -57 -5 -62Q8 -66 11 -54L10 -51 16 -46 11 -45 10 -39 3 -39 5 -31Z',ink,gold,1.3);
 path(c,'M-13 -52Q-4 -61 11 -55M-11 -52L-24 -45M-10 -51L-23 -50M3 -50Q7 -53 10 -50L6 -49Z',null,gold,1.5);
 const tunic=gear.cloak?'#844030':'#45635e';
 path(c,'M-11 -31Q-3 -38 7 -31L10 -8 18 10Q1 17 -19 10L-11 -7Z',tunic,gold,1.3);
 path(c,'M-9 -31L9 -14M-10 -26L8 -10M-11 -6L11 -6M-15 7Q0 12 15 7M-3 -5L-7 7M4 -5L8 7',null,gold,1.2);
 limb(c,3,-29,hx,hy,16,-1,9);
 if(!throwing)spear(c,hx,hy,-lean-(reach?.19:crouch?.08:.95)-.1*stride,b.forge);
 oval(c,hx,hy,5,4,ink);line(c,hx-2,hy-3,hx,hy+3,1.1,gold);
 c.restore();
}
export function maul(c,x,y,angle,scale=1){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
 line(c,-43,0,90,0,17,ink);line(c,-43,0,90,0,10,'#ab5a36');
 for(let i=0;i<5;i++)line(c,i*9+14,-5,i*9+12,5,2,cream);
 path(c,'M65 -35L77 -44H112L111 -27 106 -19 109 38 103 44H65L65 25 72 20 72 -16Z',ink,gold,4);
 path(c,'M68 -31H109M67 29H107M78 -16L100 -16 100 17 78 17Z M89 -10L96 0 89 11 82 0Z',null,gold,2.5);
 c.restore();
}
// Brontes faces left. Pivot at the soles so the walking figure stays on the path.
export function brontes(c,t,pose={}){
 const {walk=0,strike=0,wind=0,stun=0,reach=0,angle=.85,guard=false}=pose;
 const stride=sin(t*5.8)*walk,weight=29*strike+17*stun+7*Math.abs(stride);
 const p=(d,f=ink,s=gold,w=3)=>path(c,d,f,s,w);
 c.save();c.lineJoin=c.lineCap='round';
 for(const side of [-1,1]){
   const x=side*(40+stride*31),y=-16-23*walk*Math.max(0,cos(t*5.8)*side);
   limb(c,side*18,-142+weight,x,y,69,-1,46);
   c.save();c.translate(x,y);
   p('M-20 -25H16L20 12H-48L-44 2 -20 -5Z');
   p('M-19 -22L15 -9M15 -22L-21 -8M-44 6H18',null,gold,3);c.restore();
 }
 c.translate(-24*strike,-139+weight);c.rotate(-.22*strike+.13*wind+.13*stun);
 limb(c,47,-108,82,-15-32*wind,56,1,43);
 p('M-41 -123Q-84 -117 -69 -73L-48 -12L-58 22Q0 38 58 21L44 -24Q86 -108 45 -127L5 -136Z');
 p('M-55 -92Q-50 -62 -8 -76Q19 -62 46 -94M-8 -76L-7 -27M-39 -54Q-29 -46 -17 -50M3 -48Q16 -44 31 -59',null,'#b97743',3);
 p('M-41 -131Q0 -82 45 -37L44 -17Q-17 -71 -58 -118Z','#984126');
 p('M-47 -28Q12 -19 48 -33L57 -5 69 29Q2 50 -74 28L-59 2Z','#7d3124');
 p('M-51 -21Q-4 -10 50 -25M-67 19Q-7 39 61 19M-34 -13L-50 20M-16 -9L-25 26M8 -13L2 28M28 -16L38 23',null,gold,3);
 c.save();c.translate(-11-9*strike,-166+sin(t*2.4)*3);c.rotate(-.13*stun);
 p('M-42 26L-44 -8Q-39 -54 1 -48Q49 -53 48 -2L38 35 2 49Z');
 for(let i=0;i<11;i++){
   const a=PI+i*.32;oval(c,44*cos(a),-6+42*sin(a),13,13,'#bc763f');oval(c,44*cos(a),-6+42*sin(a),11,11,ink);
 }
 p('M-42 4L-55 20 -38 21 -38 34 -7 37 2 16',ink,gold,2.6);
 p('M-47 31L-26 25Q3 37 28 7L35 52 22 48 14 67 5 60 -15 78 -16 63 -32 70 -30 57 -46 56Z');
 for(let i=0;i<6;i++){c.save();c.translate(-36+i*11,38+7*cos(i));p('M0 0Q10 12 -1 18Q-7 17 -3 12',null,'#ce8350',2);c.restore();}
 p('M-44 -7Q-17 -33 10 -9Q-15 18 -44 -7Z',cream,gold,3);
 oval(c,-21,-8,11,11,red);oval(c,-23,-8,7,8,ink);oval(c,-25,-10,3,3,cream);
 p('M-46 -19Q-27 -38 11 -21M-48 36L-24 35',null,gold,4);
 c.restore();
 const hx=-90+48*wind-67*strike,hy=-43-128*wind+16*strike;
 limb(c,-46,-100,hx,hy,60,-1,47);
 maul(c,hx,hy,angle);oval(c,hx,hy,24,21,ink);
 for(let i=-1;i<=1;i++)line(c,hx+i*9-4,hy-10,hx+i*9,hy+10,2.5,gold);
 if(guard){
   oval(c,48,-60,60,60,ink);oval(c,48,-60,55,55,gold);oval(c,48,-60,48,48,red);oval(c,48,-60,36,36,ink);
   for(let i=0;i<10;i++){const a=PI*i/5;oval(c,48+41*cos(a),-60+41*sin(a),3,3,cream);}
   p('M16 -60Q48 -90 80 -60Q48 -30 16 -60Z',cream);
   oval(c,48,-60,14,14,red);oval(c,48,-60,8,8,ink);
 }
 c.restore();
}
