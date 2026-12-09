// 스카이 에이스 — 부술 수 있는 지상 시설: 연료탱크(연쇄 폭발), 풍차, 사일로(물리 잔해)
'use strict';
const propGone=new Set(); // 이번 판에 부순 시설 (지형 조각을 다시 만들어도 되살아나지 않게)
let rubbleN=0;
function buildFuelTank(){return grp([R(-13,16,3,7,'#4a4a4a'),R(10,16,3,7,'#4a4a4a'),R(-15,-14,30,32,'#dcdcd4',{rx:5,ry:5}),R(-15,-14,8,32,'#c4c4bc',{rx:4,ry:4}),
  E(0,-14,15,4.5,'#efefe8'),R(-15,-3,30,7,'#c8352b'),R(9,-12,2,28,'#8a8a84'),R(4,-12,2,28,'#8a8a84')],34,48);}
function buildMillTower(){return grp([PG([{x:-10,y:34},{x:-4,y:-30},{x:4,y:-30},{x:10,y:34}],'#d8ccb0'),PG([{x:-10,y:34},{x:-4,y:-30},{x:-1,y:-30},{x:-5,y:34}],'#c2b596'),
  R(-3,-6,6,10,'#6b4a2b'),R(-8,14,16,2,'#a8987a'),R(-6,-12,12,2,'#a8987a'),R(-6,-36,12,8,'#8a3a2a',{rx:2,ry:2})],24,72);}
function buildBlades(){const o=[];for(let k=0;k<4;k++){const a=k*Math.PI/2,c=Math.cos(a),s=Math.sin(a),pt=(x,y)=>({x:c*x-s*y,y:s*x+c*y});
  o.push(PG([pt(4,-1.5),pt(36,-1.5),pt(36,1.5),pt(4,1.5)],'#6b5a44'),PG([pt(12,1.5),pt(36,1.5),pt(36,8),pt(12,6)],'#efe6d2'));}
  o.push(C(0,0,4,'#5a4a3a'));return grp(o,80,80);}
function buildSilo(){return grp([R(-17,-36,34,80,'#cfc8b6'),R(-17,-36,9,80,'#bdb6a2'),R(-17,-14,34,3,'#a59e8a'),R(-17,10,34,3,'#a59e8a'),R(-17,30,34,3,'#a59e8a'),
  E(0,-36,17,11,'#9aa3ab'),E(-5,-39,6,4,'#b8c0c8'),R(10,-30,2,72,'#7a7464'),R(-26,26,10,18,'#8a5a3a'),PG([{x:-28,y:26},{x:-21,y:18},{x:-14,y:26}],'#6b3a2a')],56,96);}
const PROPS={tank:{hp:24,sc:120,w:30,h:40,b:buildFuelTank,lift:22},mill:{hp:60,sc:200,w:20,h:70,b:buildMillTower,lift:34},silo:{hp:90,sc:250,w:36,h:88,b:buildSilo,lift:44}};
function spawnProps(i){const rng=mulberry32(i*104729+7),x0=i*CW,plan=[],used=[];if(i===0)return [];
  const tryX=w=>{for(let k=0;k<6;k++){const x=x0+60+rng()*(CW-120-w);let ok=!used.some(([a,b])=>x<b+30&&x+w>a-30);for(let q=0;ok&&q<=w;q+=10)if(Math.abs(slopeA(x+q))>0.2)ok=false;if(ok){used.push([x,x+w]);return x;}}return null;};
  if(rng()<0.4){const n=2+Math.floor(rng()*3),x=tryX(n*34);if(x!=null)for(let k=0;k<n;k++)plan.push(['tank',x+k*34]);}
  if(rng()<0.25){const x=tryX(40);if(x!=null)plan.push(['mill',x+20]);}
  if(rng()<0.2){const x=tryX(44);if(x!=null)plan.push(['silo',x+22]);}
  const out=[];plan.forEach(([t,x],k)=>{const key=i+':'+k;if(!propGone.has(key))out.push(addEnt(new Prop(t,x,key)));});return out;}
function resetProps(){propGone.clear();rubbleN=0;for(const [i,c] of chunks){for(const p of c.props)p.dead=true;c.props=spawnProps(i);}}
class Prop{
  constructor(t,gx,key){const D=PROPS[t],gy=groundY(gx);
    Object.assign(this,{kind:'enemy',type:'prop',pt:t,prop:true,isTarget:true,key,gx,hp:D.hp,score:D.sc,flash:0,fuse:0,chain:false,ba:rand(0,6),z:Z.GROUND-0.3,cull:D.h+60,kinematic:true,noRot:true,angle:0});
    this.obj=D.b();this.x=gx;this.y=gy-D.lift+4;this.obj.left=this.x;this.obj.top=this.y;
    if(t==='mill'){this.blades=buildBlades();this.hx=gx;this.hy=this.y-32;this.extra=[[this.blades,Z.GROUND-0.25]];}
    this.body=Bodies.rectangle(this.x,this.y,D.w,D.h,{isStatic:true,isSensor:true,collisionFilter:filt('ENEMY')});}
  update(){if(this.flash>0)this.flash-=DT;if(this.blades)this.ba+=(S.turbI>0.3?0.09:0.035)*DT;
    if(this.fuse>0){this.fuse-=DT;if(frame%2===0)particle(this.x+rand(-10,10),this.y-12,{r:rand(4,7),c:pick(FIRE),vy:-1.2,life:16,s1:0.3});if(this.fuse<=0)this.blow(this.byP);}}
  sync(){this.obj.opacity=this.flash>0?0.6:1;if(this.blades){const b=this.blades;b.left=this.hx;b.top=this.hy;b.angle=this.ba*DEG;}}
  hurt(n,byP=true){if(this.dead||this.fuse>0)return;this.hp-=n;this.flash=3;if(this.hp<=0){this.byP=byP;if(this.pt==='tank')this.fuse=this.chain?randi(7,15):1;else this.blow(byP);}}
  blow(byP){if(this.dead)return;this.dead=true;propGone.add(this.key);if(byP!==false)award(this);const x=this.x,y=this.y;
    if(this.pt==='tank'){explosion(x,y-6,2,true);for(let i=0;i<8;i++)particle(x+rand(-12,12),y-10,{r:rand(8,14),c:pick(FIRE),vx:rand(-0.6,0.6),vy:-rand(2,4.5),life:randi(24,40),s1:1.6,drag:0.96});
      for(const e of ents)if(e.prop&&e.pt==='tank'&&!e.dead&&dist(x,y,e.x,e.y)<130)e.chain=true;
      areaBlast(x,y,120,60);if(player&&player.alive&&dist(x,y,player.x,player.y)<100)player.damage(16,'bomb');
      if(frame-S.chainF<60)S.chainN++;else S.chainN=1;S.chainF=frame;
      if(S.chainN>=2){const b=Math.round(150*S.chainN*DF().score);S.score+=b;popText(x,y-60,`연쇄 ×${S.chainN} +${b}`,'#ff9a2e');if(S.chainN>=3){medal('chain');sfx('chain');}}
      for(let k=0;k<3;k++)this.rubble(x+rand(-8,8),y+rand(-6,6),rand(6,11),rand(4,8),'#9a9a92',rand(-3,3),-rand(3,6));}
    else if(this.pt==='mill'){explosion(x,y,1.2,true);const b=this.blades;this.extra=null;if(b)addEnt(new Rubble(b,this.hx,this.hy,50,10,rand(-2,2),-3,rand(-0.25,0.25),720));
      const o=this.obj;this.obj=null;addEnt(new Rubble(o,x,y,18,66,rand(-0.6,0.6),-0.5,(Math.random()<0.5?-1:1)*0.03,720));}
    else{explosion(x,y-20,1.6,true);explosion(x,y+20,1.2);dust(x,y+40,12);
      for(let k=0;k<10;k++)this.rubble(x+rand(-14,14),y+rand(-36,30),rand(10,18),rand(8,14),pick(['#cfc8b6','#bdb6a2','#a59e8a']),rand(-3.5,3.5),-rand(2,6));
      const d=E(0,0,17,11,'#9aa3ab');addObj(d,Z.GROUND-0.2);addEnt(new Rubble(d,x,y-40,30,14,rand(-2,2),-5,rand(-0.2,0.2),720));
      if(Math.random()<0.4)addEnt(new Crate(x,y-80));}}
  rubble(x,y,w,h,c,vx,vy){if(rubbleN>60)return;const o=R(0,0,w,h,c,{originX:'center',originY:'center',stroke:'rgba(0,0,0,0.25)',strokeWidth:1});addObj(o,Z.GROUND-0.2);addEnt(new Rubble(o,x,y,w,h,vx,vy,rand(-0.3,0.3),600));}
}
class Rubble{ // 물리로 굴러떨어지는 잔해 (잔해끼리도 부딪혀 쌓인다)
  constructor(o,x,y,w,h,vx,vy,spin,life){rubbleN++;Object.assign(this,{kind:'rubble',obj:o,x,y,life,z:Z.GROUND-0.2,cull:Math.max(w,h)+60,gScale:1,angle:(o.angle||0)/DEG});o.opacity=1;
    this.body=Bodies.rectangle(x,y,w,h,{angle:this.angle,friction:0.8,frictionAir:0.012,restitution:0.15,density:0.002,collisionFilter:{category:CAT.DEBRIS,mask:CAT.TERRAIN|CAT.DEBRIS}});
    Body.setVelocity(this.body,{x:vx,y:vy});Body.setAngularVelocity(this.body,spin);}
  update(){if((this.life-=DT)<60)this.obj.opacity=Math.max(0,this.life/60);if(this.life<=0||this.y>1200||Math.abs(this.x-camX-viewW/2)>2600){this.dead=true;rubbleN--;}}
  sync(){const o=this.obj;o.left=this.x;o.top=this.y;o.angle=this.angle*DEG;}
}
