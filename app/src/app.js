// 안드로이드 앱 전용 동작 (웹 게임 코드는 건드리지 않음)
(()=>{
  setMode(false); document.body.classList.add('touch');
  const $id=i=>document.getElementById(i);
  const help=document.createElement('p'); help.id='appHelp';
  help.innerHTML='왼쪽 조이스틱: 회전·가속 · 오른쪽 버튼: 발사 · 특수 · 아이템<br>격추돼도 조종사가 탈출해 땅에서 싸움이 이어져요. <a href="#" id="ppLink">개인정보처리방침</a>';
  $id('keys1').before(help);
  const closePrivacy=()=>{const p=$id('privacy'); if(p){p.remove(); return true;} return false;};
  $id('ppLink').onclick=e=>{e.preventDefault(); const d=document.createElement('div'); d.id='privacy';
    d.innerHTML='<iframe src="privacy.html" title="개인정보처리방침"></iframe><button type="button">닫기</button>';
    d.querySelector('button').onclick=closePrivacy; document.body.appendChild(d);};
  const pauseNow=()=>{ if(S.mode==='play'&&!S.paused) togglePause(); };
  document.addEventListener('visibilitychange',()=>{ if(document.hidden){pauseNow(); if(AC) AC.suspend();} else if(AC&&!S.paused) AC.resume(); });
  const shown=i=>{const e=$id(i); return e&&!e.classList.contains('hidden');};
  const back=()=>{
    if(closePrivacy()) return;
    for(const i of ['settings','medals','rank']) if(shown(i)){ $id(i).classList.add('hidden'); return; }
    if(S.mode==='menu') window.capacitorApp?.App.exitApp();
    else if(S.mode==='play') togglePause();
    else toMenu();
  };
  window.appBack=back;
  window.capacitorApp?.App.addListener('backButton',back);
})();
