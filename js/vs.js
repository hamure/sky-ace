// 스카이 에이스 — 온라인 대전 (AI 격추 경쟁, 1:1 대전)
// 방장 컴퓨터가 두 기체를 모두 계산한다. 화면은 두 번 그린다: 방장 시점(내 화면) + 상대 시점(영상으로 전송, 방장 오른쪽 위에 작게).
'use strict';
let OWNER=null; // 지금 처리 중인 탄·기체의 주인 (격추 점수를 누구에게 줄지)
const VS_MODES={coop:'협동 (끝없이)',race:'AI 격추 경쟁',duel:'1:1 대전'};
const vsInfo=()=>NET.mode==='race'?`${VS_MODES.race} · 제한 시간 ${Math.round(NET.limit/60)}분`:NET.mode==='duel'?`${VS_MODES.duel} · 먼저 ${NET.target}번 격추`:VS_MODES.coop;
const vsPlanes=()=>S.vs?[S.vs.p[0],S.vs.p[1]].filter(Boolean):[];
const vsFoe=(owner,b)=>!!(S.vs&&b&&b.kind==='player'&&b.alive&&b.side!=null&&(!owner||owner.side!==b.side));
class Rival extends Player{ // 2P(참가자)가 조종하는 기체
  constructor(spec,o){super(spec,Object.assign({noSkin:true},o));this.side=1;this.ind='#ff5cf0';}
  ctl(){if(S.vs&&S.vs.local)return{l:keys.l2,r:keys.r2,u:keys.u2,d:keys.d2,f:keys.f2,s:keys.s2,tx:0,ty:0}; /* 로컬 대전: 2P 키 */
    const r=NET.rin||{};return{l:!!r.l,r:!!r.r,u:!!r.u,d:!!r.d,f:!!r.f,s:!!r.s,tx:0,ty:0};}
}
function vsPre(local){const mode=local?S.lmode:NET.mode,lim=local?S.llimit:NET.limit,tg=local?S.ltarget:NET.target;S.two=false;
  S.vs={local:!!local,split:!!local,mode,target:tg,limit:lim,k:[0,0],sc:[0,0],t:0,re:[0,0],over:false,p:[null,null],cam:{x:0,y:0},crate:1500,camA:{x:0,y:0}};S.nextBoss=1e9;document.body.classList.add('vs',local?'vsl':'vsnet');}
function vsInit(){const V=S.vs;if(gunner){gunner.dead=true;gunner=null;}
  const p1=player;p1.side=0;p1.ind='#5df2ff';V.p[0]=p1;p1.x=camX+viewW/2-450;p1.y=-900;p1.angle=0;
  vsSpawn(1,true);camX=p1.x-viewW/2;V.cam.x=V.p[1].x-viewW/2;V.cam.y=camY;
  if(V.local){toast(`${vsLabel()} 시작! 왼쪽 화면 1P, 오른쪽 화면 2P`,'good');return;}
  toast(`${vsInfo()} 시작! 상대 위치는 분홍 화살표, 상대 화면은 오른쪽 위`,'good');vsToast(1,`${vsInfo()} 시작! 상대 위치는 하늘색 화살표, 상대 화면은 오른쪽 위`,'good');}
const vsLabel=()=>{const V=S.vs;return V.mode==='race'?`AI 격추 경쟁 (${Math.round(V.limit/60)}분)`:`1:1 대전 (먼저 ${V.target}번)`;};
function vsSpec(side){if(side===0)return PLANES[S.sel];const p=S.vs&&S.vs.local?PLANES[S.sel2]:PLANES.find(q=>q.id===NET.gpl);return p&&!p.lock?p:PLANES[0];}
function vsSpawn(side,first){const V=S.vs,o=V.p[1-side];let x,dir;
  if(first){x=V.p[0].x+900;dir=-1;}else{const ox=o&&o.alive?o.x:camX+viewW/2;dir=Math.random()<0.5?-1:1;x=ox-dir*950;}
  const spec=vsSpec(side),opt={x,y:-900+rand(-120,120),angle:dir>0?0:Math.PI};
  const np=addEnt(side?new Rival(spec,opt):new Player(spec,opt));np.side=side;np.ind=side?'#ff5cf0':'#5df2ff';np.inv=first?90:150;V.p[side]=np;
  if(side){NET.rival=np;}else{player=pilot=np;$('hName').textContent=np.spec.name;}}
// 기체가 터지면 3초 뒤 재출격. 1:1은 어떻게 떨어지든 상대 점수, 경쟁은 상대가 쏴서 떨어뜨렸을 때만 상대 격추 +1
function vsDown(p){const V=S.vs;if(!V||V.over)return;const side=p.side||0,o=1-side,ks=OWNER&&OWNER.side!=null?OWNER.side:null;
  if(V.mode==='duel'||ks===o){V.k[o]++;if(V.mode==='race')V.sc[o]+=1000;}
  vsToast(o,ks===o?`상대를 격추! (${V.k[o]} : ${V.k[side]})`:`상대가 추락했어요 (${V.k[o]} : ${V.k[side]})`,'good');vsToast(side,'격추당했어요 — 3초 뒤 다시 출격','bad');
  V.re[side]=180;if(V.mode==='duel'&&V.k[o]>=V.target)setTimeout(()=>vsEnd(o),900);}
function vsToast(side,m,c=''){if(S.vs&&S.vs.local){toast(`${side?'2P':'1P'}: ${m}`,c);return;}if(side===0)toast(m,c);else if(NET.ok&&NET.conn)try{NET.conn.send({t:'toast',m,c});}catch(e){}}
function vsNear(e){const a=S.vs.p[0],b=S.vs.p[1];if(!b||!b.alive)return a;if(!a||!a.alive)return b;return dist(e.x,e.y,a.x,a.y)<=dist(e.x,e.y,b.x,b.y)?a:b;}
function vsStep(){const V=S.vs;if(V.over)return;V.t+=1/60;
  for(const sd of [0,1])if(V.re[sd]>0&&--V.re[sd]===0)vsSpawn(sd);
  const r=V.p[1],hw=V.split?viewW/2:viewW;if(r&&r.alive){V.cam.x+=(r.x+r.vx*25-hw/2-V.cam.x)*0.09;V.cam.y+=(r.y+r.vy*18-viewH/2-V.cam.y)*0.09;V.cam.y=Math.min(V.cam.y,140-viewH);}
  if(V.split){const a=V.p[0];if(a&&a.alive){camX+=(a.x+a.vx*25-hw/2-camX)*0.09;camY+=(a.y+a.vy*18-viewH/2-camY)*0.09;camY=Math.min(camY,140-viewH);}}
  if(V.mode==='race'){const sv=player;if(frame%2&&r&&r.alive){player=r;spawner();player=sv;}else if(player.alive)spawner();
    if(V.t>=V.limit)vsEnd(V.k[0]>V.k[1]?0:V.k[1]>V.k[0]?1:-1);}
  else if((V.crate-=1)<=0){V.crate=1500;const a=V.p[0],b=V.p[1];if(a&&b)addEnt(new Item((a.x+b.x)/2,Math.min(a.y,b.y)-120,'energy'));}}
function vsEnd(w){const V=S.vs;if(!V||V.over)return;V.over=true;V.win=w;S.mode='over';engineOff();musicStop();hud.classList.add('hidden');document.body.classList.remove('playing');
  if(V.split){vsSplitDims(false);render();}$('resBox').innerHTML=V.local?vsResLocal():vsResHtml(0);$('saveRow').classList.add('hidden');$('over').classList.remove('hidden');sfx('medal');}
function vsResHtml(side){const V=S.vs,w=V.win,r=w===-1?'무승부':w===side?'승리!':'패배';
  return `<div><small>결과</small><b>${r}</b></div><div><small>격추 (나 : 상대)</small><b>${V.k[side]} : ${V.k[1-side]}</b></div><div><small>모드</small><b>${V.mode==='race'?'AI 격추 경쟁':'1:1 대전'}</b></div><div><small>시간</small><b>${fmtT(V.t)}</b></div>`;}
function vsResLocal(){const V=S.vs,w=V.win;return `<div><small>결과</small><b>${w===-1?'무승부':w===0?'1P 승리!':'2P 승리!'}</b></div><div><small>격추 (1P : 2P)</small><b>${V.k[0]} : ${V.k[1]}</b></div><div><small>모드</small><b>${vsLabel()}</b></div><div><small>시간</small><b>${fmtT(V.t)}</b></div>`;}
// 로컬 대전 2분할: 반쪽 폭으로 2P 시점을 그려 왼쪽 절반을 떠 두고, 1P 시점을 그린 뒤 오른쪽에 붙인다
// 2분할 동안에는 게임 캔버스를 화면 절반 폭으로 줄여 왼쪽에 두고, 오른쪽에는 2P 시점을 옮겨 그릴 캔버스를 둔다 (그리는 양이 절반)
function vsSplitDims(on){const hw=Math.floor(innerWidth/2);canvas.setDimensions({width:on?hw:viewW,height:viewH});const r=$('cvR'),cv=canvas.lowerCanvasEl;if(on){r.width=cv.width;r.height=cv.height;}}
let fcB=null; // 2P 시점용 두 번째 Fabric 캔버스: 같은 객체를 다른 카메라로 그린다 (복사 없음)
function vsFcB(){if(!fcB){fcB=new fabric.StaticCanvas($('cvR'),{renderOnAddRemove:false,skipOffscreen:false,enableRetinaScaling:true});
    for(const ev of ['before:render','after:render'])for(const h of (canvas.__eventListeners&&canvas.__eventListeners[ev])||[])fcB.on(ev,h);}
  if(fcB.getWidth()!==canvas.getWidth()||fcB.getHeight()!==canvas.getHeight()){fcB.setDimensions({width:canvas.getWidth(),height:canvas.getHeight()});$('cvR').style.width='';$('cvR').style.height='';}return fcB;}
function vsRenderSplit(){const V=S.vs,r=V.p[1],fw=viewW,sv=[camX,camY,player],cv=canvas.lowerCanvasEl;if(cv.width>=innerWidth*0.9*(fabric.devicePixelRatio||1))vsSplitDims(true);
  viewW=Math.floor(innerWidth/2);camX=V.cam.x;camY=V.cam.y;if(r)player=r;
  for(const e of ents){const o=e.obj;if(!o)continue;const vis=onScreen(e.x,e.y,e.cull||120);o.visible=vis;if(e.extra)for(const [x] of e.extra)x.visible=vis;if(vis)e.sync();}
  updBackground();if(needSort){canvas._objects.sort((a,b)=>a.z-b.z);needSort=false;}
  const f=vsFcB(),vt=f.viewportTransform;vt[4]=-camX;vt[5]=-camY;f.renderCanvas(f.contextContainer,canvas._objects);
  [camX,camY,player]=sv;render();viewW=fw;}
// 상대 시점을 먼저 그려 영상용 캔버스에 옮기고, 그다음 내 시점을 그린다
let fcO=null; // 온라인 대전: 상대 시점을 영상용 캔버스에 바로 그린다 (복사 없음)
function vsRender(){const V=S.vs,r=V.p[1],sv=[camX,camY,player];camX=V.cam.x;camY=V.cam.y;if(r)player=r;
  if(!fcO){fcO=new fabric.StaticCanvas($('cvOut'),{renderOnAddRemove:false,skipOffscreen:false,enableRetinaScaling:false});for(const ev of ['before:render','after:render'])for(const h of (canvas.__eventListeners&&canvas.__eventListeners[ev])||[])fcO.on(ev,h);}
  if(fcO.getWidth()!==viewW||fcO.getHeight()!==viewH||$('cvOut').width!==viewW){fcO.setDimensions({width:viewW,height:viewH});$('cvOut').style.width='';$('cvOut').style.height='';}
  for(const e of ents){const o=e.obj;if(!o)continue;const vis=onScreen(e.x,e.y,e.cull||120);o.visible=vis;if(e.extra)for(const [x] of e.extra)x.visible=vis;if(vis)e.sync();}
  updBackground();if(needSort){canvas._objects.sort((a,b)=>a.z-b.z);needSort=false;}
  const vt=fcO.viewportTransform;vt[4]=-camX;vt[5]=-camY;fcO.renderCanvas(fcO.contextContainer,canvas._objects);
  [camX,camY,player]=sv;render();}
function vsHud(side){const V=S.vs;if(!V)return;const me=V.k[side],op=V.k[1-side];
  $('hScore').textContent=`${me} : ${op}`;
  $('hSub').textContent=V.mode==='duel'?`나 : 상대 · 먼저 ${V.target}번 · ${fmtT(V.t)}`:`나 : 상대 (격추) · 남은 시간 ${fmtT(Math.max(0,V.limit-V.t))}`;
  if(V.re[side]>0)$('hName').textContent=`재출격 ${Math.ceil(V.re[side]/60)}초…`;
  $('combo').classList.add('hidden');if(V.local){vsHudLocal();return;}$('btT').textContent='대전 모드 — 불릿타임 없음';$('btBar').firstElementChild.style.width='0%';$('itemT').textContent=V.mode==='duel'?'25초마다 두 기체 사이에 에너지 등장':'AI를 격추하면 에너지가 나와요';
  if(side===1){const p=V.p[1],sp=p&&p.spec;$('keybar').textContent=p&&p.alive?`←→ 회전 · ↑↓ 가속·감속 · Space 사격${sp&&sp.sp!=='none'?` · Shift ${sp.spName}`:''}`:'';$('keybar').classList.toggle('hidden',!(p&&p.alive));kbTxt='';}}
function vsHudLocal(){const V=S.vs,p=V.p[0],r=V.p[1];
  $('hScore').textContent=`${V.k[0]} : ${V.k[1]}`;$('hSub').textContent=V.mode==='duel'?`1P : 2P · 먼저 ${V.target}번 · ${fmtT(V.t)}`:`1P : 2P (격추) · 남은 시간 ${fmtT(Math.max(0,V.limit-V.t))}`;
  $('btT').textContent='대전 모드';$('btBar').firstElementChild.style.width='0%';$('itemT').textContent=V.mode==='duel'?'25초마다 두 기체 사이에 에너지':'AI를 격추하면 에너지';
  if(V.re[0]>0)$('hName').textContent=`1P 재출격 ${Math.ceil(V.re[0]/60)}초…`;else if(p)$('hName').textContent='1P · '+p.spec.name;
  if(r){const hr=Math.max(0,r.hp)/r.spec.hp,s=r.spec;$('v2Name').textContent=V.re[1]>0?`2P 재출격 ${Math.ceil(V.re[1]/60)}초…`:'2P · '+s.name;$('v2Hp').style.width=(r.alive?hr*100:0)+'%';$('v2Hp').style.background=hr<0.3?'#e5392b':hr<0.6?'#f2c230':'#7bd148';
    $('v2HpT').textContent=`내구도 ${Math.ceil(Math.max(0,r.hp))} / ${s.hp}`;$('v2Sp').firstElementChild.style.width=(s.sp==='none'?0:(1-r.spCD/s.spCD)*100)+'%';$('v2SpT').textContent=s.sp==='none'?'특수무기 없음':r.spCD<=0?`${s.spName} 준비 (${KN('s2')})`:`${s.spName} ${Math.ceil(r.spCD/60)}초`;}
  const a=p&&p.alive&&p.spec,b=r&&r.alive&&r.spec,h=(sp,L,U,D,F,X)=>`${L} ${sp.level?'방향':'회전'} · ${U}${D} ${sp.level?'상승·하강':'가속·감속'} · ${F} 사격${sp.sp!=='none'?` · ${X} ${sp.spName}`:''}`;
  const t=[a?'1P: '+h(a,KN('l')+KN('r'),KN('u'),KN('d'),KN('f'),KN('s')):'',b?'2P: '+h(b,KN('l2')+KN('r2'),KN('u2'),KN('d2'),KN('f2'),KN('s2')):''].filter(Boolean).join('  ┃  ');
  if(SET.keybar&&!isTouchUI()){$('keybar').textContent=t;$('keybar').classList.toggle('hidden',!t);kbTxt='';}}
