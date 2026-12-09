// 스카이 에이스 — 판마다 임무 3개, 메달(업적), 해금 기체, 누적 점수 스킨 (이 기기에 저장)
'use strict';
const PROG_KEY='skyace_prog';
const Prog=(()=>{const d={medals:{},total:0,runs:0,gold:0,bosses:[],unlock:{},skin:{}};
  try{const o=JSON.parse(localStorage.getItem(PROG_KEY)||'{}');for(const k in d)if(o&&k in o&&typeof o[k]===typeof d[k]&&Array.isArray(o[k])===Array.isArray(d[k]))d[k]=o[k];}catch(e){}return d;})();
const saveProg=()=>{try{localStorage.setItem(PROG_KEY,JSON.stringify(Prog));}catch(e){}};

// ---------- 메달 ----------
const MEDALS=[
 {id:'first',n:'첫 출격',d:'처음으로 출격하기'},
 {id:'kill1',n:'첫 격추',d:'적을 처음으로 격추하기'},
 {id:'boss',n:'보스 사냥꾼',d:'거대 보스기 격파'},
 {id:'boss3',n:'하늘의 지배자',d:'보스 3종을 모두 격파 (누적)'},
 {id:'combo10',n:'연속 사격',d:'한 판에 10 콤보'},
 {id:'combo25',n:'무쌍',d:'한 판에 25 콤보'},
 {id:'gold',n:'황금 사냥꾼',d:'황금 전투기나 황금 기구 격추'},
 {id:'graze50',n:'종이 한 장 차이',d:'한 판에 적탄 스치기 50번'},
 {id:'sonic',n:'음속 돌파',d:'소닉붐 발동'},
 {id:'dock',n:'공중 급유',d:'급유기와 도킹'},
 {id:'perch',n:'무임승차',d:'충격파로 기절한 적기 위에 올라타기'},
 {id:'tank',n:'전차 도둑',d:'적 전차 탈취'},
 {id:'skyjack',n:'공중 납치',d:'2인용: 스틱맨이 적기로 뛰어 옮겨 타기'},
 {id:'chain',n:'연쇄 폭발',d:'연료탱크를 3개 이상 연달아 터뜨리기'},
 {id:'owl',n:'올빼미',d:'밤이 시작될 때부터 새벽까지 버티기'},
 {id:'mission',n:'임무 완수',d:'한 판에 임무 3개 모두 완료'},
 {id:'score100k',n:'10만 점',d:'한 판에 100,000점'},
 {id:'total500k',n:'베테랑',d:'누적 500,000점'},
];
function medal(id){if(S.mode!=='play'||S.vs||Prog.medals[id])return;const m=MEDALS.find(q=>q.id===id);if(!m)return;Prog.medals[id]=Date.now();saveProg();S.newMedals.push(id);
  setTimeout(()=>{toast(`메달 획득 — ${m.n}`,'medal');sfx('medal');},300);}

// ---------- 해금 기체 · 스킨 ----------
const UNLOCKS={biplane:'적 복엽기를 탈취해서 날기 (육지전에서 스틱맨이 격추한 적기, 또는 2인용 공중 탈취)',shark:'적 단엽기를 탈취해서 날기',goldrush:'황금 표적 5개 격추 (누적)'};
const isLocked=p=>!!p.lock&&!Prog.unlock[p.lock];
function unlockPlane(id){if(Prog.unlock[id])return;Prog.unlock[id]=Date.now();saveProg();const p=PLANES.find(q=>q.lock===id);
  if(p&&S.mode==='play')setTimeout(()=>toast(`새 기체 해금 — ${p.name} (메뉴에서 고를 수 있어요)`,'medal'),600);S.newUnlocks=(S.newUnlocks||[]).concat(id);}
const SKINS=[{id:'base',n:'기본',need:0},{id:'desert',n:'사막',need:30000,c:['#5e4a28','#e6cf98']},{id:'night',n:'야간',need:80000,c:['#101218','#56607a']},
  {id:'crimson',n:'진홍',need:150000,c:['#4a0a0e','#ec5a44']},{id:'arctic',n:'설원',need:250000,c:['#7d8a98','#f6f9fc']},{id:'gold',n:'황금',need:400000,c:['#6e4f06','#ffe27a']}];
const skinOpen=k=>Prog.total>=k.need;
function skinMap(paint,c){const ls=paint.map(p=>lum(hex2rgb(p))),lo=Math.min(...ls),hi=Math.max(...ls),d=hex2rgb(c[0]),l=hex2rgb(c[1]),m={};
  paint.forEach((p,i)=>{const t=hi>lo?0.18+0.72*(ls[i]-lo)/(hi-lo):0.6;m[p.toLowerCase()]=rgb(mixC(d,l,t));});return m;}
function applySkin(o,spec,id){id=id||Prog.skin[spec.id];const k=SKINS.find(q=>q.id===id);if(!k||!k.c||!spec.paint||!skinOpen(k))return o;return recolor(o,skinMap(spec.paint,k.c));}

// ---------- 임무: 판마다 3개를 뽑는다. 완료하면 보너스 점수 + 아이템 ----------
const MISSIONS=[
 {k:'fighters',n:'전투기 격추',t:15},{k:'big',n:'수송기·폭격기 격추',t:2},{k:'combo',n:'콤보 달성',t:10},{k:'graze',n:'적탄 스치기',t:25},
 {k:'flak',n:'대공포 파괴',t:3},{k:'vehicles',n:'전차·트럭 파괴',t:5},{k:'gold',n:'황금 표적 격추',t:1},{k:'props',n:'연료탱크·풍차·사일로 파괴',t:4},
 {k:'parts',n:'보스 부품 파괴',t:4},{k:'survive',n:'생존 (분)',t:3},{k:'btKills',n:'불릿타임 중 격추',t:5},{k:'troopers',n:'낙하산병 격추',t:6},
 {k:'lights',n:'서치라이트 파괴',t:2,night:true},{k:'docks',n:'공중 급유',t:1},{k:'wake',n:'충격파로 기절시킨 적 격추',t:2}];
function pickMissions(){const pool=MISSIONS.filter(m=>!m.night||SET.daynight).slice();for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
  S.ms=pool.slice(0,3).map(m=>({k:m.k,n:m.n,t:m.t,v:0,done:false}));msHtml='';}
function msCheck(k){const v=S.st[k]||0;for(const m of S.ms){if(m.k!==k||m.done)continue;m.v=Math.min(m.t,v);if(v>=m.t){m.done=true;missionDone(m);}}}
function missionDone(m){const sc=Math.round(1500*DF().score);S.score+=sc;toast(`임무 완료 — ${m.n} · 보너스 +${sc}`,'medal');sfx('medal');
  radio('hq',pick(['임무 완료 확인. 보너스 지급한다.','좋아, 목표 하나 해결했다.']),null,0,1);
  if(player&&player.alive){const q=Math.random();addEnt(new Item(player.x+(player.vx||0)*30,player.y-60,q<0.5?'energy':q<0.75?'bullet':'sonic'));}
  if(S.ms.every(q=>q.done)){const b=Math.round(3000*DF().score);S.score+=b;setTimeout(()=>{toast(`임무 3개 모두 완료! 추가 보너스 +${b}`,'medal');callout('임무 완수!','#7dff9a');},700);medal('mission');}}
function stat(k,n=1){if(S.mode!=='play'||S.vs)return;S.st[k]=(S.st[k]||0)+n;msCheck(k);if(k==='graze'&&S.st.graze>=50)medal('graze50');}
function statMax(k,v){if(S.mode!=='play')return;if(v>(S.st[k]||0)){S.st[k]=v;msCheck(k);}}
function onKill(e){if(S.mode!=='play')return;medal('kill1');const t=e.type;
  stat(t==='fighter'?'fighters':t==='transport'||t==='bomber'?'big':t==='flak'?'flak':t==='vehicle'?'vehicles':t==='trooper'?'troopers':t==='searchlight'?'lights':t==='prop'?'props':'other');
  if(S.btT>0)stat('btKills');if(e.stun)stat('wake');}
let msHtml='';
function updMissions(){const h=S.ms.map(m=>`<li class="${m.done?'ok':''}"><span>${m.n}</span><b>${m.done?'완료':`${m.v}/${m.t}`}</b></li>`).join('');
  if(h!==msHtml){msHtml=h;$('msList').innerHTML=h;$('pMs').innerHTML=h;}}
// 판이 끝나면 누적 점수를 더하고 새로 열린 스킨을 알려 준다
function commitRun(){const before=Prog.total;Prog.total+=S.score;Prog.runs++;saveProg();
  if(Prog.total>=500000&&!Prog.medals.total500k){Prog.medals.total500k=Date.now();S.newMedals.push('total500k');saveProg();}
  return SKINS.filter(k=>k.need>before&&k.need<=Prog.total);}

// ---------- 메달·해금 화면 ----------
function showMedals(){const got=MEDALS.filter(m=>Prog.medals[m.id]).length;
  const nx=SKINS.find(k=>!skinOpen(k));
  $('medBody').innerHTML=`<p class="lead">메달 ${got} / ${MEDALS.length} · 누적 점수 ${Prog.total.toLocaleString()} · 출격 ${Prog.runs}회 · 황금 표적 ${Prog.gold||0}개${nx?` · 다음 스킨 「${nx.n}」까지 ${(nx.need-Prog.total).toLocaleString()}점`:' · 모든 스킨 해금!'}</p>
  <h3 class="sh">메달</h3><div class="medals">${MEDALS.map(m=>{const t=Prog.medals[m.id];return `<div class="med${t?' on':''}"><i aria-hidden="true">${t?'★':'☆'}</i><b>${m.n}</b><small>${m.d}</small></div>`;}).join('')}</div>
  <h3 class="sh">해금 기체</h3><div class="medals">${PLANES.filter(p=>p.lock).map(p=>`<div class="med${isLocked(p)?'':' on'}"><i aria-hidden="true">${isLocked(p)?'잠김':'해금'}</i><b>${p.name}</b><small>${UNLOCKS[p.lock]}</small></div>`).join('')}</div>
  <h3 class="sh">스킨 (누적 점수로 해금 · 기체 카드 아래에서 고르기)</h3><div class="medals">${SKINS.map(k=>`<div class="med${skinOpen(k)?' on':''}"><i class="swb" style="${swStyle(k)}"></i><b>${k.n}</b><small>${k.need?`누적 ${k.need.toLocaleString()}점`:'처음부터'}</small></div>`).join('')}</div>`;
  $('medals').classList.remove('hidden');$('medCard').scrollTop=0;$('medClose').focus({preventScroll:true});}
const swStyle=k=>k.c?`background:linear-gradient(135deg,${k.c[0]} 0 50%,${k.c[1]} 50% 100%)`:'background:linear-gradient(135deg,#3d7fd6 0 50%,#cdd8e4 50% 100%)';
