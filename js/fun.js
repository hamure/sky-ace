// 스카이 에이스 — 콤보 배율, 보스 킬캠, 황금 표적, 무전 대사
'use strict';
// ---------- 무전: 관제·윙맨·급유기·적 감청 대사를 한 줄씩 띄운다 ----------
const RADIO_WHO={hq:['이글아이','관제'],wing:['버디','윙맨'],tank:['펠리컨','급유기'],foe:['적 무전','감청']};
let radioQ=[],radioCur=null;const radioLast={};
// key: 같은 종류 대사 반복 방지, cd: 그 키의 대기 시간(초), pri: 줄 맨 앞에 끼워 넣기
function radio(who,txt,key,cd=20,pri=0){if(!SET.radio||S.mode!=='play')return;
  if(key){if(radioLast[key]!=null&&S.time-radioLast[key]<cd)return;radioLast[key]=S.time;}
  const m={who,txt};if(pri)radioQ.unshift(m);else{if(radioQ.length>=3)return;radioQ.push(m);}}
function radioReset(){radioQ=[];radioCur=null;for(const k in radioLast)delete radioLast[k];$('radio').classList.add('hidden');}
function radioStep(){
  if(radioCur){const c=radioCur;c.t++;const n=Math.min(c.txt.length,Math.floor(c.t*0.8));if(n!==c.n){c.n=n;$('radioTx').textContent=c.txt.slice(0,n);}
    if(c.t>c.txt.length/0.8+150){radioCur=null;$('radio').classList.add('hidden');}}
  else if(radioQ.length&&!S.kc){const c=radioCur=Object.assign(radioQ.shift(),{t:0,n:0}),w=RADIO_WHO[c.who];
    $('radioWho').textContent=w[0];$('radioRole').textContent=w[1];$('radio').dataset.who=c.who;$('radioTx').textContent='';$('radio').classList.remove('hidden');sfx('radio');}}

// ---------- 화면 가운데 큰 글자 (콤보 단계, 보스 격파) ----------
let calloutT=0;
function callout(txt,col='#ffd23f',ms=1100){const el=$('callout');el.textContent=txt;el.style.color=col;el.classList.remove('hidden','pop');void el.offsetWidth;el.classList.add('pop');
  clearTimeout(calloutT);calloutT=setTimeout(()=>el.classList.add('hidden'),ms);}

// ---------- 콤보: 3초 안에 다음 적을 잡으면 이어지고, 이어질수록 점수 배율이 오른다 ----------
const COMBO_WIN=180;
const comboMult=c=>c>=25?5:c>=15?4:c>=10?3:c>=6?2:c>=3?1.5:1;
const COMBO_TXT={1.5:'콤보!',2:'멋져요!',3:'에이스!',4:'무쌍!',5:'전설!'};
function comboHit(){if(S.mode!=='play'||S.vs)return 1;S.combo++;S.comboT=COMBO_WIN;
  if(S.combo>S.maxCombo){S.maxCombo=S.combo;statMax('combo',S.combo);}
  const m=comboMult(S.combo);if(m>comboMult(S.combo-1)){callout(`${S.combo} 콤보 · ${COMBO_TXT[m]}`,m>=4?'#ff9cf4':'#ffd23f');sfx('combo');
    if(m>=3)radio('wing',pick(m>=5?['전설이 따로 없네!','저 사람 진짜 사람 맞아?']:m>=4?['손이 안 보여!','하늘이 네 거야!']:['연속 격추! 그대로 밀어붙여!','좋아, 리듬 탔어!']),'combo'+m,25);}
  if(S.combo>=10)medal('combo10');if(S.combo>=25)medal('combo25');return m;}
function comboStep(){if(S.comboT>0){S.comboT-=TS;if(S.comboT<=0){S.comboT=0;S.combo=0;}}}

// ---------- 보스 킬캠: 격파 순간 슬로모션 + 줌 + 레터박스 ----------
function startKillcam(b){if(!SET.killcam)return;S.kc={t:0,dur:220,b};document.body.classList.add('killcam');zoomTo(1.22,true);
  setTimeout(()=>callout(`${b.def.name} 격파!`,'#ff9cf4',1800),250);}
function kcScale(){const k=S.kc;if(!k)return 1;return k.t<130?0.2:k.t<210?lerp(0.2,1,(k.t-130)/80):1;}
function kcStep(){const k=S.kc;if(!k)return;k.t++;if(player&&player.alive)player.inv=Math.max(player.inv||0,40);
  if(k.t>=k.dur)endKillcam();}
function endKillcam(){if(!S.kc)return;S.kc=null;document.body.classList.remove('killcam');zoomTo(1,true);}

// ---------- 황금 표적: 잠깐 나타났다 도망가는 보너스 (황금 전투기, 황금 기구) ----------
function spawnGold(){if(count('gold')||count('balloon'))return;
  if(Math.random()<0.5){addEnt(new GoldFighter());radio('hq',pick(['황금 전투기 포착! 놓치지 마라!','레이더에 황금빛 기체! 잡으면 큰 보너스다!']),null,0,1);toast('황금 전투기 출현 — 도망가기 전에 격추!','good');}
  else{addEnt(new GoldBalloon());radio('hq',pick(['황금 기구가 떠 있다. 터뜨려라!','관측 기구 발견, 금빛이다!']),null,0,1);toast('황금 기구 출현 — 날아가기 전에 터뜨리세요!','good');}}
function goldReward(x,y){stat('gold');Prog.gold=(Prog.gold||0)+1;saveProg();medal('gold');if(Prog.gold>=5)unlockPlane('goldrush');
  const q=Math.random();addEnt(new Item(x,y,q<0.4?'energy':q<0.7?'bullet':'sonic'));
  for(let i=0;i<16;i++){const a=rand(0,6.283),v=rand(1.5,4.5);particle(x,y,{r:rand(2.5,4.5),c:pick(['#ffd700','#fff1a8','#e8b923']),vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,life:randi(30,50),s1:0.4,g:0.06,glow:true});}
  radio('wing',pick(['황금 사냥 성공!','반짝반짝하네, 잘했어!']),'goldok',10);sfx('pop');}
class GoldFighter{
  constructor(){const side=Math.random()<0.5?-1:1;
    Object.assign(this,{kind:'enemy',type:'gold',isTarget:true,isPlane:true,gold:true,ind:'#ffd700',x:player.x+side*(viewW*0.6+220),y:-clamp(-player.y+rand(-200,200),450,1500),angle:side>0?Math.PI:0,speed:5.4,hp:42,score:1000,flash:0,vx:0,vy:0,roll:side>0?-1:1,age:0,orb:Math.random()<0.5?1:-1,flee:false,z:Z.ENEMY,cull:80,kinematic:true});
    this.obj=buildGoldPlane();this.body=Bodies.rectangle(this.x,this.y,66,24,{isSensor:true,frictionAir:0,collisionFilter:filt('ENEMY')});}
  update(){this.age+=DT;if(this.flash>0)this.flash-=DT;const Pl=player,dx=Pl.x-this.x,dy=Pl.y-this.y,d=Math.hypot(dx,dy);let want;
    if(!this.flee&&this.age>840){this.flee=true;radio('wing',pick(['황금 전투기가 달아난다!','빨리, 도망가고 있어!']),'goldflee',10);}
    if(this.flee){want=Math.cos(this.angle)>=0?-0.35:-Math.PI+0.35;this.speed=Math.min(8.5,this.speed+0.03*DT);}
    else{want=d<280?Math.atan2(-dy,-dx):d>650?Math.atan2(dy,dx):Math.atan2(dy,dx)+Math.PI/2*this.orb;want+=Math.sin(this.age*0.045)*0.6;}
    const alt=groundY(this.x)-this.y,right=Math.cos(this.angle)>=0;
    if(alt<220)want=right?-0.7:-Math.PI+0.7;else if(-this.y>WARN_ALT-150&&!this.flee)want=right?0.5:Math.PI-0.5;
    this.angle=wrapA(this.angle+clamp(wrapA(want-this.angle),-0.065*DT,0.065*DT));rollStep(this);
    const sp=this.speed+Math.sin(this.angle)*0.8;this.vx=Math.cos(this.angle)*sp;this.vy=Math.sin(this.angle)*sp;this.x+=this.vx*DT;this.y+=this.vy*DT;
    if(frame%3===0)particle(this.x-Math.cos(this.angle)*30+rand(-4,4),this.y-Math.sin(this.angle)*30+rand(-4,4),{r:2.5,c:pick(['#ffd700','#fff1a8']),life:22,s1:0.2,a:0.9,glow:true});
    if(d>2400||(this.flee&&d>1500&&!onScreen(this.x,this.y,200))){this.dead=true;if(this.flee)toast('황금 전투기를 놓쳤습니다');}}
  sync(){syncPlane(this);}
  hurt(n,byP=true){if(this.dead)return;this.hp-=n;this.flash=3;if(Math.random()<0.25)this.orb*=-1;if(this.hp<=0)this.destroy(byP);}
  destroy(byP){this.dead=true;explosion(this.x,this.y,1.2,true);if(byP){award(this);goldReward(this.x,this.y);}
    const o=this.obj;this.obj=null;addEnt(new WreckPiece(o,this.x,this.y,this.vx*0.8,this.vy*0.8,rand(-0.1,0.1),56,18,false));}
}
function buildBalloon(){const g='#e8b923',d='#a87b0a',o=[E(0,-14,24,28,g),P('M -8 -40 Q -16 -14 -8 12 L -3 12 Q -9 -14 -3 -41 Z',d),P('M 8 -40 Q 16 -14 8 12 L 3 12 Q 9 -14 3 -41 Z',d),E(-8,-26,5,9,'rgba(255,255,255,0.45)'),
  L(-14,8,-6,26,'#5a4a2a',1),L(14,8,6,26,'#5a4a2a',1),R(-8,24,16,10,'#7a5530',{rx:2,ry:2}),R(-8,24,16,3,'#5a3c20')];return grp(o,54,78);}
class GoldBalloon{
  constructor(){const dir=player.vx>=0?1:-1;
    Object.assign(this,{kind:'enemy',type:'balloon',isTarget:true,gold:true,ind:'#ffd700',x:player.x+dir*(viewW*0.55+rand(60,260)),hp:28,score:600,flash:0,age:0,life:1500,z:Z.ENEMY,cull:80,kinematic:true,noRot:true,angle:0});
    this.by=-clamp(-player.y+rand(-120,220),420,1500);this.y=this.by;this.obj=buildBalloon();this.body=Bodies.circle(this.x,this.y-8,26,{isSensor:true,frictionAir:0,collisionFilter:filt('ENEMY')});}
  update(){this.age+=DT;if(this.flash>0)this.flash-=DT;this.x-=0.35*DT*(S.turbI>0.3?3:1);this.life-=DT;
    if(this.life<300)this.by-=1.6*DT;this.y=this.by+Math.sin(this.age*0.03)*10;this.angle=Math.sin(this.age*0.025)*0.06;
    if(frame%8===0)particle(this.x+rand(-18,18),this.y+rand(-30,10),{r:2,c:'#fff1a8',life:20,s1:0.2,glow:true});
    if(this.life<=0||Math.abs(this.x-player.x)>3000){this.dead=true;if(this.life<=0)toast('황금 기구가 날아갔습니다');}}
  sync(){const o=this.obj;o.left=this.x;o.top=this.y;o.angle=this.angle*DEG;o.opacity=this.flash>0?0.6:1;}
  hurt(n,byP=true){if(this.dead)return;this.hp-=n;this.flash=3;if(this.hp<=0){this.dead=true;if(byP){award(this);goldReward(this.x,this.y);}
    for(let i=0;i<14;i++)particle(this.x+rand(-20,20),this.y+rand(-30,10),{r:rand(3,6),c:pick(['#e8b923','#a87b0a','#fff1a8']),vx:rand(-2,2),vy:rand(-2,1),life:randi(25,45),s1:0.5,g:0.05});}}
}
