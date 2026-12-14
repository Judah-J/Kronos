import {portrait} from './figures.js?v=20261213-action4';
import * as T from './vendor/three.module.min.js';
import {buildWorld,foliage} from './terrain.js?v=20261213-action4';
import {places,nodes,height,activeResident,residentVisible,docks,shore,barrier,lands,coast} from './island.js?v=20261213-action4';
import {drawMap} from './map.js?v=20261213-action4';
const spriteFiles={gaia:'gaia',oracle:'oracle',ida:'rhea',stonecutter:'kronos-bare',reaper:'rhea',herald:'zeus',ferryman:'poseidon',keeper:'hades',king:'kronos',rhea:'rhea',hades:'hades',poseidon:'poseidon'};
export function createView(canvas){
  let renderer;
  try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});}
  catch{
    const replacement=canvas.cloneNode(false);canvas.replaceWith(replacement);canvas=replacement;
    let map,lastState,lastDest;
    return {isAtlas:true,frame(s,d){lastState=s;lastDest=d;map=drawMap(canvas,s,d);},resize(){if(lastState)map=drawMap(canvas,lastState,lastDest);},
      pick(x,y){const point=map.unproject(x,y);const near=[...Object.entries(places).map(([id,p])=>({...p,id,kind:'place'})),...nodes.filter(n=>!lastState.depleted[n.id]).map(n=>({...n,kind:'node'}))].sort((a,b)=>Math.hypot(a.x-point.x,a.z-point.z)-Math.hypot(b.x-point.x,b.z-point.z))[0];return near&&Math.hypot(near.x-point.x,near.z-point.z)<1.8?{point:near,target:near}:{point};},labels(){return [];}};
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65));
  renderer.setClearColor(0x588d85);
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-20,20,15,-15,.1,240);
  scene.fog=new T.Fog(0x83a19a,103,169);
  buildWorld().forEach(o=>scene.add(o));
  const water=new T.Mesh(new T.PlaneGeometry(550,550),new T.MeshBasicMaterial({color:0x598e85}));water.rotation.x=-Math.PI/2;water.position.y=-.06;scene.add(water);
  const ship=new T.Mesh(new T.SphereGeometry(1,10,6),new T.MeshBasicMaterial({color:0x794930}));ship.scale.set(1,.44,2.4);scene.add(ship);
  const waves=new T.ShaderMaterial({uniforms:{t:{value:0}},vertexShader:'varying vec2 p;void main(){vec4 v=modelMatrix*vec4(position,1.);p=v.xz;gl_Position=projectionMatrix*viewMatrix*v;}',fragmentShader:'varying vec2 p;uniform float t;void main(){float w=sin(p.y*2.+sin(p.x*.45+t*.5)+t*1.4);float a=smoothstep(.91,1.,w)*smoothstep(.2,.9,sin(p.x*.7-p.y*.3+t*.4));gl_FragColor=vec4(mix(vec3(.31,.52,.49),vec3(.62,.75,.65),a*.67),1.);}'});
  water.material=waves;
  const textureCache=new Map();
  function tex(name,mirror=false){
    const cacheKey=name+(mirror?'#left':'');
    if(!textureCache.has(cacheKey)){
      const stride=name.match(/^(.+)-stride-([0-7])$/);
      const file=stride?'./art/'+stride[1]+'-stride.webp':name.includes('.')?'./art/'+name:portrait(name);
      const tx=new T.TextureLoader().load(file);tx.colorSpace=T.SRGBColorSpace;tx.minFilter=T.LinearMipmapLinearFilter;if(stride){tx.repeat.x=mirror?-.125:.125;tx.offset.x=(Number(stride[2])+(mirror?1:0))/8;}else if(mirror){tx.repeat.x=-1;tx.offset.x=1;}textureCache.set(cacheKey,tx);
    }
    return textureCache.get(cacheKey);
  }
  function person(x,z,name,h){
    const material=new T.SpriteMaterial({map:tex(name),transparent:true,alphaTest:.12,depthWrite:false});
    const sprite=new T.Sprite(material);sprite.center.set(.5,.035);sprite.scale.set(h*.81,h,1);sprite.position.set(x,height(x,z)+.025,z);
    scene.add(sprite);return sprite;
  }
  function shadow(x,z,wide,deep){
    const shape=new T.Mesh(new T.CircleGeometry(1,20),new T.MeshBasicMaterial({color:0x453a27,opacity:.24,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
    shape.rotation.x=-Math.PI/2;shape.scale.set(wide,deep,1);shape.position.set(x,height(x,z)+.07,z);scene.add(shape);return shape;
  }
  const scenerySprites=[];
  function cutout(x,z,file,w,h,mirror=false){
    const o=person(x,z,file,h);o.scale.x=w;if(mirror)o.material.map=tex(file,true);o.center.y=.018;return o;
  }
  for(const f of foliage){
    const size=(f.kind==='olive'?4:5.35)*f.s;
    const tree=cutout(f.x,f.z,f.kind+'.webp',size*(f.kind==='olive'?1.01:.35),size,f.mirror);
    scenerySprites.push(tree);
    shadow(f.x-.1,f.z+.13,f.s*(f.kind==='olive'?1.11:.64),f.s*.51);
  }
  const gateDoors=[];
  for(const side of [-1,1]){
    const pivot=new T.Group();pivot.position.set(places.gates.x+1.4*side,height(places.gates.x,places.gates.z),places.gates.z-2.17);
    const door=new T.Mesh(new T.BoxGeometry(1.4,3.37,.22),new T.MeshBasicMaterial({color:0x695543}));door.position.set(-side*.70,1.69,0);pivot.add(door);
    for(let j=0;j<3;j++){const bar=new T.Mesh(new T.BoxGeometry(.07,3.0,.09),new T.MeshBasicMaterial({color:0xb58b5c}));bar.position.set(-side*(.25+j*.45),1.7,.15);pivot.add(bar);}
    pivot.rotation.y=side*1.04;gateDoors.push({pivot,side});scene.add(pivot);
  }
  const people=new Map(),harvest=new Map(),clickables=[];
  for(const [id,p] of Object.entries(places)){
    const o=person(p.x,p.z,p.sprite,3.1);o.userData.shadow=shadow(p.x,p.z,.74,.44);o.userData.target={kind:'place',id};people.set(id,o);clickables.push(o);
  }
  for(const [i,n] of nodes.entries()){
    const shape={wood:['branches',1.9,.99],flint:['outcrop',1.65,1.1],flax:['flax-plant',1.33,1.68],grain:['barley-plant',1.35,1.67]}[n.item];
    const o=cutout(n.x,n.z,shape[0]+'.webp',shape[1],shape[2],i%2===0);
    o.userData.target={kind:'node',id:n.id};harvest.set(n.id,o);clickables.push(o);
  }
  const foam=lands.map(l=>{const points=[];for(let i=0;i<180;i++){const a=i*Math.PI/90,r=coast(a);points.push(new T.Vector3(l.rx*r*Math.cos(a),0,l.rz*r*Math.sin(a)));}const ring=new T.LineLoop(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:0xe0e0b4,transparent:true,opacity:.7}));ring.position.set(l.x,.15,l.z);scene.add(ring);return ring;});
  const actionTools={};for(const [item,file] of Object.entries({wood:'branches.webp',flint:'outcrop.webp',flax:'flax-plant.webp',grain:'kronos-young.png'})){const o=cutout(0,0,file,1.2,.85);if(item==='grain'){const c=document.createElement('canvas');c.width=c.height=96;const ctx=c.getContext('2d');ctx.strokeStyle='#715435';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(18,85);ctx.lineTo(53,45);ctx.stroke();ctx.fillStyle='#cebd95';ctx.beginPath();ctx.moveTo(47,48);ctx.quadraticCurveTo(99,19,56,6);ctx.quadraticCurveTo(115,15,58,57);ctx.fill();o.material.map=new T.CanvasTexture(c);}o.visible=false;actionTools[item]=o;}
  const nymph=person(places.cave.x+1.8,places.cave.z-.6,'adrasteia',3);
  const seal=new T.Mesh(new T.DodecahedronGeometry(1.9),new T.MeshBasicMaterial({color:0x957652}));seal.position.set(barrier.x,height(barrier.x,barrier.z)+.5,barrier.z);scene.add(seal);
  const obstacles=['altar','metis','gates'].map((id,i)=>{const p=places[id],o=new T.Mesh(new T.OctahedronGeometry(1.45),new T.MeshBasicMaterial({color:[0xc38e50,0x6fadae,0x433849][i],transparent:true,opacity:.86}));o.position.set(p.x+1.8,height(p.x,p.z)+1.35,p.z);scene.add(o);return o;});
  const wake=new T.Mesh(new T.RingGeometry(.9,1,30),new T.MeshBasicMaterial({color:0xb9d5bd,transparent:true,opacity:.6,side:T.DoubleSide}));wake.rotation.x=-Math.PI/2;scene.add(wake);
  const hero=person(0,0,'kronos-bare',3.55),heroShadow=shadow(0,0,.85,.44);
  const halo=new T.Mesh(new T.RingGeometry(.84,.90,32),new T.MeshBasicMaterial({color:0xeac879,side:T.DoubleSide,depthWrite:false}));halo.rotation.x=-Math.PI/2;scene.add(halo);
  const marker=new T.Mesh(new T.OctahedronGeometry(.33),new T.MeshBasicMaterial({color:0xffdc85}));scene.add(marker);
  const markShadow=new T.Mesh(new T.OctahedronGeometry(.365),new T.MeshBasicMaterial({color:0x765337,side:T.BackSide}));marker.add(markShadow);
  const goalRing=new T.Mesh(new T.RingGeometry(.4,.49,24),new T.MeshBasicMaterial({color:0xffe2a3,side:T.DoubleSide,transparent:true,opacity:.85}));goalRing.rotation.x=-Math.PI/2;scene.add(goalRing);
  let w=0,h=0,focus=new T.Vector3(),first=true,heroLook='',lastRoster='',currentState,dest,camAngle=.43;
  const rc=new T.Raycaster(),uv=new T.Vector2(),point=new T.Vector3(),plane=new T.Plane(new T.Vector3(0,1,0),0);
  function resize(){
    w=canvas.clientWidth;h=canvas.clientHeight;if(w&&h){renderer.setSize(w,h,false);camera.updateProjectionMatrix();}
  }
  function project(x,y,z){
    point.set(x,y,z).project(camera);return {x:(point.x+1)*w/2,y:(1-point.y)*h/2};
  }
  function frame(s,target,waypoint,dt,time){
    currentState=s;dest=target;
    if(!w||canvas.clientWidth!==w||canvas.clientHeight!==h)resize();
    const view=(w<640?20:Math.max(17,Math.min(23.5,51*h/w)))/s.zoom;
    camera.left=-view*w/h/2;camera.right=-camera.left;camera.top=view/2;camera.bottom=-camera.top;camera.updateProjectionMatrix();
    const aim=new T.Vector3(s.x,height(s.x,s.z)+.7,s.z);
    if(first){focus.copy(aim);camAngle=s.angle;first=false;}else{focus.lerp(aim,1-Math.exp(-dt*6));camAngle+=(s.angle-camAngle)*(1-Math.exp(-dt*12));}
    camera.position.set(focus.x+Math.sin(camAngle)*53,focus.y+46,focus.z+Math.cos(camAngle)*53);camera.lookAt(focus);camera.updateMatrixWorld();
    let look=s.actor;
    if(look==='kronos'&&(s.chapter===5||s.chapter===0&&s.beat<2))look='kronos-bare';
    if(look==='kronos'&&s.chapter===0&&s.beat===2)look='kronos-young';
    if(s.actor==='kronos'&&s.chapter===0&&s.beat<2)look='youth';if(s.chapter===5)look='defeated';
    const walking=s.moving&&!s.aboard,phase=s.anim*Math.PI/.48;
    if(walking){if(['youth','defeated'].includes(look))look+='-step-'+Math.floor(s.anim/.12)%8;else look+='-stride-'+Math.floor(s.anim/.12)%8;}
    if(look+s.facing!==heroLook){hero.material.map=tex(look,s.facing<0);heroLook=look+s.facing;}
    hero.scale.x=3.55*.81;hero.position.set(s.x,height(s.x,s.z)+.03+(walking?.055*(1-Math.cos(phase*2)):0),s.z);
    seal.visible=s.chapter===0&&s.beat<3;scene.fog.color.set(seal.visible?0x716562:0x83a19a);
    obstacles.forEach((o,i)=>{o.visible=s.chapter===4&&s.beat>=1&&s.beat<i+2;o.rotation.y=time*.55;});
    wake.visible=s.aboard&&s.moving;wake.position.set(s.x,.13,s.z);wake.scale.set(1.5+.5*Math.sin(time*4),2.9+.5*Math.sin(time*4),1);
    waves.uniforms.t.value=time;const moor=docks[s.port].water;ship.visible=s.chapter>=3||s.chapter===2&&s.beat>=2;ship.position.set(s.aboard?s.x:moor.x,.31+.12*Math.sin(time*2),s.aboard?s.z:moor.z);ship.rotation.z=.045*Math.sin(time*2);if(s.aboard)hero.position.y=.62+.12*Math.sin(time*2);
    const g=s.gesture,pulse=g?Math.sin(Math.PI*g.t):0;const contact=g?Math.sin(Math.PI*Math.min(1,g.t/.58)):0;hero.material.rotation=g?contact*({wood:.1,flint:-.13,flax:.07,grain:-.09}[g.item])*s.facing:walking?Math.sin(phase)*.018:0;hero.position.y-=pulse*.14;
    for(const ring of foam){const swell=1.025+.021*Math.sin(time*1.6);ring.scale.set(swell,1,swell);ring.material.opacity=.45+.25*Math.cos(time*1.6);}
    for(const [item,o] of Object.entries(actionTools)){o.visible=g?.item===item;if(!o.visible)continue;const k=g.t,reach=item==='grain'?Math.sin(k*Math.PI*2)*.75:0;o.position.set(s.x+(g.x-s.x)*.49+Math.cos(camAngle)*reach,hero.position.y+1.25+(item==='flint'?Math.cos(k*Math.PI*2)*.55:item==='flax'?k*1.1:pulse*.16),s.z+(g.z-s.z)*.49);o.material.rotation=item==='grain'?(k-.5)*3:item==='wood'?pulse*1.5:0;}
    for(const [id,o] of harvest)o.material.rotation=id===g?.id?pulse*.35:0;
    heroShadow.position.set(s.x,height(s.x,s.z)+.075,s.z);
    for(const {pivot,side} of gateDoors){
      const angle=s.chapter===5&&s.beat>=1?(s.beat>=2?0:.32):1.04;
      pivot.rotation.y+=(side*angle-pivot.rotation.y)*(1-Math.exp(-dt*2.5));
    }
    const roster=s.chapter+s.actor+s.beat;if(roster!==lastRoster){
      for(const [id,o] of people){o.material.map=tex(activeResident(id,s).sprite);o.visible=residentVisible(id,s);o.userData.shadow.visible=o.visible;}
      lastRoster=roster;
    }
    for(const tree of scenerySprites){
      const dx=tree.position.x-s.x,dz=tree.position.z-s.z,front=dx*Math.sin(camAngle)+dz*Math.cos(camAngle);
      const side=Math.abs(dx*Math.cos(camAngle)-dz*Math.sin(camAngle));
      tree.material.opacity=(front>0&&front<6&&side<Math.abs(tree.scale.x)*.44)?.32:1;
    }
    for(const [id,o] of harvest)o.visible=!(s.depleted[id]>Date.now());
    halo.visible=marker.visible=Boolean(target);
    if(target){const p=places[target],y=height(p.x,p.z);halo.position.set(p.x,y+.095,p.z);marker.position.set(p.x,y+3.8+.12*Math.sin(time*3.3),p.z);marker.rotation.y=time;}
    goalRing.visible=Boolean(waypoint);if(waypoint)goalRing.position.set(waypoint.x,height(waypoint.x,waypoint.z)+.12,waypoint.z);
    renderer.render(scene,camera);
  }
  function pick(x,y){
    uv.set(x/w*2-1,1-y/h*2);rc.setFromCamera(uv,camera);
    const hit=rc.intersectObjects(clickables.filter(o=>o.visible),false)[0];
    if(hit){const target=hit.object.userData.target;const p=target.kind==='place'?places[target.id]:nodes.find(n=>n.id===target.id);return {point:p,target};}
    plane.constant=0;rc.ray.intersectPlane(plane,point);
    for(let i=0;i<5;i++){plane.constant=-height(point.x,point.z);rc.ray.intersectPlane(plane,point);}
    const ground={x:point.x,z:point.z};
    // Let a fingertip land beside a low resource mesh.
    let best=null,min=w<640?15:10;
    for(const n of nodes){if(!harvest.get(n.id).visible)continue;const q=project(n.x,height(n.x,n.z)+.45,n.z);const delta=Math.hypot(q.x-x,q.y-y);if(delta<min){min=delta;best=n;}}
    return best?{point:best,target:{kind:'node',id:best.id}}:{point:ground};
  }
  function labels(){
    if(!currentState)return [];
    const list=[],s=currentState;
    for(const [id,p] of Object.entries(places)){
      const sq=(s.x-p.x)**2+(s.z-p.z)**2;
      if(!residentVisible(id,s)&&id!==dest||id!==dest&&sq>50||sq>475)continue;
      const q=project(p.x,height(p.x,p.z)+(id===dest?4.53:3.55),p.z);
      if(q.x>28&&q.x<w-28&&q.y>15&&q.y<h-20)list.push({...q,text:activeResident(id,s).name,kind:id===dest?'objective':'resident'});
    }
    if(s.effect){const q=project(s.effect.x,height(s.effect.x,s.effect.z)+2,s.effect.z);list.push({...q,text:s.effect.label,kind:'gain'});}
    return list;
  }
  return {frame,resize,pick,labels,isAtlas:false};
}
