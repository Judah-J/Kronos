(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const game = window.KronosGame;
  const {chapters, figures, family, numerals} = window.KronosStory;
  const props = window.KronosProps;
  const chapterSigns = ['sickle','fate','weave','party','bolt','lot'];
  const siblings = ['rhea','rhea','rhea','hades','poseidon'];
  const myth = 'https://adfonteslibrary.org/work-hesiod-theogony';
  const icon = name => '<svg class="icon" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
  const stage = $('#stage'), player = $('#player'), scenery = $('#scenery'), pieces = $('#pieces');
  const prompt = $('#prompt'), toast = $('#toast'), dialog = $('#panel'), body = $('#panel-body');
  const touchLayout = matchMedia('(pointer:coarse), (max-width:670px)');
  const effectIcons = [
    '<svg viewBox="0 0 100 60"><path d="m5 48 34-31-5 15 29-20-5 14L93 6 54 42l5-16-30 19 5-13Z" fill="#ffe699" stroke="#fff3ce" stroke-width="2"/></svg>',
    '<svg viewBox="0 0 100 60"><g fill="none" stroke="#c2e6d3" stroke-width="4"><path d="M5 45q16-33 36-14t52-17M12 50q17-23 37-10t43-14"/></g></svg>',
    '<svg viewBox="0 0 100 60"><path d="M6 50q-6-30 32-26-14-15 23-19-20 14 1 19 18 7 34-8Q80 49 51 38 23 31 6 50Z" fill="#a496bb" stroke="#dfc4e6" stroke-width="2"/></svg>'
  ];
  let state = null, returnFocus = null, lastPrompt = '', lastSprite = '', livePrompt = null;
  let toastTimer, soundEnabled = false, audioContext, activeFx = -1;
  try { soundEnabled = localStorage.getItem('kronos.sound') === 'on'; } catch {}

  function syncSound() {
    const label = soundEnabled ? 'Mute sound' : 'Enable sound';
    const button = $('#sound');
    button.setAttribute('aria-label', label);
    button.setAttribute('aria-pressed', String(soundEnabled));
    button.title = label;
    button.innerHTML = icon(soundEnabled ? 'sound' : 'mute');
  }
  function tone(frequency, duration, type = 'sine', delay = 0, volume = .06) {
    if (!soundEnabled || !audioContext || audioContext.state !== 'running') return;
    const start = audioContext.currentTime + delay;
    const osc = audioContext.createOscillator(), gain = audioContext.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + .008);
    gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
    osc.connect(gain).connect(audioContext.destination);
    osc.start(start); osc.stop(start + duration + .015);
  }
  function wakeAudio() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!soundEnabled || !Audio) return;
    try { audioContext ||= new Audio(); if (audioContext.state === 'suspended') audioContext.resume().catch(() => {}); } catch {}
  }
  document.addEventListener('pointerdown', wakeAudio);
  document.addEventListener('keydown', wakeAudio);
  $('#sound').onclick = () => {
    soundEnabled = !soundEnabled;
    try { localStorage.setItem('kronos.sound', soundEnabled ? 'on' : 'off'); } catch {}
    syncSound(); wakeAudio(); tone(392,.23); stage.focus({preventScroll:true});
  };
  syncSound();

  $('#party-list').innerHTML = chapters.map((c,i) => '<button class="chapter-card" data-entry="'+i+'"><span class="seal">'+icon(chapterSigns[i])+'</span><span class="card-copy"><span class="chapter-number">CHAPTER '+numerals[i]+'</span><span class="chapter-name">'+c.title+'</span></span></button>').join('');
  $('#party-list').addEventListener('click', e => {
    const button = e.target.closest('[data-entry]');
    if (button) codex(Number(button.dataset.entry));
  });
  $('#switch-cast').innerHTML = chapters[4].cast.map((id,i) => '<button data-actor="'+i+'" aria-label="Play as '+figures[id].name+'">'+icon(figures[id].sign)+'<span>'+figures[id].name+'</span></button>').join('');
  $('#switch-cast').addEventListener('click',e => {
    const button = e.target.closest('[data-actor]');
    if (button) { game.selectActor(Number(button.dataset.actor)); stage.focus({preventScroll:true}); }
  });
  $('#prompt').onclick = () => {
    if (!livePrompt) return;
    const k = livePrompt.key;
    if (/^[1-3]$/.test(k)) game.selectActor(Number(k)-1);
    else game.setInput(({F:'power', E:'interact', Space:'jump'})[k],true);
    stage.focus({preventScroll:true});
  };
  $('#continue-story').onclick = () => { game.setInput('interact',true); if (!dialog.open) stage.focus({preventScroll:true}); };
  for (const button of document.querySelectorAll('[data-input]')) {
    const action = button.dataset.input;
    button.addEventListener('pointerdown', e => {
      e.preventDefault(); button.setPointerCapture(e.pointerId);
      game.setInput(action,true,e.pointerId);
    });
    const release = e => game.setInput(action,false,e.pointerId);
    for (const name of ['pointerup','pointercancel','lostpointercapture']) button.addEventListener(name,release);
    button.addEventListener('click', e => {
      if (e.detail === 0 && !['left','right'].includes(action)) game.setInput(action,true);
    });
  }
  function notice(message) {
    clearTimeout(toastTimer);
    toast.textContent = message; toast.hidden = false;
    toastTimer = setTimeout(() => { toast.hidden = true; },2200);
  }
  function paintFamily(s) {
    const display = $('#family');
    display.hidden = !((s.chapter === 1 && s.beat >= 2) || s.chapter === 3);
    if (display.hidden) return;
    const vanished = s.chapter === 1 ? s.beat-2 : s.chapterDone ? 0 : 5;
    if (!display.children.length) {
      display.innerHTML = '<span class="frieze-title">Rhea’s children</span>'+family.map((name,i) =>
        '<div class="family-figure"><img src="./art/'+siblings[i]+'.svg" alt=""><span>'+name+'</span></div>').join('');
    }
    display.querySelectorAll('.family-figure').forEach((el,i) => {
      el.classList.toggle('missing',i < vanished);
      el.setAttribute('aria-label',family[i]+(i < vanished ? ', absent' : ', present'));
    });
  }
  function update(s) {
    const old = state; state = s;
    const c = chapters[s.chapter];
    if (s.chapter !== old?.chapter) {
      $('#realm-title').textContent = c.title;
      $('#chapter').textContent = 'CHAPTER '+numerals[s.chapter];
      $('#domain').textContent = c.land.toUpperCase();
      scenery.style.backgroundImage = 'url("./art/'+c.art+'.webp")';
      pieces.replaceChildren(); toast.hidden = true;
      $('#switch-cast').hidden = c.cast.length === 1;
      $('#party-list').querySelectorAll('button').forEach((b,i)=> {
        if (i===s.chapter) b.setAttribute('aria-current','step'); else b.removeAttribute('aria-current');
      });
    }
    if (s.actor !== old?.actor || s.chapter !== old?.chapter) {
      $('#actor-name').textContent = figures[s.actor].name;
      $('#actor-icon').setAttribute('href','#i-'+figures[s.actor].sign);
      $('#switch-cast').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(c.cast[i]===s.actor)));
      if (old && old.chapter === s.chapter) tone(392,.19,'triangle');
    }
    if (s.objective !== old?.objective) $('#objective').textContent = s.objective;
    if (old?.beat !== s.beat || old?.chapter !== s.chapter) {
      $('#story-text').textContent = s.text;
      $('#continue-story').hidden = !s.chapterDone;
      $('#continue-story').textContent = s.complete ? 'Read the ending' : 'Next chapter';
      $('#heavens').className = s.chapter === 0 ? (s.chapterDone ? 'sky-lifted':'sky-low') : '';
      $('#gate-shadow').className = s.chapter === 5 && s.beat ? (s.complete ? 'shut' : 'closing') : '';
      $('#carried').className = s.chapter === 2 && (s.beat === 0 || s.beat === 2) ? (s.beat === 0 ? 'infant' : 'bundle') : '';
      paintFamily(s);
      const companions = $('#companions');
      companions.replaceChildren();
      if (s.chapter === 3 && s.chapterDone) siblings.forEach((id,i)=>{
        const img = new Image(); img.src='./art/'+id+'.svg'; img.alt='';
        img.style.setProperty('--i',i); companions.append(img);
      });
      stage.classList.toggle('war',s.chapter === 4);
    }
  }
  function frame(model) {
    const p = model.player;
    let god = state.actor;
    if (god === 'kronos' && ((state.chapter === 0 && state.beat < 2) || state.chapter === 5)) god = 'kronos-bare';
    if (state.chapter === 0 && state.beat >= 2 && !state.chapterDone) god = 'kronos-young';
    const walk = p.moving && !p.airborne && Math.floor(model.time * 5.8) % 2 === 1;
    const sprite = god + (walk ? '-walk' : '');
    if (sprite !== lastSprite) { player.src = './art/'+sprite+'.svg'; lastSprite = sprite; }
    player.style.left = p.x*100+'%'; player.style.top = p.y*100+'%';
    player.style.transform = 'translate(-50%, -96.4%) scaleX('+p.facing+') rotate('+(walk ? p.facing : 0)+'deg)';
    const carried = $('#carried');
    if (carried.className) {
      carried.style.left = p.x*100+'%'; carried.style.top = p.y*100+'%';
      carried.style.setProperty('--face',p.facing);
    }
    const shadow = $('#shadow');
    shadow.style.left = p.x*100+'%'; shadow.style.top = '83.7%'; shadow.style.opacity = p.airborne ? '.17' : '.35';
    scenery.style.transform = 'translateX('+(-model.scroll*9.6)+'%)';
    const seen = new Set();
    for (const obj of model.objects) {
      seen.add(obj.id);
      let el = document.getElementById('piece-'+obj.id);
      if (!el) {
        el = document.createElement('div'); el.id = 'piece-'+obj.id; el.className = 'piece '+obj.type;
        if (obj.type === 'king') el.innerHTML = '<img class="king-image" src="./art/kronos.svg" alt="">';
        else if (props[obj.type]) el.innerHTML = props[obj.type];
        pieces.append(el);
      }
      el.style.left = obj.x*100+'%'; el.style.top = obj.y*100+'%';
      el.style.width = obj.w*100+'%'; el.style.height = obj.h*100+'%';
      el.classList.toggle('marked',Boolean(obj.active));
    }
    for (const el of Array.from(pieces.children)) if (!seen.has(el.id.slice(6))) el.remove();
    const fx = $('#magic'), effect = model.effect;
    if (effect) {
      const fxID = {zeus:0,poseidon:1,hades:2,kronos:3}[effect.actor] ?? 0;
      if (activeFx !== fxID) { fx.innerHTML = fxID===3 ? props.sickle : effectIcons[fxID]; activeFx = fxID; }
      fx.style.display = 'block'; fx.style.opacity = 1-effect.progress;
      fx.style.left = (effect.x + effect.facing * (.01 + .09*effect.progress))*100+'%';
      fx.style.top = effect.y*100+'%';
      fx.style.transform = 'translate('+(effect.facing < 0 ? '-100%' : '0')+',-60%) scaleX('+effect.facing+')';
    } else { fx.style.display = 'none'; }
    const hint = model.prompt; livePrompt = hint;
    const shownKey = hint && touchLayout.matches ? ({Space:'Jump',F:'Power',E:'Interact'}[hint.key] || figures[chapters[state.chapter].cast[Number(hint.key)-1]]?.name) : hint?.key;
    const next = hint ? shownKey+hint.text : '';
    if (next !== lastPrompt) {
      prompt.hidden = !hint;
      if (hint) { prompt.querySelector('kbd').textContent = shownKey; prompt.querySelector('span').textContent = hint.text; }
      lastPrompt = next;
    }
  }
  function openPanel(kind, html) {
    body.innerHTML = html;
    if (!dialog.open) {
      returnFocus = document.activeElement;
      game.pause(true); dialog.showModal(); $('#close-panel').focus();
    }
    $('#codex').classList.toggle('current',kind === 'codex');
    $('#journey').classList.toggle('current',kind !== 'codex');
  }
  function dismiss() {
    if (dialog.open) dialog.close();
  }
  dialog.addEventListener('close', () => {
    game.pause(false);
    $('#journey').classList.add('current'); $('#codex').classList.remove('current');
    const target = returnFocus?.matches('#codex,#pause') ? returnFocus : stage;
    target.focus({preventScroll:true});
  });
  $('#close-panel').onclick = dismiss;
  dialog.addEventListener('click',e => { if (e.target === dialog) { const r=dialog.getBoundingClientRect(); if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dismiss(); } });
  const kicker = t => '<p class="panel-kicker">'+t+'</p>';
  const title = t => '<h2 id="panel-title">'+t+'</h2>';
  const button = (id,t,primary=false) => '<button data-action="'+id+'"'+(primary?' class="primary"':'')+'>'+t+'</button>';
  const actions = (...items) => '<div class="panel-actions">'+items.join('')+'</div>';
  function codex(i) {
    const c = chapters[i];
    const tabs = chapters.map((v,n) => '<button data-entry="'+n+'" aria-label="'+v.title+'" aria-pressed="'+(i===n)+'">'+numerals[n]+'</button>').join('');
    const extra = i===1 ? ' · <a href="https://adfonteslibrary.org/work-hesiod-works-days" target="_blank" rel="noopener">Works and Days</a>' : i===4 ? ' · <a href="https://www.theoi.com/Text/HomerIliad15.html" target="_blank" rel="noopener">Iliad XV</a>' : '';
    openPanel('codex',kicker('MYTH CODEX · CHAPTER '+numerals[i])+title(c.title)+'<div class="codex-tabs" role="group" aria-label="Chapters">'+tabs+'</div><div class="codex-art" style="background-image:url(./art/'+c.art+'.webp)"></div><p>'+c.lore+'</p><a href="'+myth+'" target="_blank" rel="noopener">Hesiod, Theogony</a>'+extra+actions(button('resume','Return to journey',true)));
  }
  function pausePanel() {
    openPanel('pause',kicker('JOURNEY PAUSED')+title(chapters[state.chapter].title)+'<p>'+state.objective+'</p>'+actions(button('resume','Resume journey',true),button('restart','Start over')));
  }
  function endingPanel() {
    openPanel('ending',kicker('END OF THE CHRONICLE')+title('The Last Sliver of Sky')+'<div class="codex-art ending-art"></div><p>Once, the youngest Titan opened the sky wide enough for the world. Now his children rule it. From behind the bronze gates, he watches its last light.</p>'+actions(button('resume','Stay at the gates',true),button('restart','Play again')));
  }
  body.addEventListener('click',e => {
    const entry = e.target.closest('[data-entry]');
    if (entry) { codex(Number(entry.dataset.entry)); body.querySelector('[data-entry="'+entry.dataset.entry+'"]').focus(); return; }
    const action = e.target.closest('[data-action]')?.dataset.action;
    if (action === 'resume') dismiss();


    if (action === 'restart') openPanel('confirm',kicker('NEW JOURNEY')+title('Begin the chronicle again?')+'<p>Starting over clears the chapter progress saved in this browser.</p>'+actions(button('resume','Keep my journey',true),button('reset','Start over')));
    if (action === 'reset') { dialog.addEventListener('close',() => { game.restart(); stage.focus({preventScroll:true}); },{once:true}); dismiss(); }
  });
  $('#codex').onclick = () => codex(state.chapter);
  $('#journey').onclick = () => { dismiss(); stage.focus({preventScroll:true}); };
  $('#pause').onclick = pausePanel;
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !e.repeat && !dialog.open && !document.fullscreenElement && !$('#game').classList.contains('expanded')) { e.preventDefault(); pausePanel(); } });
  const box = $('#game');
  function expanded() {
    const full = Boolean(document.fullscreenElement) || box.classList.contains('expanded');
    $('#expand').setAttribute('aria-label',full ? 'Exit expanded view':'Expand game'); $('#expand').title = $('#expand').getAttribute('aria-label');
  }
  $('#expand').onclick = async () => {
    if (document.fullscreenElement) { await document.exitFullscreen(); }
    else if (box.classList.contains('expanded')) { box.classList.remove('expanded'); document.body.classList.remove('locked'); }
    else {
      try { if (!box.requestFullscreen) throw Error(); await box.requestFullscreen(); }
      catch { box.classList.add('expanded'); document.body.classList.add('locked'); }
    }
    expanded(); stage.focus({preventScroll:true});
  };
  document.addEventListener('fullscreenchange',expanded);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && box.classList.contains('expanded') && !dialog.open) { box.classList.remove('expanded'); document.body.classList.remove('locked'); expanded(); } });
  function event(e) {
    if (e.type === 'hint') notice(e.text);
    if (e.type === 'beat') { toast.hidden = true; tone(294,.24,'triangle'); tone(440,.32,'sine',.075); }
    if (e.type === 'jump') tone(300,.12,'sine',0,.025);
    if (e.type === 'step') tone(60,.06,'triangle',0,.024);
    if (e.type === 'ending') endingPanel();
    if (e.type === 'chapter') stage.focus({preventScroll:true});
  }
  game.start({onChange:update,onFrame:frame,onEvent:event});
  for (const id of [...Object.keys(figures),'kronos-bare','kronos-young']) for (const suffix of ['','-walk']) {
    const image=new Image(); image.src='./art/'+id+suffix+'.svg';
  }
})();
