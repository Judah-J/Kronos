(() => {
  'use strict';

  // Horizontal distances are measured in scene widths; elevations in scene heights.
  const GROUND = 0.837;
  const START = 0.25;
  const FOOT = 0.014;
  const SPEED = 0.285;
  const STEP = 1 / 120;
  const GRAVITY = 2.42;
  const JUMP_SPEED = 0.91;
  const KEY = 'kronos.chronicle.v2';
  const {chapters, figures} = window.KronosStory;
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  let host = {}, chapter = 0, beat = 0, actor = 'kronos';
  const world = () => chapters[chapter];
  const currentBeat = () => world().beats[beat];
  const finished = () => !currentBeat();
  const travelEnd = () => world().beats.at(-1).x + .2;
  const journeyProgress = () => clamp((x - START) / (travelEnd() - START), 0, 1);
  const withinReach = () => currentBeat() && Math.abs(x - currentBeat().x) < .165;

  let x = START, y = GROUND, vy = 0, facing = 1;
  let grounded = true, moving = false, paused = false;
  let jumpBuffer = 0, coyoteTime = 0, effect = null;
  let clock = 0, lastFrame = null, accumulated = 0, lastStep = 0;
  let lastSavedAt = 0, lastSavedX = START, frameId = null, lastProgress = -1;
  const held = {left: new Set(), right: new Set()};

  function stoneUnder(feetX) {
    let top = GROUND;
    for (const [center, width, height] of world().stones) {
      if (Math.abs(feetX - center) < width / 2 + FOOT - 0.00001) {
        top = Math.min(top, GROUND - height);
      }
    }
    return top;
  }

  function getState() {
    const c = world();
    const current = currentBeat();
    const direction = current?.actor && actor !== current.actor ? 'Call on ' + figures[current.actor].name : current?.label;
    const objective = direction || (chapter === chapters.length-1 ? 'Read the ending' : 'Continue to ' + chapters[chapter+1].title);
    return {chapter, beat, actor, paused, chapterDone:finished(), complete:finished() && chapter === chapters.length-1,
      progress:journeyProgress(), objective, text:beat ? c.beats[beat-1].text : c.opening};
  }

  function changed() {
    lastProgress = Math.floor(journeyProgress()*100);
    host.onChange?.(getState());
  }

  function emit(type, text = '') {
    host.onEvent?.({type, text, chapter, actor});
  }

  function save() {
    try { window.localStorage.setItem(KEY, JSON.stringify({chapter, beat, actor, x, facing})); }
    catch { /* Storage is optional during play. */ }
    lastSavedAt = clock;
    lastSavedX = x;
  }

  function clearInput() {
    held.left.clear();
    held.right.clear();
    jumpBuffer = 0;
    moving = false;
  }

  function placePlayer(pos = START) {
    x = clamp(pos, 0.05, travelEnd());
    if (currentBeat()) x = Math.min(x, currentBeat().x + .06);
    y = stoneUnder(x);
    vy = 0;
    grounded = true;
    coyoteTime = 0.08;
    effect = null;
    lastStep = clock;
    clearInput();
  }

  function restore() {
    let data = {};
    try { data = JSON.parse(window.localStorage.getItem(KEY)) || {}; } catch {}
    chapter = Number.isInteger(data.chapter) ? clamp(data.chapter,0,chapters.length-1) : 0;
    beat = Number.isInteger(data.beat) ? clamp(data.beat,0,world().beats.length) : 0;
    actor = world().cast.includes(data.actor) ? data.actor : world().cast[0];
    facing = data.facing === -1 ? -1 : 1;
    placePlayer(Number.isFinite(data.x) ? data.x : START);
    lastSavedX = x;
    lastSavedAt = clock;
  }

  function selectActor(index) {
    const chosen = world().cast[index];
    if (paused || !chosen || chosen === actor) return;
    actor = chosen;
    effect = null;
    save(); changed(); draw();
  }

  function perform(action) {
    if (finished()) {
      if (action !== 'interact') return;
      if (chapter === chapters.length-1) { emit('ending'); return; }
      chapter++;
      beat = 0;
      actor = world().cast[0];
      facing = 1;
      placePlayer();
      save(); changed(); draw(); emit('chapter');
      return;
    }
    const b = currentBeat();
    if (!withinReach()) { emit('hint', 'Follow the path to the gold marker.'); return; }
    if (action !== b.action) { emit('hint', b.action === 'power' ? 'Use your power here.' : 'Interact with the marked figure.'); return; }
    if (b.actor && actor !== b.actor) { emit('hint', 'Call on ' + figures[b.actor].name + '.'); return; }
    if (action === 'power') effect = {actor, origin:x, elevation:y, start:clock, facing};
    beat++;
    save(); changed(); draw(); emit('beat');
  }

  function setInput(action, pressed = true, source = 'touch') {
    if (paused) return;
    if (action === 'left' || action === 'right') {
      if (pressed) held[action].add(source);
      else held[action].delete(source);
    } else if (pressed) {
      if (action === 'jump') jumpBuffer = 0.13;
      if (action === 'power' || action === 'interact') perform(action);
    }
  }

  function step(dt) {
    clock += dt;
    const direction = Number(held.right.size > 0) - Number(held.left.size > 0);
    const before = x;
    let next = clamp(x + direction * SPEED * dt, 0.05, travelEnd());
    if (currentBeat()) next = Math.min(next, currentBeat().x + .06);
    if (finished() && chapter === chapters.length-1) next = x;
    if (direction) facing = direction;

    if (grounded) coyoteTime = 0.08;
    else coyoteTime = Math.max(0, coyoteTime - dt);
    if (jumpBuffer > 0 && coyoteTime > 0) {
      vy = -JUMP_SPEED;
      grounded = false;
      jumpBuffer = 0;
      coyoteTime = 0;
      emit('jump');
    }
    jumpBuffer = Math.max(0, jumpBuffer - dt);

    for (const [center, width, height] of world().stones) {
      if (y <= GROUND - height + 0.00001) continue;
      const left = center - width / 2 - FOOT;
      const right = center + width / 2 + FOOT;
      if (direction > 0 && x <= left + 0.00001) next = Math.min(next, left);
      if (direction < 0 && x >= right - 0.00001) next = Math.max(next, right);
    }
    x = next;
    const support = stoneUnder(x);
    vy += GRAVITY * dt;
    y += vy * dt;
    grounded = y >= support && vy >= 0;
    if (grounded) {
      y = support;
      vy = 0;
    }
    moving = Math.abs(x - before) > 0.000001;
    if (moving && grounded && clock - lastStep >= 0.34) {
      lastStep = clock;
      emit('step');
    }
    if (effect && clock - effect.start >= 0.56) effect = null;
    if (clock - lastSavedAt > 0.65 && Math.abs(x - lastSavedX) > 0.014) save();
    if (Math.floor(journeyProgress() * 100) !== lastProgress) changed();
  }

  function nearbyPrompt() {
    if (finished()) return {key:'E', text:chapter === chapters.length-1 ? 'Read the ending' : 'Next chapter'};
    if (withinReach()) {
      const b = currentBeat();
      if (b.actor && actor !== b.actor) return {key:String(world().cast.indexOf(b.actor)+1),text:'Call on '+figures[b.actor].name};
      return {key:b.action === 'power' ? 'F' : 'E', text:b.label};
    }
    if (grounded && facing > 0) {
      for (const [center, width, height] of world().stones) {
        const distance = center - width / 2 - x;
        if (distance >= 0 && distance <= 0.14 && y > GROUND - height + 0.001) {
          return {key: 'Space', text: 'Jump the fallen stone'};
        }
      }
    }
    return null;
  }

  function draw() {
    const cameraRange = travelEnd() + 0.17 - 1;
    const camera = clamp(x - 0.38, 0, cameraRange);
    const objects = [];
    function object(id, type, center, width, height, extra={}) {
      const sx = center-camera;
      if (sx < -width || sx > 1+width) return;
      objects.push({id,type,x:sx,y:GROUND,w:width,h:height,...extra});
    }
    world().stones.forEach(([c,w,h],i) => object('stone-'+i,'stone',c,w,h));
    const props = {gaia:[.13,.38],sickle:[.10,.27],sky:[.1,.22],wheat:[.14,.32],oracle:[.12,.31],throne:[.14,.37],cave:[.17,.39],looseStone:[.084,.16],king:[.11,.38],boltSeal:[.09,.30],tideSeal:[.13,.27],shadeSeal:[.11,.31],hands:[.17,.44],lots:[.13,.28],gate:[.17,.55]};
    const landmarks = new Map();
    world().beats.forEach((b,i) => {
      const key=b.prop+'-'+b.x;
      if (!landmarks.has(key) || i === beat) landmarks.set(key,{b,i});
    });
    landmarks.forEach(({b,i},id) => {
      const [w,h]=props[b.prop];
      const active = currentBeat()?.x === b.x && currentBeat()?.prop === b.prop;
      if (!active && i < beat && ['sickle','looseStone','boltSeal','tideSeal','shadeSeal'].includes(b.prop)) return;
      object(id,b.prop,b.x,w,h,{active});
    });
    host.onFrame?.({
      player: {x: x - camera, y, facing, moving, airborne: !grounded},
      scroll: camera / cameraRange, progress: journeyProgress(), objects,
      effect: effect && {actor: effect.actor, x: effect.origin - camera, y: effect.elevation - 0.16,
        facing: effect.facing, progress: clamp((clock - effect.start) / 0.56, 0, 1)},
      prompt: nearbyPrompt(), time: clock,
    });
  }

  function tick(now) {
    if (!paused && !document.hidden) {
      accumulated += Math.min(Math.max(0, (now - (lastFrame ?? now)) / 1000), 0.05);
      while (accumulated >= STEP && !paused) {
        accumulated -= STEP;
        step(STEP);
      }
      draw();
    }
    lastFrame = now;
    frameId = window.requestAnimationFrame(tick);
  }

  function pause(value) {
    const requested = Boolean(value);
    if (paused === requested) return;
    paused = requested;
    clearInput();
    lastFrame = null;
    accumulated = 0;
    if (paused) save();
    changed();
    draw();
  }

  function restart() {
    chapter = beat = 0;
    actor = world().cast[0];
    paused = false;
    facing = 1;
    accumulated = 0;
    lastFrame = null;
    placePlayer();
    save();
    changed();
    draw();
  }

  const keyMap = {
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    Space: 'jump', ArrowUp: 'jump', KeyW: 'jump', KeyE: 'interact', KeyF: 'power',
  };

  function keyboard(event) {
    const down = event.type === 'keydown';
    if (paused || event.ctrlKey || event.altKey || event.metaKey ||
        event.target?.closest?.('input, textarea, select, [contenteditable="true"], dialog[open]')) return;
    if (event.code === 'Space' && event.target?.closest?.('button, a[href]')) return;
    const action = keyMap[event.code];
    if (action) {
      event.preventDefault();
      if (!down || !event.repeat) setInput(action, down, event.code);
    } else if (down && !event.repeat && ['Digit1', 'Digit2', 'Digit3'].includes(event.code)) {
      event.preventDefault();
      selectActor(Number(event.code.slice(-1)) - 1);
    }
  }

  function suspendInput() {
    clearInput();
    accumulated = 0;
    lastFrame = null;
    save();
  }

  function start(callbacks = {}) {
    host = callbacks;
    paused = false;
    clock = accumulated = 0;
    lastFrame = null;
    restore();
    changed();
    draw();
    if (frameId !== null) window.cancelAnimationFrame(frameId);
    window.addEventListener('keydown', keyboard);
    window.addEventListener('keyup', keyboard);
    window.addEventListener('blur', suspendInput);
    window.addEventListener('pagehide', suspendInput);
    document.addEventListener('visibilitychange', suspendInput);
    frameId = window.requestAnimationFrame(tick);
  }

  window.KronosGame = Object.freeze({start, pause, setInput, selectActor, restart, getState});
})();
