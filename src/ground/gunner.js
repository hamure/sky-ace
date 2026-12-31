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

