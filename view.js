import {installOlive} from './olive.js?v=20261218-olive1';
import {installReign} from './empire-art.js?v=20261218-olive1';
import {swim,deep,depthSites} from './depth.js?v=20261218-olive1';
import {stationArt} from './work-art.js?v=20261218-olive1';
import {createSeasons} from './seasons.js?v=20261218-olive1';
import {arenaArt} from './arena.js?v=20261218-olive1';
import {installLandmarks} from './landmarks.js?v=20261218-olive1';
import {animalPortrait,animalKinds} from './animals.js?v=20261218-olive1';
import {portrait,appearance,lead} from './figures.js?v=20261218-olive1';
import * as T from './vendor/three.module.min.js';
import {ridges,footing} from './ridges.js?v=20261218-olive1';
import {charted} from './survey.js?v=20261218-olive1';
import {flora,illustration} from './flora.js?v=20261218-olive1';
import {buildWorld,foliage,brook,terrace} from './terrain.js?v=20261218-olive1';
import {places,nodes,height,mainScale,activeResident,residentVisible,docks,shore,barrier,lands,coast,siteOnMap,siteAvailable,exploration} from './island.js?v=20261218-olive1';
import {drawMap} from './map.js?v=20261218-olive1';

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
      }if(!charted(lastState,point))return null;const near=[...Object.entries(places).filter(([id])=>siteOnMap(id,lastState)&&charted(lastState,places[id])).map(([id,p])=>({...p,id,kind:'place'})),...nodes.filter(n=>charted(lastState,n)&&!lastState.depleted[n.id]).map(n=>({...n,kind:'node'}))].sort((a,b)=>Math.hypot(a.x-point.x,a.z-point.z)-Math.hypot(b.x-point.x,b.z-point.z))[0];return near&&Math.hypot(near.x-point.x,near.z-point.z)<1.8?{point:near,target:near}:{point};},labels(){return [];}};
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65));
  renderer.setClearColor(0x588d85);
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-20,20,15,-15,.1,240);
  scene.fog=new T.Fog(0x83a19a,103,169);
  buildWorld().forEach(o=>scene.add(o));
  const heights=ridges.map(terrace);
  for(const {cliff,walk} of heights)scene.add(cliff,walk);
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
  for(const f of flora()){
    const tree=cutout(f.x,f.z,'plant-'+f.kind,f.size*f.w,f.size,f.mirror);
    scenerySprites.push(tree);
    if(f.size>2.5)shadow(f.x,f.z,f.size*.26,f.size*.11);
  }
  const gateDoors=[];
  for(const side of [-1,1]){
    const pivot=new T.Group();pivot.position.set(places.gates.x+1.4*side,height(places.gates.x,places.gates.z),places.gates.z-2.17);
    const door=new T.Mesh(new T.BoxGeometry(1.4,3.37,.22),new T.MeshBasicMaterial({color:0x695543}));door.position.set(-side*.70,1.69,0);pivot.add(door);
    for(let j=0;j<3;j++){const bar=new T.Mesh(new T.BoxGeometry(.07,3.0,.09),new T.MeshBasicMaterial({color:0xb58b5c}));bar.position.set(-side*(.25+j*.45),1.7,.15);pivot.add(bar);}
    pivot.rotation.y=side*1.04;gateDoors.push({pivot,side});scene.add(pivot);
  }
  // Painted figures sit on the temple pediment in the same pottery palette as the cast.
  for(const [i,name] of ['rhea','hades','zeus','poseidon','kronos'].entries()){
    const h=i===2?1.18:.8,frieze=new T.Mesh(new T.PlaneGeometry(h*.81,h),new T.MeshBasicMaterial({map:tex(name),transparent:true,alphaTest:.08,side:T.DoubleSide}));
    frieze.position.set(16.5*mainScale+(i-2)*1.6,height(16.5*mainScale,-17*mainScale)+7.04+h/2,(-17+4.9)*mainScale+.05);scene.add(frieze);
  }
  for(let i=0;i<6;i++){
    const statue=new T.Mesh(new T.PlaneGeometry(1.7,4.4),new T.MeshBasicMaterial({map:tex('caryatid.svg'),transparent:true,alphaTest:.08,side:T.DoubleSide}));
    statue.position.set((25-2.35+i*.94)*mainScale,height(25*mainScale,-13.5*mainScale)+.65+2.2,(-13.5+1.75)*mainScale+.5);scene.add(statue);
  }
  const vendors=['baker','weaver'].map((id,index)=>person(places.court.x-7+index*3,places.court.z+3.67+index*2.2,id,2.85));
  const people=new Map(),harvest=new Map(),clickables=[];
  const updateOlive=installOlive(scene,person,clickables,shadow);
  const updateReign=installReign(scene,person,clickables);
  const updateLandmarks=installLandmarks(scene,clickables,person);
  const watchman=person(exploration.shade.x-.74,exploration.shade.z+2.96,'watchman',3);
  for(const [id,p] of Object.entries(places)){
    if(p.work||id==='lampKiln'){
      const m=new T.TextureLoader().load(stationArt(id==='lampKiln'?'kiln':id));m.colorSpace=T.SRGBColorSpace;
      const o=new T.Sprite(new T.SpriteMaterial({map:m,alphaTest:.1,depthWrite:false}));
      o.position.set(p.x,height(p.x,p.z),p.z);o.center.set(.5,.05);o.scale.setScalar(id==='fire'?2.6:3.8);
      o.userData.target={kind:'place',id};scene.add(o);clickables.push(o);o.userData.station=true;scenerySprites.push(o);
      shadow(p.x,p.z,1.35,.55);continue;
    }
    if(p.site||id==='thorn')continue;
    const o=person(p.x,p.z,p.sprite,3.1);o.userData.shadow=shadow(p.x,p.z,.74,.44);o.userData.target={kind:'place',id};people.set(id,o);clickables.push(o);
  }
  for(const [i,n] of nodes.entries()){
    const shape={wood:['olive',3.85,3.85],flint:['outcrop',1.65,1.1],flax:['flax-plant',1.33,1.68],grain:['barley-plant',1.35,1.67],clay:['outcrop',1.6,.9]}[n.item];
    const o=cutout(n.x,n.z,shape[0]+'.webp',shape[1],shape[2],i%2===0);
    if(n.item==='clay')o.material.color.set(0xd16d3c);
    o.userData.normal=o.scale.clone();
    const remnant=cutout(n.x,n.z,n.item==='wood'?'branches.webp':shape[0]+'.webp',1.05,.35);
    remnant.material.color.set(n.item==='clay'?0xc76442:0xaa8756);
    remnant.visible=false;o.userData.remnant=remnant;
    if(n.item==='wood'){o.userData.olive=true;scenerySprites.push(o);}
    o.userData.target={kind:'node',id:n.id};harvest.set(n.id,o);clickables.push(o);
  }
  const foam=lands.map(l=>{const points=[];for(let i=0;i<180;i++){const a=i*Math.PI/90,r=coast(a);points.push(new T.Vector3(l.rx*r*Math.cos(a),0,l.rz*r*Math.sin(a)));}const ring=new T.LineLoop(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:0xe0e0b4,transparent:true,opacity:.7}));ring.position.set(l.x,.15,l.z);scene.add(ring);return ring;});
  // A shallow stream leading south from the spring, with clay along its banks.
  const edge=[];
  for(const {x,z} of brook){
    if(shore(x,z)<-.012)break;
    for(const off of [-.67,.67])edge.push(x+off,height(x+off,z)+.065,z);
  }
  const river=new T.BufferGeometry();
  river.setAttribute('position',new T.Float32BufferAttribute(edge,3));
  river.setIndex(Array.from({length:edge.length/6-1},(_,i)=>[0,1,2,2,1,3].map(n=>2*i+n)).flat());
  scene.add(new T.Mesh(river,new T.MeshBasicMaterial({color:0x468585,side:T.DoubleSide})));
  const chips=Array.from({length:9},()=>{
    const bit=new T.Mesh(new T.TetrahedronGeometry(.082),new T.MeshBasicMaterial());
    scene.add(bit);return bit;
  });
  const nymph=person(places.cave.x+1.8,places.cave.z-.6,'adrasteia',3);
  const seal=new T.Mesh(new T.DodecahedronGeometry(1.9),new T.MeshBasicMaterial({color:0x957652}));seal.position.set(barrier.x,height(barrier.x,barrier.z)+.5,barrier.z);scene.add(seal);
  const obstacles=['altar','metis','gates'].map((id,i)=>{const p=places[id],o=new T.Mesh(new T.OctahedronGeometry(1.45),new T.MeshBasicMaterial({color:[0xc38e50,0x6fadae,0x433849][i],transparent:true,opacity:.86}));o.position.set(p.x+1.8,height(p.x,p.z)+1.35,p.z);scene.add(o);return o;});
  const wake=new T.Mesh(new T.RingGeometry(.9,1,30),new T.MeshBasicMaterial({color:0xb9d5bd,transparent:true,opacity:.6,side:T.DoubleSide}));wake.rotation.x=-Math.PI/2;scene.add(wake);
  const wildlife=new Map();
  function animalSprite(a){
    const h={wolf:1.85,boar:1.6,goat:1.9,sheep:1.6,deer:2.58,horse:3.1,bird:1.52}[a.kind],o=person(a.x,a.z,'animal-'+a.kind+'-0',h);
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
  const arena=arenaArt(scene,person,tex,shadow);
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
  let lens=0;
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  function frame(s,target,waypoint,dt,time){
    currentState=s;dest=target;
    if(!w||canvas.clientWidth!==w||canvas.clientHeight!==h)resize();
    const surface=footing(s.x,s.z);
    const targetView=s.deeds.thought.waiting?Math.max(11,9*h/w):s.working?Math.max(8,6*h/w):s.conversation?Math.max(10,7*h/w):s.encounter?Math.max(23,20*h/w)/s.zoom:surface==='crest'?Math.max(27,21*h/w)/s.zoom:(w<640?20:Math.max(17,Math.min(23.5,51*h/w)))/s.zoom;
    lens=!lens||still.matches||s.encounter?targetView:lens+(targetView-lens)*(1-Math.exp(-dt*9));
    const view=lens;
    camera.left=-view*w/h/2;camera.right=-camera.left;camera.top=view/2;camera.bottom=-camera.top;camera.updateProjectionMatrix();
    if(s.z<-140||s.deeds.thought.waiting)target=null;
    const aim=new T.Vector3(s.x,height(s.x,s.z)+(s.conversation?1.55:.7),s.z);
    if(s.deeds.thought.waiting)aim.set(places.judah.x+1,height(s.x,s.z)+2.3,places.judah.z);
    if(s.encounter){
      aim.x+=(s.encounter.x-s.x)*.4;aim.z+=(s.encounter.z-s.z)*.4;
    }
    if(first||Math.abs(focus.z-aim.z)>60){focus.copy(aim);camAngle=s.angle;first=false;}else{focus.lerp(aim,1-Math.exp(-dt*6));camAngle+=(s.angle-camAngle)*(1-Math.exp(-dt*12));}
    camera.position.set(focus.x+(still.matches?0:s.shake||0)*Math.sin(time*137)+Math.sin(camAngle)*53,focus.y+46,focus.z+Math.cos(camAngle)*53);camera.lookAt(focus);camera.updateMatrixWorld();
    for(const hill of heights){
      const dx=hill.p.x-s.x,dz=hill.p.z-s.z;
      const near=dx*Math.sin(camAngle)+dz*Math.cos(camAngle);
      const side=Math.abs(dx*Math.cos(camAngle)-dz*Math.sin(camAngle));
      const fade=surface!=='crest'&&near>0&&near<16&&side<8.2;
      if(hill.fade!==fade){
        hill.fade=fade;
        const m=hill.cliff.material;
        m.transparent=fade;m.opacity=fade?.42:1;m.depthWrite=!fade;m.needsUpdate=true;
      }
    }
    hero.visible=heroShadow.visible=!s.conversation;
    const walking=s.moving&&!s.aboard,phase=s.anim*Math.PI/.48;
    let look=appearance(lead(s),s);
    if(s.deeds.thought.waiting)look+=':rest';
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
    if(s.deeds.thought.water&&!s.conversation&&!s.gesture&&!s.encounter&&!s.strike&&Math.hypot(s.x-places.judah.x,s.z-places.judah.z)<15)look=appearance(lead(s),s)+':bowl-step-'+(walking?Math.floor(s.anim/.12)%8:0);
    if(look+s.facing!==heroLook){hero.material.map=tex(look,s.facing<0);heroLook=look+s.facing;}
    hero.scale.x=3.55*.81;hero.position.set(s.x,height(s.x,s.z)+.03+s.lift+(walking?.055*(1-Math.cos(phase*2)):0),s.z);
    nymph.visible=!s.conversation;
    updateReign(s);updateOlive(s,camAngle,still.matches);
    updateLandmarks(s,dt,time);
    arena(s,time);
    watchman.visible=siteAvailable('shade',s)&&!s.deeds.open.shade;
    vendors.forEach((vendor,i)=>{vendor.visible=s.edict==='share';vendor.material.rotation=.019*Math.sin(time*1.8+i);});
    seal.visible=s.chapter===0&&s.beat<4;scene.fog.color.set(seal.visible?0x716562:0x83a19a);
    obstacles.forEach((o,i)=>{o.visible=s.chapter===4&&s.beat>=1&&s.beat<i+2;o.rotation.y=time*.55;});
    wake.visible=s.aboard&&s.moving;wake.position.set(s.x,.13,s.z);wake.scale.set(1.5+.5*Math.sin(time*4),2.9+.5*Math.sin(time*4),1);
    waves.uniforms.t.value=time;const moor=docks[s.port].water;regalia.visible=s.edict==='keep'||s.deeds.quality.repair===2;ship.visible=s.chapter>=3||s.chapter===2&&s.beat>=2;ship.position.set(s.aboard?s.x:moor.x,.31+.12*Math.sin(time*2),s.aboard?s.z:moor.z);ship.rotation.z=.045*Math.sin(time*2);if(s.aboard&&s.moving&&boatLast){const yaw=Math.atan2(s.x-boatLast.x,s.z-boatLast.z),diff=Math.atan2(Math.sin(yaw-boatYaw),Math.cos(yaw-boatYaw));boatYaw+=diff*(1-Math.exp(-dt*5));}boatLast={x:s.x,z:s.z};ship.rotation.y=boatYaw;wake.rotation.z=-boatYaw;if(s.aboard)hero.position.y=.62+.12*Math.sin(time*2);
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
    for(const {pivot,side} of gateDoors){
      const angle=s.chapter===5&&s.beat>=1?(s.beat>=2?0:.32):1.04;
      pivot.rotation.y+=(side*angle-pivot.rotation.y)*(1-Math.exp(-dt*2.5));
    }
    const roster=String(s.deeds.thread)+String(!!s.conversation)+String(s.deeds.fallen)+s.chapter+s.actor+s.beat+(s.encounter?.kind||'');if(roster!==lastRoster){
      for(const [id,o] of people){o.material.map=tex(appearance(activeResident(id,s).sprite,s));o.visible=!(s.deeds.thread==='hymn'&&activeResident(id,s).sprite==='demeter')&&(!s.conversation||Math.hypot(s.x-places[id].x,s.z-places[id].z)>9)&&residentVisible(id,s)&&id!==s.encounter?.home.id;o.userData.shadow.visible=o.visible;}
      lastRoster=roster;
    }
    for(const a of s.wildlife||[]){
      const o=wildlife.get(a.id)||animalSprite(a),alive=a.hp>0;o.visible=alive;o.userData.shadow.visible=alive;
      o.material.map=tex('animal-'+a.kind+'-'+(a.grazing?4+Math.floor(time*2)%2:Math.floor(a.anim*7)%4),a.facing<0);
      o.position.set(a.x,height(a.x,a.z)+.03+(a.kind==='bird'?.1*Math.abs(Math.sin(time*4+a.phase)):0),a.z);
      o.material.rotation=a.mode==='windup'?.07*Math.sin(time*15):0;
      o.userData.shadow.position.set(a.x,height(a.x,a.z)+.06,a.z);
      const warning=o.userData.warning;warning.visible=alive&&a.mode==='windup';
      if(warning.visible){const len=Math.hypot(a.dx,a.dz)||1,attr=warning.geometry.getAttribute('position');attr.setXYZ(0,a.x,height(a.x,a.z)+.16,a.z);attr.setXYZ(1,a.x+a.dx/len*6,height(a.x+a.dx/len*6,a.z+a.dz/len*6)+.16,a.z+a.dz/len*6);attr.needsUpdate=true;}
    }
    hero.renderOrder=2;
    // Painted walls can pass between the camera and the hero in the siege or a small room.
    hero.material.depthTest=!(deep(s.z)||s.encounter||s.near&&places[s.near.id]?.venture);
    hero.material.opacity=swim(s)&&s.deeds.reign.dive>s.clock?.34:s.veiled?.32:s.hurt?.64+.3*Math.cos(time*35):1;
    hero.material.rotation+=(s.charging*.17-(s.dodging?.38:0))*s.facing;
    hero.scale.y=(swim(s)?s.deeds.reign.dive>s.clock?1.35:2.35:3.55)+(s.dodging?-.52:.034*Math.sin(time*3));
    const strike=s.strike;
    slash.visible=['sickle','staff'].includes(strike?.kind);
    lightning.visible=strike?.kind==='bolt';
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
      hero.material.rotation+=swing*({kronos:-.26,zeus:.12,poseidon:-.18,hades:-.34,rhea:.19})[s.actor]*s.facing;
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
    halo.visible=marker.visible=Boolean(target)&&!s.encounter&&charted(s,places[target]);
    if(halo.visible){const p=places[target],y=height(p.x,p.z);halo.position.set(p.x,y+.095,p.z);marker.position.set(p.x,y+3.8+.12*Math.sin(time*3.3),p.z);marker.rotation.y=time;}
    goalRing.visible=Boolean(waypoint);if(waypoint)goalRing.position.set(waypoint.x,height(waypoint.x,waypoint.z)+.12,waypoint.z);
    environment(s,time,camAngle);
    renderer.render(scene,camera);
  }
  function pick(x,y){
    uv.set(x/w*2-1,1-y/h*2);rc.setFromCamera(uv,camera);
    const hit=rc.intersectObjects(clickables.filter(o=>o.visible&&o.parent?.visible!==false&&o.userData.clickable!==false),false)[0];
    if(hit){const target=hit.object.userData.target;const p=target.kind==='inside'?target:target.kind==='villager'?currentState.locals.find(v=>v.id===target.id):target.kind==='place'?places[target.id]:target.kind==='animal'?currentState.wildlife.find(a=>a.id===target.id):nodes.find(n=>n.id===target.id);return {point:p,target};}
    plane.constant=0;rc.ray.intersectPlane(plane,point);
    for(let i=0;i<5;i++){plane.constant=-height(point.x,point.z);rc.ray.intersectPlane(plane,point);}
    const ground={x:point.x,z:point.z};
    for(const {p,cliff,walk,fade} of heights){
      if(Math.abs(ground.x-p.x)>20||Math.abs(ground.z-p.z)>30)continue;
      const top=rc.intersectObjects(fade?[walk]:[walk,cliff],false)[0];
      if(top&&footing(top.point.x,top.point.z)!=='edge'){
        ground.x=top.point.x;ground.z=top.point.z;
      }
    }
    // Let a fingertip land beside a low resource mesh.
    let best=null,min=w<640?15:10;
    for(const n of nodes){if(!harvest.get(n.id).visible)continue;const q=project(n.x,height(n.x,n.z)+.45,n.z);const delta=Math.hypot(q.x-x,q.y-y);if(delta<min){min=delta;best=n;}}
    return best?{point:best,target:{kind:'node',id:best.id}}:{point:ground};
  }
  function labels(){
    if(!currentState)return [];
    const list=[],s=currentState;
    if(deep(s.z)){
      for(const p of depthSites(s.deeds.reign)){
        const q=project(p.x,3.45,p.z);
        if(Math.hypot(p.x-s.x,p.z-s.z)<8&&q.y>(w<620?113:51)&&q.y<h-88&&q.x>40&&q.x<w-40)
          list.push({...q,text:p.title,kind:'resident'});
      }
      return list;
    }
    for(const [id,p] of Object.entries(places)){
      if(p.reflection&&(!s.deeds.thought.met||s.deeds.thought.waiting)||s.z<-140||s.encounter||id==='thorn'&&dest!=='thorn')continue;
      const sq=(s.x-p.x)**2+(s.z-p.z)**2;
      if(sq>230||!charted(s,p))continue;
      if(p.site?(!siteAvailable(id,s)||sq>78||sq<2&&p.landmark):(!residentVisible(id,s)&&id!==dest||id!==dest&&sq>50))continue;
      const q=project(p.x,height(p.x,p.z)+(p.site?(['tide','shade','cliff','well'].includes(id)?5.65:3.8):id===dest?4.53:3.55),p.z);
      if(q.x>28&&q.x<w-28&&q.y>15&&q.y<h-20)list.push({...q,text:p.site?p.name:activeResident(id,s).name,kind:id===dest?'objective':'resident'});
    }
    for(const a of (s.wildlife||[]).filter(a=>a.hp>0&&a.kind!=='bird'&&Math.hypot(a.x-s.x,a.z-s.z)<(a.kind==='boar'?13:a.hp<animalKinds[a.kind].hp?10:3.8)).sort((a,b)=>Math.hypot(a.x-s.x,a.z-s.z)-Math.hypot(b.x-s.x,b.z-s.z)).slice(0,2)){const q=project(a.x,height(a.x,a.z)+2.7,a.z);if(q.x>20&&q.x<w-20&&q.y>20&&q.y<h-20)list.push({...q,text:animalKinds[a.kind].name+' · '+a.hp+'/'+animalKinds[a.kind].hp,kind:a.kind==='boar'?'enemy':'resident'});}
    if(!s.encounter)for(const p of s.locals){
      const d=Math.hypot(p.x-s.x,p.z-s.z);
      if(p.remark&&d<9)list.push({...project(p.x,height(p.x,p.z)+3.6,p.z),text:p.remark,kind:'chatter'});
      else if(d<4.5)list.push({...project(p.x,height(p.x,p.z)+3,p.z),text:p.name,kind:'visitor'});
    }
    if(s.effect?.label){const q=project(s.effect.x,height(s.effect.x,s.effect.z)+2,s.effect.z);list.push({...q,text:s.effect.label,kind:'gain'});}
    return list;
  }
  return {frame,resize,pick,labels,isAtlas:false};
}
