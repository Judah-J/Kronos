// Each stroke names its endpoints in the same 460 × 320 coordinates as the paper figures.
export const projects={
 repair:{title:'Skiff',perks:['Fit the timbers at the boatyard to launch.','A tight lashing saves one flax.','Gilded prow · Save one flax and sail faster.'],steps:[
   ['Slide the keel into its cradle',214,135,280,226,'wood'],
   ['Fit the upper plank',350,108,282,184,'wood'],
   ['Bind the bow',209,211,228,154,'creak'],
   ['Cinch the stern',315,153,348,209,'creak']
 ]},
 bundle:{title:'Swaddled stone',perks:['Ready to present to Cronus.','The folded seam saves one flax.','A hidden pocket · Save one flax and pack two rations.'],steps:[
   ['Unroll the linen across the bench',205,161,349,161,'cloth'],
   ['Set the stone on the centre fold',385,103,275,145,'stone'],
   ['Draw the left corner over the stone',196,166,309,148,'cloth'],
   ['Tuck the right corner beneath it',353,165,243,146,'cloth'],
   ['Lift the embroidered hem',274,213,276,112,'cloth'],
   ['Pass the cord over the bundle',224,158,326,153,'flax',null,[275,106]],
   ['Draw the end through the loop',326,153,255,165,'flax',null,[283,178]]
 ]},
 boots:{title:'Leather sandals',perks:['Sprint faster across the island.','Run even faster with a snug fit.','Winged heels · Faster sprint and shorter dodge recovery.'],steps:[
   ['Cut the hide along the sole',211,91,245,190,'wood','knife'],
   ['Thread the first strap',191,154,263,115,'flax'],
   ['Cross the ankle straps',347,177,294,111,'creak']
 ]},
 cloak:{title:'Wool cloak',perks:['Two more hearts.','A dense weave adds three hearts.','Embroidered hem · Three hearts and longer protection after a hit.'],steps:[
   ['Pass the shuttle under the warp',198,90,354,90,'cloth','shuttle'],
   ['Weave back through the raised threads',354,122,198,122,'cloth','shuttle'],
   ['Carry the gold thread across',198,154,354,154,'flax','shuttle'],
   ['Finish the patterned hem',354,184,198,184,'cloth','shuttle']
 ]},
 torch:{title:'Pitch torch',perks:['Ready to carry into the dark.','Save one flax.','Golden fire · Save one flax and heal one heart.'],steps:[
   ['Wind the flax around the torch',208,200,310,118,'flax'],
   ['Strike the flint across the binding',285,65,329,140,'flint','flint'],
   ['Fan the ember into flame',202,152,287,109,'wood','paddle']
 ]},
 rations:{title:'Travel rations',perks:['One meal restores full health.','Divide into two full meals.','Pack three full meals.'],steps:[
   ['Grind the barley',214,157,328,168,'stone','paddle'],
   ['Fold the flatbread around the filling',349,181,217,139,'cloth']
 ]},
 vessel:{title:'Storage amphora',perks:['One extra provision from each meat drop.','Two extra provisions from each meat drop.','Painted handles · Two extra provisions and extra hide from hide drops.'],steps:[
   ['Draw the clay up from the wheel',270,185,270,79,'clay'],
   ['Pinch the neck inward',331,107,268,77,'clay'],
   ['Curl the handles toward the rim',327,163,300,84,'clay'],
   ['Paint the band around the belly',221,145,324,145,'relic']
 ]},
 seal:{title:'Seal of the Three',perks:['Stronger charged blows.','An extra point of heavy damage.','Sun seal · Stronger blows and faster divine recovery.'],steps:[
   ['Flatten the star bronze',204,83,223,179,'hammer','hammer'],
   ['Carve the three points',230,103,305,160,'flint','knife'],
   ['Seat the sun disc',347,106,269,145,'relic']
 ]},
 thunderbolt:{title:'Thunderbolt',perks:['Call chain lightning with your gift.','Recover lightning more quickly.','Golden arcs · Faster recovery and stronger bolts against beasts.'],steps:[
   ['Draw air into the bellows',208,163,205,78,'creak'],
   ['Press down to stoke the coals',205,78,207,163,'wood'],
   ['Lay the dragon scale in the bronze',187,93,270,168,'flint'],
   ['Hammer the first point',171,82,182,176,'hammer','hammer'],
   ['Drive the center into a fork',211,77,217,175,'hammer','hammer'],
   ['Draw out the lightning tip',248,69,253,166,'hammer','hammer'],
   ['Lift the bolt into the storm',276,172,230,75,'thunder'],
   ['Catch the fork of lightning',230,75,334,99,'thunder']
 ]},
 line:{title:'Handline',perks:['Ready to lower at Earth Cleft.','Extra cord saves one flax.','Gilded knot · Keep the flax and gather double flax from now on.'],steps:[
  ['Twist the flax into a cord',196,192,337,149,'flax'],
  ['Loop the cord over the wood',337,149,221,124,'wood'],
  ['Pull the free end through the knot',221,124,283,205,'creak']
 ]},
};
const dark='#291c17',gold='#f3bf6e',clay='#bc6034',pale='#ffe3a8';
const stroke=(d,c=gold,w=3)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
const shape=(d,c=clay,b=dark,w=3)=>'<path d="'+d+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
const oval=(x,y,a,b,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+c+'"/>';
const block=(x,y,w,h,c,r=3)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+dark+'" stroke-width="2"/>';
const at=(x,y,s,svg,angle=0)=>'<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+s+')">'+svg+'</g>';
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const point=p=>p.x+' '+p.y;
const key=(x,y,n,c=gold)=>times(n,i=>stroke('M'+(x+i*16)+' '+y+'v-10h13v7h-8v-3h4',c,2));
export const bolt=shape('M26 -63L-24 3H-3L-29 57L29 -12H6Z','#fff1a1','#bc681d',3);
const plank=block(192,146,168,24,'#a86131',8)+stroke('M203 153q40 4 55 0t68 3m-12 7h34','#eaa057',2);
const rope=(d)=>stroke(d,dark,10)+stroke(d,gold,7)+stroke(d,pale,2);
export function platform(id){
 const shadow=oval(286,286,137,14,'#22131055');
 if(id==='repair')return shadow;
 if(id==='line')return platform('bundle')+block(212,147,18,41,leather)+block(326,147,18,41,leather);
 if(['thunderbolt','seal'].includes(id))return shadow+shape('M194 187H388L365 222H339L353 272H367V283H219V270H237L246 217Z','#393437')+
    shape('M196 191H386L365 207H219Z','#7c6860')+key(260,245,4);
 return shadow+block(202,211,19,73,'#602f20')+block(360,209,19,74,'#602f20')+
   shape('M182 172H378L405 207L404 231H162V206Z','#6f3826')+
   shape('M182 172H378L405 207H162Z','#b87441')+key(171,225,14);
}
export function arm(a,p,back=false){
 const dx=p.x-a.x,dy=p.y-a.y,d=Math.max(1,Math.hypot(dx,dy));
 const bend=Math.sqrt(Math.max(0,68*68-d*d/4));
 const joint=(a.x+dx*.5-dy/d*bend)+' '+(a.y+dy*.5+dx/d*bend);
 const line='M'+point(a)+' L'+joint+' '+point(p);
 return stroke(line,gold,back?18:22)+stroke(line,back?'#39261f':'#241c1c',back?15:19)+
   at(p.x,p.y,1,oval(0,0,12,10,dark)+stroke('M2 -6l4 8m-8-7 3 9',gold,1.4));
}
export function grip(p,tool,t){
 const items={
   hammer:block(-4,-53,9,79,'#86402c')+block(-26,-65,52,22,'#75695c')+stroke('M-21 -60H20',pale),
   knife:shape('M0 2L13 -4L33 29L7 17Z','#ded6ba'),
   flint:shape('M-6 -6L8 -14L22 8L7 13Z','#b2a391'),
   shuttle:shape('M-32 0L-17 -7H18L36 0L16 7H-17Z','#bf7140')+block(-10,-8,19,16,pale),
   paddle:shape('M-3 -5L5 -7L30 27L17 35Z','#8e4d29')
 };
 return items[tool]?at(p.x,p.y,1,items[tool],tool==='hammer'?15+t*76:0):'';
}
const coil=times(4,i=>rope('M-48 '+(i*8)+'c-13 44 88 44 77 0c-7-22-69-22-77 0'));
function binding(i,t,p){
 const fibres=times(5,j=>stroke('M'+(194+j)+' '+(181+j*5)+'Q257 '+(178+(j-2)*13*(1-t))+' '+point(p),j%2?gold:'#e3d09c',3));
 if(!i)return plank+fibres+times(6,j=>stroke('M'+(211+j*24)+' 187l17 -10','#f3d68a',2));
 const loop=rope('M218 190Q195 175 244 146Q292 124 '+point(p));
 return plank+loop+(i===2?rope('M269 137c24 -36 55 30 16 45q-47 9-34-38')+rope('M278 150L'+point(p)):'');
}
const leather='#8b4926';
const hull=shape('M145 140Q163 189 207 191H351Q392 181 401 117L410 116Q407 233 349 251H213Q174 248 145 140Z','#75402b')+
  stroke('M151 151Q168 203 208 203H352Q396 184 401 144',gold,5)+oval(376,184,11,7,pale)+oval(375,184,5,6,dark);
function skiff(i,t,p){
 const tie=(x,y)=>times(3,j=>rope('M'+(x+5*j)+' '+y+'l-9 47'));
 return hull+at(i===0?p.x:280,i===0?p.y:226,1,block(-74,-10,148,22,'#bd7444')+key(-65,6,8))+
  (i>=1?at(i===1?p.x:282,i===1?p.y:184,1,block(-90,-10,180,21,'#ac5f33')+stroke('M-81 1q56 -6 159 2',gold,2)):'')+
  (i>2?tie(223,174):i===2?rope('M221 217L'+point(p)):'')+
  (i===3?(t>.95?tie(333,174):rope('M328 173L'+point(p))):'');
}
const wrap='#f4d6a2';
function swaddle(i,t,p){
 const hand=point(p),u=i?353:p.x;
 const pebble=(x,y,k)=>at(x,y,k,shape('M-38 27L-35 -27L-17 -49L13 -53L35 -31L40 19L15 46L-25 43Z','#64584b')+
    shape('M-35 -26L-17 -48L13 -52L-5 -27L-21 -11Z','#afa289','none')+stroke('M-25 16L-17 32L-2 34','#423c35'));
 const cloth=shape('M195 110L'+u+' 110V210L195 211Z',wrap)+
   times(4,j=>stroke('M196 '+(126+j*23)+'L'+u+' '+(125+j*23),'#be925e',1.3))+
   key(199,204,Math.floor(Math.max(0,u-202)/16),dark);
 if(!i)return cloth+block(p.x-10,104,19,108,'#c69c68',8)+oval(p.x,109,9,6,wrap)+pebble(385,103,.61);
 if(i===1)return cloth+stroke('M275 113V190','#be925e',3)+pebble(p.x,p.y,.61+t*.39);
 const tip=i===2?hand:'309 148',right=i===3?hand:'243 146';
 const border=shape('M226 110L240 86Q273 58 311 88L325 132L319 200Q278 223 230 198Z',wrap);
 const left=shape('M221 102Q252 111 '+tip+'L304 182L230 200Z','#fae4b7')+stroke('M230 111L'+tip,'#be925e',3);
 const flank=shape('M328 104Q294 132 '+right+'L246 178L318 191Z','#dcaf77')+stroke('M320 116L'+right,'#a95d39',4);
 const top=i===4?p.y:112;
 const hem=shape('M228 198Q220 185 231 '+top+'Q270 '+(top+19)+' 321 '+top+'L318 197Q271 226 228 198Z',wrap)+
   stroke('M230 '+(top+3)+'Q270 '+(top+22)+' 318 '+(top+4),clay,5)+key(239,192,4,dark);
 const cord=i===5?rope('M225 158Q236 139 '+hand):i>5?rope('M224 158Q274 137 326 153')+rope('M326 153Q299 174 276 162Q258 145 271 139Q290 134 283 159L'+hand):'';
 const spread=i<4?shape('M226 175L324 175L324 213L224 213Z',wrap)+key(237,209,5,dark):'';
 return (i<3?cloth:'')+border+(i<4?pebble(275,145,1):'')+left+(i<3?shape('M319 112L356 111V207L319 197Z',wrap):flank)+spread+(i>=4?hem:'')+cord;
}
const sole=shape('M-21 -33Q-15 -62 16 -45Q32 -33 20 -2L14 40Q-7 59 -20 41L-15 2Z',leather)+stroke('M-14 -31Q-4 -44 11 -38M-12 37Q1 45 10 36',gold);
const straps=stroke('M-20 -19L16 15M20 -19L-15 14M-15 19L12 26M-11 29L11 20',gold,7);
function sandals(i,t,p){
 if(!i)return shape('M179 101L220 83L253 98L329 75L362 125L340 193L292 183L194 202Z',leather)+at(243,144,1,sole)+stroke('M216 100L'+point(p),'#331c13',4);
 return at(237,144,1,sole+(i>1?straps:''),10)+at(311,144,1,sole+(i>1&&t>.8?straps:''),-8)+rope('M'+(i===1?'219 164':'338 165')+'L'+point(p));
}
function fabric(i,t,p,dye){
 const colors=dye==='sea'?['#18535b','#28707a']:['#7d3025','#a3442b'];
 const loom=block(184,54,14,154,leather)+block(354,54,14,154,leather)+block(173,49,205,14,leather)+times(16,j=>stroke('M'+(202+j*10)+' 62V205',pale,2));
 const strip=(j,w)=>at(j%2?354-w:198,72+j*32,1,block(0,0,w,32,colors[j%2],1)+key(4,21,Math.floor(w/16),j>1?gold:wrap));
 return loom+times(i,j=>strip(j,156))+strip(i,156*t);
}
const flames=shape('M0 0Q-25 -8 -19 -46L-9 -35L2 -76Q6 -41 17 -48Q32 -10 0 0Z','#f68023','#ffb535')+shape('M1 -3Q-17 -12 2 -42Q15 -16 1 -3Z','#fff4ae',gold);
function firebrand(i,t,p){
 return stroke('M203 207L313 125',dark,23)+stroke('M203 207L313 125',leather,16)+
 times(i?6:Math.floor(t*6),j=>rope('M'+(276+j*6)+' '+(135-j*5)+'l17 24'))+
 (i===0?rope('M282 141L'+point(p)):'')+(i===1?oval(319,121,4+9*t,3+7*t,'#ff983a'):'')+
 (i===2?at(319,126,.2+.8*t,flames):'');
}
function meal(i,t,p){
 return oval(275,173,90,35,dark)+oval(275,165,85,32,'#dc9254')+
 (i===0?times(28,j=>oval(210+(j*33)%123,149+(j*7)%30,4+t*4,2+t*4,pale)):
 shape('M203 146Q272 104 349 157L'+point(p)+'L338 191Q252 205 203 146Z',wrap)+stroke('M215 151Q265 185 340 161',leather,6)+
 (t>.85?key(243,158,4,leather):''));
}
function vessel(i,t,p){
 const top=i?77:p.y,neck=i?i===1?53-t*32:21:53;
 const loop=stroke('M-39 144Q-93 78 -18 89M39 144Q93 78 18 89',dark,15)+stroke('M-39 144Q-93 78 -18 89M39 144Q93 78 18 89',clay,8);
 return oval(272,200,82,11,leather)+(i>=2?at(272,0,1,loop):'')+
 shape('M251 197Q182 141 '+(272-neck)+' '+(top+20)+'V'+top+'H'+(272+neck)+'V'+(top+20)+'Q362 150 294 197Z',clay)+
 oval(272,top,neck+3,7,dark)+block(248,190,49,11,clay)+
 (i===2?stroke('M322 137Q350 120 '+point(p),gold,4):'')+
 (i===3?block(223,129,98*t,29,dark)+key(226,148,Math.floor(6*t)):'');
}
function stamp(i,t,p){
 return oval(279,150,53,48,'#804527')+oval(279,146,50,47,gold)+oval(279,146,43,40,'#854f31')+
 (i?times(3,j=>at(279,146,1,stroke('M-8 -19L0 -35L8 -19',gold,4),120*j)):'')+
 (i===2?at(p.x,p.y,1,oval(0,0,19,19,'#ffcd55')+oval(0,0,13,13,'#e88425')):'');
}
function forge(i,t,p){
 if(i<2){
   const heat=(i+t)/2;
   return shape('M164 185L179 '+p.y+'L277 176Z','#843e2d')+
    times(4,j=>stroke('M171 '+(186+(p.y-186)*j/4)+'L270 178',gold,3))+
    stroke('M203 '+p.y+'L276 174',dark,10)+at(329,194,.48+heat,flames)+
    block(286,149,98,19,'hsl(25 95% '+(12+heat*47)+'%)');
 }
 if(i===2){
   const scale=shape('M-27 -12Q0 -29 27 -12Q27 16 0 28Q-27 16 -27 -12Z','#174f4d',gold,3)+
     times(3,j=>stroke('M-20 '+(-12+j*7)+'Q0 '+(10+j*7)+' 20 '+(-12+j*7),gold,2));
   return block(224,155,127,24,'#ffab32')+at(p.x,p.y,1-t*.38,scale,20*(1-t));
 }
 if(i<6){
   const progress=i-3+t;
   return shape('M220 162L'+(257-progress*7)+' '+(156-progress*4)+'L267 161L250 175L303 159L299 168L'+(330+progress*11)+' 156L306 184L308 175L256 190L262 181L216 185Z','#ffa427','#ffdf76')+
    times(3,j=>oval(237+j*36,171,6,3,j<progress?'#fff5bf':'#b45212'))+
    shape('M260 161Q273 157 286 161Q281 176 273 178Q265 174 260 161Z','#215254',gold,1.8);
 }
 return stroke('M165 13L238 23L218 36L334 99L301 53L317 36L282 1','#fff6c9',5)+
   at(p.x,p.y,.82,bolt,(1-t)*54)+oval(p.x,p.y,23,23,'#fffbbc44');
}
export function paint(id,i,t,p,dye){
 switch(id){
   case 'line':return binding(i,t,p);
   case 'repair':return skiff(i,t,p);
   case 'bundle':return swaddle(i,t,p);
   case 'torch':return firebrand(i,t,p);
   case 'boots':return sandals(i,t,p);
   case 'cloak':return fabric(i,t,p,dye);
   case 'vessel':return vessel(i,t,p);
   case 'rations':return meal(i,t,p);
   case 'seal':return stamp(i,t,p);
   case 'thunderbolt':return forge(i,t,p);
 }
}
export function finished(id,grade,dye){
 const p={x:276,y:116};
 const preview={
   line:()=>plank+at(276,149,.95,coil),repair:()=>plank+at(276,149,.5,coil),
   bundle:()=>swaddle(6,1,{x:255,y:165}),vessel:()=>vessel(3,1,p),rations:()=>meal(1,1,p),
   boots:()=>sandals(2,1,{x:294,y:111}),torch:()=>firebrand(2,1,p),
   seal:()=>stamp(2,1,{x:279,y:146}),cloak:()=>block(204,96,137,105,dye==='sea'?'#1e6670':'#833a2c')+
     times(4,j=>key(210,116+j*23,8)),thunderbolt:()=>at(277,153,1.5,bolt,30)
 };
 const item=preview[id]();
 const halo=grade===2?times(14,i=>at(0,0,1,stroke('M0 -77v-10',pale,3),i*360/14)):'';
 return (id==='repair'?skiff(3,1,{x:348,y:209}):'')+at(253,94,1,halo+at(-201,-112,.72,item));
}

// Smaller silhouettes mark the same objects from the exploration camera.
export function stationArt(id){
 const stall=block(24,62,12,130,leather)+block(164,62,12,130,leather)+
 shape('M6 73L34 33H160L194 73Z',clay)+key(29,65,9);
 const art={
  spindle:()=>block(38,158,124,26,leather)+block(90,45,14,130,leather)+
    at(103,93,1.45,coil)+stroke('M118 111Q169 128 133 164',pale,7),
  kiln:()=>shape('M13 175Q14 77 47 51V25H92V52Q125 87 135 175Z',clay)+
   shape('M38 174V129Q72 69 106 129V174Z',dark)+at(71,172,.76,flames)+at(-56,33,.8,vessel(3,1)),
  loom:()=>stall+at(-124,31,.8,fabric(3,.72)),
  slip:()=>at(-72,8,.62,hull)+stroke('M43 151L30 181M144 150L156 181',leather,12)+at(83,150,.62,coil),
  anvil:()=>at(-104,-21,.72,platform('seal'))+at(66,118,1.3,grip({x:0,y:0},'hammer',.4))+at(143,111,1.2,flames),
  fire:()=>times(8,j=>oval(99+70*Math.cos(j*.78),149+26*Math.sin(j*.78),17,11,'#62503d'))+
    stroke('M54 158L142 121M58 126L150 162',leather,15)+at(102,148,1.5,flames)
 };
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="0 0 200 200">'+art[id]()+'</svg>');
}
