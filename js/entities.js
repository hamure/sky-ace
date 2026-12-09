// 스카이 에이스 — 탄환, 내 기체, 적기, 수송기·폭격기, 지상 차량, 대공포, 잔해
'use strict';
// ---------- entities ----------
function rollStep(e){const c=Math.cos(e.angle),t=c<-0.12?-1:c>0.12?1:(e.roll<0?-1:1);e.roll=clamp(e.roll+clamp(t-e.roll,-0.14,0.14),-1,1);if(e.roll===0)e.roll=t*0.01;}
function syncPlane(e){const o=e.obj,r=e.roll,k=e.sc||1;o.left=e.x;o.top=e.y;o.angle=e.angle*DEG;o.flipY=r<0;o.scaleX=k;o.scaleY=Math.max(0.06,Math.abs(r))*k;o.opacity=e.flash>0?0.45:1;}
class Shot{
  constructor(x,y,vx,vy,team,dmg,style,life){
    Object.assign(this,{kind:team==='p'?'pshot':'eshot',mine:team==='p',x,y,vx,vy,dmg,life,angle:Math.atan2(vy,vx),z:Z.SHOT,cull:40,kinematic:true,noRot:true});
    this.body=Bodies.rectangle(x,y,Math.hypot(vx,vy)+6,style==='shell'?10:7,{isSensor:true,angle:this.angle,frictionAir:0,collisionFilter:filt(team==='p'?'PBULLET':'EBULLET')});
    const base={originX:'center',originY:'center',objectCaching:false,strokeWidth:0};
    this.obj=style==='tracer'?new fabric.Rect(Object.assign({width:16,height:3,fill:'#fff3a8',rx:1.5,ry:1.5},base))
      :style==='shell'?new fabric.Ellipse(Object.assign({},base,{rx:7,ry:3.6,fill:'#ffd36b',stroke:'#fff',strokeWidth:1}))
      :style==='p2'?new fabric.Rect(Object.assign({width:12,height:2.6,fill:'#7df9ff',rx:1.3,ry:1.3},base))
      :style==='eshell'?new fabric.Ellipse(Object.assign({},base,{rx:6,ry:3.2,fill:'#3a3a3a',stroke:'#ffb347',strokeWidth:1}))
      :style==='round'?new fabric.Circle(Object.assign({},base,{radius:4,fill:'#ff9d2e',stroke:'#fff3d0',strokeWidth:1.2}))
      :style==='needle'?new fabric.Rect(Object.assign({width:22,height:2.4,fill:'#ff2b4a'},base))
      :new fabric.Circle(Object.assign({radius:3,fill:'#ffe08a'},base));
  }
  update(){this.x+=this.vx*DT;this.y+=this.vy*DT;if((this.life-=DT)<=0)this.dead=true;if(!this.mine)grazeCheck(this,6);}
  sync(){const o=this.obj;o.left=this.x;o.top=this.y;o.angle=this.angle*DEG;}
}
function eShot(x,y,a,spd,dmg,style,ivx=0,ivy=0){spd*=DF().bspd;addEnt(new Shot(x,y,Math.cos(a)*spd+ivx*0.5,Math.sin(a)*spd+ivy*0.5,'e',dmg,style,110));sfx('eshoot');}

class Player{
  constructor(spec,o={}){
    Object.assign(this,{kind:'player',mine:true,spec,x:o.x??camX+viewW/2,y:o.y??-520,angle:o.angle??0,speed:spec.speed*(o.x!=null?0.75:1),vx:0,vy:0,hp:Math.max(1,Math.round(spec.hp*(o.hpFrac??1))),alive:true,fireCD:0,spCD:0,boostT:0,inv:90,stalled:false,gHit:0,jolt:0,bombQ:0,flash:0,roll:Math.cos(o.angle??0)<0?-1:1,pa:o.angle??0,dA:0,z:Z.PLAYER,kinematic:true,cull:200});
    this.obj=spec.build();if(!o.noSkin)applySkin(this.obj,spec);if(S.vs){this.side=0;this.ind='#5df2ff';}
    if(S.vs&&S.vs.arena){this.sc=ARENA_PLANE_SCALE;this.spdK=0.8;} /* 한 화면 대전: 비행기 절반 크기 */
    this.body=Bodies.rectangle(this.x,this.y,spec.hit[0]*(this.sc||1),spec.hit[1]*(this.sc||1),{isSensor:true,frictionAir:0,collisionFilter:filt('PLAYER')});if(S.vs)this.body.collisionFilter.mask|=CAT.PBULLET;
    if(spec.flame){this.flame=E(0,0,12,4,'#ffb347',{objectCaching:false});this.extra=[[this.flame,Z.PLAYER-0.1]];}
  }
  ctl(){return{l:keys.l,r:keys.r,u:keys.u,d:keys.d,f:keys.f||touch.fire,s:keys.s||touch.sp,tx:touch.x,ty:touch.y};}
  update(){
    const D=DT,main=this===player,K=this.ctl();if(this.perchCD>0)this.perchCD-=D;if(this.inv>0)this.inv-=D;if(this.flash>0)this.flash-=D;if(this.gHit>0)this.gHit-=D;if(this.spCD>0)this.spCD-=D;if(this.fireCD>0)this.fireCD-=D;if(this.boostT>0)this.boostT-=D;if(this.sonic)this.sonicStep(D);
    if(this.perch&&perchStep(this,D,K))return;
    const alt=-this.y,wt=weatherCtl(),sp=this.spec;
    if(!this.stalled&&alt>STALL_ALT){this.stalled=true;if(main){toast('실속! 조종 불가 — 고도가 내려갈 때까지 버티세요','bad');sfx('stall');radio('wing',pick(['고도가 너무 높아! 기수를 내려!','엔진이 숨을 못 쉬어, 내려가!']),'stall',20);}}
    if(this.stalled&&alt<RECOVER_ALT){this.stalled=false;if(main)toast('조종 회복','good');}
    if(this.stalled){
      this.vx*=Math.pow(0.985,D);this.vy=Math.min(this.vy+0.045*D,2.3);
      this.angle=wrapA(this.angle+(wrapA(Math.atan2(this.vy,this.vx)-this.angle)*0.035+Math.sin(frame*0.13)*0.015)*D);
      this.speed=Math.hypot(this.vx,this.vy);
    }else{
      let rot=0,thr=0;
      if(sp.level){ /* 수송기: 360도 회전 없이 ←→로 방향만 바꾸고, ↑↓로 오르내린다 (최대 약 20도) */
        if(!this.face)this.face=Math.cos(this.angle)>=0?1:-1;if(this.ftT>0)this.ftT-=D;const lr=(K.r?1:0)-(K.l?1:0)+K.tx;
        if(!(this.ftT>0)&&Math.abs(lr)>0.4&&Math.sign(lr)!==this.face){this.face=-this.face;this.angle=wrapA(Math.PI-this.angle);this.speed*=0.55;this.ftT=45;}
        const ud=clamp((K.u?1:0)-(K.d?1:0)-K.ty,-1,1),pt=-ud*0.36,ta=this.face>0?pt:Math.PI-pt;this.angle=wrapA(this.angle+clamp(wrapA(ta-this.angle),-0.03*D,0.03*D));}
      else{rot=clamp((K.r?1:0)-(K.l?1:0)+K.tx,-1,1);thr=clamp((K.u?1:0)-(K.d?1:0)-K.ty,-1,1);
        const turn=sp.turn*wt.turn*(this.boostT>0?1.15:1)*(this.sonic&&this.sonic.ph==='sup'?0.75:1)*D;
        if(Math.abs(rot)>0.15)this.angle=wrapA(this.angle+rot*turn);} // ← 반시계 / → 시계 방향으로 누르는 동안 계속 회전
      if(wt.jitter){this.angle=wrapA(this.angle+(Math.sin(frame*0.11)*0.012+(Math.random()-0.5)*0.035)*D);if(Math.random()<0.025){this.jolt=rand(-3.2,3.2);if(main)gunnerJolt(6);}}
      const thin=clamp((alt-WARN_ALT)/(STALL_ALT-WARN_ALT),0,1),thrF=thr>0.25?1.3:thr<-0.25?0.62:1;
      let ts=(this.spdK||1)*sp.speed*thrF*(1-0.5*thin)*wt.speed*(this.boostT>0?1.75:1)*this.machF()+Math.sin(this.angle)*sp.speed*0.35;
      this.speed+=(ts-this.speed)*(this.sonic?0.09:0.05)*D;if(this.speed<1.6)this.speed=1.6;
      this.vx=Math.cos(this.angle)*this.speed;this.vy=Math.sin(this.angle)*this.speed;
    }
    this.x+=this.vx*D;this.y+=(this.vy+this.jolt)*D;this.jolt*=Math.pow(0.88,D);
    const gy=groundY(this.x)-12;
    if(this.y>gy){this.y=gy;if(Math.sin(this.angle)>0)this.angle=wrapA(-this.angle);if(this.vy>0)this.vy=-this.vy*0.4;this.speed*=0.75;this.stalled=false;
      if(this.gHit<=0){this.gHit=45;dust(this.x,this.y+8,10);if(main){gunnerJolt(45);toast('지면 충돌! 내구도 -18','bad');}this.damage(18,'ground');}}
    rollStep(this);this.dA=Math.abs(wrapA(this.angle-this.pa));this.pa=this.angle;
    if(main&&!this.sonic)perchTry(this);
    if(K.f&&this.fireCD<=0)this.shoot();
    if(K.s&&this.spCD<=0)this.special();
    if(this.paraQ>0&&(this.paraT=(this.paraT||0)-D)<=0){this.paraQ--;this.paraT=14;addEnt(new AllyTrooper(this.x-Math.cos(this.angle)*40,this.y+22,this.vx*0.35));sfx('jump');}
    this.bqt=(this.bqt||0)+D;if(this.bombQ>0&&this.bqt>=8){this.bqt=0;this.bombQ--;addEnt(new Bomb(this.x-Math.cos(this.angle)*6,this.y+14,this.vx*0.9,this.vy*0.9+0.8,'p'));}
    if(this.boostT>0&&frame%2===0)particle(this.x-Math.cos(this.angle)*46,this.y-Math.sin(this.angle)*46,{r:4,c:pick(FIRE),life:14,s1:0.2,a:0.9});
    if(this.hp<sp.hp*0.35&&frame%4===0)smoke(this.x-Math.cos(this.angle)*20,this.y-Math.sin(this.angle)*20,0.8);
  }
  machF(){const s=this.sonic;return !s?1:s.ph==='charge'?1+0.35*Math.min(1,s.t/90):s.ph==='sup'?SET.snMach:1.35;}
  startSonic(){this.sonic={ph:'charge',t:0,wt:0};sfx('rumble');toast('음속 돌파 준비...');medal('sonic');radio('wing',pick(['음속 돌파한다! 귀 막아!','마하 1 간다!']),'sonic',30);}
  sonicStep(D){const s=this.sonic,c=Math.cos(this.angle),si=Math.sin(this.angle);s.t+=D;
    if(s.ph==='charge'){shake=Math.max(shake,1+s.t/25);if(frame%2===0)particle(this.x+c*28+rand(-6,6),this.y+si*28+rand(-6,6),{r:3,c:'#ffffff',vx:-c*2,vy:-si*2,life:12,s1:1.8,a:0.7});zoomTo(1+0.06*Math.min(1,s.t/90));
      if(s.t>=90){s.ph='mute';s.t=0;muteAll(true);}}
    else if(s.ph==='mute'){if(s.t>=12){s.ph='sup';s.t=0;s.wt=0;muteAll(false);sfx('sonicboom');sonicBurst(this);S.snSlow=SET.snSlow*60;zoomTo(1,true);toast('소닉붐! 충격파로 적기를 흔드세요','good');}}
    else{s.wt+=D;if(s.wt>=5){s.wt=0;addEnt(new Wake(this.x-c*34,this.y-si*34,this.angle));}
      if(frame%2===0)particle(this.x-c*40,this.y-si*40,{r:4,c:'#ffffff',life:16,s1:2.5,a:0.55});
      if(s.t>=SET.snDur*60){this.sonic=null;toast('초음속 종료');}}}
  shoot(){if(this.spec.gun==='laser'){addEnt(new Beam(this,'p',{len:950,w:5,dur:22,dmg:this.spec.bdmg}));this.fireCD=this.spec.rate;sfx('laser');return;} /* 프리즘: 레이저 1발 후 충전 */
    const s=this.spec,c=Math.cos(this.angle),si=Math.sin(this.angle),nk=s.nose*(this.sc||1),nx=this.x+c*nk,ny=this.y+si*nk;
    const fire=(x,y,a)=>addEnt(new Shot(x,y,Math.cos(a)*s.bspd+this.vx,Math.sin(a)*s.bspd+this.vy,'p',s.bdmg,s.gun==='cannon'?'shell':'tracer',55));
    if(s.gun==='twin')for(const k of [-5,5])fire(nx-si*k,ny+c*k,this.angle+rand(-0.015,0.015));
    else fire(nx,ny,this.angle+rand(-0.03,0.03));
    this.fireCD=s.rate;muzzle(nx,ny);sfx(s.gun==='cannon'?'cannon':'shoot');}
  special(){const s=this.spec;if(s.sp==='none')return;this.spCD=s.spCD;
    if(s.sp==='missile'){const c=Math.cos(this.angle),si=Math.sin(this.angle);for(const k of [-9,9])addEnt(new Missile(this.x-si*k,this.y+c*k,this.angle,this.speed));sfx('missile');}
    else if(s.sp==='bomb')this.bombQ=3;
    else if(s.sp==='mega'){addEnt(new Beam(this,'p',{len:1300,w:16,dur:96,dmg:10,big:true}));sfx('bigLaser');}
    else if(s.sp==='para'){this.paraQ=5;this.paraT=0;if(this===player)radio('wing',pick(['공수 부대 투하! 엄호해!','낙하산병 출발, 행운을 빈다!']),'para',15);}
    else{this.boostT=150;sfx('missile');}}
  damage(n,src){if(!this.alive)return;if(this.inv>0&&src!=='lightning')return;
    this.hp-=n*DF().dmg;this.flash=6;this.inv=Math.max(this.inv,src==='gun'?4:20);sfx('hurt');
    if(this===player){gunnerJolt(({ram:35,lightning:60,bomb:35,flak:20,gun:2})[src]||0);S.hurt=1;shake=Math.max(shake,Math.min(14,n*0.6));S.comboT*=0.6;if(this.hp>0&&this.hp<this.spec.hp*0.3)radio('wing',pick(['연기 나고 있어! 회복 아이템을 찾아!','내구도가 위험해! 급유기를 찾든지 에너지를 먹어!']),'lowhp',30);}
    if(this.hp<=0){this.hp=0;this.die();}}
  heal(n){this.hp=Math.min(this.spec.hp,this.hp+n);}
  die(){if(this.perch){this.perch.perched=null;this.perch=null;}if(this.sonic){muteAll(false);this.sonic=null;zoomTo(1,true);}this.alive=false;this.dead=true;explosion(this.x,this.y,2,true);const o=this.obj;this.obj=null;
    airBurst(this,o);if(S.vs){vsDown(this);return;}onPilotLost(this);if(gunner&&gunner.alive)gunner.inv=Math.max(gunner.inv||0,60);$('stall').classList.add('hidden');} /* 내구도가 다하면 어떤 기체든 공중에서 폭발, 조종사는 낙하산 탈출 (모은 불릿타임·아이템은 그대로) */
  sync(){syncPlane(this);if(this.inv>20&&frame%8<4)this.obj.opacity=0.45;
    if(this.flame){const f=this.flame,on=this.boostT>0;f.visible=on&&this.obj.visible;f.left=this.x-Math.cos(this.angle)*48;f.top=this.y-Math.sin(this.angle)*48;f.angle=this.angle*DEG;f.scaleX=0.8+Math.random()*0.5;}}
}

class Missile{
  constructor(x,y,a,sp){Object.assign(this,{kind:'pmissile',mine:true,x,y,angle:a,sp,life:170,tgt:null,z:Z.SHOT,cull:60,kinematic:true});
    this.obj=buildMissile();this.body=Bodies.rectangle(x,y,20,10,{isSensor:true,angle:a,frictionAir:0,collisionFilter:filt('PBULLET')});}
  update(){if(!this.tgt||this.tgt.dead)this.tgt=findTarget(this.x,this.y,this.angle);
    if(this.tgt){const w=Math.atan2(this.tgt.y-this.y,this.tgt.x-this.x);this.angle=wrapA(this.angle+clamp(wrapA(w-this.angle),-0.075*DT,0.075*DT));}
    this.sp=Math.min(this.sp+0.3*DT,11.5);this.x+=Math.cos(this.angle)*this.sp*DT;this.y+=Math.sin(this.angle)*this.sp*DT;
    if(frame%2===0)particle(this.x-Math.cos(this.angle)*12,this.y-Math.sin(this.angle)*12,{r:3.5,c:'#ececec',life:30,s1:2.4,a:0.6});
    if((this.life-=DT)<=0||this.y>groundY(this.x))this.explode();}
  sync(){const o=this.obj;o.left=this.x;o.top=this.y;o.angle=this.angle*DEG;}
  explode(){if(this.dead)return;this.dead=true;explosion(this.x,this.y,0.9);areaBlast(this.x,this.y,60,40);}
}
const lockedCore=e=>e.pd&&e.pd.k==='core'&&!e.boss.coreOpen;
function findTarget(x,y,a){let best=null,bs=1e9;for(const e of ents){if(!e.isTarget||e.dead||e.type==='trooper'||e.prop||e.perched||lockedCore(e))continue;const d=dist(x,y,e.x,e.y),da=Math.abs(wrapA(Math.atan2(e.y-y,e.x-x)-a));if(d<1000&&da<1.4){const s=d*(1+da);if(s<bs){bs=s;best=e;}}}
  if(S.vs)for(const e of vsPlanes()){if(!vsFoe(OWNER,e))continue;const d=dist(x,y,e.x,e.y),da=Math.abs(wrapA(Math.atan2(e.y-y,e.x-x)-a));if(d<1000&&da<1.4){const s=d*(1+da)*0.8;if(s<bs){bs=s;best=e;}}}return best;}

class Bomb{
  constructor(x,y,vx,vy,team){Object.assign(this,{kind:team==='p'?'pbomb':'ebomb',mine:team==='p',team,x,y,z:Z.SHOT,cull:60,gScale:1,age:0,angle:0});
    this.obj=team==='p'?buildBomb('#34495e','#7fd1ff'):buildBomb('#2e3136','#c9a227');
    this.body=Bodies.circle(x,y,7,{isSensor:true,frictionAir:0.003,inertia:Infinity,collisionFilter:filt(team==='p'?'PBULLET':'EBULLET')});
    Body.setVelocity(this.body,{x:vx,y:vy});}
  update(){if((this.age+=DT)>500||this.y>groundY(this.x)+40)this.explode();if(!this.mine)grazeCheck(this,8);}
  sync(){const o=this.obj,v=this.body.velocity;o.left=this.x;o.top=this.y;o.angle=Math.atan2(v.y,v.x)*DEG;}
  explode(){if(this.dead)return;this.dead=true;
    if(this.team==='e'){explosion(this.x,this.y,1.7,true);if(player&&player.alive&&dist(this.x,this.y,player.x,player.y)<115){player.damage(30,'bomb');toast('폭격 피해! 내구도 -30','bad');}}
    else{explosion(this.x,this.y,1.6,true);areaBlast(this.x,this.y,105,70);}
    if(this.y>groundY(this.x)-30)dust(this.x,this.y,8);}
}

class Fighter{
  constructor(x,y,a,v){Object.assign(this,{kind:'enemy',type:'fighter',isTarget:true,isPlane:true,ind:'#ff4d3d',v,x,y,angle:a,speed:4.5,hp:30,score:100,cd:randi(50,110),burst:0,ev:0,eva:0,flash:0,vx:0,vy:0,roll:Math.cos(a)<0?-1:1,z:Z.ENEMY,cull:80,kinematic:true});
    this.obj=v==='A'?buildFighterA():v==='C'?buildEnemySwift():buildFighterB();if(v==='C'){this.hp=22;this.score=150;this.ind='#ff7a3d';} /* C: 적 스위프트 (빠르고 약함) */
    this.body=Bodies.rectangle(x,y,66,24,{isSensor:true,frictionAir:0,collisionFilter:filt('ENEMY')});}
  update(){if(this.stun){this.stunStep();return;}if(this.flash>0)this.flash-=DT;
    const Pl=player,dx=Pl.x-this.x,dy=Pl.y-this.y,d=Math.hypot(dx,dy);
    let tx=Pl.x+Pl.vx*d/12,ty=Pl.y+Pl.vy*d/12;
    if(!Pl.alive){tx=this.x+Math.cos(this.angle)*400;ty=this.y;}
    if(this.ev>0){this.ev-=DT;tx=this.x+Math.cos(this.eva)*400;ty=this.y+Math.sin(this.eva)*400;}
    else if(d<130){this.ev=randi(40,70);this.eva=this.angle+rand(-1.2,1.2);}
    let want=Math.atan2(ty-this.y,tx-this.x);const alt=groundY(this.x)-this.y,right=Math.cos(this.angle)>=0;
    if(alt<200)want=right?-0.7:-Math.PI+0.7;else if(-this.y>WARN_ALT-120)want=right?0.6:Math.PI-0.6;
    const tr=this.v==='C'?0.066:0.05;this.angle=wrapA(this.angle+clamp(wrapA(want-this.angle),-tr*DT,tr*DT));
    rollStep(this);this.speed=(this.v==='C'?5.9:4.5)+Math.sin(this.angle)*1.1;this.vx=Math.cos(this.angle)*this.speed;this.vy=Math.sin(this.angle)*this.speed;this.x+=this.vx*DT;this.y+=this.vy*DT;
    if(this.cd>0)this.cd-=DT;
    if(this.cd<=0&&Pl.alive&&d<640&&Math.abs(wrapA(Math.atan2(dy,dx)-this.angle))<0.26){this.burst=this.v==='C'?4:3;this.cd=randi(75,115)*DF().fire;}
    this.bt=(this.bt||0)+DT;if(this.burst>0&&this.bt>=6){this.bt=0;this.burst--;const c=Math.cos(this.angle),s=Math.sin(this.angle);eShot(this.x+c*36,this.y+s*36,this.angle+rand(-0.04,0.04),Pl.onGround?6:this.v==='C'?10:8.5,this.v==='C'?4:5,this.v==='A'?'round':'needle',this.vx,this.vy);}
    if(Math.abs(this.x-Pl.x)>3400||Math.abs(this.y-Pl.y)>2600)this.dead=true;}
  sync(){syncPlane(this);}
  shock(){if(this.stun)return;this.stun=true;this.burst=0;popText(this.x,this.y-24,'충격파!','#9cdcff');spark(this.x,this.y,'#dff4ff');}
  stunStep(){if(this.flash>0)this.flash-=DT;
    if(this.perched){const lv=this.vx>=0?0.06:Math.PI-0.06;this.angle=wrapA(this.angle+(wrapA(lv-this.angle)*0.12+Math.sin(frame*0.2)*0.006)*DT);this.vy=Math.min(this.vy+0.02*DT,0.8);this.vx=clamp(this.vx,-2.6,2.6);if(Math.abs(this.vx)<1.6)this.vx=(this.vx>=0?1:-1)*1.6;}
    else{this.angle=wrapA(this.angle+(Math.sin(frame*0.35+this.x*0.01)*0.09+(Math.cos(this.angle)>=0?0.012:-0.012))*DT);
    this.vy=Math.min(this.vy+0.035*DT,2.6);}this.vx*=Math.pow(0.992,DT);this.x+=this.vx*DT;this.y+=this.vy*DT;rollStep(this);
    if(frame%4===0)smoke(this.x,this.y,0.8);if(this.y>groundY(this.x)-14)this.hurt(999,true);else if(Math.abs(this.x-player.x)>3400)this.dead=true;}
  hurt(n,byP=true){if(this.dead)return;this.hp-=n;this.flash=3;if(this.hp<=0)this.destroy(byP);}
  destroy(byP){this.dead=true;if(byP)award(this);explosion(this.x,this.y,1.1,true);const o=this.obj;this.obj=null;const sv=byP&&player===gunner&&player.alive;const w=addEnt(new WreckPiece(o,this.x,this.y,this.vx*(sv?0.3:0.8),this.vy*0.8,rand(-0.1,0.1),56,18,false));if(sv)w.salv={spec:CAPTURED[this.v],hpF:0.5,face:this.vx>=0?1:-1,own:false,timed:true};}
}

class BigPlane{
  init(type,altLo,altHi,speed,hp,score,obj,turCol,mount,bodyW){
    const side=Math.random()<0.5?-1:1;
    Object.assign(this,{kind:'enemy',type,isTarget:true,isPlane:true,big:true,ind:'#ffa53d',dir:-side,speed,hp,score,age:0,seen:-1,tcd:60,flash:0,angle:0,z:Z.ENEMY,cull:200,kinematic:true,mount});
    this.x=player.x+side*(viewW*0.6+380);this.alt=clamp(-player.y+rand(-250,250),altLo,altHi);this.y=-this.alt;
    this.obj=obj;obj.flipX=this.dir<0;this.tur=buildTurret(turCol);this.ta=mount[1]<0?-Math.PI/2:Math.PI/2;this.extra=[[this.tur,Z.TURRET]];
    this.body=Bodies.rectangle(this.x,this.y,bodyW,46,{isSensor:true,frictionAir:0,collisionFilter:filt('ENEMY')});}
  fly(msg){this.age+=DT;if(this.flash>0)this.flash-=DT;
    this.x+=this.dir*this.speed*DT;this.y=-this.alt+Math.sin(this.age*0.02)*6;this.angle=Math.cos(this.age*0.02)*0.02;
    if(this.seen<0&&onScreen(this.x,this.y,-60)){this.seen=this.age;toast(msg);}
    const mx=this.x+this.mount[0]*this.dir,my=this.y+this.mount[1],up=this.mount[1]<0;this.tx=mx;this.ty=my;
    const aim=Math.atan2(player.y-my,player.x-mx),ok=up?(aim<-0.12&&aim>-Math.PI+0.12):(aim>0.12&&aim<Math.PI-0.12);
    const want=ok?aim:(Math.cos(aim)>0?(up?-0.15:0.15):(up?-Math.PI+0.15:Math.PI-0.15));
    this.ta=wrapA(this.ta+clamp(wrapA(want-this.ta),-0.05*DT,0.05*DT));
    if((this.tcd-=DT)<=0){this.tcd=(up?36:32)*DF().fire;if(ok&&player.alive&&dist(mx,my,player.x,player.y)<720&&Math.abs(wrapA(aim-this.ta))<0.22)eShot(mx+Math.cos(this.ta)*24,my+Math.sin(this.ta)*24,this.ta,7,4,'turret');}
    if(Math.abs(this.x-player.x)>3300)this.dead=true;}
  sync(){const o=this.obj;o.left=this.x;o.top=this.y;o.angle=this.angle*DEG;o.opacity=this.flash>0?0.5:1;const t=this.tur;t.left=this.tx;t.top=this.ty;t.angle=this.ta*DEG;}
  hurt(n,byP=true){if(this.dead)return;this.hp-=n;this.flash=3;if(this.hp<=0)this.destroy(byP);}
  destroy(byP){this.dead=true;if(byP)award(this);explosion(this.x,this.y,2.2,true);explosion(this.x-this.dir*50,this.y+8,1.2);
    const o=this.obj;this.obj=null;addEnt(new WreckPiece(o,this.x,this.y,this.dir*this.speed*0.8,0.4,this.dir*0.006,170,40,true));
    if(Math.random()<0.55)addEnt(new Crate(this.x,this.y+30));}
}
class Transport extends BigPlane{ // 2번: 수송기 (등장 2초 뒤 문 열고 낙하산병 투하, 위쪽 포탑)
  constructor(){super();this.init('transport',750,1450,2.1,220,400,buildTransport(),'#4b5139',[-28,-28],190);this.door=false;this.drops=0;this.maxDrops=randi(4,6);}
  update(){this.fly('수송기 출현 — 낙하산병이 내려옵니다');
    if(this.seen>=0&&!this.door&&this.age-this.seen>=120){this.door=true;this.obj.door.set('fill','#121212');this.obj.dirty=true;}
    if(this.door)this.dq=(this.dq??38)+DT;if(this.door&&this.drops<this.maxDrops&&this.dq>=38){this.dq=0;this.drops++;addEnt(new Trooper(this.x-42*this.dir,this.y+14,this.dir*this.speed*0.5));}}
}
class Bomber extends BigPlane{ // 3번: 폭격기 (폭탄 투하, 아래쪽 포탑)
  constructor(){super();this.init('bomber',620,1150,2.5,260,500,buildBomber(),'#3f4348',[-60,18],210);this.bcd=0;}
  update(){this.fly('폭격기 출현 — 지면 가까이 있으면 위험!');
    if(this.seen>=0&&this.age-this.seen>60&&(this.bcd-=DT)<=0){this.bcd=randi(40,55);
      if(Math.abs(this.x-player.x)<1500){if(this.obj.bay.fill!=='#0e0e0e'){this.obj.bay.set('fill','#0e0e0e');this.obj.dirty=true;}addEnt(new Bomb(this.x-8*this.dir,this.y+20,this.dir*this.speed,0.5,'e'));}}}
}

class Trooper{
  constructor(x,y,vx){Object.assign(this,{kind:'trooper',type:'trooper',isTarget:true,score:25,x,y,landed:false,lt:0,sw:rand(0,6),z:Z.TROOP,cull:80,gScale:1,angle:0});
    this.obj=buildTrooper();
    this.body=Bodies.rectangle(x,y,26,48,{frictionAir:0.075,friction:0.9,restitution:0,inertia:Infinity,collisionFilter:filt('ENEMY')});
    Body.setVelocity(this.body,{x:vx,y:1.5});}
  update(){if(!this.landed){this.sw+=0.05*DT;this.body.force.x+=Math.sin(this.sw)*0.00002*this.body.mass;if(this.y>groundY(this.x)+40)this.land();}
    else{this.lt+=DT;if(this.lt>260)this.obj.opacity=Math.max(0,1-(this.lt-260)/40);if(this.lt>300)this.dead=true;}
    if(this.y>900)this.dead=true;}
  sync(){const o=this.obj;o.left=this.x;o.top=this.y;o.angle=this.landed?0:Math.sin(this.sw)*7;}
  land(){if(this.landed)return;this.landed=true;for(const p of this.obj.chute)p.visible=false;this.obj.dirty=true;this.body.frictionAir=0.2;}
  hurt(n,byP=true){if(this.dead)return;this.dead=true;if(byP)award(this);for(let i=0;i<5;i++)particle(this.x,this.y,{r:rand(4,7),c:'#e8e4d4',vx:rand(-1,1),vy:rand(-1,0.5),life:30,s1:2,a:0.8});}
}

class Vehicle{
  constructor(){const tank=Math.random()<0.5;
    Object.assign(this,{kind:'enemy',type:'vehicle',isTarget:true,tank,dir:Math.random()<0.5?-1:1,speed:tank?rand(0.55,0.85):rand(1.1,1.5),hp:30,score:tank?150:80,flash:0,tcd:randi(60,140),z:Z.GROUND,cull:100,kinematic:true});
    this.gx=camX+(Math.random()<0.5?-220:viewW+220);this.obj=tank?buildTank(false):buildTruck(false);this.obj.flipX=this.dir<0;
    this.body=Bodies.rectangle(this.gx,0,66,30,{isStatic:true,isSensor:true,collisionFilter:filt('ENEMY')});this.pos();}
  pos(){const gy=groundY(this.gx),a=slopeA(this.gx);this.angle=a;this.x=this.gx+Math.sin(a)*14;this.y=gy-Math.cos(a)*14;}
  update(){if(this.flash>0)this.flash-=DT;this.gx+=this.dir*this.speed*DT;this.pos();
    if(this.tank&&player.alive&&player.onGround){const dx=player.x-this.x;if(Math.abs(dx)<720){if(frame%60===0){const nd=dx>0?1:-1;if(nd!==this.dir){this.dir=nd;this.obj.flipX=nd<0;}}
      if((this.tcd-=DT)<=0){this.tcd=randi(120,180)*DF().fire;if((dx>0?1:-1)===this.dir){const ex=this.x+this.dir*30,ey=this.y-13;
        if(Math.abs(dx)<200||Math.random()<0.5)addEnt(new TankShell(ex,ey,this.dir*4.5,0,0,'e',12)); // 앞으로: 느리고 낮게 → 점프로 넘기
        else{const v=Math.min(9,Math.sqrt(Math.abs(dx)*0.12));addEnt(new TankShell(ex,ey,this.dir*v*0.7071,-v*0.7071,0.12,'e',15));} // 45도 곡사
        muzzle(ex,ey);sfx('flakfire');}}}}
    else if(this.tank&&player.alive&&!player.onGround){const dx=player.x-this.x,h=this.y-player.y;/* 머리 위를 지나가는 비행기에는 90도로 쏜다 */
      if(Math.abs(dx)<170&&h>60&&h<900&&(this.tcd-=DT)<=0){this.tcd=randi(90,140)*DF().fire;const ex=this.x,ey=this.y-22;addEnt(new TankShell(ex,ey,0,-6.5,0,'e',12));muzzle(ex,ey);sfx('flakfire');}}
    if(frame%(this.tank?24:16)===0&&onScreen(this.x,this.y,40))particle(this.x-this.dir*32,this.y+(this.tank?-2:6),{r:3,c:this.tank?'#777':'#b59a6a',vx:-this.dir*0.4,vy:-0.4,life:30,s1:2.2,a:0.5});
    if(Math.abs(this.gx-player.x)>2800)this.dead=true;}
  sync(){const o=this.obj;o.left=this.x;o.top=this.y;o.angle=this.angle*DEG;o.opacity=this.flash>0?0.5:1;}
  hurt(n,byP=true){if(this.dead)return;this.hp-=n;this.flash=3;if(this.hp<=0){this.dead=true;if(byP)award(this);explosion(this.x,this.y,1.3,true);addEnt(new GroundWreck(this.tank,this.gx,this.obj.flipX));}}
}
class GroundWreck{ // 부서져서 연기 나는 잔해
  constructor(tank,gx,fx){Object.assign(this,{kind:'deco',life:900,z:Z.GROUND,cull:80});this.obj=tank?buildTank(true):buildTruck(true);this.obj.flipX=fx;place(this.obj,gx);this.x=gx;this.y=groundY(gx)-16;}
  update(){if(frame%7===0&&onScreen(this.x,this.y,60))smoke(this.x+rand(-8,8),this.y-6,0.9);if((this.life-=DT)<60)this.obj.opacity=Math.max(0,this.life/60);if(this.life<=0)this.dead=true;}
  sync(){}
}

class FlakGun{ // 방해요소 1: 대공포
  constructor(gx){Object.assign(this,{kind:'enemy',type:'flak',isTarget:true,ind:'#ffe04d',gx,hp:80,score:200,cd:randi(90,150),ba:-Math.PI/2,flash:0,z:Z.GROUND,cull:100,kinematic:true,angle:0});
    this.obj=buildFlakBase();place(this.obj,gx);this.barrel=buildFlakBarrel();this.extra=[[this.barrel,Z.GROUND-0.1]];
    this.x=this.obj.left;this.y=this.obj.top;this.px=this.x;this.py=this.y-11;this.angle=slopeA(gx);
    this.body=Bodies.rectangle(this.x,this.y,60,34,{isStatic:true,isSensor:true,angle:this.angle,collisionFilter:filt('ENEMY')});}
  update(){if(this.flash>0)this.flash-=DT;if(Math.abs(this.gx-player.x)>3000){this.dead=true;return;}if(!player.alive)return;
    const d=dist(this.px,this.py,player.x,player.y),t=d/8.5,tx=player.x+player.vx*t,ty=player.y+player.vy*t;
    const aim=clamp(Math.atan2(ty-this.py,tx-this.px),-Math.PI+0.2,-0.2);this.ba=wrapA(this.ba+clamp(wrapA(aim-this.ba),-0.04*DT,0.04*DT));
    if((this.cd-=DT)<=0){if(d<1200&&player.y<this.py-100){addEnt(new FlakShell(this.px+Math.cos(this.ba)*34,this.py+Math.sin(this.ba)*34,this.ba,clamp(dist(this.px,this.py,tx,ty)/8.5,20,150)));muzzle(this.px+Math.cos(this.ba)*38,this.py+Math.sin(this.ba)*38);this.cd=randi(60,85)*(S.spot>0?0.5:1);sfx('flakfire');}else this.cd=30;}}
  sync(){const o=this.obj;o.opacity=this.flash>0?0.5:1;const b=this.barrel;b.left=this.px;b.top=this.py;b.angle=this.ba*DEG;}
  hurt(n,byP=true){if(this.dead)return;this.hp-=n;this.flash=3;if(this.hp<=0){this.dead=true;if(byP)award(this);explosion(this.x,this.y,1.4,true);addEnt(new GroundWreck(true,this.gx,false));}}
}
class FlakShell{
  constructor(x,y,a,fuse){Object.assign(this,{kind:'flakshell',x,y,vx:Math.cos(a)*8.5,vy:Math.sin(a)*8.5,fuse,angle:a,z:Z.SHOT,cull:40,kinematic:true,noRot:true});
    this.obj=new fabric.Circle({radius:3.2,fill:'#2b2b2b',originX:'center',originY:'center',strokeWidth:0,objectCaching:false});
    this.body=Bodies.rectangle(x,y,14,7,{isSensor:true,angle:a,frictionAir:0,collisionFilter:filt('EBULLET')});}
  update(){grazeCheck(this,8);this.x+=this.vx*DT;this.y+=this.vy*DT;this.vy+=0.02*DT;if((this.fuse-=DT)<=0||(player.alive&&dist(this.x,this.y,player.x,player.y)<50))this.burst();}
  sync(){this.obj.left=this.x;this.obj.top=this.y;}
  burst(){if(this.dead)return;this.dead=true;flakPuff(this.x,this.y);if(player.alive&&dist(this.x,this.y,player.x,player.y)<80)player.damage(12,'flak');}
}

class WreckPiece{
  constructor(o,x,y,vx,vy,spin,w,h,big){Object.assign(this,{kind:'wreck',obj:o,x,y,big,age:0,z:Z.ENEMY,cull:220,gScale:big?0.7:1,angle:o.angle/DEG});o.opacity=1;o.scaleY=1;
    this.body=Bodies.rectangle(x,y,w,h,{angle:this.angle,frictionAir:0.004,restitution:0.2,collisionFilter:filt('DEBRIS')});
    Body.setVelocity(this.body,{x:vx,y:vy});Body.setAngularVelocity(this.body,spin);}
  update(){this.age+=DT;if(frame%3===0){smoke(this.x,this.y,this.big?1.6:1.1);if(Math.random()<0.6)particle(this.x+rand(-6,6),this.y+rand(-4,4),{r:rand(4,7)*(this.big?1.5:1),c:pick(FIRE),life:14,s1:0.3,vy:-0.5});}
    if(this.age>600||this.y>1100)this.crash();}
  sync(){const o=this.obj;o.left=this.x;o.top=this.y;o.angle=this.angle*DEG;}
  crash(){if(this.dead)return;this.dead=true;
    if(this.salv){const o=this.obj;this.obj=null;explosion(this.x,this.y,0.7);dust(this.x,groundY(this.x),10);addEnt(new Downed(o,this.x,this.salv));return;}
    explosion(this.x,this.y,this.big?2:1.3,true);dust(this.x,this.y,8);if(this.huge)for(let i=0;i<3;i++)explosion(this.x+rand(-140,140),this.y+rand(-20,20),2,true);}
}
class Debris{
  constructor(x,y){const r=rand(3,6),n=randi(3,5);Object.assign(this,{kind:'debris',x,y,life:180,z:Z.FX,cull:40,gScale:1,angle:0});
    this.body=Bodies.polygon(x,y,n,r,{frictionAir:0.01,restitution:0.35,friction:0.6,collisionFilter:filt('DEBRIS')});
    const a=rand(0,6.28),s=rand(2,6);Body.setVelocity(this.body,{x:Math.cos(a)*s,y:Math.sin(a)*s-3});Body.setAngularVelocity(this.body,rand(-0.3,0.3));
    this.obj=PG(this.body.vertices.map(v=>({x:v.x-x,y:v.y-y})),pick(['#3a3a3a','#555','#6b4a2b']),{originX:'center',originY:'center',objectCaching:false});}
  update(){if((this.life-=DT)<40)this.obj.opacity=Math.max(0,this.life/40);if(this.life<=0||this.y>1100){this.dead=true;debrisN--;}if(this.life>150&&frame%4===0)particle(this.x,this.y,{r:2.5,c:'#666',life:20,s1:2,a:0.5});}
  sync(){const o=this.obj;o.left=this.x;o.top=this.y;o.angle=this.angle*DEG;}
}
class Crate{
  constructor(x,y){Object.assign(this,{kind:'crate',x,y,landed:false,lt:0,sw:0,ind:'#5ddc7a',z:Z.TROOP,cull:80,gScale:1,angle:0});
    this.obj=buildCrate();this.body=Bodies.rectangle(x,y,18,28,{frictionAir:0.06,friction:0.9,inertia:Infinity,collisionFilter:filt('PICKUP')});}
  update(){this.sw+=0.05*DT;if(this.landed&&(this.lt+=DT)>600){this.obj.opacity=Math.max(0,1-(this.lt-600)/60);if(this.lt>660)this.dead=true;}if(this.y>900)this.dead=true;}
  sync(){const o=this.obj;o.left=this.x;o.top=this.y;o.angle=this.landed?0:Math.sin(this.sw)*6;}
  land(){if(this.landed)return;this.landed=true;for(const p of this.obj.chute)p.visible=false;this.obj.dirty=true;}
  pick(by){this.dead=true;(S.vs&&by&&by.kind==='player'?by:player).heal(35);toast('수리 키트 회수 — 내구도 +35','good');popText(this.x,this.y-20,'+35','#7dff9a');sfx('pickup');}
}

