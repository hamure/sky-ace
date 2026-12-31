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

