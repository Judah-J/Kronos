// Original ink drawings. Each sheet is an upright cut of paper with a transparent perimeter.
// Keep the silhouette and its picking mask together when the state of an entrance changes.
import * as T from './vendor/three.module.min.js';
const ink='#251c1a',red='#a8452b',ochre='#cf7641',sand='#e7b875',cream='#f7db9d',shade='#795041',grape='#34303a',teal='#315651';
const path=(d,fill=ink,line=ink,w=3)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+line+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';
const line=(d,c=ink,w=3)=>path(d,'none',c,w);
const oval=(x,y,w,h,c=ink,rim='none',s=2)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'" stroke="'+rim+'" stroke-width="'+s+'"/>';
const rect=(x,y,w,h,c,rim=ink,s=3)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" stroke="'+rim+'" stroke-width="'+s+'"/>';
const group=(data,x,y,scale=1,flip=false,rot=0)=>'<g transform="translate('+x+' '+y+') rotate('+rot+') scale('+(flip?-scale:scale)+' '+scale+')">'+data+'</g>';
const sides=fn=>fn(false)+group(fn(true),400,0,1,true);
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const sun=(x,y,r)=>group(repeat(9,i=>group(oval(0,-12,3,7,cream),0,0,1,false,i*40))+oval(0,0,5,5,sand),x,y,r/20);
const key=(x,y,n,k=.8)=>repeat(n,i=>group(line('M0 15h15V5H6v5h4M0 15V0h20v15',sand,2.75),x+i*k*20,y,k));
const wing=(x,y,k=1,flip=false)=>group(line('M0 0Q22 -26 42 -76',ink,4)+repeat(6,i=>group(path('M0 0Q-16 -12 -6 -27Q4 -20 0 0Z',i%2?'#77764a':'#565b40',ink,1.5)+path('M1 -2Q9 -23 25 -18Q20 -5 1 -2Z',i%2?'#5a6748':'#898956',ink,1.5),i*7,-i*11,.91-i*.045)),x,y,k,flip);
const rocks=(x,y,w,c,flip=false)=>group(path('M0 0L4 -17 20 -34 35 -45 59 -42 70 -36 81 -36 97 -17 100 -3 88 2 31 3Z',c)+path('M1 0L14 -18 33 -20 42 -36 57 -41 69 -35 49 -32 45 -16 38 -13 31 2Z',shade,'none')+line('M15 -24L31 -36 51 -39M62 -31l6 5 3 10 10 5',sand,2),x,y,w/100,flip);
const clayJar=(x,y,k=1)=>group(line('M-14 -52Q-36 -59 -22 -32M14 -52Q36 -59 22 -32',ink,6)+path('M-17 -63H17L12 -52C10 -43 33 -45 22 -22Q20 -14 8 -4L13 0H-13L-8 -4Q-20 -14 -22 -22C-33 -45 -10 -43 -12 -52Z',red)+path('M-23 -38H23L20 -22H-20Z')+line('M-17 -59H17M-9 -8H9',sand,2)+sun(0,-30,7),x,y,k);
const crescent=path('M16 -23A27 27 0 1 0 21 15Q-14 20 -7 -10Q-4 -20 16 -23Z',cream,'none')+path('M14 -15L18 -5L28 -2L18 1L14 11L11 1L1 -2L11 -5Z',sand,'none');
const eye=path('M-56 0Q-4 -31 56 0Q0 31 -56 0Z',cream,ochre,2)+oval(0,0,14,14,ink)+oval(3,-3,4,4,cream)+line('M-49 -10Q0 -35 49 -10',sand,2.5);
const wheat=(x,y,k=1)=>group(repeat(5,j=>group(line('M0 0V-71',ink,3)+repeat(5,i=>group(path('M0 -2L-8 -14Q-10 -4 0 0Q11 -4 8 -14Z',sand,ink,1.7),0,-37-i*7)),0,0,.84+.13*(j%2),false,(j-2)*12))+line('M-12 -16h24M-14 -12h28',red,5),x,y,k);
const base=path('M21 239L34 222H366L379 239Z',shade)+path('M16 253V240H384V253Z',sand)+line('M97 241v11M275 241v11M323 241v11M24 243H377',shade,2);
const column=(x,y,k=1)=>group(path('M-16 0L-13 -130H13L16 0Z',sand)+path('M8 0L7 -130H13L16 0Z',ochre,'none')+line('M-8 -122L-10 -8M-1 -122L-1 -8M6 -122L7 -8',shade,2)+rect(-18,-139,36,9,ochre)+rect(-22,-146,44,8,cream)+rect(-20,-8,40,8,ochre)+rect(-23,-3,46,8,cream)+line('M-15 -124h30M-15 -117h30M-16 -16h32',ink,3),x,y,k);
const tiles=(x,y,n)=>repeat(n,i=>group(path('M0 0l4 -9H17l3 9v7H0Z',i%3===0?red:'#b95738',ink,1.7)+line('M3 2l3 -7',sand,2),x+i*19,y));
const stairs=(x,y,k=1)=>group(repeat(6,i=>path('M'+(-39-i*6)+' '+(i*10)+'h'+(78+12*i)+'l5 10H'+(-44-i*6)+'Z',i<2?shade:ochre)+line('M'+(-40-i*6)+' '+(i*10+2)+'h'+(80+12*i),sand,3)),x,y,k);
const night=repeat(13,i=>sun(170+(i*17)%67,115+(i*23)%64,i%2?3:5));
const grainSeal=(x,y,i)=>group(oval(0,0,18,18,ink,sand,2)+group([
 path('M-26 -1Q-24 -10 -4 -6L7 -12L11 -25L18 -22L27 -15L17 -14L11 0L5 3L0 16L4 19H-2L-5 4H-15L-19 15L-16 17H-24L-21 3Z',cream,'none')+line('M15 -23Q9 -35 -3 -23',cream,3),
 crescent,path('M-33 7H32L17 20H-16ZM-1 4V-24L24 4Z',cream,'none')+line('M-5 -18L-21 3',sand,3),
 sun(0,0,26)][i],0,0,.49),x,y);
function vault(open){
 const door=sides(()=>path('M134 227V103H200V227Z','#713d29')+line('M144 107V222M156 107V222M170 107V222M185 107V222',ink,2)+rect(132,113,68,9,ink)+rect(132,199,68,9,ink)+oval(183,157,7,7,ink,sand,3));
 return base+rect(43,89,314,137,'#b7764d')+sides(()=>line('M43 147h80M43 176h80M43 202h80M96 147v29M67 176v25',shade,2))+
 rect(130,93,140,137,ink)+
 (open?stairs(200,168)+clayJar(169,185,1)+wheat(219,182,.91):door+rect(153,167,94,29,red)+[0,1,2].map(i=>group(grainSeal(0,0,i),171+29*i,181,.74)).join(''))+
 sides(()=>column(60,225,.89)+column(126,225,.89))+rect(28,75,344,29,ink)+key(40,82,20)+
 path('M18 75L200 13L382 75Z',red)+path('M57 69L200 23L343 69Z')+sides(()=>line('M87 61l49 -14M101 60h53',sand,3)+group(wing(0,0,.51),156,61,.82,false,49))+
 sun(200,49,19)+line('M14 75L200 12L386 75',ink,11)+line('M14 74L200 11L386 74',ochre,5)+
 sides(()=>wing(42,241,.54)+wheat(92,230,.73))+clayJar(315,238,.9)+clayJar(338,240,.59);
}
function den(open){
 const wolf=path('M87 201Q122 179 150 183L176 181L189 146L194 161L205 145L212 170L237 184L216 194L206 193L213 215H196L183 194L162 202L144 214H114Q142 198 146 196Q106 211 87 201Z',ink,ochre,2.8)+
 line('M184 183Q193 201 205 181M190 172l10 4M169 188Q147 192 156 201',ochre,2)+oval(203,175,3,2,cream);
 return path('M10 241Q19 161 59 133L72 94L108 75L141 71L183 32L255 50L311 87L331 132L360 159L390 235Z','#996645')+
 path('M52 222Q73 99 136 103L182 55L266 92L302 130L340 226Z',shade)+
 path('M97 233L115 161Q144 117 177 111L223 116L260 155L284 198L291 234Z')+
 line('M153 183Q186 115 225 160M127 207L152 164M244 176L269 213','#503028',4)+
 rocks(118,116,145,'#b48255')+rocks(37,167,118,ochre)+rocks(371,172,131,'#ae805b',true)+
 rocks(63,223,71,'#a57551')+rocks(373,226,102,'#b98453',true)+
 (open?sides(()=>oval(183,167,4,2,cream))+group(wolf,12,2):stairs(203,173,.96))+
 wing(62,234,1.2,true)+wing(315,224,1.12)+wing(264,96,.97)+wing(76,135,.89,true)+rocks(4,243,96,'#b28860')+rocks(395,240,93,'#a57452',true)+
 repeat(4,i=>group(oval(0,0,6,4,ink)+[-5,0,5].map((x,j)=>oval(x,j===1?-8:-6,1.8,2.3)).join(''),231+i*13,220+i*11,1,false,-27));
}
function masonry(n){
 return repeat(n,i=>repeat(9,k=>{
   const x=16+k*41+(i%2?16:0),y=213-22*i;
   if(x>351||Math.abs(x-177)<69||i>2+(Math.round((k+1)*2.34)%5))return '';
   return path('M'+x+' '+y+'l3 -21 36 1 2 20 -12 2Z',[sand,'#bb8055','#d7a06a'][(i+k)%3])+
    line('M'+(x+5)+' '+(y-15)+'h27',cream,1.9);
 }));
}
function quarry(open){
 return path('M16 229L33 152L88 121L111 91L130 42L169 21L202 46L238 24L275 64L307 49L351 140L387 228Z','#856049')+
 rocks(77,114,169,'#b7906b')+rocks(164,107,153,'#a37a60')+
 path('M108 229L110 94H290V229Z')+masonry(7)+
 rect(91,76,215,30,sand)+key(102,83,12)+
 (open?stairs(200,151,1.52)+line('M160 132l40 -22 40 22',sand,3):
 rect(122,106,156,124,shade)+repeat(5,j=>repeat(3,i=>rect(123+i*52,108+j*24,51,23,(i+j)%2?'#c38752':'#dcaa6c')))+
 path('M203 106L186 135L203 151L178 177L194 192L177 228L205 187L194 178L215 151L201 134L212 106Z')+
 line('M196 193L220 190L242 204M201 151L176 147L158 125',ink,4))+
 sides(()=>rocks(5,238,100,'#b38256')+rocks(76,241,54,sand)+wing(55,203,.75,true));
}
function watch(open,safe){
 return base+sides(()=>rect(44,73,68,155,'#86543d'))+(open?'':rect(111,81,178,149,ink))+
 (open?stairs(200,191,1.02)+line('M126 119v72M274 119v72',ochre,3)+
 '':
 sides(()=>rect(116,92,84,137,'#4d3026')+repeat(5,i=>rect(121+16*i,97,6,127,ink,ochre,1))+[120,188].map(y=>rect(116,y,82,10,ochre)).join(''))+oval(200,155,31,31,ink,sand,3)+group(crescent,200,155,.86))+
 sides(()=>column(95,224,1.04)+column(51,224,1.04)+rect(22,81,9,106,red))+
 rect(20,45,360,34,ink)+rect(16,39,368,9,cream)+tiles(10,36,20)+
 key(25,56,7,.77)+key(267,56,7,.77)+group(eye,200,63,.94)+
 sides(()=>path('M36 104H75V174L56 194L36 174Z',safe?teal:red)+line('M42 110V170L56 183L69 170V110',sand,2)+sun(56,138,14));
}
function tunnel(open,kind){
 const sea=kind==='tide',dark=kind==='night'||kind==='crypt';
 const sign=dark?group(crescent,200,68,.84):sea?line('M144 62q14 -14 28 0t28 0t28 0t28 0M144 73q14 -14 28 0t28 0t28 0t28 0',sand,4):path('M199 38L166 76H194L184 98L228 56H202L214 38Z',cream,'none');
 return (dark?'':sides(()=>rocks(10,239,158,'#977454')+rocks(52,173,121,'#a87550')+rocks(105,109,99,'#89604b')))+
 path('M96 234V92L138 51H262L304 92V234Z',dark?grape:ink)+
 (open?night+stairs(200,163,1.2):sea?repeat(7,i=>path('M103 '+(128+16*i)+'q23 -16 49 0t49 0t49 0t49 0v21H103Z',i%2?teal:'#438180','#8cc2a6',2)):
 rect(118,104,166,133,shade)+rocks(123,188,121,sand)+rocks(160,228,116,ochre)+line('M197 93L175 125L207 116L160 177',cream,6))+
 sides(()=>column(104,227,.97)+wing(75,242,.84,true))+
 rect(67,48,266,43,ink)+rect(61,39,278,10,dark?ochre:sand)+key(74,63,3)+key(277,63,3)+sign+
 sides(()=>rocks(53,240,76,dark?shade:'#b58c61'))+
 (sea?repeat(3,i=>line('M'+(103-i*21)+' '+(229+i*9)+'q25 -12 50 0t50 0t50 0t50 0t50 0',teal,4)):'');
}
function arcade(safe){
 return path('M18 240V78H382V240Z',shade)+rect(31,91,338,139,ink)+
 repeat(4,j=>column(37+j*109,227,.98))+rect(10,52,380,38,red)+key(20,65,20,.9)+tiles(10,48,20)+
 (safe?repeat(6,j=>clayJar(74+50*j,231,.8+.29*(j%2)))+wheat(149,232)+wheat(266,230):
 repeat(3,j=>group(rect(-33,103,66,124,'#432b27')+repeat(5,k=>rect(k*14-30,102,5,126,ink,ochre,1))+[127,191].map(y=>rect(-36,y,72,8,ochre)).join('')+oval(0,158,9,10,ink,sand),92+109*j,0)))+
 line('M12 234H388',ink,10);
}
function shrine(kind,active){
 if(kind==='cistern')return rect(96,44,208,165,ochre)+column(85,205,1.03)+column(315,205,1.03)+rect(49,27,302,35,ink)+key(57,38,18)+
 oval(200,112,58,48,ink,sand,3)+path('M162 81L195 92L239 81L229 123L200 151L171 123Z',sand)+line('M181 107l10 4m17 0 10 -4M193 125h14',ink,5)+
 path('M54 192L345 192L305 243H94Z',red)+oval(200,191,147,32,active?'#65a59a':ink,sand,7)+
 (active?line('M200 135Q217 156 202 195M154 194q46 20 92 0','#bbdfc4',8):'')+key(104,225,12);
 if(kind==='lookout')return rocks(92,245,204,sand)+column(200,217,.74)+
 path('M49 57Q130 29 200 83Q275 28 351 57L223 100L222 125L200 110L178 125L177 100Z')+line('M85 58L180 85M315 58L220 85',sand,5);
 if(kind==='arena')return rect(151,107,98,136,shade)+rect(94,228,212,20,ochre)+rect(82,244,236,11,ink)+
   sides(()=>path('M131 223L87 215L64 152L95 170L155 221Z',red)+line('M79 171L99 209L130 219',cream,3))+sides(()=>wing(194,237,2.52,true))+oval(200,145,98,96,red,ink,6)+oval(200,145,80,80,ink,sand,4)+
 path('M141 117L167 121L159 84L201 112L239 84L231 121L260 117L230 165L219 195H181L170 165Z',ochre)+
 sides(()=>line('M167 131L189 141',ink,6)+path('M170 173Q147 176 151 152Q157 163 178 159Z',cream))+
 oval(200,175,27,16,ink)+oval(190,175,4,6,sand)+oval(210,175,4,6,sand);
 if(kind==='jar')return group(clayJar(0,0),200,239,3.37)+[0,1,2].map(i=>group(grainSeal(0,0,i),153+i*47,137,1.25)).join('');
 return rocks(64,246,108,'#a77345')+rocks(337,245,88,'#c2884a',true)+path('M134 235L140 64L195 24L256 58L264 234Z',sand)+rect(148,85,104,119,ink)+sun(201,63,15)+group(grainSeal(0,0,active),200,143,2.73)+key(149,207,6);
}
function torch(x,y){
 return group(line('M0 0V-74',ink,8)+path('M-18 -83Q-12 -58 0 -62Q12 -58 18 -83Z',ochre)+path('M-10 -85Q-23 -99 -6 -121L-5 -105L6 -138Q23 -100 10 -85Z',red)+path('M-5 -87Q-8 -96 4 -111L6 -87Z',cream,'none'),x,y);
}
function post(kind,active){
 if(kind==='pillar')return column(200,230,1.35)+rect(174,91,52,66,ink,sand)+sun(200,125,20);
 if(kind==='thorn')return rocks(145,242,110,shade)+repeat(5,i=>group(path('M0 0Q-29 -68 -9 -104L-22 -138L3 -116L13 -181L24 -107L14 -55L23 -87L9 -6Z',red,ink,4)+line('M5 -24L11 -107',sand,3),192,226,.97,false,-21+i*10));
 return path('M125 238L141 41L204 12L261 46L274 239Z',shade)+path('M150 213L163 55H238L249 213Z',ink,ochre)+group(eye,201,96,.62)+key(160,168,5)+wing(144,235,.8,true);
}
const victor=()=>sides(()=>group(wing(0,0,1.54,false),68,240,1,false,-46)+
  repeat(7,i=>group(path('M0 -96 Q-9 -136 2 -153 Q8 -125 0 -96Z',i%2?sand:cream,red,2),200,133,1,false,30+i*20)))+
   path('M170 218L225 124L193 129L248 32L211 111L243 105Z',cream,ochre,3);
const palette={vault,den,quarry,watch,arcade,victor,landslip:()=>rect(91,93,193,137,shade)+rect(116,111,145,81,ink)+
  group(rect(0,0,225,26,sand)+key(20,6,11),79,61,1,false,5)+rocks(34,239,197,'#af7850')+rocks(363,246,182,'#836047',true)+rocks(96,165,153,sand)+wing(77,233,1,true),
 tower:()=>rect(127,77,146,161,'#c58951')+rect(165,159,70,79,ink)+masonry(4)+rect(93,69,214,38,ink)+key(103,80,12)+tiles(86,64,12)+group(eye,200,129,.65)+torch(131,133),
 shelter:()=>path('M26 236L109 78Q185 112 275 59L380 236Z',red)+path('M155 236L271 70L328 234Z')+line('M107 72L149 232M270 59L350 233',cream,6)+clayJar(116,232,1.25)+torch(322,233),
 stand:()=>rect(55,165,290,76,shade)+rect(41,155,318,20,ochre)+repeat(2,i=>rect(60+i*271,57,9,111,ink))+repeat(9,i=>path('M'+(55+i*32)+' 43h32l14 41q-19 15 -36 0Z',i%2?cream:red))+key(77,185,15)+clayJar(134,154)+clayJar(182,154,.9)+wheat(240,155,.85),
 ceremonial:()=>column(95,230,1.15)+column(305,230,1.15)+rect(50,31,300,41,ink)+key(65,44,17)+clayJar(200,223,1.5)+sun(201,103,23),
 fire:()=>group(torch(0,0),205,282,1.7),
 steps:()=>stairs(200,130,1.7)+sides(()=>torch(81,223)),
 broken:()=>rocks(78,234,122,shade)+rocks(183,245,140,sand)};
const maps=new Map();
export function sheet(kind,active=false,safe=false){
 const tag=kind+':'+active+':'+safe;
 if(maps.has(tag))return maps.get(tag);
 const body=palette[kind]?palette[kind](active,safe):['thorn','pillar','stela'].includes(kind)?post(kind,active):
   ['night','crypt','cliff','tide'].includes(kind)?tunnel(active,kind):shrine(kind,active);
 const worn=repeat(360,i=>oval(14+(i*8971%377),15+(i*i*17+i*1893)%243,(i%4+1)*.43,.76,i%2?cream:ink));
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 270" width="800" height="540"><defs><g id="art">'+body+'</g><mask id="wear" mask-type="alpha"><use href="#art"/></mask></defs><use href="#art"/><g opacity=".18" mask="url(#wear)">'+worn+'</g></svg>';
 const texture=new T.TextureLoader().load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg),t=>{
   // Ignore clear margins when the player taps a nearby resource.
   const c=document.createElement('canvas');c.width=100;c.height=68;
   const g=c.getContext('2d');g.drawImage(t.image,0,0,100,68);t.userData.alpha=g.getImageData(0,0,100,68).data;
 });
 texture.colorSpace=T.SRGBColorSpace;maps.set(tag,texture);return texture;
}
// Sample only on a tap. A sprite's rectangular raycast includes empty air
// around its silhouette. Apply the same frame, flip and UV as the renderer.
const samples=new WeakMap();
export function paperHit(hit){
 const {object,uv}=hit,map=object.material?.map;
 if(object.userData.figure&&uv&&map?.image){
   const image=map.image;
   if(!image.width||!image.height)return false;
   let sample=samples.get(map);
   if(!sample||sample.version!==map.version){
     const canvas=sample?.canvas||document.createElement('canvas');
     canvas.width=map.repeat.x&&Math.abs(map.repeat.x)<.5?1024:144;canvas.height=144;
     const ctx=canvas.getContext('2d',{willReadFrequently:true});
     ctx.drawImage(image,0,0,canvas.width,canvas.height);
     sample={canvas,version:map.version,ctx};samples.set(map,sample);
   }
   const {x,y}=map.transformUv(uv.clone());
   const {canvas,ctx}=sample;
   return ctx.getImageData(Math.floor(x*canvas.width),Math.floor(y*canvas.height),1,1).data[3]>=object.material.alphaTest*255;
 }
 const a=map?.userData.alpha;
 return !a||!uv||a[(Math.floor(uv.x*100)+Math.floor((1-uv.y)*68)*100)*4+3]>50;
}
export function cutout(group,kind,x,y,z,width,target,clickables){
 const o=new T.Sprite(new T.SpriteMaterial({map:sheet(kind),transparent:true,alphaTest:.12,depthWrite:false}));
 o.scale.set(width,width*.675,1);o.position.set(x,y+.04,z);o.center.set(.5,.075);group.add(o);
 if(target){o.userData.target=target;clickables.push(o);}
 return o;
}

// A card wall stays in the same plane as its collision, even when seen from behind.
export function parapet(scene,[x,z,w,d],height,veil){
 const across=w>d,len=Math.max(w,d)+.09,cols=Math.round(len/1.36);
 const face=rect(0,0,400,270,'#b8794c')+
 repeat(6,i=>repeat(6,j=>path('M'+(j*80-40*(i%2))+' '+(45+36*i)+'l76 1 2 32 -77 1Z',
 ['#c78a57','#d19c69','#cb9462','#bf8758'][(i+j*3)%4],shade,1.7)))+
 rect(0,8,400,42,ink)+key(0,17,12,1.67)+tiles(0,2,22)+line('M0 57H400',cream,4);
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="512" height="350" viewBox="0 0 400 270" preserveAspectRatio="none">'+face+'</svg>';
 const map=new T.TextureLoader().load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg));
 map.wrapS=T.RepeatWrapping;map.repeat.x=Math.max(1,Math.round(len/6));map.colorSpace=T.SRGBColorSpace;
 const geo=new T.PlaneGeometry(len,3.25,cols,1),p=geo.attributes.position;
 for(let i=0;i<p.count;i++){
   const u=p.getX(i);p.setY(i,height(x+(across?u:0),z+(across?0:u))+p.getY(i)+1.2);
 }
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.08}));
 mesh.position.set(x,0,z);if(!across)mesh.rotation.y=-Math.PI/2;scene.add(mesh);
 veil(mesh,x,z,w/2,d/2,3);
}
