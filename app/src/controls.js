'use strict';

// 각 조작 영역은 처음 누른 손가락 하나만 추적한다.
const mobile = (() => {
  const held = new Map();
  let stickRect, previous, fireTap = false, specialTap = false;
  const playing = () => S.mode === 'play' && !S.paused && !document.hidden;

  function reset() {
    for (const [el, id] of held) {
      if (el.hasPointerCapture(id)) el.releasePointerCapture(id);
      el.classList.remove('held');
    }
    held.clear();
    $('knob').style.transform = '';
    Object.assign(touch, { x:0, y:0, fire:false, sp:false, it:false });
    for (const map of [keys, press]) for (const k in map) map[k] = false;
    fireTap = specialTap = false;
    previous = null;
  }

  function steer(e) {
    const r = stickRect, radius = r.width * 0.36;
    const dx = e.clientX - r.left - r.width / 2;
    const dy = e.clientY - r.top - r.height / 2;
    const distance = Math.hypot(dx, dy);
    const strength = clamp((distance / radius - 0.12) / 0.88, 0, 1);
    const scale = strength / (distance || 1);
    touch.x = dx * scale;
    touch.y = dy * scale;
    $('knob').style.transform = 'translate(' + touch.x*radius + 'px,' + touch.y*radius + 'px)';
  }

  function aim(plane, input) {
    const magnitude = Math.hypot(input.tx, input.ty);
    if (magnitude > 0) {
      plane.angle = Math.atan2(input.ty, input.tx);
      plane.face = Math.cos(plane.angle) < 0 ? -1 : 1;
      return true;
    }
    // 스틱을 놓으면 수송기도 마지막 방향을 유지한다.
    return !(input.l || input.r || input.u || input.d);
  }

  function throttle(input) {
    const reach = Math.hypot(input.tx, input.ty);
    if (reach === 0) return 0;
    return reach > 0.8 ? 1 : reach < 0.35 ? -1 : 0;
  }

  function bind(id) {
    const el = $(id);
    el.addEventListener('pointerdown', e => {
      if (!playing() || held.has(el) || e.button !== 0) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      held.set(el, e.pointerId);
      el.classList.add('held');
      if (id === 'stick') {
        stickRect = el.getBoundingClientRect();
        steer(e);
      } else if (id === 'tFire') fireTap = true;
      else if (id === 'tItem') press.i = true;
      else if (player?.kind === 'gunner') press.u = true;
      else if (player?.type === 'rover') press.s = true;
      else specialTap = true;
    });
    if (id === 'stick') el.addEventListener('pointermove', e => {
      if (held.get(el) === e.pointerId) steer(e);
    });
    for (const event of ['pointerup','pointercancel','lostpointercapture']) {
      el.addEventListener(event, e => {
        if (held.get(el) !== e.pointerId) return;
        held.delete(el);
        el.classList.remove('held');
        if (id === 'stick') {
          touch.x = touch.y = 0;
          $('knob').style.transform = '';
        }
        if (event !== 'pointerup') {
          if (id === 'tFire') fireTap = false;
          if (id === 'tItem') press.i = false;
          if (id === 'tSp') specialTap = press.s = press.u = false;
        }
      });
    }
  }

  // 한 프레임보다 짧은 탭도 한 번 반영한다. 탈것이 바뀌면 이전 입력을 버린다.
  function tick() {
    if (previous && previous !== player) reset();
    previous = player;
    touch.fire = SET.autoFire || fireTap || held.has($('tFire'));
    touch.sp = player instanceof Player && (specialTap || held.has($('tSp')));
    fireTap = specialTap = false;
  }

  function hud() {
    if (!player) return;
    const plane = player instanceof Player;
    const ready = plane && player.spec.sp !== 'none' && player.spCD <= 0;
    const special = $('tSp'), item = $('tItem');
    const title = player.kind === 'gunner' ? '점프' : player.type === 'rover' ? '하차' :
      player.spCD > 0 ? Math.ceil(player.spCD / 60) + '초' : '특수';
    if (special.textContent !== title) special.textContent = title;
    special.classList.toggle('ready', ready);
    const sonic = S.item === 'sonic' && plane && !player.sonic;
    const bullet = S.bt >= 100 && S.btT <= 0;
    const label = sonic ? '소닉붐' : bullet ? '불릿타임' : '아이템';
    if (item.textContent !== label) item.textContent = label;
    item.classList.toggle('ready', sonic || bullet);
  }

  function configure() {
    document.body.classList.toggle('leftHand', SET.leftHand);
    document.body.dataset.pad = SET.padSize;
    $('tFire').textContent = SET.autoFire ? '자동' : '발사';
    $('tFire').classList.toggle('auto', SET.autoFire);
  }

  function resize() {
    reset();
    // 휴대폰의 짧은 세로 폭 때문에 적이 너무 늦게 나타나지 않도록 시야를 확보한다.
    const scale = clamp(540 / Math.max(1, innerHeight), 1, 1.7);
    viewW = Math.round(innerWidth * scale);
    viewH = Math.round(innerHeight * scale);
    canvas.setDimensions({ width:viewW, height:viewH });
    initFx();
    if (S.paused) render();
  }

  function init() {
    document.body.classList.add('touch');
    for (const id of ['stick','tFire','tSp','tItem']) bind(id);
    configure();
    resize();
    addEventListener('resize', resize);
  }
  return { aim, throttle, init, reset, configure, hud, tick };
})();
