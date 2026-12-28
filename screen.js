import {startCrossing,seaFrame,atSea} from './crossing.js?v=20261228-guardian1';
import {festival} from './festival.js?v=20261228-guardian1';
import {trailStep,trailTotal} from './footprints.js?v=20261228-guardian1';
import {counterHint,trophies} from './valor.js?v=20261228-guardian1';
import {journal} from './journal.js?v=20261228-guardian1';
import {gift as learnedGift} from './legends.js?v=20261228-guardian1';
import {heading as pondering,grove,nextStop} from './judah.js?v=20261228-guardian1';
import {duelCue} from './duel-audio.js?v=20261228-guardian1';
import {deep,deepHint,titles} from './depth.js?v=20261228-guardian1';
import {correspondence,errands,lastLamp,marks,memories} from './lamps.js?v=20261228-guardian1';
import {makeScore} from './score.js?v=20261228-guardian1';
import {indoors,palace,roomSites} from './districts.js?v=20261228-guardian1';
import {escort,localJob,shoreHint,rescue,ports,crews,islandStop,shieldNames,litShield,calling} from './coasts.js?v=20261228-guardian1';
import {traces,crossing} from './hymn.js?v=20261228-guardian1';
import {tales,eligible} from './tales.js?v=20261228-guardian1';
import {handiwork} from './handiwork.js?v=20261228-guardian1';
import {perform,stopScene,nameOf} from './stage.js?v=20261228-guardian1';
import {scene,decisions,dawn,opening,later} from './drama.js?v=20261228-guardian1';
import {hallAt,clues,underground} from './vaults.js?v=20261228-guardian1';
import {legacyLines,paths,ventures,incidents,testimony} from './reign.js?v=20261228-guardian1';
import {grades,playCraft} from './crafting.js?v=20261228-guardian1';
import {trials} from './combat.js?v=20261228-guardian1';
import {portrait,appearance,lead} from './figures.js?v=20261228-guardian1';
import * as game from './engine.js?v=20261228-guardian1';
import {places,nodes,goods,recipes,journey,activeResident,residentVisible,exploration,glyphs,vaultPattern,siteOnMap} from './island.js?v=20261228-guardian1';
import {savePlayers} from './keeper.js?v=20261228-guardian1';
import {kingdoms} from './kingdom.js?v=20261228-guardian1';
import {createView} from './view.js?v=20261228-guardian1';
import {charted,bearing} from './survey.js?v=20261228-guardian1';
import {drawMap} from './map.js?v=20261228-guardian1';

const $=q=>document.querySelector(q), icon=id=>'<svg class="icon" aria-hidden="true"><use href="#i-'+id+'"/></svg>';
const {chapters,figures,numerals}=window.CronusStory;
const health=document.createElement('div');
health.id='vitality';health.innerHTML='<strong id="vitality-count">Health 5 / 5</strong><button id="eat" type="button" disabled>Eat · R</button>';
$('#stage').append(health);$('#eat').onclick=()=>game.eat();
const gift=document.createElement('button');
gift.id='gift';gift.hidden=true;gift.onclick=()=>game.usePower();
const decree=document.createElement('button');
decree.id='decree';decree.hidden=true;decree.textContent='Royal treasury';decree.onclick=royalTreasury;
const talent=document.createElement('button');
talent.id='talent';talent.hidden=true;talent.onclick=game.talent;
$('#stage').append(gift,decree,talent);
const view=createView($('#world')),world=$('#world'),stage=$('#stage'),panel=$('#panel'),content=$('#content');
function shoreTarget(s){
 const story=game.destination()?.place;
 if(story==='dragon')return story;
 if(s.deeds.isles.hot||s.deeds.isles.drum)return localJob(s)||story;
 if(s.aboard||s.deeds.thread||places[story]?.land===s.port)return story;
 return localJob(s)||story;
}
function coastPanel(s){
 if(!game.boat())return '';
 const d=s.deeds.isles,ships=game.ferryPorts();
 if(rescue(s))return '<div class="actions">'+crews.filter(id=>!d.saved.includes(id)).map(id=>'<button data-place="'+id+'">'+places[id].name+' · '+(id==='saffron'?'Grain':'Bellows')+'</button>').join('')+'</div>';
 const options=[['east','Shield Terrace','shields',d.bronze,'Learn a longer parry'],['west','Saltwater Foundry',d.hot||d.forged?'quench':'pouring',d.forged,'Forge a new fitting'],['lamps','Two lights',['refuge','lampKiln','beacon'][s.deeds.lamps]||'lanternHill',d.pilot,'Open ferry passage']];
 const back=s.port!=='main'||s.aboard?'<button data-place="harbor">Mainland</button>':'';
 return '<section class="voyages"><h3>Sea routes · '+options.filter(a=>a[3]).length+' / 3</h3>'+
   (ships.length?'<strong>Pilot’s ferry</strong><div class="actions">'+ships.map(id=>'<button data-ferry="'+id+'">'+ports[id]+'</button>').join('')+'</div>':'')+
   '<p>Choose a coast to walk to the pier. Once aboard, choose again to sail.</p>'+
   (s.chapter<6?'<p>'+(escort(d)?'All three shores will answer when the storm breaks.':'Win all three islands’ help before the storm to bring both cargoes home.')+'</p>':'')+'<div class="actions">'+back+
   options.map(([land,title,id,done,perk])=>{
     const aim=s.port===land&&!s.aboard?(localJob(s)||id):islandStop[land];
     return '<button data-place="'+aim+'">'+(done?'✓ ':'')+ports[land]+'<small>'+(done?title:perk)+'</small></button>';
   }).join('')+'</div></section>';
}
const materials=['wood','flint','flax','grain','hide','wool','provisions','clay'], allPlaces=Object.entries(places);
let state,lastNear=null,lastMap=0,toastTimer,audioEnabled=true,audioCtx,previousFocus=null,afterClose=null;
try{audioEnabled=localStorage.getItem('kronos.sound')!=='off';}catch{}
const interactionKey={ShiftLeft:'sprint',ShiftRight:'sprint',Space:'attack',KeyW:'up',ArrowUp:'up',KeyA:'left',ArrowLeft:'left',KeyS:'down',ArrowDown:'down',KeyD:'right',ArrowRight:'right'};
const btn=(action,text,primary=false)=>'<button data-act="'+action+'"'+(primary?' class="primary"':'')+'>'+text+'</button>';
const heading=(small,title)=>'<span class="panel-kicker">'+small+'</span><h2 id="panel-title">'+title+'</h2>';
const costs=needs=>Object.entries(needs).map(([id,n])=>n+' '+goods[id].name.toLowerCase()).join(' · ');
function notice(text){const t=$('#toast');clearTimeout(toastTimer);t.textContent=text;t.hidden=false;toastTimer=setTimeout(()=>t.hidden=true,2400);}
const music=document.createElement('audio');
music.src='./audio/ancient-greek-night.m4a';
music.loop=true;
music.preload='none';
music.volume=.42;
music.hidden=true;
music.setAttribute('aria-hidden','true');
document.body.append(music);
const score=makeScore(music);
let surf,hasAudioGesture=false;
function activateAudio(){hasAudioGesture=true;wakeAudio();}
function wakeAudio(){if(!audioEnabled||!hasAudioGesture||document.hidden)return;if(music.paused)music.play().catch(()=>{});try{audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();if(!surf){const buff=audioCtx.createBuffer(1,audioCtx.sampleRate*4,audioCtx.sampleRate),samples=buff.getChannelData(0);let v=0;for(let i=0;i<samples.length;i++){v=.96*v+.04*(Math.random()*2-1);samples[i]=v*(.42+.28*Math.cos(i/samples.length*Math.PI*2));}surf=audioCtx.createBufferSource();surf.buffer=buff;surf.loop=true;const surfGain=audioCtx.createGain();surfGain.gain.value=.18;surf.connect(surfGain).connect(audioCtx.destination);surf.start();}if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});}catch{}}
function cue(type){
  // Short, spatially timed sounds follow contact with the material.
  if(!audioEnabled||!audioCtx||audioCtx.state!=='running')return;
  if(type.startsWith('duel-'))return duelCue(audioCtx,type.slice(5));
  if(type==='silence'||type.startsWith('voice-'))return;
  if(type==='knock'){
    for(const i of [0,1]){
      const at=audioCtx.currentTime+i*.22;
      const o=audioCtx.createOscillator(),g=audioCtx.createGain();
      o.frequency.value=95*(i?1.125:1);o.type='triangle';
      g.gain.setValueAtTime(.14,at);g.gain.exponentialRampToValueAtTime(.0001,at+.15);
      o.connect(g).connect(audioCtx.destination);o.start(at);o.stop(at+.16);
    }
    return;
  }
  if(['step','sand','stone'].includes(type)){
    const duration=.09,buffer=audioCtx.createBuffer(1,Math.ceil(audioCtx.sampleRate*duration),audioCtx.sampleRate),samples=buffer.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*Math.pow(1-i/samples.length,2);
    const foot=audioCtx.createBufferSource(),filter=audioCtx.createBiquadFilter(),gain=audioCtx.createGain();
    foot.buffer=buffer;filter.type='lowpass';filter.frequency.value=({sand:330,stone:1540,step:650})[type]+Math.random()*220;gain.gain.value=.16;
    foot.connect(filter).connect(gain).connect(audioCtx.destination);foot.start();return;
  }
  const notes=({shield0:[220,441,661],shield1:[294,589,882],shield2:[392,785,1175],clay:[165,118,210],awakening:[147,220,294,370,440,587,740,880,1175],thunder:[96,64,55,42],relic:[294,440,587,740,880],hammer:[180,510,760],flint:[890,420],wood:[160,95],flax:[280,365],grain:[350,240],cloth:[135,104],step:[84],creak:[116,98]})[type]|| (type==='gather'?[490,625]:type==='craft'?[330,440,570]:[294,370,440]);
  notes.forEach((n,i)=>{const start=audioCtx.currentTime+i*.068,osc=audioCtx.createOscillator(),gain=audioCtx.createGain();osc.type='triangle';osc.frequency.value=n;gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(.045,start+.012);gain.gain.exponentialRampToValueAtTime(.0001,start+.28);osc.connect(gain).connect(audioCtx.destination);osc.start(start);osc.stop(start+.3);});
}
function soundButton(){const b=$('#sound');b.innerHTML=icon(audioEnabled?'sound':'mute');b.title=b.ariaLabel=audioEnabled?'Mute sound':'Enable sound';b.setAttribute('aria-pressed',audioEnabled);}
$('#sound').onclick=()=>{audioEnabled=!audioEnabled;try{localStorage.setItem('kronos.sound',audioEnabled?'on':'off');}catch{}if(!audioEnabled){music.pause();audioCtx?.suspend();}activateAudio();soundButton();cue('gather');stage.focus({preventScroll:true});};soundButton();
document.addEventListener('pointerdown',activateAudio);document.addEventListener('keydown',activateAudio);
document.addEventListener('visibilitychange',()=>{if(document.hidden){music.pause();audioCtx?.suspend();}else wakeAudio();});
const work=document.createElement('section');
work.id='work';work.hidden=true;work.setAttribute('aria-label','Work by hand');stage.append(work);
const make=document.createElement('button');make.id='make';make.hidden=true;stage.append(make);
make.onclick=()=>game.craft(make.dataset.recipe);
const conversation=document.createElement('section');
conversation.id='conversation';conversation.hidden=true;stage.append(conversation);
function leaveConversation(){
  if(conversation.hidden)return;
  stopScene();conversation.hidden=true;conversation.replaceChildren();
  document.querySelectorAll('[data-suspended]').forEach(el=>{el.inert=false;delete el.dataset.suspended;});
  game.pause(false);stage.focus({preventScroll:true});
}
function show(type,html){
  leaveConversation();
  if(!work.hidden)return;

  const newPanel=!panel.open;
  if(newPanel)previousFocus=document.activeElement;
  panel.dataset.view=type;content.innerHTML=html;
  if(newPanel){game.pause(true);panel.showModal();$('#close').focus();}
}
function dismiss(cb=null){if(!panel.open){leaveConversation();cb?.();return;}afterClose=cb;panel.close();}
panel.addEventListener('close',()=>{const task=afterClose;afterClose=null;if(!conversation.hidden)return;game.pause(false);(previousFocus?.matches?.('nav button,.utilities button')?previousFocus:stage).focus({preventScroll:true});task?.();});
$('#close').onclick=()=>dismiss();
panel.addEventListener('click',e=>{if(e.target===panel){const b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss();}});
function mapPanel(){
  const live=game.getState();
  if(indoors(live.z)){
    const sites=roomSites(live).filter(o=>['court','out'].includes(o.key)||charted(live,o));
    show('map',heading('UNDER THE ROOF',palace(live.x,live.z)?'Titan Palace':game.region())+
      '<canvas class="map-canvas" id="atlas"></canvas><div class="destinations">'+
      sites.map(p=>'<button data-room="'+p.key+'" class="map-loc '+(p.key==='court'?'active':'')+'">'+p.title+'</button>').join('')+'</div>');
    const chart=drawMap($('#atlas'),live);
    $('#atlas').onclick=e=>dismiss(()=>game.goTo(chart.unproject(e.offsetX,e.offsetY)));
    return;
  }
  if(deep(live.z)){
    const r=live.deeds.reign;
    show('map',heading('BELOW THE ISLAND',titles[r.room])+'<p>'+deepHint(r)+'</p><canvas class="map-canvas" id="atlas"></canvas>'+btn('resume','Return',true));
    drawMap($('#atlas'),live);return;
  }
  if(underground(live.z)){
    const h=hallAt(live.x);
    show('map',heading('THE THREE HALLS',h.name)+'<p>'+clues[h.id]+'</p><p>Collect the north chest. Look northwest for a second stair. Return by the south stairs. Solve adjacent halls to open side passages.</p><canvas class="map-canvas" id="atlas"></canvas>'+btn('resume','Return',true));
    drawMap($('#atlas'),live);return;
  }
  const dest=shoreTarget(live);
  const lights=coastPanel(live);
  const rows=allPlaces.filter(([id])=>siteOnMap(id,live)&&charted(live,places[id])).map(([id,p])=>'<button class="map-loc '+(id===dest?'active':'')+'" data-place="'+id+'" aria-label="Walk to '+p.name+'"><strong>'+(id===dest?'◆ ':'')+p.name+'</strong>'+(residentVisible(id,state)?'<span>'+activeResident(id,state).name+'</span>':'')+'</button>').join('');
  const road=game.stormRoad();
  const flights=road.length?'<section class="roads"><strong>Storm road</strong> <small>Fly to a known shrine</small><div class="actions">'+road.map(id=>'<button data-fly="'+id+'">'+places[id].name+'</button>').join('')+'</div></section>':'';
  const guidance=rescue(live)?'Reach the sail':game.destination()?.event==='trace'?'Follow the glow':live.aboard?'Sail toward it':dest&&places[dest].land!==live.port?'Go to the pier':'Follow the trail';
  const hint=dest?'<div class="chart-goal"><div><strong>'+places[dest].name+'</strong><br>'+ (charted(live,places[dest])?'On your chart':'Look '+bearing(live,places[dest]))+'</div><button data-place="'+dest+'">'+guidance+'</button></div>':'';
  const story=game.destination();
  const resumeStory=story&&story.place!==dest&&!rescue(live)?'<div class="chart-goal"><div><small>Chapter '+numerals[live.chapter]+'</small><br>'+story.label+'</div><button data-place="'+story.place+'">'+(live.port===places[story.place].land?'Follow trail':'Walk to pier')+'</button></div>':'';
  const r=live.deeds.reign,id=r.active;
  const task=id&&siteOnMap(id,live)?'<div class="chart-goal"><div><strong>'+ventures[id][0]+'</strong><br>'+incidents[id][3]+'</div><button data-place="'+(id==='herd'&&charted(live,places.lamb)?'lamb':id)+'">Return</button></div>':'';
  show('map',heading('THE PAINTED CHART','Island paths')+(game.complete()&&!live.replay?'<div class="actions">'+btn('kingdom','Build a kingdom as Zeus',true)+'</div>':'')+(rescue(live)?lights:hint)+resumeStory+task+flights+
    '<div class="chart-tabs"><button id="local-chart">Nearby</button><button id="wide-chart">All waters</button></div>'+
    '<canvas class="map-canvas" id="atlas" aria-label="Discovered terrain and your current position"></canvas>'+
    '<p class="map-key" id="chart-note" role="status">'+(live.deeds.moor?'The white sail marks your skiff. Select it to walk back and launch.':live.aboard&&!rescue(live)?'Steer close to a sandy beach and press E to land.':'Gold points the way. Walk to fill the chart or climb for a wider view.')+'</p>'+
    (rescue(live)?'':lights)+'<div class="destinations">'+rows+'</div>');
  const canvas=$('#atlas');let info;
  const redraw=local=>{
    $('#local-chart').setAttribute('aria-pressed',local);
    $('#wide-chart').setAttribute('aria-pressed',!local);
    info=drawMap(canvas,live,dest,{local});
  };
  $('#local-chart').onclick=()=>redraw(true);$('#wide-chart').onclick=()=>redraw(false);
  redraw(!live.aboard);
  canvas.onclick=e=>{
    const b=canvas.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
    if(!charted(live,info.unproject(x,y))){
      $('#chart-note').textContent='Uncharted. Follow a trail or climb to a lookout to see farther.';return;
    }
    const nearest=info.locations.map(p=>({...p,dist:Math.hypot(p.x-x,p.y-y)})).sort((a,b)=>a.dist-b.dist)[0];
    if(nearest?.dist<13)dismiss(()=>game.walkToPlace(nearest.id));else dismiss(()=>game.goTo(info.unproject(x,y)));
  };
}
function satchel(message=''){
  const items=materials.map(id=>'<div class="item">'+icon(goods[id].icon)+'<span>'+goods[id].name+'</span><strong>'+game.count(id)+'</strong><button class="find-material" data-find="'+id+'" aria-label="Find '+goods[id].name+'">Find</button></div>').join('');
  const craft=Object.entries(recipes).sort(([a],[b])=>Number(!!game.destination()?.needs[b])-Number(!!game.destination()?.needs[a])).map(([id,r])=>{
    const q=state.deeds.quality[id],where=places[r.station].name;
    const ready=game.enough(r.cost)&&!game.owned(id);
    const travel=['repair','boots','cloak','seal','vessel'].includes(id);
    return '<div class="recipe">'+icon(goods[id].icon)+'<div><strong>'+goods[id].name+' × '+game.count(id)+(q===undefined?'':' · '+grades[q])+'</strong><small>'+r.note+'</small><small>'+(travel?where:'Anywhere · '+where)+' · '+costs(r.cost)+'</small></div><button data-craft="'+id+'" '+(ready?'':'disabled')+' aria-label="Make '+goods[id].name+'">'+(game.owned(id)?'Made':travel?'Walk to site':'Make here')+'</button></div>';
  }).join('');
  const treasure=game.count('silver'),crest=game.count('crest');
  const relics=['scale','mirror','ore','seal','heart','energy'].filter(game.count).map(id=>'<p>'+goods[id].name+' · '+({scale:'take to Brontes for the thunderbolt',mirror:'perfect dodges heal',ore:'shape at the blacksmith’s forge',seal:'stronger charged strikes',heart:'one extra health point',energy:'faster divine recovery'})[id]+'</p>').join('');
  const keepsakes=Object.entries(trophies).filter(([id])=>state.deeds.legends.trophies[id])
    .map(([, [name,perk]])=>'<p>◆ '+name+' · '+perk+'</p>').join('');
  const valuables=(treasure||crest||relics||keepsakes)?'<div class="royal-options"><section><h3>Valuables</h3>'+relics+keepsakes+
    (treasure?'<p>'+treasure+' stamped silver</p>'+btn('tradeSupplies','Trade '+(state.edict==='share'||state.deeds.vault?1:2)+' silver for supplies')+(treasure>=4&&!game.count('boots')?btn('buyBoots','Sandals · 4 silver'):''):'')+
    (crest?'<p>Bronze crest · charge with X or the Charge button.</p>':'')+'</section></div>':'';
  const r=game.getState().deeds.reign;
  const skills='<h3>Deeds of this journey</h3><div class="royal-options">'+Object.entries(paths).map(([k,[name,learn,ability]])=>
    '<section><strong>'+name+' · '+(r.track[k]>=2?'Learned':r.track[k]+' / 2')+'</strong><p>'+(r.track[k]<2?learn+' ':'')+ability+'</p></section>').join('')+'</div>'+
    (r.track.influence>=2&&r.aid!==state.chapter+1?btn('aid','Call for provisions'):'')+
    (r.trim!=='ochre'?'<p>Inlay · '+(r.trim==='sea'?'Sea glass · Faster dodge':'Gold · Healing parry')+'</p>':'');
  show('bag',heading('GATHERING & CRAFTING','Your satchel')+'<p>Tap Strike or Space to attack. Hold until the ring fills, then release for a heavy blow. Dodge through an impact with C for a counter. Jump over fallen columns with Q. Strike in midair to plunge. Press Strike just before a hit to parry, or hold to block. Use G for your special ability. Counter two boss attacks to earn a Finisher · F. See Legends → Duels for tactics.</p>'+(message?'<p role="status">'+message+'</p>':'')+'<div class="items">'+items+'</div>'+valuables+skills+'<h3>Recipes</h3>'+craft+'<div class="actions">'+btn('resume','Back to the island')+'</div>');
}
function challengeByHand(id,finish){
  if(!work.hidden)return;
  leaveConversation();game.enterDialogue();work.hidden=false;
  const outside=document.querySelectorAll('.below,.controls,nav,.utilities button:not(#sound)');
  outside.forEach(el=>el.inert=true);
  handiwork(work,id,game.getState(),{cue,finish,leave(){
    outside.forEach(el=>el.inert=false);
    work.hidden=true;work.className='';work.replaceChildren();game.pause(false);stage.focus({preventScroll:true});
  }});
}
function crafting(id,finish){
  if(!work.hidden)return;
  work.hidden=false;
  game.pause(true);
  const sections=document.querySelectorAll('.below,.controls,nav,.utilities button:not(#sound)');
  sections.forEach(el=>el.inert=true);
  function leave(){
    sections.forEach(el=>el.inert=false);
    work.hidden=true;work.className='';work.replaceChildren();game.pause(false);
    stage.focus({preventScroll:true});
  }
  playCraft(work,id,game.getState(),{cue,leave,finish:(grade,dye)=>{
    leave();
    if(!finish(grade,dye))notice('The materials were returned.');
  }});
  if(stage.getBoundingClientRect().bottom>innerHeight||stage.getBoundingClientRect().top<0)stage.scrollIntoView({block:'center'});
}
function talePanel(message=''){
  const s=game.getState(),d=s.deeds;
  const cards=Object.entries(tales).map(([id,t])=>{
    const done=d.tales[id],active=d.thread===id,available=eligible(t,s);
    const reason=t.requires&&!d.tales[t.requires]?'First follow '+tales[t.requires].title:
      s.chapter===5?'After the Bronze Gates':t.chapter===5?'After the three lots':'Chapter '+numerals[t.chapter];
    const action=active?'<button data-tale="leave">Abandon story</button>':
      done?'<strong>Remembered</strong>':!available?'<small>'+reason+'</small>':
      d.thread?'':'<button data-tale="'+id+'">Follow story</button>';
    return '<section><h3>'+t.title+'</h3><p>'+(active?game.destination().why:t.reward)+'</p>'+action+'</section>';
  }).join('');
  show('codex',heading('THE PAINTED CHRONICLE','Island stories')+
   '<p>'+(message||'Follow these memories on the island. Your main journey waits. Leaving a story resets its steps and spent offerings stay spent.')+'</p><div class="tales">'+cards+'</div><div class="actions">'+btn('resume','Return to the island')+'</div>');
}
const kin=[
  ['gaia','ouranos'],['kronos','rhea'],['hestia','demeter','hera','hades','poseidon','zeus'],['persephone']
];
const lives={
  gaia:'Earth bears starry Sky and calls on the Titans to oppose him.',
  ouranos:'Sky confines his children within Gaia. His youngest son strikes at him with the sickle.',
  kronos:'Son of Gaia and Ouranos. Rhea’s brother and husband. His fear of a successor drives him to swallow his children.',
  rhea:'Daughter of Earth and Sky. She hides her youngest in Crete and gives Cronus a stone.',
  hestia:'First born to Rhea. Her hearth is the center of the household.',
  demeter:'Sister of Zeus and mother of Persephone. Her grief holds back the seed.',
  hera:'Daughter of Cronus and Rhea, sister of the three brothers.',
  hades:'Brother of Zeus and Poseidon. His lot is the darkness below.',
  poseidon:'The sea falls to him by lot. Earth and Olympus remain common ground.',
  zeus:'Youngest of the six. His allies include Metis, the Cyclopes and the Hundred-Handed Ones.',
  persephone:'Daughter of Zeus and Demeter. Taken by Hades, she returns to her mother for two thirds of the year.'
};
function archive(id){
  const s=game.getState(),seen=s.deeds.discoveries;
  const unlocked=key=>seen[key]||key==='kronos'&&(seen.young||seen.sickle||seen.defeated)||key==='zeus'&&seen.prince;
  const tree=kin.map((row,i)=>'<div class="kin"><small>'+['Earth and Sky','Their children · Titans','Children of Cronus and Rhea','Daughter of Zeus and Demeter'][i]+'</small><div>'+
    row.map(k=>unlocked(k)?'<button data-person="'+k+'" aria-pressed="'+(k===id)+'">'+nameOf(k)+'</button>':'<span>?</span>').join('')+'</div></div>').join('');
  const finds=[
    [seen.cleft,'Adamant sickle · Gaia’s blade opens the road to the sky.'],
    [seen.cave,'Dictaean Cave · Ida and Adrasteia hide the infant.'],
    [seen.smithy,'Cyclopes · makers of the bolt, the helm and the trident.'],
    [seen.giant,'The Hundred-Handed Ones · the decisive stone volley.'],
    [s.deeds.vault,'Painted Vault · the Sun mirror restores health on a perfect dodge.'],
    [s.deeds.isles.convoy,'The three shores · Both cargoes came home through the storm.'],
    [s.deeds.isles.bronze,'Bronze rhythm · Your parry window is longer.'],
    [s.deeds.isles.forged,'Saltwater bronze · '+(s.deeds.isles.forged==='barb'?'Charged lightning +1':'Clasp · Two extra hearts')+'. Recast at the pool.'],
    [s.deeds.isles.pilot,'Pilot’s ferry · Sail to visited ports directly from Map.'],
    [s.deeds.lots,'The three lots · Zeus throws farther, Poseidon quickens the skiff and Hades saves you once per Typhon battle.'],
    [s.deeds.storm,'Typhon · Open Map to ride the Storm road between known mainland shrines.'],
    [s.deeds.harvest,'First green · Demeter heals and regrows plants. Persephone reveals more of your chart. Hermes moves unseen.'],
    [s.deeds.echoes,'Storm echo · A vessel hastens the return of your powers.'],
    [s.deeds.hunt,'Bronze Boar · the crest breaks the quarry wall.'],
    ...Object.keys(s.deeds.tales).map(k=>[true,tales[k].title])
  ].filter(([ok])=>ok);
  show('codex',heading('DISCOVERIES','The house of Cronus')+'<div class="tree">'+tree+'</div>'+
    (id?'<p><b>'+nameOf(id)+'</b> · '+lives[id]+'</p>':'<p>Choose a name. Meet the others on your journey.</p>')+
    '<h3>Places, beings and relics</h3>'+finds.map(([,text])=>'<p>'+text+'</p>').join('')+
    '<h3>Painted on the rim</h3>'+memories(s.deeds).map(([name,words])=>'<p><b>'+name+'</b> · '+words+'</p>').join('')+
    '<div class="actions">'+btn('tales','Island stories')+btn('resume','Continue')+'</div>');
}
function recordPanel(){
 const d=game.getState().deeds;
 const choices=Object.entries(d.answers).map(([k,id])=>{
   const [label,quality,help]=decisions[k].options[id];
   return '<p><b>'+quality+'</b> · '+label+'<br>'+help+'</p>';
 }).join('');
 const lives=Object.entries(d.reign.resolved).filter(([id])=>testimony[id]).map(([id,result])=>
   '<p><b>'+ventures[id][0]+'</b><br>“'+testimony[id][result==='help'?0:1]+'”</p>').join('');
 show('codex',heading('YOUR JOURNEY','Words remembered')+(choices||'<p>Your answers will appear here.</p>')+
 (lives?'<h3>Voices from the island</h3>'+lives:'')+
 '<details><summary>Dialogue history</summary>'+d.history.map(({speaker,words,alias})=>'<p><b>'+(alias||nameOf(speaker))+'</b> · '+words+'</p>').join('')+'</details><div class="actions">'+btn('resume','Return to the island')+'</div>');
}
function speak(who){
  const s=game.getState(),d=s.deeds.answers;
  const hero=s.actor==='kronos'&&s.chapter===0?'young':s.actor;
  const person=({king:'kronos'})[who.sprite]||who.sprite;
  const reply={
    gaia:d.promise==='rule'?'Has anyone called you king without first asking a price?':'Put a hand down. Do you hear the second knock?',
    rhea:d.omen==='hide'?'I still wonder why a harvest needed so many guards.':'I keep six bowls. Every night I wash them whether anyone has eaten or not.',
    hestia:'When nobody knew how to start talking, I asked them to pass the bread. That usually works.',
    hera:'A king can order a stone cut again. I want six witnesses to every promise.',
    demeter:s.deeds.harvest?'I still remember which seed came up first. If I shut my eyes I can put a finger on the spot.':'My sister kept the fire. I counted every planting we had missed.',
    persephone:'The first morning I slept through the birds. Mother sat on the doorstep all that time, making sure nobody woke me.',
    helios:'I watched the plough return to the same furrow day after day. I cannot make a seed rise.',
    hekate:'The other flame. Out there on the hillside. I knew I had to answer it.',
    hades:d.command==='lead'?'I remember who took command. I also remember who opened the gate.':'I keep my promises. Remember our agreement in the fields.',
    poseidon:'My brother calls the sea a boundary. Ask a sailor where the road begins.',
    metis:'The cleverest part of a plan is often deciding whom to trust with it.',
    ferryman:s.edict==='share'?'The bowl from the feast is still in our house.':'In this family the eldest inherits the boat. The youngest gets the debts.',
    stonecutter:'My father put his mark beneath every lintel. This one has his thumbprint in the clay.',
    reaper:'My daughter can tell a ripe ear of barley by its sound. She won’t tell me how.',
    baker:'The cracks in an old bowl will tell you how often it has been saved.',
    cyclops:'One eye is plenty when your brothers stand either side of you.',
    giant:'Before the torch came I had forgotten what my own hands looked like.',
    ida:'I can still hear that shield song when the cave is empty.'
  }[person]||'There are two ways to tell a story here. The one they sing at court, and the one you hear on the walk home.';
  const play=scene(who.name,'earth',hero+' '+person,[
    [person,who.visit.replace(/[“”]/g,''),'speak','listen'],
    [hero,'What do you remember most?','think','listen'],
    [person,who.personal||reply,'reach','bow']
  ],[['Ask about the island',[[person,s.deeds.fallen?'At dusk we light lamps in the broken houses, so the people coming home know where to turn.':s.edict==='share'?'At court the bread is shared. Traders ask only one piece of silver for supplies.':'The potter’s jar by the court shows three signs. Look for them at the pen, the quarry and the shore.','point']]]]);
  const roads={
    ferryman:['Where does the water come from?',s.deeds.rooms.tide?'Drink from the lion’s mouth above the pier. I’ve seen it put the strength of a storm back into a man.':'See that dry clay channel above the pier? It runs east to a cave. We used to float little boats down it. My daughter still keeps hers ready.'],
    weaver:['Who lit those fires?',s.deeds.rooms.shade?'There’s a moon stone just north of the grove. Take the dark road and you’ll reach Watch Gate before my shuttle gets back across the loom.':'The sentries up by the Bronze Gates. They can see a white sleeve from half a hill away. If only someone could put out their lamp.'],
    stonecutter:['How do I climb the crag?','Follow the ridge east. We cut a flight of steps into the south face. If your hands are steady, there’s a ladder on the north.'],
    metis:['Where do the swallows go?','South of my spring. The river bends away to the west, but the birds keep flying straight to the high cape. You can see half the lowlands from there.'],
    reaper:['Where can I see the coast?','Cross the river east of the fields. The scree trail winds down to a counterweight. Pull it to lower the ladder.']
  }[person];
  if(roads)play.questions.push([roads[0],[[person,roads[1],'point','listen']]]);
  const seen=memories(s.deeds);
  if(seen.length){
    const witness=seen[(Number(who.id?.slice(-1))||0)%seen.length];
    play.questions.push([witness[0],[[person,witness[1],'reach','think']]]);
  }
  if(who.id)play.names={[person]:who.name};
  perform(theatre,play);
}
function codex(i){
  const ch=chapters[i],tabs=chapters.map((c,j)=>'<button data-entry="'+j+'" aria-label="'+c.title+'" aria-pressed="'+(j===i)+'">'+numerals[j]+'</button>').join('');
  const shortcut='<p>'+(players.unlocked()?'Kingdoms earned for this player.':'Complete all eight chapters to unlock Kingdoms.')+'</p>';
  controls.revisit=()=>dismiss(()=>game.replayChapter(i));
  show('codex',heading('THE PAINTED CHRONICLE · CHAPTER '+numerals[i],ch.title)+'<div class="actions">'+(players.unlocked()&&!state.replay?btn('kingdom','Kingdoms · Build as Zeus',true):'')+btn('saves','Save & players')+btn('archive','Discoveries & family')+btn('tales','Island stories',true)+btn('record','Your choices')+'</div><div class="tabs" role="group" aria-label="Chapters">'+tabs+'</div><div class="chapter-art" style="background-image:url(./art/'+ch.art+'.webp)"></div><p>'+ch.lore+'</p>'+btn('prologue','Replay the prologue')+shortcut+(game.complete()&&!state.replay&&!state.encounter?btn('revisit','Revisit '+ch.title):'')+'<div class="actions">'+btn('resume','Return to the island',true)+'</div>');
}
const challenge=document.createElement('dialog');
challenge.id='challenge';challenge.setAttribute('aria-labelledby','challenge-title');$('#game').append(challenge);
function chooseTrial(){
 const fresh=!game.getState().intro;
 game.pause(true);
 const options=[
  ['story','gaia','Longer warnings. Deal full damage in any opening.'],
  ['classic','kronos','Time your dodge or counter for full damage.'],
  ['heroic','zeus','Faster attacks. Counter to break a boss’s guard.']
 ];
 challenge.innerHTML='<small>CRONUS &nbsp; ◆ &nbsp; ISLE OF THE TITANS</small><h2 id="challenge-title">Choose your difficulty</h2>'+
  '<div class="trials">'+options.map(([id,role,help])=>'<button data-trial="'+id+'" type="button"><i aria-hidden="true">'+portrait(role,true)+'</i><strong>'+trials[id].name+'</strong><span>'+help+'</span></button>').join('')+
  '</div><p>All paths tell the same story. Change difficulty between battles in Pause.</p><button class="journey">'+(fresh?'Load a saved journey':'Keep '+trials[game.getState().difficulty].name)+'</button>';
 challenge.oncancel=e=>{if(fresh)e.preventDefault();else game.pause(false);};
 challenge.onclick=e=>{
  const button=e.target.closest('button');if(!button)return;
  challenge.close();
  if(button.dataset.trial){
    game.chooseDifficulty(button.dataset.trial);
    if(fresh)intro(0);else game.pause(false);
  }else if(fresh)players.open();else game.pause(false);
 };
 challenge.showModal();challenge.querySelector('[data-trial="'+game.getState().difficulty+'"]').focus({preventScroll:true});
}
const resumeDialog=document.createElement('dialog');
resumeDialog.id='resume-journey';
resumeDialog.setAttribute('aria-labelledby','resume-chapter');
resumeDialog.innerHTML='<div class="kr-sheet"><h2 id="resume-chapter"></h2><p id="resume-objective"></p><p id="resume-recovery" hidden></p><button id="continue-journey" class="kr-gold">Continue</button></div>';
$('#game').append(resumeDialog);
const saveLabel=$('#save-players');
const saveAnnouncement=document.createElement('span');
saveAnnouncement.className='save-announcement';
saveAnnouncement.setAttribute('role','status');
saveLabel.after(saveAnnouncement);
let saveMessageTimer;
function announceSave(){
 saveLabel.textContent='Saved ✓';
 saveAnnouncement.textContent='Journey saved on this device';
 clearTimeout(saveMessageTimer);
 saveMessageTimer=setTimeout(()=>{saveLabel.textContent='Saves';saveAnnouncement.textContent='';},2400);
}
function describeSave(story){
 const chapter=chapters[story.chapter];
 const title='Chapter '+numerals[story.chapter]+' · '+chapter.title;
 const objective=story.objective||chapter.beats[story.beat]?.label||(story.chapter===7?'Read the ending':'Begin the next chapter');
 return title+'  /  '+objective;
}
function continueJourney(){
 const s=game.getState(),chapter=chapters[s.chapter],activity=game.resumeActivity();
 $('#resume-chapter').textContent='Chapter '+numerals[s.chapter]+' · '+chapter.title;
 $('#resume-objective').textContent=$('#objective').textContent;
 const recovery=$('#resume-recovery');
 recovery.hidden=!activity;
 if(activity){
   const type=activity.kind==='battle'?'battle':activity.kind==='trial'?'challenge':'side quest';
   recovery.textContent=activity.name==='Cerberus'&&s.deeds.gatePhase?'Return to the Bronze Gates to resume phase '+(s.deeds.gatePhase+1)+' with a full lantern.':activity.name+' will restart when you enter the '+type+' again. You’ll return to your checkpoint.';
 }
 game.pause(true,false);
 resumeDialog.onclose=()=>{game.pause(false);stage.focus({preventScroll:true});};
 $('#continue-journey').onclick=()=>resumeDialog.close();
 resumeDialog.showModal();
}
function returnToStory(fromBoot=false){
 lastMap=0;lastNear=null;update(game.getState());
 if(players.unlocked()&&realm.reload())game.pause(true);
 else if(!game.getState().intro)chooseTrial();
 else if(fromBoot)continueJourney();
}
const players=savePlayers({game,afterSwitch:returnToStory,notice,saved:announceSave,describe:describeSave});
$('#save-players').onclick=()=>players.open();
const realm=kingdoms({players,cue,icon,victory:()=>game.complete()&&!game.getState().replay,canBring:game.cargo,deliver:game.sendCargo,toggleSound:()=>$('#sound').click(),
 leave:()=>{game.pause(false);lastMap=0;stage.focus({preventScroll:true});if(!game.getState().intro)chooseTrial();}
});
function buildKingdom(){
 if(!players.unlocked()||game.getState().replay){notice('Complete all eight chapters first.');return;}
 dismiss(()=>{
   const s=game.getState();
   if(s.encounter||s.gesture||s.deeds.reign.route){notice('Finish the action first');return;}
   game.pause(true);realm.open();
 });
}
function ending(){
  if(state.replay){handoff();return;}
  const d=game.getState().deeds;
  const count=Object.keys(d.tales).length, total=Object.keys(tales).length;
  const voices=scene('The table grows','harvest','persephone zeus',[
    ['zeus','They left a place at the head of the table.','think','listen'],
    ['persephone','That’s where the hot loaves go. Move along a little.','joy','bow'],
    ['zeus','A boat came in from the High Shore. The families there are sleeping under their sails.','think','listen'],
    ['persephone','Then take some timber when you go. You can hold a roof beam as well as any of them.','point','joy'],
    ['chorus',d.echoes?'A bronze vessel catches the rain. The wind still sings above the altar.':'Above the feast, the old wind stirs. At the altar an echo of Typhon waits for an answer.','speak','listen','rise']
  ]);
  perform(theatre,{...voices,curtain:true,reward:'Eight chapters · '+count+' / '+total+' island stories · '+d.echoes+' storm echoes',actions:[
    ['Build a kingdom as Zeus',buildKingdom],['Explore with the gods',leaveConversation],
    ['Challenge the echo',()=>{leaveConversation();if(game.fly('altar'))game.walkToPlace('altar');else mapPanel();}],
    ['Cerberus rematch',()=>{leaveConversation();if(game.fly('gates'))game.walkToPlace('gates');else mapPanel();}],
    ['Island stories',()=>talePanel()],['Chapter replay',()=>codex(7)]
  ]});
}
const carvingArt={Goat:'♈',Crescent:'☾',Ship:'◒',Sun:'☀'};
function carvedSymbol(name){return '<span class="carved-symbol" aria-hidden="true">'+carvingArt[name]+'</span>'+name;}
function explorationPanel(id,feedback=''){
 const site=exploration[id],progress=game.getState().deeds;
 let body='';
 if(site.kind==='clue')body='<p>Three households signed the pot. A shepherd, a mason and a boatman. When the doors of the vault shut, they left a mark for their children.</p><div class="carved-pattern">'+
   vaultPattern.map(name=>'<span>'+carvedSymbol(name)+'</span>').join('')+'</div>'+
   '<p>At the shepherd’s pen, the quarry and the shore, find the three carvings. Read them in that order. The vault stands south of the grove.</p>';
 else if(site.kind==='glyph'){
   const selected=progress.carvings[site.index];
   body=(progress.signed[site.index]?'<p>'+marks[site.index][1]+'</p>':'')+'<p>Turn this stone to the figure that belongs in the '+['first','second','third'][site.index]+' position.</p>'+
     '<div class="carved-pattern">'+glyphs.map(name=>'<button type="button" data-glyph="'+name+'" aria-pressed="'+(selected===name)+'">'+carvedSymbol(name)+'</button>').join('')+'</div>';
   controls.turnCarving=name=>{if(game.setCarving(id,name))explorationPanel(id,name+' faces outward.');};
 }else if(site.kind==='vault'){
   body=progress.vault?'<p>The bakers sell at the old price again. Return to the vault to enter the counting house.</p>':
     '<p>The vault listens for the three stones. A painted jar near Titan Court shows the figures in order.</p>'+
     '<div class="carved-pattern">'+progress.carvings.map(name=>'<span>'+(name?carvedSymbol(name):'Unfilled')+'</span>').join('')+'</div>'+(view.isAtlas||game.getState().replay?'<div class="actions">'+btn('claimVault','Try the vault',true)+'</div>':'<p>Find the inlays at the shepherd’s pen, the quarry and the shore. Carry each one back and strike its stone.</p>');
 }else if(site.kind==='hunt')body='<p>The children can take the flock out again. Charge the Crumbling Wall to open the stair for their families.</p>';
 else if(progress.open[id])body='<p>The way is open.</p>';
 else body='<p>'+({cliff:'The reapers need a warning before the fire arrives. Use Zeus’s lightning here and turn the sun stone inside.',tide:'The old sea passage leads to the harbour cistern. Families have nothing to drink. Use Poseidon’s Surge here, then move the counterweight below to fill the cistern and restore your health and power.',shade:'The sentries can see every footfall. Use Hades’s Vanish here and again below. Put out the lamp so families can cross to the grove. Their moon stones will guide you both ways.',brittle:'Families need a path out of the quarry. Earn the boar’s crest, then charge the cracked wall.'})[id]+'</p>';
 show('explore',heading('ISLAND DISCOVERY',site.name)+body+(feedback?'<p role="status">'+feedback+'</p>':'')+'<div class="actions">'+btn('resume','Back to the island')+'</div>');
 if(feedback)content.querySelector('[aria-pressed="true"],[data-act="resume"]')?.focus();
}
function royalTreasury(){
  if(game.royalChoiceAvailable())decision('stores',answer=>{game.royalChoice(answer);leaveConversation();});
}
const theatre={
  look:id=>appearance(id,game.getState()),content:conversation,close:leaveConversation,cue,remember:game.remember,
  mount(play){
    if(panel.open){afterClose=null;panel.close();}
    conversation.hidden=false;
    conversation.setAttribute('aria-label',play.title);
    game.enterDialogue();
    for(const section of document.querySelectorAll('.below,.controls,nav,.utilities button:not(#sound)')){
      section.inert=true;section.dataset.suspended='yes';
    }
    if(stage.getBoundingClientRect().bottom>innerHeight)stage.scrollIntoView({block:'center'});
  }
};
function decision(key,choose){
  const choice=decisions[key],play=choice.scene(game.getState());
  const actions=Object.entries(choice.options).map(([answer,[label,trait,help]])=>[label,()=>{leaveConversation();choose(answer);},help]);
  perform(theatre,{...play,kicker:'Speak as '+figures[state.actor].name,decision:true,actions});
}
function story(who,beat){
  let play=opening(state)||later(state);
  if(state.chapter===5&&play)play=lastLamp(play,state.deeds);
  if(play){
    const actions=game.atEnd()?[[state.replay?'Return to the chronicle':game.complete()?'Join the feast':'Begin '+chapters[state.chapter+1].title,game.complete()?ending:handoff]]:undefined;
    if(actions&&state.chapter<4)actions.push(['Stay here',()=>dismiss()]);
    const reward=beat.event==='rescue'&&state.deeds.isles.convoy?'Both cargoes saved · Three loaves and a longer opening against Typhon':state.chapter===7&&state.beat===4?(state.deeds.answers.winter==='bread'?'Four loaves · A light below':'A shared hearth · One extra heart')+' · Hermes takes the road':beat.event==='bequest'?(state.deeds.answers.legacy==='shield'?'The old shield · Block Typhon’s first hit':'Bronze points · Stronger charged bolts'):beat.reward;
    correspondence(play,state);legacyLines(play,state);
    perform(theatre,{...play,curtain:game.atEnd(),kicker:chapters[state.chapter].title,reward:beat.battlePrize||reward,actions});
    return;
  }
  if(beat.battlePrize)notice(beat.battlePrize);
  speak(who);
}
function missing(needs){
  const id=Object.keys(needs).find(id=>game.count(id)<needs[id]),r=recipes[id];
  if(r&&game.enough(r.cost)){game.craft(id);return;}
  const message=r?'Craft a '+goods[id].name.toLowerCase()+' for this part of the story.':'Gather '+game.shortage(needs)+' for this part of the story.';
  show('missing',heading('STORY OFFERING',goods[id].name)+'<p>'+message+'</p>'+(r?'<p>'+costs(r.cost)+'</p>':'')+'<div class="actions">'+btn('bag','Open satchel',true)+btn('resume','Explore')+'</div>');
}
function choices(){return chapters[state.chapter].cast.map((id,i)=>'<button data-actor="'+i+'" aria-pressed="'+(id===state.actor)+'">'+(i+1)+' · '+figures[id].name+'</button>').join('');}
function update(s){
  const old=state;state=s;const c=chapters[s.chapter],dest=game.destination();
  if(old?.port!==s.port||old?.aboard!==s.aboard||s.deeds.thread||$('#chapter-title').dataset.thread||old?.chapter!==s.chapter||old?.beat!==s.beat||old?.actor!==s.actor){
    $('#chapter-title').dataset.thread=s.deeds.thread||'';
    $('#chapter').textContent='Chapter '+numerals[s.chapter];$('#chapter-title').textContent=c.title;
    $('#actor').textContent=figures[s.actor].name;$('#actor-icon').setAttribute('href','#i-'+figures[s.actor].sign);
    $('#objective').textContent=c.beats[s.beat]?.label||(game.complete()?'Read the ending':'Begin the next chapter');
    $('#destination').textContent=dest?places[dest.place].name:'Chapter complete';
    $('#speaker').textContent='THE CHORUS';
    $('#story-text').textContent=s.chapter===1&&s.beat===2&&s.edict==='keep'?
      'Only the royal table is laid. Outside, the bakers wait with their empty bowls.':s.beat?c.beats[s.beat-1].text:c.opening;
    $('#advance').hidden=!game.atEnd();$('#advance').textContent=game.complete()?'Read the ending':'Next chapter';
    if(c.cast.length>1)$('#cast').innerHTML=choices();
    lastNear=null;lastMap=0;
  }
  if(s.chapter===3&&s.beat===2&&!s.deeds.thread)$('#story-text').textContent=dest.why;
  if(dest){$('#objective').textContent=dest.label;const needs=Object.entries(dest.needs).flatMap(([id,n])=>game.count(id)>=n?[[id,n]]:Object.entries(recipes[id]?.cost||{[id]:n}));$('#destination').textContent=places[dest.place].name+(needs.length?' · '+needs.map(([id,n])=>goods[id].name+' '+Math.min(n,game.count(id))+'/'+n).join(' · '):'');$('#story-text').textContent=dest.why;}
  if(s.port==='lamps'&&!s.aboard&&!s.deeds.thread&&s.deeds.lamps<3){
    $('#objective').textContent=errands[s.deeds.lamps][0];
    $('#destination').textContent=errands[s.deeds.lamps][1];
  }
  if(s.deeds.thread){
    $('#cast').hidden=true;
    $('#chapter-title').textContent=tales[s.deeds.thread].title;
    $('#objective').textContent=dest.label;

  }
  $('#cast').hidden=!game.partyOpen();
  $('#advance').hidden=!game.atEnd()||!!s.encounter;
  if(game.complete()&&!s.replay){
    $('#objective').textContent='Build a kingdom as Zeus';
    $('#destination').textContent='Kingdoms · Cerberus at the Bronze Gates';
    $('#advance').textContent='Gather at the table';
  }else if(s.replay&&game.atEnd())$('#advance').textContent='End replay';
  decree.hidden=true;
  $('#vitality-count').textContent='Health '+s.vitality+' / '+game.maxHealth();
  $('#eat').disabled=s.vitality>=game.maxHealth();
  $('#quick-counts').innerHTML=materials.slice(0,4).map(id=>'<span class="quick" title="'+goods[id].name+'" aria-label="'+goods[id].name+' '+game.count(id)+'">'+icon(id)+game.count(id)+'</span>').join('');
}
function intro(i){
  const finish=()=>{game.finishIntro();dismiss();};
  const play=dawn[i];
  perform(theatre,{...play,curtain:true,kicker:'Prologue · '+(i+1)+' / '+dawn.length,skip:'Skip prologue',onSkip:finish,
    actions:[[i===dawn.length-1?'Enter the grove':'Continue',i===dawn.length-1?finish:()=>intro(i+1)]]});
}
function handoff(){
  if(state.replay){game.exitReplay();dismiss();return;}
  if(game.nextChapter()===false){leaveConversation();return;}
  enterChapter();
}
function enterChapter(){
  const c=chapters[state.chapter];
  const play=state.chapter===3?scene('In the cave','aegean','ida prince',[
    ['ida','You once slept through twenty spears beating on bronze. Look how tall you are now.','reach','joy'],
    ['prince','Why did the guards have to drown out my voice?','think'],
    ['ida','Your father is Cronus. Your mother brought you here and left me these words.','bow','shock'],
    ['ida',state.deeds.answers.message==='love'?'Tell him I walked all night to keep him.':'Teach him the names of the five. Hestia, Demeter, Hera, Hades and Poseidon.','reach','listen'],
    ['prince','Then it’s time he heard me. Where is Metis?','point','bow','rise']
  ]):scene(c.title,c.art,[state.actor==='zeus'?'zeus':state.chapter===5?'defeated':state.actor].join(' '),[
    ['chorus',c.opening,'speak',state.chapter===5?'bow':'listen']
  ]);
  perform(theatre,{...play,curtain:true,actions:[['Enter '+c.title,leaveConversation]]});
}
const controls={
  kingdom:buildKingdom,trial:()=>dismiss(chooseTrial),
  saves:()=>dismiss(()=>players.open()),
  archive:()=>archive(),record:recordPanel,tales:talePanel,
  aid:()=>dismiss(game.requestAid),prologue:()=>intro(0),map:mapPanel,bag:()=>satchel(),resume:()=>dismiss(),ending,
  next:()=>state.replay?dismiss(()=>game.exitReplay()):handoff(),exitReplay:()=>dismiss(()=>game.exitReplay()),
  restart:()=>show('confirm',heading('NEW JOURNEY','Start again?')+'<p>This resets the current player’s story and satchel. Earned kingdoms remain.</p><div class="actions">'+btn('resume','Keep my journey',true)+btn('reset','Start again')+'</div>'),
  claimVault:()=>explorationPanel('vault',game.claimVault()?'The bakers carry seed grain home. Market stalls and shelters open. Eight silver, four provisions and the Sun mirror are yours.':'The door holds. Read the painted jar and check the three stones.'),
  buyBoots:()=>{if(game.buyUpgrade())satchel('Leather sandals equipped.');},
  tradeSupplies:()=>{if(game.tradeSupplies())satchel('You trade for wood, flax, flint and provisions.');},
  shareTreasury:()=>dismiss(()=>game.royalChoice('share')),
  keepTreasury:()=>dismiss(()=>game.royalChoice('keep')),
  eat:()=>game.eat(),reset:()=>dismiss(()=>{game.restart();chooseTrial();})
};
content.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.tale){
    const id=b.dataset.tale;
    if(id==='leave'){game.followTale(null);dismiss();}
    else if(game.followTale(id))dismiss();
    else talePanel('Finish the encounter or leave the hall first.');
    return;
  }
  if(b.dataset.person){archive(b.dataset.person);return;}
  if(b.dataset.glyph){controls.turnCarving?.(b.dataset.glyph);return;}
  if(b.dataset.act){controls[b.dataset.act]?.();return;}
  if(b.dataset.room){dismiss(()=>game.walkInside(b.dataset.room));return;}
  if(b.dataset.ferry){dismiss(()=>game.ferry(b.dataset.ferry));return;}
  if(b.dataset.fly){dismiss(()=>game.fly(b.dataset.fly));return;}
  if(b.dataset.place){dismiss(()=>game.walkToPlace(b.dataset.place));return;}
  if(b.dataset.find){dismiss(()=>game.walkToMaterial(b.dataset.find));return;}
  if(b.dataset.craft){
    if(!b.disabled)dismiss(()=>game.craft(b.dataset.craft));
    return;
  }
  if(b.dataset.entry!==undefined){codex(Number(b.dataset.entry));content.querySelector('[data-entry="'+b.dataset.entry+'"]').focus();return;}
  if(b.dataset.actor!==undefined){dismiss(()=>game.selectActor(Number(b.dataset.actor)));return;}
});
$('#cast').onclick=e=>{const b=e.target.closest('[data-actor]');if(b)game.selectActor(Number(b.dataset.actor));};
$('#advance').onclick=()=>game.complete()?ending():handoff();
$('#quest').onclick=()=>lessonAction?lessonAction():game.complete()&&!state.replay&&!state.encounter?buildKingdom():stage.dataset.quiet==='true'?game.walkToPlace(nextStop(game.getState().deeds.thought)||'judah'):game.atEnd()&&!localJob(state)?$('#advance').click():mapPanel();
$('#mini').onclick=mapPanel;$('#map-button').onclick=mapPanel;$('#bag-button').onclick=()=>satchel();$('#inventory-strip').onclick=()=>satchel();$('#codex').onclick=()=>codex(state.chapter);
function pausePanel(){show('pause',heading('JOURNEY PAUSED',chapters[state.chapter].title)+'<p>WASD to move · Shift to run · E to interact · Space to continue dialogue · Arrows to choose · N to craft a ready story item · Q to jump · C to dodge · B for recipes · R to eat · M for map · J / T to rotate</p><p>Hold Space and release to strike hard. Tap just before impact to parry. V uses a gift. Tab cycles allies in battle, E calls the brother you need, and F spends two Valor.</p><p>Your last checkpoint survives a refresh. Battles restart at the last safe checkpoint.</p><div class="actions">'+btn('resume','Resume',true)+btn('saves','Save & players')+(!state.encounter&&!state.replay?btn('trial','Difficulty · '+trials[state.difficulty].name):'')+btn('map','Island map')+(state.replay?btn('exitReplay','Leave chapter replay'):btn('restart','Start over'))+'</div>');}
$('#pause').onclick=pausePanel;$('#action').onclick=()=>{game.interact();if(!panel.open)stage.focus({preventScroll:true});};
$('#turn-left').onclick=()=>game.camera(-Math.PI/4);$('#turn-right').onclick=()=>game.camera(Math.PI/4);$('#zoom-out').onclick=()=>game.camera(0,-.15);$('#zoom-in').onclick=()=>game.camera(0,.15);
$('#expand').onclick=async()=>{const main=$('#game');if(document.fullscreenElement)await document.exitFullscreen();else if(main.classList.contains('expanded'))main.classList.remove('expanded');else try{await main.requestFullscreen();}catch{main.classList.add('expanded');}stage.focus({preventScroll:true});};
window.addEventListener('keydown',e=>{
  if(challenge.open||resumeDialog.open||players.visible()||realm.active()||!work.hidden)return;
  if(!conversation.hidden){
    if(e.code==='Escape'){e.preventDefault();if(!state.intro)conversation.querySelector('.skip')?.click();else if(state.chapter===5&&game.atEnd())handoff();else leaveConversation();}
    return;
  }
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(panel.open){
    if(e.code==='KeyE'&&!e.repeat&&panel.contains(document.activeElement)&&document.activeElement.matches('button')){
      e.preventDefault();document.activeElement.click();
    }
    return;
  }
  if(game.getState().deeds.isles.drum&&/^(Digit[1-3]|KeyE|KeyF|KeyG|KeyL|Enter|Escape)$/.test(e.code)){
    const action=e.code==='Escape'?'leave':e.code==='KeyG'?'guide':e.code==='KeyL'?'listen':e.code.startsWith('Digit')?Number(e.code.at(-1))-1:'nearest';
    if(!e.repeat)game.hitShield(action);e.preventDefault();return;
  }
  if(e.code==='Tab'&&game.getState().encounter&&game.partyOpen()){
    e.preventDefault();if(!e.repeat)game.swapBrother(true);return;
  }
  if(interactionKey[e.code]){e.preventDefault();if(e.repeat&&e.code==='Space')return;game.keyMove(interactionKey[e.code],true);return;}
  if(e.repeat)return;
  if(e.code==='Enter'&&game.atEnd()&&!game.getState().encounter&&!e.target.closest?.('button')){e.preventDefault();$('#advance').click();return;}
  const fn={KeyZ:()=>lessonAction?.(),KeyN:()=>{if(!make.hidden)make.click();},KeyL:()=>book.open(),KeyH:game.invoke,KeyG:game.talent,KeyC:game.dodge,KeyQ:game.leap,KeyE:()=>game.getState().encounter?game.swapBrother():game.interact(),KeyF:()=>game.finisher(),KeyB:()=>satchel(),KeyM:mapPanel,KeyJ:()=>game.camera(-Math.PI/4),KeyT:()=>game.camera(Math.PI/4),KeyR:()=>game.eat(),KeyV:()=>game.usePower(),KeyX:()=>game.bronzeCharge(),Escape:()=>{if(game.leaveTrail())return;if($('#game').classList.contains('expanded'))$('#game').classList.remove('expanded');else if(!document.fullscreenElement)pausePanel();}}[e.code];
  if(fn){e.preventDefault();fn();}else if(/^Digit[1-6]$/.test(e.code))game.selectActor(Number(e.code.at(-1))-1);
});window.addEventListener('keyup',e=>{if(interactionKey[e.code])game.keyMove(interactionKey[e.code],false);});
const sprint=document.createElement('button');
sprint.id='sprint';sprint.textContent='Sprint';sprint.ariaLabel='Hold to sprint';
stage.append(sprint);
sprint.onpointerdown=e=>{e.preventDefault();sprint.setPointerCapture(e.pointerId);game.keyMove('sprint',true);};
sprint.onpointerup=sprint.onpointercancel=()=>game.keyMove('sprint',false);
const hunt=document.createElement('button');
hunt.id='hunt';hunt.textContent='Strike · Space';hunt.ariaLabel='Tap to strike or hold and release for a heavy attack';
const moves=document.createElement('div');
moves.id='moves';
moves.innerHTML='<button id="dodge">Dodge · C</button><button id="jump">Jump · Q</button>';
stage.append(moves);
moves.prepend(hunt);
moves.append(sprint);
$('#jump').onclick=game.leap;
$('#dodge').onclick=game.dodge;
const foe=document.createElement('div');
foe.id='foe';foe.hidden=true;
foe.innerHTML='<strong></strong><meter min="0"></meter><small aria-label="Valor"></small><span></span>';
stage.append(foe);
const finish=document.createElement('button');
finish.id='finish';finish.hidden=true;finish.textContent='Finisher · F';
finish.onclick=()=>{game.finisher();stage.focus({preventScroll:true});};
moves.append(finish);
const call=document.createElement('button');
call.id='call-ally';call.hidden=true;call.onclick=()=>{game.swapBrother();stage.focus({preventScroll:true});};
stage.append(call);
const team=document.createElement('div');
team.id='team';stage.append(team);
team.onclick=e=>{if(e.target.dataset.actor!==undefined)game.selectActor(Number(e.target.dataset.actor));};
const drums=document.createElement('section');
drums.id='shields';drums.hidden=true;
drums.innerHTML='<p aria-live="polite"></p><button data-note="listen">Replay · L</button><button data-note="guide">Guide · G</button><button data-note="leave">Leave</button>';
stage.append(drums);
drums.onclick=e=>{
 const note=e.target.dataset.note;
 if(note!==undefined){game.hitShield(note);stage.focus({preventScroll:true});}
};
function shoreHud(s){
 const d=s.deeds.isles;
 drums.hidden=!d.drum||s.paused;
 stage.dataset.shields=String(!drums.hidden);
 stage.dataset.rescue=String(rescue(s));
 if(d.drum){
   const beat=litShield(d,s.clock);
   const hint=calling(d,s.clock)?'Watch the call'+(beat<0?'…':' · '+shieldNames[beat]):
      d.drum.carried!=null?'Carrying '+shieldNames[d.drum.carried]+' · Tap the rack or press E':
      'Walk to a shield · E to lift · 1 Sun   2 Wave   3 Owl';
   if(drums.firstChild.textContent!==hint)drums.firstChild.textContent=hint;
 }
 if(s.encounter||s.deeds.thread)return;
 if(game.destination()?.event==='dragon'){
   $('#objective').textContent='Hunt the sea dragon';
   $('#destination').textContent=s.near?.id==='dragon'?'E · Take the deck':s.aboard?'Dragon Strait · '+bearing(s,places.dragon):'Take the skiff · Map for route';
   return;
 }
 let hint=shoreHint(s);
 if(rescue(s)){
   const near=crews.find(id=>!d.saved.includes(id)&&Math.hypot(s.x-places[id].x,s.z-places[id].z)<3.8);
   hint=['Save both crews · '+d.saved.length+' / 2',near?'Use Still water here':d.quiet>s.clock?'Waves calm · Reach the sail':d.saved.length?'Find the '+places[crews.find(k=>!d.saved.includes(k))].name:'Gold · grain     Blue · bellows'];
 }else if(s.port==='lamps'&&!s.aboard&&s.deeds.lamps<3)hint=errands[s.deeds.lamps];
 if(hint&&(!game.destination()||places[game.destination().place]?.land!==s.port||d.drum||d.hot||rescue(s))){
   if($('#objective').textContent!==hint[0])$('#objective').textContent=hint[0];
   if($('#destination').textContent!==hint[1])$('#destination').textContent=hint[1];
 }
}
const lesson=document.createElement('small');
const guide=document.createElement('i');
guide.id='trail-pointer';guide.hidden=true;stage.append(guide);
let lessonAction=null,guidePoint=null;
function guidance(s,touch){
  lessonAction=null;guidePoint=null;
  const escape=game.destination()?.event==='escape';
  stage.classList.toggle('escape-run',escape&&!s.diversion);
  if(s.encounter||s.deeds.thread||s.deeds.legends.outing||s.aboard||indoors(s.z)||underground(s.z))return '';
  if(escape){
    $('#objective').textContent=s.diversion?'Reach the ferryman':'Leave a decoy first';
    $('#destination').textContent=s.alertTime?'Move! The watch can see you':s.diversion?'Avoid red rings · '+Math.ceil(s.diversion)+'s left':'Away from the pier · '+(touch?'Tap Decoy':'Press V');
    guidePoint=places.harbor;
    return s.diversion?'Blue guards are distracted':'Draw the dock watch away';
  }
  if(s.chapter!==0||s.beat>3)return '';
  const missing=s.beat===1&&!game.count('line')&&['wood','flax'].find(k=>!game.count(k));
  const craft=s.beat===1&&!missing&&!game.count('line');
  const id=['grove','cleft','thorn','altar'][s.beat];
  const point=craft?null:missing?game.nearbyMaterial(missing):places[id];
  const heading=craft?'Bind your handline':missing?'Gather '+goods[missing].name.toLowerCase():game.destination()?.label;
  if(!heading)return '';
  guidePoint=point;
  const near=point&&Math.hypot(point.x-s.x,point.z-s.z)<2.6;
  lessonAction=craft?()=>game.craft('line'):missing?()=>game.walkToMaterial(missing):()=>game.walkToPlace(id);
  $('#objective').textContent=heading;
  $('#destination').textContent=craft?'Wood and flax ready · '+(touch?'Tap here':'Press N'):
    (missing?'At the grove':places[id].name)+(point&&!near?' · '+bearing(s,point):'');
  const hint=craft?'':near?missing?(touch?'Tap the material':'E to gather'):s.beat===2?'Hold Strike or Space, then release':touch?'Tap the figure':'E to interact':
    touch?'Tap here to follow the trail':s.beat===0?'WASD to walk · Z to follow':'Z to follow · Q to jump';
  return hint;
}
function pointGuide(s){
  const p=guidePoint&&view.screenPoint?.(guidePoint);
  guide.hidden=!p||s.gesture||Math.hypot(s.x-guidePoint.x,s.z-guidePoint.z)<2;
  if(guide.hidden)return;
  const w=stage.clientWidth,h=stage.clientHeight,dx=p.x-w/2,dy=p.y-h/2;
  const f=Math.min(1,w*.37/Math.max(1,Math.abs(dx)),h*.225/Math.max(1,Math.abs(dy)));
  guide.style.left=w/2+dx*f+'px';guide.style.top=h/2+dy*f+'px';
  guide.style.transform='translate(-50%,-50%) rotate('+(f===1?Math.PI/2:Math.atan2(dy,dx))+'rad)';
}
lesson.id='lesson';$('#quest span').append(lesson);
function combatHud(s){
  const touch=matchMedia('(pointer: coarse)').matches;
  const tip=guidance(s,touch);
  if(lesson.textContent!==(tip||''))lesson.textContent=tip||'';
  lesson.hidden=!tip;
  const below=underground(s.z);
  const inside=indoors(s.z);
  team.hidden=!game.partyOpen()||!s.encounter&&!below||deep(s.z)&&!['shade','cliff','tide'].includes(s.deeds.reign.room);
  const needed=s.encounter?.kind==='kronos'?game.neededBrother():null;
  const key=s.chapter+'-'+s.actor+'-'+needed;
  if(!team.hidden&&team.dataset.actor!==key){
    team.dataset.actor=key;team.innerHTML=choices();
    if(needed&&needed!==s.actor)team.children[chapters[s.chapter].cast.indexOf(needed)]?.classList.add('needed');
  }
  const switching=needed&&needed!==s.actor;
  call.hidden=!needed||s.paused||!switching&&(needed==='zeus'||!['warning','exposed'].includes(s.encounter.mode));
  if(!call.hidden){
    const text=switching?'E · Call '+figures[needed].name:'E · '+(needed==='poseidon'?'Surge':'Vanish');
    if(call.textContent!==text)call.textContent=text;
  }
  if(inside&&!s.encounter){
    stage.dataset.quiet='false';
    const meal=game.destination()?.place===s.deeds.reign.house&&s.chapter===7&&s.beat===3;
    const goal=roomSites(s).find(o=>o.key===(meal?'work':'court'));
    $('#objective').textContent=meal?game.destination().label:goal?.title||game.region();
    $('#destination').textContent=goal?bearing(s,goal)+(meal?' · Meet the host':' · Map for rooms'):'Leave by the south door';
  }else if(deep(s.z)){
    $('#objective').textContent=titles[s.deeds.reign.room];
    $('#destination').textContent=deepHint(s.deeds.reign);
  }else if(below){
    const room=hallAt(s.x);
    $('#objective').textContent=room.name;
    $('#destination').textContent=s.deeds.rooms[room.id]?'Lower stairs NW · Chest N · Exit S':({cliff:'Turn statue · Charge disc',tide:'Drain pool · Push stone',shade:'Vanish · Extinguish lamp'})[room.id];
  }else if(!s.encounter&&s.deeds.thought.met&&s.deeds.thought.part<8&&Math.hypot(s.x-grove.judah.x,s.z-grove.judah.z)<14){
    const j=s.deeds.thought;
    stage.dataset.quiet='true';
    $('#objective').textContent=j.waiting?'Notice your breath':'Under the olive';
    $('#destination').textContent=j.waiting?'You’re alive.':pondering(j);
  }else if(stage.dataset.below==='true'||stage.dataset.quiet==='true'){
    stage.dataset.quiet='false';
    $('#objective').textContent=game.destination()?.label||'Chapter complete';
    update(s);
  }
  if(!s.encounter&&!below&&!inside&&!s.deeds.thread&&stage.dataset.quiet!=='true'){
    const step=game.destination();
    let note;
    if(s.aboard&&!rescue(s)&&s.near?.kind==='beach')note='E to land · Your skiff stays here';
    else if(step?.event==='trace'){
      const p=traces[s.deeds.traces],near=Math.hypot(s.x-p.x,s.z-p.z)<2.25;
      note=s.deeds.traces+' / 3 · '+(near?'Use Torchlight here':s.deeds.glimmer>s.clock?'Follow gold '+bearing(s,p):'Use Torchlight · V');
    }else if(crossing(s)){
      note=s.beat===4?'Cinder Path · Wing step past shadows':
        s.deeds.gatePhase?'Bronze Gates · Resume Cerberus':!s.deeds.lit?'Light lantern at Cinder Path':s.deeds.flame>s.clock?'Bronze Gates · '+Math.ceil(s.deeds.flame-s.clock)+'s of light':'Relight your lantern · V';
    }else if(step?.event==='bloom')note='Barley Fields · Use Bloom';
    else if(s.deeds.storm&&step&&game.stormRoad().includes(step.place))note=places[step.place].name+' · Map to fly';
    if(note&&$('#destination').textContent!==note)$('#destination').textContent=note;
  }
  shoreHud(s);
  stage.classList.toggle('at-anvil',s.port==='west'&&!s.aboard&&Math.hypot(s.x-places.smithy.x,s.z-places.smithy.z)<5);
  stage.dataset.below=String(below||inside);
  const b=s.encounter;
  stage.dataset.contemplating=String(s.deeds.thought.waiting);
  $('#mini').hidden=!!b&&innerWidth<500;
  foe.hidden=!b;
  finish.hidden=!game.canFinish()||s.paused;
  $('#quest').hidden=!!b;
  decree.hidden=true;
  if(b){
    const title=b.name+' · '+['','I','II','III'][b.phase];
    foe.dataset.move=b.mode;foe.dataset.enemy=b.kind;
    foe.style.setProperty('--windup',b.duration?Math.min(1,Math.max(0,b.timer/b.duration)):0);
    if(foe.querySelector('strong').textContent!==title)foe.querySelector('strong').textContent=title;
    const bar=foe.querySelector('meter');bar.max=b.max;bar.value=b.hp;
    const meter=foe.querySelector('small'),status=b.cheer>0?b.play:'Valor';
    const pips=status+' '+['◇◇','◆◇','◆◆'][b.valor];
    if(meter.textContent!==pips)meter.textContent=pips;
    const hint=game.fightHint()||counterHint(b),line=foe.querySelector('span');
    if(line.textContent!==hint)line.textContent=hint;
  }
  const label=s.counter?'Counter':s.charging===1?'Release':s.charging?'Charging…':'Strike · Space';
  if(hunt.textContent!==label)hunt.textContent=label;
}
hunt.onpointerdown=e=>{e.preventDefault();hunt.setPointerCapture(e.pointerId);game.keyMove('attack',true);};
hunt.onpointerup=()=>game.keyMove('attack',false);
hunt.onpointercancel=()=>game.cancelStrike();
const charge=document.createElement('button');
charge.id='charge';charge.textContent='Charge · X';charge.hidden=true;
stage.append(charge);charge.onclick=()=>game.bronzeCharge();
function pointer(e){const r=world.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];}
world.addEventListener('pointerup',e=>{if(e.button!==0||panel.open)return;const hit=view.pick(...pointer(e));if(hit){
    if(hit.target?.kind==='bronze')game.hitShield(hit.target.slot);else game.goTo(hit.point,hit.target);stage.focus({preventScroll:true});}$('#hover').hidden=true;});
world.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||panel.open)return;const [x,y]=pointer(e),hit=view.pick(x,y),el=$('#hover');
  if(!hit?.target){el.hidden=true;return;}
  const hovered=hit.target;el.textContent=hovered.kind==='place'&&hovered.id!=='court'&&!places[hovered.id].site?activeResident(hovered.id,state).name+' · '+places[hovered.id].name:game.actionLabel(hovered);
  el.style.left=Math.min(x+12,world.clientWidth-155)+'px';el.style.top=Math.min(y+12,world.clientHeight-38)+'px';el.hidden=false;
});world.onpointerleave=()=>{$('#hover').hidden=true;};
function promptIsland(who,words,options,choose){
  const actor=game.getState().actor;
  const play=scene('On the road','earth',who===actor?who:who+' '+actor,[[who,words,'reach','think']]);
  perform(theatre,{...play,decision:true,actions:options.map((label,i)=>[label,()=>{leaveConversation();choose(i); }])});
}
function reflect(cast,lines,actions){
  const play=scene('Under the olive','earth',cast,lines);
  perform(theatre,{...play,decision:true,actions:actions.map(([label,act])=>[label,()=>{leaveConversation();act?.();}])});
}
const trail=document.createElement('aside');
trail.id='road';trail.hidden=true;trail.innerHTML='<div><b></b><span></span></div><button aria-label="Leave trail">Leave</button>';
stage.append(trail);
trail.querySelector('button').onclick=()=>{game.leaveTrail();stage.focus({preventScroll:true});};
function trailHud(s){
 const a=s.deeds.legends.outing;
 trail.hidden=!a||s.paused||s.encounter||s.gesture||s.deeds.reign.route||s.replay||s.deeds.isles.drum;
 stage.classList.toggle('on-road',!trail.hidden);
 if(trail.hidden)return;
 const [p,task]=trailStep(a),timer=s.deeds.legends.events.find(e=>'e'+e.i===a.id);
 const head=a.name+' · '+a.n+'/'+trailTotal(a.id)+(timer?' · '+Math.ceil(timer.end-s.deeds.legends.t)+'s':'');
 const update=(tag,t)=>{const el=trail.querySelector(tag);if(el.textContent!==t)el.textContent=t;};
 update('b',head);update('span',task+(a.marks&&!a.carry&&a.n<3?'':' · '+Math.ceil(Math.hypot(s.x-p.x,s.z-p.z))+' m'));
}
const field=festival(stage,game,view.venue,cue,view.resize);
const book=journal({atlas:view.isAtlas,launch:view.venue?field.launch:null,game,show,dismiss,panel,cue,notice,players,codex});
$('#legends').onclick=()=>book.open();
const blessing=document.createElement('button');
blessing.id='blessing';blessing.hidden=true;blessing.onclick=game.invoke;moves.append(blessing);
function houndBattle(s,award,leave,options){
 const combat={deeds:s.deeds,encounter:{kind:'cerberus',phase:1},paused:true};
 startCrossing(stage,s,cue,award,()=>{
   if(audioEnabled)score(audioCtx,{...combat,encounter:null},false);
   leave();
 },false,{...options,score:(phase,paused)=>{
   combat.encounter.phase=phase+1;combat.paused=paused;
   if(audioEnabled)score(audioCtx,combat,false);
 }});
}
game.start({houndBattle,crossing:(s,award,leave,forge)=>startCrossing(stage,s,cue,award,leave,forge),challengeByHand,atlas:view.isAtlas,legend:book.open,trial:book.trial,checkpoint:story=>players.checkpoint({...story,objective:$('#objective').textContent}),reflect,prompt:promptIsland,station:p=>satchel(p.name+' · '+p.work.map(k=>goods[k].name).join(' / ')),memory:(play,reward)=>perform(theatre,{...play,reward}),change:update,notice,cue,story,decision,missing,crafting,site:explorationPanel,dialogue:speak,switcher:id=>perform(theatre,{...scene('Change of lead','olympus',state.actor+' '+id,[[id,'Let me try. My gift can open this way.','reach','listen']]),
 actions:[['Lead with '+nameOf(id),()=>{game.selectActor(chapters[state.chapter].cast.indexOf(id));leaveConversation();}],['Stay here',leaveConversation]]} )},players.active().story);
if(!players.boot())returnToStory(true);
let previous=performance.now(),lastLabels='',lastRegion='';
function loop(now){
  const dt=Math.min(.09,Math.max(0,(now-previous)/1000));previous=now;
  if(atSea()) {if(!document.hidden)seaFrame(dt);}
  else if(!document.hidden&&field.active())field.frame(dt);
  else if(!document.hidden&&!realm.active()){
    game.tick(dt);const s=game.getState(),target=shoreTarget(s),power=game.powerName();
    combatHud(s);trailHud(s);
    const spell=learnedGift(s),delay=Math.ceil(s.deeds.legends.ready-s.clock);
    blessing.hidden=!spell||s.replay||underground(s.z)||indoors(s.z)||s.aboard&&s.actor!=='poseidon';
    blessing.disabled=delay>0;
    const labelBless=spell+(delay>0?' · '+delay+'s':' · H');
    if(blessing.textContent!==labelBless)blessing.textContent=labelBless;
    $('#legends').classList.toggle('calling',s.deeds.legends.events.length>0);
    const task=game.destination();
    const ready=s.port==='lamps'&&s.deeds.lamps===2&&!game.count('torch')&&game.enough(recipes.torch.cost)?'torch':Object.keys(task?.needs||{}).find(k=>recipes[k]&&!game.count(k)&&game.enough(recipes[k].cost));
    make.hidden=!ready||s.aboard||!!s.encounter||underground(s.z);
    if(ready&&make.dataset.recipe!==ready){
      make.dataset.recipe=ready;make.textContent=(ready==='repair'?'Go to skiff':'Make '+goods[ready].name)+' · N';
    }
    if(audioEnabled)score(audioCtx,s,conversation.querySelector('[data-effect=silence]'));
    charge.hidden=!game.count('crest')||s.aboard||underground(s.z);
    const wait=Math.ceil(game.chargeWait());
    charge.disabled=wait>0;const label=wait?'Charge · '+wait+'s':'Charge · X';if(charge.textContent!==label)charge.textContent=label;
    const skill=game.talentName(),cool=Math.max(0,Math.ceil(s.deeds.reign.ready-s.clock));
    talent.hidden=!skill;talent.disabled=cool>0;
    const name=skill+(cool?' · '+cool+'s':' · G');
    if(skill&&talent.textContent!==name)talent.textContent=name;
    const room=s.deeds.reign.room;
    gift.hidden=!power||deep(s.z)&&!(room==='cliff'&&s.actor==='zeus'||room==='shade'&&s.actor==='hades');gift.disabled=s.powerWait>0||s.aboard&&s.actor!=='poseidon';
    if(power){const label=power+(s.powerWait>0?' · '+Math.ceil(s.powerWait)+'s':' · V');if(gift.textContent!==label)gift.textContent=label;}
    if(!work.hidden){
      view.frame({...s,conversation:true,working:true},null,null,dt,now/1000);
    }else if(!conversation.hidden){
      view.frame({...s,conversation:true},null,null,dt,now/1000);
    }else if(!s.paused||lastMap===0){view.frame(s,target,game.waypoint(),dt,now/1000);pointGuide(s);
      const next=view.labels().map(l=>'<span class="world-label '+l.kind+'" style="left:'+Math.round(l.x)+'px;top:'+Math.round(l.y)+'px">'+l.text+'</span>').join('');
      if(lastLabels!==next){$('#labels').innerHTML=next;lastLabels=next;}
      if(now-lastMap>140||lastMap===0){drawMap($('#mini-map'),s,target,{small:true});lastMap=now;}
      const rg=game.region();if(rg!==lastRegion){$('#region').textContent=rg;lastRegion=rg;}
      const near=s.near,action=near?game.actionLabel(near):'';
      if(lastNear!==action||$('#action').hidden===!!near){$('#action').hidden=!near;$('#action span').textContent=action;lastNear=action;}
    }
  }
  requestAnimationFrame(loop);
}
if(view.isAtlas){$('#world').ariaLabel='Interactive island atlas';notice('Atlas mode · Tap a landmark or a material to explore.');$('.camera-buttons').querySelectorAll('button:not(#expand)').forEach(b=>b.hidden=true);}
requestAnimationFrame(loop);
