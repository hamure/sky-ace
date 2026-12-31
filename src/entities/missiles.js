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

