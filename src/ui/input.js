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

