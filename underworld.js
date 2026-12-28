import {path,oval} from './dragon.js?v=20261228-guardian1';
import {line,ease,cream,gold} from './fighters.js?v=20261228-guardian1';
import {seeds} from './hound.js?v=20261228-guardian1';
const {PI,sin,cos}=Math,ink='#181520',bronze='#cb733d',leaf='#83bc80',fire='#ff6840';
const colors=[fire,'#a2e980','#ffd268'];
const clamp=n=>Math.min(1,Math.max(0,n));
function glow(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,color+'00');oval(c,x,y,r,r,g);
}
function turn(c,x,y,a,scale,draw){
 c.save();c.translate(x,y);c.rotate(a);c.scale(scale,scale);draw();c.restore();
}
function bloom(c,x,y,size,t){
 turn(c,x,y,sin(t+x)*.14,size,()=>{
   for(let i=0;i<6;i++){c.rotate(PI/3);oval(c,0,7,3,7,i%2?cream:'#f39369');}
   oval(c,0,0,4,4,bronze);
 });
}
function doors(c,open){
 const gap=214*open;
 for(const side of [-1,1]){
   c.save();c.translate(389+gap*side,0);c.scale(side,1);
   path(c,'M0 369V98Q110 98 169 187V369Z','#583128',gold,5);
   for(let j=0;j<6;j++)line(c,18+24*j,109+j*j*2.9,18+24*j,363,2,bronze);
   for(const y of [194,335]){
     line(c,0,y,169,y,18,ink);line(c,0,y-8,169,y-8,2,gold);
     for(let j=0;j<7;j++)oval(c,14+j*23,y,3.8,3.8,gold);
   }
   oval(c,38,253,18,18,gold);oval(c,38,253,13,13,ink);
   c.restore();
 }
}
function cave(c,b,t,sun){
 const offset=b.camera;
 const g=c.createLinearGradient(0,0,0,435);
 g.addColorStop(0,'#181323');g.addColorStop(.55,'#553042');g.addColorStop(.88,'#b54c35');g.addColorStop(1,'#ef7737');
 c.fillStyle=g;c.fillRect(0,0,1000,480);
 glow(c,502,341,330,'#d55e36');
 if(sun){
   c.save();c.globalAlpha=sun;c.fillStyle='#ffce83';c.fillRect(0,0,1000,480);
   glow(c,730,184,300,'#ffffde');oval(c,730,184,72,72,'#fff4bb');c.restore();
 }
 for(let i=-1;i<9;i++){
   const x=i*154-offset*.15%154,y=156+54*sin(i*1.4);
   path(c,'M'+x+' 392V'+y+'l43 -41 38 13 40 -76 58 62V395Z',sun>.58?'#99865e':'#402439',null);
 }
 for(let j=0;j<4;j++){
   c.beginPath();c.moveTo(0,460);
   for(let x=0;x<=1010;x+=10)c.lineTo(x,311+20*j+9*sin(x*.019+t+j)+4*sin(x*.057-t*2));
   c.lineTo(1000,484);c.fillStyle=['#8c3933','#df5a30','#ff9951','#9f3425'][j];c.fill();
 }
 for(let j=0;j<9;j++){
   const x=(113*j+sin(t*.6+j)*26+1120-offset*.2)%1120-45,y=213+sin(t+j*2)*42;
   turn(c,x,y,.16*sin(t+j),.87,()=>{
     path(c,'M-8 2Q0 -13 8 2L18 43Q4 31 -2 53L-6 31 -20 46Z','#eedfaf50',null);
     oval(c,0,-6,6,8,'#eedfaf70');
   });
 }
 for(let j=-1;j<6;j++){
   const x=254*j-(offset*.54)%254;
   turn(c,x,0,0,1,()=>{
     path(c,'M-32 359L-24 25H24L32 359Z M-39 52V35H39V52Z M-42 361V338H42V361Z','#27192a','#764338',3);
     for(let i=-15;i<17;i+=10)line(c,i,57,i*1.46,330,3,'#482735');
     path(c,'M0 187L28 158 -6 171 12 135',null,ink,4);
   });
 }
 path(c,'M0 0H1000V44L930 52 902 83 825 46 783 56 650 26 614 55 569 41 460 65 330 33 140 45 109 61 0 48Z',ink,null);
 for(let i=0;i<35;i++){
   const x=i*30-offset%30;
   path(c,'M'+x+' 23v-15h21v14h-13v-7h6',null,'#a96440',2.6);
 }
 if(b.phase===3){
   if(sun){
     c.save();c.globalAlpha=sun;
     path(c,'M0 318Q145 245 347 313Q540 355 685 264Q855 185 1000 253V480H0Z','#86874d',null);
     for(let i=0;i<39;i++)bloom(c,i*27,333+sin(i*4)*25, .4,t);
     c.restore();
   }
   if(sun<1){
     c.save();c.globalAlpha=1-sun**4;doors(c,sun);c.restore();
   }
 }
 for(let j=0;j<54;j++){
   const k=(j*.381+t*.16)%1;
   oval(c,(j*79+sin(t*1.4+j)*26+3000-offset*.71)%1040,480-k*229,1+j%3,2+j%4,gold);
 }
}
function paving(c,b,t,sun){
 const road=b.phase===0||b.phase===2;
 const start=Math.floor(b.camera/65);
 for(let j=start-1;j<start+18;j++){
   const x=j*65-b.camera;
   c.fillStyle='#261920';c.fillRect(x,370,66,117);
   path(c,'M'+x+' 371l65 0 -6 27 -48 5Z','#7a4230',bronze,2);
   line(c,x,370,x+65,370,5,cream);
   for(let k=0;k<2;k++)path(c,'M'+(x+32*k)+' 421l14 10 14 -10 -14 -10Z',null,'#a45c3d',2);
   if(sun>.25)bloom(c,x+20,367,clamp(sun*2-0.5),t);
 }
 if(!road)return;
 for(const a of b.gaps){
   const x=a.x-b.camera;
   if(x>1090||x<-200)continue;
   c.fillStyle='#201423';c.fillRect(x-a.drop*100,366,a.width+a.drop*100,116);
   glow(c,x+43,465,71,'#fa5420');
   for(let j=0;j<4;j++){
     const q=clamp((b.x-a.x+120-j*20)/123);
     turn(c,x+13+j*a.width/4,390+125*q*q,j*q,.89,()=>{
       path(c,'M-12 -16H13L9 12 -11 25Z','#542e2d',bronze,2);
     });
   }
   for(const xx of [x-8,x+a.width+7])line(c,xx,365,xx,382,6,fire);
 }
 for(const a of b.ruins){
   const x=a.x-b.camera;
   if(a.high){
     const drop=clamp((b.x-a.x-42)/142);
     if(drop===1)continue;
     c.save();c.translate(x,299+180*drop*drop);c.rotate(-drop*.42);c.translate(-x,-299);
     path(c,'M'+(x-31)+' 32l-11 232 16 40 57 -6 -7 -266Z',ink,bronze,3);
     line(c,x-30,292,x+27,287,6,fire);
     path(c,'M'+(x-15)+' 244l16 22 14 -22',null,cream,6);
     c.restore();
     for(let j=0;j<8&&drop>0;j++){
       const u=x+cos(j*73)*(18+drop*60),y=290+(40+j*18)*drop;
       turn(c,u,y,j*drop,1,()=>path(c,'M-6 2L-1 -7 9 -2 3 6Z',bronze,ink,1));
     }
   }else path(c,'M'+(x-46)+' 368l21 -42 20 9 13 -25 36 59Z',ink,fire,4);
 }
}
function maiden(c,b,t){
 const k=b.crouch,jump=clamp(b.y/88),stride=b.walk?sin(b.stride):0;
 const y=-46+21*k-5*jump;
 c.save();c.translate(b.x-b.camera,370-b.y);c.scale(b.facing,1);
 if(b.hurt>.25)c.globalAlpha=.64+.29*cos(t*30);
 const limb=(u,v,x,y,w)=>{line(c,u,v,x,y,w+2,gold);line(c,u,v,x,y,w,ink);};
 for(const side of [-1,1]){
   const knee=side*(11+stride*8)+10+14*k+6*jump;
   const x=side*(12+stride*14)-jump*12;
   const foot=-5-jump*(15+side*8)-Math.max(0,side*stride)*10;
   limb(0,y,knee,y+18-11*k-12*jump,10);limb(knee,y+18-11*k-12*jump,x,foot,8);limb(x,foot,x+10,foot+2,5);
 }
 turn(c,0,y,.15+.72*k+.15*jump,1,()=>{
   path(c,'M-8 -55Q-19 -43 -31 -27L-36 2Q-13 -10 -6 -24Z','#782336',gold,1.5);
   limb(-5,-28,-20,-10,7);limb(-20,-10,-34,-5-21*b.bloom,6);
   path(c,'M-9 -34L-12 -48Q-14 -68 5 -64L12 -54 11 -50 17 -44 12 -44 9 -38 3 -38 3 -32Z',ink,gold,1.6);
   oval(c,-12,-59,9,10,ink);
   path(c,'M-17 -55Q-8 -63 11 -56M2 -49l7 -1 -3 3Z',null,cream,1.7);
   bloom(c,-10,-59,.42,t);
   path(c,'M-11 -35L5 -33 12 -10 24 21Q-1 28 -27 21L-11 -8Z','#a83e39',cream,1.7);
   path(c,'M-10 -29L10 -16M-12 -22L10 -9M-14 -5H11M-22 17Q0 23 21 17M-6 -4L-13 18M1 -3V19M7 -4L12 19',null,gold,1.5);
   const x=32,y=-31-20*b.flash;
   limb(2,-27,16,-14,8);limb(16,-14,x,y,7);
   turn(c,x,y,-.15-.72*k-.15*jump,1,()=>{
     glow(c,7,-9,22+b.lamp*.22+b.flash*210,'#ffba48');
     path(c,'M-6 -1H19L9 7H2Z',ink,gold,2);
     oval(c,9,-8+2*sin(7*t),4,9,cream);
   });
 });
 c.restore();
}
function chain(c,x,y,u,v,parts){
 for(let j=0;j<parts;j++){
   const k=j/parts;
   turn(c,x+(u-x)*k,y+(v-y)*k+22*sin(k*PI),Math.atan2(v-y,u-x)+.4*cos(k*PI),1,()=>{
     c.beginPath();c.ellipse(0,0,9,j%2?3:6,0,0,2*PI);c.strokeStyle='#bb7951';c.lineWidth=3;c.stroke();
   });
 }
}
function head(c,t,j,open){
 const col=colors[j];
 const p=(d,f=ink,s=gold,w=2.4)=>path(c,d,f,s,w);
 glow(c,-10,0,45,col);
 turn(c,-12,12,-.51*open,1,()=>{
   p('M19 -4Q7 27 -28 24L-78 14 -88 2 -41 5Z');
   for(let i=0;i<5;i++)p('M'+(-71+i*10)+' 6l4 -11 4 11',cream,cream,1);
   if(open>.2)p('M-28 7Q-62 0 -74 21Q-77 9 -67 6Z','#c84632',bronze,1);
 });
 p('M-89 -12L-43 -20Q-34 -42 -8 -41L-12 -72 11 -52 23 -34 48 -58 39 -16 57 0 40 1 56 22 26 19 13 33 1 19 -16 12 -38 -1 -78 7 -92 -1Z');
 p('M-81 -10L-68 -10 -77 0Z M-6 -61L9 -39 1 -39Z',bronze);
 p('M-39 -21Q-22 -31 -8 -19Q-22 -8 -39 -21Z',col,cream,1.8);
 oval(c,-23,-20,3,6,ink);
 p('M-42 -26Q-16 -44 -4 -28M9 -20l24 15 -21 -2 17 17 -25 -9M-67 -7L-38 -11',null,bronze,2.3);
 for(let i=0;i<5;i++)p('M'+(-77+i*10)+' 4l4 '+(i?10:18)+' 4 -20',cream,gold,1);
}
export function dog(c,t,active='',reach=0,bow=0,stride=0,chains=0,aim=620){
 const p=(d,f=ink,s=bronze,w=3)=>path(c,d,f,s,w);
 for(let i=0;i<4;i++){
   const k=i%2?1:-1,x=i<2?-63:81;
   const foot=x+k*(18+stride*32)-19;
   p('M'+(x-22)+' -139Q'+(x-29)+' -95 '+(foot-6)+' -24l-20 9 -5 15h52l11 -66 11 -65Z');
   for(let a=0;a<3;a++)line(c,foot-22+a*9,-2,foot-16+a*9,-11,2,gold);
 }
 p('M-116 -141Q-110 -242 -19 -195Q32 -168 93 -188Q147 -147 104 -86Q46 -65 17 -110Q-77 -53 -116 -141Z');
 turn(c,80,-142,sin(t*2)*.085,.95,()=>{
   p('M-7 -12C85 -36 5 -122 38 -138C71 -158 76 -105 53 -93L42 -99Q70 -125 49 -124C32 -116 95 -27 9 8Z');
   p('M57 -108L39 -104 25 -85 50 -86 63 -101Z');oval(c,44,-97,3,3,cream);
   line(c,29,-86,21,-80,2,fire);
 });
 for(let j=0;j<3;j++)turn(c,-15+j*34,-185+7*sin(j),.18*sin(t*2+j),.62,()=>{
   p('M0 8Q34 -27 10 -37Q-19 -58 14 -76L25 -68Q-3 -58 22 -43Q48 -22 9 14Z');
   p('M19 -79L-4 -77 -12 -62 17 -63 25 -71Z');oval(c,6,-71,3,3,cream);
 });
 p('M-7 -141Q19 -101 43 -128Q54 -146 35 -148Q21 -150 27 -136L36 -133M-38 -178Q-4 -150 29 -161',null,gold,3);
 for(let i=0;i<3;i++){
   const j=[1,2,0][i],a=['bite','venom','roar'][j]===active||active==='snap'&&j===0;
   const lunge=j===0&&a&&!stride?reach:0;
   const x=-117+[9,1,91][j]+bow*[-28,23,26][j]+10*sin(t*2+j*2)-(a?reach*86:0)-lunge*(620-aim);
   const y=-128-j*80+sin(t*3+j)*6+bow*(35+11*j)+lunge*66;
   const curve='M-38 -143Q'+(x+82)+' '+(y-14)+' '+x+' '+y;
   p(curve,null,bronze,61);p(curve,null,ink,55);
   if(chains>i)chain(c,x+20,y+15,120,-6,16);
   turn(c,x,y,-.05+bow*-.44+(a?reach*-.28:0),.93,()=>head(c,t,j,a?1:.12+.08*sin(j+t*4)));
 }
}
function roots(c,b,t,sun){
 for(let i=0;i<3;i++){
   const x=seeds[i];
   if(i===b.progress){
     glow(c,x,355,b.root?54:32,b.root?'#bdf880':'#ffa546');
     path(c,'M'+x+' 352q-26 -7 -17 -25q19 5 17 25q-1 -23 18 -26q6 17 -18 26Z',leaf,cream,2);
     line(c,x,355,x,370,4,leaf);
   }
   if(i>=b.progress)continue;
   const n=i===b.progress-1?ease((1-b.bloom)*2+sun):1;
   for(let j=0;j<40*n;j++){
     const a=j/40,u=x+(930-x)*a,y=366-88*a+sin(a*22+i*3)*18;
     line(c,u,y,x+(930-x)*(a+.026),366-88*(a+.026)+sin((a+.026)*22+i*3)*18,6,'#547448');
     if(j%3===0)turn(c,u,y,j,1,()=>oval(c,9,0,12,4,leaf));
     if(j%9===0)bloom(c,u,y,.92,t);
   }
 }
}
export function paint(c,b,reduced){
 const t=b.time*(reduced?.23:1),sun=b.mode==='won'?1:b.mode==='dawn'?ease(b.elapsed/3):0;
 const chase=b.phase===2,attack=b.attack;
 const reach=attack?clamp(1-Math.abs(b.left)*2.5):0;
 c.save();c.lineJoin=c.lineCap='round';
 cave(c,b,t,sun);
 paving(c,b,t,sun);
 if(chase){
   turn(c,12,367,0,.92,()=>{c.scale(-1,1);dog(c,t,'snap',.4+.23*sin(t*5),0,sin(b.stride));});
 }else{
   turn(c,855,368,0,1,()=>dog(c,t,attack,reach,sun,0,b.phase===1?Math.ceil((b.echo?6-b.progress:3-b.progress)/(b.echo?2:1)):0,attack==='snap'?b.target-b.camera:b.x-b.camera));
 }
 const x=b.x-b.camera;
 if(attack){
   const color=colors[patternsIndex(attack)];
   if(!b.hit){
     const aim=attack==='snap'||attack==='claw'?b.target-b.camera:x;
     line(c,aim-64,369,aim+64,369,6,color);
   }
   if(attack==='claw'){
     const aim=b.target-b.camera;
     turn(c,aim,310-340*(1-reach),0,1,()=>{
       {
         path(c,'M-40 -275L46 -275 57 10Q-4 45 -50 4Z',ink,gold,3);
         for(let j=-1;j<2;j++)path(c,'M'+(j*32-9)+' 16l14 38 8 -41Z',cream,bronze,2);
       }
     });
   }else if(attack==='venom'){
     for(let i=0;i<48;i++){
       const k=(i/48+t*2)%1;
       oval(c,655-90*reach-k*670*reach,165+114*Math.min(1,k*4)+sin(i+t*7)*8,14,6,i%2?leaf:'#cee798');
     }
   }else if(attack==='roar'){
     for(let j=0;j<4;j++){
       const step=clamp(reach-j*.086);
       c.beginPath();c.arc(710-80*reach,126+148*step,20+(600-x)*step,PI*.7,PI*1.36);
       c.lineWidth=5;c.strokeStyle=cream;c.stroke();
     }
     if(b.flash>0)glow(c,x,287,112,'#fff5a1');
     if(b.hit&&b.parried){
       const f=clamp(-b.left*2.1);
       line(c,x,287,x+(790-x)*f,287-181*f,9,cream);
       glow(c,x+(790-x)*f,287-181*f,92,'#ffd459');
     }
   }
 }
 if(b.hit&&b.parried&&attack&&b.phase===1){
   const f=clamp(-b.left*2);
   for(let j=0;j<13;j++)turn(c,815+123*f*cos(j*4),213+135*f*sin(j*4)+95*f*f,j*f,1-f*.7,()=>{
     c.beginPath();c.ellipse(0,0,8,4,0,.6,PI*1.9);c.strokeStyle=gold;c.lineWidth=3;c.stroke();
   });
 }
 if(b.phase===3)roots(c,b,t,sun);
 if(sun)glow(c,418,222,280*sun,'#fff3b4');
 maiden(c,b,t);
 if(!sun){
   const dim=c.createRadialGradient(x,280-b.y,75,x,280-b.y,500+b.lamp*6);
   dim.addColorStop(0,'#130d1d00');dim.addColorStop(1,'#130d1db0');c.fillStyle=dim;c.fillRect(0,0,1000,480);
   if(b.hurt>.65){c.fillStyle='#ff361622';c.fillRect(0,0,1000,480);}
 }
 c.restore();
}
function patternsIndex(a){return a==='venom'?1:a==='roar'?2:0;}
