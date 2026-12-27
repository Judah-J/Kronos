// The skiff, the chart encounter and the battle share a painted sea monster.
// Its head, jaw and each section of the spine follow separate paths.
const ink='#20171c',bronze='#df9953',cream='#ffe3a1',teal='#276563',red='#b44729';
const {sin,cos,PI}=Math;
export function path(c,d,fill,stroke=ink,w=2){
 const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p);}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p);}
}
export function oval(c,x,y,rx,ry,color){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*PI);c.fillStyle=color;c.fill();
}
function head(c,jaw,open){
 const p=(...args)=>path(c,...args);
 // Swept horns and a serrated mane.
 p('M-28 -21 Q8 -61 69 -72 L34 -50 76 -53 48 -36 90 -34 50 -17 84 -4 41 -2 64 19 12 6Z',red,ink,5);
 for(let i=0;i<5;i++)p('M-13 -20 Q19 '+(-58+i*13)+' '+(50+i*3)+' '+(-59+i*15),null,bronze,2);
 p('M-19 -20 Q-2 -58 43 -83 Q23 -55 18 -25Z',ink,bronze,2.3);
 p('M-8 -29 Q9 -56 29 -68',null,bronze);
 c.save();c.translate(-6,8);c.rotate(-jaw);
 p('M10 -8 L-42 9 -91 13 -110 3 Q-105 31 -70 29 L-14 24 13 11Z',ink,bronze,3);
 p('M-89 13l2 -10 7 10 10 -1 2 -9 6 9 11 -1 3 -10 6 9 9 -2 3 -9 5 8',cream,cream,1);
 p('M-95 20 Q-77 26 -28 16',null,red,3);
 c.restore();
 p('M43 17 Q29 2 41 -20 L21 -16 Q12 -42 -26 -35 L-45 -32 -54 -45 -54 -22 -74 -13 -103 -18 -107 -29 -124 -8 -119 11 -111 5 -76 6 Q-30 -2 -14 11 L7 25 24 10',ink,bronze,3);
 p('M-114 4l5 12 6 -11 6 1 4 8 4 -9 5 0 5 18 7 -19 6 -1 5 10 4 -11 8 0 3 8 4 -9 7 1 5 8 3 -7',cream,cream,1);
 p('M-53 -17 Q-34 -36 -6 -25 Q-26 -7 -53 -17Z',cream,red,2);
 oval(c,-35,-20,5,6,ink);oval(c,-36,-22,1.8,2,cream);
 p('M-53 -23 Q-33 -43 -4 -30 M-52 -9 Q-22 -10 -7 -16 M-14 -11 Q23 -31 13 -2 Q7 9 -3 1 Q-7 -7 5 -8 L4 -3 M-109 -7 L-101 -11 -96 -6Z',null,bronze,2.4);
 p('M-96 -2 Q-76 5 -59 -8 L-56 -11',null,teal,3);
 if(open){c.shadowColor='#ffc357';c.shadowBlur=18;oval(c,0,28,16,19,cream);oval(c,0,28,8,11,red);}
}
function spine(c,points,width){
 const p=new Path2D();
 points.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));
 for(const [color,scale] of [[ink,1.15],[bronze,1.06],[ink,1]]){
   c.lineWidth=width*scale;c.strokeStyle=color;c.stroke(p);
 }
 for(let i=1;i<points.length-1;i++){
   const [x,y]=points[i],[u,v]=points[i+1];
   c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x));c.scale(width/70,width/70);
   path(c,'M-10 -31 Q0 -44 12 -30 L9 -18 -9 -18Z',bronze,ink,1.6);
   path(c,'M-8 -15q8 13 16 0 M-7 -4q7 13 14 0 M-8 8q8 14 16 0 M-7 20q7 10 14 0',null,'#60a49a',2.5);
   if(i%2)path(c,'M-10 32L-13 57 12 32Z',red,ink,2);
   c.restore();
 }
}
export function dragon(c,t,sink=0,open=false,bite=0,aim=-132,level=-105,roar=0){
 c.save();c.lineJoin=c.lineCap='round';
 const x=(-58+14*sin(t*1.73))*(1-bite)+aim*bite;
 const y=(-213+11*cos(t*1.62)+sink*293)*(1-bite)+level*bite;
 const arc=[];
 for(let i=0;i<=15;i++)arc.push([25+i*13,47-(1-sink*.67)*(118+12*cos(t*2))*sin(i*PI/15)]);
 spine(c,arc,39);
 const neck=[],n=19+Math.round(Math.abs(x+58)/16);
 for(let i=0;i<=n;i++){
   const k=i/n,arch=sin(k*PI);
   neck.push([x*k+72*arch+14*sin(t*2+k*6)*arch,65+(y-65)*k-202*bite*arch]);
 }
 spine(c,neck,67);
 c.translate(x,y);c.rotate(.11*sin(t*2)-.82*bite);head(c,open?.7:bite?.5:.14+.09*sin(t*3)+roar*.72,open);
 c.restore();
}
export function foam(c,x,y,r,t){
 c.save();c.translate(x,y);
 for(let i=0;i<17;i++){
   const k=(i*.618+t*.94)%1;
   const u=(i%2?1:-1)*r*(.2+.76*k),v=-Math.sin(k*PI)*(10+i%6*5);
   oval(c,u,v,2+i%3,2+(1-k)*4,'#fce2aa');
 }
 for(let i=0;i<4;i++)oval(c,0,5+i*3,(.4+.15*i)*r+5*sin(t*4+i),1.6,i%2?'#e7d49c':'#6db3a4');
 c.restore();
}
export function seaPortrait(c,t){
 c.clearRect(0,0,480,360);
 c.save();c.translate(230+13*sin(t*1.2),326);
 c.beginPath();c.rect(-260,-326,520,326);c.clip();
 const sink=Math.pow((1+cos(t*1.1))/2,3);
 dragon(c,t,sink);
 c.restore();
 foam(c,248,324,150,t);
}

// A second section of the same spine breaches alongside the hull.
export function tail(c,t,progress,x){
 const points=[];
 for(let i=0;i<=38;i++){
   const u=i/38;
   points.push([600+(x-600)*u,94-(119+44*sin(PI*u))*progress+8*sin(t*9+u*17)]);
 }
 c.save();c.lineJoin=c.lineCap='round';spine(c,points,41);
 const [a,b]=points.at(-1);c.translate(a,b);c.rotate(.26*sin(t*8));
 path(c,'M16 -14Q-25 -63 -64 -33L-36 -14 -86 0 -31 16 -60 39Q-2 58 16 14Z',red,bronze,3);
 path(c,'M0 -4L-41 -31M-4 0L-61 0M0 6L-37 34',null,bronze,2);
 c.restore();
}
export function spray(c,t,x,y,power){
 c.save();c.translate(x,y);c.lineCap='round';
 for(let j=0;j<25;j++){
   const k=(t*2+j*.317)%1,len=power*(285+x)*k;
   const at=u=>-u*.02+(-100-y)*(1-Math.exp(-u/65))+sin(u*.044-t*17+j)*(.8+12*k);
   const end=len+power*(23+j%4*7);
   c.beginPath();c.moveTo(-len,at(len));c.quadraticCurveTo(-(end+len)/2,at((end+len)/2),-end,at(end));
   c.strokeStyle=['#ee7227','#fff4ae','#ffb545','#f48437'][j%4];c.lineWidth=6+(j%5)*2;c.stroke();
 }
 c.restore();
}
export function crest(c,t,front,h){
 c.save();c.translate(front,0);
 const curl=22*sin(8*t);
 c.beginPath();c.moveTo(-102,62);
 c.quadraticCurveTo(29,23,9,-h*.67);
 c.bezierCurveTo(-17,-h-16,-78+curl,-h*.48,-44,-h*.36);
 c.bezierCurveTo(-120,-h*.54,-24+curl,-h*1.6,47,-h*.61);
 c.quadraticCurveTo(92,-9,178,49);
 c.lineTo(185,100);c.lineTo(-102,100);
 c.fillStyle='#297c80';c.fill();c.strokeStyle=cream;c.lineWidth=3;c.stroke();
 for(let i=0;i<8;i++){
   const k=(i/8+t*1.7)%1;
   oval(c,68-149*k,-h*(.57+sin(PI*k)*.55)+sin(t*12+i)*8,3+i%4,3+i%3,cream);
   const d=sin(k*PI)*69;
   path(c,'M'+d+' 21q'+(-24+curl*.3)+' -18 -31 '+(-h*.63*k),null,'#83caba',2.8);
 }
 c.restore();
}
