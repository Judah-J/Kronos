const games={
  line:{
    title:'Bind the handline',icon:'haft',subtitle:'Gaia’s Grove',
    instructions:'Follow the knot pattern from left to right. A wrong pass loosens the last loop.',
    sequence:['Over','Under','Pull tight']
  },
  repair:{
    title:'Lash the skiff timbers',icon:'wood',subtitle:'The ferryman’s skiff',
    instructions:'Cross the lashings in the order shown, then cinch them around the stay.',
    sequence:['Left lashing','Right lashing','Left lashing','Cinch']
  },
  bundle:{
    title:'Swaddle the stone',icon:'bundle',subtitle:'Rhea’s work mat',
    instructions:'Fold the flax in the order shown so the stone stays hidden.',
    sequence:['Fold the ends','Wrap the sides','Tuck the seam']
  },
  torch:{
    title:'Spark the torch',icon:'torch',subtitle:'The cinder path',
    stages:[{label:'Catch the spark',instruction:'Strike the flint when the marker crosses the gold band. Land two sparks to light the torch.',action:'Strike flint',hits:2,band:[.29,.71],seconds:1.8}]
  },
  thunderbolt:{
    title:'Forge Zeus’s thunderbolt',icon:'bolt',subtitle:'The Cyclopes’ Forge',
    stages:[
      {label:'Heat the blank',instruction:'Brontes sets the blank in the coals. Work the bellows three times to bring it up to heat.',action:'Pump bellows',hits:3},
      {label:'Shape the thunderbolt',instruction:'Strike when the marker crosses the gold band. Shape all three points of the bolt.',action:'Hammer strike',hits:3,band:[.31,.69],seconds:1.65},
      {label:'Catch the storm',instruction:'Brontes holds the finished bolt to the sky. Seal it as the charge passes through the gold band.',action:'Seal the charge',hits:1,band:[.34,.66],seconds:1.6}
    ]
  }
};

export function craftActivity(id){return games[id];}

function craftIcon(id){
  return '<svg class="icon craft-piece" aria-hidden="true"><use href="#i-'+id+'"></use></svg>';
}

export function playCraft(root,game,{finish,cue}){
  root.innerHTML='<div class="craft-work" data-material="'+game.icon+'">'+craftIcon(game.icon)+'<span class="craft-spark" aria-hidden="true"></span></div>'+
    '<h3 class="craft-task"></h3><p class="craft-help"></p><div class="craft-pattern" aria-hidden="true"></div>'+
    '<div class="craft-meter" aria-hidden="true" hidden><div class="craft-band"></div><i></i></div>'+
    '<p class="craft-result" role="status"></p><div class="craft-buttons"></div>';
  const work=root.querySelector('.craft-work'),title=root.querySelector('.craft-task'),help=root.querySelector('.craft-help');
  const pattern=root.querySelector('.craft-pattern'),meter=root.querySelector('.craft-meter'),marker=meter.querySelector('i');
  const message=root.querySelector('.craft-result'),buttons=root.querySelector('.craft-buttons');
  const controller=new AbortController(),events={signal:controller.signal};
  let frame=0,stage=0,progress=0,position=0,started=0,done=false,assist=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function stop(){cancelAnimationFrame(frame);controller.abort();}
  function button(label,action,className=''){
    const control=document.createElement('button');
    control.type='button';control.textContent=label;control.className=className;
    control.addEventListener('click',action,events);buttons.append(control);
    return control;
  }
  function award(){
    if(done)return;
    done=true;cancelAnimationFrame(frame);work.classList.add('crafted');
    title.textContent='Ready to take';help.textContent='';pattern.replaceChildren();meter.hidden=true;
    message.textContent='';buttons.replaceChildren();
    button('Take '+(game.icon==='bolt'?'the thunderbolt':'the finished item'),()=>{
      stop();finish();
    },'primary').focus({preventScroll:true});
  }
  function feedback(success,text){
    message.textContent=text;
    work.classList.remove('craft-hit','craft-miss');
    void work.offsetWidth;
    work.classList.add(success?'craft-hit':'craft-miss');
    cue(success?(game.icon==='bolt'?'hammer':'craft'):'wood');
  }
  function showPattern(reveal){
    pattern.replaceChildren(...game.sequence.map((value,index)=>{
      const step=document.createElement('span');
      step.textContent=reveal||index<progress?value:String(index+1);step.classList.toggle('passed',index<progress);step.classList.toggle('current',index===progress);
      return step;
    }));
    help.textContent=reveal?'Pattern: '+game.sequence.join(' → ')+'.':game.instructions;
  }
  function arrange(){
    title.textContent='Follow the pattern';
    let reveal=true;
    showPattern(reveal);
    const options=[...new Set(game.sequence)];
    // Keep the buttons still as a longer pattern progresses.
    options.sort((a,b)=>a.localeCompare(b));
    for(const option of options)button(option,()=>{
      reveal=false;
      if(option!==game.sequence[progress]){
        progress=Math.max(0,progress-1);
        work.style.setProperty('--craft-progress',progress/game.sequence.length);
        showPattern(false);
        feedback(false,'The work loosens. You can check the pattern and try again.');
        return;
      }
      progress++;work.style.setProperty('--craft-progress',progress/game.sequence.length);
      feedback(true,'Step '+progress+' of '+game.sequence.length+' complete.');
      if(progress===game.sequence.length)award();
      else showPattern(false);
    });
    button('Check pattern',()=>{reveal=!reveal;showPattern(reveal);},'craft-mode');
    buttons.firstElementChild.focus({preventScroll:true});
  }
  function moveMarker(now){
    const step=game.stages[stage],cycle=((now-started)/(step.seconds*1000))%2;
    position=cycle<=1?cycle:2-cycle;
    marker.style.left=position*100+'%';
    frame=requestAnimationFrame(moveMarker);
  }
  function showStage(){
    cancelAnimationFrame(frame);
    const step=game.stages[stage];
    title.textContent=step.label;
    help.textContent=step.band&&assist
      ? 'Work one stroke at a time. Press '+step.action.toLowerCase()+' when you are ready.'
      : step.instruction;
    pattern.replaceChildren();buttons.replaceChildren();
    work.style.setProperty('--craft-progress',(stage+.2)/game.stages.length);
    meter.hidden=!step.band||assist;
    if(!meter.hidden){
      const band=meter.querySelector('.craft-band');
      band.style.left=step.band[0]*100+'%';band.style.width=(step.band[1]-step.band[0])*100+'%';
      started=performance.now();marker.style.left='0%';position=0;frame=requestAnimationFrame(moveMarker);
    }
    button(step.action,()=>{
      if(step.band&&!assist&&(position<step.band[0]||position>step.band[1])){
        feedback(false,'Off the gold band. Try the next pass.');return;
      }
      progress++;
      work.style.setProperty('--craft-progress',(stage+progress/step.hits)/game.stages.length);
      feedback(true,progress+' of '+step.hits+' for '+step.label.toLowerCase()+'.');
      if(progress<step.hits)return;
      stage++;progress=0;
      if(stage===game.stages.length)award();
      else showStage();
    },'primary').focus({preventScroll:true});
    if(step.band)button(assist?'Use timed mode':'Use untimed mode',()=>{assist=!assist;showStage();},'craft-mode');
  }
  if(game.sequence)arrange();
  else showStage();
  return stop;
}
