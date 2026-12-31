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

