// 스카이 에이스 — 스틱맨, 육지전(탈것·부서진 비행기), 아이템·불릿타임·소닉붐
'use strict';
// ---------- 2인용: 비행기 위의 스틱맨 사수 ----------
function gunnerJolt(n){if(gunner&&n>0&&gunner.state==='ride'&&gunner.pl===pilot){gunner.grip-=n*(gunner.brace?0.4:1);gunner.flash=4;if(gunner.grip<=0)gunner.detach();}}
function nearestTarget(x,y,r){let best=null,bd=r;for(const e of ents){if(!e.isTarget||e.dead||e.perched||lockedCore(e))continue;const d=dist(x,y,e.x,e.y);if(d<bd){bd=d;best=e;}}
  if(S.vs)for(const e of vsPlanes())if(vsFoe(OWNER,e)){const d=dist(x,y,e.x,e.y);if(d<bd){bd=d;best=e;}}return best;}
const STICK={name:'스틱맨',hp:60,speed:1.8};
const took=k=>{if(press[k]){press[k]=false;return true;}return false;};
class Gunner{ // 2인용에선 2P 사수, 육지전에선 걸어다니는 스틱맨(1인용은 1P가 조종)
  constructor(pl,solo){
    Object.assign(this,{kind:'gunner',mine:true,pl,solo,state:solo?'inside':'ride',grip:100,aim:-0.5,fcd:0,stun:0,flash:0,t:0,face:1,brace:false,ind:null,hp:STICK.hp,maxHp:STICK.hp,alive:true,inv:0,near:null,tj:false,x:pl.x,y:pl.y,angle:0,z:Z.PLAYER+0.2,cull:150,kinematic:true,noRot:true,gScale:0});
    this.obj=buildStick();this.gun=buildGun();this.chute=buildChute();this.extra=[[this.gun,Z.PLAYER+0.3],[this.chute,Z.PLAYER+0.15]];
    this.body=Bodies.rectangle(pl.x,pl.y,14,30,{isSensor:true,frictionAir:0,friction:0.9,inertia:Infinity,collisionFilter:filt('GUNNER')});
    if(solo)this.body.collisionFilter.mask=0;this.place();}
  get spec(){return STICK;}
  get vx(){return this.kinematic?(this.pl?this.pl.vx||0:0):this.body.velocity.x;}
  get vy(){return this.kinematic?(this.pl?this.pl.vy||0:0):this.body.velocity.y;}
  get speed(){return Math.hypot(this.vx,this.vy);}
  get onGround(){return this.state==='ground';}
  get avatar(){return player===this;}
  at(dy){const p=this.pl,m=p.spec.mount,c=Math.cos(p.angle),s=Math.sin(p.angle),f=p.face||1,ly=(m[1]+dy)*(p.roll||1);return [p.x+c*m[0]*f-s*ly,p.y+s*m[0]*f+c*ly];}
  place(){if(this.state==='inside'){this.x=this.pl.x;this.y=this.pl.y;}else[this.x,this.y]=this.at(this.brace?-11:-15);}
  shoulder(){return this.state==='ride'||this.state==='pilot'?this.at(this.brace?-14:-18):[this.x,this.y-3];}
  ctl(){if(this.solo)return{l:keys.l||touch.x<-0.3,r:keys.r||touch.x>0.3,f:keys.f||touch.fire,jump:took('u')||this.tjump(),board:took('d')||took('s')};
    return{l:keys.l2,r:keys.r2,f:keys.f2||mouse.l,jump:took('u2'),board:took('d2')};}
  tjump(){if(touch.y<-0.6&&!this.tj){this.tj=true;return true;}if(touch.y>-0.3)this.tj=false;return false;}
  update(){
    const p=this.pl;this.t+=DT;if(this.fcd>0)this.fcd-=DT;if(this.stun>0)this.stun-=DT;if(this.flash>0)this.flash-=DT;if(this.inv>0)this.inv-=DT;
    if(this.state==='inside'){if(p&&p.alive)this.place();return;}
    this.sj=null;
    if(this.state==='leap'){this.leapStep();return;}
    if(this.state==='pilot'){this.ind=null;if(!p||!p.alive){this.pl=pilot&&pilot.alive?pilot:null;this.detach(true);return;}this.place();
      if(took('u2')){const p1=pilot;if(p1&&p1.alive&&p1!==p&&p1 instanceof Player&&dist(this.x,this.y,p1.x,p1.y)<340){p.ditch();this.leapTo(p1,'back');}else toast('2P: 1P 비행기 가까이(340m)에서 ↑를 누르면 돌아가요');}
      return;}
    const K=this.ctl(),lr=(K.r?1:0)-(K.l?1:0);
    this.ind=(!this.avatar&&this.state!=='ride')?'#5df2ff':null;
    if(this.state==='ride'){
      if(!p||!p.alive){this.detach(true);return;}
      if(p.type==='rover'&&K.jump){exitRover(p);return;}
      if(p.type!=='rover'&&!this.solo){this.sj=skyTarget(this);if(K.jump){if(this.sj){this.leapTo(this.sj,'hijack');return;}toast('2P: 240m 안에 적 전투기가 있어야 뛰어 옮겨 탈 수 있어요 (충격파로 기절한 적기는 더 멀리서도)');}}
      this.brace=!!(keys.d2||mouse.r);if(lr){this.aim=wrapA(this.aim+lr*0.06*DT);mouse.on=false;}this.place();
      // 균형 게이지: 급선회(회전속도×속력), 난기류, 애프터버너, 실속, 과속 강하에 깎이고 직진하면 회복
      const g=(p.dA||0)*p.speed*1.4+(S.turbI>0.3?0.12:0)+(p.boostT>0?0.15:0)+(p.stalled?0.5:0)+(p.speed>p.spec.speed*1.3?0.1:0)+(p.sonic&&p.sonic.ph!=='charge'?0.6:0);
      if((p.dA||0)<0.015&&!p.stalled&&S.turbI<0.3)this.grip=Math.min(100,this.grip+(this.brace?0.8:0.4)*DT);
      this.grip-=g*(this.brace?0.2:1)*DT;if(this.grip<=0){this.detach();return;}
    }else{
      this.brace=false;
      if(p&&p.alive&&!this.avatar&&this.t>70&&dist(this.x,this.y,p.x,p.y)<58){this.attach(p,true);return;}
      const v=this.body.velocity;if(lr)this.face=lr;
      if(this.state==='fall'&&this.t>35){this.state='chute';this.body.frictionAir=0.085;}
      else if(this.state==='chute')Body.setVelocity(this.body,{x:clamp(v.x+lr*0.08,-2.2,2.2),y:v.y});
      else if(this.state==='ground'){const sp=this.avatar?STICK.speed:1.4;Body.setVelocity(this.body,{x:lr*sp,y:v.y});
        if(this.avatar&&K.jump&&this.y>groundY(this.x)-19)Body.setVelocity(this.body,{x:lr*sp,y:-6.5});}
      const gy=groundY(this.x)-15;if(this.y>gy+4){Body.setPosition(this.body,{x:this.x,y:gy});Body.setVelocity(this.body,{x:this.body.velocity.x,y:0});this.y=gy;this.land();}
      this.near=null;if(this.avatar&&this.state==='ground'){const air=this.y<groundY(this.x)-24;this.near=findBoard(this.x,this.y,air);
        if(this.near&&air){boardFrom(this.near);return;}} // 전차·트럭·비행기 모두 점프해서 닿으면 탑승
      const t=nearestTarget(this.x,this.y,650);this.aim=t?Math.atan2(t.y-this.y,t.x-this.x):(this.face>0?-0.6:-Math.PI+0.6);
    }
    if(!this.solo&&mouse.on&&this.state!=='fall'){const sh=this.shoulder();this.aim=Math.atan2(mouse.y+camY-sh[1],mouse.x+camX-sh[0]);}
    if(K.f&&this.fcd<=0&&this.stun<=0&&!this.brace&&this.state!=='fall'){
      const sh=this.shoulder(),ride=this.state==='ride',c=Math.cos(this.aim),s=Math.sin(this.aim),spd=ride?13:12,str=ride||this.avatar;
      addEnt(new Shot(sh[0]+c*20,sh[1]+s*20,c*spd+(ride?p.vx||0:0),s*spd+(ride?p.vy||0:0),'p',str?4:3,'p2',50));
      this.fcd=ride?7:this.avatar?9:16;muzzle(sh[0]+c*21,sh[1]+s*21);sfx('shoot2');}
  }
  attach(h,rescue){this.pl=h;Object.assign(this,{state:'ride',grip:100,kinematic:true,gScale:0,ind:null,near:null});this.body.isSensor=true;this.body.frictionAir=0;this.body.collisionFilter.mask=MASK.GUNNER;Body.setVelocity(this.body,{x:0,y:0});
    if(rescue){S.score+=200;S.rescues++;popText(this.x,this.y-30,'구출 +200','#7df9ff');toast('사수 구출 성공! 다시 탑승했습니다','good');sfx('pickup');}}
  leapTo(tg,mode){const d=dist(this.x,this.y,tg.x,tg.y);this.lp={sx:this.x,sy:this.y,t:0,dur:clamp(d/9,16,34),tg,mode};
    Object.assign(this,{state:'leap',kinematic:true,gScale:0,brace:false,ind:null,near:null});this.body.isSensor=true;this.body.collisionFilter.mask=0;sfx('jump');}
  leapStep(){const L=this.lp,tg=L.tg;L.t+=DT;const k=Math.min(1,L.t/L.dur);
    if(!tg||tg.dead||tg.alive===false){this.lp=null;this.pl=pilot&&pilot.alive?pilot:null;this.detach(true);toast('2P: 목표가 사라졌어요 — 낙하산을 폅니다','bad');return;}
    const tx=tg.x,ty=tg.y-16;this.x=lerp(L.sx,tx,k);this.y=lerp(L.sy,ty,k)-Math.sin(k*Math.PI)*70;this.face=tx>=L.sx?1:-1;
    if(k>=1){this.lp=null;if(L.mode==='hijack')skyjack(this,tg);else{this.attach(tg,false);S.reorder=true;toast('2P 사수 복귀!','good');sfx('pickup');}}}
  enter(h){this.pl=h;Object.assign(this,{state:'inside',kinematic:true,gScale:0,ind:null,near:null});this.body.isSensor=true;this.body.collisionFilter.mask=0;Body.setVelocity(this.body,{x:0,y:0});}
  detach(quiet,hop){const p=this.pl,vx=p?p.vx||0:0,vy=p?p.vy||0:0;if(this.state==='inside')this.y=(p?p.y:this.y)-22;
    Object.assign(this,{state:'fall',t:0,kinematic:false,gScale:1,brace:false});
    this.body.isSensor=false;this.body.frictionAir=0.01;this.body.collisionFilter.mask=MASK.GUNNER;Body.setPosition(this.body,{x:this.x,y:this.y});
    Body.setVelocity(this.body,hop?{x:-((p&&p.face)||1)*1.6,y:-4.5}:{x:vx*0.6+rand(-1,1),y:vy*0.6-3});
    if(!quiet)toast('사수가 떨어졌습니다! 낙하산 하강 중 — 가까이 날아가 구출하세요','bad');}
  land(){if(this.state==='ride'||this.state==='ground'||this.state==='inside'||this.state==='pilot'||this.state==='leap')return;this.state='ground';this.body.frictionAir=0.012;}
  shot(n){if(this.avatar)this.damage(n,'gun');else if(this.state==='ride')gunnerJolt(22);else if(this.state!=='inside')this.stun=50;this.flash=4;}
  damage(n,src){if(!this.alive)return;if(this.inv>0&&src!=='lightning')return;this.hp-=n*DF().dmg;this.flash=6;this.inv=src==='gun'?6:24;S.hurt=1;shake=Math.max(shake,Math.min(10,n*0.5));sfx('hurt');
    if(this.hp<=0){this.hp=0;this.alive=false;this.dead=true;for(let i=0;i<8;i++)particle(this.x,this.y,{r:rand(4,8),c:'#e8e4d4',vx:rand(-2,2),vy:rand(-3,0),life:40,s1:2,a:0.9});explosion(this.x,this.y,0.6);S.over=150;toast('스틱맨이 쓰러졌습니다','bad');}}
  heal(n){this.hp=Math.min(this.maxHp,this.hp+n);}
  sync(){const o=this.obj,g=this.gun,c=this.chute,p=this.pl,st=this.state;
    if(st==='inside'){o.visible=false;g.visible=false;c.visible=false;return;}
    o.left=this.x;o.top=this.y;o.opacity=(this.flash>0||(this.inv>6&&frame%8<4))?0.5:1;
    if(st==='ride'||st==='pilot'){o.angle=p.angle*DEG;o.flipY=(p.roll||1)<0;o.flipX=(p.face||1)<0;o.scaleY=Math.max(0.06,Math.abs(p.roll||1))*(this.brace?0.72:1);}
    else{o.flipY=false;o.flipX=this.face<0;o.scaleY=1;o.angle=st==='fall'?(this.t*14)%360:st==='leap'?((this.lp?this.lp.t:0)*22*this.face)%360:0;if(st==='ground'&&Math.abs(this.vx)>0.3)o.top=this.y-Math.abs(Math.sin(this.t*0.35))*2.5;}
    const sh=this.shoulder();g.left=sh[0];g.top=sh[1];g.angle=this.aim*DEG;g.flipY=Math.cos(this.aim)<0;g.visible=o.visible&&st!=='fall'&&st!=='leap'&&st!=='pilot'&&!this.brace;
    c.visible=o.visible&&st==='chute';c.left=this.x;c.top=this.y-21;}
}

// ---------- 육지전: 탈것 탈취, 부서진 비행기 되찾기 ----------
const CAPTURED={C:{id:'capC',name:'노획 스위프트',hp:65,speed:6.8,turn:0.066,rate:5,bdmg:4,bspd:16,gun:'twin',nose:42,hit:[70,20],mount:[-14,-9],sp:'boost',spName:'애프터버너',spDesc:'2.5초 동안 속도 75% 증가',spCD:420,build:buildEnemySwift,flame:true},A:{id:'capA',name:'노획 복엽기',hp:70,speed:5.3,turn:0.064,rate:7,bdmg:5,bspd:13,gun:'single',nose:34,hit:[64,22],mount:[-12,-10],sp:'boost',spName:'애프터버너',spDesc:'2.5초 동안 속도 75% 증가',spCD:420,build:buildFighterA},
  B:{id:'capB',name:'노획 단엽기',hp:80,speed:5.8,turn:0.06,rate:7,bdmg:5,bspd:14,gun:'single',nose:38,hit:[66,22],mount:[-14,-8],sp:'missile',spName:'유도 미사일',spDesc:'가까운 적을 쫓는 미사일 2발',spCD:420,build:buildFighterB}};
const ROVER={tank:{name:'노획 전차',hp:110,speed:1.5,mount:[-6,-18],wName:'주포',rate:45},truck:{name:'노획 트럭',hp:70,speed:2.8,mount:[-12,-22],wName:'기관총',rate:6}};
function showBanner(t,f){$('gwBanner').textContent=t;$('gwBanner').classList.remove('hidden');S.gwT=f;}
function findBoard(x,y,air){let best=null,bd=60;for(const e of ents){if(e.dead)continue;let lab=null,key='↓';
    if(e.type==='downed'){if(e.burning)continue;lab=e.own?'점프해서 올라타기 · 수리 후 이륙':'점프해서 올라타기 · 적기 탈취';}
    else if(e.type==='vehicle')lab=e.tank?'점프해서 올라타기 · 전차 탈취':'점프해서 올라타기 · 트럭 탈취';else if(e.type==='parked')lab=e.vt==='tank'?'점프해서 올라타기 · 전차':'점프해서 올라타기 · 트럭';
    key='↑';
    if(!lab)continue;const d=dist(x,y,e.x,e.y);if(d<bd){bd=d;best={e,label:lab,key};}}return best;}
function boardFrom(n){const e=n.e;let v;e.dead=true;
  if(e.type==='vehicle'){v=addEnt(new Rover(e.tank?'tank':'truck',e.gx,e.dir,1));S.score+=100;S.hijacks++;popText(e.x,e.y-30,'탈취 +100','#7dff9a');if(e.tank)medal('tank');radio('foe',pick(['전차를 뺏겼다! 저 녀석 막아!','우리 차량이 탈취당했다!']),'hijackv',20);}
  else if(e.type==='parked')v=addEnt(new Rover(e.vt,e.gx,e.face,e.hpF));
  else{v=addEnt(new Player(e.spec,{x:e.x,y:groundY(e.x)-28,angle:e.face>0?-0.45:Math.PI+0.45,hpFrac:e.hpF}));if(!e.own){S.hijacks++;S.score+=100;popText(e.x,e.y-30,'탈취 +100','#7dff9a');if(e.spec.id!=='capC')unlockPlane(e.spec.id==='capA'?'biplane':'shark');radio('foe','추락한 아군기를 적이 몰고 간다!','hijackp',20);}}
  pilot=v;player=v;if(gunner.solo)gunner.enter(v);else gunner.attach(v,false);S.reorder=true;
  toast(v.type==='rover'?(S.two?`${v.spec.name} 탑승 — 1P 운전(A·D 이동, W·S 포신, Space 발사), 2P는 위에서 사격 · 1P Shift 또는 2P ↑로 내리기`:document.body.classList.contains('touch')?`${v.spec.name} 탑승 — 조이스틱 이동·포신, 발사 버튼, 특수 버튼으로 내리기`:`${v.spec.name} 탑승 — ←→ 이동, ↑↓ 포신, Space 발사, Shift(또는 K)로 내리기`):`${v.spec.name} 이륙!${S.two?' 1P가 조종합니다':''}`,'good');sfx('pickup');}
function exitRover(r){r.dead=true;r.alive=false;addEnt(new Parked(r.vt,r.gx,r.face,r.hp/r.spec.hp));pilot=null;player=gunner;gunner.detach(true,true);gunner.pl=null;toast('탈것에서 내렸습니다 — 점프해서 다시 탈 수 있어요');}
function onPilotLost(v){pilot=null;const g=gunner;if(!g||!g.alive){S.over=150;return;}
  if(g.state==='pilot'&&g.pl&&g.pl.alive&&v.type!=='rover'){promoteWing(g);return;}
  player=g;if(g.pl===v&&(g.state==='ride'||g.state==='inside'))g.detach(true,v.type==='rover');g.pl=null;
  if(!S.groundWar){S.groundWar=true;showBanner('육지전 돌입!',150);radio('wing',pick(['격추당했어! 낙하산 펴! 땅에서 버텨!','살아 있지? 땅에서 탈것을 찾아!']),null,0,1);}
  toast(v.type==='rover'?'탈것이 부서졌습니다 — 스틱맨이 뛰어내렸습니다':`격추! 스틱맨이 낙하산으로 탈출 — ${S.two?'2P가 조종 (점프해서 탈것에 올라타기)':'←→ 이동, ↑ 점프해서 탈것에 올라타기'}`,'bad');}
class Rover{ // 탈취한 전차/트럭 (1P가 운전)
  constructor(vt,gx,face,hpF){const sp=ROVER[vt];
    Object.assign(this,{kind:'player',type:'rover',mine:true,vt,gx,face,spec:sp,hp:Math.max(10,Math.round(sp.hp*hpF)),alive:true,v:0,vx:0,vy:0,speed:0,elev:vt==='tank'?0:0.05,fireCD:0,rate:sp.rate,flash:0,inv:40,roll:1,dA:0,onGround:true,angle:0,z:Z.GROUND+0.2,cull:120,kinematic:true});
    this.obj=vt==='tank'?buildTank(false,true,true):buildTruck(false,true);this.obj.flipX=face<0;this.tsp0=true;
    if(vt==='tank'){this.barrel=grp([R(0,-2,28,4,'#4b5629'),R(24,-2.6,6,5.2,'#3a4320')],64,8);this.extra=[[this.barrel,Z.GROUND+0.15]];}
    this.body=Bodies.rectangle(gx,0,66,30,{isSensor:true,frictionAir:0,collisionFilter:filt('PLAYER')});this.pos();}
  pos(){const gy=groundY(this.gx),a=slopeA(this.gx);this.angle=a;this.x=this.gx+Math.sin(a)*14;this.y=gy-Math.cos(a)*14;}
  muzzle(){const c=Math.cos(this.angle),s=Math.sin(this.angle),f=this.face,lx=this.vt==='tank'?12:34,ly=this.vt==='tank'?-13:-6;
    return [this.x+c*lx*f-s*ly,this.y+s*lx*f+c*ly,f>0?this.angle-this.elev:Math.PI+this.angle+this.elev];}
  update(){if(this.flash>0)this.flash-=DT;if(this.inv>0)this.inv-=DT;if(this.fireCD>0)this.fireCD-=DT;
    {const tsp=touch.sp&&!this.tsp0;this.tsp0=touch.sp;if(gunner&&(took('s')||tsp)){exitRover(this);return;}} /* Shift·K(2인용 1P는 Shift·G) 또는 휴대폰 특수 버튼으로 내리기 */
    const lr=clamp((keys.r?1:0)-(keys.l?1:0)+touch.x,-1,1),ud=(keys.u?1:0)-(keys.d?1:0)-Math.round(touch.y);
    this.v+=(lr*this.spec.speed-this.v)*0.12*DT;this.gx+=this.v*DT;if(Math.abs(this.v)>0.2){const nf=this.v>0?1:-1;if(nf!==this.face){this.face=nf;this.obj.flipX=nf<0;}}
    this.vx=this.v;this.speed=Math.abs(this.v);this.pos();
    if(this.vt==='tank'){let st=Math.round(this.elev/(Math.PI/8));if(took('u'))st++;if(took('d'))st--;if(touch.y<-0.6&&!this.tj){st++;this.tj=true;}else if(touch.y>0.6&&!this.tj){st--;this.tj=true;}else if(Math.abs(touch.y)<0.3)this.tj=false;this.elev=clamp(st,0,4)*Math.PI/8;}
    else this.elev=clamp(this.elev+ud*0.02*DT,-0.05,0.6);
    if((keys.f||touch.fire)&&this.fireCD<=0){const [px,py,a]=this.muzzle(),Ln=this.vt==='tank'?32:6;
      if(this.vt==='tank'){const lob=this.elev>0.01&&this.elev<0.9,sp=lob?8.5:9;/* 0°: 직사, 22.5·45°: 곡사, 67.5·90°: 대공 직사 */addEnt(new TankShell(px+Math.cos(a)*Ln,py+Math.sin(a)*Ln,Math.cos(a)*sp,Math.sin(a)*sp,lob?0.12:0,'p',30));sfx('cannon');shake=Math.max(shake,4);}
      else{addEnt(new Shot(px+Math.cos(a)*Ln,py+Math.sin(a)*Ln,Math.cos(a)*14+this.v,Math.sin(a)*14,'p',4,'tracer',55));sfx('shoot');}
      muzzle(px+Math.cos(a)*(Ln+4),py+Math.sin(a)*(Ln+4));this.fireCD=this.rate;}
    if(this.hp<this.spec.hp*0.35&&frame%5===0)smoke(this.x,this.y-10,0.9);
    if(Math.abs(this.v)>0.5&&frame%8===0)dust(this.x-this.face*30,this.y+12,1);}
  sync(){const o=this.obj;o.left=this.x;o.top=this.y;o.angle=this.angle*DEG;o.opacity=(this.flash>0||(this.inv>20&&frame%8<4))?0.5:1;
    if(this.barrel){const [px,py,a]=this.muzzle(),q=this.barrel;q.left=px;q.top=py;q.angle=a*DEG;}}
  damage(n,src){if(!this.alive)return;if(this.inv>0&&src!=='lightning')return;this.hp-=n*DF().dmg;this.flash=6;this.inv=src==='gun'?4:20;S.hurt=1;shake=Math.max(shake,Math.min(12,n*0.5));sfx('hurt');gunnerJolt(({bomb:30,flak:15,lightning:40})[src]||0);
    if(this.hp<=0){this.hp=0;this.alive=false;this.dead=true;explosion(this.x,this.y,1.5,true);addEnt(new GroundWreck(this.vt==='tank',this.gx,this.face<0));onPilotLost(this);}}
  heal(n){this.hp=Math.min(this.spec.hp,this.hp+n);}
}
class Parked{ // 내려둔 탈것 (다시 탈 수 있음)
  constructor(vt,gx,face,hpF){Object.assign(this,{kind:'deco',type:'parked',vt,gx,face,hpF,ind:'#7dff9a',z:Z.GROUND,cull:100});
    this.obj=vt==='tank'?buildTank(false,true):buildTruck(false,true);this.obj.flipX=face<0;place(this.obj,gx);this.x=this.obj.left;this.y=this.obj.top;}
  update(){if(Math.abs(this.gx-player.x)>4000)this.dead=true;}
  sync(){}
}
class Downed{ // 불시착한 비행기: 점프해서 올라타면 내구도 50%로 이륙. 스틱맨이 격추한 적기는 5초 안에 타야 하고, 지나면 불 → 2초 뒤 폭발
  constructor(o,x,sv){Object.assign(this,{kind:'deco',type:'downed',spec:sv.spec,hpF:sv.hpF,own:sv.own,face:sv.face,x,ind:null,z:Z.GROUND,cull:120,life:sv.own?5400:3600,timed:!!sv.timed,tl:300,burning:false,bt:120});
    this.obj=o;const gy=groundY(x),a=slopeA(x);o.angle=(sv.face>0?a+0.1:Math.PI+a-0.1)*DEG;o.flipY=sv.face<0;o.scaleY=1;o.opacity=1;o.left=x;o.top=gy-9;this.y=gy-9;}
  update(){this.ind=((this.own||S.groundWar)&&!this.burning)?'#7dff9a':null;
    if(this.timed){if(!this.burning){if((this.tl-=DT)<=0){this.burning=true;sfx('flak');}}
      else{if(frame%2===0)particle(this.x+rand(-26,26),this.y+rand(-6,4),{r:rand(5,9),c:pick(FIRE),vy:-rand(0.8,1.8),life:20,s1:0.4});if(frame%4===0)smoke(this.x+rand(-20,20),this.y-10,1.3);if((this.bt-=DT)<=0){this.blow();return;}}}
    if(frame%6===0&&onScreen(this.x,this.y,60))smoke(this.x-this.face*20,this.y-6,0.9);
    if((this.life-=DT)<60)this.obj.opacity=Math.max(0,this.life/60);if(this.life<=0||Math.abs(this.x-player.x)>4000)this.dead=true;}
  blow(){if(this.dead)return;this.dead=true;explosion(this.x,this.y,1.8,true);for(let i=0;i<10;i++)addEnt(new Shrapnel(this.x+rand(-14,14),this.y-8));
    if(player.alive&&dist(this.x,this.y,player.x,player.y)<85)player.damage(15,'bomb');}
  sync(){}
}
class Shrapnel{ // 폭발 파편 (맞으면 피해)
  constructor(x,y){const a=-Math.PI/2+rand(-1.25,1.25),sp=rand(3.5,7.5);Object.assign(this,{kind:'shrap',x,y,life:150,z:Z.FX,cull:40,gScale:1,angle:0,rot:rand(-20,20)});
    this.body=Bodies.circle(x,y,4,{isSensor:true,frictionAir:0.005,collisionFilter:filt('EBULLET')});Body.setVelocity(this.body,{x:Math.cos(a)*sp,y:Math.sin(a)*sp});
    this.obj=PG([{x:-5,y:-2},{x:-1,y:-5},{x:5,y:-1},{x:2,y:4},{x:-4,y:3}],'#2e2a26',{originX:'center',originY:'center',objectCaching:false,stroke:'#ff8a3a',strokeWidth:1});}
  update(){grazeCheck(this,6);if(frame%3===0)particle(this.x,this.y,{r:2.5,c:pick(FIRE),life:12,s1:0.3});if((this.life-=DT)<=0||this.y>groundY(this.x)+20)this.dead=true;}
  sync(){const o=this.obj;o.left=this.x;o.top=this.y;o.angle=(o.angle+this.rot)%360;}
}
class TankShell{ // 전차 포탄: g=0이면 앞으로 직사, g>0이면 곡사
  constructor(x,y,vx,vy,g,team,dmg){Object.assign(this,{kind:team==='p'?'ptshell':'etshell',mine:team==='p',team,x,y,vx,vy,g,dmg,life:220,z:Z.SHOT,cull:50,kinematic:true,noRot:true,angle:Math.atan2(vy,vx)});
    this.obj=new fabric.Ellipse({rx:7,ry:3.6,fill:team==='p'?'#ffd36b':'#3a3a3a',stroke:team==='p'?'#ffffff':'#ffb347',strokeWidth:1.2,originX:'center',originY:'center',objectCaching:false});
    this.body=Bodies.circle(x,y,6,{isSensor:true,frictionAir:0,collisionFilter:filt(team==='p'?'PBULLET':'EBULLET')});}
  update(){if(!this.mine)grazeCheck(this,10);this.vy+=this.g*DT;this.x+=this.vx*DT;this.y+=this.vy*DT;this.angle=Math.atan2(this.vy,this.vx);
    if(frame%3===0)particle(this.x-this.vx,this.y-this.vy,{r:2.5,c:'#c8c8c8',life:16,s1:1.6,a:0.5});
    if((this.life-=DT)<=0)this.dead=true;else if(this.y>groundY(this.x)-2)this.boom();}
  sync(){const o=this.obj;o.left=this.x;o.top=this.y;o.angle=this.angle*DEG;}
  boom(){if(this.dead)return;this.dead=true;explosion(this.x,this.y,0.9);dust(this.x,this.y,5);
    if(this.team==='p')areaBlast(this.x,this.y,55,this.dmg);else if(player.alive&&dist(this.x,this.y,player.x,player.y)<50)player.damage(this.dmg,'shell');}
}
// ---------- 아이템 · 불릿타임 · 소닉붐 ----------
const ITEMS={energy:{n:'에너지',c:'#5fe07a',g:'rgba(125,255,154,0.3)',ind:'#7dff9a'},bullet:{n:'불릿타임',c:'#a77bff',g:'rgba(190,150,255,0.32)',ind:'#c9a6ff'},sonic:{n:'소닉붐',c:'#2fc3f0',g:'rgba(120,220,255,0.32)',ind:'#7fe3ff'}};
const itemKey=()=>document.body.classList.contains('touch')?'아이템 버튼':S.two?'Q':'X';
function buildItem(k){const it=ITEMS[k],o=[C(0,0,17,it.g),C(0,0,10.5,it.c,{stroke:'#ffffff',strokeWidth:2})];
  if(k==='energy')o.push(R(-1.8,-6,3.6,12,'#fff'),R(-6,-1.8,12,3.6,'#fff'));
  else if(k==='bullet')o.push(C(0,0,6,'rgba(0,0,0,0)',{stroke:'#fff',strokeWidth:1.8}),R(-0.9,-5,1.8,5,'#fff'),R(-0.9,-0.9,4.5,1.8,'#fff'));
  else o.push(P('M -6 -5 L 1 0 L -6 5 Z','#fff'),P('M -1 -5 L 6 0 L -1 5 Z','#fff'));
  return grp(o,38,38);}
class Item{ // 처치 보상: 에너지(즉시 회복) / 불릿타임(게이지 가득) / 소닉붐(보관했다가 발동)
  constructor(x,y,k){if(player&&player.onGround)y=groundY(x)-30;else y=Math.min(y,groundY(x)-40);
    Object.assign(this,{kind:'item',k,x,y,by:y,t:0,life:900,ind:ITEMS[k].ind,z:Z.TROOP,cull:60,kinematic:true,noRot:true,angle:0});
    this.obj=buildItem(k);this.body=Bodies.circle(x,y,18,{isSensor:true,frictionAir:0,collisionFilter:filt('PICKUP')});}
  update(){this.t+=DT;this.y=this.by+Math.sin(this.t*0.08)*6;if(frame%10===0)particle(this.x+rand(-8,8),this.y+rand(-8,8),{r:2.5,c:ITEMS[this.k].ind,vy:-0.6,life:24,s1:0.3});if((this.life-=DT)<=0)this.dead=true;}
  sync(){const o=this.obj;o.left=this.x;o.top=this.y;o.scaleX=o.scaleY=1+Math.sin(this.t*0.15)*0.08;o.opacity=this.life<180&&frame%10<5?0.35:1;}
  pick(by){if(this.dead)return;this.dead=true;const it=ITEMS[this.k];
    if(this.k==='energy'){(S.vs&&by&&by.kind==='player'?by:player).heal(30);toast('에너지 회복 +30','good');popText(this.x,this.y-20,'+30',it.ind);}
    else if(this.k==='bullet'){S.bt=100;S.btReady=true;toast(`불릿타임 게이지 충전! ${itemKey()}로 발동`,'good');popText(this.x,this.y-20,'불릿타임',it.ind);}
    else if(S.item==='sonic'){S.score+=200;popText(this.x,this.y-20,'+200',it.ind);}
    else{S.item='sonic';toast(`소닉붐 획득! 비행 중 ${itemKey()}로 발동`,'good');popText(this.x,this.y-20,'소닉붐',it.ind);}
    sfx('pickup');for(let i=0;i<8;i++){const a=i/8*6.283;particle(this.x,this.y,{r:3,c:it.ind,vx:Math.cos(a)*2.5,vy:Math.sin(a)*2.5,life:18,s1:0.3});}}
}
// 그레이즈: 적탄·미사일이 아슬아슬하게 스쳐 지나가면(맞지 않고 8프레임 생존) 불릿타임 게이지 충전
function grazeCheck(e,amt){const p=player;if(S.vs||!p||!p.alive||e.dead||e.gz===-1)return;
  if(!e.gz){const rr=p.kind==='gunner'?32:p.type==='rover'?46:48;if(Math.abs(e.x-p.x)<rr&&Math.abs(e.y-p.y)<rr&&dist(e.x,e.y,p.x,p.y)<rr)e.gz=frame;}
  else if(frame-e.gz>8){e.gz=-1;stat('graze');if(S.btT>0)return;S.bt=Math.min(100,S.bt+amt*SET.graze);popText(e.x,e.y-12,'GRAZE','#d6b3ff');sfx('graze');particle(e.x,e.y,{r:6,c:'#e4d2ff',life:10,s1:2,a:0.8});
    if(S.bt>=100&&!S.btReady){S.btReady=true;toast(`불릿타임 게이지 가득 — ${itemKey()}로 발동`,'good');}}}
function timeScales(){let w=1,m=1;if(S.kc){const k=kcScale();w=Math.min(w,k);m=Math.min(m,k);}if(S.btT>0){w=Math.min(w,SET.btWorld);m=Math.min(m,SET.btSelf);}if(S.snSlow>0){w=Math.min(w,SET.snWorld);m=Math.min(m,SET.snSelf);}return [w,m];}
function useItem(){const p=player;if(!p||!p.alive)return;const inPlane=p instanceof Player;
  if(S.item==='sonic'&&inPlane&&!p.sonic){S.item=null;p.startSonic();return;}
  if(S.bt>=100&&S.btT<=0){S.bt=0;S.btReady=false;S.btT=SET.btDur*60;sfx('btOn');toast('불릿타임!','good');return;}
  if(S.item==='sonic'&&!inPlane){toast('소닉붐은 비행기에 탔을 때 쓸 수 있어요');return;}
  if(S.btT<=0)toast(`불릿타임 게이지 ${Math.floor(S.bt)}% — 적탄을 아슬아슬하게 스쳐서 채우세요`);}
function updBT(){const bb=$('btBar'),bi=bb.firstElementChild,k=itemKey(),p=player,inPlane=p instanceof Player;
  if(S.btT>0){bi.style.width=(S.btT/(SET.btDur*60)*100)+'%';bb.classList.add('full');$('btT').textContent=`불릿타임 발동 중 ${Math.ceil(S.btT/60)}초`;}
  else{bi.style.width=S.bt+'%';bb.classList.toggle('full',S.bt>=100);$('btT').textContent=S.bt>=100?`불릿타임 준비! ${k} 발동`:`불릿타임 ${Math.floor(S.bt)}% · 적탄 스치기로 충전`;}
  $('itemT').innerHTML=S.item==='sonic'?`<b>${k}</b> ▶ 소닉붐 ${inPlane?(p.sonic?'(발동 중)':'발동 가능'):'(비행기에서 사용)'}`:`아이템: 없음 · ${DF().item}대 처치마다 등장`;}
const cvEl=$('c');
function zoomTo(z,ease){if(!SET.zoom||S.vs)z=1;cvEl.style.transition=ease?'transform .55s cubic-bezier(.2,.8,.2,1)':'none';cvEl.style.transform=z===1?'':`scale(${z.toFixed(3)})`;}
class Fx{ // 잠깐 보였다 사라지는 연출 (베이퍼 콘, 충격 링)
  constructor(obj,x,y,life,o={}){Object.assign(this,{kind:'fx',mine:true,obj,x,y,life,max:life,s0:o.s0??1,s1:o.s1??1,a0:o.a0??1,follow:o.follow||null,ang:o.ang||0,z:Z.FX+0.5,cull:300});obj.objectCaching=false;}
  update(){const f=this.follow;if(f&&f.alive){this.x=f.x;this.y=f.y;this.ang=f.angle;}if((this.life-=DT)<=0)this.dead=true;}
  sync(){const o=this.obj,t=1-this.life/this.max,sc=this.s0+(this.s1-this.s0)*t;o.left=this.x;o.top=this.y;o.scaleX=o.scaleY=sc;o.angle=this.ang*DEG;o.opacity=this.a0*(1-t);}
}
function sonicBurst(p){
  addEnt(new Fx(grp([P('M 34 0 L -46 -34 Q -60 0 -46 34 Z','rgba(255,255,255,0.75)'),E(-46,0,8,34,'rgba(235,245,255,0.9)'),E(-20,0,5,20,'rgba(255,255,255,0.6)')],140,80),p.x,p.y,30,{s0:0.7,s1:1.7,a0:0.95,follow:p,ang:p.angle}));
  addEnt(new Fx(new fabric.Circle({radius:30,fill:'',stroke:'rgba(255,255,255,0.9)',strokeWidth:5,originX:'center',originY:'center'}),p.x,p.y,36,{s0:0.4,s1:5,a0:0.9}));
  S.flash=Math.max(S.flash,0.35);shake=Math.max(shake,14);}
class Wake{ // 충격파 웨이크: 적기는 흔들리다 서서히 추락, 적탄·미사일은 지워짐(방패)
  constructor(x,y,a){Object.assign(this,{kind:'wake',mine:true,x,y,angle:a,life:240,max:240,hits:new Set(),z:Z.FX-0.5,cull:120});
    this.obj=grp([P('M 20 0 L -36 -30 L -24 0 L -36 30 Z','rgba(255,255,255,0.55)'),P('M 8 0 L -30 -20 L -22 0 L -30 20 Z','rgba(200,230,255,0.5)')],80,70);}
  update(){if((this.life-=DT)<=0){this.dead=true;return;}
    for(const e of ents){if(e.dead||this.hits.has(e))continue;const k=e.kind,ty=e.type;
      const foe=ty==='fighter'||ty==='gold'||ty==='balloon'||ty==='transport'||ty==='bomber'||ty==='bosspart'||k==='eshot'||k==='emissile'||k==='etshell'||k==='flakshell'||k==='shrap'||k==='ebomb';if(!foe)continue;
      const rr=e.big?110:ty==='bosspart'?60:46;if(Math.abs(e.x-this.x)>rr||Math.abs(e.y-this.y)>rr||dist(e.x,e.y,this.x,this.y)>rr)continue;this.hits.add(e);
      if(ty==='fighter')e.shock();else if(ty==='gold'||ty==='balloon')e.hurt(14);else if(ty==='transport'||ty==='bomber')e.hurt(18);else if(ty==='bosspart')e.hurt(8);
      else{if(k==='emissile')e.explode(false);else e.dead=true;spark(e.x,e.y,'#dff4ff');}}}
  sync(){const o=this.obj,t=1-this.life/this.max;o.left=this.x;o.top=this.y;o.angle=this.angle*DEG;o.scaleX=o.scaleY=0.7+t*0.8;o.opacity=0.85*(1-t);}
}

