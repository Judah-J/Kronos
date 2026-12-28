import {portrait,appearance,lead} from './figures.js?v=20261228-guardian1';

// Each transfer ends at an empty source or a full destination. Only the spring is unlimited.
export function pour(water,from,to){
 const out=[...water];
 if(from===to||from===3||to===0)return out;
 const n=Math.min(from?water[from]:Infinity,to===3?Infinity:[0,5,3][to]-water[to]);
 if(!Number.isFinite(n))return out;
 if(from)out[from]-=n;
 if(to<3)out[to]+=n;
 return out;
}
export const tend=(mask,i)=>mask^((7<<i)>>1&31);
const routes=[[0,1],[0,2],[1,2],[2,1],[1,3],[2,3]];
// Give one useful next move, even after an unexpected detour.
function hint(water,mask){
 const queue=[[water||mask,null]],seen=new Set();
 for(const [state,first] of queue){
   if(water?state[1]===4:state===31)return first;
   if(seen.has(String(state)))continue;
   seen.add(String(state));
   for(const move of water?routes:[0,1,2,3,4]){
     queue.push([water?pour(state,...move):tend(state,move),first??move]);
   }
 }
}
const svg=(body,box='0 0 120 160')=>'<svg viewBox="'+box+'" aria-hidden="true" fill="#2c1917" stroke="#efb665" stroke-width="2" stroke-linejoin="round">'+body+'</svg>';
const keyline='<path fill="none" d="M22 67h13v10h-7v-5h15v-5h13v10h-7v-5h15v-5h13v10h-7v-5h15v-5h13"/>';
const jar='M43 12H77V19H72V40Q112 55 97 98Q90 119 69 133V139H79V147H41V139H51V133Q15 110 21 72Q23 53 48 40V19H43Z';
function vessel(i,n){
 if(!i)return svg('<path d="M12 140H108V147H12ZM22 140V44H98V140ZM16 44V30L60 8L104 30V44Z"/><circle fill="#b15731" cx="60" cy="74" r="22"/><path d="M48 67l9 3m6 0 9-3M51 80Q60 75 69 80"/><path stroke="#95e6da" stroke-width="6" d="M60 82V135"/><path fill="#3e8888" d="M12 127Q28 121 44 127T76 127T108 127V141H12Z"/>');
 if(i===3)return svg('<path d="M51 102L19 88 15 110Q21 137 48 141H72Q99 137 105 110L101 88 69 102"/><ellipse cx="60" cy="95" rx="42" ry="13" fill="#528b87"/><path d="M60 18V78M40 56L60 78 80 56" stroke-width="7"/>');
 const h=n/(i===1?5:3)*112;
 return svg('<defs><clipPath id="lip'+i+'"><path d="'+jar+'"/></clipPath></defs>'+
 '<path fill="none" stroke-width="6" d="M45 27Q0 13 24 64M75 27Q120 13 96 64"/><path d="'+jar+'"/>'+
 '<g clip-path="url(#lip'+i+')"><path fill="#b7512b" d="M14 45H109V58H14ZM19 108H100V118H19Z"/><rect x="12" y="'+(134-h)+'" width="98" height="'+h+'" fill="#3a9797" stroke="#c5f9d8"/>'+keyline+
 '<path d="M60 85l9 9-9 9-9-9Z" fill="#da7333"/></g>');
}
const flame='<g class="wick"><path d="M58 93Q21 83 38 46L47 55Q42 34 63 12Q58 36 77 48L81 31Q102 86 58 93" fill="#f37329"/><path fill="#ffe6a2" d="M60 92Q45 84 59 57Q79 79 60 92Z"/></g>';
function lamp(lit){
 return svg((lit?flame:'<path d="M60 102V86" stroke-width="5"/>')+'<path d="M12 94H108Q101 125 69 128L80 144H40L51 128Q19 125 12 94Z" fill="#a5472b"/><path d="M18 103H102L96 113H24Z"/><path d="M36 109h48"/>');
}
const titles={water:'The measure of Metis',lamps:'The five prison lamps',pour:'Cast the bronze',quench:'Temper the fitting'};
const labels=['Spring','Large jar','Small jar','Empty'];
const names=['spring','large jar','small jar','basin'];
const rules={
 water:'Metis needs exactly 4 cups in the large jar. Choose a source, then a destination. Pour until one jar fills or the other empties.',
 lamps:'Light all five to guide the prisoners out. Touching a wick reverses it and its immediate neighbours.',
 pour:'Hold to tilt the crucible. Release when the bronze reaches the gold band on the mould.',
 quench:'Hold to dip the hot bronze. Lift it in the gold band, let the steam clear, then dip again to set the edge.'
};
export function handiwork(root,id,state,{cue,leave,finish}){
 const ctl=new AbortController(),on=(el,name,fn)=>el.addEventListener(name,fn,{signal:ctl.signal});
 const measuring=id==='water',logic=measuring||id==='lamps',quench=id==='quench';
 let water=[0,0,0],mask=10,source=null,focus=0,amount=0,held=false,done=false,phase=0,frame,last,cool=0;
 root.classList.add('handiwork');root.dataset.task=id;
 root.innerHTML='<header><strong>'+titles[id]+'</strong><p>'+rules[id]+'</p></header>'+
   '<div class="objects"><div class="artisan">'+portrait(appearance(lead(state),state),true)+'</div><div class="tools"></div></div>'+
   '<footer><div role="status"></div><div class="moves"><button data-back>Leave</button><button data-reset>Reset</button>'+
   (logic?'<button data-hint>Hint</button>':'<button class="hold"></button>')+'<button class="accept" hidden>Continue · Space</button></div></footer>';
 const el=sel=>root.querySelector(sel),tools=el('.tools'),accept=el('.accept'),tip=el('[role=status]');
 const say=t=>tip.textContent=t;
 const close=ok=>{if(ctl.signal.aborted)return;ctl.abort();cancelAnimationFrame(frame);delete root.dataset.task;leave();if(ok)finish();};
 const success=words=>{
   done=true;held=false;cancelAnimationFrame(frame);cue('relic');say(words);
   root.classList.add('solved');accept.hidden=false;accept.focus({preventScroll:true});
 };
 on(accept,'click',()=>close(true));on(el('[data-back]'),'click',()=>close(false));
 function draw(){
   tools.innerHTML=Array.from({length:measuring?4:5},(_,i)=>{
     const title=measuring?labels[i]+(i===1||i===2?' '+water[i]+'/'+(i===1?5:3):''):'Lamp '+(i+1);
     return '<button data-object="'+i+'" aria-pressed="'+(measuring?source===i:!!(mask&1<<i))+'">'+
       (measuring?vessel(i,water[i]):lamp(mask&1<<i))+'<span>'+title+'</span></button>';
   }).join('');
   if(measuring&&water[1]===4)success('Four cups. Metis adds the herbs and seals the cup.');
   else if(!measuring&&mask===31)success('The passage glows. From the dark comes an answering knock.');
 }
 function use(i){
   if(done)return;
   if(measuring){
     if(source===null){
       if(i===3||i>0&&!water[i])return say('Choose the spring or a jar with water in it.');
       source=i;say('From the '+names[i]+' to where?');cue('clay');
     }else{
       const next=pour(water,source,i);
       say(i===source?'Choose another source.':String(next)===String(water)?'No room there. Try another transfer.':'Large jar holds '+next[1]+' of 4 needed.');
       source=null;water=next;cue('creak');
     }
   }else{mask=tend(mask,i);say('The fire spreads to the adjacent lamps.');cue('knock');}
   focus=i;draw();
   if(!done)tools.children[focus].focus({preventScroll:true});
 }
 if(logic){
   draw();say(measuring?'Start at the spring · Keys 1–4 or tap the vessels':'Keys 1–5 or tap each lamp');
   on(tools,'click',e=>{const b=e.target.closest('button');if(b)use(+b.dataset.object);});
   on(el('[data-hint]'),'click',()=>{
     if(done)return;
     const move=hint(measuring?water:null,mask);
     if(measuring){source=null;draw();say('Try pouring from the '+names[move[0]]+' into the '+names[move[1]]+'.');}
     else say('Try lamp '+(move+1)+'. You can undo a move by touching it twice.');
   });
 }else{
   tools.innerHTML=svg(
     '<g class="tongs"><path stroke-width="9" d="M-7 29L112 44"/>'+
     (quench?'<path class="casting" d="M116 30L142 46 121 100 102 89Z"/>':
       '<path fill="#903e26" d="M75 20H169L144 40Q122 104 80 46Z"/><path fill="#ff9c41" d="M90 26H155L135 37 90 38Z"/>')+'</g>'+
     (quench?'<path fill="#275f69" d="M57 108Q81 94 102 108T147 108T191 108V166H57Z"/><path d="M49 117H201L182 174H68Z"/><path fill="none" stroke="#77cfc2" d="M60 133q15-11 30 0t30 0t30 0t30 0M69 147h110"/><path class="steam" d="M99 105Q81 92 94 72T92 39M144 105Q128 90 144 68T143 38" fill="none" stroke="#ffefcc" stroke-width="6"/>':
       '<path class="stream" stroke="#ffbc4c" stroke-width="7" d="M176 58L162 159"/><path fill="#753a26" d="M61 93H203L188 174H74Z"/><rect x="86" y="100" width="94" height="65"/><rect class="bronze" x="87" y="165" width="92" height="0" fill="#ff9439"/><path d="M68 119h18m94 0h18"/>')+
     '<rect x="220" y="18" width="27" height="153" rx="4"/><rect class="band" x="220" width="27" fill="#ffce60"/><path class="needle" fill="#fff8da" stroke="#3b1816" d="M213 0l-13-7v14ZM215 -3h36v6h-36Z"/>','0 0 268 188');
   const hold=el('.hold');
   hold.textContent=quench?'Hold to dip · E':'Hold to pour · E';
   say('Release inside the gold band · Arrow keys for fine control');
   function paint(){
     const [low,high]=zone();
     el('.band').setAttribute('y',171-153*high);el('.band').setAttribute('height',153*(high-low));
     el('.needle').setAttribute('transform','translate(0 '+(171-amount*153)+')');
     if(quench){
       el('.tongs').setAttribute('transform','translate(0 '+(held?47:0)+')');
       el('.casting').setAttribute('fill','hsl('+(23+18*amount)+' 88% '+(66-35*amount)+'%)');
       el('.steam').style.opacity=held?1:0;
     }else{
       el('.tongs').setAttribute('transform',held?'rotate(23 113 42)':'');
       el('.bronze').setAttribute('height',65*amount);el('.bronze').setAttribute('y',165-65*amount);
       el('.stream').style.opacity=held?1:0;
     }
   }
   function zone(){return quench?(phase?[.72,.94]:[.36,.61]):[.65,.85];}
   function tick(t){
     if(!held)return;
     amount=Math.min(1,amount+Math.min(80,t-last)/2350);last=t;paint();frame=requestAnimationFrame(tick);
   }
   function begin(){
     if(done||held||performance.now()<cool&&amount===0)return;
     held=true;last=performance.now();cue(quench?'creak':'hammer');paint();frame=requestAnimationFrame(tick);
   }
   function release(){
     if(!held||done)return;
     held=false;cancelAnimationFrame(frame);
     const [low,high]=zone();
     if(amount>high){amount=0;say(quench?'Too cold. Reheat and try the dip again.':'Overflow. The smith returned the bronze. Pour again.');cue('flint');}
     else if(amount<low)say('Below the band. Hold a little longer, or use ↑ then E.');
     else if(quench&&!phase){
       phase=1;amount=0;cool=performance.now()+360;cue('hammer');say('First dip set. Now lift in the higher band.');
     }else success(quench?'The bronze rings clear. Choose your fitting.':'The mould is full. Choose how to carry the bronze south.');
     paint();
   }
   paint();
   on(hold,'pointerdown',e=>{e.preventDefault();hold.setPointerCapture(e.pointerId);begin();});
   for(const event of ['pointerup','lostpointercapture','pointercancel'])on(hold,event,release);
   on(window,'blur',release);
   on(window,'keydown',e=>{
     if(done||e.ctrlKey||e.altKey||e.metaKey)return;
     if(['KeyE','Space'].includes(e.code)){e.preventDefault();if(!e.repeat)begin();}
     else if(!held&&['ArrowUp','ArrowDown'].includes(e.code)){
       e.preventDefault();amount=Math.min(1,Math.max(0,amount+(e.code==='ArrowUp'?.05:-.05)));paint();say('Press E to check the level');
     }
   });
   on(window,'keyup',e=>{if(['KeyE','Space'].includes(e.code)){e.preventDefault();release();}});
   on(el('[data-reset]'),'click',()=>{amount=0;phase=0;held=false;paint();say('Ready for a fresh casting.');});
 }
 if(logic)on(el('[data-reset]'),'click',()=>{source=null;water=[0,0,0];mask=10;draw();say('Back to the beginning.');});
 on(window,'keydown',e=>{
   if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
   if(done&&['Space','KeyE','Enter'].includes(e.code)){e.preventDefault();close(true);return;}
   if(e.code==='Escape'){e.preventDefault();close(false);return;}
   if(!logic||done||e.target?.closest?.('.moves')&&e.code==='Space')return;
   const n=tools.children.length;
   if(/^Digit[1-5]$/.test(e.code)&&+e.key<=n){e.preventDefault();use(+e.key-1);}
   if(['ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();focus=(focus+(e.code==='ArrowLeft'?-1:1)+n)%n;tools.children[focus].focus({preventScroll:true});}
   if(e.code==='KeyE'||e.code==='Space'){e.preventDefault();use(focus);}
 });
 root.tabIndex=-1;root.focus({preventScroll:true});
}
