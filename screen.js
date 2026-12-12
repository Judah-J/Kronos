import * as game from './engine.js';
import {places,nodes,goods,recipes,journey,activeResident} from './island.js';
import {createView} from './view.js';
import {drawMap} from './map.js';

const $=q=>document.querySelector(q), icon=id=>'<svg class="icon" aria-hidden="true"><use href="#i-'+id+'"/></svg>';
const {chapters,figures,numerals}=window.KronosStory;
const view=createView($('#world')),world=$('#world'),stage=$('#stage'),panel=$('#panel'),content=$('#content');
const materials=['wood','flint','flax','grain'], allPlaces=Object.entries(places);
let state,lastNear=null,lastMap=0,toastTimer,audioEnabled=false,audioCtx,previousFocus=null,afterClose=null;
try{audioEnabled=localStorage.getItem('kronos.sound')==='on';}catch{}
const interactionKey={KeyW:'up',ArrowUp:'up',KeyA:'left',ArrowLeft:'left',KeyS:'down',ArrowDown:'down',KeyD:'right',ArrowRight:'right'};
const btn=(action,text,primary=false)=>'<button data-act="'+action+'"'+(primary?' class="primary"':'')+'>'+text+'</button>';
const heading=(small,title)=>'<span class="panel-kicker">'+small+'</span><h2 id="panel-title">'+title+'</h2>';
const costs=needs=>Object.entries(needs).map(([id,n])=>n+' '+goods[id].name.toLowerCase()).join(' · ');
function notice(text){const t=$('#toast');clearTimeout(toastTimer);t.textContent=text;t.hidden=false;toastTimer=setTimeout(()=>t.hidden=true,2400);}
function wakeAudio(){if(!audioEnabled)return;try{audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});}catch{}}
function cue(type){
  if(!audioEnabled||!audioCtx||audioCtx.state!=='running')return;
  const notes=type==='gather'?[490,625]:type==='craft'?[330,440,570]:[294,370,440];
  notes.forEach((n,i)=>{const start=audioCtx.currentTime+i*.068,osc=audioCtx.createOscillator(),gain=audioCtx.createGain();osc.type='triangle';osc.frequency.value=n;gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(.045,start+.012);gain.gain.exponentialRampToValueAtTime(.0001,start+.28);osc.connect(gain).connect(audioCtx.destination);osc.start(start);osc.stop(start+.3);});
}
function soundButton(){const b=$('#sound');b.innerHTML=icon(audioEnabled?'sound':'mute');b.title=b.ariaLabel=audioEnabled?'Mute sound':'Enable sound';b.setAttribute('aria-pressed',audioEnabled);}
$('#sound').onclick=()=>{audioEnabled=!audioEnabled;try{localStorage.setItem('kronos.sound',audioEnabled?'on':'off');}catch{}wakeAudio();soundButton();cue('gather');stage.focus({preventScroll:true});};soundButton();
document.addEventListener('pointerdown',wakeAudio);document.addEventListener('keydown',wakeAudio);
function show(type,html){
  const newPanel=!panel.open;
  if(newPanel)previousFocus=document.activeElement;
  panel.dataset.view=type;content.innerHTML=html;
  if(newPanel){game.pause(true);panel.showModal();$('#close').focus();}
}
function dismiss(cb=null){if(!panel.open){cb?.();return;}afterClose=cb;panel.close();}
panel.addEventListener('close',()=>{const task=afterClose;afterClose=null;game.pause(false);(previousFocus?.matches?.('nav button,.utilities button')?previousFocus:stage).focus({preventScroll:true});task?.();});
$('#close').onclick=()=>dismiss();
panel.addEventListener('click',e=>{if(e.target===panel){const b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss();}});
function mapPanel(){
  const dest=game.destination()?.place;
  const rows=allPlaces.map(([id,p])=>'<button class="map-loc '+(id===dest?'active':'')+'" data-place="'+id+'" aria-label="Walk to '+p.name+'"><strong>'+(id===dest?'◆ ':'')+p.name+'</strong><span>'+activeResident(id,state).name+'</span></button>').join('');
  show('map',heading('ISLAND MAP','The island paths')+'<canvas class="map-canvas" id="atlas" aria-label="Map of the island, with your position and the current story destination"></canvas><p class="map-key">Red dot · You &nbsp; Gold diamond · Story &nbsp; Colored dots · Materials</p><p>Choose a landmark to walk there.</p><div class="destinations">'+rows+'</div>');
  const canvas=$('#atlas');const info=drawMap(canvas,game.getState(),dest);canvas.onclick=e=>{
    const b=canvas.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
    const nearest=info.locations.map(p=>({...p,dist:Math.hypot(p.x-x,p.y-y)})).sort((a,b)=>a.dist-b.dist)[0];
    if(nearest?.dist<22)dismiss(()=>game.walkToPlace(nearest.id));else dismiss(()=>game.goTo(info.unproject(x,y)));
  };
}
function satchel(message=''){
  const items=materials.map(id=>'<div class="item">'+icon(id)+'<span>'+goods[id].name+'</span><strong>'+game.count(id)+'</strong><button class="find-material" data-find="'+id+'" aria-label="Find '+goods[id].name+'">Find</button></div>').join('');
  const craft=Object.entries(recipes).map(([id,r])=>'<div class="recipe">'+icon(id)+'<div><strong>'+goods[id].name+' × '+game.count(id)+'</strong><small>'+r.note+'</small><small>'+costs(r.cost)+'</small></div><button data-craft="'+id+'" '+(game.enough(r.cost)?'':'disabled')+' aria-label="Craft '+goods[id].name+'">Craft</button></div>').join('');
  show('bag',heading('GATHERING & CRAFTING','Your satchel')+(message?'<p role="status">'+message+'</p>':'')+'<div class="items">'+items+'</div><h3>At the work mat</h3>'+craft+'<div class="actions">'+btn('resume','Back to the island')+'</div>');
}
function codex(i){
  const ch=chapters[i],tabs=chapters.map((c,j)=>'<button data-entry="'+j+'" aria-label="'+c.title+'" aria-pressed="'+(j===i)+'">'+numerals[j]+'</button>').join('');
  show('codex',heading('THE PAINTED CHRONICLE · CHAPTER '+numerals[i],ch.title)+'<div class="tabs" role="group" aria-label="Chapters">'+tabs+'</div><div class="chapter-art" style="background-image:url(./art/'+ch.art+'.webp)"></div><p>'+ch.lore+'</p><a href="https://adfonteslibrary.org/work-hesiod-theogony" target="_blank" rel="noopener">Hesiod, Theogony</a>'+(i===1?' · <a href="https://adfonteslibrary.org/work-hesiod-works-days" target="_blank" rel="noopener">Works and Days</a>':i===4?' · <a href="https://www.theoi.com/Text/HomerIliad15.html" target="_blank" rel="noopener">Iliad XV</a>':'')+'<div class="actions">'+btn('resume','Return to the island',true)+'</div>');
}
function ending(){show('ending',heading('END OF THE CHRONICLE','The Last Sliver of Sky')+'<div class="chapter-art" style="background-image:url(./art/underworld.webp)"></div><p>Once, Kronos opened the sky wide enough for the world. From behind the bronze gates, he watches its last light.</p><div class="actions">'+btn('resume','Stay on the island',true)+btn('restart','Play again')+'</div>');}
function story(name,text){
  const ch=chapters[state.chapter],ended=game.atEnd();
  const title=ended ? ch.title : name;const sub='CHAPTER '+numerals[state.chapter]+' · COMPLETE';
  let frieze='';
  if(state.chapter===1&&state.beat>=2||state.chapter===3){
    const missing=state.chapter===1?state.beat-2:ended?0:5;
    const sprites=['rhea','rhea','oracle','hades','poseidon'];
    frieze='<div class="family-frieze">'+window.KronosStory.family.map((member,i)=>'<figure class="'+(i<missing?'absent':'')+'"><img src="./art/'+sprites[i]+'.png" alt=""><figcaption>'+member+'</figcaption></figure>').join('')+'</div>';
  }
  show('story',heading(ended?sub:'THE CHRONICLE · '+numerals[state.chapter],title)+'<p>'+text+'</p>'+frieze+'<div class="actions">'+(ended?(game.complete()?btn('ending','Read the ending',true):btn('next','Begin '+chapters[state.chapter+1].title,true)):'')+btn('resume',ended?'Stay here':'Continue',!ended)+'</div>');
}
function missing(needs){
  const id=Object.keys(needs).find(id=>game.count(id)<needs[id]),r=recipes[id];
  const message=r?'Craft a '+goods[id].name.toLowerCase()+' for this part of the story.':'Gather '+game.shortage(needs)+' for this part of the story.';
  show('missing',heading('STORY OFFERING',goods[id].name)+'<p>'+message+'</p>'+(r?'<p>'+costs(r.cost)+'</p>':'')+'<div class="actions">'+btn('bag','Open satchel',true)+btn('resume','Explore')+'</div>');
}
function choices(){return chapters[state.chapter].cast.map((id,i)=>'<button data-actor="'+i+'" aria-pressed="'+(id===state.actor)+'">'+figures[id].name+'</button>').join('');}
function update(s){
  const old=state;state=s;const c=chapters[s.chapter],dest=game.destination();
  if(old?.chapter!==s.chapter||old?.beat!==s.beat||old?.actor!==s.actor){
    $('#chapter').textContent='Chapter '+numerals[s.chapter];$('#chapter-title').textContent=c.title;
    $('#actor').textContent=figures[s.actor].name;$('#actor-icon').setAttribute('href','#i-'+figures[s.actor].sign);
    $('#objective').textContent=c.beats[s.beat]?.label||(game.complete()?'Read the ending':'Begin the next chapter');
    $('#destination').textContent=dest?places[dest.place].name:'Chapter complete';
    $('#speaker').textContent='THE CHORUS';$('#story-text').textContent=s.beat?c.beats[s.beat-1].text:c.opening;
    $('#advance').hidden=!game.atEnd();$('#advance').textContent=game.complete()?'Read the ending':'Next chapter';
    $('#cast').hidden=c.cast.length<2;if(c.cast.length>1)$('#cast').innerHTML=choices();
    lastNear=null;lastMap=0;
  }
  $('#quick-counts').innerHTML=materials.map(id=>'<span class="quick" title="'+goods[id].name+'" aria-label="'+goods[id].name+' '+game.count(id)+'">'+icon(id)+game.count(id)+'</span>').join('');
}
const controls={
  map:mapPanel,bag:()=>satchel(),resume:()=>dismiss(),ending,
  next:()=>dismiss(()=>{game.nextChapter();notice('Chapter '+numerals[state.chapter]+' · '+chapters[state.chapter].title);}),
  restart:()=>show('confirm',heading('NEW JOURNEY','Start again?')+'<p>This clears the island inventory and chapter progress in this browser.</p><div class="actions">'+btn('resume','Keep my journey',true)+btn('reset','Start again')+'</div>'),
  reset:()=>dismiss(()=>{game.restart();notice('A new journey begins.');})
};
content.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.act){controls[b.dataset.act]?.();return;}
  if(b.dataset.place){dismiss(()=>game.walkToPlace(b.dataset.place));return;}
  if(b.dataset.find){dismiss(()=>game.walkToMaterial(b.dataset.find));return;}
  if(b.dataset.craft){if(game.craft(b.dataset.craft)){satchel(goods[b.dataset.craft].name+' added to your satchel.');content.querySelector('button[data-craft="'+b.dataset.craft+'"]:not(:disabled)')?.focus();}return;}
  if(b.dataset.entry!==undefined){codex(Number(b.dataset.entry));content.querySelector('[data-entry="'+b.dataset.entry+'"]').focus();return;}
  if(b.dataset.actor!==undefined){dismiss(()=>game.selectActor(Number(b.dataset.actor)));return;}
});
$('#cast').onclick=e=>{const b=e.target.closest('[data-actor]');if(b)game.selectActor(Number(b.dataset.actor));};
$('#advance').onclick=()=>game.complete()?ending():game.nextChapter();
$('#quest').onclick=()=>game.atEnd()?$('#advance').click():mapPanel();
$('#mini').onclick=mapPanel;$('#map-button').onclick=mapPanel;$('#bag-button').onclick=()=>satchel();$('#inventory-strip').onclick=()=>satchel();$('#codex').onclick=()=>codex(state.chapter);
function pausePanel(){show('pause',heading('JOURNEY PAUSED',chapters[state.chapter].title)+'<p>Your place and materials are saved on this device.</p><div class="actions">'+btn('resume','Resume',true)+btn('map','Island map')+btn('restart','Start over')+'</div>');}
$('#pause').onclick=pausePanel;$('#action').onclick=()=>{game.interact();if(!panel.open)stage.focus({preventScroll:true});};
$('#turn-left').onclick=()=>game.camera(-Math.PI/4);$('#turn-right').onclick=()=>game.camera(Math.PI/4);$('#zoom-out').onclick=()=>game.camera(0,-.15);$('#zoom-in').onclick=()=>game.camera(0,.15);
$('#expand').onclick=async()=>{const main=$('#game');if(document.fullscreenElement)await document.exitFullscreen();else if(main.classList.contains('expanded'))main.classList.remove('expanded');else try{await main.requestFullscreen();}catch{main.classList.add('expanded');}stage.focus({preventScroll:true});};
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||panel.open)return;
  if(interactionKey[e.code]){e.preventDefault();game.keyMove(interactionKey[e.code],true);return;}
  if(e.repeat)return;
  const fn={KeyE:()=>game.interact(),KeyF:()=>game.interact(),KeyB:()=>satchel(),KeyM:mapPanel,KeyQ:()=>game.camera(-Math.PI/4),KeyR:()=>game.camera(Math.PI/4),Escape:()=>{if($('#game').classList.contains('expanded'))$('#game').classList.remove('expanded');else if(!document.fullscreenElement)pausePanel();}}[e.code];
  if(fn){e.preventDefault();fn();}else if(/^Digit[1-3]$/.test(e.code))game.selectActor(Number(e.code.at(-1))-1);
});window.addEventListener('keyup',e=>{if(interactionKey[e.code])game.keyMove(interactionKey[e.code],false);});
function pointer(e){const r=world.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];}
world.addEventListener('pointerup',e=>{if(e.button!==0||panel.open)return;const hit=view.pick(...pointer(e));if(hit){game.goTo(hit.point,hit.target);stage.focus({preventScroll:true});}$('#hover').hidden=true;});
world.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||panel.open)return;const [x,y]=pointer(e),hit=view.pick(x,y),el=$('#hover');
  if(!hit?.target){el.hidden=true;return;}
  const hovered=hit.target;el.textContent=hovered.kind==='place'?activeResident(hovered.id,state).name+' · '+places[hovered.id].name:game.actionLabel(hovered);
  el.style.left=Math.min(x+12,world.clientWidth-155)+'px';el.style.top=Math.min(y+12,world.clientHeight-38)+'px';el.hidden=false;
});world.onpointerleave=()=>{$('#hover').hidden=true;};
game.start({change:update,notice,cue,story,missing,dialogue:(name,text)=>show('talk',heading('ISLAND ENCOUNTER',name)+'<p>'+text+'</p><div class="actions">'+btn('resume','Continue',true)+'</div>'),switcher:id=>show('switch',heading('THE WAR OF THE TITANS','Call on '+figures[id].name)+'<p>This part of the path needs '+figures[id].name+'’s power.</p><div class="actions">'+choices()+'</div>')});
let previous=performance.now(),lastLabels='',lastRegion='';
function loop(now){
  const dt=Math.min(.09,Math.max(0,(now-previous)/1000));previous=now;
  if(!document.hidden){
    game.tick(dt);const s=game.getState(),target=game.destination()?.place;
    if(!s.paused||lastMap===0){view.frame(s,target,game.waypoint(),dt,now/1000);
      const next=view.labels().map(l=>'<span class="world-label '+l.kind+'" style="left:'+Math.round(l.x)+'px;top:'+Math.round(l.y)+'px">'+l.text+'</span>').join('');
      if(lastLabels!==next){$('#labels').innerHTML=next;lastLabels=next;}
      if(now-lastMap>140||lastMap===0){drawMap($('#mini-map'),s,target,{small:true});lastMap=now;}
      const rg=game.region();if(rg!==lastRegion){$('#region').textContent=rg;lastRegion=rg;}
      const near=s.near,action=near?game.actionLabel(near):'';
      if(lastNear!==action){$('#action').hidden=!near;$('#action span').textContent=action;lastNear=action;}
    }
  }
  requestAnimationFrame(loop);
}
if(view.isAtlas){$('#world').ariaLabel='Interactive island atlas';notice('Atlas mode · Tap a landmark or a material to explore.');$('.camera-buttons').querySelectorAll('button:not(#expand)').forEach(b=>b.hidden=true);}
requestAnimationFrame(loop);
