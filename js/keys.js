// 스카이 에이스 — 키 설정 (설정 화면에서 바꾸기) + 화면 맨 아래 조작 키 안내
'use strict';
const KEY_SETS=[
  {id:'solo',n:'1인용',acts:[['l','왼쪽 (회전·이동)'],['r','오른쪽'],['u','위 (가속·상승·점프)'],['d','아래 (감속·하강)'],['f','사격'],['s','특수무기 · 탈것 내리기'],['i','아이템 · 불릿타임']]},
  {id:'p1',n:'2인용 1P (조종사)',acts:[['l','왼쪽'],['r','오른쪽'],['u','위'],['d','아래'],['f','사격'],['s','특수무기 · 탈것 내리기'],['i','아이템 · 불릿타임']]},
  {id:'p2',n:'2인용 2P (스틱맨)',acts:[['l2','왼쪽 조준 · 이동'],['r2','오른쪽 조준 · 이동'],['u2','점프 · 뛰어 옮겨 타기'],['d2','꽉 잡기 · 감속'],['f2','사격'],['s2','특수무기 (로컬 대전)']]}];
const KEY_DEF={solo:{l:['ArrowLeft','KeyA'],r:['ArrowRight','KeyD'],u:['ArrowUp','KeyW'],d:['ArrowDown','KeyS'],f:['Space','KeyJ'],s:['ShiftLeft','KeyK'],i:['KeyX','']},
  p1:{l:['KeyA',''],r:['KeyD',''],u:['KeyW',''],d:['KeyS',''],f:['Space','KeyF'],s:['ShiftLeft','KeyG'],i:['KeyQ','']},
  p2:{l2:['ArrowLeft',''],r2:['ArrowRight',''],u2:['ArrowUp',''],d2:['ArrowDown',''],f2:['Enter','ControlRight'],s2:['ShiftRight','Slash']}};
const KEYS=JSON.parse(JSON.stringify(KEY_DEF));
try{const o=JSON.parse(localStorage.getItem('skyace_keys')||'{}');for(const s in KEY_DEF)for(const a in KEY_DEF[s]){const v=o&&o[s]&&o[s][a];if(Array.isArray(v)&&v.length===2&&v.every(x=>typeof x==='string'&&x.length<30))KEYS[s][a]=v;}}catch(e){}
const KM1={},KM2={};
function rebuildKM(){for(const m of [KM1,KM2])for(const k in m)delete m[k];
  for(const a in KEYS.solo)for(const c of KEYS.solo[a])if(c)KM1[c]=a;
  for(const s of ['p1','p2'])for(const a in KEYS[s])for(const c of KEYS[s][a])if(c)KM2[c]=a;}
rebuildKM();
const saveKeys=()=>{try{localStorage.setItem('skyace_keys',JSON.stringify(KEYS));}catch(e){}};
function keyLabel(c){if(!c)return '';const A={ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',Space:'Space',ShiftLeft:'Shift',ShiftRight:'R-Shift',ControlLeft:'Ctrl',ControlRight:'R-Ctrl',AltLeft:'Alt',AltRight:'R-Alt',Enter:'Enter',NumpadEnter:'Num Enter',Slash:'/',Backslash:'\\',Comma:',',Period:'.',Semicolon:';',Quote:"'",BracketLeft:'[',BracketRight:']',Minus:'-',Equal:'=',Backquote:'`',Tab:'Tab',Backspace:'Backspace'};
  return A[c]||c.replace(/^Key/,'').replace(/^Digit/,'').replace(/^Numpad/,'Num ');}
// 지금 모드에서 그 동작의 첫 번째 키 이름
function KN(a){const s=a.endsWith('2')?'p2':((S.two||(S.vs&&S.vs.local))&&!NET.host)?'p1':'solo',v=KEYS[s][a]||[];return keyLabel(v[0]||v[1])||'?';}
const isTouchUI=()=>document.body.classList.contains('touch');

// ---------- 설정 화면: 키 바꾸기 ----------
let keyCap=null;
function buildKeySettings(){const box=document.createElement('div');box.className='sg';box.id='keySet';
  box.innerHTML=`<h3>조작 키</h3><p>칸을 누른 뒤 원하는 키를 누르세요. Esc는 취소, Backspace는 비우기. 같은 모드 안에서 겹치는 키는 서로 바뀝니다.</p>`+
    KEY_SETS.map(set=>`<div class="kgrp"><b>${set.n}</b>${set.acts.map(([a,n])=>`<div class="krow"><span>${n}</span>${[0,1].map(i=>`<button type="button" class="kb" data-s="${set.id}" data-a="${a}" data-i="${i}">${keyLabel(KEYS[set.id][a][i])||'—'}</button>`).join('')}</div>`).join('')}</div>`).join('')+
    `<div class="row"><button type="button" class="go alt" id="keyReset">키 기본값으로</button></div>`;
  $('setBody').appendChild(box);
  box.querySelectorAll('.kb').forEach(b=>b.onclick=()=>{if(keyCap)keyCap.b.classList.remove('cap');keyCap={b,s:b.dataset.s,a:b.dataset.a,i:+b.dataset.i};b.classList.add('cap');b.textContent='키를 누르세요';});
  $('keyReset').onclick=()=>{for(const s in KEY_DEF)for(const a in KEY_DEF[s])KEYS[s][a]=KEY_DEF[s][a].slice();saveKeys();rebuildKM();box.remove();buildKeySettings();};}
addEventListener('keydown',e=>{if(!keyCap)return;e.preventDefault();e.stopImmediatePropagation();const {b,s,a,i}=keyCap;keyCap=null;b.classList.remove('cap');
  if(e.code==='Escape'){b.textContent=keyLabel(KEYS[s][a][i])||'—';return;}
  const code=e.code==='Backspace'?'':e.code;
  if(code){const grp=s==='solo'?['solo']:['p1','p2'],old=KEYS[s][a][i];
    for(const g of grp)for(const x in KEYS[g])for(let j=0;j<2;j++)if(KEYS[g][x][j]===code&&!(g===s&&x===a&&j===i))KEYS[g][x][j]=old; // 겹치면 서로 바꾼다
  }
  KEYS[s][a][i]=code;saveKeys();rebuildKM();for(const k in keys)keys[k]=false;
  const box=$('keySet');if(box){const st=$('setCard').scrollTop;box.remove();buildKeySettings();$('setCard').scrollTop=st;}},true);

// ---------- 화면 맨 아래: 지금 탄 기체에서 쓸 수 있는 키 ----------
let kbTxt='';
function keyHints(){const p=player;if(!p||!p.alive||!SET.keybar||isTouchUI())return '';const L=KN('l')+KN('r'),U=KN('u'),D=KN('d'),F=KN('f'),Sx=KN('s'),I=KN('i'),out=[];
  if(p.kind==='gunner'){out.push(`${L} 이동`,`${U} 점프 (탈것에 닿으면 탑승)`,`${F} 사격`);if(S.item||S.bt>=100)out.push(`${I} 아이템`);}
  else if(p.type==='rover'){out.push(`${L} 이동`);if(p.vt==='tank')out.push(`${U}${D} 포 각도`);out.push(`${F} ${p.spec.wName}`,`${Sx} 내리기`);}
  else if(p.perch)out.push(`${U} 이륙`,`${F} 사격`,`${Sx} ${p.spec.spName}`);
  else{const s=p.spec;out.push(s.level?`${L} 방향 바꾸기`:`${L} 회전`,s.level?`${U}${D} 상승·하강`:`${U}${D} 가속·감속`,`${F} 사격`);if(s.sp!=='none')out.push(`${Sx} ${s.spName}`);out.push(`${I} 아이템·불릿타임`);}
  let t=out.join(' · ');
  const g=gunner;if(S.two&&g&&g.alive&&p!==g){const G2=KN('l2')+KN('r2'),U2=KN('u2'),D2=KN('d2'),F2=KN('f2');let q=[];
    if(g.state==='ride')q=[`${G2} 조준`,`${F2} 사격`,`${D2} 꽉 잡기`,p.type==='rover'?`${U2} 내리기`:`${U2} 적기로 뛰어 옮겨 타기`];
    else if(g.state==='pilot')q=[`${G2} 회전`,`${F2} 사격`,`${U2} 1P에게 돌아가기`];
    else if(g.state==='inside')q=[];else q=['낙하 중 — 1P가 가까이 날아가 구출'];
    if(q.length)t+=`  ┃  2P: ${q.join(' · ')}`;}
  return t;}
function updKeybar(){const t=keyHints(),el=$('keybar');if(t!==kbTxt){kbTxt=t;el.textContent=t;el.classList.toggle('hidden',!t);document.body.classList.toggle('kbar',!!t);}}
