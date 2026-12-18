import {sitter,oliveTree} from './judah-art.js?v=20261218-valley1';
// Flat silhouettes and incised terracotta lines, drawn at the same scale as the painted cast.
const ink='#261e1d',clay='#d8a16a',cream='#edc993';
const path=(d,fill=ink,stroke=clay,w=1.25)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';
const line=(d,w=1.3)=>path(d,'none',clay,w);
const tools={
 oar:path('M139 125 164 28l-2-15 8-11 5 11-7 19-23 96-19 81-8 17-6-5 9-24z','#6a4934'),
 hammer:path('m135 112 23-51 5 2-22 53z','#805132')+path('m146 56 9-6 20 7-2 11-17-4-9 1z','#514745'),
 staff:path('m145 230 8-163 5-12 5 2-5 12-7 161z','#765134'),
 sickle:path('m134 117 19-34 4 2-18 36z','#84583a')+path('M154 86q27-10 10-30 28 13 9 30l-17 6z','#a5946b'),
 sheaf:line('M140 120l19-61m-17 62 27-51m-32 51 9-55',3)+path('m153 77-5-11 5-11 2 8 5-12 2 9-7 19m8 6-1-14 9-13-1 13 6-5-5 13z','#ae803d'),
 scroll:path('m135 111 27-19 6 6-27 20z','#cfab6c'),
 bowl:path('M122 101h47q-6 17-24 18-16-2-23-18z','#a76743'),
 spindle:path('m142 112 15-40 3 1-14 41z','#8e6649')+path('m143 88 15-3 6 8-16 4z','#c28852'),
 flower:line('M141 114q11-28 8-43m-1 20q10-1 13-12',3)+path('M150 74q-18-6-12-13l8 3q-2-15 5-14l5 12q13-7 13 2-2 10-19 10z','#a46c49'),
 key:path('m140 117 18-41 6 2-3 8 8 4-3 6-8-4-13 27z','#b18346'),
 bolt:path('m139 117 23-57-1 23 12-10-26 48 3-18z','#d0a35c'),
 trident:path('M150 222V49l-15-8V19l-5 10 5-22 7 22-4-8v16l12 6V18l-5 6 7-23 8 23-6-5v24l12-6V21l-4 8 7-22 6 22-5-10v22l-15 8v173z','#dfb96b'),
 axe:path('M143 145l16-94 5 1-14 94z','#73412b')+path('M151 60l31-9q7 12-1 25l-32-7z','#8a7f68'),
 empty:''
};
// One costume key for walking, speaking and working, including chapter replay.
export const lead=s=>s.deeds.thread==='hymn'?'demeter':s.actor;
export function appearance(id,s,work=false){
 const gifts=s.chapter>4||s.chapter===4&&s.beat>=1;
 let role=id;
 if(['kronos','sickle','young','king','defeated'].includes(id)){
   role=s.deeds.fallen||s.chapter===5?'defeated':
     s.chapter>0||s.beat>=4?'kronos':s.beat>=2?'sickle':'young';
 }else if(id==='zeus'||id==='prince')role=gifts?'zeus':'prince';
 else if(id==='poseidon'&&!gifts)role='mariner';
 else if(id==='hades'&&!gifts)role='brother';
 const hero=lead(s);
 const equipped=role!=='defeated'&&(id===hero||hero==='kronos'&&['sickle','young'].includes(id)||hero==='zeus'&&id==='prince');
 const gear=equipped?s.inventory:{},q=s.deeds.quality||{};
 return role+':'+(equipped?({gold:'g',sea:'a'}[s.deeds.reign?.trim]||''):'')+(gear.boots?'b':'')+(gear.cloak?'c':'')+(gear.seal?'s':'')+
   (gear.cloak&&q.cloak===2?'f':'')+(gear.cloak&&s.deeds.dye==='sea'?'d':'')+(gear.boots&&q.boots===2?'w':'')+
   (role==='zeus'&&q.thunderbolt===2?'z':'')+(work?'x':'');
}
const stageCostumes={
 gaia:['long','empty','#636039','braid'],rhea:['long','spindle','#903e2c','braid'],
 young:['short','empty','#976034','crop'],sickle:['short','sickle','#976034','crop'],
 kronos:['cloak','sickle','#9c4329','crown'],zeus:['short','bolt','#5e716a','band'],
 prince:['short','empty','#5e716a','band'],mariner:['short','empty','#315e60','band'],brother:['cloak','empty','#43394f','band'],poseidon:['short','trident','#315e60','band'],
 hades:['cloak','key','#43394f','helm'],oracle:['long','bowl','#996836','hood'],
 prometheus:['short','empty','#a34a24','cap'],pandora:['long','flower','#a45837','band'],
 atlas:['broad','empty','#5d4743','grey'],aphrodite:['long','flower','#a55041','braid'],
 hekate:['cloak','staff','#4c434d','hood'],helios:['sky','empty','#aa692c','star'],
 hermes:['short','staff','#705e39','hat'],chorus:['cloak','empty','#593425','band']
};
const styles={
 potter:['long','bowl','#a65731','braid'],
 persephone:['long','flower','#864d50','braid'],youth:['short','empty','#5d4836','crop'],defeated:['bent','staff','#574d49','grey'],
 ferryman:['cloak','oar','#654e3c','cap'],stonecutter:['short','hammer','#694a3e','cap'],
 reaper:['short','sheaf','#7a5e32','hat'],herald:['long','scroll','#794738','band'],
 baker:['long','sheaf','#975e39','hood'],weaver:['cloak','spindle','#707454','band'],watchman:['short','staff','#45463c','cap'],keeper:['cloak','key','#4c5250','hood'],metis:['long','bowl','#49635b','braid'],
 ida:['short','flower','#61714c','braid'],adrasteia:['cloak','spindle','#69523c','band'],
 cyclops:['broad','hammer','#79472f','eye'],giant:['many','empty','#56524c','crop'],
 ouranos:['sky','empty','#393849','star'],hestia:['cloak','bowl','#874b35','hood'],
 demeter:['long','sheaf','#766039','hat'],hera:['long','staff','#6d4241','crown']
};
const cache=new Map();
export function portrait(id,stage=false){
 const frame=id.match(/^(.+)-step-([0-7])$/);
 const key=frame?frame[1]:id,phase=frame?Number(frame[2])*Math.PI/4:0;
 const [base,gear='']=key.split(':');
 if(base==='judah')return sitter(stage);
 if(base==='old-olive')return oliveTree();
 const costume=((stage||key.includes(':'))&&stageCostumes[base])||styles[base];
 if(!costume)return './art/'+({king:'kronos'}[id]||id)+'.png';
 if(!stage&&cache.has(id))return cache.get(id);
 const [body,held,tint,hair]=costume,short=['short','broad','many'].includes(body);
 const climbing=key.endsWith(':climb'),rest=key.endsWith(':rest');
 const tool=rest||climbing||gear.includes('x')?'empty':key.split(':')[2]||held;
 const footwear=gear.includes('b')?(gear.includes('w')?'#ffe393':'#cc824f'):ink;
 let svg='<svg xmlns="http://www.w3.org/2000/svg" width="306" height="378" viewBox="0 0 204 252">';
 if(rest)svg+='<g transform="translate(-13 46) scale(1 .82)">';
 if(body==='bent')svg+='<g transform="translate(-7 38) rotate(-6 102 170) scale(1 .84)">';
 if(['broad','many'].includes(body))svg+='<g transform="translate(-23 10) scale(1.23 .95)">';
 if(body==='sky')svg+=path('M94 66Q54 24 10 29q37 44 30 119l37-25q53-11 100-40l16-34q-42 27-99 17z',tint)+line('m34 48 5 8 7-3-5 8 2 7-8-5-6 4 3-9zm31 16 3 5 6-2-4 5 1 6-5-4-4 2 2-6z');
 if(body==='many')for(let i=0;i<5;i++)svg+=path('M93 90Q'+(46-i*3)+' '+(94+i*9)+' '+(36-i*3)+' '+(57+i*22)+'l-8-8-2 13 9 6q4 36 59 44z');
 if(rest){
   svg+=path('M78 151L129 138Q143 139 150 161L160 204L183 215L176 222L145 218L129 168L94 197L146 210L164 224L149 228L71 213L64 183Z')
     +line('M79 202Q114 203 144 216M151 204L156 201M148 212L164 207');
   svg+=path('M67 159L99 150L140 184L121 212L78 212L53 194Z',tint);
 }else svg+='<g class="back-leg" transform="rotate('+(frame?Math.sin(phase)*13:0)+' 94 158)">'+path('M79 154l29 5-15 41-20 27 10 7q4 4-3 5H55l-3-5 8-8 16-33z','#332821')+path('M57 230l20-2 7 9-5 3H54z',footwear)+line('m65 219 12 5m-9-11 12 5')+'</g><g class="front-leg" transform="rotate('+(frame?-Math.sin(phase)*13:0)+' 113 158)">'+path('m102 160 25-4-1 37 11 31 15 9q3 5-4 6h-24l-7-13-16-33z')+path('M120 230l16-5 17 10-3 5h-26z',footwear)+line('M118 223l14-5m-17-1 14-5')+'</g>';
 if(stage)svg+='<g class="knees">'+path('M79 151l21 7-9 39-45 4-8-9 31-7z')+path('M105 158l47-6 5 36 13 6-1 6h-26l-6-32-33 15z')+line('M144 187l13-2m-7-4 6-1')+'</g>';

 svg+='<g class="body"><g class="back-arm" transform="rotate('+(climbing?84+25*Math.cos(phase):frame?-Math.sin(phase)*12:0)+' 84 76)">'+path('M87 70q-16 1-21 20l-13 36-26 16-10 1 2 5 12 1 32-13 20-25z')+'</g>';
 if(gear.includes('c'))svg+=path('M101 70Q64 51 47 119L13 209Q55 217 92 181L110 90Z',gear.includes('d')?'#1e6670':gear.includes('f')?'#893c32':'#552e2b')+line('M23 200l14-2 3-11 6 1-1 5-4-1M49 195l14-3 2-10 6 1-1 5-4-1M64 94l-28 90m43-88-17 71',3);
 if(gear.includes('f'))svg+=line('M30 180l17-6-4-6-8 3 3-9 14-6m5 16 15-6-4-7-7 4',4);
 if(!gear.includes('c')&&['cloak','bent','sky'].includes(body))svg+=path('M89 65Q64 65 61 91l-15 88-19 28q28 3 53-15l24-97z',tint);
 svg+=path(short?'M85 65q-14 5-16 23l12 38-18 42q27 17 67 0l-16-43 8-34-14-24z':'M85 65q-17 7-16 27l9 37-27 84q38 13 88-2l-19-82 2-42-16-18z',tint);
 svg+=line(short?'M76 86l31 32m-26-23 20 22m-23 11 39-4m-40 9 40-4m-21 9-11 28m17-28-2 30m11-29 5 27m-45-1q30 10 54 0':'M73 83q21 23 43 27m-40-18 33 25m-29 11q16 6 37-4m-39 10 40-5m-30 9-17 65m26-64-9 68m16-69 4 67m2-68 14 64m-66 4q30 9 72-2');
 if(gear.includes('a')||gear.includes('g'))svg+=path('M72 104L118 112L115 123L70 115Z',gear.includes('a')?'#48d1cb':'#ffd052')+line('M75 110l5-2 4 5 5-4 4 5 5-4 4 5 5-4 4 5',2);
 if(gear.includes('s'))svg+=path('M95 117l11 9-9 12-12-9z','#fac568');
 if(gear.includes('z'))svg+=line('M75 85l7 17 4-8 10 19m-17 41 10-10-3 9 9-8',3);
 svg+='<g class="head">';
 svg+=path('M85 75l7-20q-12-9-8-25 3-17 19-18 18-1 23 15l1 11 9 10-7 3 2 4-4 2q0 9-12 9l-4 14z');
 svg+=line('m111 36 12-2m-13 7q6-5 13-1-6 5-13 1zm8-1v2m9 5 4 2-3 1m-6 9 7-2');
 const hats={helm:'M73 58L77 21Q105-6 130 23L135 34L105 32L96 63Z',hat:'M66 33q8-12 18-13l5-13 21-5 15 16 17 5-1 5-53 10z',cap:'M78 32Q79 7 95 6l23-3 10 19-7 6q-25-2-43 10z',crown:'m82 33-3-22 12 7 8-17 8 15 16-12 4 22z',hood:'M116 16Q76-9 73 42L58 87l27-12 15-46 23-2z',grey:'M122 29q-18-6-24 11l-4 16 10 5 6-8 21 4-9 25-20-7-14-15-10-11q-12-31 12-39 19-6 32 19z',braid:'M126 29q-16-6-25 1-8 9-9 21l-4 19-6 6 1 9-9 5 1-22 7-18q-14-20 1-36 24-18 43 15z',star:'M77 39 82 9l11 10 7-17 8 15 18-9 2 22z'};
 svg+=path(hats[hair]||'M78 42q-8-29 16-35 24-7 34 18l-5 6q-9-6-20-1L92 47l-8 9z',hair==='grey'?'#76675b':hair==='crown'?'#dc9942':hair==='helm'?'#4b4059':ink);
 if(hair==='eye')svg+=path('M98 32q14-14 28 0-16 10-28 0z',cream)+path('M111 25q7 0 6 8t-8 0z');
 if(hair==='band')svg+=line('M80 31q20-18 44-10',4);
 if(stage||key.includes(':')){
   if(['kronos','zeus','poseidon','mariner','brother','hades','ouranos','atlas'].includes(base)){
     svg+=path('M90 40Q113 62 131 54L124 83L103 72Z')+line('M100 56l14 15m-7-13 12 16m-4-15 7 11');
   }
   if(stage)svg+='<path class="brow" d="M108 34l16-2" stroke="#ffd49b" stroke-width="2"/><path class="mouth" d="M120 55l9-1" stroke="#ffe4ae" stroke-width="2"/><circle class="tear" cx="116" cy="45" r="2" fill="#eee2b1"/>';
 }
 svg+='</g>';
 if(stage){
   svg+='<g class="arm">'+path('M112 78q12-5 15 9l8 31-11 4-16-30z')+
    '<g class="hand">'+tools[tool]+path('M124 116l22-20 8-1 6 5-4 9-8-1-16 17q-8 3-8-9z')+line('m146 99 5 6m-2-8 5 6')+'</g></g>';
 }else if(rest)svg+=path('M102 84Q116 74 121 90L120 138L143 155L158 151L163 159L145 166L105 150Z')+line('M149 156L151 164M154 155L158 163');
 else svg+='<g transform="rotate('+(climbing?-85-28*Math.cos(phase):key.split(':')[2]?-12-41*Math.cos(phase):frame?Math.sin(phase)*20:0)+' 116 83)">'+tools[tool]+path('M112 78q9-5 14 8l7 22 15-11 7 1 4 6-3 5-7-1-19 18q-6 2-9-5l-13-29z')+line('m126 116 5 4m21-16 4-2')+'</g>';
 svg+='</g>';
 if(['bent','broad','many'].includes(body))svg+='</g>';
 if(rest)svg+='</g>';
 if(stage)return svg+'</svg>';
 const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg+'</svg>');cache.set(id,url);return url;
}
