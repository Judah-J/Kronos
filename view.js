import {stadium} from './stadium.js?v=20270101-saddle1';
import {roadArt} from './road-art.js?v=20270101-saddle1';
import {paperHit} from './cutouts.js?v=20270101-saddle1';
import {mounted} from './legends.js?v=20270101-saddle1';
import {legendArt} from './legend-art.js?v=20270101-saddle1';
import {installDistricts} from './paper-world.js?v=20270101-saddle1';
import {indoors,roomSites} from './districts.js?v=20270101-saddle1';
import {coastX,coastZ} from './island.js?v=20270101-saddle1';
import {installOlive} from './olive.js?v=20270101-saddle1';
import {installReign} from './empire-art.js?v=20270101-saddle1';
import {swim,deep,depthSites} from './depth.js?v=20270101-saddle1';
import {stationArt} from './work-art.js?v=20270101-saddle1';
import {shoreArt} from './shore-art.js?v=20270101-saddle1';
import {rescue} from './coasts.js?v=20270101-saddle1';
import {createSeasons} from './seasons.js?v=20270101-saddle1';
import {arenaArt} from './arena.js?v=20270101-saddle1';
import {installLandmarks} from './landmarks.js?v=20270101-saddle1';
import {animalPortrait,animalKinds,chargeSpeed} from './animals.js?v=20270101-saddle1';
import {portrait,appearance,lead} from './figures.js?v=20270101-saddle1';
import * as T from './vendor/three.module.min.js';
import {footing} from './ridges.js?v=20270101-saddle1';
import {charted} from './survey.js?v=20270101-saddle1';
import {flora,illustration} from './flora.js?v=20270101-saddle1';
import {buildWorld,foliage} from './terrain.js?v=20270101-saddle1';
import {places,nodes,height,activeResident,residentVisible,docks,shore,lands,coast,siteOnMap,siteAvailable,exploration} from './island.js?v=20270101-saddle1';
import {drawMap} from './map.js?v=20270101-saddle1';

export function createView(canvas){
  let renderer;
  try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});}
  catch{
    const replacement=canvas.cloneNode(false);canvas.replaceWith(replacement);canvas=replacement;
    let map,lastState,lastDest;
    return {isAtlas:true,frame(s,d){lastState=s;lastDest=d;map=drawMap(canvas,s,d);},resize(){if(lastState)map=drawMap(canvas,lastState,lastDest);},
      pick(x,y){const point=map.unproject(x,y);if(deep(lastState.z)){
        const obj=depthSites(lastState.deeds.reign).find(p=>Math.hypot(p.x-point.x,p.z-point.z)<1.8);
        return {point:obj||point,target:obj};
      }if(indoors(lastState.z)){
        const target=roomSites(lastState).find(o=>Math.hypot(point.x-o.x,point.z-o.z)<2.6);
        return {point:target||point,target};
      }if(!charted(lastState,point))return null;const near=[...Object.entries(places).filter(([id])=>siteOnMap(id,lastState)&&charted(lastState,places[id])).map(([id,p])=>({...p,id,kind:'place'})),...nodes.filter(n=>charted(lastState,n)&&!lastState.depleted[n.id]).map(n=>({...n,kind:'node'}))].sort((a,b)=>Math.hypot(a.x-point.x,a.z-point.z)-Math.hypot(b.x-point.x,b.z-point.z))[0];return near&&Math.hypot(near.x-point.x,near.z-point.z)<1.8?{point:near,target:near}:{point};},labels(){return [];}};
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65));
  renderer.setClearColor(0x588d85);
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-20,20,15,-15,.1,240);
  scene.fog=new T.Fog(0x83a19a,103,169);
  const pieces=buildWorld();pieces.forEach(o=>scene.add(o));
  const groundMesh=pieces.find(o=>o.userData.ground);
  const water=new T.Mesh(new T.PlaneGeometry(550,550),new T.MeshBasicMaterial({color:0x598e85}));water.rotation.x=-Math.PI/2;water.position.y=-.06;scene.add(water);
  const ship=new T.Group(),hull=new T.Mesh(new T.SphereGeometry(1,14,8),new T.MeshBasicMaterial({color:0x815334}));hull.scale.set(1,.44,2.4);ship.add(hull);
  const deck=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x302b25,side:T.DoubleSide}));deck.rotation.x=-Math.PI/2;deck.scale.set(.82,2.12,1);deck.position.y=.28;ship.add(deck);
  for(const z of [-1.2,-.35,.6,1.35]){const seat=new T.Mesh(new T.BoxGeometry(1.6,.12,.2),new T.MeshBasicMaterial({color:0xc39360}));seat.position.set(0,.35,z);ship.add(seat);}
  for(const side of [-1,1]){const oar=new T.Mesh(new T.CylinderGeometry(.045,.075,3,6),new T.MeshBasicMaterial({color:0xb48656}));oar.rotation.z=side*1.35;oar.position.set(side*1.4,.25,.3);ship.add(oar);const eye=new T.Mesh(new T.SphereGeometry(.14,10,8),new T.MeshBasicMaterial({color:0xd8c69e}));eye.scale.set(.3,.7,1.3);eye.position.set(side*.57,.1,1.8);ship.add(eye);}
  const regalia=new T.Group();ship.add(regalia);
  const stripe=new T.Mesh(new T.SphereGeometry(1,16,8),new T.MeshBasicMaterial({color:0x853d32}));
  stripe.scale.set(1.06,.14,2.52);stripe.position.y=.16;regalia.add(stripe);
  const mast=new T.Mesh(new T.CylinderGeometry(.065,.095,2.7,7),new T.MeshBasicMaterial({color:0xad8250}));mast.position.y=1.5;regalia.add(mast);
  const sail=new T.Mesh(new T.PlaneGeometry(1.9,1.47),new T.MeshBasicMaterial({color:0xa14835,side:T.DoubleSide}));
  sail.position.set(0,2.05,.07);regalia.add(sail);
  for(const y of [1.51,2.58]){const trim=new T.Mesh(new T.BoxGeometry(1.9,.12,.12),new T.MeshBasicMaterial({color:0xd0a368}));trim.position.set(0,y,.07);regalia.add(trim);}
  scene.add(ship);let boatYaw=0,boatLast=null;
  const waves=new T.ShaderMaterial({uniforms:{t:{value:0}},vertexShader:'varying vec2 p;void main(){vec4 v=modelMatrix*vec4(position,1.);p=v.xz;gl_Position=projectionMatrix*viewMatrix*v;}',fragmentShader:'varying vec2 p;uniform float t;void main(){float w=sin(p.y*2.+sin(p.x*.45+t*.5)+t*1.4);float a=smoothstep(.91,1.,w)*smoothstep(.2,.9,sin(p.x*.7-p.y*.3+t*.4));gl_FragColor=vec4(mix(vec3(.31,.52,.49),vec3(.62,.75,.65),a*.67),1.);}'});
  water.material=waves;
  const textureCache=new Map();
  function tex(name,mirror=false){
    const cacheKey=name+(mirror?'#left':'');
    if(!textureCache.has(cacheKey)){
      const stride=name.match(/^(.+)-stride-([0-7])$/);
      const animal=name.match(/^animal-(wolf|boar|goat|sheep|deer|horse|bird)-([0-5])$/);
      const file=name.startsWith('plant-')?illustration(name.slice(6)):animal?animalPortrait(animal[1],Number(animal[2])):stride?'./art/'+stride[1]+'-stride.webp':name.includes('.')?'./art/'+name:portrait(name);
      const tx=new T.TextureLoader().load(file);tx.colorSpace=T.SRGBColorSpace;tx.minFilter=T.LinearMipmapLinearFilter;if(stride){tx.repeat.x=mirror?-.125:.125;tx.offset.x=(Number(stride[2])+(mirror?1:0))/8;}else if(mirror){tx.repeat.x=-1;tx.offset.x=1;}textureCache.set(cacheKey,tx);
    }
    return textureCache.get(cacheKey);
  }
  // Keep paper scenery in the ordinary world pass. Only nearby performers
  // receive the same cutaway treatment as the player. In particular a tree,
  // kiln or shelter must not inherit the foreground pass just by using a sprite.
  function card(x,z,name,h){
    const material=new T.SpriteMaterial({map:tex(name),transparent:true,alphaTest:.12,depthWrite:false});
    const sprite=new T.Sprite(material);sprite.center.set(.5,.035);sprite.scale.set(h*.81,h,1);sprite.position.set(x,height(x,z)+.025,z);
    scene.add(sprite);return sprite;
  }
  function foreground(o){
    o.userData.figure=true;
    o.renderOrder=1.5; // above scenery, floor markers and gates, below hero and held items
    o.material.depthWrite=false;
    o.onBeforeRender=()=>{
      // Read world coordinates here so moving groups and local offsets are final.
      const m=o.matrixWorld.elements;
      const dx=m[12]-currentState.x,dz=m[14]-currentState.z;
      o.material.depthTest=dx*dx+dz*dz>16*16;
    };
    return o;
  }
  function person(x,z,name,h){return foreground(card(x,z,name,h));}
  function shadow(x,z,wide,deep){
    const shape=new T.Mesh(new T.CircleGeometry(1,20),new T.MeshBasicMaterial({color:0x453a27,opacity:.24,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
    shape.rotation.x=-Math.PI/2;shape.scale.set(wide,deep,1);shape.position.set(x,height(x,z)+.07,z);scene.add(shape);return shape;
  }
  const scenerySprites=[];
  function cutout(x,z,file,w,h,mirror=false){
    const o=card(x,z,file,h);o.scale.x=w;if(mirror)o.material.map=tex(file,true);o.center.y=.018;return o;
  }
  for(const f of foliage){
    if(f.kind==='olive')continue;
    const size=(f.kind==='olive'?4:5.35)*f.s;
    const tree=cutout(f.x,f.z,f.kind+'.webp',size*(f.kind==='olive'?1.01:.35),size,f.mirror);
    scenerySprites.push(tree);
    shadow(f.x-.1,f.z+.13,f.s*(f.kind==='olive'?1.11:.64),f.s*.51);
  }
  for(const f of flora()){
    const tree=cutout(f.x,f.z,'plant-'+f.kind,f.size*f.w,f.size,f.mirror);
    scenerySprites.push(tree);
    if(f.size>2.5)shadow(f.x,f.z,f.size*.26,f.size*.11);
  }
  const people=new Map(),harvest=new Map(),clickables=[];
  const updateDistricts=installDistricts(scene,tex,person,clickables);
  const updateOlive=installOlive(scene,person,clickables,shadow,card);
  const updateReign=installReign(scene,person,clickables);
  const updateLandmarks=installLandmarks(scene,clickables,person);
  const watchman=person(exploration.shade.x-4.65,exploration.shade.z+2.46,'watchman',3);
  for(const [id,p] of Object.entries(places)){
    if(id==='smithy')continue;
    if(p.work||id==='lampKiln'){
      const m=new T.TextureLoader().load(stationArt(id==='lampKiln'?'kiln':id));m.colorSpace=T.SRGBColorSpace;
      const o=new T.Sprite(new T.SpriteMaterial({map:m,alphaTest:.1,depthWrite:false}));
      o.position.set(p.x,height(p.x,p.z),p.z);o.center.set(.5,.05);o.scale.setScalar(id==='fire'?2.6:3.8);
      o.userData.target={kind:'place',id};scene.add(o);clickables.push(o);o.userData.station=true;scenerySprites.push(o);
      shadow(p.x,p.z,1.35,.55);continue;
    }
    if(p.site||id==='thorn'||id==='court')continue;
    const o=person(p.x,p.z,p.sprite,p.sprite==='giant'?5.9:p.sprite==='cyclops'?4.6:3.1);o.userData.shadow=shadow(p.x,p.z,.74,.44);o.userData.target={kind:'place',id};people.set(id,o);clickables.push(o);
  }
  for(const [i,n] of nodes.entries()){
    if(n.groveTree)continue;
    const shape={wood:['olive',3.85,3.85],flint:['outcrop',1.65,1.1],flax:['flax-plant',1.33,1.68],grain:['barley-plant',1.35,1.67],clay:['outcrop',1.6,.9]}[n.item];
    const o=n.wildOlive?cutout(n.x,n.z,'olive.webp',4.04*n.s,4*n.s,n.mirror):cutout(n.x,n.z,shape[0]+'.webp',shape[1],shape[2],i%2===0);
    if(n.wildOlive)shadow(n.x-.1,n.z+.13,1.11*n.s,.51*n.s);
    if(n.item==='clay')o.material.color.set(0xd16d3c);
    o.userData.normal=o.scale.clone();
    const remnant=cutout(n.x,n.z,n.item==='wood'?'branches.webp':shape[0]+'.webp',1.05,.35);
    remnant.material.color.set(n.item==='clay'?0xc76442:0xaa8756);
    remnant.visible=false;o.userData.remnant=remnant;
    if(n.item==='wood'){o.userData.olive=true;scenerySprites.push(o);}
    o.userData.target={kind:'node',id:n.id};harvest.set(n.id,o);clickables.push(o);
  }
  const foam=lands.map(l=>{const points=[];for(let i=0;i<180;i++){const a=i*Math.PI/90,r=coast(a);const x=l.rx*r*Math.cos(a),z=l.rz*r*Math.sin(a);const X=l.id==='main'?coastX(x):x,Z=l.id==='main'?coastZ(z):z;
      const inlet=l.id==='main'&&Z>50&&Math.abs(X-55)<9;
      points.push(new T.Vector3(X,inlet?-.5:0,Z));}const ring=new T.LineLoop(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:0xe0e0b4,transparent:true,opacity:.7}));ring.position.set(l.x,.15,l.z);scene.add(ring);return ring;});
  const chips=Array.from({length:9},()=>{
    const bit=new T.Mesh(new T.TetrahedronGeometry(.082),new T.MeshBasicMaterial());
    scene.add(bit);return bit;
  });
  const nymph=person(places.cave.x+1.8,places.cave.z-.6,'adrasteia',3);
  nymph.userData.target={kind:'place',id:'cave'};clickables.push(nymph);
  const wake=new T.Mesh(new T.RingGeometry(.9,1,30),new T.MeshBasicMaterial({color:0xb9d5bd,transparent:true,opacity:.6,side:T.DoubleSide}));wake.rotation.x=-Math.PI/2;scene.add(wake);
  const wildlife=new Map();
  function animalSprite(a){
    const h={wolf:1.85,boar:1.6,goat:1.9,sheep:1.6,deer:2.58,horse:3.1,bird:1.52}[a.kind],o=card(a.x,a.z,'animal-'+a.kind+'-0',h);
    o.scale.x=h*1.5;o.userData.target={kind:'animal',id:a.id};o.userData.shadow=shadow(a.x,a.z,h*.65,h*.25);clickables.push(o);
    const warning=new T.Line(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(new Float32Array(6),3)),new T.LineBasicMaterial({color:0xf8ad50,transparent:true,opacity:.9}));
    scene.add(warning);o.userData.warning=warning;wildlife.set(a.id,o);return o;
  }
  const slash=new T.Mesh(new T.RingGeometry(1.55,1.72,24,1,0,Math.PI*.8),new T.MeshBasicMaterial({color:0xf5cf83,transparent:true,opacity:.8,side:T.DoubleSide,depthWrite:false}));
  slash.rotation.x=-Math.PI/2;scene.add(slash);
  const lightning=new T.Line(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(new Float32Array(15),3)),new T.LineBasicMaterial({color:0xffe6a3}));scene.add(lightning);
  const chainGeometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(new Float32Array(96),3));
  const chain=new T.LineSegments(chainGeometry,new T.LineBasicMaterial({color:0xffe4a2}));chain.frustumCulled=false;scene.add(chain);
  const surge=new T.Mesh(new T.RingGeometry(.92,1,48),new T.MeshBasicMaterial({color:0xbde9e2,side:T.DoubleSide,transparent:true,depthWrite:false}));surge.rotation.x=-Math.PI/2;scene.add(surge);
  const environment=createSeasons(scene,canvas,person,clickables,scenerySprites);
  const coasts=shoreArt(scene,clickables,foreground);
  const arena=arenaArt(scene,person,tex,shadow);
  const hero=card(0,0,'kronos-bare',3.55),heroShadow=shadow(0,0,.85,.44);
  const halo=new T.Mesh(new T.RingGeometry(.84,.90,32),new T.MeshBasicMaterial({color:0xeac879,side:T.DoubleSide,depthWrite:false}));halo.rotation.x=-Math.PI/2;scene.add(halo);
  const goalRing=new T.Mesh(new T.RingGeometry(.4,.49,24),new T.MeshBasicMaterial({color:0xffe2a3,side:T.DoubleSide,transparent:true,opacity:.85}));goalRing.rotation.x=-Math.PI/2;scene.add(goalRing);
  let w=0,h=0,focus=new T.Vector3(),first=true,heroLook='',lastRoster='',currentState,dest,camAngle=.43;
  const rc=new T.Raycaster(),uv=new T.Vector2(),point=new T.Vector3(),plane=new T.Plane(new T.Vector3(0,1,0),0);
  function resize(){
    w=canvas.clientWidth;h=canvas.clientHeight;if(w&&h){renderer.setSize(w,h,false);camera.updateProjectionMatrix();}
  }
  function project(x,y,z){
    point.set(x,y,z).project(camera);return {x:(point.x+1)*w/2,y:(1-point.y)*h/2};
  }
  const roads=roadArt(scene,tex,clickables,shadow);
  const paintLegend=legendArt(scene,person,tex,clickables,card);
  let lens=0;
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  function frame(s,target,waypoint,dt,time){
    currentState=s;dest=target;
    if(!w||canvas.clientWidth!==w||canvas.clientHeight!==h)resize();
    const surface=footing(s.x,s.z);
    const targetView=s.deeds.thought.waiting?Math.max(11,9*h/w):s.working?Math.max(8,6*h/w):s.conversation?Math.max(10,7*h/w):rescue(s)?Math.max(27,32*h/w):s.deeds.isles.drum?Math.max(12,14*h/w):s.encounter?Math.max(23,20*h/w)/s.zoom:surface==='crest'?Math.max(27,21*h/w)/s.zoom:(w<640?20:Math.max(17,Math.min(23.5,51*h/w)))/s.zoom;
    lens=!lens||still.matches||s.encounter?targetView:lens+(targetView-lens)*(1-Math.exp(-dt*9));
    const view=lens;
    camera.left=-view*w/h/2;camera.right=-camera.left;camera.top=view/2;camera.bottom=-camera.top;camera.updateProjectionMatrix();
    if(s.z<-140||s.deeds.thought.waiting)target=null;
    const aim=new T.Vector3(s.x,height(s.x,s.z)+(s.deeds.reign.route?s.lift:0)+(s.conversation?1.55:.7),s.z);
    if(s.deeds.isles.drum)aim.set(places.shields.x,height(places.shields.x,places.shields.z)+.4,places.shields.z);
    if(s.deeds.thought.waiting)aim.set(places.judah.x+1,height(s.x,s.z)+2.3,places.judah.z);
    if(s.encounter){
      aim.x+=(s.encounter.x-s.x)*.4;aim.z+=(s.encounter.z-s.z)*.4;
    }
    if(first||Math.abs(focus.z-aim.z)>60){focus.copy(aim);camAngle=s.angle;first=false;}else{focus.lerp(aim,1-Math.exp(-dt*6));camAngle+=(s.angle-camAngle)*(1-Math.exp(-dt*12));}
    camera.position.set(focus.x+(s.conversation||still.matches?0:s.shake||0)*Math.sin(time*137)+Math.sin(camAngle)*53,focus.y+46,focus.z+Math.cos(camAngle)*53);camera.lookAt(focus);camera.updateMatrixWorld();
    hero.center.y=.035;
    hero.visible=heroShadow.visible=!s.conversation;
    const riding=mounted(s)&&s.deeds.legends.ride==='horse';
    const walking=s.moving&&!s.aboard&&!riding,phase=s.anim*Math.PI/.48;
    let look=appearance(lead(s),s);
    if(s.actor==='rhea'&&s.veiled&&s.deeds.legends.disguise>s.clock)look='weaver:';
    if(riding)look+=':ride';
    else if(s.deeds.thought.waiting||s.deeds.legends.seated>s.clock&&!s.moving)look+=':rest';
    else if(s.deeds.reign.route?.repair)look+=':spindle-step-'+Math.floor((s.deeds.reign.route.t||0)*7);
    else if(s.deeds.reign.route?.swing||s.deeds.reign.route?.ladder)look+=':climb-step-'+(Math.floor(s.anim/.13)%8);
    else if(s.gesture){
      const item=s.gesture.item;
      look+=':'+({wood:'axe',flint:'hammer',ore:'hammer',grain:'sickle',flax:'spindle',clay:'bowl'}[item]||'empty')+
         '-step-'+Math.min(7,Math.floor(s.gesture.t*8));
    }else if(s.clock-(s.deeds.thought.interact??-10)<.38&&!s.deeds.thought.waiting){
      look+=':bowl-step-'+Math.floor((s.clock-s.deeds.thought.interact)*19);
    }else if(surface==='ladder'){
      look+=':climb-step-'+(Math.floor(s.anim/.105)%8);
    }else if(walking||s.strike||s.charging){
      const frame=s.strike?Math.floor(s.strike.t*7):s.charging?Math.floor(3*s.charging):Math.floor(s.anim/.12)%8;
      look+='-step-'+frame;
    }
    if(!riding&&s.deeds.thought.water&&!s.conversation&&!s.gesture&&!s.encounter&&!s.strike&&Math.hypot(s.x-places.judah.x,s.z-places.judah.z)<15)look=appearance(lead(s),s)+':bowl-step-'+(walking?Math.floor(s.anim/.12)%8:0);
    if(look+s.facing!==heroLook){hero.material.map=tex(look,s.facing<0);heroLook=look+s.facing;}
    hero.scale.x=3.55*.81;hero.position.set(s.x,height(s.x,s.z)+.03+s.lift+(walking?.055*(1-Math.cos(phase*2)):0),s.z);
    nymph.visible=!s.conversation;
    // Keep both sisters readable when the view looks down the line between them.
    const cave=places.cave,dx=2.12*Math.cos(camAngle),dz=-2.12*Math.sin(camAngle);
    nymph.position.set(cave.x+dx,height(cave.x+dx,cave.z+dz)+.03,cave.z+dz);
    updateReign(s);updateOlive(s,camAngle,still.matches);
    updateLandmarks(s,dt,time);
    arena(s,time);coasts(s,still.matches,camAngle);
    watchman.visible=!s.conversation&&siteAvailable('shade',s)&&!s.deeds.open.shade;
    updateDistricts(s,time,camAngle);
    scene.fog.color.set(s.chapter===0&&s.beat<4?0x716562:0x83a19a);
    wake.visible=s.aboard&&s.moving;wake.position.set(s.x,.13,s.z);wake.scale.set(1.5+.5*Math.sin(time*4),2.9+.5*Math.sin(time*4),1);
    waves.uniforms.t.value=time;const moor=s.deeds.moor?.water||docks[s.port].water;regalia.visible=s.deeds.legends.gear.sail||s.edict==='keep'||s.deeds.quality.repair===2;ship.visible=s.chapter>=3||s.chapter===2&&s.beat>=2;ship.position.set(s.aboard?s.x:moor.x,.31+.12*Math.sin(time*2),s.aboard?s.z:moor.z);ship.rotation.z=.045*Math.sin(time*2);if(s.aboard&&s.moving&&boatLast){const yaw=Math.atan2(s.x-boatLast.x,s.z-boatLast.z),diff=Math.atan2(Math.sin(yaw-boatYaw),Math.cos(yaw-boatYaw));boatYaw+=diff*(1-Math.exp(-dt*5));}boatLast={x:s.x,z:s.z};ship.rotation.y=boatYaw;wake.rotation.z=-boatYaw;if(s.aboard)hero.position.y=.62+.12*Math.sin(time*2);
    const g=s.gesture,pulse=g?Math.sin(Math.PI*g.t):0;const contact=g?Math.sin(Math.PI*Math.min(1,g.t/.58)):0;hero.material.rotation=g?contact*({wood:.1,flint:-.13,ore:.16,flax:.07,grain:-.09,clay:.14}[g.item])*s.facing:walking?Math.sin(phase)*.018:0;hero.position.y-=pulse*.14;
    for(const ring of foam){const swell=1.025+.021*Math.sin(time*1.6);ring.scale.set(swell,1,swell);ring.material.opacity=.45+.25*Math.cos(time*1.6);}
    for(const [i,chip] of chips.entries()){
      chip.visible=!still.matches&&!!g&&g.t>.45;
      if(!chip.visible)continue;
      const a=i*2.4,f=(g.t-.45)*1.82;
      chip.material.color.set(g.item==='flint'||g.item==='ore'?0xffdb78:g.item==='wood'?0xb06d38:g.item==='clay'?0xd65a3b:0xa8a057);
      chip.position.set(g.x+Math.cos(a)*f,height(g.x,g.z)+.5+f*3.5*(1-f),g.z+Math.sin(a)*f);
      chip.scale.setScalar(1.3-f);chip.rotation.x=f*12;
    }
    heroShadow.position.set(s.x,height(s.x,s.z)+.075,s.z);
    const roster=String(indoors(s.z))+String(s.deeds.thread)+String(s.deeds.brothers?.poseidon)+String(s.deeds.brothers?.hades)+String(!!s.conversation)+String(s.deeds.fallen)+s.chapter+s.actor+s.beat+(s.encounter?.kind||'');if(roster!==lastRoster){
      for(const [id,o] of people){o.material.map=tex(appearance(activeResident(id,s).sprite,s));o.visible=(!s.conversation||Math.hypot(s.x-places[id].x,s.z-places[id].z)>9)&&residentVisible(id,s)&&id!==s.encounter?.home.id;o.userData.shadow.visible=o.visible;}
      lastRoster=roster;
    }
    for(const a of s.wildlife||[]){
      const o=wildlife.get(a.id)||animalSprite(a),alive=a.hp>0;o.visible=alive;o.userData.shadow.visible=alive;
      o.material.map=tex('animal-'+a.kind+'-'+(a.grazing?4+Math.floor(time*2)%2:Math.floor(a.anim*7)%4),a.facing<0);
      o.position.set(a.x,height(a.x,a.z)+.03+(a.kind==='bird'?.1*Math.abs(Math.sin(time*4+a.phase)):0),a.z);
      o.material.rotation=a.mode==='windup'?.07*Math.sin(time*15):0;
      o.userData.shadow.position.set(a.x,height(a.x,a.z)+.06,a.z);
      const warning=o.userData.warning;warning.visible=alive&&a.mode==='windup';
      if(warning.visible){
        const scale=chargeSpeed*animalKinds[a.kind].charge/(Math.hypot(a.dx,a.dz)||1);
        const x=a.x+a.dx*scale,z=a.z+a.dz*scale,attr=warning.geometry.getAttribute('position');
        attr.setXYZ(0,a.x,height(a.x,a.z)+.16,a.z);
        attr.setXYZ(1,x,height(x,z)+.16,z);
        attr.needsUpdate=true;warning.geometry.computeBoundingSphere();
      }
    }
    hero.renderOrder=2;
    // Leave the hull in front of the sailor's feet.
    hero.material.depthTest=!!s.aboard;
    hero.material.opacity=swim(s)&&s.deeds.reign.dive>s.clock?.34:s.diversion?1:s.veiled?.32:s.hurt?.64+.3*Math.cos(time*35):1;
    hero.material.rotation+=(s.charging*.17-(s.dodging?.38:0))*s.facing;
    hero.scale.y=(swim(s)?s.deeds.reign.dive>s.clock?1.35:2.35:3.55)+(s.dodging?-.52:.034*Math.sin(time*3));
    const strike=s.conversation?null:s.strike;
    slash.visible=['sickle','staff'].includes(strike?.kind);
    lightning.visible=strike?.kind==='bolt';
    paintLegend(s,hero,time);roads(s,time);
    chain.visible=strike?.kind==='chain';surge.visible=strike?.kind==='surge';
    if(chain.visible){
      const positions=chainGeometry.getAttribute('position');
      let start=strike,index=0;
      for(const end of strike.targets){
        const first=height(start.x,start.z)+1.1,last=height(end.x,end.z)+1;
        let x=start.x,y=first,z=start.z;
        for(let i=1;i<=4;i++){
          const fraction=i/4,zigzag=i<4?(i%2?.3:-.3):0;
          const nextX=start.x+(end.x-start.x)*fraction,nextY=first+(last-first)*fraction+zigzag,nextZ=start.z+(end.z-start.z)*fraction+zigzag;
          positions.setXYZ(index++,x,y,z);positions.setXYZ(index++,nextX,nextY,nextZ);
          x=nextX;y=nextY;z=nextZ;
        }
        start=end;
      }
      chainGeometry.setDrawRange(0,index);positions.needsUpdate=true;
    }
    if(surge.visible){
      surge.position.set(strike.x,height(strike.x,strike.z)+.32,strike.z);
      surge.scale.setScalar(1+strike.t*5.3);surge.material.opacity=1-strike.t;
    }
    if(strike){
      const a=slash.visible?Math.atan2(strike.tz-strike.z,strike.tx-strike.x):0;
      slash.position.set(strike.x,height(strike.x,strike.z)+.85,strike.z);slash.rotation.z=-a-Math.PI*.4+(strike.t-.5)*1.7;
      slash.scale.setScalar(strike.heavy?2.35:1.65);slash.material.opacity=1-strike.t;
      if(lightning.visible){const attr=lightning.geometry.getAttribute('position');for(let i=0;i<5;i++){const t=i/4;attr.setXYZ(i,strike.x+(strike.tx-strike.x)*t,height(strike.x,strike.z)+1.6+(i%2?.35:0),strike.z+(strike.tz-strike.z)*t+(i%2?.25:0));}attr.needsUpdate=true;}
      const swing=Math.sin(strike.t*Math.PI);
      hero.material.rotation+=swing*({kronos:-.26,zeus:.12,poseidon:-.18,hades:-.34,rhea:.19,demeter:.18,hermes:.24,persephone:.2})[s.actor]*s.facing;
      slash.material.color.set(({poseidon:0x9fe8f2,hades:0xd0b5ff,rhea:0xff9766})[s.actor]||0xffda84);
    }
    for(const tree of scenerySprites){
      const dx=tree.position.x-s.x,dz=tree.position.z-s.z,front=dx*Math.sin(camAngle)+dz*Math.cos(camAngle);
      const side=Math.abs(dx*Math.cos(camAngle)-dz*Math.sin(camAngle));
      tree.material.opacity=(front>0&&front<6&&side<Math.abs(tree.scale.x)*.44)?.32:1;
    }
    for(const [id,o] of harvest){
      const active=id===g?.id;
      o.visible=!(s.depleted[id]>Date.now());o.userData.remnant.visible=!o.visible;
      o.material.rotation=active&&!still.matches?pulse*.2+(g.item==='wood'?g.progress**3:0):0;
      o.scale.copy(o.userData.normal);
      if(active)o.scale.y*=1-g.progress*(g.item==='flax'?-.26:.46);
    }
    halo.visible=!s.deeds.isles.drum&&!(s.chapter===7&&s.beat===1&&!s.deeds.thread)&&!indoors(s.z)&&Boolean(target)&&!s.encounter&&charted(s,places[target]);
    if(halo.visible){const p=places[target],y=height(p.x,p.z);halo.position.set(p.x,y+.095,p.z);}
    goalRing.visible=Boolean(waypoint);if(waypoint)goalRing.position.set(waypoint.x,height(waypoint.x,waypoint.z)+.12,waypoint.z);
    environment(s,time,camAngle);
    renderer.render(scene,camera);
  }
  function pickable(o){
    if(o.userData.clickable===false||!o.userData.target)return false;
    if(o.userData.olive&&Math.hypot(o.position.x-currentState.x,o.position.z-currentState.z)>=90)return false;
    for(let p=o;p;p=p.parent)if(!p.visible)return false;
    return true;
  }
  function pick(x,y){
    uv.set(x/w*2-1,1-y/h*2);rc.setFromCamera(uv,camera);
    const hits=rc.intersectObjects(clickables.filter(pickable),false);
    // A click on a painted figure belongs to it. Transparent margins still
    // pass through to resources, furniture or the ground underneath.
    const hit=hits.find(p=>p.object.userData.figure&&!p.object.material.depthTest&&paperHit(p))||hits.find(paperHit);
    if(hit){const target=hit.object.userData.target;
      if(target.kind==='trail')return {point:target,target:null};
      if(target.kind==='bronze'||target.kind==='legend')return {point:target,target};
      const p=target.kind==='inside'||target.kind==='interior'?target:target.kind==='villager'?currentState.locals.find(v=>v.id===target.id):target.kind==='place'?places[target.id]:target.kind==='animal'?currentState.wildlife.find(a=>a.id===target.id):nodes.find(n=>n.id===target.id);return {point:p,target};}
    plane.constant=0;rc.ray.intersectPlane(plane,point);
    for(let i=0;i<5;i++){plane.constant=-height(point.x,point.z);rc.ray.intersectPlane(plane,point);}
    const ground={x:point.x,z:point.z};
    if(!indoors(currentState.z)&&currentState.z>-104&&currentState.z<79&&!currentState.aboard){
      const top=rc.intersectObject(groundMesh,false)[0];
      if(top&&!(currentState.deeds.reign.bridge&&ground.x>=53&&ground.x<=69&&Math.abs(ground.z-13)<1.7)){
        ground.x=top.point.x;ground.z=top.point.z;
      }
    }
    // Let a fingertip land beside a low resource mesh.
    let best=null,min=w<640?15:10;
    for(const n of nodes){if(!harvest.get(n.id)?.visible)continue;const q=project(n.x,height(n.x,n.z)+.45,n.z);const delta=Math.hypot(q.x-x,q.y-y);if(delta<min){min=delta;best=n;}}
    return best?{point:best,target:{kind:'node',id:best.id}}:{point:ground};
  }
  function labels(){
    if(!currentState||currentState.deeds.isles.drum)return [];
    const list=[],s=currentState;
    if(s.near?.kind==='legend'&&!s.conversation)list.push({...project(s.near.x,height(s.near.x,s.near.z)+3.4,s.near.z),text:s.near.name,kind:'resident'});
    if(indoors(s.z)){
      if(s.encounter||s.conversation)return [];
      const p=roomSites(s).filter(p=>Math.hypot(p.x-s.x,p.z-s.z)<10).sort((a,b)=>Math.hypot(a.x-s.x,a.z-s.z)-Math.hypot(b.x-s.x,b.z-s.z))[0];
      return p?[{...project(p.x,height(p.x,p.z)+4.7,p.z),text:p.title,kind:p.key==='court'?'objective':'resident'}]:[];
    }
    if(deep(s.z)){
      for(const p of depthSites(s.deeds.reign)){
        const q=project(p.x,3.45,p.z);
        if(Math.hypot(p.x-s.x,p.z-s.z)<8&&q.y>(w<620?113:51)&&q.y<h-88&&q.x>40&&q.x<w-40)
          list.push({...q,text:p.title,kind:'resident'});
      }
      return list;
    }
    for(const [id,p] of Object.entries(places)){
      if(id==='dragon'||s.deeds.isles.drum||p.shoreSite&&p.land!=='sea'&&Math.hypot(s.x-p.x,s.z-p.z)<3)continue;
      if(s.chapter===7&&!s.deeds.thread&&((s.beat===1&&id==='field')||(s.beat===5&&id==='gates')))continue;
      if(p.reflection&&(!s.deeds.thought.met||s.deeds.thought.waiting)||s.z<-140||s.encounter||id==='thorn'&&dest!=='thorn')continue;
      const sq=(s.x-p.x)**2+(s.z-p.z)**2;
      if(sq>230||!charted(s,p))continue;
      if(id==='court'&&sq>90||id==='shade'&&s.z<p.z-1||id==='vault'&&sq<4)continue;
      if(p.site?(!siteAvailable(id,s)||sq>78||sq<2&&p.landmark):(id!=='court'&&!residentVisible(id,s)&&id!==dest||id!==dest&&sq>50))continue;
      const actor=people.get(id);
      const top=actor?.visible?actor.scale.y*1.35+.55:0;
      const q=project(p.x,height(p.x,p.z)+Math.max(top,id==='smithy'?11.65:p.site?(['tide','shade','cliff','well','brittle','den','vault','tower'].includes(id)?8.2:['arena','nightGate','nightGrove'].includes(id)?6.4:3.8):id===dest?4.53:3.55),p.z);
      if(q.x>28&&q.x<w-28&&q.y>15&&q.y<h-20)list.push({...q,text:id==='smithy'?p.name:id==='vault'&&s.deeds.vault?'Counting House':id==='brittle'&&s.deeds.open.brittle?'Quarry stair':p.site||id==='court'?p.name:activeResident(id,s).name,kind:id===dest?'objective':'resident'});
    }
    for(const a of (s.wildlife||[]).filter(a=>a.hp>0&&a.kind!=='bird'&&Math.hypot(a.x-s.x,a.z-s.z)<(animalKinds[a.kind].charge?13:a.hp<animalKinds[a.kind].hp?10:3.8)).sort((a,b)=>Math.hypot(a.x-s.x,a.z-s.z)-Math.hypot(b.x-s.x,b.z-s.z)).slice(0,2)){const q=project(a.x,height(a.x,a.z)+2.7,a.z);if(q.x>20&&q.x<w-20&&q.y>20&&q.y<h-20)list.push({...q,text:animalKinds[a.kind].name+' · '+a.hp+'/'+animalKinds[a.kind].hp,kind:animalKinds[a.kind].charge?'enemy':'resident'});}
    if(!s.encounter)for(const p of s.locals){
      const d=Math.hypot(p.x-s.x,p.z-s.z);
      if(p.remark&&d<9)list.push({...project(p.x,height(p.x,p.z)+3.6,p.z),text:p.remark,kind:'chatter'});
      else if(d<4.5)list.push({...project(p.x,height(p.x,p.z)+3,p.z),text:p.name,kind:'visitor'});
    }
    if(s.effect?.label){const q=project(s.effect.x,height(s.effect.x,s.effect.z)+2,s.effect.z);list.push({...q,text:s.effect.label,kind:'gain'});}
    if(s.encounter)return [];
    const rank=p=>p.kind==='gain'?0:p.kind==='objective'?1:p.kind==='chatter'?2:3;
    return list.sort((a,b)=>rank(a)-rank(b)||Math.hypot(a.x-w/2,a.y-h/2)-Math.hypot(b.x-w/2,b.y-h/2)).slice(0,1);
  }
  const screenPoint=p=>project(p.x,height(p.x,p.z)+.25,p.z);
  return {frame,resize,pick,labels,screenPoint,isAtlas:false,venue:stadium(renderer,tex)};
}
