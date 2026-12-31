// ---------- 설정 화면 ----------
const xf=v=>Number(v).toFixed(2)+'x',pc=v=>Math.round(v*100)+'%',secf=v=>Number(v).toFixed(1).replace(/\.0$/,'')+'초',mul=v=>'×'+Number(v).toFixed(1);
const SCHEMA=[
 {g:'불릿타임',d:'적탄·미사일을 아슬아슬하게 스치면 게이지가 차고, 가득 차면 X(2인용 1P는 Q)로 발동해요.',items:[
  {k:'btDur',l:'지속 시간',min:2,max:10,step:0.5,f:secf},{k:'btWorld',l:'주변 속도 (적·탄환·폭탄·파티클)',min:0.1,max:1,step:0.05,f:xf},{k:'btSelf',l:'내 속도',min:0.1,max:1,step:0.05,f:xf},{k:'graze',l:'스치기 충전량',min:0.5,max:3,step:0.1,f:mul}]},
 {g:'소닉붐',d:'소닉붐 아이템을 비행 중에 발동하면 음속을 돌파하고 충격파를 남겨요. 돌파 순간 잠깐 슬로모션이 걸려요.',items:[
  {k:'snDur',l:'초음속 지속 시간',min:2,max:10,step:0.5,f:secf},{k:'snMach',l:'초음속 속도 배율',min:1.5,max:3,step:0.1,f:mul},{k:'snSlow',l:'돌파 순간 슬로모션 시간',min:0,max:2,step:0.1,f:secf},
  {k:'snWorld',l:'슬로모션 주변 속도',min:0.1,max:1,step:0.05,f:xf},{k:'snSelf',l:'슬로모션 내 속도',min:0.1,max:1,step:0.05,f:xf},{k:'zoom',l:'줌아웃 연출',t:'bool'}]},
 {g:'게임',items:[{k:'diff',l:'난이도',t:'sel',o:[['easy','쉬움'],['normal','보통'],['hard','어려움']]},{k:'weather',l:'날씨 이벤트',t:'bool'},{k:'bossGap',l:'보스 등장 간격',min:60,max:240,step:30,f:v=>v+'초'},{k:'daynight',l:'낮·밤 주기 (밤엔 시야가 좁아짐)',t:'bool'},{k:'killcam',l:'보스 격파 킬캠 (슬로모션)',t:'bool'},{k:'radio',l:'무전 메시지',t:'bool'},{k:'keybar',l:'화면 아래 조작 키 안내',t:'bool'}]},
 {g:'소리',items:[{k:'music',l:'배경 음악',min:0,max:1,step:0.05,f:pc},{k:'sfx',l:'효과음',min:0,max:1,step:0.05,f:pc},{k:'engine',l:'엔진·바람 소리',min:0,max:1,step:0.05,f:pc}]},
 {g:'화면',items:[{k:'shake',l:'화면 흔들림',min:0,max:1.5,step:0.1,f:pc},{k:'rain',l:'비 가림 정도',min:0,max:1,step:0.1,f:pc},{k:'particles',l:'파티클 양',t:'sel',o:[['low','적게 (가벼움)'],['normal','보통'],['high','많이']]},
  {k:'hq',l:'고해상도 (끄면 더 가벼움)',t:'bool'},{k:'arrows',l:'화면 밖 표시 화살표',t:'bool'},{k:'popups',l:'점수 팝업 글자',t:'bool'}]}];
function setOut(it,v){return it.t==='bool'?(v?'켜짐':'꺼짐'):it.t==='sel'?'':it.f(v);}
function buildSettings(){$('setBody').innerHTML=SCHEMA.map(g=>`<div class="sg"><h3>${g.g}</h3>${g.d?`<p>${g.d}</p>`:''}${g.items.map(it=>{const id='set-'+it.k,v=SET[it.k];
    const ctl=it.t==='bool'?`<input type="checkbox" id="${id}"${v?' checked':''}>`:it.t==='sel'?`<select id="${id}">${it.o.map(([val,lab])=>`<option value="${val}"${val===v?' selected':''}>${lab}</option>`).join('')}</select>`:`<input type="range" id="${id}" min="${it.min}" max="${it.max}" step="${it.step}" value="${v}">`;
    return `<div class="sr"><label for="${id}">${it.l}</label>${ctl}<output id="${id}-o">${setOut(it,v)}</output></div>`;}).join('')}</div>`).join('');
  for(const g of SCHEMA)for(const it of g.items){const el=$('set-'+it.k);el.addEventListener('input',()=>{const v=it.t==='bool'?el.checked:it.t==='sel'?el.value:parseFloat(el.value);SET[it.k]=v;$('set-'+it.k+'-o').textContent=setOut(it,v);applySet(it.k);});}}
function applySet(k){saveSet();applyVol();if(k==='radio'&&!SET.radio)radioReset();if(k==='killcam'&&!SET.killcam)endKillcam();if(k==='diff')showDiff();if(k==='hq'){fabric.devicePixelRatio=SET.hq?Math.min(window.devicePixelRatio||1,1.5):1;canvas.setDimensions({width:viewW,height:viewH});render();}if(k==='zoom'&&!SET.zoom)zoomTo(1);}
function openSettings(){buildSettings();buildKeySettings();$('settings').classList.remove('hidden');$('setCard').scrollTop=0;$('setClose').focus({preventScroll:true});}
function closeOverlays(){let c=false;for(const id of ['settings','rank','medals','net'])if(!$(id).classList.contains('hidden')){$(id).classList.add('hidden');c=true;}return c;}
function showDiff(){document.querySelectorAll('#diffRow .md').forEach(b=>b.classList.toggle('on',b.dataset.d===SET.diff));$('diffNote').textContent=DF().note;}
document.querySelectorAll('#diffRow .md').forEach(b=>b.onclick=()=>{SET.diff=b.dataset.d;saveSet();showDiff();});
$('setBtn').onclick=openSettings;$('pSetBtn').onclick=openSettings;$('setClose').onclick=()=>$('settings').classList.add('hidden');
$('setReset').onclick=()=>{Object.assign(SET,SET_DEF);saveSet();applyVol();showDiff();buildSettings();buildKeySettings();applySet('hq');};

