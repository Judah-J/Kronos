import {portrait} from './figures.js?v=20261228-guardian1';

export const names={
  kronos:'Cronus',king:'Cronus',
  potter:'Doro',young:'Cronus',sickle:'Cronus',defeated:'Cronus',prince:'Zeus',chorus:'The Chorus',
  cyclops:'Brontes',giant:'Briareos',baker:'Myrine',weaver:'Thaleia',reaper:'Doros',
  ferryman:'Philon',stonecutter:'Meles',herald:'The herald',keeper:'The keeper',
  watchman:'The watch',oracle:'The oracle',ida:'Ida',adrasteia:'Adrasteia'
};
export const nameOf=id=>names[id]||id.charAt(0).toUpperCase()+id.slice(1);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const rate=reduced.matches?0:25;
let dispose=()=>{};
export function stopScene(){dispose();dispose=()=>{};}
function actor(id,i){
  return '<div class="performer side'+i+'"><div class="puppet">'+portrait(id,true)+'</div></div>';
}
// Friezes occupy their own register beneath the speaking figures.
function witnessBand(scene){
 const titans=scene.title==='A roof of stars'||scene.title==='The youngest answers';
 const below=scene.title==='The weight of the sky';
 const feast=scene.title==='The Golden Age';
 const family=scene.title==='The first breath'||scene.title==='Five empty places';
 const figures=titans?['oceanus','theia','coeus','themis','hyperion','rhea','young','crius','mnemosyne','iapetus','phoebe','tethys']:
   below?['cyclops:x','giant','steropes','cottus','arges','gyes']:family?['hestia','demeter','hera','brother','mariner']:feast?['reaper','weaver','baker','stonecutter']:[];
 if(!figures.length)return '';
 return '<div class="frieze '+(below?'roots':titans?'titans':family?'hearth':'guests')+'" aria-hidden="true">'+figures.map((id,i)=>
   '<div style="--i:'+i+';--stance:'+(i%3*18-55)+'deg">'+portrait(id,true)+'</div>').join('')+'</div>';
}
// Cut-paper scenery sits behind the actors, leaving the island visible.
function scenery(scene){
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  if(scene.onSkip){
    const stars=repeat(52,i=>'<path transform="translate('+(11+(i*163)%780)+' '+(12+(i*i*13)%230)+') scale('+(1+i%4)/5+')" d="M0 -8 1 -1 6 0 1 1 0 8 -1 1 -6 0 -1 -1Z"/>');
    return '<div class="firmament"><svg viewBox="0 0 800 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="#ffe299">'+stars+
      '</g><g class="wheel" fill="none" stroke="#f4b45d" stroke-width="1"><circle cx="400" cy="224" r="143"/><circle cx="400" cy="224" r="151"/>'+
      repeat(48,i=>'<path transform="rotate('+i*7.5+' 400 224)" d="M395 72 Q400 56 400 47 Q402 66 405 72Z" fill="#e9ad61"/>')+
      '</g></svg></div>';
  }
  if(scene.cast.includes('defeated'))return '<div class="barred" aria-hidden="true"></div>';
  if(scene.art==='harvest')return '<div class="leaves" aria-hidden="true">'+repeat(2,()=>'<svg viewBox="0 0 90 240" fill="#dcaa5c" stroke="#5a3420"><path fill="none" stroke="#e9b574" stroke-width="3" d="M0 239Q84 158 42 12"/>'+
    repeat(8,i=>'<path transform="translate('+(i<5?45+3*i:57-3*(i-4))+' '+(36+i*20)+')" d="M0 0Q-26 0 -35 -29Q-6 -24 0 0 M0 0Q20 -4 29 -36Q10 -22 0 0"/>')+'</svg>')+'</div>';
  return '';
}
// Stage coordinates follow the actors' frame. The effect belongs to this performance and
// disappears with it, so advancing or skipping cannot leave particles on the island.
function miracle(kind){
 const pieces={
   skybolt:'<g stroke="#4c2719" fill="#af6541" stroke-width="3"><path class="half left" d="M190 346L201 288 238 269 257 276 239 304 254 312 234 345Z"/><path class="half right" d="M257 276L293 287 312 346H234L254 312 239 304Z"/></g>'+
   '<g class="spark" fill="#fffdea" stroke="#ffc046" stroke-width="4"><path d="M332 -12L230 151 276 144 208 231 244 222 240 305 279 197 247 209 316 114 268 126 373 -12Z"/><path d="M247 209L325 197 304 215 372 259M215 227L195 189 139 211 94 182" fill="none"/></g>'+
   Array.from({length:12},(_,i)=>'<path class="chip" style="--dx:'+(i%2?-1:1)*(16+i*8)+'px;--dy:'+(-55-(i%4)*32)+'px" d="M244 305l9 2-4 12-7-5Z" fill="#ffce76"/>').join(''),
   waters:'<path fill="#b77d51" stroke="#efc482" stroke-width="4" d="M191 372H309V349H191V329H309V307H191V286H309V265H191Z"/>'+
     [1,-1].map(k=>'<g transform="translate(250 0) scale('+k+' 1)"><g class="curl"><path fill="#285e65" stroke="#fae0b4" stroke-width="5" d="M-30 369V293Q78 317 100 228T216 179Q262 205 223 237Q186 254 182 212Q150 231 165 267Q190 316 515 297V369Z"/><path fill="none" stroke="#6dcbb6" stroke-width="6" d="M-24 319Q90 337 118 234Q141 176 183 190M-10 342Q93 361 133 271Q155 350 441 330"/><path fill="#ffedcd" d="M121 155q-18 34-26 7t26-7M87 183q-13 40-27 16t27-16M152 131q23 22-3 24t3-24"/></g></g>').join(''),
   mist:Array.from({length:9},(_,i)=>'<path class="smoke" style="animation-delay:'+i*.08+'s" fill="none" stroke="'+(i%2?'#371f3b':'#18151f')+'" stroke-width="14" stroke-linecap="round" d="M53 '+(324-i*17)+'q45-24 85 0t90-4"/>').join('')+
     '<g class="latch" stroke="#efbd77" stroke-width="3" fill="#683421"><path d="M225 256h12v75h-12zm42 0h12v75h-12z"/><path class="bar" d="M212 282h78v13h-78z"/></g>'
 };
 return pieces[kind]?'<svg aria-hidden="true" class="miracle" viewBox="0 0 500 500" preserveAspectRatio="none">'+pieces[kind]+'</svg>':'';
}
export function perform(ui,scene){
  const {mount,content,close,cue,remember}=ui;
  stopScene();
  const lines=scene.lines.slice();
  let index=0,clock,writing=false,closed=false,changing=false;
  const controller=new AbortController();
  const on=(el,event,fn)=>el.addEventListener(event,fn,{signal:controller.signal});
  const actions=scene.actions||[['Continue',close]];
  mount(scene);
  content.innerHTML='<div class="theatre">'+scenery(scene)+witnessBand(scene)+'<div class="company"></div>'+
    (scene.curtain?'<i class="drape left"></i><i class="drape right"></i>':'')+'</div>'+
    '<div class="script"><div class="bubble" aria-live="polite"><strong class="speaker"></strong><p class="speech"></p></div><div class="answers"></div>'+
    '<div class="play-controls"><button class="skip">'+(scene.skip||'Skip scene')+'</button><button class="read">Continue</button></div></div>';
  const find=s=>content.querySelector(s);
  const stage=find('.theatre'),company=find('.company'),speech=find('.speech'),answers=find('.answers'),next=find('.read'),skip=find('.skip');
  const invocation=lines[0]?.[4];
  if(['skybolt','waters','mist'].includes(invocation)){
    stage.dataset.invocation=invocation;
    company.insertAdjacentHTML('afterend',miracle(invocation));
    cue(({skybolt:'thunder',waters:'creak',mist:'cloth'})[invocation]);
  }
  stage.dataset.art=scene.art;stage.classList.toggle('banded',!!find('.frieze'));
  const cancel=()=>{closed=true;clearTimeout(clock);controller.abort();};
  dispose=cancel;
  on(find('.bubble'),'click',()=>{if(!next.hidden)next.click();});
  function button(text,fn,kind=''){
    const b=document.createElement('button');
    b.type='button';b.textContent=text;b.className=kind;
    on(b,'click',fn);answers.append(b);return b;
  }
  function finish(fn){
    if(changing||closed)return;
    changing=true;clearTimeout(clock);stage.classList.add('closing');
    cue('cloth');
    function done(){cancel();fn();}
    if(reduced.matches||!scene.curtain)done();else clock=setTimeout(done,355);
  }
  function choices(){
    next.hidden=true;skip.hidden=true;
    answers.scrollTop=0;
    if(scene.skip)skip.removeAttribute('hidden');
    if(scene.reward){
      const reward=document.createElement('strong');
      reward.className='reward';reward.textContent=scene.reward;answers.append(reward);
    }
    for(const [i,[label,fn,help]] of actions.entries()){
      const b=button(label,()=>finish(fn),scene.decision?'answer':i?'':'main');
      if(help){const sub=document.createElement('span');sub.textContent=help;b.append(sub);}
    }
    if(scene.questions)for(const [label,reply] of scene.questions){
      const b=button(label,()=>{
        scene.questions=scene.questions.filter(q=>q[0]!==label);
        lines.push(...reply);index++;draw();
      },'ask');b.title='Ask a question';
    }
  }
  function reveal(){
    clearTimeout(clock);writing=false;speech.textContent=lines[index][1];
    if(index===lines.length-1&&answers.children.length===0)choices();
  }
  // Measure in the player's font and viewport. Split at a sentence or word boundary.
  function pages(words){
    const limit=Math.max(62,content.clientHeight*.247-47);
    const parts=[];
    let rest=words.trim();
    while(rest){
      speech.textContent=rest;
      if(speech.offsetHeight<=limit){parts.push(rest);break;}
      const wordsLeft=rest.split(/\s+/);
      let lo=1,hi=wordsLeft.length;
      while(lo<hi){
        const n=Math.ceil((lo+hi)/2);
        speech.textContent=wordsLeft.slice(0,n).join(' ');
        if(speech.offsetHeight<=limit)lo=n;
        else hi=n-1;
      }
      for(let n=lo;n>lo*.6;n--){
        if(/[.!?…][”’]?$/u.test(wordsLeft[n-1])){lo=n;break;}
      }
      parts.push(wordsLeft.slice(0,lo).join(' '));
      rest=wordsLeft.slice(lo).join(' ');
    }
    return parts.length?parts:[''];
  }
  let cast=[];
  function draw(){
    if(closed)return;
    clearTimeout(clock);
    const [speaker,full,pose='speak',reaction='listen',effect='']=lines[index];
    const [words,...more]=pages(full);
    lines.splice(index,1,[speaker,words,pose,reaction,effect],...more.map(text=>[speaker,text,pose,reaction]));
    next.textContent='Continue · Space';
    const other=scene.cast.find(id=>id!==speaker);
    if(!cast.length)cast=scene.cast.slice();
    if(speaker!=='chorus'&&!cast.includes(speaker)){
      cast[cast.indexOf(other)===1?0:1]=speaker;
    }
    cast.forEach((id,i)=>{
      let o=company.children[i];
      if(o?.dataset.id!==id){
        const holder=document.createElement('div');const look=scene.onSkip?id:ui.look(id);
        holder.innerHTML=actor(look,i);
        const part=holder.firstChild;part.dataset.id=id;part.dataset.look=look;
        if(o)o.replaceWith(part);else company.append(part);
        o=part;
      }
      o.dataset.pose=id===speaker?pose:reaction;
      o.classList.toggle('speaking',id===speaker);
    });
    stage.dataset.effect=effect;
    if(scene.title==='The first breath'||scene.title==='Five empty places'){
      const band=find('.hearth');
      band.classList.toggle('hidden-children',scene.title==='Five empty places'||index<2);
    }
    content.dataset.speaker=String(cast.indexOf(speaker));
    content.dataset.solo=String(cast.length===1);
    stage.classList.toggle('singing',speaker==='chorus');
    find('.speaker').textContent=scene.names?.[speaker]||nameOf(speaker);
    remember?.(speaker,words,scene.names?.[speaker]);
    answers.replaceChildren();next.hidden=skip.hidden=false;
    speech.textContent='';writing=true;
    cue(effect==='knock'?'knock':effect==='silence'?'silence':'voice-'+speaker);
    const start=performance.now();
    function type(){
      const length=rate?Math.floor((performance.now()-start)/rate)+1:words.length;
      if(length>=words.length){reveal();return;}
      speech.textContent=words.slice(0,length);
      clock=setTimeout(type,rate);
    }
    type();
  }
  on(next,'click',()=>{if(changing)return;if(writing)reveal();else if(index<lines.length-1){index++;draw();}});
  on(skip,'click',()=>{
    if(changing)return;
    if(scene.onSkip){finish(scene.onSkip);return;}
    if(index!==lines.length-1){index=lines.length-1;draw();}
    while(index<lines.length-1){index=lines.length-1;draw();}
    reveal();
  });
  on(window,'keydown',e=>{
    if((e.code==='KeyE'||e.code==='Space')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
      e.preventDefault();e.stopImmediatePropagation();
      if(!e.repeat){
        if(!next.hidden)next.click();
        else if(answers.contains(document.activeElement)&&document.activeElement.tagName==='BUTTON')document.activeElement.click();
        else if(!scene.decision||answers.querySelectorAll('button').length===1)answers.querySelector('button')?.click();
        else answers.querySelector('button')?.focus();
      }
      return;
    }
    if(next.hidden&&['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.code)){
      const buttons=[...answers.querySelectorAll('button')];
      if(buttons.length){
        e.preventDefault();
        const at=buttons.indexOf(document.activeElement),delta=['ArrowLeft','ArrowUp'].includes(e.code)?-1:1;
        buttons[at<0?0:(at+buttons.length+delta)%buttons.length].focus();
      }
      return;
    }
    if(e.repeat)return;
    if(e.code==='ArrowRight'&&!next.hidden){e.preventDefault();next.click();}
  });
  content.scrollTop=0;
  draw();if(!next.hidden)next.focus({preventScroll:true});
}
