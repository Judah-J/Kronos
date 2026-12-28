import * as T from './vendor/three.module.min.js';
import {lead,appearance} from './figures.js?v=20261228-guardian1';
import {paint} from './road-art.js?v=20261228-guardian1';

const gold=0xffcf75,ivory=0xffedbe,night=0x281e22,red=0xbc4e2b,teal=0x468383;
const step=1.62;
const floorPalettes=[
 ['#747847','#d4b576','#cc996b','#793f2b'],['#173c42','#458886','#468e8c','#192e38'],
 ['#2b262a','#896149','#906b51','#472e27'],['#152029','#485363','#485765','#2c2831']
];
function floorTexture(palette){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1536;
 const c=canvas.getContext('2d'),[field,sand,tile,border]=palette;
 c.translate(768,768);c.scale(32,32);
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 rect(-24,-24,48,48,field);
 for(const z of [-24,8.2])for(let i=0;i<9;i++){
   rect(-24,z+i*1.85,48,1.32,border);
   rect(-24,z+i*1.85+.21,48,1.12,tile);
 }
 rect(-10.2,-7.6,20.4,15.2,border);rect(-9.9,-7.3,19.8,14.6,sand);
 if(palette===floorPalettes[0]){
   for(let j=0;j<5;j++){
     c.strokeStyle=j%2?'#d4b576':'#f0d79d';c.lineWidth=.06;
     c.beginPath();c.ellipse(0,0,9-j*.36,6-j*.32,0,0,Math.PI*2);c.stroke();
   }
   for(let n=0;n<32;n++){
     c.rotate(Math.PI/16);c.fillStyle='#ba9558';c.beginPath();c.moveTo(0,-3.65);c.quadraticCurveTo(.51,-1.7,0,-.56);c.quadraticCurveTo(-.51,-1.7,0,-3.65);c.fill();
   }
 }else for(let i=0;i<11;i++)for(let j=0;j<7;j++)if((i+j)%2)rect((i-5.5)*step,(j-3.5)*step,step,step,tile);
 for(const z of [-7.6,6.4]){
   rect(-10.2,z,20.4,1.18,border);
   for(let j=-10;j<10;j++){
     c.beginPath();c.strokeStyle='#e4b376';c.lineWidth=.105;
     c.moveTo(j,z+.9);c.lineTo(j+.87,z+.9);c.lineTo(j+.87,z+.29);c.lineTo(j+.25,z+.29);c.lineTo(j+.25,z+.6);c.lineTo(j+.55,z+.6);c.stroke();
   }
 }
 let seed=91;
 for(let n=0;n<47000;n++){
   seed=seed*16807%2147483647;const x=seed%4800/100-24;
   seed=seed*16807%2147483647;rect(x,seed%4800/100-24,.035+seed%14*.008,.052,seed%2?'#361d1918':'#ffeabd21');
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;return map;
}
const glyphs=new Map();
function badge(str){
 if(glyphs.has(str))return glyphs.get(str);
 const canvas=document.createElement('canvas');canvas.width=240;canvas.height=64;
 const c=canvas.getContext('2d');c.fillStyle='#241a1b';c.fillRect(0,0,240,64);
 c.strokeStyle='#f2bf73';c.lineWidth=5;c.strokeRect(0,0,240,64);
 c.textAlign='center';c.font='bold 40px Georgia';c.fillStyle='#ffdeb2';c.fillText(str,120,45,223);
 const tx=new T.CanvasTexture(canvas);tx.colorSpace=T.SRGBColorSpace;glyphs.set(str,tx);return tx;
}
// Reuse the island's renderer and figure cache. Each frame updates a bounded pool of paper props.
export function stadium(renderer,tex){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-12,12,8,-8,.1,90);
 cam.position.set(0,28,20);cam.lookAt(0,.85,0);cam.updateMatrixWorld();
 const floors=[],pool={sprite:[],disc:[],plane:[],ring:[]},counts={};
 const geo={disc:new T.CircleGeometry(1,40),plane:new T.PlaneGeometry(1,1),ring:new T.RingGeometry(.961,1,64)};
 function batch(kind){
   const list=pool[kind],index=counts[kind]++;
   if(!list[index]){
     const obj=kind==='sprite'?new T.Sprite(new T.SpriteMaterial({alphaTest:.06,depthWrite:false})):new T.Mesh(geo[kind],new T.MeshBasicMaterial({transparent:true,depthWrite:false}));
     scene.add(obj);list.push(obj);
   }
   const obj=list[index];obj.visible=true;obj.material.opacity=1;obj.material.color.set(0xffffff);return obj;
 }
 function floor(kind,x,z,w,h,col,opacity=1,layer=2){
   const o=batch(kind);o.position.set(x,.01*layer,z);o.rotation.x=-Math.PI/2;
   o.scale.set(w,h,1);o.material.color.set(col);o.material.opacity=opacity;o.renderOrder=layer;
   return o;
 }
 function art(map,x,z,h,w=h,lift=0,alpha=1){
   const o=batch('sprite');o.center.set(.5,.065);o.position.set(x,.06+lift,z);
   o.material.map=typeof map==='string'?paint(map):map;o.material.rotation=0;
   o.material.opacity=alpha;o.scale.set(w,h,1);o.renderOrder=['arrow','motif','bow','coal'].includes(map)?15:10+z*.2+lift*.12;return o;
 }
 // Separate the cast from scenery while keeping held tools and sights on top.
 function figure(map,x,z,h,w,lift=0,alpha=1){
   const actor=art(map,x,z,h,w,lift,alpha);
   actor.renderOrder=14+z*.055+lift*.04;
   return actor;
 }
 const shadow=(x,z,w)=>floor('disc',x,z,w,w*.4,night,.29,4);
 const ring=(x,z,r,c)=>floor('ring',x,z,r,r,c,.94,5);
 const tag=(label,x,z,h)=>{art(badge(label),x,z,.61,2.29,h).renderOrder=19;};
 let old=null,pos={x:0,z:0},room=-1;
 function render(m,s,dt){
   const el=renderer.domElement,w=el.clientWidth,h=el.clientHeight;
   if(!h||!w)return;
   if(Math.abs(el.width-w*renderer.getPixelRatio())>1||Math.abs(el.height-h*renderer.getPixelRatio())>1)renderer.setSize(w,h,false);
   const span=Math.max(20.7,17.8*w/h);
   cam.left=-span/2;cam.right=span/2;cam.top=span*h/w/2;cam.bottom=-cam.top;cam.updateProjectionMatrix();
   const tiles=m.kind==='tiles',style=tiles?(m.q===3?3:m.water?1:2):m.i===7?1:0;
   scene.background=new T.Color(floorPalettes[style][0]);
   for(const k in pool)counts[k]=0;
   // The tiled backdrop has its own material so flat shapes never inherit its texture.
   if(!floors[style]){
     const mat=new T.MeshBasicMaterial({map:floorTexture(floorPalettes[style])});
     const ground=new T.Mesh(geo.plane,mat);ground.rotation.x=-Math.PI/2;ground.scale.set(48,48,1);scene.add(ground);floors[style]=ground;
   }
   floors.forEach((p,j)=>p.visible=j===style);
   for(const x of [-9.5,9.5])for(const z of [-7.2,7.9]){
     shadow(x,z,.8);art(tiles?'lit':'pennant',x,z,2.6);
   }
   for(const side of [-1,1]){
     for(let j=-3;j<=3;j++){
       const x=side*(11.3+.7*Math.cos(j*1.86)),z=j*2.46;
       shadow(x,z,1.18);
       if(tiles){
         art(j%2?'pillar':'urn',x,z,j%2?3.45:2.28);
         art('herb',x+side*.8,z+.52,1.16);
       }else if(m.i===7)art('wave',x,z,1.7);
       else{
         art(tex('old-olive',side>0),x+side*1.48,z,4.5,5.25);
         art(j%2?'pennant':'urn',x,z,2.63);
       }
     }
     for(let j=0;j<7;j++)if(!tiles&&m.i!==7){
       const x=side*(14.7+.75*(j%2)),z=-6+j*2.2;
       art('pillar',x,z,3.87);
     }
   }
   for(let j=-5;j<=5;j++){
     const x=1.68*j;
     if(tiles){
       if(j%2)art(j===-5||j===5?'lit':'jar',x,-8.7,2);
       continue;
     }
     for(const z of [-8.6,10.9]){
       shadow(x,z,.54);
       figure(tex(['baker','weaver','herald','watchman','reaper'][Math.abs(j+(z<0?2:0))%5],j>0),x,z,2+.09*Math.sin(m.time*4+j),1.8);
     }
   }
   const hero=appearance(lead(s),s);
   function athlete(name,x,z,left,moving,h=2.68,lift=0){
     const frame=moving?'-step-'+Math.floor(m.time*9)%8:'';
     shadow(x,z,h*.32);
     return figure(tex(name+frame,left),x,z,h,h*.81,lift);
   }
   if(tiles){
     const X=u=>(u-5)*step,Z=v=>(v-3)*step;
     for(let y=0;y<7;y++)for(let x=0;x<11;x++){
       const px=X(x),pz=Z(y),ch=m.map[y][x];
       if(ch==='#'){shadow(px,pz,.84);art(((x+y)%3||m.q===1)?'pillar':'rock',px,pz,m.q===1?1.84:1.65,1.67);}
       if(ch===' '||ch==='~'){
         floor('plane',px,pz,step+.02,step+.02,ch==='~'&&m.flip?teal:night);
         if(ch==='~'&&m.flip)art('wave',px,pz,.94+.1*Math.sin(y+m.time*3));
       }
       if(ch==='=')for(let n=-2;n<=2;n++)floor('plane',px+n*.31,pz,.26,1.52,0xdaa365);
     }
     for(const b of m.objects){
       const x=X(b.x),z=Z(b.y);
       if(b.done&&b.icon!=='gear')continue;
       const name=({relic:'prize',rock:'rock',grass:'herb',air:'wave',wind:'arrow',lever:'plank',gear:'motif',low:'jar',mid:'jar',high:'jar',fire:'lit'})[b.icon];
       shadow(x,z,.58);
       if(b.icon==='shade'){figure(tex(b.name==='Sailor'?'ferryman':b.name.toLowerCase()),x,z,1.95,1.62,.12,.91);tag(b.name,x,z,2.14);}
       else if(b.icon==='gear'){
         art(name,x,z,1.5);
         const sym='↑→↓←';tag(b.done?'Set':sym[b.angle]+'  ↦  '+sym[b.need],x,z,1.65);
       }else if(m.q===8){
         const h=({low:1.02,mid:1.44,high:1.91})[b.icon];
         art(name,x,z,h);tag(b.icon,x,z,h+.14);
       }else{
         art(name,x,z,1.37,1.37,.15+.12*Math.sin(m.time*3)).material.rotation=b.icon==='wind'?-Math.PI/2:b.icon==='lever'&&m.flip?Math.PI/2:0;
       }
       ring(x,z,.68,b.done?teal:gold);
     }
     const open=m.points===m.goal;
     ring(X(10),0,.82,open?gold:red);
     art(open?'arrow':'gate',X(10),0,1.86).material.rotation=open?-Math.PI/2:0;
     for(const b of m.enemies)if(!b.down){
       const x=X(b.x),z=Z(b.y);shadow(x,z,.91);
       if(b.icon==='bull')figure('bull',x,z,1.9,2.67);
       else if(b.icon==='serpent')figure('serpent',x,z,2.34,2.52);
       else athlete('watchman',x,z,m.x<b.x,true);
       if(b.charge)for(let j=1;j<4;j++)ring(x+b.charge[0]*j,z+b.charge[1]*j,.42,red);
       ring(x,z,.88,m.pulse>0?teal:red);
     }
     if(m.shot)art('coal',X(m.shot.x),Z(m.shot.y),1.05,1.05,.72).material.color.set(m.shot.reflected?teal:red);
     if(m.blaze)art('lit',X(m.blaze.x),Z(m.blaze.y),2);
     if(m.rock)art('rock',X(m.rock.x),Z(m.rock.y),1.34);
     if(m!==old||room!==m.room){pos={x:X(m.x),z:Z(m.y)};room=m.room;old=m;}
     const dx=X(m.x)-pos.x,dz=Z(m.y)-pos.z,speed=1-Math.exp(-dt*22);
     pos.x+=dx*speed;pos.z+=dz*speed;
     ring(pos.x,pos.z,.7,ivory);
     athlete(hero,pos.x,pos.z,m.dx<0,Math.hypot(dx,dz)>.03||m.hit>0,2.14,Math.min(.68,Math.abs(dx)*.35));
     if(m.hit>0)ring(pos.x,pos.z,2.14,red);
   }else if(m.kind==='race'){
     for(let j=-2;j<=2;j++)floor('plane',j*3.06,0,.051,12.7,ivory,.54);
     for(let j=0;j<8;j++)for(const side of [-1,1]){
       const z=(m.dist+j*2)%16-8;
       art(m.i===7?'wave':'herb',side*7.7,z,1.05);
     }
     for(const p of m.track){
       const z=m.z+p.dist*-1+m.dist;
       if(z< -7.6||z>7||p.used)continue;
       if(p.gold){
         ring(p.x,z,1.26,gold);
         for(const dx of [-1.36,1.36])art('pennant',p.x+dx,z,1.5);
         art('prize',p.x,z,1,.93,.5);
       }else{shadow(p.x,z,1.37);art(m.i===7?'rock':'hurdle',p.x,z,1.43,2.78);}
     }
     if(m.dist>m.finish-12)floor('plane',0,m.z+m.dist-m.finish,12,.21,ivory);
     const racer=(x,z,player)=>{
       if(z< -8||z>8)return;
       if(m.i===7)art('boat',x,z,2.28,2.86);
       else if(m.i===6){
         figure(tex('animal-horse-'+Math.floor(m.time*9)%6),x+.49,z,1.98,2.68);
         athlete(player?hero:'watchman',x-.57,z,false,true,1.94,.4);
         art('motif',x-.91,z+.25,1.12);
       }else athlete(player?hero:'watchman',x,z,false,true,2.33,player?m.lift:0);
       ring(x,z,1.12,player?ivory:red);
     };
     if(!m.practice)racer(2.3+Math.sin(m.time)*1.6,m.z+m.dist-m.theirs,false);
     racer(m.x,m.z,true);
   }else if(m.kind==='duel'){
     floor('disc',0,0,5.35,5.35,0x975538,.84);ring(0,0,5.35,ivory);ring(0,0,4.92,gold);ring(0,0,1.43,gold);
     const b=m.foe;
     if(m.wind)for(let j=1;j<=6;j++)ring(b.x+j*.54*m.wind.x,b.z+j*.54*m.wind.z,.37,0xfa3121);
     athlete('watchman',b.x,b.z,m.face>0,m.stun<=0&&!m.wind,2.88);
     ring(b.x,b.z,1,m.stun>0?teal:red);
     athlete(hero,m.x,m.z,m.face<0,m.moving||m.punch>0,2.86).material.rotation=m.punch>0?-.34*m.face:0;
     ring(m.x,m.z,.97,ivory);
     if(m.guard>0)art('motif',m.x+m.face*.5,m.z+.34,1.84,1.84,.62);
     if(m.punch>0)ring(m.x,m.z,2.2,gold);
   }else if(m.kind==='aim'){
     for(let j=-3;j<=3;j++)art('herb',j*2.5,-5.9,1.54);
     shadow(m.target,-3.4,1.39);art('motif',m.target,-3.4,3.05);
     const ret=art('sight',m.aim,-3.34,2.11,2.11,.43);ret.renderOrder=16;
     for(let j=1;j<9;j++)floor('disc',m.aim*j/9,5-8.4*j/9,.082,.082,night);
     athlete(hero,0,5,m.aim<0,m.held,3.2);art('bow',m.aim<0?-1:1,5.2,1.8,1.8,.65);
     if(m.shot){
       const b=m.shot,f=b.time/b.duration;
       art('arrow',f*b.aim,5-8.4*f,1.6,.8,1+4*f*(1-f)).material.rotation=-Math.atan2(b.aim,8.4);
     }
   }else{
     for(let j=1;j<6;j++){
       floor('plane',-6.4+2.54*j,.1,.065,8.5,ivory);
       tag(j*10+' m',-6.4+2.54*j,5,.06);
     }
     for(let j=0;j<7;j++)art('herb',-8+j*2.64,-5.5,1.76);
     const x=-6.4-(m.i===4&&m.held?1-m.power:0);
     athlete(hero,x,2,false,m.held,3.14);
     const b=m.shot,f=b?b.time/b.duration:0,arc=b?5.7*Math.sin(b.tilt*Math.PI/180)*b.power:0;
     const px=x+(b?b.range*.254*f:1);
     if(b)shadow(px,2,.52);
     art(m.i===4?'arrow':'motif',px,2.22,m.i===4?2.9:1.25,m.i===4?.95:1.25,1.75*(1-f)+4*arc*f*(1-f)).material.rotation=b?-.5*Math.PI+Math.atan2(arc*(1-2*f),4):m.tilt*Math.PI/180-Math.PI/2;
     if(!b)for(let j=1;j<=7;j++)art('prize',x+j*.54*Math.cos(m.tilt*Math.PI/180),2,.23,.23,2+j*.54*Math.sin(m.tilt*Math.PI/180));
   }
   for(const k in pool)for(let n=counts[k];n<pool[k].length;n++)pool[k][n].visible=false;
   renderer.render(scene,cam);
 }
 function unproject(clientX,clientY){
   const rect=renderer.domElement.getBoundingClientRect();
   return [(clientX-rect.left-rect.width/2)*(cam.right-cam.left)/rect.width,(clientY-rect.top-rect.height/2)*(cam.top-cam.bottom)/rect.height];
 }
 return {render,unproject};
}
