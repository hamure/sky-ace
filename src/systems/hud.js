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

