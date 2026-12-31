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

