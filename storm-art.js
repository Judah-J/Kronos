import * as T from './vendor/three.module.min.js';
import {height,places} from './island.js?v=20261220-kingdom1';
import {crossing,shadows,traces} from './hymn.js?v=20261220-kingdom1';

const ink='#22161c',gold='#ffc669',red='#c9592e',clay='#e9984f';
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const paper=(box,body)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+box+'" width="840" height="720" stroke-linejoin="round" stroke-linecap="round">'+body+'</svg>');
const path=(d,fill=ink,stroke=gold,w=1.2)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
const circle=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
const group=(t,body)=>'<g transform="'+t+'">'+body+'</g>';
function serpent(i,f,dark){
 const neck='M0 32 C-25 4 -10 -35 17 -45 Q40 -53 17 -75';
 const angle=-80+16*i+Math.sin(i*2+f)*4;
 const jaw=dark?3:10+Math.sin(f+i)*6;
 const eye=dark?path('M17 -80 q5 5 10 0','none'):circle(22,-81,3.5,'#ff500f')+circle(23,-81,1.7,'#fff3a6');
 return group('rotate('+angle+') scale('+(i%2?.88:1.06)+')',
   path(neck,'none',gold,13)+path(neck,'none',ink,10)+
   '<path d="'+neck+'" fill="none" stroke="'+clay+'" stroke-dasharray="2 4" stroke-width="4"/>'+
   path('M9 -78 Q6 -86 4 -91 L17 -87 Q27 -90 38 -79 L37 -74 L21 -75 L12 -69Z')+
   path('M32 -75l2 5 2 -5',gold)+eye+
   group('rotate('+jaw+' 14 -72)',path('M11 -72 L36 -72 Q29 -65 14 -65Z')+
     path('M30 -73 L43 -73 L48 -76 L45 -72 L48 -70 L41 -71Z','#ec5825','none')));
}
// A fan of visible heads stands for the monster's many voices. Frame changes
// articulate the jaws and necks. The eyes close throughout the attack opening.
export function typhonPortrait(frame){
 const dark=frame===8,f=dark?0:frame*Math.PI/4;
 const wing=repeat(8,i=>group('rotate('+(i*7-23)+')',
    path('M3 0 Q49 -36 100 -23 Q84 -2 3 7Z',i%2?red:ink)+path('M13 2 Q56 -15 91 -19','none')));
 const coil='M0 -19 C46 47 120 -23 78 -31 C51 -36 39 2 95 5 Q53 24 24 3 Q-7 -18 0 -19';
 const tail=path(coil,'none',gold,18)+path(coil,'none',ink,15)+
   '<path d="'+coil+'" stroke="'+clay+'" stroke-width="9" stroke-dasharray="2 4" fill="none"/>';
 const torso=path('M-43 -24Q-57 -21 -86 -47 L-81 -57 L-47 -42 Q-28 -53 -15 -49 L-12 -62 L9 -62 L13 -49 Q34 -45 44 -32 L75 -52 L82 -43 Q55 -4 29 -15 L17 10 L26 27 Q-2 41 -30 25 L-19 10 L-28 -20Z')+
 path('M-21 -37 Q-20 -20 -3 -25 M2 -25Q20 -20 21 -37M0 -37L0 6 M-12 -18l9 5m15 -5 -9 5 M-15 -8l12 5m12 -5 -6 5','none',clay,1.7)+
 path('M-21 9Q0 16 20 9L25 20Q2 29 -26 20Z',red)+repeat(7,i=>circle(-18+i*6,16+Math.sin(i*.52)*2,1.7,gold))+
 path('M-16 -54Q-31 -58 -22 -80Q-16 -97 6 -91Q18 -90 17 -78L24 -69L18 -68L22 -62L18 -62Q24 -50 12 -39L5 -50L-9 -58Z')+
 path('M-23 -77Q0 -74 15 -86M6 -58l9 12M11 -59l6 7M15 -59l5 4','none',clay,1.8)+
 path('M5 -74Q12 -80 16 -75Q12 -70 5 -74Z',dark?ink:gold)+circle(12,-75,1.6,red)+
 repeat(6,i=>circle(-19+5*i,-80-4*Math.sin(i*.6),2,clay))+
 repeat(2,i=>group('scale('+(i?-1:1)+' 1)',path('M73 -49L73 -61L80 -57L84 -68L86 -57L92 -63L90 -54L98 -55L82 -42Z')));
 return paper('-154 -210 308 264',group('translate(0 -22)',wing+group('scale(-1 1)',wing))+
   group('translate(0 -80)',repeat(11,i=>serpent(i,f,dark)))+
   group('translate(0 36)',tail+group('scale(-1 1)',tail))+group('rotate('+(dark?9:Math.sin(f)*2)+')',torso));
}

const blossom=repeat(6,i=>group('rotate('+60*i+')',path('M0 0 Q-20 -10 0 -31 Q20 -10 0 0Z','#ffeacd',ink,1.6)))+circle(0,0,8,red);
const wheel=repeat(8,i=>group('rotate('+45*i+')',path('M0 0V-28','none',gold,4)))+
 '<circle r="27" fill="none" stroke="'+gold+'" stroke-width="5"/>'+circle(0,0,5,red);
const hoof=path('M-17 20 C-50 -46 48 -46 17 20 L8 20 C35 -29 -35 -29 -8 20Z',gold,ink,2);
const flame=path('M0 28Q-24 16 -13 -8L-6 1 Q6 -9 1 -33Q32 -2 12 21Z','#ed572a',ink,2)+path('M0 25Q-12 14 3 -6Q14 15 0 25Z','#ffe78c');
const shade=path('M-30 27 Q-16 14 -20 -6 Q-26 -31 3 -30Q31 -28 19 -4 Q16 16 32 25L14 21L19 32L-1 25L-10 30L-15 21Z',ink,'#c095b0',2)+path('M-13 -13L-4 -8L-9 -7Z M13 -13L4 -8L9 -7Z',gold);
const ear=path('M-5 30L4 -26','none',ink,3)+repeat(5,i=>group('translate('+(i-3)+' '+(13-i*8)+')',path('M0 0Q-13 0 -14 -12Q-6 -12 0 0 M0 0Q13 -2 14 -12Q4 -10 0 0',gold,ink)));
export function hymnArt(scene){
 const root=new T.Group();scene.add(root);
 const images=new Map();
 function make(shape,size,order=3){
   if(!images.has(shape)){
     const tex=new T.TextureLoader().load(paper('-42 -36 84 72',shape));tex.colorSpace=T.SRGBColorSpace;
     images.set(shape,tex);
   }
   const m=new T.SpriteMaterial({map:images.get(shape),transparent:true,depthTest:false,depthWrite:false});
   const o=new T.Sprite(m);o.renderOrder=order;o.scale.set(size*7/6,size,1);root.add(o);return o;
 }
 const clues=[blossom,wheel,hoof].map(art=>make(circle(0,0,35,ink)+art,1.8));
 const bolt=make(path('M11 -34L-16 4L-4 4L-12 33L17 -7L5 -7Z',gold,ink,2),4);
 const lamp=make(flame,1.6),dark=[make(shade,3),make(shade,3)];
 const beads=Array.from({length:11},()=>make(circle(0,0,15,gold),.66));
 const field=Array.from({length:29},(_,i)=>make(i%4?ear:blossom,1.6,1));
 const place=(o,x,z,y)=>{o.position.set(x,height(x,z)+y,z);o.visible=true;};
 return (s,still)=>{
   root.visible=s.chapter===7&&!s.conversation&&!s.encounter&&!s.deeds.thread;
   if(!root.visible)return;
   for(const o of root.children)o.visible=false;
   const d=s.deeds,t=s.clock,p=traces[d.traces];
   if(t-d.arrived<.7){
     const a=(t-d.arrived)/.7;
     place(bolt,s.x,s.z,still?4.5:6-4*a);bolt.material.opacity=1-a;
   }
   const search=s.beat===1&&d.glimmer>t;
   if(search&&p){
     place(clues[d.traces],p.x,p.z,1.1);
     if(Math.hypot(p.x-s.x,p.z-s.z)<20)beads.forEach((o,i)=>{
       const u=(i+(still?.5:t*2%1))/beads.length;
       place(o,s.x+(p.x-s.x)*u,s.z+(p.z-s.z)*u,.28);
     });
   }
   if(d.flame>t||search){
     place(lamp,s.x+.94*Math.cos(s.angle)*s.facing,s.z-.94*Math.sin(s.angle)*s.facing,2);
     lamp.material.rotation=still?0:.08*Math.sin(t*12);
   }
   if(crossing(s))shadows(t).forEach((p,i)=>place(dark[i],p.x,p.z,1.1));
   const age=t-d.flower;
   if(d.harvest)field.forEach((o,i)=>{
     const a=i*2.4,r=1.55+Math.sqrt(i)*.81;
     const pulse=age<2.4&&!still;
     const x=(pulse?d.flowerX:places.field.x)+r*Math.cos(a),z=(pulse?d.flowerZ:places.field.z)+r*Math.sin(a);
     if(!pulse&&(z<17||Math.hypot(x-s.x,z-s.z)<1.3))return;
     if(pulse&&Math.hypot(x-s.x,z-s.z)<1.5)return;
     const h=pulse?Math.min(1,Math.max(0,age*2-r*.21)):1;
     if(h>0){place(o,x,z,.7*h);o.scale.set(1.9*h,1.63*h,1);o.material.rotation=still?0:.09*Math.cos(t*2+i);}
   });
 };
}
