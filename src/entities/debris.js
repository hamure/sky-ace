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

