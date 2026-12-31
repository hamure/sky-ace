// 스카이 에이스 — 메뉴, 게임 흐름, 메인 루프, 설정 화면, 랭킹, 입력, 시작
'use strict';
// ---------- menu ----------
const cardCv={};
function drawCard(i){const p=PLANES[i],sc=cardCv[i];if(!sc)return;sc.clear();const g=applySkin(p.build(),p);g.set({left:110,top:52,scaleX:p.card||1.85,scaleY:p.card||1.85,opacity:isLocked(p)?0.35:1});sc.add(g);sc.renderAll();}
function buildMenu(){const wrap=$('planes');for(const k in cardCv){try{cardCv[k].dispose();}catch(e){}delete cardCv[k];}
  wrap.innerHTML=PLANES.map((p,i)=>{const lk=isLocked(p),cur=Prog.skin[p.id]||'base';return `<div class="pc${lk?' lock':''}" id="plane-${p.id}" data-i="${i}"><button class="pcb" type="button"${lk?' aria-disabled="true"':''}><canvas width="220" height="100"></canvas><div class="pn disp">${p.name}${lk?' <small>잠김</small>':''}</div><div class="pr">${lk?'해금 조건: '+UNLOCKS[p.lock]:p.role}</div>
    <div class="st">${['내구도','속도','선회','화력'].map((l,k)=>`<span>${l}</span><b>${[0,1,2,3,4].map(j=>`<i class="${j<p.st[k]?'f':''}"></i>`).join('')}</b>`).join('')}</div>
    <div class="psp"><em>${p.spName}</em> · ${p.spDesc}</div></button>
    ${lk?'':`<div class="skins" role="group" aria-label="${p.name} 스킨">${SKINS.map(k=>`<button type="button" class="sw${k.id===cur?' on':''}" data-s="${k.id}" style="${swStyle(k)}" title="${k.n}${skinOpen(k)?'':` · 누적 ${k.need.toLocaleString()}점에 해금`}" aria-label="${k.n} 스킨${skinOpen(k)?'':' (잠김)'}"${skinOpen(k)?'':' disabled'}></button>`).join('')}</div>`}</div>`;}).join('');
  wrap.querySelectorAll('.pc').forEach(b=>{const i=+b.dataset.i,p=PLANES[i],bt=b.querySelector('.pcb');
    bt.onclick=()=>{if(isLocked(p)){toast2(`잠긴 기체 — ${UNLOCKS[p.lock]}`);return;}select(i);};bt.ondblclick=()=>{if(isLocked(p))return;select(i);startGame();};
    b.querySelectorAll('.sw').forEach(w=>w.onclick=()=>{Prog.skin[p.id]=w.dataset.s;saveProg();b.querySelectorAll('.sw').forEach(q=>q.classList.toggle('on',q===w));drawCard(i);select(i);});
    cardCv[i]=new fabric.StaticCanvas(b.querySelector('canvas'),{renderOnAddRemove:false,enableRetinaScaling:true});drawCard(i);});
  if(!PLANES[S.sel]||isLocked(PLANES[S.sel]))S.sel=0;select(S.sel);}
// 로컬 대전 (한 컴퓨터 2분할)
S.lmode=null;S.ltarget=5;S.llimit=180;S.sel2=1;S.litems=true;
function lvsUI(){const m=S.lmode;$('modeDuel').classList.toggle('on',m==='duel');$('modeRace').classList.toggle('on',m==='race');$('modeArena').classList.toggle('on',m==='arena');
  $('lItems').classList.toggle('on',S.litems);$('lItems').textContent=S.litems?'아이템 켬':'아이템 끔';$('lItems').setAttribute('aria-pressed',String(S.litems));$('lvsOpt').classList.toggle('hidden',!m);
  if(m){$('mode1').classList.remove('on');$('mode2').classList.remove('on');$('keys1').classList.add('hidden');$('keys2').classList.remove('hidden');}
  if(!m)return;const tg=m!=='race';$('lvsT1').textContent=tg?'먼저':'제한 시간';const vals=tg?[2,5,10]:[120,180,300,600],cur=tg?S.ltarget:S.llimit;
  $('lvsVals').innerHTML=vals.map(v=>`<button type="button" class="md${v===cur?' on':''}" data-v="${v}">${tg?v+(m==='arena'?'점':'번'):v/60+'분'}</button>`).join('')+(tg?`<span class="note"> ${m==='arena'?'먼저 얻으면 승리':'격추하면 승리'}</span>`:'');
  $('lvsVals').querySelectorAll('.md').forEach(b=>b.onclick=()=>{if(tg)S.ltarget=+b.dataset.v;else S.llimit=+b.dataset.v;lvsUI();});
  $('lvsNote').textContent=(m==='arena'?'한 화면(모니터 크기)에서 싸워요 · 좌우 끝은 반대쪽으로 이어지고 위는 유리벽 · 비행기 절반 크기 · 격추되면 조종사가 내려와 탈것 탈취 가능 · 상대의 비행기·탈것·조종사를 쓰러뜨리면 1점':'화면이 좌우 2개로 나뉘어요')+' · 1P: A·D·W·S + Space·Shift / 2P: 방향키 + Enter·오른쪽 Shift';
  const sel=$('p2Plane');sel.innerHTML=PLANES.map((p,i)=>isLocked(p)?'':`<option value="${i}"${i===S.sel2?' selected':''}>${p.name}</option>`).join('');if(isLocked(PLANES[S.sel2])){S.sel2=0;sel.value='0';}}
function setLMode(m){if(NET.host||NET.guest){toast2('온라인 방에 있는 동안에는 로컬 대전을 고를 수 없어요');return;}S.two=false;document.body.classList.remove('two');S.lmode=m;lvsUI();}
function toast2(t){$('loadMsg').textContent=t;clearTimeout(toast2.t);toast2.t=setTimeout(()=>{$('loadMsg').textContent=LEAD;},3500);}
const LEAD=$('loadMsg').textContent;
function stepSel(d){const n=PLANES.length;let i=S.sel;for(let k=0;k<n;k++){i=(i+d+n)%n;if(!isLocked(PLANES[i]))break;}select(i);}
function setMode(two){if(NET.host)two=NET.mode==='coop';S.lmode=null;lvsUI();S.two=two;document.body.classList.toggle('two',two);$('mode1').classList.toggle('on',!two);$('mode2').classList.toggle('on',two);$('keys1').classList.toggle('hidden',two);$('keys2').classList.toggle('hidden',!two);try{localStorage.setItem('skyace_two',two?'1':'0');}catch(e){}}
function loadTwo(){try{return localStorage.getItem('skyace_two')==='1';}catch(e){return false;}}
function select(i){S.sel=i;document.querySelectorAll('.pc').forEach((b,k)=>b.classList.toggle('on',k===i));}
function loadBest(){try{return +(localStorage.getItem('skyace_best')||0);}catch(e){return 0;}}
function saveBest(){try{localStorage.setItem('skyace_best',String(S.best));}catch(e){}}

