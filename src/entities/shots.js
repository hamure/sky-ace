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

