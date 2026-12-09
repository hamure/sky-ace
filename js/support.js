// 스카이 에이스 — 아군 급유기 도킹, 기절한 적기 위에 올라타 쉬기, 2P 스틱맨 공중 탈취
'use strict';
// ---------- 급유기: 뒤로 늘어진 바스켓에 기수를 2초간 대면 수리 + 불릿타임 충전 ----------
const TANKER_MAP={'#6e7652':'#e4e8ee','#4b5139':'#5f7d9e'};
function spawnTanker(){if(S.vs&&S.vs.items===false)return;addEnt(new Tanker());toast('급유기 도착 — 뒤에 늘어진 바스켓에 기수를 2초간 대면 수리·충전','good');
  radio('tank',pick(['펠리컨 도착! 뒤쪽 바스켓에 기수를 2초간 대.','급유 지원 왔다. 속도 맞추고 바스켓에 붙어.']),null,0,1);}
class Tanker{
  constructor(){const pl=player,dir=Math.cos(pl.angle)>=0?1:-1;
    Object.assign(this,{kind:'ally',type:'tanker',ind:'#7dff9a',dir,age:0,state:'in',prog:0,sp:0,lt:0,ht:0,near:false,lock:false,z:Z.ENEMY-0.1,cull:280,angle:0});
    this.x=pl.x-dir*(viewW*0.75);this.alt=clamp(-pl.y-40,650,1500);this.y=-this.alt;this.bx=this.x;this.by=this.y;
    this.obj=recolor(buildTransport(),TANKER_MAP);this.obj.flipX=dir<0;}
  update(){const pl=player,inP=pl instanceof Player&&pl.alive,v=(inP?pl.spec.speed:5)*0.95,ah=(this.x-pl.x)*this.dir;this.age+=DT;
    if(this.state==='in'){this.sp=ah<240?Math.max(v*1.5,(pl.speed||0)*1.15):v;if(ah>=240){this.state='hold';this.ht=0;}}
    else if(this.state==='hold'){this.ht+=DT;this.sp=ah>900?v*0.6:ah<-400?v*1.45:v;if(this.ht>2700)this.leave(false);}
    else{this.sp=v*1.25;this.alt+=1.1*DT;if((this.lt+=DT)>200&&!onScreen(this.x,this.y,300))this.dead=true;}
    this.x+=this.dir*this.sp*DT;this.y=-this.alt+Math.sin(this.age*0.02)*5;
    this.bx=this.x-this.dir*175+Math.sin(this.age*0.031)*4;this.by=this.y+60+Math.sin(this.age*0.047)*7;
    this.near=false;this.lock=false;
    if(this.state==='hold'&&inP&&!pl.perch){const c=Math.cos(pl.angle),s=Math.sin(pl.angle),nx=pl.x+c*pl.spec.nose,ny=pl.y+s*pl.spec.nose,d=dist(nx,ny,this.bx,this.by);
      this.near=dist(pl.x,pl.y,this.bx,this.by)<300;
      if(d<38&&c*this.dir>0.8){this.lock=true;this.prog+=MS;pl.x+=(this.bx-nx)*0.14;pl.y+=(this.by-ny)*0.14;const lv=this.dir>0?0:Math.PI;pl.angle=wrapA(pl.angle+wrapA(lv-pl.angle)*0.12);pl.speed+=(this.sp-pl.speed)*0.2;
        if(frame%6===0)particle(this.bx,this.by,{r:3,c:'#bfe8ff',life:14,s1:0.4,vy:0.4});if(this.prog>=120)this.complete(pl);}
      else this.prog=Math.max(0,this.prog-2*MS);}
    else this.prog=Math.max(0,this.prog-2);}
  complete(pl){pl.heal(Math.round(pl.spec.hp*0.6));S.bt=100;S.btReady=true;const sc=Math.round(300*DF().score);S.score+=sc;popText(pl.x,pl.y-40,`급유 완료 +${sc}`,'#7dff9a');
    toast('급유 완료 — 내구도 +60% · 불릿타임 게이지 가득','good');sfx('dock');stat('docks');medal('dock');
    radio('tank',pick(['급유 완료! 행운을 빈다, 에이스.','탱크 가득! 이제 가서 혼내 줘.']),null,0,1);this.leave(true);}
  leave(done){if(this.state==='out')return;this.state='out';this.lt=0;this.prog=0;if(!done)radio('tank','연료가 바닥났다, 기지로 돌아간다.','tankout',5);}
  sync(){const o=this.obj;o.left=this.x;o.top=this.y;}
}

// ---------- 충격파로 기절한 적기 위에 올라타기: 쉬면서 회복, 적탄은 적기가 대신 맞는다 ----------
const SHIELDABLE={eshot:1,flakshell:1,emissile:1,shrap:1,etshell:1,ebomb:1};
function perchTry(p){if(p.perchCD>0||p.stalled||!p.alive)return;
  for(const e of ents){if(e.type!=='fighter'||!e.stun||e.dead||e.perched)continue;const dx=p.x-e.x,dy=p.y-e.y;
    if(Math.abs(dx)<46&&dy<-8&&dy>-60&&p.vy>-1.3&&groundY(e.x)-e.y>170){perchOn(p,e);return;}}}
function perchOn(p,e){p.perch=e;e.perched=p;e.shield=14;p.pT=0;p.blk=0;sfx('dock');medal('perch');
  if(!S.perchTip){S.perchTip=true;toast(`적기 위에 착지! 쉬는 동안 내구도 회복 · 적탄을 막아 줘요 · ${S.two?'W':'↑'}로 이륙`,'good');}
  radio('wing',pick(['적기 위에서 쉬어 간다고? 대담한데!','공짜 택시네!']),'perch',25);}
function perchStep(p,D,K){const e=p.perch;if(!e||e.dead||!e.stun){perchOff(p,false);return false;}
  p.pT+=D;p.x=e.x;p.y=e.y-25;p.vx=e.vx;p.vy=e.vy;p.speed=Math.max(1.6,Math.hypot(e.vx,e.vy));
  const lv=e.vx>=0?0:Math.PI;p.angle=wrapA(p.angle+wrapA(lv-p.angle)*Math.min(1,0.18*D));rollStep(p);p.dA=0;p.pa=p.angle;
  p.heal(0.1*D);if(p.spCD>0)p.spCD-=D;
  for(const q of ents){if(q.dead||!SHIELDABLE[q.kind])continue;if(dist(q.x,q.y,e.x,e.y)>56&&dist(q.x,q.y,p.x,p.y)>58)continue;
    q.dead=true;if(q.kind==='emissile'){explosion(q.x,q.y,0.7);e.shield-=3;}else if(q.kind==='flakshell'){flakPuff(q.x,q.y);e.shield-=1;}else{spark(q.x,q.y,'#dff4ff');e.shield-=1;}
    e.flash=3;if(++p.blk%3===1)popText(e.x,e.y+18,'막음!','#9cdcff');}
  if(took('u')||(K.ty<-0.6&&p.pT>30)||p.pT>540||e.shield<=0||groundY(e.x)-e.y<120){perchOff(p,true);return false;}
  if(K.f&&p.fireCD<=0)p.shoot();if(K.s&&p.spCD<=0)p.special();
  return true;}
function perchOff(p,launch){const e=p.perch;p.perch=null;p.perchCD=100;
  if(e&&!e.dead){e.perched=null;if(e.shield<=0)e.hurt(999,true);}
  if(launch&&p.alive){p.angle=Math.cos(p.angle)>=0?-0.55:-Math.PI+0.55;p.speed=Math.max(p.speed,p.spec.speed);p.vx=Math.cos(p.angle)*p.speed;p.vy=Math.sin(p.angle)*p.speed;p.inv=Math.max(p.inv,30);}}

// ---------- 2P 공중 탈취: 비행기 위의 스틱맨이 가까운 적 전투기로 뛰어 옮겨 타고 직접 조종 ----------
function skyTarget(g){let best=null,bd=1e9;for(const e of ents){if(e.dead||e.type!=='fighter'||e.perched)continue;const d=dist(g.x,g.y,e.x,e.y);if(d<(e.stun?340:240)&&d<bd){bd=d;best=e;}}return best;}
function skyjack(g,e){e.dead=true;award(e);const sc=Math.round(300*DF().score);S.score+=sc;S.skyjacks++;popText(e.x,e.y-44,`공중 탈취 +${sc}`,'#7df9ff');
  const w=addEnt(new Wingman(CAPTURED[e.v],{x:e.x,y:e.y,angle:e.angle,hpFrac:clamp(e.hp/30,0.5,1)}));w.speed=Math.max(w.speed,e.speed||4);
  g.pl=w;Object.assign(g,{state:'pilot',kinematic:true,gScale:0,ind:null});g.body.isSensor=true;g.body.collisionFilter.mask=0;S.reorder=true;
  if(e.v!=='C')unlockPlane(e.v==='A'?'biplane':'shark');medal('skyjack');stat('skyjacks');sfx('pickup');
  toast('2P 공중 탈취! 2P: ←→ 회전 · Enter 사격 · 1P 가까이에서 ↑ 돌아가기','good');
  radio('foe',pick(['아군기가 탈취당했다! 저 스틱맨을 잡아!','뭐야, 사람이 날아서 옮겨 탔어?!']),'skyjack',20,1);}
class Wingman extends Player{ // 2P가 조종하는 탈취기 (화면 밖으로는 못 나간다)
  constructor(spec,o){super(spec,Object.assign({noSkin:true},o));this.type='wingman';this.inv=60;}
  ctl(){return this.ghost?{tx:0,ty:0}:{l:keys.l2,r:keys.r2,u:false,d:false,f:keys.f2||mouse.l,s:false,tx:0,ty:0};}
  update(){super.update();if(this.dead)return;
    if(this.x<camX+70)this.x=camX+70;else if(this.x>camX+viewW-70)this.x=camX+viewW-70;
    if(this.y<camY+80)this.y=camY+80;else if(this.y>camY+viewH-60)this.y=camY+viewH-60;}
  die(){if(!this.alive)return;this.alive=false;this.dead=true;const o=this.obj;this.obj=null;airBurst(this,o);if(gunner)gunner.inv=Math.max(gunner.inv||0,60);
    const g=gunner;if(g&&g.pl===this&&g.state==='pilot'){g.detach(true);g.pl=pilot&&pilot.alive?pilot:null;toast('2P 탈취기 격추! 스틱맨은 낙하산으로 — 1P가 가까이 날아가 구출하세요','bad');}}
  ditch(){this.ghost=true;this.alive=false;this.dead=true;const o=this.obj;this.obj=null;
    addEnt(new WreckPiece(o,this.x,this.y,this.vx*0.8,this.vy*0.6,rand(-0.05,0.05),60,20,false));}
}
// 탈취한 적기는 내구도가 다하면 공중에서 바로 폭발해 산산조각 난다 (잔해 없음, 조종사는 낙하산 탈출)
const isCaptured=sp=>Object.values(CAPTURED).includes(sp);
function airBurst(p,o){const x=p.x,y=p.y;if(o)killObj(o);explosion(x,y,2.6,true);explosion(x+rand(-20,20),y+rand(-14,14),1.4);shake=Math.max(shake,12);
  const cols=(p.spec.id==='capA'?['#b83a2e','#7d2119']:['#5d6b4e','#3d4733']).concat(['#444','#777']);
  for(let i=0;i<18;i++){const a=rand(0,6.283),v=rand(2,7);particle(x,y,{r:rand(2.5,5),c:pick(cols),vx:Math.cos(a)*v+(p.vx||0)*0.4,vy:Math.sin(a)*v-1.5,g:0.14,drag:0.98,life:randi(40,70),s1:0.6,glow:false});}
  for(let i=0;i<6;i++)particle(x,y,{r:rand(8,14),c:pick(FIRE),vx:rand(-2,2),vy:rand(-2,1),life:randi(20,32),s1:1.8});}
// 1P가 격추됐는데 2P가 탈취기를 몰고 있으면: 1P가 탈취기를 이어받고 2P는 다시 사수로
function promoteWing(g){const w=g.pl,np=addEnt(new Player(w.spec,{x:w.x,y:w.y,angle:w.angle,hpFrac:Math.max(0.2,w.hp/w.spec.hp),noSkin:true}));np.speed=w.speed;np.inv=90;
  w.dead=true;w.alive=false;pilot=np;player=np;g.attach(np,false);S.reorder=true;toast('1P 격추! 1P가 2P의 탈취기를 이어받고, 2P는 다시 사수가 됩니다','bad');}

// ---------- 아군 낙하산병: 수송기 특수무기. 내려오는 동안과 착지 뒤 10초 동안 가까운 적을 쏜다 ----------
const ALLY_TROOP_MAP={'#4b5a2e':'#2f4f7a','#5a6b38':'#3d6aa3','#3b4626':'#25395a','#ece5c8':'#dfeaff'};
class AllyTrooper{
  constructor(x,y,vx){Object.assign(this,{kind:'ally',type:'atrooper',mine:true,x,y,landed:false,lt:0,sw:rand(0,6),cd:randi(12,30),face:1,z:Z.TROOP,cull:80,gScale:1,angle:0});
    this.obj=recolor(buildTrooper(),ALLY_TROOP_MAP);
    this.body=Bodies.rectangle(x,y,26,48,{frictionAir:0.075,friction:0.9,restitution:0,inertia:Infinity,collisionFilter:{category:CAT.DEBRIS,mask:CAT.TERRAIN}});Body.setVelocity(this.body,{x:vx,y:1.5});}
  update(){if(!this.landed){this.sw+=0.05*DT;this.body.force.x+=Math.sin(this.sw)*0.00002*this.body.mass;if(this.y>groundY(this.x)-30)this.land();}
    else{this.lt+=DT;if(this.lt>560)this.obj.opacity=Math.max(0,1-(this.lt-560)/40);if(this.lt>600){this.dead=true;return;}}
    if(this.y>900){this.dead=true;return;}
    if((this.cd-=DT)<=0){const t=nearestTarget(this.x,this.y,650);this.cd=t?randi(26,40):12;
      if(t&&!t.prop){const sx=this.x+(this.landed?0:0),sy=this.y+(this.landed?6:10),a=Math.atan2(t.y-sy,t.x-sx)+rand(-0.06,0.06);this.face=t.x>=this.x?1:-1;
        addEnt(new Shot(sx+Math.cos(a)*12,sy+Math.sin(a)*12,Math.cos(a)*11,Math.sin(a)*11,'p',3,'tracer',70));muzzle(sx+Math.cos(a)*12,sy+Math.sin(a)*12);sfx('shoot2');}}}
  sync(){const o=this.obj;o.left=this.x;o.top=this.y;o.angle=this.landed?0:Math.sin(this.sw)*7;o.flipX=this.face<0;}
  land(){if(this.landed)return;this.landed=true;for(const p of this.obj.chute)p.visible=false;this.obj.dirty=true;this.body.frictionAir=0.2;dust(this.x,this.y+20,3);}
}
// ---------- 화면 위 표시: 급유 호스, 도킹 진행, 올라타기 방패, 공중 탈취 목표, 서치라이트 포착 ----------
function drawPre(ctx){for(const e of ents){if(e.type!=='tanker'||e.dead)continue;const ax=e.x-e.dir*70-camX,ay=e.y+16-camY,bx=e.bx-camX,by=e.by-camY;if(Math.max(ax,bx)<-60||Math.min(ax,bx)>viewW+60)continue;
  ctx.strokeStyle='#2c3138';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(ax,ay);ctx.quadraticCurveTo((ax+bx)/2,Math.max(ay,by)+18,bx,by);ctx.stroke();
  ctx.strokeStyle='#d9dde3';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(bx-e.dir*4,by,5,10,0,0,6.283);ctx.stroke();ctx.fillStyle='rgba(125,255,154,0.35)';ctx.beginPath();ctx.arc(bx,by,4,0,6.283);ctx.fill();}}
function label(ctx,txt,x,y,col){ctx.font='700 13px "Noto Sans KR",sans-serif';const w=ctx.measureText(txt).width+16;ctx.fillStyle='rgba(26,32,20,0.85)';ctx.fillRect(x-w/2,y-11,w,22);
  ctx.strokeStyle=col;ctx.lineWidth=1.5;ctx.strokeRect(x-w/2,y-11,w,22);ctx.fillStyle='#f4f1e6';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,x,y+1);}
function drawHints(ctx){drawBeams(ctx);drawLaserCharge(ctx);
  for(const e of ents){if(e.type!=='tanker'||e.dead||e.state!=='hold'||!(e.near||e.prog>0))continue;const bx=e.bx-camX,by=e.by-camY;
    ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,0.45)';ctx.beginPath();ctx.arc(bx,by,22,0,6.283);ctx.stroke();
    ctx.strokeStyle=e.lock?'#7dff9a':'rgba(125,255,154,0.6)';ctx.beginPath();ctx.arc(bx,by,22,-Math.PI/2,-Math.PI/2+6.283*e.prog/120);ctx.stroke();
    if(!e.lock&&e.prog<=0){ctx.setLineDash([5,5]);ctx.lineWidth=2;ctx.beginPath();ctx.arc(bx,by,22,0,6.283);ctx.stroke();ctx.setLineDash([]);label(ctx,'기수를 바스켓에 2초간',bx,by+40,'#7dff9a');}}
  const p=player;
  if(p&&p.perch){const e=p.perch,sx=p.x-camX,sy=p.y-camY-34,w=56;ctx.fillStyle='rgba(0,0,0,0.55)';ctx.fillRect(sx-w/2-1,sy-1,w+2,7);ctx.fillStyle='#9cdcff';ctx.fillRect(sx-w/2,sy,w*clamp(e.shield/14,0,1),5);
    label(ctx,`${S.two?'W':'↑'} 이륙 · 회복 중`,sx,sy-16,'#9cdcff');}
  const g=gunner;
  if(g&&S.two&&g.state==='ride'&&g.sj&&!g.sj.dead){const e=g.sj,sx=e.x-camX,sy=e.y-camY;ctx.strokeStyle='#5df2ff';ctx.lineWidth=2;ctx.setLineDash([6,5]);ctx.beginPath();ctx.arc(sx,sy,34,0,6.283);ctx.stroke();ctx.setLineDash([]);label(ctx,'2P ↑ 뛰어 옮겨 타기',sx,sy-50,'#5df2ff');}
  if(g&&S.two&&g.state==='pilot'&&pilot&&pilot.alive&&pilot!==g.pl&&dist(g.x,g.y,pilot.x,pilot.y)<340){const sx=pilot.x-camX,sy=pilot.y-camY;label(ctx,'2P ↑ 1P에게 돌아가기',sx,sy-46,'#5df2ff');}
  if(ARENA&&S.vs)arenaDraw(ctx);
  if(S.spot>0&&p&&p.alive&&frame%20<14){label(ctx,'포착됨!',p.x-camX,p.y-camY+42,'#ff4d3d');}
  const B=S.boss;if(B&&B.rage&&B.state==='fly'){const a=0.18+0.12*Math.sin(frame*0.15),cx=viewW/2,cy=viewH/2,vg=ctx.createRadialGradient(cx,cy,Math.min(viewW,viewH)*0.35,cx,cy,Math.hypot(cx,cy));
    vg.addColorStop(0,'rgba(229,57,43,0)');vg.addColorStop(1,`rgba(229,57,43,${a.toFixed(3)})`);ctx.fillStyle=vg;ctx.fillRect(0,0,viewW,viewH);}}
