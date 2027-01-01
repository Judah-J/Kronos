import {seaPortrait} from './dragon.js?v=20270101-saddle1';
import * as T from './vendor/three.module.min.js';
import {height,distance,places} from './island.js?v=20270101-saddle1';
import {landmarks,mounted} from './legends.js?v=20270101-saddle1';

const ink='#291c1a',clay='#ca6740',gold='#ffcf82';
const carvings={
 temple:'M5 36L50 8L95 36H5ZM16 39H84V90H16ZM37 89V58Q50 37 63 58V89ZM7 90H93V96H7ZM23 45V83M77 45V83M42 27L50 20L58 27L50 32Z',
 games:'M46 94V15H53V94ZM15 22H85L75 65L50 55L25 65ZM50 48Q32 41 38 29M50 48Q68 41 62 29',
 fire:'M52 94Q1 92 27 38L35 57Q55 43 40 5Q74 24 66 54L78 39Q97 83 52 94ZM50 88Q33 78 53 56Q74 79 50 88Z',
 star:'M50 10L59 42L88 50L59 58L50 90L41 58L12 50L41 42Z',
 merchant:'M9 68H89L80 87H25ZM49 67V8L89 60H53ZM45 18L15 60H45Z',
 islet:'M3 85L26 49L43 61L68 25L97 85ZM54 80L69 48L83 80ZM5 91H96',
 cave:'M2 89L11 48L33 27L70 35L91 52L99 89ZM31 89Q50 19 69 89Z',
 camp:'M9 88L49 23L93 88ZM41 9L58 36M62 9L42 36M33 88L49 50L63 88',
 hoard:'M15 33H85V87H15ZM16 50H85M26 34V87M74 34V87M43 44H57V63H43Z',
 surf:'M2 75Q52 88 42 62Q19 8 85 40Q42 49 98 85H2Z',
 cart:'M8 30L87 37L76 59H23ZM18 68A23 23 0 1 0 64 68A23 23 0 1 0 18 68ZM41 45V91M18 68H64'
};
export function legendArt(scene,person,tex,clickables,card){
 const sprites=[],materials={};
 const surface=document.createElement('canvas');surface.width=480;surface.height=360;
 const sea=surface.getContext('2d'),scales=new T.CanvasTexture(surface);
 scales.colorSpace=T.SRGBColorSpace;scales.generateMipmaps=false;scales.minFilter=T.LinearFilter;
 const beast=person(places.dragon.x,places.dragon.z,'animal-horse-0',7);
 beast.material.map=scales;beast.scale.x=9.33;beast.center.y=.09;
 beast.userData.target={kind:'place',id:'dragon'};clickables.push(beast);
 let lastFrame=-1;
 function art(id){
   if(id==='wolf'||id==='horse')return tex('animal-'+id+'-0');
   if(materials[id])return materials[id];
   const door=id.startsWith('temple'),m=Number(id.at(-1));
   const signs=['M29 30q6 -6 12 0t12 0t12 0','M33 30h31v-6H41v3h12','M39 31l5-8 6 8 6-8 6 8','M40 30q10-13 20 0q-10 6-20 0','M32 27h26q8 0 4-5M38 31h13','M38 25l6 6 6-8 6 8 6-6'];
   const facade='<path fill="#46281e" stroke="#2e1e19" d="M5 93L5 83H12L16 38L8 34V29L50 6L93 29V36L85 39L88 84H95V94Z"/>'+
     '<path fill="#d79556" stroke="#281d1c" d="M2 90H98V96H2ZM8 83H92V89H8ZM14 42H30L32 82H12ZM16 36H33V42H12ZM67 36H86V42H67ZM70 42H85L88 82H69ZM4 34V28L50 4L96 28V34ZM16 29L50 11L84 29Z" fill-rule="evenodd"/>'+
     '<path fill="#201818" stroke="#e4ad69" d="M36 82V48H64V82M10 37H90M17 46V79M23 46V79M74 46V79M80 46V79M34 44H66"/>'+
     '<path d="'+signs[m]+'" fill="none" stroke="#ffd48d" stroke-width="1.7"/><path d="M41 79H59M43 75H57M45 71H55" stroke="#b67849" stroke-width="2"/>';
   const image='<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 100 100">'+(door?facade:'<path d="'+carvings[id]+'" fill="'+(id==='fire'||id==='star'?clay:ink)+'" stroke="'+gold+'" fill-rule="evenodd" stroke-width="2.6" stroke-linejoin="round"/>')+'</svg>';
   const map=new T.TextureLoader().load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(image));
   map.colorSpace=T.SRGBColorSpace;materials[id]=map;return map;
 }
 const steed=card(0,0,'animal-horse-0',3.2),cart=card(0,0,'animal-horse-0',2.4);
 steed.renderOrder=1.9;
 steed.material.depthTest=false;
 cart.material.map=art('cart');
 const allies=Array.from({length:3},()=>person(0,0,'watchman',2.6));
 const leaves=Array.from({length:5},()=>card(0,0,'old-olive',3.6));
 return (s,hero,time)=>{
   const spot=places.dragon;
   beast.visible=!!(s.aboard&&!s.conversation&&!s.encounter&&distance(spot,s)<35&&!s.deeds.isles.dragon&&s.chapter<=4&&!(s.chapter===4&&s.beat>0));
   if(beast.visible&&lastFrame!==Math.floor(time*24)){
     beast.position.set(spot.x+.54*Math.sin(time),.08,spot.z+.35*Math.cos(time*.9));
     seaPortrait(sea,time);scales.needsUpdate=true;lastFrame=Math.floor(time*24);
   }
   const d=s.deeds.legends;
   if(!d)return;
   const near=landmarks(s).filter(p=>p.id!=='sail'&&!p.id.startsWith('r')&&(!d.outing||!p.id.startsWith('e'))&&p.id!==d.outing?.id&&p.id!=='t3'&&distance(p,s)<32&&!(p.id==='stable'&&d.gear.horse)&&!s.encounter&&!s.conversation);
   for(const o of sprites)o.visible=false;
   near.forEach((p,i)=>{
     if(!sprites[i]){const m=card(0,0,'animal-horse-0',3);sprites.push(m);clickables.push(m);}
     const o=sprites[i],h=p.art==='star'?1.05:p.water?4:p.art==='wolf'?2.2:3;
     o.userData.target=p;o.visible=true;o.material.map=art(p.art);o.scale.set(h*(['wolf','horse'].includes(p.art)?1.5:1),h,1);
     o.position.set(p.x,p.water?.26+.12*Math.sin(time*2):height(p.x,p.z)+.07,p.z);
     o.material.rotation=p.art==='fire'?.09*Math.sin(time*7):0;
     o.material.color.set(p.id.startsWith('t')&&d.seals[p.id[1]]?0xa9f3d6:0xffffff);
   });
   steed.visible=!!mounted(s);cart.visible=steed.visible&&d.ride==='cart';
   if(steed.visible){
     const frame=s.moving?Math.floor(s.anim*10)%4:0;
     steed.material.map=tex('animal-horse-'+frame,s.facing<0);steed.scale.x=4.8;
     steed.position.copy(hero.position);
     if(cart.visible){
       steed.position.x+=s.facing*2.3*Math.cos(s.angle);steed.position.z-=s.facing*2.3*Math.sin(s.angle);
       cart.position.copy(hero.position);cart.renderOrder=4;
       hero.position.y+=.7;hero.scale.y=2.9;
     }else{
       // Anchor the rider's hip to the saddle in the camera-facing paper plane.
       const beat=s.moving?s.anim*5*Math.PI:time*2;
       steed.position.y+=s.moving?.055*Math.abs(Math.sin(beat)):0;
       hero.position.y=steed.position.y;
       hero.center.y=.035-.814/3.55;
       hero.scale.y=3.55;
       hero.material.rotation=s.facing*(s.moving?-.035+.023*Math.cos(beat):.009*Math.sin(beat));
     }
   }
   allies.forEach((o,i)=>{
     o.visible=d.allies>s.clock&&i<d.units&&!s.aboard&&!s.conversation;
     if(o.visible){
       const a=s.clock+i*2.1,x=s.x+2.3*Math.cos(a),z=s.z+2.3*Math.sin(a);
       o.position.set(x,height(x,z),z);o.material.opacity=.68;
       o.material.map=tex(s.actor==='hades'?'brother':'watchman',s.facing<0);
     }
   });
   leaves.forEach((o,i)=>{
     o.visible=d.leaves>s.clock&&!!d.grove;
     if(o.visible){
       const x=d.grove.x+4*Math.cos(i*1.257),z=d.grove.z+4*Math.sin(i*1.257);
       o.position.set(x,height(x,z),z);o.material.opacity=Math.min(.76,(d.leaves-s.clock)*.7);
     }
   });
 };
}
