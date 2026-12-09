// 스카이 에이스 — 적 등장, 날씨, 하늘·오버레이 그리기, HUD, 소리
'use strict';
// ---------- spawning ----------
function spawnFighter(){const side=Math.random()<0.5?-1:1;const x=player.x+side*(viewW*0.65+rand(100,400)),alt=clamp(-player.y+rand(-300,300),300,WARN_ALT-250);const r=Math.random();addEnt(new Fighter(x,-alt,side>0?Math.PI:0,S.level>=2&&r<0.25?'C':r<0.6?'A':'B'));}
function spawner(){
  const Lv=S.level;if(S.kc)return;
  bossStep();const bossOn=!!S.boss;
  const dfc=DF();if((SP.fighter-=TS)<=0){if(count('fighter')<(bossOn?2:Math.max(1,Math.min(2+Lv,9)+dfc.cap)))spawnFighter();SP.fighter=(Math.max(60,170-Lv*15)+randi(0,60))*dfc.sp;}
  if(!bossOn&&(SP.transport-=TS)<=0){if(count('transport')<(Lv>=4?2:1))addEnt(new Transport());SP.transport=(Math.max(900,1800-Lv*120)+randi(0,300))*dfc.sp;}
  if(!bossOn&&(SP.bomber-=TS)<=0){if(count('bomber')<(Lv>=5?2:1))addEnt(new Bomber());SP.bomber=(Math.max(800,1500-Lv*100)+randi(0,300))*dfc.sp;}
  if((SP.flak-=TS)<=0){if(count('flak')<Math.min(1+Math.floor(Lv/2),3)){const dir=player.vx>=0?1:-1,gx=player.x+dir*(viewW*0.6+rand(200,600));if(Math.abs(slopeA(gx))<0.35)addEnt(new FlakGun(gx));}SP.flak=randi(700,1100);}
  if((SP.vehicle-=TS)<=0){if(count('vehicle')<5)addEnt(new Vehicle());SP.vehicle=randi(240,420);}
  if(!bossOn&&(SP.gold-=TS)<=0){SP.gold=randi(2700,4200);if(S.time>20)spawnGold();}
  if(player instanceof Player&&player.hp<player.spec.hp*0.45)SP.tanker-=TS;
  if(!bossOn&&(SP.tanker-=TS)<=0){SP.tanker=randi(5400,7200);if(player instanceof Player&&!count('tanker'))spawnTanker();else SP.tanker=600;}
  if(S.night>0.4&&(SP.light-=TS)<=0){SP.light=randi(500,800);if(count('searchlight')<2){const dir=player.vx>=0?1:-1,gx=player.x+dir*(viewW*0.6+rand(150,600));if(Math.abs(slopeA(gx))<0.3)addEnt(new Searchlight(gx));}}
  const nl=1+Math.floor(S.time/40);if(nl>S.level){S.level=nl;toast(`웨이브 ${nl} — 적이 늘어납니다`);}
}

// ---------- weather (방해요소 2) ----------
const WX={rain:{n:'비',msg:'비가 내립니다 — 시야가 가려집니다'},turb:{n:'난기류',msg:'난기류 — 조종이 둔하고 흔들립니다'},storm:{n:'폭풍',msg:'폭풍 — 비 + 난기류 + 4초마다 번개'}};
function weatherCtl(){const t=S.weather==='turb'||S.weather==='storm';return{turn:t?0.5:1,speed:t?0.78:1,jitter:t};}
function startWeather(w){S.weather=w;S.wT=20;S.lightT=240;toast(WX[w].msg,'wx');radio('hq',w==='storm'?'뇌우 경보! 번개 조심하고 고도 유지해.':w==='turb'?'난기류 구역이다. 조종간 꽉 잡아.':'비가 온다. 시야 확보 어려우니 조심.','wx'+w,40);}
function weatherStep(){if(S.vs){S.weather=null;S.rainI=0;S.turbI=0;S.darkI=0;return;} /* 대전: 날씨 없음 (부하 줄이기) */
  if(S.weather){S.wT-=1/60;if(S.weather==='storm'&&--S.lightT<=0){S.lightT=240;strike();}if(S.wT<=0){S.weather=null;toast('날씨가 개었습니다','good');}}
  else if(SET.weather&&S.mode==='play'&&frame%60===0&&S.time>6&&Math.random()<0.035){const r=Math.random();startWeather(r<0.45?'rain':r<0.8?'turb':'storm');}
  const w=S.weather,tr=w==='rain'?1:w==='storm'?1.25:0,tt=(w==='turb'||w==='storm')?1:0,td=w==='rain'?0.45:w==='storm'?0.9:w==='turb'?0.12:0;
  S.rainI+=(tr-S.rainI)*0.02;S.turbI+=(tt-S.turbI)*0.03;S.darkI+=(td-S.darkI)*0.02;
  if(S.flash>0)S.flash=Math.max(0,S.flash-0.06);if(S.bolt&&--S.bolt.life<=0)S.bolt=null;if(S.hurt>0)S.hurt=Math.max(0,S.hurt-0.05);
  if(S.turbI>0.3)shake=Math.max(shake,1.5*S.turbI);
}
function strike(){
  const hitP=player.alive&&Math.random()<0.22;let tx,ty;
  if(hitP){tx=player.x;ty=player.y;}else{tx=camX+rand(0.08,0.92)*viewW;ty=Math.min(groundY(tx),camY+viewH+20);}
  const sx=tx+rand(-160,160),sy=camY-30,pts=[[sx,sy]];for(let i=1;i<12;i++){const t=i/12;pts.push([lerp(sx,tx,t)+rand(-28,28),lerp(sy,ty,t)]);}pts.push([tx,ty]);
  const br=[];for(let k=0;k<2;k++){const p=pts[randi(3,8)];let bx=p[0],by=p[1];const b=[[bx,by]];for(let m=0;m<4;m++){bx+=rand(-40,40);by+=rand(20,45);b.push([bx,by]);}br.push(b);}
  S.bolt={pts,br,life:16};S.flash=1;sfx('thunder');
  if(hitP){player.damage(15,'lightning');toast('번개에 맞았습니다! 내구도 -15','bad');spark(tx,ty,'#dfeaff');spark(tx,ty,'#ffffff');}
}
let rain=[],glass=[],wind=[];
const newDrop=()=>({x:rand(0,viewW),y:rand(-viewH*0.2,viewH),r:rand(6,18),vy:rand(0.05,0.4),life:randi(200,600)});
function initFx(){rain=Array.from({length:Math.round(viewW*viewH/3600)},()=>({x:rand(0,viewW),y:rand(0,viewH),l:rand(12,24),s:rand(14,22)}));glass=Array.from({length:26},newDrop);wind=Array.from({length:28},()=>({x:rand(0,viewW),y:rand(0,viewH),l:rand(60,160),s:rand(10,20)}));}
function fxStep(){
  if(S.rainI>0.01){for(const d of rain){d.y+=d.s*TS;d.x-=d.s*0.22*TS;if(d.y>viewH){d.y=-d.l;d.x=rand(0,viewW+200);}if(d.x<-20)d.x+=viewW+40;}for(const g of glass){g.y+=g.vy;if(--g.life<=0||g.y>viewH+20)Object.assign(g,newDrop());}}
  if(S.turbI>0.01)for(const w of wind){w.x-=w.s;if(w.x<-w.l){w.x=viewW+rand(0,200);w.y=rand(0,viewH);}}
}

// ---------- canvas hooks: sky (before) and overlays (after) ----------
const SKY={lt:[92,170,240],lb:[205,234,255],ht:[26,62,140],hb:[120,170,230]};
canvas.on('before:render',({ctx})=>{
  const cAlt=-(camY+viewH/2),t=clamp(cAlt/2600,0,1),d=S.darkI;
  let top=mixC(SKY.lt,SKY.ht,t),bot=mixC(SKY.lb,SKY.hb,t);[top,bot]=skyTint(top,bot);if(d>0){top=mixC(top,[58,66,80],d*0.8);bot=mixC(bot,[110,118,128],d*0.8);}
  const g=ctx.createLinearGradient(0,0,0,viewH);g.addColorStop(0,rgb(top));g.addColorStop(1,rgb(bot));ctx.fillStyle=g;ctx.fillRect(0,0,viewW,viewH);
  drawSkyNight(ctx);const sa=(1-Math.min(1,d*1.4))*(1-S.night);if(sa>0.03){const sx=viewW*0.8,sy=clamp(130-(cAlt-800)*0.04,40,230),gl=ctx.createRadialGradient(sx,sy,10,sx,sy,140);
    gl.addColorStop(0,`rgba(255,250,215,${0.55*sa})`);gl.addColorStop(1,'rgba(255,250,215,0)');ctx.fillStyle=gl;ctx.fillRect(sx-140,sy-140,280,280);
    ctx.fillStyle=`rgba(255,248,220,${sa})`;ctx.beginPath();ctx.arc(sx,sy,30,0,6.283);ctx.fill();}
});
canvas.on('after:render',({ctx})=>{
  ctx.save();const cx=viewW/2,cy=viewH/2;drawPre(ctx);
  if(S.btT>0){ctx.fillStyle='rgba(110,80,210,0.12)';ctx.fillRect(0,0,viewW,viewH);const bv=ctx.createRadialGradient(cx,cy,Math.min(viewW,viewH)*0.3,cx,cy,Math.hypot(cx,cy));bv.addColorStop(0,'rgba(70,40,140,0)');bv.addColorStop(1,'rgba(70,40,140,0.4)');ctx.fillStyle=bv;ctx.fillRect(0,0,viewW,viewH);}
  drawNight(ctx);
  if(player&&player.alive){const a=-player.y;if(a>CLOUD_LO&&a<CLOUD_HI){ctx.fillStyle='rgba(255,255,255,0.07)';ctx.fillRect(0,0,viewW,viewH);}}
  if(S.rainI>0.01&&SET.rain>0){const I=Math.min(S.rainI,1.25)*SET.rain;
    ctx.fillStyle=`rgba(52,62,80,${0.34*I})`;ctx.fillRect(0,0,viewW,viewH);
    ctx.strokeStyle=`rgba(200,215,240,${0.5*Math.min(I,1)})`;ctx.lineWidth=1.2;ctx.beginPath();const n=Math.floor(rain.length*Math.min(1,I));
    for(let i=0;i<n;i++){const r=rain[i];ctx.moveTo(r.x,r.y);ctx.lineTo(r.x+r.l*0.22,r.y-r.l);}ctx.stroke();
    for(const g of glass){const gr=ctx.createRadialGradient(g.x-g.r*0.3,g.y-g.r*0.3,1,g.x,g.y,g.r);gr.addColorStop(0,`rgba(255,255,255,${0.22*I})`);gr.addColorStop(0.7,`rgba(180,200,225,${0.12*I})`);gr.addColorStop(1,`rgba(40,50,70,${0.22*I})`);ctx.fillStyle=gr;ctx.beginPath();ctx.arc(g.x,g.y,g.r,0,6.283);ctx.fill();}
    const vg=ctx.createRadialGradient(cx,cy,Math.min(viewW,viewH)*0.2,cx,cy,Math.hypot(cx,cy));vg.addColorStop(0,'rgba(20,26,38,0)');vg.addColorStop(1,`rgba(20,26,38,${0.6*Math.min(I,1)})`);ctx.fillStyle=vg;ctx.fillRect(0,0,viewW,viewH);}
  if(S.turbI>0.01){ctx.strokeStyle=`rgba(255,255,255,${0.22*S.turbI})`;ctx.lineWidth=1.5;ctx.beginPath();for(const w of wind){ctx.moveTo(w.x,w.y);ctx.quadraticCurveTo(w.x+w.l/2,w.y+Math.sin(frame*0.1+w.y)*6,w.x+w.l,w.y);}ctx.stroke();}
  if(S.bolt){const b=S.bolt,dr=pts=>{ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0]-camX,p[1]-camY):ctx.moveTo(p[0]-camX,p[1]-camY));ctx.stroke();};
    ctx.shadowColor='#bcd7ff';ctx.shadowBlur=18;ctx.strokeStyle='#ffffff';ctx.lineWidth=3.2;dr(b.pts);ctx.lineWidth=1.4;b.br.forEach(dr);ctx.shadowBlur=0;}
  if(S.flash>0){ctx.fillStyle=`rgba(235,240,255,${S.flash*0.6})`;ctx.fillRect(0,0,viewW,viewH);}
  if(player){let g=clamp((-player.y-WARN_ALT)/(STALL_ALT-WARN_ALT),0,1);if(player.stalled)g=Math.max(g,0.9);
    if(g>0.01&&player.alive){const vg=ctx.createRadialGradient(cx,cy,Math.min(viewW,viewH)*(0.5-0.3*g),cx,cy,Math.hypot(cx,cy));vg.addColorStop(0,'rgba(128,128,130,0)');vg.addColorStop(1,`rgba(118,118,122,${0.5+0.42*g})`);ctx.fillStyle=vg;ctx.fillRect(0,0,viewW,viewH);
      ctx.fillStyle=`rgba(128,128,132,${0.14*g})`;ctx.fillRect(0,0,viewW,viewH);ctx.lineWidth=12+34*g;ctx.strokeStyle=`rgba(140,140,145,${0.9*g})`;ctx.strokeRect(0,0,viewW,viewH);}}
  if(S.boss&&S.boss.state==='fly'){const B=S.boss;for(const pt of B.parts){if(pt.broken)continue;const sx=pt.x-camX,sy=pt.y-camY,pw=pt.pd.w,ph=pt.pd.h;if(sx<-80||sx>viewW+80||sy<-80||sy>viewH+80)continue;
    if(pt.pd.k==='core'){ctx.lineWidth=2.5;if(B.coreOpen){ctx.strokeStyle=`rgba(255,77,109,${0.55+0.35*Math.sin(frame*0.2)})`;ctx.setLineDash([]);}else{ctx.strokeStyle='rgba(156,220,255,0.55)';ctx.setLineDash([6,6]);}
      ctx.beginPath();ctx.ellipse(sx,sy,pw/2+8,ph/2+8,0,0,6.283);ctx.stroke();ctx.setLineDash([]);if(!B.coreOpen)continue;}
    if(pt.hp<pt.maxHp){const bw=Math.max(30,Math.min(70,pw*0.6)),bx=sx-bw/2,by=sy-ph/2-12;ctx.fillStyle='rgba(0,0,0,0.55)';ctx.fillRect(bx-1,by-1,bw+2,6);ctx.fillStyle=pt.hp/pt.maxHp<0.3?'#ff4d3d':'#ffd23f';ctx.fillRect(bx,by,bw*pt.hp/pt.maxHp,4);}}}
  for(const e of ents){if(e.type!=='downed'||!e.timed||e.dead)continue;const sx=e.x-camX,sy=e.y-camY-62;if(sx<-60||sx>viewW+60||sy<-60||sy>viewH+60)continue;
    ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,0.45)';ctx.beginPath();ctx.arc(sx,sy,15,0,6.283);ctx.stroke();
    if(!e.burning){ctx.strokeStyle='#ffd23f';ctx.beginPath();ctx.arc(sx,sy,15,-Math.PI/2,-Math.PI/2+6.283*e.tl/300);ctx.stroke();ctx.fillStyle='#fff';ctx.font='700 15px "Noto Sans KR",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(Math.ceil(e.tl/60)),sx,sy+1);}
    else if(frame%10<6){ctx.fillStyle='#ff4d3d';ctx.beginPath();ctx.arc(sx,sy,13,0,6.283);ctx.fill();ctx.fillStyle='#fff';ctx.font='900 16px "Noto Sans KR",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('!',sx,sy+1);}}
  if(gunner&&player===gunner&&gunner.near){const e=gunner.near.e,sx=e.x-camX,sy=e.y-camY-44,k=gunner.near.key,txt=`${S.two?k:(k==='↓'?'↓ / S':'↑ / W')}  ${gunner.near.label}`;ctx.font='700 13px "Noto Sans KR",sans-serif';const w=ctx.measureText(txt).width+18;
    ctx.fillStyle='rgba(26,32,20,0.88)';ctx.fillRect(sx-w/2,sy-12,w,24);ctx.strokeStyle='#7dff9a';ctx.lineWidth=1.5;ctx.strokeRect(sx-w/2,sy-12,w,24);ctx.fillStyle='#f4f1e6';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,sx,sy+1);}
  drawHints(ctx);
  if(player&&player.alive&&SET.arrows){ctx.globalAlpha=1-0.5*Math.min(S.rainI,1);const m=28;
    for(const e of ents){if(e.dead||!e.ind)continue;const sx=e.x-camX,sy=e.y-camY;if(sx>-20&&sx<viewW+20&&sy>-20&&sy<viewH+20)continue;
      const dx=sx-cx,dy=sy-cy,k=Math.min((cx-m)/Math.abs(dx||1e-6),(cy-m)/Math.abs(dy||1e-6)),d=dist(e.x,e.y,player.x,player.y);if(d>2600&&e.kind!=='gunner'&&!e.isBoss&&!(S.vs&&e.kind==='player'))continue;
      const z=e.isBoss?16:e.big||e.kind==='gunner'?12:8;ctx.save();ctx.translate(cx+dx*k,cy+dy*k);ctx.rotate(Math.atan2(dy,dx));ctx.fillStyle=e.ind;ctx.strokeStyle='rgba(0,0,0,0.6)';ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(z,0);ctx.lineTo(-z,-z*0.8);ctx.lineTo(-z*0.5,0);ctx.lineTo(-z,z*0.8);ctx.closePath();ctx.stroke();ctx.fill();ctx.restore();}}
  ctx.restore();
});

// ---------- HUD ----------
const hud=$('hud'),hpI=document.querySelector('#hpBar>i'),spI=document.querySelector('#spBar>i'),wI=document.querySelector('#wBar>i');
const fmtT=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
$('altG').style.background=(()=>{const p=a=>(a/2700*100).toFixed(1)+'%';return `linear-gradient(to top,#5a9535 0 ${p(120)},#4f8fd9 ${p(120)} ${p(CLOUD_LO)},#e4ecf6 ${p(CLOUD_LO)} ${p(CLOUD_HI)},#4f8fd9 ${p(CLOUD_HI)} ${p(WARN_ALT)},#9a9a9e ${p(WARN_ALT)} ${p(STALL_ALT)},#e5392b ${p(STALL_ALT)} 100%)`;})();
function updHud(){
  const p=player;if(!p)return;let nm,hp,mx,spw,spt;
  if(p.kind==='gunner'){nm=S.two?'2P 스틱맨':'스틱맨';hp=p.hp;mx=p.maxHp;spw=p.near?100:0;spt=p.near?`${p.near.key} ${p.near.label}`:'전차·트럭·부서진 비행기에 점프해서 올라타기';}
  else if(p.type==='rover'){nm=p.spec.name;hp=p.hp;mx=p.spec.hp;spw=(1-p.fireCD/p.rate)*100;spt=`${p.spec.wName}${p.vt==='tank'?` ${Math.round(p.elev*DEG)}° (${KN('u')}${KN('d')})`:''} · ${document.body.classList.contains('touch')?'특수 버튼':S.two?`${KN('s')}·2P ${KN('u2')}`:KN('s')} 내리기`;}
  else{const s=p.spec;nm=s.name;hp=p.hp;mx=s.hp;spw=s.sp==='none'?0:(1-p.spCD/s.spCD)*100;spt=s.sp==='none'?'특수무기 없음':p.spCD<=0?`${s.spName} 준비${document.body.classList.contains('touch')?'':` (${KN('s')})`}`:`${s.spName} ${Math.ceil(p.spCD/60)}초`;}
  const hr=hp/mx;$('hName').textContent=nm;hpI.style.width=(hr*100)+'%';hpI.style.background=hr<0.3?'#e5392b':hr<0.6?'#f2c230':'#7bd148';
  $('hpT').textContent=`${p.kind==='gunner'?'체력':'내구도'} ${Math.ceil(hp)} / ${mx}`;spI.style.width=spw+'%';$('spT').textContent=spt;updBT();
  $('hScore').textContent=S.score.toLocaleString();$('hSub').textContent=`웨이브 ${S.level} · ${fmtT(S.time)} · 격추 ${S.kills}`;
  const alt=Math.max(0,Math.round(-p.y));$('altM').style.bottom=clamp(alt/2700,0,1)*100+'%';$('altT').textContent=alt+'m';$('altT').style.bottom=clamp(alt/2700,0,1)*100+'%';
  $('hBL').textContent=`속도 ${p.sonic?'마하 '+(p.speed/(p.spec.speed*1.65)).toFixed(2):Math.round(p.speed*60)+' km/h'} · 고도 ${alt} m`;
  if(S.weather){$('wName').textContent=`${WX[S.weather].n} ${Math.ceil(S.wT)}초`;wI.style.width=(S.wT/20*100)+'%';}else{$('wName').textContent='맑음';wI.style.width='0';}
  if(gunner&&S.two){const gI=document.querySelector('#gripBar>i'),gr=gunner.state==='ride';gI.style.width=(gr?Math.max(0,gunner.grip):0)+'%';gI.style.background=gunner.grip<30?'#e5392b':'#5df2ff';
    $('gripT').textContent=gunner.state==='pilot'?`탈취기 조종 · 내구도 ${Math.ceil(gunner.pl.hp)}/${gunner.pl.spec.hp}`:gunner.state==='leap'?'점프!':gunner.avatar?`지상전 · 체력 ${Math.ceil(gunner.hp)}/${gunner.maxHp}`:gr?`균형 ${Math.max(0,Math.ceil(gunner.grip))}${gunner.brace?' · 꽉 잡는 중':''}`:gunner.state==='ground'?'지상 대기 — 낮게 날아가 구출':'낙하산 하강 — 가까이 날아가 구출';$('p2S').textContent=gunner.state==='pilot'?'적기 조종':gunner.state==='leap'?'점프':gunner.avatar?'스틱맨 조종':gr?'탑승 중':'추락';if(gunner.state==='pilot'){gI.style.width=(gunner.pl.hp/gunner.pl.spec.hp*100)+'%';gI.style.background='#7df9ff';}}
  const B=S.boss;$('bossHud').classList.toggle('hidden',!B);
  if(B){const core=B.core,rq=B.parts.filter(q=>q.pd.k!=='core'),left=rq.filter(q=>!q.broken&&!q.pd.opt).length,bi=document.querySelector('#bBar>i');
    $('bSub').textContent=B.state==='dying'?'격파!':B.coreOpen?`${core.pd.n} 노출 — 집중 공격!`:`필수 부품 ${left}개 남음 · ${core.pd.n} 잠김`;
    bi.style.width=(core.hp/core.maxHp*100)+'%';bi.style.background=B.coreOpen?'#ff4d6d':'#7d8a99';
    document.querySelectorAll('#bChips .chip').forEach((c,i)=>c.classList.toggle('x',!!rq[i]&&rq[i].broken));}
  $('stall').classList.toggle('hidden',!(p.alive&&p.stalled));$('hurt').style.opacity=S.hurt;
  const cb=$('combo');if(S.combo>=2){cb.classList.remove('hidden');$('cbN').textContent=S.combo;$('cbM').textContent='×'+comboMult(S.combo);$('cbBar').style.width=(S.comboT/COMBO_WIN*100)+'%';cb.classList.toggle('hot',comboMult(S.combo)>=3);}else cb.classList.add('hidden');
  updMissions();updKeybar();if(S.vs)vsHud(player===S.vs.p[1]?1:0);
  $('wName').textContent=(SET.daynight?(S.night>0.5?'밤 · ':S.tod>0.46&&S.tod<0.6?'노을 · ':S.tod>0.86&&S.tod<0.97?'새벽 · ':'낮 · '):'')+$('wName').textContent;
}
function toast(msg,type=''){const box=$('toasts'),d=document.createElement('div');d.className='toast '+type;d.textContent=msg;box.appendChild(d);
  setTimeout(()=>d.classList.add('out'),2300);setTimeout(()=>d.remove(),2800);while(box.children.length>3)box.firstChild.remove();}

// ---------- sound (Web Audio) ----------
let AC=null,master=null,lpf=null,sfxBus=null,engBus=null,eng=null,noise=null,muted=false;const lastS={};
function initAudio(){if(AC){AC.resume&&AC.resume();return;}try{AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();lpf=AC.createBiquadFilter();lpf.type='lowpass';lpf.frequency.value=20000;master.connect(lpf).connect(AC.destination);sfxBus=AC.createGain();engBus=AC.createGain();sfxBus.connect(master);engBus.connect(master);applyVol();
  const len=AC.sampleRate*2;noise=AC.createBuffer(1,len,AC.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;}catch(e){AC=null;}}
function envG(t,peak,dur){const g=AC.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+0.006);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);return g;}
function tone(type,f0,f1,dur,vol,delay=0){const t=AC.currentTime+delay,o=AC.createOscillator(),g=envG(t,vol,dur);o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(f1,20),t+dur);o.connect(g).connect(sfxBus);o.start(t);o.stop(t+dur+0.02);}
function nz(dur,vol,ft,f0,f1){const t=AC.currentTime,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=envG(t,vol,dur);s.buffer=noise;f.type=ft;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(f1,20),t+dur);s.connect(f).connect(g).connect(sfxBus);s.start(t,Math.random());s.stop(t+dur+0.05);}
function sfx(n){if(!AC||muted||S.mode==='menu')return;const now=performance.now(),gap={shoot:55,cannon:80,eshoot:90,shoot2:70,graze:45,hit:60,boom:70,flak:90,flakfire:120,hurt:90}[n]||0;if(gap&&now-(lastS[n]||0)<gap)return;lastS[n]=now;
  try{switch(n){case 'shoot':nz(0.06,0.12,'highpass',2400,900);break;case 'cannon':nz(0.13,0.28,'lowpass',1500,200);break;case 'eshoot':nz(0.05,0.05,'bandpass',1500,800);break;case 'shoot2':nz(0.05,0.07,'bandpass',3200,1600);break;
    case 'hit':tone('square',600,200,0.05,0.04);break;case 'hurt':nz(0.15,0.25,'lowpass',900,200);break;case 'boom':nz(0.55,0.5,'lowpass',900,60);break;
    case 'bigboom':nz(1.1,0.7,'lowpass',600,40);tone('sine',90,30,0.6,0.4);break;case 'thunder':nz(2.2,0.9,'lowpass',500,40);nz(0.25,0.5,'highpass',3000,800);break;
    case 'flak':nz(0.3,0.25,'lowpass',1200,150);break;case 'flakfire':nz(0.12,0.12,'lowpass',700,150);break;
    case 'stall':tone('square',880,880,0.12,0.07);tone('square',880,880,0.12,0.07,0.2);break;case 'pickup':tone('triangle',520,1040,0.25,0.15);break;
    case 'graze':tone('sine',1700,2600,0.07,0.05);break;case 'btOn':tone('sine',700,110,0.7,0.16);nz(0.5,0.12,'lowpass',1800,150);break;case 'btOff':tone('sine',160,640,0.35,0.1);break;
    case 'rumble':{const t=AC.currentTime,sr=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),o=AC.createOscillator(),og=AC.createGain();sr.buffer=noise;sr.loop=true;f.type='lowpass';f.frequency.setValueAtTime(120,t);f.frequency.linearRampToValueAtTime(900,t+1.5);
      g.gain.setValueAtTime(0.001,t);g.gain.linearRampToValueAtTime(0.5,t+1.45);g.gain.linearRampToValueAtTime(0.0001,t+1.52);o.type='sawtooth';o.frequency.setValueAtTime(38,t);o.frequency.linearRampToValueAtTime(95,t+1.5);og.gain.setValueAtTime(0.001,t);og.gain.linearRampToValueAtTime(0.18,t+1.45);og.gain.linearRampToValueAtTime(0.0001,t+1.52);
      sr.connect(f).connect(g).connect(sfxBus);o.connect(og).connect(sfxBus);sr.start(t);sr.stop(t+1.6);o.start(t);o.stop(t+1.6);}break;
    case 'sonicboom':nz(1.5,0.95,'lowpass',800,30);tone('sine',75,26,1.0,0.8);nz(0.18,0.55,'highpass',2600,900);break;case 'siren':for(let i=0;i<3;i++){tone('sawtooth',520,880,0.42,0.06,i*0.5);}break;
    case 'missile':nz(0.45,0.15,'bandpass',700,2400);break;
    case 'radio':nz(0.06,0.06,'bandpass',2200,1800);tone('square',1250,1250,0.05,0.025,0.05);tone('square',1650,1650,0.05,0.025,0.11);break;
    case 'combo':tone('triangle',660,660,0.08,0.09);tone('triangle',880,880,0.08,0.09,0.07);tone('triangle',1320,1320,0.14,0.09,0.14);break;
    case 'medal':tone('triangle',784,784,0.12,0.1);tone('triangle',988,988,0.12,0.1,0.11);tone('triangle',1175,1175,0.3,0.11,0.22);break;
    case 'dock':tone('sine',880,1760,0.18,0.12);tone('sine',1320,1320,0.25,0.08,0.12);break;
    case 'pop':nz(0.12,0.3,'highpass',1800,600);tone('sine',1200,300,0.15,0.08);break;
    case 'jump':tone('sine',320,900,0.16,0.08);break;
    case 'siren1':tone('sawtooth',600,900,0.3,0.05);break;
    case 'chain':tone('sawtooth',220,880,0.4,0.07);nz(0.6,0.3,'lowpass',700,60);break;
    case 'laser':tone('sawtooth',1900,500,0.22,0.07);tone('sine',2600,1200,0.18,0.05);nz(0.12,0.1,'highpass',3000,800);break;
    case 'bigLaser':tone('sawtooth',300,900,0.5,0.09);tone('sine',1400,700,1.4,0.06);nz(1.4,0.12,'bandpass',2200,900);break;
    case 'charge':tone('sine',300,1400,0.9,0.05);break;
    case 'rage':tone('sawtooth',110,55,0.8,0.12);tone('sawtooth',165,82,0.8,0.08);break;}}catch(e){}}
function toggleMute(){muted=!muted;$('mBtn').textContent=muted?'무음':'음';applyVol();}
function applyVol(){if(!AC)return;sfxBus.gain.value=0.43*SET.sfx;engBus.gain.value=0.3*SET.engine;master.gain.value=muted?0:1;applyMusVol();}
function muteAll(on){if(!AC)return;const t=AC.currentTime;master.gain.cancelScheduledValues(t);master.gain.setValueAtTime(on?0:(muted?0:1),t);}
function engineOn(){if(!AC||eng)return;try{const o=AC.createOscillator(),o2=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain(),ns=AC.createBufferSource(),nf=AC.createBiquadFilter(),ng=AC.createGain();
  o.type='sawtooth';o2.type='square';o.frequency.value=60;o2.frequency.value=30;f.type='lowpass';f.frequency.value=380;g.gain.value=0.0001;o.connect(f);o2.connect(f);f.connect(g).connect(engBus);
  ns.buffer=noise;ns.loop=true;nf.type='bandpass';nf.frequency.value=700;nf.Q.value=0.6;ng.gain.value=0.0001;ns.connect(nf).connect(ng).connect(engBus);o.start();o2.start();ns.start();eng={o,o2,ns,g,ng,nf};}catch(e){eng=null;}}
function engineOff(){if(!eng||!AC)return;const e=eng,t=AC.currentTime;eng=null;try{e.g.gain.setTargetAtTime(0.0001,t,0.08);e.ng.gain.setTargetAtTime(0.0001,t,0.08);setTimeout(()=>{try{e.o.stop();e.o2.stop();e.ns.stop();}catch(_){}} ,500);}catch(_){}}
function engineUpd(){if(!eng||!AC)return;const p=player,t=AC.currentTime,pl=p&&p.alive&&p instanceof Player,sn=pl&&p.sonic;let f=0,v=0;
  if(pl){f=55+p.speed*9;v=0.5;}else if(p&&p.alive&&p.type==='rover'){f=40+Math.abs(p.v)*20;v=0.4;}
  if(S.btT>0)f*=0.6;if(sn&&sn.ph==='charge')f*=1+sn.t/90;
  eng.o.frequency.setTargetAtTime(Math.max(30,f),t,0.08);eng.o2.frequency.setTargetAtTime(Math.max(20,f/2),t,0.08);eng.g.gain.setTargetAtTime(v||0.0001,t,0.15);
  eng.ng.gain.setTargetAtTime(pl?Math.min(0.5,0.08+p.speed*0.03)+(sn&&sn.ph==='sup'?0.3:0):0.04,t,0.2);eng.nf.frequency.setTargetAtTime(500+(pl?p.speed*60:0),t,0.2);
  lpf.frequency.setTargetAtTime(S.btT>0||S.kc?900:20000,t,0.1);}

