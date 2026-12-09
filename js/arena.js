// 스카이 에이스 — 로컬 한 화면 대전 (아레나)
// 경기장 = 모니터 한 화면. 좌우 끝을 넘으면 반대쪽으로 나오고, 위쪽은 유리벽. 비행기는 절반 크기.
// 격추되면 조종사가 낙하산으로 떨어지고, 땅에서 탈것(전차·트럭)을 탈취해 싸울 수 있다. 걸어서 10초가 지나면 새 비행기로 재출격.
'use strict';
const ARENA_PLANE_SCALE=0.5,ARENA_WALK=600;
// 경기장 폭을 한 주기로 하는 지형: 왼쪽 끝과 오른쪽 끝 높이가 같아서 넘어가도 이어진다
function arenaGY(x){const A=ARENA,t=(x-A.x0)/A.w*Math.PI*2;return -(30+Math.sin(t)*12+Math.sin(t*2+1.3)*7);}
function resetChunks(){for(const [,c] of chunks){killObj(c.g);for(const d of c.decos)killObj(d.o);for(const p of c.props)p.dead=true;Composite.remove(engine.world,c.bodies);}chunks.clear();}
function arenaOn(){const w=Math.max(800,Math.round(viewW)),h=viewH;ARENA={x0:0,w,h,camY:70-h,top:70-h+4,cars:0,carT:120,bump:[]};resetChunks();camX=0;camY=ARENA.camY;updChunks();}
function arenaOff(){if(!ARENA)return;ARENA=null;resetChunks();}
const ARENA_WRAP={player:1,pshot:1,pmissile:1,ptshell:1,pbomb:1,ally:1};
// 매 프레임 (움직임 뒤, 물리 전): 좌우 넘김 + 유리 천장
function arenaWrap(){const A=ARENA,L=A.x0,R=A.x0+A.w;
  for(const e of ents){if(e.dead||!(ARENA_WRAP[e.kind]||e.type==='acar'))continue;
    const px=e.gx!=null?e.gx:e.x;let d=0;if(px<L)d=A.w;else if(px>R)d=-A.w;
    if(d){if(e.gx!=null){e.gx+=d;if(e.pos)e.pos();else e.x+=d;}else e.x+=d;}
    if(e instanceof Player&&e.alive&&e.y<A.top+12){e.y=A.top+12;const r=Math.cos(e.angle)>=0;e.angle=wrapA(e.angle+(r?0.05:-0.05));if(frame%6===0){A.bump.push({x:e.x,t:24});sfx('hit');}}
    else if(e.type==='apilot'&&e.y<A.top+16){e.y=A.top+16;e.vy=Math.max(0,e.vy);}}}
function arenaStep(){const A=ARENA,V=S.vs;camX=A.x0;camY=A.camY;
  for(const sd of [0,1]){const e=V.p[sd];if(e&&e.type==='apilot'&&e.alive&&e.state!=='chute'){if((V.walk[sd]-=1)<=0){e.dead=true;e.alive=false;vsSpawn(sd,false,e.x);}}}
  if(A.cars<2&&(A.carT-=1)<=0){A.carT=360;addEnt(new ArenaCar(Math.random()<0.5?'tank':'truck',A.x0+rand(0.15,0.85)*A.w));}
  for(const b of A.bump)b.t--;A.bump=A.bump.filter(b=>b.t>0);}
// 득점: 상대의 비행기·탈것·조종사를 쓰러뜨릴 때마다 1점 (스스로 추락해도 상대 점수)
function arenaDown(e){const V=S.vs;if(!V||V.over)return;const side=e.side||0,o=1-side;V.k[o]++;
  const what=e.type==='apilot'?'조종사':e.type==='rover'?'탈것':'비행기';
  toast(`${o?'2P':'1P'} 득점! ${side?'2P':'1P'} ${what} 격파 (${V.k[0]} : ${V.k[1]})`,'good');
  if(e.type==='apilot'){V.re[side]=180;V.p[side]=null;}
  else{const pl=addEnt(new ArenaPilot(side,e.x,e.y-12,e.vx||0,e.type==='rover'));V.p[side]=pl;V.walk[side]=ARENA_WALK;if(side===0){player=pl;pilot=null;}}
  if(V.k[o]>=V.target)setTimeout(()=>vsEnd(o),900);}
const actl=side=>side?{l:keys.l2,r:keys.r2,u:keys.u2,d:keys.d2,f:keys.f2,j:took('u2'),dn:took('d2'),x:took('s2')}:{l:keys.l,r:keys.r,u:keys.u,d:keys.d,f:keys.f,j:took('u'),dn:took('d'),x:took('s')};
// ---------- 조종사(스틱맨): 낙하산 → 걷기·점프·사격, 탈것에 닿고 점프하면 탈취 ----------
class ArenaPilot{
  constructor(side,x,y,vx,fromCar){Object.assign(this,{kind:'player',type:'apilot',side,mine:true,x,y,vx:vx*0.3,vy:fromCar?-5:-2,hp:40,alive:true,inv:fromCar?40:70,flash:0,state:fromCar?'ground':'chute',onGround:false,face:1,aim:-0.4,fcd:0,t:0,spCD:0,
      ind:side?'#ff5cf0':'#5df2ff',z:Z.PLAYER+0.2,cull:80,kinematic:true,noRot:true,angle:0});
    this.spec={name:'조종사 (걸어서)',hp:40,sp:'none',spName:'',speed:1.9};
    this.obj=buildStick();this.gun=buildGun();this.chute=buildChute();this.extra=[[this.gun,Z.PLAYER+0.3],[this.chute,Z.PLAYER+0.15]];
    this.body=Bodies.rectangle(x,y,14,30,{isSensor:true,frictionAir:0,collisionFilter:filt('PLAYER')});this.body.collisionFilter.mask|=CAT.PBULLET;}
  update(){const K=actl(this.side),D=DT;this.t+=D;if(this.inv>0)this.inv-=D;if(this.flash>0)this.flash-=D;if(this.fcd>0)this.fcd-=D;
    const gy=groundY(this.x)-15,lr=(K.r?1:0)-(K.l?1:0);
    if(this.state==='chute'){this.vy=Math.min(this.vy+0.06*D,K.d?4:2.1); /* ↓ 누르면 빨리 내려감 */this.vx+=lr*0.05*D;this.vx*=0.985;if(this.y>=gy){this.state='ground';this.y=gy;this.vy=0;this.onGround=true;dust(this.x,this.y+14,3);}}
    else{this.vx+=(lr*1.9-this.vx)*0.25*D;if(lr)this.face=lr;
      if(K.j&&this.onGround){const c=arenaCarNear(this);if(c){arenaBoard(this,c);return;}this.vy=-6.4;this.onGround=false;sfx('jump');}
      this.vy+=0.3*D;if(this.y>=gy&&this.vy>=0){this.y=gy;this.vy=0;this.onGround=true;}else if(this.y<gy-1)this.onGround=false;}
    this.x+=this.vx*D;this.y+=this.vy*D;
    const o=S.vs.p[1-this.side];let a=this.face>0?-0.35:Math.PI+0.35;
    if(o&&o.alive&&dist(this.x,this.y,o.x,o.y)<900){a=Math.atan2(o.y-this.y,o.x-this.x);if(!lr)this.face=Math.cos(a)>=0?1:-1;}this.aim=a;
    if(K.f&&this.fcd<=0){const sx=this.x,sy=this.y-3;addEnt(new Shot(sx+Math.cos(a)*16,sy+Math.sin(a)*16,Math.cos(a)*12,Math.sin(a)*12,'p',3,'tracer',60));muzzle(sx+Math.cos(a)*18,sy+Math.sin(a)*18);this.fcd=13;sfx('shoot2');}
    this.near=this.onGround?arenaCarNear(this):null;}
  sync(){const o=this.obj,g=this.gun,c=this.chute;o.left=this.x;o.top=this.y;o.flipX=this.face<0;o.angle=0;o.opacity=(this.flash>0||(this.inv>6&&frame%8<4))?0.5:1;
    if(this.state==='ground'&&Math.abs(this.vx)>0.3)o.top=this.y-Math.abs(Math.sin(this.t*0.35))*2.5;
    g.left=this.x;g.top=this.y-3;g.angle=this.aim*DEG;g.flipY=Math.cos(this.aim)<0;g.visible=o.visible;c.visible=o.visible&&this.state==='chute';c.left=this.x;c.top=this.y-21;}
  damage(n,src){if(!this.alive||this.inv>0)return;this.hp-=n;this.flash=5;this.inv=8;sfx('hurt');
    if(this.hp<=0){this.hp=0;this.alive=false;this.dead=true;explosion(this.x,this.y,0.6);for(let i=0;i<6;i++)particle(this.x,this.y,{r:2.5,c:'#111',vx:rand(-2,2),vy:rand(-3,0),g:0.15,life:30});arenaDown(this);}}
  heal(n){this.hp=Math.min(this.spec.hp,this.hp+n);}
}
// ---------- 경기장의 빈 탈것: 천천히 오가고, 조종사가 닿은 채 점프하면 탈취 ----------
class ArenaCar{
  constructor(vt,gx){ARENA.cars++;Object.assign(this,{kind:'deco',type:'acar',vt,gx,dir:Math.random()<0.5?-1:1,ind:'#7dff9a',z:Z.GROUND+0.1,cull:100,angle:0});
    this.obj=vt==='tank'?buildTank(false,true):buildTruck(false,true);this.obj.flipX=this.dir<0;this.pos();}
  pos(){const a=slopeA(this.gx);this.angle=a;this.x=this.gx+Math.sin(a)*14;this.y=groundY(this.gx)-Math.cos(a)*14;}
  update(){this.gx+=this.dir*(this.vt==='tank'?0.35:0.6)*DT;this.pos();if(Math.random()<0.002){this.dir*=-1;this.obj.flipX=this.dir<0;}}
  sync(){const o=this.obj;o.left=this.x;o.top=this.y;o.angle=this.angle*DEG;}
}
function arenaCarNear(p){let b=null,bd=56;for(const e of ents){if(e.dead||e.type!=='acar')continue;const d=Math.abs(e.x-p.x);if(d<bd&&Math.abs(e.y-p.y)<50){bd=d;b=e;}}return b;}
function arenaBoard(p,c){c.dead=true;ARENA.cars--;p.dead=true;p.alive=false;const r=addEnt(new ArenaRover(p.side,c.vt,c.gx,c.dir));S.vs.p[p.side]=r;if(p.side===0)player=r;
  toast(`${p.side?'2P':'1P'} ${r.spec.name} 탈취! (${KN(p.side?'s2':'s')} 내리기)`,'good');sfx('pickup');}
// ---------- 탈취한 탈것 (양쪽 플레이어용) ----------
class ArenaRover extends Rover{
  constructor(side,vt,gx,face){super(vt,gx,face,1);this.side=side;this.ind=side?'#ff5cf0':'#5df2ff';this.body.collisionFilter.mask|=CAT.PBULLET;}
  update(){const K=actl(this.side),D=DT;if(this.flash>0)this.flash-=D;if(this.inv>0)this.inv-=D;if(this.fireCD>0)this.fireCD-=D;
    if(K.x){arenaExit(this);return;}
    const lr=(K.r?1:0)-(K.l?1:0);this.v+=(lr*this.spec.speed-this.v)*0.12*D;this.gx+=this.v*D;if(Math.abs(this.v)>0.2){const nf=this.v>0?1:-1;if(nf!==this.face){this.face=nf;this.obj.flipX=nf<0;}}
    this.vx=this.v;this.speed=Math.abs(this.v);this.pos();
    if(this.vt==='tank'){let st=Math.round(this.elev/(Math.PI/8));if(K.j)st++;if(K.dn)st--;this.elev=clamp(st,0,4)*Math.PI/8;}
    else this.elev=clamp(this.elev+((K.u?1:0)-(K.d?1:0))*0.02*D,-0.05,0.6);
    if(K.f&&this.fireCD<=0){const [px,py,a]=this.muzzle(),Ln=this.vt==='tank'?32:6;
      if(this.vt==='tank'){const lob=this.elev>0.01&&this.elev<0.9,sp=lob?8.5:9;addEnt(new TankShell(px+Math.cos(a)*Ln,py+Math.sin(a)*Ln,Math.cos(a)*sp,Math.sin(a)*sp,lob?0.12:0,'p',30));sfx('cannon');}
      else{addEnt(new Shot(px+Math.cos(a)*Ln,py+Math.sin(a)*Ln,Math.cos(a)*14+this.v,Math.sin(a)*14,'p',4,'tracer',55));sfx('shoot');}
      muzzle(px+Math.cos(a)*(Ln+4),py+Math.sin(a)*(Ln+4));this.fireCD=this.rate;}
    if(this.hp<this.spec.hp*0.35&&frame%5===0)smoke(this.x,this.y-10,0.9);}
  damage(n,src){if(!this.alive||this.inv>0)return;this.hp-=n;this.flash=6;this.inv=src==='gun'?4:20;sfx('hurt');
    if(this.hp<=0){this.hp=0;this.alive=false;this.dead=true;explosion(this.x,this.y,1.5,true);addEnt(new GroundWreck(this.vt==='tank',this.gx,this.face<0));arenaDown(this);}}
}
function arenaExit(r){r.dead=true;r.alive=false;const c=addEnt(new ArenaCar(r.vt,r.gx));c.dir=r.face;c.obj.flipX=r.face<0;
  const p=addEnt(new ArenaPilot(r.side,r.x,r.y-10,0,true));p.hp=Math.max(10,p.hp);S.vs.p[r.side]=p;S.vs.walk[r.side]=ARENA_WALK;if(r.side===0)player=p;}
// ---------- 화면 표시: 유리 천장, 탈취 안내 ----------
function arenaDraw(ctx){const A=ARENA,y=A.top-camY;
  const g=ctx.createLinearGradient(0,y,0,y+18);g.addColorStop(0,'rgba(200,236,255,0.55)');g.addColorStop(1,'rgba(200,236,255,0)');ctx.fillStyle=g;ctx.fillRect(0,y,viewW,18);
  ctx.strokeStyle='rgba(235,250,255,0.8)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,y+1);ctx.lineTo(viewW,y+1);ctx.stroke();
  for(const b of A.bump){const x=b.x-camX,a=b.t/24;ctx.strokeStyle=`rgba(255,255,255,${a})`;ctx.lineWidth=1.5;ctx.beginPath();for(let k=0;k<5;k++){const an=Math.PI*(0.15+k*0.17);ctx.moveTo(x,y+2);ctx.lineTo(x+Math.cos(an)*22,y+2+Math.sin(an)*14);}ctx.stroke();}
  for(const sd of [0,1]){const e=S.vs.p[sd];if(e&&e.type==='apilot'&&e.alive){if(e.near)label(ctx,`${KN(sd?'u2':'u')} 탈취`,e.near.x-camX,e.near.y-camY-38,'#7dff9a');
    label(ctx,`${sd?'2P':'1P'} 비행기까지 ${Math.ceil(S.vs.walk[sd]/60)}초`,e.x-camX,e.y-camY-34,sd?'#ff5cf0':'#5df2ff');}}}
