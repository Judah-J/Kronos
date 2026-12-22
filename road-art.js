import * as T from './vendor/three.module.min.js';
import {height,distance,nodes,places} from './island.js?v=20261222-trail4';
import {kiln,trailStep,trailVisible,tracesOfHome} from './footprints.js?v=20261222-trail4';
const ink='#281b1b',slip='#b94e26',gold='#ffcf74',sea='#57b6b4';
const band='<path fill="none" stroke="'+gold+'" stroke-width="3" d="M24 51h10v9h-5v-4h13v-5h10v9h-5v-4h13v-5h10v9h-5v-4h10"/>';
const flame='<path fill="#ff7739" d="M48 62Q20 58 33 22L41 37Q55 18 47 4Q70 20 58 36L70 26Q79 58 48 62"/><path fill="#ffeb88" stroke="none" d="M50 59Q34 51 50 30Q67 51 50 59"/>';
const rocks='<path fill="#8c6250" d="M4 83L14 51 36 25 73 29 96 70 84 92H19Z"/><path fill="#d09565" d="M14 51L36 25 73 29 61 52 41 62Z"/><path fill="#ae7950" d="M41 62L61 52 73 29 96 70 83 57 67 73 65 92H39Z"/>';
const bowl='<path d="M14 54H86Q82 77 57 79L65 88H35L43 79Q18 74 14 54Z"/><ellipse fill="'+slip+'" cx="50" cy="54" rx="36" ry="9"/><path stroke="'+gold+'" d="M21 65Q50 75 79 65"/>';
const kilnBase='<path fill="#a7492c" d="M9 90Q9 38 36 31V15H64V31Q91 38 91 90Z"/><path d="M33 91V73A17 17 0 0 1 67 73V91ZM32 19V11H68V19ZM18 53L23 45H77L82 53Z"/><path stroke="'+gold+'" d="M28 49H72M17 78H29M71 78H83"/>';
const lamp='<path d="M24 98L35 91H42V64H58V91H65L76 98Z"/>'+bowl;
const chest='<path fill="'+slip+'" d="M10 84V43Q10 23 31 23H69Q90 23 90 43V84Z"/><path d="M10 44H90V52H10ZM23 24H28V84H23ZM72 24H77V84H72Z"/><path fill="'+gold+'" d="M43 44H57V61H43Z"/>';
const motif='<circle cx="50" cy="50" r="37"/><circle cx="50" cy="50" r="32" stroke="'+gold+'"/><circle cx="50" cy="50" r="23" fill="'+slip+'"/><circle cx="50" cy="50" r="14"/><circle cx="50" cy="50" r="6" fill="'+gold+'"/>';
const jar='<path fill="none" stroke-width="7" d="M38 28C-8 5 12 65 30 58M62 28C108 5 88 65 70 58"/><path fill="'+slip+'" d="M31 12H69V20H61V29Q99 45 60 84L67 92H33L40 84Q1 45 39 29V20H31Z"/><path d="M23 44H77L75 62H25ZM31 15H69M36 86H64"/>'+band+'<path stroke="'+gold+'" fill="none" d="M40 29L56 41 49 49 61 69"/>';
const boat='<path d="M6 59Q34 82 97 62L79 84H23Z"/><path d="M48 68V8M17 18H82"/><path fill="#82496b" d="M23 18Q40 38 21 59H81Q95 40 75 18Z"/><path fill="none" stroke="'+gold+'" d="M23 24H79M31 52H84M47 39L57 31 67 39 57 47Z"/>';
const icons={
 cord:'<path fill="#b83724" stroke="#ffca7a" stroke-width="4" d="M5 24L61 31 85 22 92 36 64 41 82 81 67 75 57 88 53 42 9 36Z"/>',
 fragment:'<path fill="#ae5030" d="M21 51L48 35 74 49 61 84 33 76Z"/><path fill="none" stroke="#f4ce87" d="M30 53L60 65 64 55 49 49 46 54 53 57"/>',
 stone:'<path fill="#98452c" stroke="#ffe29b" d="M17 76L28 41 59 28 88 54 72 84H38Z"/>',
 freed:'<path fill="#bd6333" d="M3 88L11 40 31 19 47 18 36 47 45 57 25 92ZM61 28L83 31 96 83 59 92 66 62 51 53Z"/><path stroke="#efd18c" fill="none" d="M12 68L30 67 28 77 21 77 21 73M70 68L88 66M69 75L90 74M20 43L31 32M72 37L82 55"/>',
 steps:'<path fill="#c37244" d="M29 32H71V44H80V58H89V72H98V88H2V72H11V58H20V44H29Z"/><path stroke="#ffe09a" d="M29 36H71M20 48H80M11 62H89M4 76H96"/>',
 fork:'<path fill="#ffda66" stroke="#742c1d" d="M46 93V42L27 37 22 12 34 20 35 32 46 34 50 4 54 34 65 32 66 20 78 12 73 37 54 42V93Z"/>',
 ketos:'<path fill="#aa4927" d="M41 34Q28 15 55 3L53 15 77 6 69 22 92 22 78 38 95 50 77 56 88 74 59 72Z"/>'+
   '<path stroke="#f7bb71" d="M4 88Q10 60 30 70T62 76Q68 56 47 41L13 42 7 30 27 23Q44 1 62 23Q97 73 71 87Q53 98 32 83Q17 70 4 88Z"/>'+
   '<path fill="#c35025" stroke="#ffcb7c" d="M47 41L14 43 24 58 52 49Z"/><path stroke-width="1" fill="#ffe4a3" d="M16 41L21 49 25 41 29 47 32 41 38 46 40 40ZM29 29Q40 17 49 26Q39 36 29 29Z"/>'+
   '<circle cx="39" cy="27" r="4"/><path stroke="#efb570" stroke-width="1.6" fill="none" d="M21 31L14 33M31 22Q44 10 53 25M53 29Q68 33 59 39T53 34L56 35M59 46L69 41M62 51L72 47M65 56L75 52M68 61L78 57M70 66L79 62M70 71L79 68M45 78Q67 92 76 76M18 74Q27 68 40 79"/>'+
   '<path fill="#438e90" stroke="#c7f6dc" stroke-width="1.6" d="M4 91Q9 79 18 86Q29 97 37 86Q48 99 61 90Q74 82 79 86Q90 93 97 83L93 94H7Z"/>',
 Goat:'<path d="M15 80L28 50 22 32 9 24 27 25Q10 2 40 8Q24 13 39 25L54 33 45 41 34 39 39 52Q64 63 82 41L78 54 68 66 79 83 69 83 55 68 42 68 29 86H20L32 64Z"/><path fill="none" stroke="'+gold+'" d="M32 48L46 63 65 60M34 30L41 32"/>',
 Crescent:'<path d="M79 71A39 39 0 1 1 45 11Q18 66 79 71Z" fill="'+gold+'"/><path d="M67 15L73 33 90 39 73 45 67 61 61 45 45 39 61 33Z"/>',
 Ship:boat,Sun:motif,
 sight:'<path fill="none" stroke="#fffcda" stroke-width="6" d="M50 3V29M50 71V97M3 50H29M71 50H97M50 13A37 37 0 1 0 50.01 13"/><circle cx="50" cy="50" r="4" fill="#ffebae"/>',
 hurdle:'<path d="M8 88V37H19V88ZM81 88V37H92V88Z"/><path fill="'+slip+'" d="M3 22H97V53H3Z"/><path stroke="'+gold+'" d="M15 47L28 29M35 47L48 29M55 47L68 29M75 47L88 29"/>',
 bull:'<path d="M90 26Q81 36 70 27Q43 16 30 31L9 30 18 42 9 67 27 65 34 51 45 61 31 87H43L56 61 74 61 83 88H94L87 55Q99 42 90 26"/><path fill="'+gold+'" d="M24 36Q8 33 10 13Q16 25 35 24ZM42 29Q39 16 51 12L49 31Z"/><path stroke="'+gold+'" d="M14 52L22 50M44 43L55 34 76 43 67 52 58 44"/>',
 serpent:'<path d="M2 80Q29 23 55 65Q76 84 74 40L50 52 39 32 65 14Q103 35 89 75Q76 97 44 76Q22 61 2 80Z"/><path stroke="'+gold+'" d="M54 32L61 29M22 67Q35 54 56 76T83 49"/>',
 pillar:'<path fill="#c3845c" d="M24 25H76V79H24Z"/><path fill="#f6d69e" d="M18 7H82V25H18ZM14 81H86V95H14Z"/><path fill="none" stroke-width="4" d="M20 16H80M34 27V78M46 27V78M58 27V78M68 27V78M17 87H83"/>',
 mended:jar.replace('M40 29L56 41 49 49 61 69','M40 29L56 41 49 49 61 69M47 33L51 29M47 42L51 45M53 54L58 52M57 63L62 62'),
 urn:jar,jar,boat,chest,bowl,lamp,fire:lamp+flame,forge:kilnBase,kiln:kilnBase+'<g transform="translate(20 49) scale(.6)">'+flame+'</g>',
 coal:flame,lit:lamp+flame,water:bowl+'<ellipse fill="'+sea+'" cx="50" cy="53" rx="30" ry="7"/>',
 shard:'<path fill="'+slip+'" stroke="'+gold+'" d="M25 35L75 31 84 64 47 85 19 62Z"/><path d="M25 49H76V63H25Z"/>'+band,
 plug:rocks+'<path fill="none" stroke="'+gold+'" stroke-width="5" d="M50 28L39 52 60 51 49 88"/>',
 stone:rocks,rock:rocks,
 spring:rocks+'<path fill="'+sea+'" d="M50 50Q68 50 65 81Q95 85 91 93H9Q8 80 34 81Q31 50 50 50Z"/><path fill="none" stroke="#ffedbf" d="M48 60Q49 80 33 88M57 70L61 87"/>',
 print:'<path fill="'+slip+'" d="M19 83L7 54 19 20 78 14 93 74 58 87Z"/><path fill="'+gold+'" d="M42 75L25 50 37 54 32 31 41 46 42 23 49 46 56 24 56 48 69 33 61 55 76 49 60 74Z"/>',
 plank:'<path fill="#d89552" d="M8 79L73 22 90 39 25 92Z"/><path d="M18 77L74 30M36 73L76 40"/>',
 key:'<path fill="none" stroke="'+gold+'" stroke-width="9" d="M55 49L22 83 17 77M35 69L29 63M55 49A18 18 0 1 1 56 50Z"/>',
 prints:'<g transform="rotate(20 50 50)" fill="'+gold+'"><ellipse cx="30" cy="37" rx="11" ry="20"/><ellipse cx="62" cy="68" rx="11" ry="20"/></g>',
 prize:'<path d="M50 4L63 35 86 50 64 61 50 96 37 63 14 50 37 38Z" fill="'+gold+'"/><path d="M50 29L61 50 50 71 39 50Z" fill="'+slip+'"/>',
 motif,gate:'<path d="M15 98V28L50 7 85 28V98H66V38H34V98Z"/><path stroke="'+gold+'" d="M19 34H81M24 41V90M76 41V90M42 23H58"/>',
 pennant:'<path d="M14 98V4H19V98Z"/><path fill="'+slip+'" d="M20 9L90 14 74 28 91 43H20Z"/><path stroke="'+gold+'" d="M26 16L61 33 52 18 35 36"/>',
 arrow:'<path d="M50 8L77 40H58V94H42V40H23Z" fill="'+gold+'"/>',
 wave:'<path fill="'+sea+'" stroke="#fff0b3" d="M8 77Q48 77 32 55Q14 18 82 25Q48 44 89 78Z"/>',
 herb:'<path fill="#588159" d="M50 96Q8 79 9 37Q29 43 41 67L45 13 59 65 88 26Q91 77 50 96Z"/>',
 bow:'<path fill="none" stroke-width="6" d="M40 12Q91 50 40 88L22 50Z"/><path stroke="'+gold+'" d="M22 50H91"/>'
};
icons.timber=icons.plank;
const cache=new Map();
export function paint(kind){
 if(!cache.has(kind)){
   const src='<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 100 100"><g fill="'+ink+'" stroke="'+ink+'" stroke-linejoin="round" stroke-width="2.5">'+icons[kind]+'</g></svg>';
   const texture=new T.TextureLoader().load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(src));texture.colorSpace=T.SRGBColorSpace;cache.set(kind,texture);
 }
 return cache.get(kind);
}
export function roadArt(scene,tex,clickables,shadow){
 const pool=[],rings=[],finds=nodes.filter(n=>tracesOfHome[n.id]);
 let used=0,n=0;
 const danger=new T.Mesh(new T.RingGeometry(.92,1,64),new T.MeshBasicMaterial({color:0xff562a,side:T.DoubleSide,transparent:true,opacity:.88,depthWrite:false}));
 danger.rotation.x=-Math.PI/2;scene.add(danger);
 function mark(p,r,gold=false){
   danger.visible=true;danger.position.set(p.x,height(p.x,p.z)+.23,p.z);
   danger.scale.set(r,r,1);danger.material.color.set(gold?0xffdc75:0xff562a);
 }
 function draw(kind,x,z,h,y=0,target=null){
   if(!pool[used]){
     const p=new T.Sprite(new T.SpriteMaterial({alphaTest:.12,depthWrite:false}));
     p.center.set(.5,.07);scene.add(p);pool.push(p);clickables.push(p);
   }
   const p=pool[used++];p.visible=true;p.material.rotation=0;
   p.material.map=icons[kind]?paint(kind):tex(kind);
   p.scale.set(h*(kind.startsWith('animal')?1.45:1),h,1);
   p.userData={target,clickable:!!target};
   p.position.set(x,height(x,z)+y+.07,z);
   if(!y&&kind!=='prints'){
     const o=rings[n]??=shadow(x,z,1,1);o.visible=true;n++;
     o.scale.set(h*.41,h*.16,1);o.position.set(x,height(x,z)+.07,z);
   }
   return p;
 }
 return (s,t)=>{
   used=n=0;danger.visible=false;
   const b=s.deeds.isles.breaker,v=s.volley,signs=s.deeds.signs||{};
   if(b&&s.aboard&&!s.conversation){
     const body=draw('ketos',b.x,b.z,7.7,.12+.11*Math.sin(s.clock*4));
     body.material.rotation=b.mode==='exposed'?.32:.065*Math.sin(s.clock*3);
     if(b.mode==='warning')mark(b.mark,b.radius,b.timer<=.62);
     if(b.mode==='exposed')draw('sight',b.x,b.z,2.1,2.6);
   }
   if(s.strike?.kind==='trident'&&!s.conversation){
      const a=s.strike,f=a.t;
      draw('fork',a.x+(a.tx-a.x)*f,a.z+(a.tz-a.z)*f,2.6,1.6+Math.sin(f*Math.PI)*2).material.rotation=-Math.sign(a.tx-a.x)*1.24;
   }
   if(v&&!v.landed&&!s.conversation){
     mark(v,1.65);
     const f=Math.max(0,1-(v.hit-s.clock)/.86);
     draw('stone',v.from.x+(v.x-v.from.x)*f,v.from.z+(v.z-v.from.z)*f,1.05,1.7-f+Math.sin(f*Math.PI)*2.2);
   }
   if(!s.encounter&&!s.aboard){
     const {altar,metis,gates,field}=places;
     if(s.chapter>=1&&s.edict&&distance(s,field)<24){
       const fed=s.edict==='share'||s.deeds.amends?.stores;
       for(const k of [-1,1])draw(fed?'mended':'bowl',field.x+3*k,field.z-1.8,1.88);
       if(fed)draw('jar',field.x+4.6,field.z-2.5,2.4);
     }
     if(distance(s,altar)<24&&s.chapter>=4&&!s.deeds.storm){
       draw(signs.bolt==null?'print':'freed',altar.x+3,altar.z-.4,3.2);
     }
     if(distance(s,metis)<24&&s.chapter>=4){
       const f=Math.min(1,(s.clock-(signs.tide??s.clock))/1.3);
       if(signs.tide!=null)draw('steps',metis.x-3,metis.z,2.8);
       for(const k of [-1,1])draw('wave',metis.x-3+k*(.55+1.62*f),metis.z+.26,3.1-1.35*f);
     }
     if(signs.shade!=null&&distance(s,gates)<25)for(const k of [-1,1])draw('lit',gates.x+k*2.7,gates.z+.8,2.4);
   }
   const d=s.deeds.legends,a=d.outing;
   if(s.intro&&!s.aboard&&!s.replay&&!s.conversation&&!s.encounter&&!s.deeds.isles.drum){
     for(const p of finds)if(!d.scraps[p.id]&&distance(s,p)<24){
       const tree=p.item==='wood',fallen=s.depleted[p.id]>Date.now();
       draw(tree?'cord':'fragment',p.x,p.z+.46,tree?1.22:.9,tree&&!fallen?1.04:0);
     }
     kiln.forEach(([name,x,z],i)=>{
       if(i>d.kiln||Math.hypot(x-s.x,z-s.z)>27)return;
       const done=i<d.kiln,target=!done&&!a?{id:'r'+i,name,kind:'legend',x,z}:null;
       draw(i===0?done?'mended':'jar':i===1?done?'spring':'bowl':done?'kiln':'forge',x,z,i===2?3.6:2.4,0,target);
       // The decorated vessel itself marks each station.
       if(done){
         if(!i){draw('print',x+1,z+.4,1.3);draw('bowl',x-1.22,z+.4,1.46);}
         if(i===1)for(let j=0;j<5;j++)draw('herb',x+Math.sin(j*2)*1.7,z+.7+.3*Math.cos(j),.86);
         if(i===2)for(const dx of [-1.8,1.8])draw('lit',x+dx,z+.2,2.1);
       }
     });
     if(!a&&d.kiln===3&&distance(s,{x:kiln[2][1],z:kiln[2][2]})<26){
       const x=kiln[2][1]+1.6,z=kiln[2][2]+1.8;
       draw('boat',x,z,2.95,0,{id:'sail',name:'Try the sail',kind:'legend',x,z});
     }
     if(a){
       const [point]=trailStep(a);
       for(const p of a.objects){
         if(a.marks&&(p.done||p.kind===a.carry)){
           if(a.vault)draw('lit',p.x,p.z,1.94);
           continue;
         }
         if(!trailVisible(a,p)){
           if(p.done&&p.kind==='bowl')draw('water',p.x,p.z,2);
           if(p.done&&p.kind==='lamp')draw('lit',p.x,p.z,2);
           continue;
         }
         const k=p.kind==='child'?'weaver':p.kind==='soldier'?'watchman':p.kind==='wolf'?'animal-wolf-'+Math.floor(t*7)%6:p.kind;
         draw(k,p.x,p.z,k==='boat'?3.6:p.hp?2.5:k==='shard'?1.5:2.25,0,{kind:'trail',x:p.x,z:p.z,name:a.marks?k:'Walk here'});
         if(a.surge)draw('wave',p.x,p.z+.4,1.64,.05);
       }
       const guide=!a.marks||a.carry||a.vault&&a.n===3;
       const len=guide?distance(point,s):0;
       for(let j=1.6;j<len-1;j+=1.35)draw('prints',s.x+(point.x-s.x)*j/len,s.z+(point.z-s.z)*j/len,.65,.04);
       if(guide)draw('prize',point.x,point.z,.92,2.58+.15*Math.sin(t*4));
       if(a.carry)draw(a.carry,s.x+.82*s.facing,s.z+.42,1.36,1.19+s.lift);
     }
     for(const [id,until] of Object.entries(d.fruit))if(until-d.t>94){
       const tree=nodes.find(n=>n.id===id);
       if(tree)for(let i=0;i<4;i++)draw('herb',tree.x+Math.sin(2*i),tree.z+1+Math.cos(i),.54,(until-d.t-94)*2.5);
     }
   }
   for(let i=used;i<pool.length;i++)pool[i].visible=false;
   for(let i=n;i<rings.length;i++)rings[i].visible=false;
 };
}
