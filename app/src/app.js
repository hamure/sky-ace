'use strict';

(() => {
  setMode(false);
  const native = window.Capacitor?.isNativePlatform?.()
    ? window.capacitorApp?.App ?? window.Capacitor?.Plugins?.App : null;
  const menu = document.querySelector('#menu .card');
  const header = menu.querySelector('.ttl');
  const launch = $('startBtn');
  const hangar = document.createElement('section');
  hangar.id = 'hangar';
  hangar.innerHTML = `
    <div id="preview">
      <button id="prevPlane" type="button" aria-label="이전 기체">‹</button>
      <button id="nextPlane" type="button" aria-label="다음 기체">›</button>
      <span id="counter" aria-live="polite"></span>
    </div>
    <div id="flight">
      <div class="brief"><b>출격 설정</b><button type="button" id="guide">조작법</button></div>
    </div>`;
  menu.append(hangar);
  header.append($('bestT'), $('rankBtn'), $('medBtn'), $('setBtn'));
  $('preview').prepend($('planes'));
  $('flight').append($('diffRow'), $('rushBtn'), launch);
  $('diffRow').firstElementChild.textContent = '난이도';
  $('rushBtn').textContent = '보스전 바로 시작';
  $('medBtn').textContent = '메달';
  $('rankBtn').textContent = '기록';
  $('rankTabs').classList.add('hidden');
  $('setBody').insertAdjacentHTML('beforebegin',
    '<button id="ppLink" type="button">개인정보처리방침</button>');
  $('guide').onclick = () => $('setBtn').click();
  $('setBody').addEventListener('change', () => mobile.configure());

  SCHEMA.unshift({g:'터치 조작', d:'조이스틱을 기울이면 기수가 그 방향을 바로 향합니다. 살짝 밀면 감속하고 끝까지 밀면 가속합니다. 손을 떼면 방향을 유지합니다. 발사를 길게 누르면 연사하고 특수 버튼으로 기체별 무기를 씁니다. 전차나 트럭으로 격추한 적 전투기는 착지 후 20초 안에 하차해 기체 옆에서 점프하면 탈취할 수 있습니다. 아이템 버튼은 소닉붐과 불릿타임에 사용합니다.', items:[
    {k:'leftHand', l:'왼손으로 발사 · 오른손으로 조종', t:'bool'},
    {k:'autoFire', l:'자동 연사', t:'bool'},
    {k:'padSize', l:'조작 버튼 크기', t:'sel', o:[['small','작게'],['normal','보통'],['large','크게']]}
  ]});
  SCHEMA.find(group => group.g === '불릿타임').d = '적탄을 아슬아슬하게 피하면 게이지가 찹니다. 가득 차면 아이템 버튼을 누르세요.';
  for (const group of SCHEMA) group.items = group.items.filter(it => it.k !== 'keybar');
  UNLOCKS.biplane = '지상에서 적 복엽기를 격추하고 탑승';
  const skyjack = MEDALS.findIndex(m => m.id === 'skyjack');
  if (skyjack >= 0) MEDALS.splice(skyjack, 1);

  // 잠긴 기체도 넘겨 볼 수 있지만 선택과 출격은 해금된 기체만 허용한다.
  let cursor = S.sel;
  function preview(i) {
    cursor = i;
    const p = PLANES[i], locked = isLocked(p);
    for (const card of $('planes').children) {
      card.classList.toggle('current', Number(card.dataset.i) === i);
      card.querySelector('.pcb').ondblclick = null;
    }
    $('counter').textContent = String(i + 1).padStart(2, '0') + ' / ' + String(PLANES.length).padStart(2, '0');
    launch.disabled = locked;
    launch.textContent = locked ? '잠긴 기체' : '출격  ›';
    if (!locked) {
      try { localStorage.setItem('skyace_plane', p.id); } catch {}
    }
  }
  mobile.selection = preview;
  function shift(delta) {
    const i = (cursor + delta + PLANES.length) % PLANES.length;
    if (isLocked(PLANES[i])) preview(i);
    else select(i);
  }
  $('prevPlane').onclick = () => shift(-1);
  $('nextPlane').onclick = () => shift(1);
  let swipe;
  $('preview').addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.target.closest('.skins,#prevPlane,#nextPlane')) return;
    swipe = e;
  });
  $('preview').addEventListener('pointercancel', () => { swipe = null; });
  window.addEventListener('pointerup', e => {
    if (!swipe || e.pointerId !== swipe.pointerId) return;
    const dx = e.clientX - swipe.clientX, dy = e.clientY - swipe.clientY;
    swipe = null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.5) shift(dx < 0 ? 1 : -1);
  });
  let saved;
  try { saved = localStorage.getItem('skyace_plane'); } catch {}
  select(Math.max(0, PLANES.findIndex(p => p.id === saved && !isLocked(p))));
  const closePrivacy = () => {
    if (!$('privacy')) return false;
    $('privacy').remove();
    return true;
  };
  $('ppLink').onclick = () => {
    const d = document.createElement('div');
    d.id = 'privacy';
    d.innerHTML = '<iframe src="privacy.html" title="개인정보처리방침"></iframe><button type="button">닫기</button>';
    d.querySelector('button').onclick = closePrivacy;
    document.body.append(d);
  };
  function back() {
    if (closePrivacy() || closeOverlays()) return;
    if (S.mode === 'play') togglePause();
    else if (S.mode === 'menu') native?.exitApp();
    else toMenu();
  }
  function background() {
    mobile.reset();
    if (S.mode === 'play' && !S.paused) togglePause();
    if (AC?.state === 'running') AC.suspend().catch(() => {});
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) background(); });
  window.addEventListener('pagehide', background);
  window.addEventListener('blur', background);
  window.addEventListener('keydown', e => {
    if (e.code === 'Escape') {
      e.stopImmediatePropagation();
      e.preventDefault();
      back();
    } else if (S.mode === 'menu' && e.code === 'Enter' &&
               (launch.disabled || !$('settings').classList.contains('hidden') || $('privacy'))) {
      e.stopImmediatePropagation();
      e.preventDefault();
    }
  }, true);
  window.appBack = back;
  native?.addListener('backButton', back);
  native?.addListener('appStateChange', state => { if (!state.isActive) background(); });
})();
