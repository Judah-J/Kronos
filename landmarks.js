import * as T from './vendor/three.module.min.js';
import {exploration,siteAvailable,places,height,solids,glyphs} from './island.js?v=20261228-guardian1';
import {cutout,sheet} from './cutouts.js?v=20261228-guardian1';
import {sites,cellar} from './sites.js?v=20261228-guardian1';
function painting(width,height,body){
 const svg='<svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" width="'+width*120+'" height="'+height*120+'" viewBox="0 0 240 120">'+body+'</svg>';
 const map=new T.TextureLoader().load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg));
 map.colorSpace=T.SRGBColorSpace;
 return new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.18}));
}
export function band(kind){
 const eye='<path d="M45 60Q120 -14 195 60Q120 134 45 60Z" fill="#efba65"/><ellipse cx="120" cy="60" rx="18" ry="34" fill="#382226"/><ellipse cx="120" cy="60" rx="10" ry="19" fill="#ffc76b"/>';
 const wave=[0,60,120,180].map(x=>'<path transform="translate('+x+')" d="M1 70Q20 6 50 47Q72 97 30 74" stroke="#a9d7c1" fill="none" stroke-width="9"/>').join('');
 return painting(3.72,.83,'<rect width="240" height="120" fill="'+(kind==='eye'?'#372524':'#265353')+'"/><path d="M0 9H240M0 111H240" stroke="#edb766" stroke-width="8"/>'+(kind==='eye'?eye:wave));
}
export function moon(){
 return painting(1.82,.91,'<path fill="#ffe1a4" d="M143 7A52 52 0 1 0 166 76A47 47 0 0 1 143 7"/><path fill="#ffe1a4" d="M146 23l4 14 14 3-14 4-4 15-4-15-14-4 14-3Z"/>');
}


export function installLandmarks(scene,clickables,person){
 const prints=[];
 const target=id=>({kind:'place',id});
 function add(id,kind,w,offset=0,x=places[id].x,z=places[id].z){
   const o=cutout(scene,kind,x,height(x,z+offset),z+offset,w,target(id),clickables);
   const shadow=new T.Mesh(new T.CircleGeometry(1,40),new T.MeshBasicMaterial({
     color:0x482314,transparent:true,depthWrite:false,opacity:.22,polygonOffset:true,polygonOffsetFactor:-2
   }));
   shadow.rotation.x=-Math.PI/2;shadow.position.copy(o.position);shadow.scale.set(w*.39,w*.09,1);scene.add(shadow);
   prints.push({id,kind,o,shadow});return o;
 }
 for(const [id,q] of Object.entries(sites)){
   const kind=id.startsWith('night')?'night':id==='amphora'?'jar':id==='brittle'?'quarry':id.endsWith('Stone')?'stone':id;
   add(id,kind,q.w,q.back-q.z);
 }
 add('cliff','cliff',7.6,-1.18);
 add('tide','tide',8.7,-1.96);
 add('well','cistern',6.6,-.42);
 add('lookout','lookout',5.2,-2.5);
 add('arena','arena',5.1,-2.15);
 const gate=new T.Mesh(new T.PlaneGeometry(7.7,6.2),new T.MeshBasicMaterial({map:sheet('watch'),side:T.DoubleSide,transparent:true,alphaTest:.08,depthWrite:false}));
 gate.position.set(-72,height(-72,-22)+2.5,-21.92);scene.add(gate);gate.userData.target=target('shade');clickables.push(gate);
 const bays=[-78,-66].map(x=>cutout(scene,'arcade',x,height(x,-33.6),-33.6,7.8));
 // The backdrop stands behind the cell fronts. Prevent the coping on the far
 // side of the yard from cutting through the tops of these upright sheets.
 const door=cutout(scene,'crypt',cellar.x,height(cellar.x,-33),-33,6.4,
   {kind:'legend',id:'t3',name:'Whispering Catacombs',...cellar},clickables);
 const freed=[person(-37,8,'weaver',2.8),person(-36,8,'reaper',1.83)];
 const market=[[-3,1],[0,3.2],[3,1.4]].map(([dx,dz])=>{
   const x=13+dx,z=23+dz;
   return {o:cutout(scene,'stand',x,height(x,z),z,3.67),solid:{x,z,r:.79}};
 });
 return function update(s,dt,time){
   const d=s.deeds,r=d.reign,live=!s.encounter;
   const seen=(x,z)=>live&&Math.hypot(x-s.x,z-s.z)<43;
   for(const {id,kind,o,shadow} of prints){
     const {x,z}=o.position;
     o.visible=shadow.visible=seen(x,z)&&siteAvailable(id,s);
     if(!o.visible)continue;
     const open=kind==='stone'?Math.max(0,glyphs.indexOf(d.carvings[exploration[id].index])<0?3:glyphs.indexOf(d.carvings[exploration[id].index])):
       kind==='night'||id==='vault'&&!!d.vault||id==='den'&&!r.chambers.den||id==='well'&&!!d.rooms.tide||!!d.open[id];
     o.material.map=sheet(kind,open);
     const front=(x-s.x)*Math.sin(s.angle)+(z-s.z)*Math.cos(s.angle);
     const across=Math.abs((x-s.x)*Math.cos(s.angle)-(z-s.z)*Math.sin(s.angle));
     const behind=front>.45&&front<o.scale.y*1.2&&across<o.scale.x*.4;
     o.material.opacity=behind?.34:1;
     o.userData.clickable=!behind||s.near?.id===id;
   }
   const yard=seen(-72,-28),open=!!d.open.shade,safe=!!(r.chambers.shade||d.rooms.shade);
   gate.visible=door.visible=yard;
   gate.material.map=sheet('watch',open,safe);
   gate.material.opacity=(s.z+22)*Math.cos(s.angle)<0&&Math.abs(s.z+22)<7?.21:1;
   gate.userData.clickable=gate.material.opacity===1;
   for(const o of [...bays,door]){
     o.renderOrder=1;
     o.material.depthTest=!(s.z>=-34.4&&s.z<-22&&Math.cos(s.angle)>.2);
   }
   door.material.map=sheet('crypt',open);
   door.userData.clickable=open&&!s.replay;
   for(const o of bays){o.visible=yard;o.material.map=sheet('arcade',safe);}
   for(const o of freed)o.visible=seen(-37,8)&&!!d.rooms.shade&&!s.conversation;
   for(const {o,solid} of market){
     const active=s.edict==='share'||d.vault;
     o.visible=seen(solid.x,solid.z)&&active;
     const i=solids.indexOf(solid);
     if(active&&i<0&&Math.hypot(solid.x-s.x,solid.z-s.z)>1.2)solids.push(solid);
     if(!active&&i>=0)solids.splice(i,1);
   }
 };
}
