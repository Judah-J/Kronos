import {portrait} from './figures.js?v=20261217-chorus1';

export const names={
  young:'Kronos',sickle:'Kronos',defeated:'Kronos',prince:'Zeus',chorus:'The Chorus',
  cyclops:'Brontes',giant:'Briareos',baker:'Myrine',weaver:'Thaleia',reaper:'Doros',
  ferryman:'Philon',stonecutter:'Meles',herald:'The herald',keeper:'The keeper',
  watchman:'The watch',oracle:'The oracle',ida:'Ida',adrasteia:'Adrasteia'
};
export const nameOf=id=>names[id]||id.charAt(0).toUpperCase()+id.slice(1);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let rate=reduced.matches?0:25;
let dispose=()=>{};
export function stopScene(){dispose();dispose=()=>{};}
function actor(id,i){
  return '<div class="performer side'+i+'"><div class="puppet">'+portrait(id,true)+'</div></div>';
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
export function perform(ui,scene){
  const {mount,content,close,cue,remember}=ui;
  stopScene();
  const lines=scene.lines.slice();
  let index=0,clock,writing=false,closed=false,changing=false;
  const controller=new AbortController();
  const on=(el,event,fn)=>el.addEventListener(event,fn,{signal:controller.signal});
  const actions=scene.actions||[['Continue',close]];
  mount(scene);
  content.innerHTML='<div class="theatre">'+scenery(scene)+'<div class="company"></div><div class="choristers">'+
    [0,1,2].map(()=>portrait('chorus',true)).join('')+'</div>'+
    (scene.curtain?'<i class="drape left"></i><i class="drape right"></i>':'')+'</div>'+
    '<div class="script"><div class="bubble" aria-live="polite"><strong class="speaker"></strong><p class="speech"></p></div><div class="answers"></div>'+
    '<div class="play-controls"><label>Text <select aria-label="Text speed"><option value="40">Slow</option><option value="25">Normal</option><option value="12">Fast</option><option value="0">Instant</option></select></label>'+
    '<button class="history">History</button><button class="skip">'+(scene.skip||'Skip scene')+'</button><button class="read">Continue</button></div>'+
    '<div class="transcript" hidden></div></div>';
  const find=s=>content.querySelector(s);
  const stage=find('.theatre'),company=find('.company'),speech=find('.speech'),answers=find('.answers'),next=find('.read'),skip=find('.skip');
  stage.dataset.art=scene.art;
  const history=[];
  const select=find('select');select.value=String(rate);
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
  let cast=[];
  function draw(){
    if(closed)return;
    clearTimeout(clock);
    const [speaker,words,pose='speak',reaction='listen',effect='']=lines[index];
    const other=scene.cast.find(id=>id!==speaker);
    if(!cast.length)cast=scene.cast.slice();
    if(speaker!=='chorus'&&!cast.includes(speaker)){
      cast[cast.indexOf(other)===1?0:1]=speaker;
    }
    cast.forEach((id,i)=>{
      let o=company.children[i];
      if(o?.dataset.id!==id){
        const holder=document.createElement('div');holder.innerHTML=actor(id,i);
        const part=holder.firstChild;part.dataset.id=id;
        if(o)o.replaceWith(part);else company.append(part);
        o=part;
      }
      o.dataset.pose=id===speaker?pose:reaction;
      o.classList.toggle('speaking',id===speaker);
    });
    stage.dataset.effect=effect;
    content.dataset.speaker=String(cast.indexOf(speaker));
    content.dataset.solo=String(cast.length===1);
    stage.classList.toggle('singing',speaker==='chorus');
    find('.speaker').textContent=scene.names?.[speaker]||nameOf(speaker);
    history.push(find('.speaker').textContent+' — '+words);
    remember?.(speaker,words,scene.names?.[speaker]);
    find('.transcript').textContent=history.join('\n\n');
    answers.replaceChildren();next.hidden=skip.hidden=false;
    speech.textContent='';speech.scrollTop=0;writing=true;
    cue(effect==='knock'?'knock':effect==='silence'?'silence':'voice-'+speaker);
    const start=performance.now();
    function type(){
      const length=rate?Math.floor((performance.now()-start)/rate)+1:words.length;
      if(length>=words.length){reveal();return;}
      speech.textContent=words.slice(0,length);speech.scrollTop=speech.scrollHeight;
      clock=setTimeout(type,rate);
    }
    type();
  }
  on(next,'click',()=>{if(changing)return;if(writing)reveal();else if(index<lines.length-1){index++;draw();}});
  on(skip,'click',()=>{
    if(changing)return;
    if(scene.onSkip){finish(scene.onSkip);return;}
    if(index!==lines.length-1){index=lines.length-1;draw();}
    reveal();
  });
  on(select,'change',()=>{rate=Number(select.value);if(writing)reveal();});
  on(find('.history'),'click',()=>{
    const box=find('.transcript');box.hidden=!box.hidden;
    if(!box.hidden)box.scrollTop=box.scrollHeight;
  });
  on(content,'keydown',e=>{
    if(e.target===select||e.repeat)return;
    if((e.code==='ArrowRight'||e.code==='Space'&&e.target===content)&&!next.hidden){e.preventDefault();next.click();}
  });
  content.scrollTop=0;
  draw();if(!next.hidden)next.focus({preventScroll:true});
}
