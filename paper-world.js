import {parapet} from './cutouts.js?v=20261228-guardian1';
import * as T from './vendor/three.module.min.js';
import {plots,walls,indoors,palace,hallZ,columns,roomWalls,tables,roomSites,stair,feast,closedBronze,siege} from './districts.js?v=20261228-guardian1';
import {channel,widthAt,surface,lip,smooth} from './ridges.js?v=20261228-guardian1';
import {places,height,terrainHeight,docks,shore} from './island.js?v=20261228-guardian1';
import {Clay,courtyard} from './terrain.js?v=20261228-guardian1';
import {stationArt} from './work-art.js?v=20261228-guardian1';
import {appearance} from './figures.js?v=20261228-guardian1';

const ivory='#f8d497',umber='#59382c',ink='#2f2323',clay='#b65030',stone='#cca473',sea='#498789';
function clayModel(){
 const m=new Clay();m.collisionScale=1;m.solid=()=>{};return m;
}
function pot(m,x,y,z,s=1){
 m.ring(x,y,z,.25*s,.5*s,.78*s,12,clay);
 m.ring(x,y+.78*s,z,.5*s,.45*s,.2*s,12,ink);
 m.ring(x,y+.98*s,z,.45*s,.2*s,.22*s,12,clay);
 m.ring(x,y+1.2*s,z,.22*s,.32*s,.12*s,12,ink);
}
function column(m,x,y,z,h=4){
 m.box(x,y,z,.93,.22,.93,stone);
 m.ring(x,y+.22,z,.46,.34,h-.64,14,ivory);
 m.ring(x,y+h-.42,z,.38,.6,.22,12,stone);
 m.box(x,y+h-.2,z,1.17,.2,1.17,ivory);
}
function fret(m,x,y,z,n,unit=.6){
 m.box(x,y,z,n*unit,.48,.09,ink);
 for(let i=0;i<n;i++){
   const u=x+(i+.5-n*.5)*unit;
   m.box(u,y+.28,z+.055,unit*.8,.075,.04,ivory);
   m.box(u-unit*.34,y+.09,z+.055,.075,.19,.04,ivory);
   m.box(u-unit*.14,y+.09,z+.055,unit*.39,.065,.04,ivory);
 }
}
function panel(parent,texture,x,y,z,w,h){
 const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,transparent:true,side:T.DoubleSide,alphaTest:.15}));
 o.position.set(x,y,z);parent.add(o);return o;
}
function cord(parent,points,color=umber,width=.055){
 const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));
 const o=new T.Mesh(new T.TubeGeometry(path,20,width,5,false),new T.MeshBasicMaterial({color}));parent.add(o);return o;
}
function waterArt(scene){
 const g=new T.BufferGeometry(),pts=[],uv=[],tints=[],indices=[];
 // A continuous surface follows the cut in the ground, including the cascade.
 // A curved lip at the mouth fades to sea level instead of ending in a straight edge.
 const cols=16;
 for(let i=0;i<=450;i++){
   const z=i/5-20.8,w=Math.max(.02,widthAt(z)+.12);
   for(let j=0;j<=cols;j++){
     const k=j/cols,x=channel(z)+(2*k-1)*w;
     const exit=z>48?smooth((.018-shore(x,z)+.016*Math.cos(x*.85)+.01*Math.sin(2.4*x))/.052):0;
     const y=surface(z)+.08;
     pts.push(x,y-(y+.04)*exit,z);
     tints.push(1,1,1,1-smooth((exit-.01)/.93));
     uv.push(k,(z-4.85*smooth((-z-7.6)/1.3))/9);
     if(i&&j){
        const a=i*(cols+1)+j,b=a-cols-1;
        indices.push(b-1,b,a-1,a-1,b,a);
     }
   }
 }
 g.setAttribute('color',new T.Float32BufferAttribute(tints,4));
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);
 const c=document.createElement('canvas');c.width=512;c.height=384;
 const ctx=c.getContext('2d');
 ctx.fillStyle='#367979';ctx.fillRect(0,0,512,384);
 for(let i=0;i<43;i++){
   const x=12*i;
   ctx.beginPath();ctx.moveTo(x,0);ctx.bezierCurveTo(x+25,135,x-25,235,x,384);
   ctx.lineWidth=i%3===0?12:6;ctx.strokeStyle=i%2?'#55968a':'#418882';ctx.stroke();
   for(let j=0;j<3;j++){
     const y=16+(i*153+j*97)%321;
     ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x-6,y+23,x+2,y+45);
     ctx.lineWidth=i%7===0?2.1:1;ctx.strokeStyle=i%5?'#88b9a3':'#e5e2bc';ctx.stroke();
   }
 }
 for(const x of [0,512]){
   ctx.lineWidth=13;ctx.strokeStyle='#abc6a2';ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,384);ctx.stroke();
 }
 const tex=new T.CanvasTexture(c);tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;
 const river=new T.Mesh(g,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false}));
 river.renderOrder=-10;scene.add(river);
 // Draw scalloped foam on the water, with no second sheet crossing the drop.
 const sheet=clayModel();
 for(let j=0;j<22;j++){
   const x=channel(-7.3)-3.35+j*.312,z=-7.32+.12*Math.sin(j*4.5),y=surface(z)+.106;
   sheet.quad([x-.17,y,z],[x+.21,y,z-.04],[x+.25,y,z+.12],[x+.03,y,z+.22+.13*Math.sin(j)],new T.Color(j%3?'#efe3b7':'#c5d7b5'));
 }
 scene.add(sheet.finish());return tex;
}
// Cut-paper textiles are hung against existing walls or laid flat on the walking surface.
function dressCourt(parent){
 const loader=new T.TextureLoader(),gold='#f1ba6c',black='#291e20';
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const fabric=(body)=>{
   const src='<svg xmlns="http://www.w3.org/2000/svg" width="768" height="384" viewBox="0 0 400 200">'+body+'</svg>';
   const t=loader.load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(src));t.colorSpace=T.SRGBColorSpace;return t;
 };
 const border='<g fill="none" stroke="'+gold+'" stroke-width="3"><path d="M8 8H392V192H8Z"/>'+
   repeat(2,i=>'<g transform="translate(20 '+(i?186:14)+') scale(1 '+(i?-1:1)+')">'+repeat(12,j=>'<path transform="translate('+30*j+' 0)" d="M0 0h21v12H7V6h23v10"/>')+'</g>')+'</g>';
 const rosette='<g fill="'+gold+'">'+repeat(12,i=>'<path transform="rotate('+i*30+')" d="M0 -6Q-10-21 0-31Q10-21 0-6"/>')+'<circle r="5"/></g>';
 const sprig='<path fill="none" stroke="'+gold+'" stroke-width="3" d="M0 64V-52"/>'+repeat(5,i=>'<path fill="'+gold+'" transform="translate(0 '+(44-20*i)+')" d="M0 0Q-25 2-32-22Q-10-20 0 0Q10-20 32-22Q25 2 0 0"/>');
 const beasts='<g fill="'+black+'" stroke="'+gold+'" stroke-width="1.7"><path d="M27 132Q9 96 46 84Q67 79 91 90Q113 96 124 65L123 44 137 56 151 43 149 61 168 72 162 82 143 79Q149 113 122 126L146 149 156 150 158 156 139 156 108 129 88 121 67 119 51 129 37 150 49 154 47 158 24 158 34 132Z"/><path d="M52 124L79 148 94 152 90 156 73 156 42 132M113 125L102 150 115 154 110 158 89 158 98 124"/><path d="M43 91Q14 42 63 57Q77 64 65 73Q55 79 51 66" fill="none" stroke-width="4"/><path d="M117 100Q104 51 29 37L72 82Q91 104 117 100Z"/><path fill="none" d="M106 95L47 48M89 89L47 53M112 87L71 54M115 114Q138 92 139 67M40 110Q57 94 59 109Q57 118 47 111"/><circle cx="142" cy="67" r="2.8" fill="'+gold+'"/></g>';
 const mural=fabric('<path fill="#ae4d2c" d="M0 0H400V200H0Z"/><path fill="'+black+'" d="M0 0H400V34H0ZM0 166H400V200H0Z"/>'+border+beasts+'<g transform="translate(400 0) scale(-1 1)">'+beasts+'</g><g transform="translate(200 99)">'+sprig+'</g>');
 function rug(x,z,w,d,bg){
   const mat=fabric('<path fill="'+bg+'" d="M0 0H400V200H0Z"/>'+border+
     '<g fill="none" stroke="'+gold+'" stroke-width="2"><path d="M24 100L103 42 200 100 297 42 376 100 297 158 200 100 103 158Z"/></g>'+
     repeat(3,i=>'<g transform="translate('+(102+i*98)+' 100)"><circle fill="'+black+'" stroke="'+gold+'" stroke-width="4" r="41"/>'+rosette+'</g>'));
   const o=panel(parent,mat,x,1.037,z,w,d);o.rotation.x=-Math.PI/2;
   o.renderOrder=-8;o.material.depthWrite=false;
 }
 const shelf=clayModel();
 for(const x of [-28,28]){
   rug(x,249,10,5,x<0?'#934528':'#644057');
   rug(x,270,9,4.5,x<0?'#795031':'#2d5558');
   panel(parent,mural,x,2.62,240.58,10.6,3.01);
   for(const dx of [-4.75,4.75])column(shelf,x+dx,1,242.3,3.25);
   shelf.box(x,4.25,242.3,10.9,.4,.85,clay);fret(shelf,x,4.27,242.79,18);
 }
 // Tall vessels on the storage ledge, woven cushions on the family bench.
 for(let i=0;i<5;i++){
   shelf.box(-32+i*2,1,244,1.8,.46,1.4,umber);
   pot(shelf,-32+i*2,1.47,244,i%2?1.28:1.57);
   shelf.box(24.8+i*1.64,1.89,242.1,1.38,.23,1.22,i%2?'#68445a':'#2a5557');
 }
 const loom=fabric('<path d="M12 194V20H388V194M0 23H400" fill="none" stroke="#4a2920" stroke-width="14"/>'+
   repeat(36,i=>'<path stroke="#efd1a1" stroke-width="3" d="M'+(24+10*i)+' 25v145"/><circle fill="#53312a" r="4" cx="'+(24+i*10)+'" cy="170"/>')+
   '<g transform="translate(21 28) scale(.89 .59)"><path fill="#68445a" d="M0 0H400V200H0Z"/>'+border+repeat(5,i=>'<g transform="translate('+(56+72*i)+' 100)">'+rosette+'</g>')+'</g>');
 panel(parent,loom,31,2.8,244.5,5.6,3.6);
 const harvest=fabric('<g transform="translate(53 88)">'+repeat(5,i=>'<g transform="translate('+(i*73)+' 0) rotate('+(i-2)*7+')">'+sprig+'</g>')+'</g><path fill="#a64d26" stroke="#402423" stroke-width="6" d="M18 138H382L350 198H50Z"/><path stroke="#ffe4ac" stroke-width="4" d="M35 151H365M42 168H358"/>');
 panel(parent,harvest,-27,2.29,274.95,5.4,2.6);
 rug(0,234,11,5.5,'#92342d');
 for(const sign of [-1,1]){
   for(const x of [8.5,14.5]){
     panel(parent,mural,x*sign,2.62,240.6,5.7,2.85);
   }
   for(const z of [256.8,263.2]){
     const o=panel(parent,mural,sign*19.42,2.62,z,5.9,2.95);o.rotation.y=-sign*Math.PI/2;
   }

 }
 parent.add(shelf.finish());
}
// Painted paving. The motif has no collision and fades under attack warnings.
function pavement(){
 const c=document.createElement('canvas');c.width=c.height=1024;
 const g=c.getContext('2d');
 g.translate(512,512);
 g.fillStyle='#d7b887';g.fillRect(-512,-512,1024,1024);
 for(let i=-8;i<8;i++)for(let j=-8;j<8;j++){
   g.fillStyle=['#dbb886','#d9b689','#d5b482','#d4b181'][Math.abs(7*i+j*13+i*j)%4];
   g.fillRect(i*64+1,j*64+1,63,63);
 }
 g.strokeStyle='#764731';g.lineWidth=3;
 for(const r of [142,152,209,216,406,410]){g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke();}
 for(let i=0;i<24;i++){
   g.rotate(Math.PI/12);g.fillStyle=i%2?'#955537':'#774731';
   g.beginPath();g.moveTo(0,-21);g.quadraticCurveTo(-28,-74,0,-133);g.quadraticCurveTo(28,-74,0,-21);g.fill();
   g.beginPath();g.ellipse(0,-181,10,21,0,0,Math.PI*2);g.fill();
   for(let j=0;j<3;j++){
     g.rotate(Math.PI/36);g.beginPath();g.moveTo(0,-352);g.lineTo(-14,-400);g.lineTo(14,-400);g.fill();
   }
 }
 for(let i=0;i<4;i++){
   g.rotate(Math.PI/2);g.fillStyle='#5c3827';g.fillRect(-512,-512,1024,45);
   g.strokeStyle='#e2bc84';g.lineWidth=5;
   for(let j=0;j<16;j++){
     const x=-512+64*j;g.beginPath();g.moveTo(x,-475);g.lineTo(x,-503);g.lineTo(x+45,-503);
     g.lineTo(x+45,-484);g.lineTo(x+16,-484);g.lineTo(x+16,-493);g.lineTo(x+32,-493);g.stroke();
   }
 }
 for(let i=0;i<51000;i++){
   g.fillStyle=i%2?'#7f48241c':'#fae4be33';g.fillRect(Math.random()*1024-512,Math.random()*1024-512,2,2);
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const tile=new T.Mesh(new T.PlaneGeometry(30.48,30.48),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
 tile.rotation.x=-Math.PI/2;tile.position.set(0,1.025,260);tile.renderOrder=-8;return tile;
}
function furnishHomes(root,tex){
 const interiors=new Map();
 for(const [i,p] of plots.entries()){
   const room=new T.Group(),m=clayModel();
   root.add(room);interiors.set(p.id,room);
   fret(m,103,3.39,252.36,26);
   const flag=['#9f4428','#355459','#985537','#55694f'][i%4];
   for(const x of [98,108]){
     m.box(x,1.42,252.49,2.16,2.15,.094,flag);
     for(const y of [1.6,3.24])m.box(x,y,252.55,2.17,.12,.08,ivory);
     const symbol=({pen:'goat',mason:'moon',fisher:'ship'})[p.id];
     if(symbol==='goat')panel(room,tex('animal-goat-0'),x,2.49,252.59,1.8,1.2);
     else if(symbol==='moon'){
       for(let j=0;j<18;j++){
         const a=j*.19+1.37;m.box(x+.6*Math.cos(a),2.44+.59*Math.sin(a),252.6,.14,.15,.04,ivory);
       }
     }else if(symbol==='ship'){
       m.tri([x-.88,2.4,252.62],[x+.88,2.4,252.62],[x,1.98,252.62],new T.Color(ink));
       m.tri([x,2.45,252.63],[x+.62,2.45,252.63],[x+.02,3.12,252.63],new T.Color(ivory));
     }else panel(room,tex('vase.svg'),x,2.48,252.59,1.28,1.28);
   }
   if(p.station){
     const map=new T.TextureLoader().load(stationArt(p.station));map.colorSpace=T.SRGBColorSpace;
     room.userData.workshop=panel(room,map,103,3.57,254.4,4.45,4.45);
   }else if(['house','mill','fisher'].includes(p.id)){
     m.ring(103,2.16,255,1.3,.74,1.18,16,clay);
     m.box(103,2.13,256.18,1.17,.59,.1,ink);
     for(let j=0;j<4;j++)m.ring(102.6+j*.24,2.1,256.25,.14,.02,.34,7,'#feb245');
     m.ring(103,3.32,255,.53,.53,.78,12,umber);
   }else if(p.id==='nets'){
     for(let j=0;j<10;j++)cord(room,[[101,3.96-.17*j,254],[103,3.3-.17*j,254],[105,3.96-.17*j,254]],umber,.039);
     for(let j=0;j<8;j++)m.box(101+j*.55,2,254,.04,1.64,.05,umber);
   }else{
     for(let j=-1;j<=1;j++)pot(m,103+j,2.16,255,.94);
   }
   if(p.id==='pen')panel(room,tex('animal-sheep-0'),108,1.91,255,2.75,1.88);
   if(p.id==='mason'||p.id==='quarryStore')for(let j=0;j<4;j++)m.box(108,1+j*.54,255,3-j*.43,.52,1.82,stone);
   room.add(m.finish());
 }
 return interiors;
}

export function installDistricts(scene,tex,person,clickables){
 const fixed=clayModel(),fades=[],insideGroup=new T.Group();
 scene.add(insideGroup);
 const bind=(o,id)=>{o.userData.target={kind:'place',id};clickables.push(o);};
 const veil=(o,x,z,w,d,h)=>fades.push({o,x,z,w,d,h});
 plots.forEach((p,i)=>{
   const {walls,roof}=courtyard(i+1),y=height(p.x,p.z);
   for(const o of [walls,roof]){
     scene.add(o);o.position.set(p.x,y,p.z);o.scale.y=1.24;bind(o,p.id);veil(o,p.x,p.z,2.28,2,4);
   }
   const m=clayModel();
   if(['house','weavery','jars','boats','smith'].includes(p.id)){
     const style=p.id==='boats'||p.id==='weavery'?sea:clay;
     for(let k=0;k<10;k++){
       const x=p.x-1.35+.27*k;
       m.quad([x,y+2.75,p.z+.73],[x+.274,y+2.75,p.z+.73],[x+.274,y+2.3,p.z+2.07],[x,y+2.3,p.z+2.07],new T.Color(k%2?style:ivory));
       m.tri([x,y+2.31,p.z+2.07],[x+.27,y+2.31,p.z+2.07],[x+.14,y+2.09,p.z+2.07],new T.Color(k%2?style:ivory));
     }
     for(const k of [-1,1])m.ring(p.x+1.28*k,y-.18,p.z+2,.064,.058,2.49,8,umber);
   }
   m.box(p.x,y-1,p.z,4.13,1,3.5,'#a88e6a');
   if(p.id==='pen'){
     for(let j=0;j<6;j++)m.ring(p.x-3-j*.83,y-.18,p.z,.085,.085,1.6,6,umber);
     for(const h of [.48,1.04])m.box(p.x-5,y+h,p.z,4.36,.11,.11,umber);
   }
   if(p.id==='granary'||p.id==='mason'){
     for(let j=0;j<3;j++)m.box(p.x+2.78,y+.51*j,p.z,1.45,.49,2.03,p.id==='mason'?stone:'#ae7541');
   }
   if(p.id==='potter'||p.id==='jars')for(let j=0;j<4;j++)pot(m,p.x-2.6,y,p.z-1+j*.7,.63);
   if(p.id==='smith'||p.id==='potter'){
     m.ring(p.x-1,y+2,p.z-1,.54,.42,2.35,8,umber);
     m.ring(p.x-1,y+4.32,p.z-1,.51,.51,.15,8,stone);
   }
   if(p.id==='nets'||p.id==='fisher'){
     for(const side of [-1,1])m.ring(p.x+side*2.8,y,p.z,.09,.09,2.9,8,umber);
     for(let j=0;j<8;j++)cord(scene,[[p.x-2.8,y+2.7-j*.12,p.z],[p.x,y+2.45-j*.12,p.z-.12],[p.x+2.8,y+2.7-j*.12,p.z]],ivory,.024);
   }
   const details=m.finish();scene.add(details);veil(details,p.x,p.z,2.4,2,4);

 });
 const race=clayModel();
 for(let j=0;j<20;j++){
   const x=69+j*.485,z=-3.5+j*.211,y=height(x,z);
   race.box(x,y-.32,z,.58,.51,1.09,umber);
   race.box(x,y+.195,z,.59,.04,.82,sea);
 }
 const millRace=race.finish();scene.add(millRace);
 const wheel=new T.Group();scene.add(wheel);wheel.position.set(78.6,height(79,0)+1.64,.5);
 const wheelModel=clayModel();
 for(let i=0;i<12;i++){
   const a=Math.PI*i/6;
   cord(wheel,[[0,0,0],[1.58*Math.cos(a),1.58*Math.sin(a),0]],umber,.073);
   cord(wheel,[[1.58*Math.cos(a),1.58*Math.sin(a),0],[1.58*Math.cos(a+Math.PI/6),1.58*Math.sin(a+Math.PI/6),0]],clay,.145);
 }
 wheelModel.ring(0,-.18,0,.25,.25,.36,10,ivory);wheel.add(wheelModel.finish());
 // Exterior masonry rises out of the same footprints used by collision.
 function buildWall(x,z,w,d,y,h,indoor=false){
   const m=clayModel(),n=Math.ceil(Math.max(w,d)/2.2),across=w>d;
   if(indoor){
     // One unbroken coping per wall run. Flush joints, no intersecting caps.
     const low=clayModel();
     const trim=(model,at,high,c)=>model.box(x,at,z,w,high,d,c);
     trim(low,y-.1,.48,umber);trim(low,y+.38,.11,clay);
     trim(m,y+.49,h-.89,stone);trim(m,y+h-.4,.09,clay);
     trim(m,y+h-.31,.31,ivory);trim(m,y+h,.16,umber);
     const top=m.finish();insideGroup.add(low.finish(),top);
     top.userData.cutaway=true;veil(top,x,z,w/2,d/2,h+1);return top;
   }
   for(let i=0;i<n;i++){
     const a=x+(across?w*((i+.5)/n-.5):0),b=z+(across?0:d*((i+.5)/n-.5));
     const base=height(a,b);
     m.box(a,base-2,b,across?w/n:w,h+2,across?d:d/n,i%3?stone:'#c39a68');
     if(!indoor){
       for(let j=0;j<4;j++)m.box(a,base+j*.77+.2,b,across?w/n-.055:w+.035,.71,across?d+.032:d/n-.05,(j+i)%3?stone:'#b99167');
       if(across)fret(m,a,base+h-.52,b+d*.5+.036,4,w/n/4);
       if(i%2===0)m.box(a,base+h+.15,b,1,.53,.92,ivory);
     }
     m.box(a,base+h,b,across?w/n+.01:w+.14,.15,across?d+.14:d/n+.01,umber);

   }
   const o=m.finish();scene.add(o);veil(o,x,z,w/2,d/2,h+1);return o;
 }
 for(const q of walls.slice(0,5)){
   const [x,z,w,d]=q;
   if(z===-22)parapet(scene,[x+Math.sign(x+72)*.54,z,w-1.08,d],height,veil);
   else parapet(scene,q,height,veil);
 }
 for(const q of walls.slice(5,10))buildWall(...q,0,3.4);
 // The west lane ends in a small chamber of the palace, beside the watch post.
 const annex=clayModel(),threshold=height(31,-48);
 annex.box(31,threshold-1.2,-51,6,5.48,6,stone);
 annex.box(31,threshold,-47.94,2.18,3,.21,ink);
 for(const side of [-1,1])column(annex,31+side*1.61,threshold,-47.66,3.56);
 annex.box(31,threshold+3.56,-51,6.4,.79,7.63,clay);fret(annex,31,threshold+3.69,-47.12,10);
 const kitchenDoor=annex.finish();scene.add(kitchenDoor);veil(kitchenDoor,31,-51,3.3,3.8,5);
 const wicket=clayModel();wicket.box(31,threshold-.2,-47.79,2.1,3.2,.15,umber);
 for(let i=0;i<5;i++)wicket.box(30.14+i*.43,threshold,-47.68,.065,2.91,.06,stone);
 const bolts=wicket.finish();scene.add(bolts);
 const bronze=clayModel(),gY=height(-52,-61);
 for(const x of [-54.8,-49.2])column(bronze,x,gY,-61,5);
 bronze.box(-52,gY+5,-61,7,.83,1.6,umber);fret(bronze,-52,gY+5.1,-60.17,11);
 const frame=bronze.finish();scene.add(frame);veil(frame,-52,-61,4,1,6);
 const leaves=[-1,1].map(side=>{
   const pivot=new T.Group(),m=clayModel();pivot.position.set(-52+side*2.32,gY,-61);
   m.box(-side*1.16,-.45,0,2.31,5.42,.28,umber);
   for(let i=0;i<5;i++)m.box(-side*(.28+i*.42),0,.16,.07,4.94,.05,stone);
   for(const y of [.16,2.25,4.44])m.box(-side*1.16,y,.18,2.29,.2,.09,clay);
   const leaf=m.finish();pivot.add(leaf);scene.add(pivot);bind(leaf,'gates');return {side,pivot};
 });
 // A tiled pediment and a continuous porch, in world units.
 const facade=clayModel(),y=height(45,-46),roof=clayModel();
 for(let i=0;i<3;i++)facade.box(45,y-1.65+i*.16,-53,22-i*.44,1.76,13-i*.24,stone);
 facade.box(45,y+.42,-54,18,5.65,9,'#b8895e');
 for(let i=0;i<8;i++)column(facade,35.9+2.6*i,y+.42,-47.5,5.7);
 for(const x of [35.9,54.1])for(let j=0;j<4;j++)column(facade,x,y+.42,-50-j*2.5,5.7);
 facade.box(45,y+.42,-49.4,4.1,4.8,.3,ink);
 for(let j=0;j<3;j++)facade.box(45,y+.13*j,-46+j*.43,4.32,.15,.55,ivory);
 roof.box(45,y+6.12,-53,21.5,.87,13,ivory);fret(roof,45,y+6.24,-46.45,34);
 for(const sign of [-1,1]){
   roof.tri([34,y+7,-53+sign*6.6],[56,y+7,-53+sign*6.6],[45,y+9.63,-53+sign*6.6],new T.Color(stone));
   for(let j=0;j<31;j++){
     const z=-59.7+j*.43,x=45+sign*11;
     roof.quad([x,y+7,z],[x,y+7,z+.44],[45,y+9.65,z+.44],[45,y+9.65,z],new T.Color(j%3?clay:'#ce7247'));
   }
 }
 facade.box(61,y-2,-52,10,2.53,10,stone);facade.box(61,y+.53,-53.2,10,4.9,7.6,'#d5b581');
 roof.box(61,y+5.42,-52,10.2,.51,10.25,ivory);fret(roof,61,y+5.45,-46.83,16);
 for(let i=0;i<5;i++){
   const h=1.88-.37*Math.abs(2-i);
   panel(scene,tex(['rhea','hades','kronos','poseidon','zeus'][i]),45+(i-2)*1.66,y+7.06+h/2,-46.37,h*.81,h);
 }
 const figures=[];
 for(let i=0;i<6;i++){
   const x=56.9+i*1.64;
   facade.box(x,y+.53,-47.6,1.18,.25,1.19,ivory);facade.box(x,y+5.18,-47.6,1.17,.24,1.17,ivory);
   figures.push(panel(scene,tex('caryatid.svg'),x,y+2.98,-47.6,1.56,4.52));
 }
 for(const o of [facade.finish(),roof.finish(),...figures]){
   scene.add(o);bind(o,'court');veil(o,50,-53,16,6.6,10);
 }
 const ramparts=[-1,1].map(k=>buildWall(45+k*7.6,-44,10.8,1,0,3.15));
 const bars=[-1,1].map(k=>{
   const m=clayModel();m.box(45+k*1.12,height(45,-44)-.3,-44,2.24,3.54,.5,umber);
   fret(m,45+k*1.12,height(45,-44)+2.4,-43.73,4,.51);
   const o=m.finish();scene.add(o);bind(o,'court');return o;
 });
 const water=waterArt(scene);

 const pierModel=clayModel(),dock=docks.cove,dx=dock.water.x-dock.land.x,dz=dock.water.z-dock.land.z,len=Math.hypot(dx,dz);
 const edge=(t,k)=>[dock.land.x+dx*t-k*dz/len,.58+(1-t)*.21,dock.land.z+dz*t+k*dx/len];
 for(let i=0;i<24;i++){
   const a=i/24,b=(i+.96)/24;
   pierModel.quad(edge(a,-1),edge(a,1),edge(b,1),edge(b,-1),new T.Color(i%2?'#a7754d':'#bc8656'));
   if(i%5===0)for(const k of [-1,1]){
     const [x,,z]=edge(a,k);pierModel.ring(x,-.6,z,.13,.13,1.93,8,umber);
   }
 }
 const pier=pierModel.finish();scene.add(pier);
 const boards=[],ties=[];
 for(let i=0;i<24;i++){
   const m=clayModel(),x=53.34+i*2/3;
   m.box(x,2.04,13,.64,.15,3.35,i%3?'#a36a3d':'#c2894f');
   for(const k of [-1,1])m.box(x,2.195,13+k*1.32,.13,.035,.34,ivory);
   const o=m.finish();scene.add(o);boards.push(o);bind(o,'ford');
 }
 for(const k of [-1,1]){
   const z=13+k*1.65;
   for(const x of [53,69]){
     fixed.ring(x,1.8,z,.17,.13,2.05,8,umber);
     fixed.ring(x,3.51,z,.175,.175,.17,8,ivory);
   }
   ties.push(cord(scene,[[53,3.59,z],[61,2.89,z],[69,3.59,z]]));
   ties.push(cord(scene,[[53,2.03,z],[61,1.84,z],[69,2.03,z]],umber,.11));
 }
 const cart=clayModel();cart.box(0,.56,0,2.5,.22,1.47,umber);
 for(const k of [-1,1]){
   cart.box(0,.72,k*.68,2.52,.44,.13,clay);
   for(const u of [-.78,.78])cart.ring(u,.04,k*.79,.45,.45,.79,12,umber,{sz:.27});
   pot(cart,k*.55,.8,0,.93);
 }
 const wagon=cart.finish();scene.add(wagon);
 const merchant=person(10,17,'potter',3);bind(merchant,'shop');
 const maker=person(74,33,'ferryman',3);bind(maker,'ropeEast');
 for(const x of [51,72]){
   fixed.ring(x,height(x,33)-.3,32.8,.25,.18,3.3,9,umber);
   fixed.ring(x,height(x,33)+2.74,32.8,.23,.23,.17,9,ivory);
 }
 const highLine=cord(scene,[[51,9.4,32.8],[61.5,9.1,32.8],[72,9.4,32.8]],umber,.085);
 const swingRope=cord(scene,[[61.5,9.1,32.8],[61.5,7,32.8],[61.5,4.3,32.8]],ivory,.08);
 const ladder=clayModel();
 for(const x of [77.52,78.48])for(let i=0;i<14;i++){
   const z=37+i*.5;ladder.ring(x,groundLadder(z),z,.065,.065,.61,6,umber);
 }
 function groundLadder(z){return 1.36+(44-z)*.8;}
 for(let i=0;i<14;i++)ladder.box(78,groundLadder(37+i*.5),37+i*.5,1.09,.12,.16,stone);
 const climb=ladder.finish();scene.add(climb);
 const counter=clayModel();counter.ring(79,terrainHeight(79,44),44,.27,.21,2,10,umber);pot(counter,79,terrainHeight(79,44)+1.95,44,.62);
 const weight=counter.finish();scene.add(weight);bind(weight,'beach');
 for(const [x,z] of [[51,34],[72,34],[78,37],[86,33],[62,-6],[31,-46]]){
   const u=x-1.3,h=height(u,z);
   fixed.ring(u,h-.4,z,.09,.075,2.72,6,umber);
   fixed.tri([u,h+2.35,z],[u,h+1.53,z],[u+.91,h+1.93,z],new T.Color(clay));
 }
 // Cut a rock arch above the grotto and carry the beach cliff to the cave mouth.
 for(const [x,z] of [[59.5,-8]]){
   const base=height(x,z+2);
   for(const k of [-1,1])for(let i=0;i<4;i++){
     if(k===1&&z<0&&i>0)continue;
     const u=x+k*(3.1+i*1.86);
     fixed.boulder(u,base-.9,z,1.85+(i%2)*.36,'#987859',i*.41);
   }
   fixed.box(x,base-.3,z,3.5,3.85,.45,ink);
   fixed.boulder(x,base+2.56,z-.23,2.78,'#ae8e68',.41);
 }
 // The interior is an independent floor. The two side aisles share the same doors as the chart.
 const ground=clayModel(),banquet=clayModel(),spread=clayModel(),royalFare=clayModel(),house=clayModel();
 // The palace is a cutaway, with a dark ceramic ground beyond its footprint.
 const backing=new T.Mesh(new T.PlaneGeometry(270,156),new T.MeshBasicMaterial({color:0x34241e}));
 backing.rotation.x=-Math.PI/2;backing.position.set(43,.35,260);insideGroup.add(backing);
 const tile=(m,x,z,w,d,c)=>m.box(x,.72,z,w,.28,d,c);
 tile(ground,0,260,72,40,'#d3b07e');tile(ground,0,233,40,14,'#cfab7c');tile(ground,0,287,40,14,'#cfab7c');
 for(const [a,b,w,d] of roomWalls)buildWall(a,hallZ+b,w,d,1,3.3,true);
 for(const [x,z] of columns)column(ground,x,1,260+z,4.17);
 for(const side of [-1,1]){
   const x=side*15.75,z0=stair.foot,top=z0-stair.tread*stair.count,h=stair.count*stair.rise;
   ground.box(x,1,(226.5+top)/2,7.5,h,top-226.5,'#b77749');
   for(let i=0;i<stair.count;i++){
     const z=z0-(i+.5)*stair.tread,y=(i+1)*stair.rise;
     ground.box(x,1,z,7.5,y,stair.tread,i%2?'#e1b985':'#d4aa79');
     ground.box(x,1+y-.06,z+stair.tread*.5+.011,7.46,.06,.02,umber);
   }
   // Low cheek walls prevent stepping sideways through a raised platform.
   for(let i=0;i<10;i++){
     const z=227+i;
     ground.box(side*12,1,z,.36,height(x,z-.35)-.23,1,umber);
     ground.box(side*12,height(x,z-.35)+.77,z,.4,.12,1,ivory);
   }
   for(const k of [-1,1]){
     const u=x+2.51*k;
     column(ground,u,3,227.36,3.14);
     pot(ground,u,3,228.44,.81);
   }
   ground.box(x,6.14,227.4,6.5,.6,1.22,clay);fret(ground,x,6.21,228.08,10);
   ground.box(x,3.08,226.58,4,2.96,.15,ink);
   panel(insideGroup,tex(side<0?'gaia':'ouranos'),x,4.57,226.69,2.15,2.75);
   ground.box(x,3.007,229.3,4.36,.02,4.2,umber);
   for(let i=-2;i<=2;i++)ground.box(x+2*i*.37,3.03,229.3,.65,.018,4.12,clay);
   for(let i=0;i<22;i++){
     const a=-15.75+i*1.5,b=side*16;
     ground.box(a,1,260+b,1.45,.026,1.45,i%2?umber:clay);
     if(i>0&&i<21)ground.box(b,1,260+a,1.45,.026,1.45,i%2?umber:clay);
   }
   for(let i=0;i<8;i++)pot(ground,-32+i*1.17,1,side*18+260,1.13);
 }
 for(const [x,z,w,d] of tables){
   banquet.box(x,1.71,z+260,w,.32,d,umber);
   for(const k of [-1,1])for(const j of [-1,1])banquet.box(x+k,1,z+260+j*2.8,.33,.72,.33,clay);
   for(let i=-2;i<3;i++){
      banquet.ring(x-.44,2.03,z+260+i,.29,.43,.16,14,ivory);
      const food=x>0&&z<0?royalFare:spread;
      food.ring(x-.44,2.19,z+260+i,.28,.21,.14,12,i%2?'#b75426':'#dc923c');
      if(i%2)pot(food,x+.62,2.03,z+260+i,.84);
      else food.ring(x+.62,2.03,z+260+i,.22,.32,.27,12,clay);
   }
 }
 const feastTables=banquet.finish(),sharedMeal=spread.finish(),kingMeal=royalFare.finish();
 insideGroup.add(feastTables,sharedMeal,kingMeal);
 // A lion-footed seat, flanked by oil lamps. The aisle stays clear of collision.
 for(const k of [-1,1]){
   for(const z of [227.54,228.67]){
     ground.ring(k*1.51,1,z,.26,.16,1.19,10,umber);
     ground.ring(k*1.51,1,z,.35,.22,.15,10,'#d6a558');
   }
   ground.box(k*1.66,2.34,228,.24,.63,1.68,umber);
   ground.box(k*1.66,2.97,228,.36,.12,1.83,'#e2ad5a');
   ground.box(k*1.71,2.14,227.18,.2,3.43,.38,umber);
   ground.ring(k*1.71,5.55,227.18,.21,.04,.46,9,'#e2ad5a');
   for(let j=0;j<4;j++){
     const x=k*(2.46+j*.49);
     ground.box(x,1,231,.24,.035,7.58,j%2?clay:umber);
   }
 }
 ground.box(0,2.11,228,3.64,.24,1.86,umber);
 ground.box(0,2.35,228,3.05,.22,1.52,clay);
 ground.box(0,2.36,227.15,3.25,3,.31,clay);
 ground.box(0,2.59,227.35,2.99,2.08,.08,ink);
 fret(ground,0,4.77,227.4,5);
 const royalImage=panel(insideGroup,tex('kronos'),0,3.65,227.42,1.62,1.98);
 const lights=[];
 for(const k of [-1,1]){
   const x=k*3.2;
   ground.ring(x,2.96,227.5,.2,.52,.21,10,ink);
   const lamp=clayModel();
   for(let j=-1;j<2;j++){
      const a=.22*j;
      lamp.tri([a-.22,0,0],[a+.24,0,0],[a+.14,1-Math.abs(j)*.4,0],new T.Color(j?'#ed792d':'#ffe082'));
   }
   const flame=lamp.finish();flame.position.set(x,3.16,227.5);insideGroup.add(flame);lights.push(flame);
 }
 // The runner connects the entrance to the mosaic.
 ground.box(0,1,286.9,5.15,.021,13.8,umber);
 for(let j=0;j<22;j++){
   const z=280.4+j*.62;
   ground.box(0,1.021,z,4.22,.016,.59,j%2?clay:'#993f26');
   for(const side of [-1,1])ground.box(side*2.32,1.021,z,.18,.019,.41,ivory);
 }
 for(let i=0;i<6;i++){
   const x=23+i*2;
   panel(insideGroup,tex('caryatid.svg'),x,3.26,278,1.64,4.68);
   ground.box(x,5.53,278,1.31,.22,1.32,stone);
 }
 ground.box(28,5.75,278,12,.61,1.42,ivory);fret(ground,28,5.83,278.73,19);
 ground.box(28,1,242,8,.88,1.6,umber);
 for(let i=0;i<3;i++)ground.ring(-28+i,1,275,.66,.5,1,12,clay);
 house.box(103,.7,260,17,.3,16,'#d9b789');
 for(const [x,z,w,d] of [[103,252,17,.6],[94.6,260,.5,16],[111.4,260,.5,16],[98,268,6,.6],[108,268,6,.6]])buildWall(x,z,w,d,1,3.6,true);
 house.box(103,1,255,3.3,1.18,1.55,umber);
 for(let i=0;i<5;i++)pot(house,96+i*1.2,1,253.2,.8);
 for(let i=0;i<11;i++)house.box(103,1,258+i*.55,4.5,.019,.54,i%3?clay:umber);
 dressCourt(insideGroup);
 const paving=pavement(),interiors=furnishHomes(insideGroup,tex);
 insideGroup.add(ground.finish(),house.finish(),paving);
 scene.add(fixed.finish());
 const station=person(103,257,'baker',3),courtActor=person(0,260,'herald',3);
 const residents=Array.from({length:5},()=>person(0,260,'watchman',3.07));
 const indoorsPeople=[station,courtActor,...residents];
 // The same hall shows the feast, five empty places, then a broken royal seal.
 const screen=clayModel(),memorial=clayModel(),broken=clayModel();
 for(const side of [-1,1]){
   const x=side*6.2;
   for(let i=0;i<4;i++)screen.box(x+i*.48,1.32,226.65,.47,3.27,.17,i%2?clay:'#8c341f');
   fret(screen,x+.72,1.35,226.81,4,.48);
   pot(ground,side*3.2,1,227.5,1.48);
   for(const z of [244.5,275.5]){
     for(let i=0;i<3;i++)pot(ground,side*(33.5-i*1.4),1,z,.98);
   }
 }
 for(let i=0;i<5;i++){
    const x=24+i*2;
    memorial.box(x,1,254,.92,.49,.88,umber);
    memorial.box(x,1.49,254,1,.11,.94,ivory);
    memorial.ring(x,1.6,254,.18,.25,.14,12,clay);
 }
 for(let i=0;i<6;i++)broken.box(-1.5+i*.54,1,229.2+.16*(i%2),.47,.09,.37,i%2?clay:umber);
 const royal=screen.finish(),empty=memorial.finish(),ruin=broken.finish();
 insideGroup.add(royal,empty,ruin);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 for(const o of indoorsPeople)clickables.push(o);
 const trail=new T.Mesh(new T.RingGeometry(.73,.9,32),new T.MeshBasicMaterial({color:0xffe488,side:T.DoubleSide}));
 trail.rotation.x=-Math.PI/2;scene.add(trail);
 const sparks=clayModel();
 for(const [x,z] of [[-28,-29],[-15,-19],[2,-4],[-4,16]]){
   const y=height(x,z);sparks.ring(x+3,y, z,.24,.1,1.89,7,umber);sparks.ring(x+3,y+1.88,z,.36,.04,1.16,6,'#ff8835');
 }
 const fires=sparks.finish();scene.add(fires);
 return (s,t,angle)=>{
   const d=s.deeds,r=d.reign,inside=indoors(s.z),q=r.route;
   insideGroup.visible=inside;
   if(inside){
     royalImage.visible=s.chapter>=1&&!d.fallen;
     for(const flame of lights){
       flame.visible=feast(s)||siege(s)||!!d.fallen;
       flame.scale.y=reduced.matches?1:1+.13*Math.sin(t*9+flame.position.x);
       flame.rotation.y=angle;
     }
     royal.visible=s.chapter>=1&&!d.fallen;ruin.visible=!!d.fallen;
     empty.visible=s.chapter===1&&s.beat>=3||s.chapter===2||s.chapter===3&&s.beat<2;
     paving.material.opacity=s.encounter?.28:.79;
     for(const [id,room] of interiors){
       room.visible=id===r.house;
       const workshop=room.userData.workshop;
       if(room.visible&&workshop){
         // Face the workbench toward the player, including on side views.
         workshop.rotation.y=angle;
         workshop.material.opacity=Math.cos(angle)<-.2?.32:1;
       }
     }
   }
   water.offset.y=-t*.09;
   pier.visible=!!r.chambers.tide;
   bolts.visible=s.chapter<1||siege(s)&&!r.breach&&!r.chambers.shade;
   millRace.visible=!!r.chambers.fall;
   if(r.chambers.fall)wheel.rotation.z=-t*.53;
   for(const {side,pivot} of leaves)pivot.rotation.y=closedBronze(s)?0:-side*1.5;
   for(const o of ramparts)o.visible=d.answers.works==='wall';
   bars.forEach((o,i)=>o.visible=d.answers.works==='wall'&&siege(s)&&!r.breach&&(r.hinges||0)<=i);
   for(const [i,o] of boards.entries())o.visible=i<4||i>=20||r.planks>=2&&i!==7&&i!==14||r.planks>=3&&i===7||!!r.bridge;
   ties.forEach(o=>o.visible=!!r.planks);
   const u=Math.max(0,Math.min(1,(s.clock-(r.cartStart??s.clock))/12));
   const x=72-62*u,z=x>53?13:x>34?13-(53-x)/19:x>20?12+3*(34-x)/14:15+2*(20-x)/10;
   wagon.position.set(x,height(x,z),z);wagon.visible=!r.bridge||u<1;
   merchant.visible=!!r.bridge&&!s.conversation;maker.visible=!r.swing&&!s.conversation;
   climb.visible=!!r.ladder;
   highLine.visible=true;swingRope.visible=!!q?.swing;
   if(q?.swing){
     const from=new T.Vector3(61.5,9.1,32.8),to=new T.Vector3(s.x,height(s.x,s.z)+s.lift+2,s.z);
     swingRope.position.copy(from);const delta=to.sub(from),scale=delta.length()/4.8;
     swingRope.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),delta.normalize());
     swingRope.scale.setScalar(scale);
     swingRope.position.sub(from.multiplyScalar(scale).applyQuaternion(swingRope.quaternion));
   }
   fires.visible=!!r.chambers.cliff;feastTables.visible=feast(s)&&!s.encounter;
   kingMeal.visible=feastTables.visible&&(s.beat>=2||d.harvest);
   sharedMeal.visible=kingMeal.visible&&(s.edict==='share'||d.harvest||!!d.amends?.stores);
   const sites=roomSites(s),goal=sites.find(p=>p.key==='court'),voices=sites.filter(p=>p.words);
   for(const [i,o] of indoorsPeople.entries()){
     const p=i>=2?voices[i-2]:i?goal:sites.find(o=>o.key==='work'||o.key==='kitchen');
     o.visible=!!p&&!s.encounter&&!s.conversation&&!(goal?.sprite===p?.sprite&&!i);
     if(!o.visible)continue;
     const phase=t*1.52+i*4.1,walk=i>=2&&!reduced.matches&&p.key!=='east'&&Math.hypot(p.x-s.x,p.z-s.z)>3;
      const dz=walk?Math.sin(phase)*1.1:0;
      o.position.set(p.x,height(p.x,p.z+dz)+.055,p.z+dz);o.userData.target=p;
      const moving=walk&&Math.abs(Math.cos(phase))>.31;
      o.material.map=tex(appearance(p.sprite,s)+(moving?'-step-'+(Math.floor(t*6)%8):''),i>=2&&p.x>0);
      o.material.rotation=walk?.022*Math.sin(phase*3):0;
   }
   trail.visible=!!goal&&!s.encounter&&!s.conversation;
   if(trail.visible)trail.position.set(goal.x,height(goal.x,goal.z)+.08,goal.z);
   const sn=Math.sin(angle),cs=Math.cos(angle);
   for(const {o,x,z,w,d,h} of fades){
     if(!o.visible&&!o.userData.cutaway)continue;
     let fade=false;
     for(let i=.1;i<h*1.28+1;i+=.5)if(Math.abs(s.x+i*sn-x)<w+.62&&Math.abs(s.z+i*cs-z)<d+.62){fade=true;break;}
     if(o.userData.cutaway){o.visible=!fade;continue;}
      if(o.userData.cut===fade)continue;
     o.userData.cut=fade;o.userData.clickable=!fade;
     o.material.transparent=fade||!!o.material.map;o.material.depthWrite=!fade;o.material.opacity=fade?.16:1;o.material.needsUpdate=true;
   }
 };
}
