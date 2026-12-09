// 스카이 에이스 — 온라인 2인용 (PeerJS/WebRTC)
// 방장(1P)의 브라우저에서만 게임이 돌아간다. 방장 화면(캔버스 + 소리)을 영상으로 보내고, HUD는 글자 그대로 따로 보낸다.
// 참가자(2P)는 스틱맨 사수 입력(키·조준·사격)만 보낸다. 끊기면 같은 코드로 다시 들어올 수 있다.
'use strict';
const PEER_LIB='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';
const NET={items:true,mode:'coop',target:5,limit:180,rin:{},rival:null,gpl:'hawk',info:'',host:false,guest:false,peer:null,conn:null,call:null,code:'',ok:false,last:0,rtt:0,hudT:0,prev:{},retry:0,retryT:0,inK:{},inJ:0,inD:0,inTs:0};
const NET_ICE={iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}]};
// ?peer=호스트:포트/경로 로 자체 PeerJS 서버를 쓸 수 있다 (기본은 PeerJS 공개 서버)
function peerOpts(){const q=new URLSearchParams(location.search).get('peer'),o={debug:0,config:NET_ICE};
  if(q){const m=q.match(/^([^:/]+)(?::(\d+))?(\/.*)?$/);if(m){o.host=m[1];o.port=+(m[2]||443);o.path=m[3]||'/';o.secure=o.port===443;}}return o;}
function loadPeer(){return window.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=PEER_LIB;s.onload=ok;s.onerror=()=>no(new Error('PeerJS를 불러오지 못했어요 (인터넷 연결 확인)'));document.head.appendChild(s);});}
const netMsg=(t,bad)=>{const m=$('netMsg');m.textContent=t;m.classList.toggle('bad',!!bad);};
const newCode=()=>Array.from({length:6},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join('');
function netBadge(){const b=$('netBadge');if(!NET.host&&!NET.guest){b.classList.add('hidden');return;}b.classList.remove('hidden');
  b.className=NET.ok?'on':'off';b.textContent=NET.host?`온라인 방장 · 코드 ${NET.code} · ${NET.ok?`2P 연결됨 · ${Math.round(NET.rtt)}ms`:'2P 기다리는 중'}`:`온라인 2P · ${NET.ok?`${Math.round(NET.rtt)}ms`:'연결 끊김'}`;}

// ---------- 방장 ----------
async function netHost(){try{await loadPeer();}catch(e){netMsg(e.message,true);return;}initAudio();
  if(NET.peer){NET.peer.destroy();NET.peer=null;}
  NET.host=true;NET.guest=false;setMode(true);NET.code=newCode();netMsg('방을 만드는 중...');
  const p=NET.peer=new Peer('skyace-'+NET.code,peerOpts());
  p.on('open',()=>{$('netCodeBig').textContent=NET.code;$('netHostBox').classList.remove('hidden');netMsg('친구에게 코드를 알려 주세요. 친구가 들어오면 기체를 고르고 출격!');netBadge();});
  p.on('connection',c=>{if(NET.conn&&NET.conn.open&&NET.ok){c.on('open',()=>{c.send({t:'full'});setTimeout(()=>c.close(),300);});return;}netAttach(c);});
  p.on('disconnected',()=>{if(NET.host&&!p.destroyed)setTimeout(()=>{try{p.reconnect();}catch(e){}},1500);});
  p.on('error',e=>{if(e.type==='unavailable-id'){netHost();return;}netMsg('연결 오류: '+(e.type||e.message),true);});}
function netAttach(c){NET.conn=c;
  c.on('open',()=>{NET.ok=true;NET.last=performance.now();NET.prev={};NET.inJ=-1;NET.inD=-1;netMsg('2P가 들어왔어요! 기체를 고르고 출격하세요.');toast2('2P 연결됨 — 출격하면 같이 플레이해요');if(S.mode==='play')toast('2P가 들어왔어요','good');sfx('pickup');
    netStream(c.peer);netBadge();});
  c.on('data',d=>netOnHost(d));
  c.on('close',()=>netLost(c));c.on('error',()=>netLost(c));}
// 영상용 캔버스: 협동은 내 화면을 그대로 옮기고, 대전은 상대 시점을 그려 넣는다. 작은 화면(pip)은 내 시점 축소본
const cvPip=document.createElement('canvas');cvPip.width=320;cvPip.height=180;
function netCopy(cv,w){const src=canvas.lowerCanvasEl;w=w||1280;const h=Math.round(w*viewH/viewW);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}try{cv.getContext('2d').drawImage(src,0,0,w,h);}catch(e){}}
function netFrame(){if(!NET.host||!NET.ok)return;const vsOn=S.vs&&S.mode==='play';if(!vsOn)netCopy($('cvOut'));else netCopy(cvPip,320);}
function netStream(pid){try{const cv=$('cvOut'),vs=cv.captureStream(30),tr=[...vs.getVideoTracks()];netCopy(cv);
    if(AC&&lpf){if(!NET.adest){NET.adest=AC.createMediaStreamDestination();lpf.connect(NET.adest);}tr.push(...NET.adest.stream.getAudioTracks());}
    if(NET.call)try{NET.call.close();}catch(e){}
    const call=NET.call=NET.peer.call(pid,new MediaStream(tr),{metadata:{v:'main'}});
    if(NET.pcall)try{NET.pcall.close();}catch(e){}netCopy(cvPip,320);NET.pcall=NET.peer.call(pid,cvPip.captureStream(15),{metadata:{v:'pip'}});
    setTimeout(()=>{try{for(const s of call.peerConnection.getSenders()){if(!s.track||s.track.kind!=='video')continue;const pr=s.getParameters();pr.encodings=pr.encodings&&pr.encodings.length?pr.encodings:[{}];pr.encodings[0].maxBitrate=2500000;pr.encodings[0].maxFramerate=30;pr.degradationPreference='maintain-framerate';s.setParameters(pr).catch(()=>{});}}catch(e){}},1500);}
  catch(e){toast('화면 전송을 시작하지 못했어요: '+e.message,'bad');}}
function netLost(c){if(c!==NET.conn||!NET.ok)return;NET.ok=false;NET.conn=null;NET.rin={};for(const x of [NET.call,NET.pcall])if(x)try{x.close();}catch(e){}NET.call=NET.pcall=null;
  for(const k of ['l2','r2','u2','d2','f2'])keys[k]=false;mouse.l=mouse.r=false;mouse.on=false;
  toast(`2P 연결이 끊겼어요 — 같은 코드(${NET.code})로 다시 들어올 수 있어요`,'bad');netMsg('2P 연결이 끊겼어요. 같은 코드로 다시 들어올 때까지 기다립니다.',true);netBadge();}
function netOnHost(d){if(!d||typeof d!=='object')return;NET.last=performance.now();
  if(d.t==='in'){const k=d.k||{};if(typeof d.pl==='string'&&d.pl.length<20)NET.gpl=d.pl;
    if(NET.mode!=='coop'){NET.rin={l:!!k.l,r:!!k.r,u:!!k.u,d:!!k.d,f:!!k.f,s:!!k.s};return;}
    for(const n of ['l','r','u','d','f'])keys[n+'2']=!!k[n];
    if(Number.isInteger(d.j)){if(NET.inJ>=0&&d.j>NET.inJ)press.u2=true;NET.inJ=d.j;}
    if(Number.isInteger(d.dn)){if(NET.inD>=0&&d.dn>NET.inD)press.d2=true;NET.inD=d.dn;}
    if(d.m){const m=d.m;if(m.on&&isFinite(m.x)&&isFinite(m.y)){mouse.x=clamp(m.x,0,1)*viewW;mouse.y=clamp(m.y,0,1)*viewH;mouse.on=true;}mouse.l=!!m.l;mouse.r=!!m.r;}}
  else if(d.t==='pong'&&isFinite(d.ts))NET.rtt=NET.rtt?NET.rtt*0.7+(performance.now()-d.ts)*0.3:performance.now()-d.ts;
  else if(d.t==='pause'&&S.mode==='play')togglePause();}
// HUD를 글자 그대로 보낸다: 바뀐 요소만 [순번, 글자, 클래스, 스타일]
const HUD_DYN=['toasts','msList'];
function hudEls(){if(NET.els)return NET.els;const out=[];for(const el of hud.getElementsByTagName('*')){if(HUD_DYN.some(id=>{const r=$(id);return r!==el&&r.contains(el);}))continue;out.push(el);}return NET.els=out;}
function netHostTick(){if(!NET.host)return;const now=performance.now();
  if(NET.ok&&now-NET.last>5000){netLost(NET.conn);return;}
  if(!NET.ok||!NET.conn||!NET.conn.open||now-NET.hudT<66)return;NET.hudT=now;const P=NET.prev,d=[],els=hudEls();
  const vsOn=S.vs&&S.mode==='play'&&S.vs.p[1],svp=player;if(vsOn){player=S.vs.p[1];updHud();}
  els.forEach((el,i)=>{const tx=el.children.length?null:el.textContent,c=el.getAttribute('class')||'',st=el.getAttribute('style')||'',k=tx+'\u0001'+c+'\u0001'+st;if(P[i]!==k){P[i]=k;d.push([i,tx,c,st]);}});
  if(vsOn){player=svp;updHud();}
  const msg={t:'hud',d,mode:S.mode,paused:S.paused,body:['killcam','two','vs'].filter(c=>document.body.classList.contains(c)).join(' '),rtt:Math.round(NET.rtt),info:vsInfo()};
  for(const id of HUD_DYN){if(S.vs&&id==='toasts')continue;const h=$(id).innerHTML;if(P[id]!==h){P[id]=h;(msg.dyn=msg.dyn||{})[id]=h;}}
  if(S.mode==='over'){const h=S.vs?vsResHtml(1):$('resBox').innerHTML;if(P.res!==h){P.res=h;msg.res=h;}}else P.res='';
  if(!P.ping||now-P.ping>1000){P.ping=now;msg.ping=now;}
  try{NET.conn.send(msg);}catch(e){}netBadge();}

// ---------- 참가자 ----------
async function netJoin(){const code=($('netCode').value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length!==6){netMsg('방 코드 6자리를 입력하세요',true);return;}
  try{await loadPeer();}catch(e){netMsg(e.message,true);return;}
  NET.guest=true;NET.host=false;NET.code=code;netMsg('연결하는 중...');GIN.pl=(PLANES[S.sel]&&!isLocked(PLANES[S.sel]))?PLANES[S.sel].id:'hawk';
  if(!NET.peer||NET.peer.destroyed){const p=NET.peer=new Peer(peerOpts());
    p.on('open',()=>netConnect());
    p.on('call',call=>{const pip=call.metadata&&call.metadata.v==='pip';if(pip)NET.pcall=call;else NET.call=call;call.answer();
      call.on('stream',s=>{if(pip){const v=$('netPip');v.srcObject=s;v.muted=true;v.play().catch(()=>{});return;}const v=$('netVid');v.srcObject=s;v.muted=false;v.play().catch(()=>{v.muted=true;v.play().catch(()=>{});$('netSound').classList.remove('hidden');});});});
    p.on('disconnected',()=>{if(NET.guest&&!p.destroyed)setTimeout(()=>{try{p.reconnect();}catch(e){}},1500);});
    p.on('error',e=>{if(e.type==='peer-unavailable'){if(NET.retry>0)return;netMsg('그 코드의 방이 없어요. 코드를 다시 확인하세요.',true);netWait('방을 찾지 못했어요');}else netMsg('연결 오류: '+(e.type||e.message),true);});}
  else netConnect();}
function netConnect(){const c=NET.conn=NET.peer.connect('skyace-'+NET.code,{reliable:true,serialization:'json'});
  c.on('open',()=>{NET.ok=true;NET.retry=0;NET.last=performance.now();netEnterView();netSendIn(true);netBadge();});
  c.on('data',d=>netOnGuest(d));
  c.on('close',()=>netGuestLost(c));c.on('error',()=>netGuestLost(c));}
function netEnterView(){['menu','net'].forEach(id=>$(id).classList.add('hidden'));$('netView').classList.remove('hidden');document.body.classList.add('netguest');netWait('방장이 출격하기를 기다리는 중...');}
function netWait(t,lost){const w=$('netWait');if(t==null){w.classList.add('hidden');return;}w.classList.remove('hidden');$('netWaitT').textContent=t;$('netRetry').classList.toggle('hidden',!lost);$('netResBox').innerHTML='';}
function netGuestLost(c){if(c!==NET.conn||!NET.guest)return;if(NET.ok){NET.ok=false;netBadge();}NET.conn=null;if(NET.retry>=99)return;
  hud.classList.add('hidden');netWait('방장과 연결이 끊겼어요. 다시 연결하는 중...',true);
  if(NET.retry<6){NET.retry++;clearTimeout(NET.retryT);NET.retryT=setTimeout(()=>{if(!NET.ok&&NET.guest&&NET.peer&&!NET.peer.destroyed)netConnect();},2500);}
  else $('netWaitT').textContent='방장과 연결이 끊겼어요. 「다시 연결」을 누르거나 나가세요.';}
function netOnGuest(d){if(!d||typeof d!=='object')return;NET.last=performance.now();
  if(d.t==='full'){NET.retry=99;netWait('이미 2P가 들어와 있는 방이에요',true);return;}
  if(d.t==='toast'){toast(String(d.m||'').slice(0,120),/^(good|bad|wx|medal)$/.test(d.c)?d.c:'');return;}
  if(d.t!=='hud')return;const els=hudEls();
  for(const r of d.d||[]){const el=els[r[0]];if(!el)continue;if(r[1]!=null&&el.textContent!==r[1])el.textContent=r[1];el.setAttribute('class',String(r[2]||''));el.setAttribute('style',String(r[3]||''));}
  if(d.dyn)for(const id of HUD_DYN)if(typeof d.dyn[id]==='string')$(id).innerHTML=sanitize(d.dyn[id]);
  document.body.classList.toggle('killcam',/killcam/.test(d.body||''));document.body.classList.toggle('vs',/\bvs\b/.test(d.body||''));document.body.classList.toggle('two',/two/.test(d.body||''));if(typeof d.info==='string')NET.info=d.info.slice(0,80);
  if(isFinite(d.rtt))NET.rtt=d.rtt;if(d.ping)try{NET.conn.send({t:'pong',ts:d.ping});}catch(e){}
  const play=d.mode==='play';hud.classList.toggle('hidden',!play);
  if(play&&!d.paused)netWait(null);else if(play&&d.paused)netWait('일시정지 — 방장이 다시 시작하길 기다리는 중 (P: 계속하기 요청)');
  else if(d.mode==='over'){netWait('게임 오버');if(typeof d.res==='string')NET.res=sanitize(d.res);$('netResBox').innerHTML=NET.res||'';}
  else netWait(`방장이 메뉴에서 준비 중이에요... · 모드: ${NET.info}${/협동/.test(NET.info)?'':` · 내 기체: ${(PLANES.find(p=>p.id===GIN.pl)||PLANES[0]).name} (참가 전에 메뉴에서 고른 기체)`}`);
  netBadge();}
// 방장이 보낸 HTML은 글자·서식만 남긴다 (스크립트·이벤트 속성 제거)
function sanitize(h){const t=document.createElement('template');t.innerHTML=h;for(const el of t.content.querySelectorAll('*')){if(/^(SCRIPT|IFRAME|OBJECT|EMBED|LINK|META|STYLE|IMG|SVG|VIDEO|AUDIO|FORM|INPUT|BUTTON)$/i.test(el.tagName)){el.remove();continue;}for(const a of [...el.attributes])if(!/^(class|style)$/i.test(a.name))el.removeAttribute(a.name);}return t.innerHTML;}
// 참가자 입력: 2P 키(방향키·WASD 둘 다), 영상 위 마우스/터치로 조준·사격
const KMG={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',Enter:'f',Space:'f',KeyJ:'f',KeyF:'f',NumpadEnter:'f',ShiftLeft:'s',ShiftRight:'s',KeyK:'s',KeyX:'i'};
const GIN={k:{},j:0,dn:0,m:{x:0.5,y:0.5,on:false,l:false,r:false},t:0,pl:'hawk'};
function netSendIn(force){if(!NET.guest||!NET.ok||!NET.conn||!NET.conn.open)return;const now=performance.now();if(!force&&now-GIN.t<100)return;GIN.t=now;
  try{NET.conn.send({t:'in',k:GIN.k,j:GIN.j,dn:GIN.dn,m:GIN.m,pl:GIN.pl});}catch(e){}}
addEventListener('keydown',e=>{if(!NET.guest)return;const tg=e.target&&e.target.tagName;if(tg==='INPUT')return;const k=KMG[e.code];
  if(k){e.preventDefault();e.stopImmediatePropagation();if(!GIN.k[k]){GIN.k[k]=true;if(k==='u')GIN.j++;if(k==='d')GIN.dn++;netSendIn(true);}return;}
  if(e.code==='KeyP'||e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();try{NET.conn&&NET.conn.send({t:'pause'});}catch(er){}return;}
  e.stopImmediatePropagation();},true);
addEventListener('keyup',e=>{if(!NET.guest)return;const k=KMG[e.code];if(k){e.stopImmediatePropagation();GIN.k[k]=false;netSendIn(true);}},true);
function vidPos(e){const v=$('netVid'),r=v.getBoundingClientRect(),vw=v.videoWidth||16,vh=v.videoHeight||9,sc=Math.min(r.width/vw,r.height/vh),w=vw*sc,h=vh*sc,ox=r.left+(r.width-w)/2,oy=r.top+(r.height-h)/2;
  GIN.m.x=(e.clientX-ox)/w;GIN.m.y=(e.clientY-oy)/h;GIN.m.on=true;}
{const v=$('netVid');
  v.addEventListener('pointermove',e=>{vidPos(e);netSendIn(false);});
  v.addEventListener('pointerdown',e=>{vidPos(e);if(e.button===2)GIN.m.r=true;else GIN.m.l=true;netSendIn(true);});
  addEventListener('pointerup',e=>{if(!NET.guest)return;if(e.button===2)GIN.m.r=false;else GIN.m.l=false;netSendIn(true);});
  v.addEventListener('contextmenu',e=>e.preventDefault());
  for(const [id,k] of [['ngJump','u'],['ngBrace','d']]){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();GIN.k[k]=true;if(k==='u')GIN.j++;if(k==='d')GIN.dn++;netSendIn(true);});
    b.addEventListener('pointerup',()=>{GIN.k[k]=false;netSendIn(true);});b.addEventListener('pointerleave',()=>{if(GIN.k[k]){GIN.k[k]=false;netSendIn(true);}});}}
setInterval(()=>{if(NET.guest){netSendIn(true);if(NET.ok&&performance.now()-NET.last>5000)netGuestLost(NET.conn);}else if(NET.host)netHostTick();},100);
function netLeave(){try{NET.peer&&NET.peer.destroy();}catch(e){}location.reload();}
// ---------- 화면 연결 ----------
$('netBtn').onclick=()=>{$('net').classList.remove('hidden');$('netHostBox').classList.toggle('hidden',!NET.host||!NET.code);netMsg(NET.host?(NET.ok?'2P 연결됨 — 기체를 고르고 출격하세요.':'친구가 들어오기를 기다리는 중...'):'');$('netClose').focus({preventScroll:true});};
function netModeUI(){document.querySelectorAll('#netModes .md').forEach(b=>b.classList.toggle('on',b.dataset.m===NET.mode));
  document.querySelectorAll('#netRace .md').forEach(b=>b.classList.toggle('on',+b.dataset.v===NET.limit));document.querySelectorAll('#netDuel .md').forEach(b=>b.classList.toggle('on',+b.dataset.v===NET.target));
  $('netRace').classList.toggle('hidden',NET.mode!=='race');$('netItemsRow').classList.toggle('hidden',NET.mode==='coop');$('netItems').classList.toggle('on',NET.items);$('netItems').textContent=NET.items?'아이템 켬':'아이템 끔';$('netItems').setAttribute('aria-pressed',String(NET.items));$('netDuel').classList.toggle('hidden',NET.mode!=='duel');
  $('netModeNote').textContent=NET.mode==='coop'?'방장은 조종사, 참가자는 비행기 위 스틱맨 사수. 끝없이 이어지는 협동이에요.':NET.mode==='race'?'각자 자기 기체로 날며 제한 시간 안에 AI 적을 더 많이 격추한 쪽이 이겨요. 서로 쏠 수도 있고, 상대를 떨어뜨리면 격추 +1.':'적 AI 없이 둘만 싸워요. 정한 횟수를 먼저 격추하면 승리. 떨어지면 3초 뒤 다시 출격.';
  if(NET.host)setMode(NET.mode==='coop');}
document.querySelectorAll('#netModes .md').forEach(b=>b.onclick=()=>{NET.mode=b.dataset.m;netModeUI();});
document.querySelectorAll('#netRace .md').forEach(b=>b.onclick=()=>{NET.limit=+b.dataset.v;netModeUI();});
document.querySelectorAll('#netDuel .md').forEach(b=>b.onclick=()=>{NET.target=+b.dataset.v;netModeUI();});
$('netItems').onclick=()=>{NET.items=!NET.items;netModeUI();};
netModeUI();
$('netHost').onclick=netHost;$('netJoin').onclick=netJoin;$('netCode').addEventListener('keydown',e=>{if(e.code==='Enter'){e.preventDefault();netJoin();}});
$('netClose').onclick=()=>$('net').classList.add('hidden');$('netEnd').onclick=netLeave;$('netExit').onclick=netLeave;
$('netRetry').onclick=()=>{NET.retry=0;netWait('다시 연결하는 중...',true);if(NET.peer&&!NET.peer.destroyed)netConnect();else netJoin();};
// 참가자 화면의 일시정지·소리 버튼: 방장에게 일시정지 요청, 소리는 영상 음소거
for(const [id,fn] of [['pBtn',()=>{try{NET.conn&&NET.conn.send({t:'pause'});}catch(e){}}],['mBtn',()=>{const v=$('netVid');v.muted=!v.muted;if(!v.muted)v.play().catch(()=>{});}]]){const b=$(id);if(b)b.addEventListener('click',e=>{if(!NET.guest)return;e.stopImmediatePropagation();e.preventDefault();fn();},true);}
$('netSound').onclick=()=>{const v=$('netVid');v.muted=false;v.play().catch(()=>{});$('netSound').classList.add('hidden');};
