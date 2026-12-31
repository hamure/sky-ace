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

