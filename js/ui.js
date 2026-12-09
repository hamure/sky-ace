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

// ---------- game flow ----------
function clearWorld(){for(const e of ents)e.dead=true;for(const p of parts)killObj(p.o);for(const t of texts)killObj(t.o);parts=[];texts=[];hitQ.length=0;reap();debrisN=0;gunner=null;pilot=null;}
function startGame(){arenaOff();if(NET.host&&NET.mode!=='coop'&&!NET.ok){toast2('상대(2P)가 방에 들어와야 대전을 시작할 수 있어요');$('resBox')&&S.mode==='over'&&($('saveMsg').textContent='상대가 연결돼 있지 않아요');return;}
  initAudio();clearWorld();
  Object.assign(S,{mode:'play',paused:false,time:0,score:0,kills:0,level:1,weather:null,wT:0,lightT:0,flash:0,bolt:null,over:0,hurt:0,rescues:0,boss:null,bossIdx:0,bossWarn:0,bossKills:0,nextBoss:S.rush?6:SET.bossGap,bt:0,btReady:false,btT:0,snSlow:0,item:null,groundWar:false,hijacks:0,reorder:false,gwT:0,killCnt:0,combo:0,comboT:0,maxCombo:0,tod:0.03,night:0,nightStart:null,spot:0,st:{},newMedals:[],newUnlocks:[],chainN:0,chainF:-999,skyjacks:0,perchTip:false});endKillcam();for(const k in press)press[k]=false;for(const k in keys)keys[k]=false;Object.assign(mouse,{on:false,l:false,r:false});
  Object.assign(SP,{fighter:90,transport:900,bomber:1500,flak:1100,vehicle:120,gold:randi(1500,2400),tanker:3600,light:0});resetProps();pickMissions();radioReset();
  if(S.vs&&S.vs.split)vsSplitDims(false);S.vs=null;document.body.classList.remove('vs','vsl','vsnet','vsa');if(NET.host&&NET.mode!=='coop')vsPre();else if(!NET.host&&!NET.guest&&S.lmode)vsPre(true);
  player=addEnt(new Player(PLANES[S.sel]));S.lastPlane=player.spec.name;engineOn();zoomTo(1);gunner=addEnt(new Gunner(player,!S.two));pilot=player;$('gwBanner').classList.add('hidden');$('hP2').classList.toggle('hidden',!S.two);$('bossHud').classList.add('hidden');$('bossWarn').classList.add('hidden');document.body.classList.remove('bossOn');camX=player.x-viewW/2;camY=Math.min(player.y-viewH/2,140-viewH);
  if(S.vs)vsInit();
  $('menu').classList.add('hidden');$('over').classList.add('hidden');$('pause').classList.add('hidden');hud.classList.remove('hidden');document.body.classList.add('playing');
  musicStart();medal('first');radio('hq',pick(['이륙 확인. 행운을 빈다, 에이스.','관제 이글아이, 하늘은 맑다. 사냥 시작!']),null,0,1);setTimeout(()=>{if(S.mode==='play'&&S.ms.length&&!S.vs)toast('이번 판 임무: '+S.ms.map(m=>m.n).join(' · '));},2600);
  $('hName').textContent=player.spec.name;$('toasts').innerHTML='';if(!S.vs)toast(S.two?`${player.spec.name} 출격! 1P는 A·D 회전, 2P는 ←→ 조준 + Enter 사격`:`${player.spec.name} 출격! ←→ 회전, ↑↓ 속도, Space 사격`);updHud();
}
function gameOver(){statMax('survive',Math.floor(S.time/60));if(S.score>=100000)medal('score100k');S.mode='over';engineOff();musicStop();endKillcam();zoomTo(1);radioReset();const ns=commitRun();hud.classList.add('hidden');document.body.classList.remove('playing');const nb=S.score>S.best;if(nb){S.best=S.score;saveBest();}
  $('resBox').innerHTML=[['점수',S.score.toLocaleString()],[nb?'최고 점수 · 신기록!':'최고 점수',S.best.toLocaleString()],['격추',S.kills],['생존 시간',fmtT(S.time)],['웨이브',S.level],['보스 격파',S.bossKills],['탈취',S.hijacks],...(S.two?[['사수 구출',S.rescues],['공중 탈취',S.skyjacks]]:[]),['최대 콤보',S.maxCombo],['임무',`${S.ms.filter(m=>m.done).length} / ${S.ms.length}`]].map(([a,b])=>`<div><small>${a}</small><b>${b}</b></div>`).join('')
    +((S.newMedals.length||ns.length||S.newUnlocks.length)?`<div class="newp"><small>이번 판에 얻은 것</small>${S.newMedals.map(id=>`<span class="tag">메달 · ${MEDALS.find(m=>m.id===id).n}</span>`).join('')}${S.newUnlocks.map(id=>`<span class="tag">기체 · ${PLANES.find(p=>p.lock===id).name}</span>`).join('')}${ns.map(k=>`<span class="tag">스킨 · ${k.n}</span>`).join('')}</div>`:'');
  $('saveRow').classList.toggle('hidden',S.score<=0);$('saveMsg').textContent='';$('saveBtn').disabled=false;let nm='';try{nm=localStorage.getItem('skyace_name')||'';}catch(e){}$('rankName').value=nm;
  $('over').classList.remove('hidden');(S.score>0?$('rankName'):$('againBtn')).focus();}
function toMenu(){if(S.vs&&S.vs.split)vsSplitDims(false);arenaOff();document.body.classList.remove('paused','vs','vsl','vsnet','vsa');S.vs=null;NET.rival=null;engineOff();musicStop();endKillcam();radioReset();zoomTo(1);clearWorld();player=null;S.mode='menu';S.paused=false;S.weather=null;['over','pause'].forEach(id=>$(id).classList.add('hidden'));hud.classList.add('hidden');document.body.classList.remove('playing');$('menu').classList.remove('hidden');$('bestT').textContent=`최고 점수 ${S.best.toLocaleString()}`;buildMenu();}
function togglePause(){if(S.mode!=='play')return;S.paused=!S.paused;document.body.classList.toggle('paused',S.paused);if(AC){try{S.paused?AC.suspend():AC.resume();}catch(e){}}$('pause').classList.toggle('hidden',!S.paused);if(!S.paused)last=performance.now();}

// ---------- main loop ----------
function updCamera(){if(S.vs&&(S.vs.split||S.vs.arena)&&S.mode==='play')return; /* 2분할 카메라는 vsStep에서 */
  const kb=S.kc&&S.kc.b&&!S.kc.b.dead?S.kc.b:null;
  const f=kb?{x:kb.x,y:kb.y,vx:0,vy:0}:player&&(player.alive?player:(player.wreck&&!player.wreck.dead?player.wreck:null));
  if(f){const vx=f.vx??0,vy=f.vy??0;camX+=(f.x+vx*25-viewW/2-camX)*0.09;camY+=(f.y+vy*18-viewH/2-camY)*0.09;}
  camY=Math.min(camY,140-viewH);shake*=0.88;if(shake<0.2)shake=0;}
function step(){
  frame++;
  if(S.mode==='menu'){camX+=1.4;camY+=((-560+Math.sin(frame*0.005)*220)-viewH/2-camY)*0.02;camY=Math.min(camY,140-viewH);updChunks();decoSmoke();updParts();reap();return;}
  if(S.mode==='play'){S.time+=1/60;if(S.vs)vsStep();else if(player.alive)spawner();if(took('i'))useItem();kcStep();todStep();radioStep();musicTick();if(S.spot>0)S.spot--;
    if(frame%60===0){statMax('survive',Math.floor(S.time/60));if(S.score>=100000)medal('score100k');}}
  if(S.btT>0){S.btT--;if(S.btT<=0){S.btT=0;sfx('btOff');toast('불릿타임 종료');}}
  if(S.snSlow>0)S.snSlow--;
  const tsc=timeScales();TS=tsc[0];MS=tsc[1];
  weatherStep();comboStep();
  const vsw=S.vs&&S.vs.mode==='race',vsp=player;
  for(let i=0,n=ents.length;i<n;i++){const e=ents[i];if(!e.dead){DT=e.mine?MS:TS;OWNER=e.kind==='player'?e:(e.owner||null);if(vsw&&e.kind==='enemy'){player=vsNear(e);e.update();player=vsp;}else e.update();}}DT=1;OWNER=null;if(ARENA&&S.mode==='play')arenaWrap();
  if(S.reorder){S.reorder=false;const gi=ents.indexOf(gunner);if(gi>=0){ents.splice(gi,1);ents.push(gunner);}}
  for(const e of ents){if(!e.body||e.dead)continue;if(e.kinematic){Body.setPosition(e.body,{x:e.x+(e.box||0),y:e.y+(e.boy||0)});if(!e.noRot)Body.setAngle(e.body,e.angle);}else{e.body.timeScale=e.mine?MS:TS;if(e.gScale)e.body.force.y+=e.body.mass*G*e.gScale;}}
  Engine.update(engine,STEP);
  for(const e of ents)if(e.body&&!e.kinematic&&!e.dead){e.x=e.body.position.x;e.y=e.body.position.y;e.angle=e.body.angle;}
  processHits();updParts();updTexts();decoSmoke();fxStep();reap();updCamera();updChunks();
  if(frame%3===0)engineUpd();
  if(S.over>0&&--S.over===0)gameOver();
  if(S.gwT>0&&--S.gwT===0)$('gwBanner').classList.add('hidden');
  for(const k in press)press[k]=false;
}
const vpt=canvas.viewportTransform;
function render(){
  for(const e of ents){const o=e.obj;if(!o)continue;const vis=onScreen(e.x,e.y,e.cull||120);o.visible=vis;if(e.extra)for(const [x] of e.extra)x.visible=vis;if(vis)e.sync();}
  updBackground();
  if(S.vs)shake=0; /* 대전: 화면 흔들림 없음 */const sh=shake*SET.shake;vpt[4]=-camX+(sh?rand(-sh,sh):0);vpt[5]=-camY+(sh?rand(-sh,sh):0);
  if(needSort){canvas._objects.sort((a,b)=>a.z-b.z);needSort=false;}
  canvas.renderAll();
  if(frame%4===0&&S.mode==='play')updHud();
}
let last=performance.now(),acc=0;
function loop(now){requestAnimationFrame(loop);if(NET.guest)return;let dt=now-last;last=now;if(dt>100)dt=100;
  if(S.paused)return;acc+=dt;let n=0;while(acc>=STEP&&n<4){step();acc-=STEP;n++;}if(n===4)acc=0;if(n){if(S.vs&&S.mode==='play'&&S.vs.split)vsRenderSplit();else if(S.vs&&S.mode==='play'&&NET.host)vsRender();else render();netFrame();}}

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

// ---------- 랭킹 (지금은 이 기기에 저장 · 나중에 DB로 바꿀 때 Records만 교체) ----------
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const Records={key:'skyace_records',
  async list(){try{const a=JSON.parse(localStorage.getItem(this.key)||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}},
  async add(rec){const a=await this.list();a.push(rec);a.sort((x,y)=>(y.score||0)-(x.score||0));try{localStorage.setItem(this.key,JSON.stringify(a.slice(0,100)));}catch(e){}return {all:a.indexOf(rec)+1,mode:a.filter(x=>x.mode===rec.mode).indexOf(rec)+1};},
  async clear(){try{localStorage.removeItem(this.key);}catch(e){}}};
let rankMode='all',rankHi=null,clrT=0;
async function showRank(hi){if(hi!==undefined)rankHi=hi;const all=await Records.list(),list=all.filter(q=>rankMode==='all'||q.mode===rankMode).slice(0,10);
  $('rankBody').innerHTML=list.length?list.map((q,i)=>`<tr class="${q.id===rankHi?'me':''}"><td class="n">${i+1}</td><td>${esc(q.name)}</td><td class="n">${(Number(q.score)||0).toLocaleString()}</td><td>${esc(q.mode)}</td><td>${esc(q.diff||'보통')}</td><td>${esc(q.plane)}</td><td class="n">${Number(q.wave)|0}</td><td class="n">${Number(q.kills)|0}</td><td class="n">${Number(q.bosses)|0}</td><td class="n">${fmtT(Number(q.time)||0)}</td><td>${esc(q.date)}</td></tr>`).join('')
    :'<tr><td colspan="11" class="em">아직 기록이 없어요. 출격해서 첫 기록을 남겨 보세요.</td></tr>';
  document.querySelectorAll('#rankTabs .md').forEach(b=>b.classList.toggle('on',b.dataset.m===rankMode));$('rank').classList.remove('hidden');}
document.querySelectorAll('#rankTabs .md').forEach(b=>b.onclick=()=>{rankMode=b.dataset.m;showRank();});
$('rankBtn').onclick=()=>{rankMode='all';showRank(null);};$('rankClose').onclick=()=>$('rank').classList.add('hidden');
$('rankClear').onclick=async()=>{if(Date.now()-clrT>3000){clrT=Date.now();$('rankClear').textContent='한 번 더 누르면 삭제';setTimeout(()=>{$('rankClear').textContent='기록 지우기';},3000);return;}clrT=0;await Records.clear();$('rankClear').textContent='기록 지우기';showRank(null);};
const pad2=n=>String(n).padStart(2,'0');
$('saveBtn').onclick=async()=>{if($('saveBtn').disabled)return;const nm=($('rankName').value.trim()||'파일럿').slice(0,10);try{localStorage.setItem('skyace_name',nm);}catch(e){}const d=new Date();
  const rec={id:Date.now()+'-'+Math.floor(Math.random()*1e6),name:nm,score:S.score,kills:S.kills,time:Math.round(S.time),wave:S.level,bosses:S.bossKills,plane:S.lastPlane,mode:S.two?'2P':'1P',diff:DF().n,date:`${d.getFullYear()}.${pad2(d.getMonth()+1)}.${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`};
  $('saveBtn').disabled=true;const rk=await Records.add(rec);$('saveMsg').textContent=`전체 ${rk.all}위 · ${rec.mode} ${rk.mode}위로 저장했어요`;rankMode='all';showRank(rec.id);};
$('rankName').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('saveBtn').click();}});

// ---------- input ----------
const kmap=()=>NET.host?KM1:(S.two||(S.vs&&S.vs.local)||(S.mode==='menu'&&S.lmode))?KM2:KM1; /* 키 배치는 keys.js (설정에서 바꿀 수 있음) */
addEventListener('keydown',e=>{const tg=e.target&&e.target.tagName;if(tg==='INPUT'||tg==='SELECT'||tg==='TEXTAREA'){if(e.code==='Escape'){e.target.blur();if(e.target.id!=='rankName')closeOverlays();}return;}if(e.code==='Escape'&&closeOverlays())return;const k=kmap()[e.code];
  if(S.mode==='menu'){if(e.code==='ArrowLeft'||e.code==='KeyA'){stepSel(-1);e.preventDefault();}else if(e.code==='ArrowRight'||e.code==='KeyD'){stepSel(1);e.preventDefault();}else if(e.code==='Enter'){e.preventDefault();startGame();}else if(e.code==='Digit1')setMode(false);else if(e.code==='Digit2')setMode(true);}
  else if(S.mode==='play'){if(k){keys[k]=true;if(!e.repeat)press[k]=true;e.preventDefault();}if(e.code==='KeyP'||e.code==='Escape')togglePause();}
  else if(S.mode==='over'&&e.code==='Enter'){e.preventDefault();startGame();}
  if(e.code==='KeyM')toggleMute();});
addEventListener('keyup',e=>{const k=kmap()[e.code];if(k)keys[k]=false;});
{const cv=$('c');cv.addEventListener('mousemove',e=>{if(S.two&&S.mode==='play'&&!NET.host){mouse.x=e.clientX;mouse.y=e.clientY;mouse.on=true;}});
  cv.addEventListener('mousedown',e=>{if(!(S.two&&S.mode==='play')||NET.host)return;mouse.x=e.clientX;mouse.y=e.clientY;mouse.on=true;if(e.button===0)mouse.l=true;if(e.button===2)mouse.r=true;});
  addEventListener('mouseup',e=>{if(NET.host)return;if(e.button===0)mouse.l=false;if(e.button===2)mouse.r=false;});cv.addEventListener('contextmenu',e=>e.preventDefault());}
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;if(S.mode==='play'&&!S.paused)togglePause();});
$('startBtn').onclick=startGame;$('modeDuel').onclick=()=>setLMode('duel');$('modeRace').onclick=()=>setLMode('race');$('modeArena').onclick=()=>setLMode('arena');$('lItems').onclick=()=>{S.litems=!S.litems;lvsUI();};$('p2Plane').onchange=e=>{S.sel2=+e.target.value;};$('medBtn').onclick=showMedals;$('medClose').onclick=()=>$('medals').classList.add('hidden');$('rushBtn').onclick=()=>{S.rush=!S.rush;$('rushBtn').classList.toggle('on',S.rush);$('rushBtn').setAttribute('aria-pressed',String(S.rush));};$('mode1').onclick=()=>setMode(false);$('mode2').onclick=()=>setMode(true);$('againBtn').onclick=startGame;$('menuBtn').onclick=toMenu;$('resBtn').onclick=togglePause;$('quitBtn').onclick=()=>{const b=$('quitBtn');if(b.dataset.ask){clearTimeout(b._t);delete b.dataset.ask;b.textContent='종료';toMenu();return;}b.dataset.ask='1';b.textContent='한 번 더 누르면 종료';b._t=setTimeout(()=>{delete b.dataset.ask;b.textContent='종료';},2500);};$('pBtn').onclick=togglePause;$('mBtn').onclick=toggleMute;
function initTouch(){
  if(!(matchMedia('(pointer: coarse)').matches||'ontouchstart' in window))return;document.body.classList.add('touch');
  const st=$('stick'),kn=$('knob');let sid=null,c={x:0,y:0};
  const mv=e=>{let dx=e.clientX-c.x,dy=e.clientY-c.y;const m=Math.hypot(dx,dy),Rr=50;if(m>Rr){dx*=Rr/m;dy*=Rr/m;}touch.x=dx/Rr;touch.y=dy/Rr;kn.style.transform=`translate(${dx}px,${dy}px)`;};
  st.addEventListener('pointerdown',e=>{sid=e.pointerId;st.setPointerCapture(sid);const r=st.getBoundingClientRect();c={x:r.left+r.width/2,y:r.top+r.height/2};mv(e);});
  st.addEventListener('pointermove',e=>{if(e.pointerId===sid)mv(e);});
  const end=e=>{if(e.pointerId===sid){sid=null;touch.x=touch.y=0;kn.style.transform='';}};st.addEventListener('pointerup',end);st.addEventListener('pointercancel',end);
  for(const [id,key] of [['tFire','fire'],['tSp','sp'],['tItem','it']]){const b=$(id);b.addEventListener('pointerdown',e=>{touch[key]=true;if(key==='sp')press.s=true;if(key==='it')press.i=true;b.setPointerCapture(e.pointerId);});for(const ev of ['pointerup','pointercancel'])b.addEventListener(ev,()=>{touch[key]=false;});}
}
addEventListener('resize',()=>{viewW=innerWidth;viewH=innerHeight;canvas.setDimensions({width:viewW,height:viewH});if(S.vs&&S.vs.split&&S.mode==='play')vsSplitDims(true);initFx();if(S.paused)render();});

// ---------- boot ----------
function start(data){
  S.best=Math.max(loadBest(),data&&data.best||0);if(data&&Number.isInteger(data.sel))S.sel=clamp(data.sel,0,PLANES.length-1);
  setMode(data&&typeof data.two==='boolean'?data.two:loadTwo());showDiff();
  $('bestT').textContent=`최고 점수 ${S.best.toLocaleString()}`;
  buildBackground();initFx();updChunks();buildMenu();initTouch();render();requestAnimationFrame(loop);
}
if(window.claude&&window.claude.hot&&window.claude.hot.snapshot)window.claude.hot.snapshot(()=>({sel:S.sel,best:S.best,two:S.two}));
if(window.claude&&window.claude.hot&&window.claude.hot.ready)window.claude.hot.ready(start);else start((window.claude&&window.claude.hot&&window.claude.hot.data)||{});
