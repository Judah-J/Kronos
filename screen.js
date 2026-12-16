import {hallAt,clues,underground} from './vaults.js?v=20261216-isle1';
import {craftActivity,playCraft} from './crafting.js?v=20261216-isle1';
import {portrait} from './figures.js?v=20261216-isle1';
import * as game from './engine.js?v=20261216-isle1';
import {places,nodes,goods,recipes,journey,activeResident,residentVisible,exploration,glyphs,vaultPattern,siteOnMap} from './island.js?v=20261216-isle1';
import {createView} from './view.js?v=20261216-isle1';
import {drawMap} from './map.js?v=20261216-isle1';

const $=q=>document.querySelector(q), icon=id=>'<svg class="icon" aria-hidden="true"><use href="#i-'+id+'"/></svg>';
const {chapters,figures,numerals}=window.KronosStory;
const health=document.createElement('div');
health.id='vitality';health.innerHTML='<strong id="vitality-count">Health 5 / 5</strong><button id="eat" type="button" disabled>Eat · R</button>';
$('#stage').append(health);$('#eat').onclick=()=>game.eat();
const gift=document.createElement('button');
gift.id='gift';gift.hidden=true;gift.onclick=()=>game.usePower();
const decree=document.createElement('button');
decree.id='decree';decree.hidden=true;decree.textContent='Royal treasury';decree.onclick=royalTreasury;
$('#stage').append(gift,decree);
const view=createView($('#world')),world=$('#world'),stage=$('#stage'),panel=$('#panel'),content=$('#content');
const materials=['wood','flint','flax','grain','hide','wool','provisions'], allPlaces=Object.entries(places);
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
let surf,hasAudioGesture=false;
function activateAudio(){hasAudioGesture=true;wakeAudio();}
function wakeAudio(){if(!audioEnabled||!hasAudioGesture||document.hidden)return;if(music.paused)music.play().catch(()=>{});try{audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();if(!surf){const buff=audioCtx.createBuffer(1,audioCtx.sampleRate*4,audioCtx.sampleRate),samples=buff.getChannelData(0);let v=0;for(let i=0;i<samples.length;i++){v=.96*v+.04*(Math.random()*2-1);samples[i]=v*(.42+.28*Math.cos(i/samples.length*Math.PI*2));}surf=audioCtx.createBufferSource();surf.buffer=buff;surf.loop=true;const surfGain=audioCtx.createGain();surfGain.gain.value=.18;surf.connect(surfGain).connect(audioCtx.destination);surf.start();}if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});}catch{}}
function cue(type){
  if(!audioEnabled||!audioCtx||audioCtx.state!=='running')return;
  if(['step','sand','stone'].includes(type)){
    const duration=.09,buffer=audioCtx.createBuffer(1,Math.ceil(audioCtx.sampleRate*duration),audioCtx.sampleRate),samples=buffer.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*Math.pow(1-i/samples.length,2);
    const foot=audioCtx.createBufferSource(),filter=audioCtx.createBiquadFilter(),gain=audioCtx.createGain();
    foot.buffer=buffer;filter.type='lowpass';filter.frequency.value=({sand:330,stone:1540,step:650})[type]+Math.random()*220;gain.gain.value=.16;
    foot.connect(filter).connect(gain).connect(audioCtx.destination);foot.start();return;
  }
  const notes=({thunder:[96,64,55,42],relic:[294,440,587,740,880],hammer:[180,510,760],flint:[890,420],wood:[160,95],flax:[280,365],grain:[350,240],cloth:[135,104],step:[84],creak:[116,98]})[type]|| (type==='gather'?[490,625]:type==='craft'?[330,440,570]:[294,370,440]);
  notes.forEach((n,i)=>{const start=audioCtx.currentTime+i*.068,osc=audioCtx.createOscillator(),gain=audioCtx.createGain();osc.type='triangle';osc.frequency.value=n;gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(.045,start+.012);gain.gain.exponentialRampToValueAtTime(.0001,start+.28);osc.connect(gain).connect(audioCtx.destination);osc.start(start);osc.stop(start+.3);});
}
function soundButton(){const b=$('#sound');b.innerHTML=icon(audioEnabled?'sound':'mute');b.title=b.ariaLabel=audioEnabled?'Mute sound':'Enable sound';b.setAttribute('aria-pressed',audioEnabled);}
$('#sound').onclick=()=>{audioEnabled=!audioEnabled;try{localStorage.setItem('kronos.sound',audioEnabled?'on':'off');}catch{}if(!audioEnabled){music.pause();audioCtx?.suspend();}activateAudio();soundButton();cue('gather');stage.focus({preventScroll:true});};soundButton();
document.addEventListener('pointerdown',activateAudio);document.addEventListener('keydown',activateAudio);
document.addEventListener('visibilitychange',()=>{if(document.hidden){music.pause();audioCtx?.suspend();}else wakeAudio();});
let craftCleanup;
function show(type,html){
  craftCleanup?.();craftCleanup=null;

  const newPanel=!panel.open;
  if(newPanel)previousFocus=document.activeElement;
  panel.dataset.view=type;content.innerHTML=html;
  if(newPanel){game.pause(true);panel.showModal();$('#close').focus();}
}
function dismiss(cb=null){if(!panel.open){cb?.();return;}afterClose=cb;panel.close();}
panel.addEventListener('close',()=>{craftCleanup?.();craftCleanup=null;const task=afterClose;afterClose=null;game.pause(false);(previousFocus?.matches?.('nav button,.utilities button')?previousFocus:stage).focus({preventScroll:true});task?.();});
$('#close').onclick=()=>dismiss();
panel.addEventListener('click',e=>{if(e.target===panel){const b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss();}});
function mapPanel(){
  const live=game.getState();
  if(underground(live.z)){
    const h=hallAt(live.x);
    show('map',heading('THE THREE HALLS',h.name)+'<p>'+clues[h.id]+'</p><p>Take the north chest. Return by the south stairs. Solve adjacent halls to open side passages.</p><canvas class="map-canvas" id="atlas"></canvas>'+btn('resume','Return',true));
    drawMap($('#atlas'),live);return;
  }
  const dest=game.destination()?.place;
  const rows=allPlaces.filter(([id])=>siteOnMap(id,state)).map(([id,p])=>'<button class="map-loc '+(id===dest?'active':'')+'" data-place="'+id+'" aria-label="Walk to '+p.name+'"><strong>'+(id===dest?'◆ ':'')+p.name+'</strong>'+(residentVisible(id,state)?'<span>'+activeResident(id,state).name+'</span>':'')+'</button>').join('');
  show('map',heading('ISLAND MAP','The island paths')+(game.destination()?'<p><strong>'+game.destination().label+'</strong> · '+game.destination().why+'</p>':'')+'<canvas class="map-canvas" id="atlas" aria-label="Map of the island, with your position and the current story destination"></canvas><p class="map-key">Red dot · You &nbsp; Gold diamond · Story &nbsp; Colored dots · Materials &nbsp; Red · Boars</p><p>Choose a landmark to approach it. For an island crossing, launch the skiff and steer with the arrow keys or tap open water.</p><div class="destinations">'+rows+'</div>');
  const canvas=$('#atlas');const info=drawMap(canvas,game.getState(),dest);canvas.onclick=e=>{
    const b=canvas.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
    const nearest=info.locations.map(p=>({...p,dist:Math.hypot(p.x-x,p.y-y)})).sort((a,b)=>a.dist-b.dist)[0];
    if(nearest?.dist<22)dismiss(()=>game.walkToPlace(nearest.id));else dismiss(()=>game.goTo(info.unproject(x,y)));
  };
}
function satchel(message=''){
  const items=materials.map(id=>'<div class="item">'+icon(goods[id].icon)+'<span>'+goods[id].name+'</span><strong>'+game.count(id)+'</strong><button class="find-material" data-find="'+id+'" aria-label="Find '+goods[id].name+'">Find</button></div>').join('');
  const craft=Object.entries(recipes).sort(([a],[b])=>Number(!!game.destination()?.needs[b])-Number(!!game.destination()?.needs[a])).map(([id,r])=>'<div class="recipe">'+icon(goods[id].icon)+'<div><strong>'+goods[id].name+' × '+game.count(id)+'</strong><small>'+r.note+'</small><small>'+costs(r.cost)+'</small></div><button data-craft="'+id+'" '+(game.enough(r.cost)&&(!['boots','cloak','seal'].includes(id)||!game.count(id))?'':'disabled')+' aria-label="Craft '+goods[id].name+'">'+(r.activity?'Play recipe':'Craft')+'</button></div>').join('');
  const treasure=game.count('silver'),crest=game.count('crest');
  const relics=['mirror','ore','seal','heart','energy'].filter(game.count).map(id=>'<p>'+goods[id].name+' · '+({mirror:'perfect dodges heal',ore:'craft at the work mat',seal:'stronger charged strikes',heart:'one extra health point',energy:'faster divine recovery'})[id]+'</p>').join('');
  const valuables=(treasure||crest||relics)?'<div class="royal-options"><section><h3>Valuables</h3>'+relics+
    (treasure?'<p>'+treasure+' stamped silver</p>'+btn('tradeSupplies','Trade '+(state.edict==='share'?1:2)+' silver for supplies')+(treasure>=4&&!game.count('boots')?btn('buyBoots','Sandals · 4 silver'):''):'')+
    (crest?'<p>Bronze crest · charge with X or the Charge button.</p>':'')+'</section></div>':'';
  show('bag',heading('GATHERING & CRAFTING','Your satchel')+'<p>Tap Strike or Space to attack. Hold until the ring fills, then release for a heavy blow. Dodge through an impact with C for a counter. Jump over fallen columns with J. Boars warn before charging. Turn hides and wool into travel gear, and eat provisions to recover health.</p>'+(message?'<p role="status">'+message+'</p>':'')+'<div class="items">'+items+'</div>'+valuables+'<h3>At the work mat</h3>'+craft+'<div class="actions">'+btn('resume','Back to the island')+'</div>');
}
function crafting(id,finish,atForge=false){
  const activity=craftActivity(id);
  show('crafting',heading(activity.subtitle,activity.title)+'<div id="workbench"></div><div class="actions">'+
    btn(atForge?'resume':'bag',atForge?'Leave the forge':'Back to satchel')+'</div>');
  craftCleanup=playCraft($('#workbench'),activity,{cue,finish:()=>{
    if(finish()){
      if(!atForge)satchel(goods[id].name+' added to your satchel.');
    }else if(atForge)dismiss();
    else satchel('Gather the ingredients to try again.');
  }});
}
function codex(i){
  const ch=chapters[i],tabs=chapters.map((c,j)=>'<button data-entry="'+j+'" aria-label="'+c.title+'" aria-pressed="'+(j===i)+'">'+numerals[j]+'</button>').join('');
  controls.revisit=()=>dismiss(()=>game.replayChapter(i));
  show('codex',heading('THE PAINTED CHRONICLE · CHAPTER '+numerals[i],ch.title)+'<div class="tabs" role="group" aria-label="Chapters">'+tabs+'</div><div class="chapter-art" style="background-image:url(./art/'+ch.art+'.webp)"></div><p>'+ch.lore+'</p>'+ch.sources.map(([label,url])=>'<a target="_blank" rel="noopener" href="'+url+'">'+label+'</a>').join(' · ')+'<p>The treasury choice, island routes, puzzles, fights, hunting, crafted objects and dialogue dramatize the ancient accounts. The architecture combines classical Greek references in an imagined mythic landscape. Animated figure poses interpret the profile silhouettes and incised details of Attic black-figure pottery.</p><a href="https://www.getty.edu/art/collection/object/103SX6" target="_blank" rel="noopener">Art reference · Attic amphora with Poseidon, Getty Museum</a> · <a href="https://www.theacropolismuseum.gr/en/other-monuments-periklean-building-programme/erechtheion" target="_blank" rel="noopener">The Erechtheion · Acropolis Museum</a> · <a href="https://www.metmuseum.org/art/collection/search/247191" target="_blank" rel="noopener">Animal friezes · The Metropolitan Museum of Art</a>'+btn('prologue','Replay the prologue')+btn('hymn','Play Persephone’s story')+(game.complete()?btn('revisit','Revisit '+ch.title):'')+'<div class="actions">'+btn('resume','Return to the island',true)+'</div>');
}
function ending(){show('ending',heading('END OF THE CHRONICLE','The Last Sliver of Sky')+'<div class="chapter-art" style="background-image:url(./art/underworld.webp)"></div><p>Once, Kronos opened the sky wide enough for the world. From behind the bronze gates, he watches its last light.</p>'+(state.edict==='share'?'<p>Above him, the doors he opened in the Golden Age still shelter travelers.</p>':state.edict==='keep'?'<p>Above him, the royal wardrobe stands open. The crown could buy him no more time.</p>':'')+'<div class="actions">'+btn('resume','Stay on the island',true)+btn('restart','Play again')+'</div>');}
const carvingArt={Goat:'♈',Crescent:'☾',Ship:'◒',Sun:'☀'};
function carvedSymbol(name){return '<span class="carved-symbol" aria-hidden="true">'+carvingArt[name]+'</span>'+name;}
function explorationPanel(id,feedback=''){
 const site=exploration[id],progress=game.getState().deeds;
 let body='';
 if(site.kind==='clue')body='<p>Three figures circle the jar from the handle. Their order is carved again outside the vault.</p><div class="carved-pattern">'+
   vaultPattern.map(name=>'<span>'+carvedSymbol(name)+'</span>').join('')+'</div>'+
   '<p>The grove, quarry and shore each have a turning stone. Read them in that order. The vault stands south of the grove.</p>';
 else if(site.kind==='glyph'){
   const selected=progress.carvings[site.index];
   body='<p>Turn this stone to the figure that belongs in the '+['first','second','third'][site.index]+' position.</p>'+
     '<div class="carved-pattern">'+glyphs.map(name=>'<button type="button" data-glyph="'+name+'" aria-pressed="'+(selected===name)+'">'+carvedSymbol(name)+'</button>').join('')+'</div>';
   controls.turnCarving=name=>{if(game.setCarving(id,name))explorationPanel(id,name+' faces outward.');};
 }else if(site.kind==='vault'){
   body=progress.vault?'<p>The chest is empty. Its silver is in your satchel.</p>':
     '<p>The vault listens for the three stones. A painted jar near Titan Court shows the figures in order.</p>'+
     '<div class="carved-pattern">'+progress.carvings.map(name=>'<span>'+(name?carvedSymbol(name):'Unturned')+'</span>').join('')+'</div><div class="actions">'+btn('claimVault','Try the vault',true)+'</div>';
 }else if(site.kind==='hunt')body='<p>The bronze boar yielded its crest. Use Charge or X to break old stone.</p>';
 else if(progress.open[id])body='<p>The way is open.</p>';
 else body='<p>'+({cliff:'A crack runs through the cliff. Bring Zeus within reach and use Chain lightning.',tide:'Sea water covers the cave mouth. Bring Poseidon close and use Surge.',shade:'The bronze watch guards the gate. Bring Hades close and use Vanish.',brittle:'The old wall is crumbling. Earn the bronze boar’s crest and charge into it.'})[id]+'</p>';
 show('explore',heading('ISLAND DISCOVERY',site.name)+body+(feedback?'<p role="status">'+feedback+'</p>':'')+'<div class="actions">'+btn('resume','Back to the island')+'</div>');
 if(feedback)content.querySelector('[aria-pressed="true"],[data-act="resume"]')?.focus();
}
function royalTreasury(){
 if(!game.royalChoiceAvailable())return;
 show('treasury',heading('THE GOLDEN AGE','The keys to the treasury')+
 '<p>The granaries are full and the best leather and wool are yours to command. What will people remember about your reign?</p>'+
 '<div class="royal-options"><section><h3>Open the stores</h3><p>A market opens at Titan Court. Four settlements offer food and heal you on arrival.</p>'+btn('shareTreasury','Share with the island',true)+'</section>'+
 '<section><h3>Keep the royal stores</h3><p>Claim royal gear, six provisions, and a faster painted warship once the landing opens.</p>'+btn('keepTreasury','Claim the royal gear',true)+'</section></div>'+
 '<div class="actions">'+btn('resume','Decide later')+'</div>');
}
function story(who,beat){const name=who.name,text=beat.text;
  const ch=chapters[state.chapter],ended=game.atEnd();
  const title=ended ? ch.title : name;const sub='CHAPTER '+numerals[state.chapter]+' · COMPLETE';
  let frieze='';
  if(['vanish','return'].includes(beat.event)){
    const missing=state.chapter===1?state.beat-2:ended?0:5;
    const sprites=['hestia','demeter','hera','hades','poseidon'];
    frieze='<div class="family-frieze">'+window.KronosStory.family.map((member,i)=>'<figure style="--i:'+i+'" class="'+beat.event+'"><img src="'+portrait(sprites[i])+'" alt=""><figcaption>'+member+'</figcaption></figure>').join('')+'</div>';
  }
  show('story',heading(ended?sub:'THE CHRONICLE · '+numerals[state.chapter],title)+'<img class="speaker-art" alt="" src="'+portrait(who.sprite)+'"><p>'+text+'</p>'+frieze+powerFrieze(beat.event)+(beat.reward?'<strong class="reward">'+beat.reward+'</strong>':'')+'<div class="actions">'+(ended?(game.complete()?btn('ending','Read the ending',true):btn('next',state.replay?'Return to completed chronicle':'Begin '+chapters[state.chapter+1].title,true)):'')+btn('resume',ended?'Stay here':'Continue',!ended)+'</div>');
}
function powerFrieze(event){const entry={sky:['earth','youth','☀'],bolt:['olympus','zeus','ϟ'],tide:['aegean','poseidon','≈'],shade:['underworld','hades','◒'],stones:['underworld','giant','●'],ending:['earth','defeated','☾']}[event];if(!entry)return '';return '<div class="power-scene '+event+'" style="background-image:url(./art/'+entry[0]+'.webp)"><img alt="" src="'+portrait(entry[1])+'"><b aria-hidden="true">'+entry[2]+'</b></div>';}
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
    $('#cast').hidden=c.cast.length<2||s.chapter===3&&!game.atEnd();if(c.cast.length>1)$('#cast').innerHTML=choices();
    lastNear=null;lastMap=0;
  }
  if(dest){const needs=Object.entries(dest.needs).flatMap(([id,n])=>game.count(id)>=n?[[id,n]]:Object.entries(recipes[id]?.cost||{[id]:n}));$('#destination').textContent=places[dest.place].name+(needs.length?' · '+needs.map(([id,n])=>goods[id].name+' '+Math.min(n,game.count(id))+'/'+n).join(' · '):'');$('#story-text').textContent=dest.why;}
  decree.hidden=!game.royalChoiceAvailable();
  $('#vitality-count').textContent='Health '+s.vitality+' / '+game.maxHealth();
  $('#eat').disabled=s.vitality>=game.maxHealth();
  $('#quick-counts').innerHTML=materials.slice(0,4).map(id=>'<span class="quick" title="'+goods[id].name+'" aria-label="'+goods[id].name+' '+game.count(id)+'">'+icon(id)+game.count(id)+'</span>').join('');
}
let reelTimer;
function still(art,actor){return '<div class="tableau" style="background-image:url(./art/'+art+'.webp)"><img alt="" src="'+portrait(actor)+'"><i></i><b></b></div>';}
function intro(i){
 const scene=window.KronosStory.prologue[i];if(!scene){game.finishIntro();dismiss();return;}
 const [title,text,art,figure]=scene;show('prologue',heading('THE PROLOGUE · '+(i+1)+' / 4',title)+still(art,figure==='sky-band'?'ouranos':figure)+'<p>'+text+'</p><div class="actions">'+btn('sceneNext','Continue',true)+btn('skip','Skip prologue')+'</div>');
 const advanceScene=()=>{cue("cloth");clearTimeout(reelTimer);if(matchMedia('(prefers-reduced-motion: reduce)').matches){intro(i+1);return;}content.querySelector('.tableau')?.classList.add('closing');controls.sceneNext=()=>{};reelTimer=setTimeout(()=>intro(i+1),500);};controls.sceneNext=advanceScene;controls.skip=()=>{game.finishIntro();dismiss();};clearTimeout(reelTimer);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)reelTimer=setTimeout(()=>{if(panel.open&&panel.dataset.view==='prologue')advanceScene();},12200);
}
panel.addEventListener('close',()=>{clearTimeout(reelTimer);if(panel.dataset.view==='prologue')game.finishIntro();});
function handoff(){if(state.replay){game.exitReplay();dismiss();return;}if(game.nextChapter()===false)return;const c=chapters[state.chapter];show('handoff',heading('CHAPTER '+numerals[state.chapter],c.title)+still(c.art,state.actor)+'<p>'+c.opening+'</p>'+btn('resume','Enter the chapter',true));}
const verses=[
 ['The meadow','Persephone reaches for a narcissus. Earth opens. With Zeus’s assent, Hades takes her away against her will. Demeter hears her daughter cry.','earth','persephone','Follow Demeter’s torches'],
 ['The witness','For nine days Demeter searches. Hekate heard the cry but saw no abductor. Together they seek the god who sees from high above.','olympus','demeter','Ask Helios'],
 ['The empty furrow','Helios tells Demeter what Zeus allowed. At Eleusis she keeps the seed beneath the soil. Mortals face starvation. Zeus must act.','harvest','demeter','Send Hermes below'],
 ['The pomegranate','Hermes carries Zeus’s summons. Hades gives Persephone a pomegranate seed before she leaves. Later she tells her mother he compelled her to eat it.','underworld','hades','Return to Demeter'],
 ['Mother and daughter','They embrace. Rhea brings the settlement. Persephone will spend one third of each year below and two thirds with her mother and the other immortals. Demeter lets the earth bear fruit again.','harvest','rhea','Return to the Codex']
];
function hymn(i){const [title,text,art,actor,act]=verses[i];show('hymn',heading('HOMERIC HYMN TO DEMETER · '+(i+1)+' / 5',title)+still(art,actor)+'<p>'+text+'</p><a target="_blank" rel="noopener" href="https://chs.harvard.edu/primary-source/homeric-hymn-to-demeter-sb/">Read the ancient hymn</a><div class="actions">'+btn('verse',act,true)+'</div>');controls.verse=()=>i===4?codex(state.chapter):hymn(i+1);}
const controls={
  prologue:()=>intro(0),hymn:()=>hymn(0),map:mapPanel,bag:()=>satchel(),resume:()=>dismiss(),ending,
  next:()=>state.replay?dismiss(()=>game.exitReplay()):handoff(),exitReplay:()=>dismiss(()=>game.exitReplay()),
  restart:()=>show('confirm',heading('NEW JOURNEY','Start again?')+'<p>This clears the island inventory and chapter progress in this browser.</p><div class="actions">'+btn('resume','Keep my journey',true)+btn('reset','Start again')+'</div>'),
  claimVault:()=>explorationPanel('vault',game.claimVault()?'Sun mirror acquired. Perfect dodges heal you. You also take 8 silver and 4 provisions.':'The door holds. Read the painted jar and check the three stones.'),
  buyBoots:()=>{if(game.buyUpgrade())satchel('Leather sandals equipped.');},
  tradeSupplies:()=>{if(game.tradeSupplies())satchel('You trade for wood, flax, flint and provisions.');},
  shareTreasury:()=>dismiss(()=>game.royalChoice('share')),
  keepTreasury:()=>dismiss(()=>game.royalChoice('keep')),
  eat:()=>game.eat(),reset:()=>dismiss(()=>{game.restart();intro(0);})
};
content.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.glyph){controls.turnCarving?.(b.dataset.glyph);return;}
  if(b.dataset.act){controls[b.dataset.act]?.();return;}
  if(b.dataset.place){dismiss(()=>game.walkToPlace(b.dataset.place));return;}
  if(b.dataset.find){dismiss(()=>game.walkToMaterial(b.dataset.find));return;}
  if(b.dataset.craft){
    if(b.disabled)return;
    const id=b.dataset.craft;
    if(recipes[id].activity){game.craft(id);return;}
    b.disabled=true;
    const row=b.closest('.recipe');row.classList.add('binding');
    setTimeout(()=>{
      if(panel.open&&panel.dataset.view==='bag'&&row.isConnected&&game.craft(id)){
        satchel(goods[id].name+' added to your satchel.');
        content.querySelector('button[data-craft="'+id+'"]:not(:disabled)')?.focus();
      }
    },550);
    return;
  }
  if(b.dataset.entry!==undefined){codex(Number(b.dataset.entry));content.querySelector('[data-entry="'+b.dataset.entry+'"]').focus();return;}
  if(b.dataset.actor!==undefined){dismiss(()=>game.selectActor(Number(b.dataset.actor)));return;}
});
$('#cast').onclick=e=>{const b=e.target.closest('[data-actor]');if(b)game.selectActor(Number(b.dataset.actor));};
$('#advance').onclick=()=>game.complete()?ending():handoff();
$('#quest').onclick=()=>game.atEnd()?$('#advance').click():mapPanel();
$('#mini').onclick=mapPanel;$('#map-button').onclick=mapPanel;$('#bag-button').onclick=()=>satchel();$('#inventory-strip').onclick=()=>satchel();$('#codex').onclick=()=>codex(state.chapter);
function pausePanel(){show('pause',heading('JOURNEY PAUSED',chapters[state.chapter].title)+'<p>Your journey continues while this page is open. Refreshing starts a new game.</p><div class="actions">'+btn('resume','Resume',true)+btn('map','Island map')+(state.replay?btn('exitReplay','Leave chapter replay'):btn('restart','Start over'))+'</div>');}
$('#pause').onclick=pausePanel;$('#action').onclick=()=>{game.interact();if(!panel.open)stage.focus({preventScroll:true});};
$('#turn-left').onclick=()=>game.camera(-Math.PI/4);$('#turn-right').onclick=()=>game.camera(Math.PI/4);$('#zoom-out').onclick=()=>game.camera(0,-.15);$('#zoom-in').onclick=()=>game.camera(0,.15);
$('#expand').onclick=async()=>{const main=$('#game');if(document.fullscreenElement)await document.exitFullscreen();else if(main.classList.contains('expanded'))main.classList.remove('expanded');else try{await main.requestFullscreen();}catch{main.classList.add('expanded');}stage.focus({preventScroll:true});};
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||panel.open)return;
  if(interactionKey[e.code]){e.preventDefault();game.keyMove(interactionKey[e.code],true);return;}
  if(e.repeat)return;
  const fn={KeyC:game.dodge,KeyJ:game.leap,KeyE:()=>game.interact(),KeyF:()=>game.interact(),KeyB:()=>satchel(),KeyM:mapPanel,KeyQ:()=>game.camera(-Math.PI/4),KeyT:()=>game.camera(Math.PI/4),KeyR:()=>game.eat(),KeyV:()=>game.usePower(),KeyX:()=>game.bronzeCharge(),Escape:()=>{if($('#game').classList.contains('expanded'))$('#game').classList.remove('expanded');else if(!document.fullscreenElement)pausePanel();}}[e.code];
  if(fn){e.preventDefault();fn();}else if(/^Digit[1-3]$/.test(e.code))game.selectActor(Number(e.code.at(-1))-1);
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
moves.innerHTML='<button id="dodge">Dodge · C</button><button id="jump">Jump · J</button>';
stage.append(moves);
moves.prepend(hunt);
moves.append(sprint);
$('#jump').onclick=game.leap;
$('#dodge').onclick=game.dodge;
const foe=document.createElement('div');
foe.id='foe';foe.hidden=true;
foe.innerHTML='<strong></strong><meter min="0"></meter><span></span>';
stage.append(foe);
const team=document.createElement('div');
team.id='team';stage.append(team);
team.onclick=e=>{if(e.target.dataset.actor!==undefined)game.selectActor(Number(e.target.dataset.actor));};
function combatHud(s){
  const below=underground(s.z);
  team.hidden=s.chapter!==4||!s.encounter&&!below;
  if(!team.hidden&&team.dataset.actor!==s.actor){team.dataset.actor=s.actor;team.innerHTML=choices();}
  if(below){
    const room=hallAt(s.x);
    $('#objective').textContent=room.name;
    $('#destination').textContent=s.deeds.rooms[room.id]?'Chest north · Stairs south':({cliff:'Turn statue · Charge disc',tide:'Drain pool · Push stone',shade:'Vanish · Extinguish lamp'})[room.id];
  }else if(stage.dataset.below==='true'){
    $('#objective').textContent=game.destination()?.label||'Chapter complete';
    update(s);
  }
  stage.dataset.below=String(below);
  const b=s.encounter;
  $('#mini').hidden=!!b&&innerWidth<500;
  foe.hidden=!b;
  $('#quest').hidden=!!b;
  decree.hidden=!!b||!game.royalChoiceAvailable();
  if(b){
    const title=b.name+' · '+b.phase;
    if(foe.querySelector('strong').textContent!==title)foe.querySelector('strong').textContent=title;
    const bar=foe.querySelector('meter');bar.max=b.max;bar.value=b.hp;
    if(foe.querySelector('span').textContent!==b.hint)foe.querySelector('span').textContent=b.hint;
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
world.addEventListener('pointerup',e=>{if(e.button!==0||panel.open)return;const hit=view.pick(...pointer(e));if(hit){game.goTo(hit.point,hit.target);stage.focus({preventScroll:true});}$('#hover').hidden=true;});
world.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||panel.open)return;const [x,y]=pointer(e),hit=view.pick(x,y),el=$('#hover');
  if(!hit?.target){el.hidden=true;return;}
  const hovered=hit.target;el.textContent=hovered.kind==='place'&&!places[hovered.id].site?activeResident(hovered.id,state).name+' · '+places[hovered.id].name:game.actionLabel(hovered);
  el.style.left=Math.min(x+12,world.clientWidth-155)+'px';el.style.top=Math.min(y+12,world.clientHeight-38)+'px';el.hidden=false;
});world.onpointerleave=()=>{$('#hover').hidden=true;};
game.start({change:update,notice,cue,story,missing,crafting,site:explorationPanel,dialogue:(name,text)=>show('talk',heading('ISLAND ENCOUNTER',name)+'<p>'+text+'</p><div class="actions">'+btn('resume','Continue',true)+'</div>'),switcher:id=>show('switch',heading('THE WAR OF THE TITANS','Call on '+figures[id].name)+'<p>This part of the path needs '+figures[id].name+'’s power.</p><div class="actions">'+choices()+'</div>')});
if(!state.intro)intro(0);
let previous=performance.now(),lastLabels='',lastRegion='';
function loop(now){
  const dt=Math.min(.09,Math.max(0,(now-previous)/1000));previous=now;
  if(!document.hidden){
    game.tick(dt);const s=game.getState(),target=game.destination()?.place,power=game.powerName();
    combatHud(s);
    charge.hidden=!game.count('crest')||s.aboard;
    const wait=Math.ceil(game.chargeWait());
    charge.disabled=wait>0;const label=wait?'Charge · '+wait+'s':'Charge · X';if(charge.textContent!==label)charge.textContent=label;
    gift.hidden=!power;gift.disabled=s.powerWait>0||s.aboard&&s.actor!=='poseidon';
    if(power){const label=power+(s.powerWait>0?' · '+Math.ceil(s.powerWait)+'s':' · V');if(gift.textContent!==label)gift.textContent=label;}
    if(!s.paused||lastMap===0){view.frame(s,target,game.waypoint(),dt,now/1000);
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
