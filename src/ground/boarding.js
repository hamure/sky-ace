// ---------- 육지전: 탈것 탈취, 부서진 비행기 되찾기 ----------
const CAPTURED={C:{id:'capC',name:'노획 스위프트',hp:65,speed:6.8,turn:0.066,rate:5,bdmg:4,bspd:16,gun:'twin',nose:42,hit:[70,20],mount:[-14,-9],sp:'boost',spName:'애프터버너',spDesc:'2.5초 동안 속도 75% 증가',spCD:420,build:buildEnemySwift,flame:true},A:{id:'capA',name:'노획 복엽기',hp:70,speed:5.3,turn:0.064,rate:7,bdmg:5,bspd:13,gun:'single',nose:34,hit:[64,22],mount:[-12,-10],sp:'boost',spName:'애프터버너',spDesc:'2.5초 동안 속도 75% 증가',spCD:420,build:buildFighterA},
  B:{id:'capB',name:'노획 단엽기',hp:80,speed:5.8,turn:0.06,rate:7,bdmg:5,bspd:14,gun:'single',nose:38,hit:[66,22],mount:[-14,-8],sp:'missile',spName:'유도 미사일',spDesc:'가까운 적을 쫓는 미사일 2발',spCD:420,build:buildFighterB}};
const ROVER={tank:{name:'노획 전차',hp:110,speed:1.5,mount:[-6,-18],wName:'주포',rate:45},truck:{name:'노획 트럭',hp:70,speed:2.8,mount:[-12,-22],wName:'기관총',rate:6}};
function showBanner(t,f){$('gwBanner').textContent=t;$('gwBanner').classList.remove('hidden');S.gwT=f;}
function findBoard(x,y,air){let best=null,bd=60;for(const e of ents){if(e.dead)continue;let lab=null,key='↓';
    if(e.type==='downed'){if(e.burning)continue;lab=e.own?'점프해서 올라타기 · 수리 후 이륙':'점프해서 올라타기 · 적기 탈취';}
    else if(e.type==='vehicle')lab=e.tank?'점프해서 올라타기 · 전차 탈취':'점프해서 올라타기 · 트럭 탈취';else if(e.type==='parked')lab=e.vt==='tank'?'점프해서 올라타기 · 전차':'점프해서 올라타기 · 트럭';
    key='↑';
    if(!lab)continue;const d=dist(x,y,e.x,e.y);if(d<bd){bd=d;best={e,label:lab,key};}}return best;}
function boardFrom(n){const e=n.e;let v;e.dead=true;
  if(e.type==='vehicle'){v=addEnt(new Rover(e.tank?'tank':'truck',e.gx,e.dir,1));S.score+=100;S.hijacks++;popText(e.x,e.y-30,'탈취 +100','#7dff9a');if(e.tank)medal('tank');radio('foe',pick(['전차를 뺏겼다! 저 녀석 막아!','우리 차량이 탈취당했다!']),'hijackv',20);}
  else if(e.type==='parked')v=addEnt(new Rover(e.vt,e.gx,e.face,e.hpF));
  else{v=addEnt(new Player(e.spec,{x:e.x,y:groundY(e.x)-28,angle:e.face>0?-0.45:Math.PI+0.45,hpFrac:e.hpF}));if(!e.own){S.hijacks++;S.score+=100;popText(e.x,e.y-30,'탈취 +100','#7dff9a');if(e.spec.id!=='capC')unlockPlane(e.spec.id==='capA'?'biplane':'shark');radio('foe','추락한 아군기를 적이 몰고 간다!','hijackp',20);}}
  pilot=v;player=v;if(gunner.solo)gunner.enter(v);else gunner.attach(v,false);S.reorder=true;
  toast(v.type==='rover'?(S.two?`${v.spec.name} 탑승 — 1P 운전(A·D 이동, W·S 포신, Space 발사), 2P는 위에서 사격 · 1P Shift 또는 2P ↑로 내리기`:document.body.classList.contains('touch')?`${v.spec.name} 탑승 — 조이스틱 이동·포신, 발사 버튼, 특수 버튼으로 내리기`:`${v.spec.name} 탑승 — ←→ 이동, ↑↓ 포신, Space 발사, Shift(또는 K)로 내리기`):`${v.spec.name} 이륙!${S.two?' 1P가 조종합니다':''}`,'good');sfx('pickup');}
function exitRover(r){r.dead=true;r.alive=false;addEnt(new Parked(r.vt,r.gx,r.face,r.hp/r.spec.hp));pilot=null;player=gunner;gunner.detach(true,true);gunner.pl=null;toast('탈것에서 내렸습니다 — 점프해서 다시 탈 수 있어요');}
function onPilotLost(v){pilot=null;const g=gunner;if(!g||!g.alive){S.over=150;return;}
  if(g.state==='pilot'&&g.pl&&g.pl.alive&&v.type!=='rover'){promoteWing(g);return;}
  player=g;if(g.pl===v&&(g.state==='ride'||g.state==='inside'))g.detach(true,v.type==='rover');g.pl=null;
  if(!S.groundWar){S.groundWar=true;showBanner('육지전 돌입!',150);radio('wing',pick(['격추당했어! 낙하산 펴! 땅에서 버텨!','살아 있지? 땅에서 탈것을 찾아!']),null,0,1);}
  toast(v.type==='rover'?'탈것이 부서졌습니다 — 스틱맨이 뛰어내렸습니다':`격추! 스틱맨이 낙하산으로 탈출 — ${S.two?'2P가 조종 (점프해서 탈것에 올라타기)':'←→ 이동, ↑ 점프해서 탈것에 올라타기'}`,'bad');}
class Rover{ // 탈취한 전차/트럭 (1P가 운전)
  constructor(vt,gx,face,hpF){const sp=ROVER[vt];
    Object.assign(this,{kind:'player',type:'rover',mine:true,vt,gx,face,spec:sp,hp:Math.max(10,Math.round(sp.hp*hpF)),alive:true,v:0,vx:0,vy:0,speed:0,elev:vt==='tank'?0:0.05,fireCD:0,rate:sp.rate,flash:0,inv:40,roll:1,dA:0,onGround:true,angle:0,z:Z.GROUND+0.2,cull:120,kinematic:true});
    this.obj=vt==='tank'?buildTank(false,true,true):buildTruck(false,true);this.obj.flipX=face<0;this.tsp0=true;
    if(vt==='tank'){this.barrel=grp([R(0,-2,28,4,'#4b5629'),R(24,-2.6,6,5.2,'#3a4320')],64,8);this.extra=[[this.barrel,Z.GROUND+0.15]];}
    this.body=Bodies.rectangle(gx,0,66,30,{isSensor:true,frictionAir:0,collisionFilter:filt('PLAYER')});this.pos();}
  pos(){const gy=groundY(this.gx),a=slopeA(this.gx);this.angle=a;this.x=this.gx+Math.sin(a)*14;this.y=gy-Math.cos(a)*14;}
  muzzle(){const c=Math.cos(this.angle),s=Math.sin(this.angle),f=this.face,lx=this.vt==='tank'?12:34,ly=this.vt==='tank'?-13:-6;
    return [this.x+c*lx*f-s*ly,this.y+s*lx*f+c*ly,f>0?this.angle-this.elev:Math.PI+this.angle+this.elev];}
  update(){if(this.flash>0)this.flash-=DT;if(this.inv>0)this.inv-=DT;if(this.fireCD>0)this.fireCD-=DT;
    {const tsp=touch.sp&&!this.tsp0;this.tsp0=touch.sp;if(gunner&&(took('s')||tsp)){exitRover(this);return;}} /* Shift·K(2인용 1P는 Shift·G) 또는 휴대폰 특수 버튼으로 내리기 */
    const lr=clamp((keys.r?1:0)-(keys.l?1:0)+touch.x,-1,1),ud=(keys.u?1:0)-(keys.d?1:0)-Math.round(touch.y);
    this.v+=(lr*this.spec.speed-this.v)*0.12*DT;this.gx+=this.v*DT;if(Math.abs(this.v)>0.2){const nf=this.v>0?1:-1;if(nf!==this.face){this.face=nf;this.obj.flipX=nf<0;}}
    this.vx=this.v;this.speed=Math.abs(this.v);this.pos();
    if(this.vt==='tank'){let st=Math.round(this.elev/(Math.PI/8));if(took('u'))st++;if(took('d'))st--;if(touch.y<-0.6&&!this.tj){st++;this.tj=true;}else if(touch.y>0.6&&!this.tj){st--;this.tj=true;}else if(Math.abs(touch.y)<0.3)this.tj=false;this.elev=clamp(st,0,4)*Math.PI/8;}
    else this.elev=clamp(this.elev+ud*0.02*DT,-0.05,0.6);
    if((keys.f||touch.fire)&&this.fireCD<=0){const [px,py,a]=this.muzzle(),Ln=this.vt==='tank'?32:6;
      if(this.vt==='tank'){const lob=this.elev>0.01&&this.elev<0.9,sp=lob?8.5:9;/* 0°: 직사, 22.5·45°: 곡사, 67.5·90°: 대공 직사 */addEnt(new TankShell(px+Math.cos(a)*Ln,py+Math.sin(a)*Ln,Math.cos(a)*sp,Math.sin(a)*sp,lob?0.12:0,'p',30));sfx('cannon');shake=Math.max(shake,4);}
      else{addEnt(new Shot(px+Math.cos(a)*Ln,py+Math.sin(a)*Ln,Math.cos(a)*14+this.v,Math.sin(a)*14,'p',4,'tracer',55));sfx('shoot');}
      muzzle(px+Math.cos(a)*(Ln+4),py+Math.sin(a)*(Ln+4));this.fireCD=this.rate;}
    if(this.hp<this.spec.hp*0.35&&frame%5===0)smoke(this.x,this.y-10,0.9);
    if(Math.abs(this.v)>0.5&&frame%8===0)dust(this.x-this.face*30,this.y+12,1);}
  sync(){const o=this.obj;o.left=this.x;o.top=this.y;o.angle=this.angle*DEG;o.opacity=(this.flash>0||(this.inv>20&&frame%8<4))?0.5:1;
    if(this.barrel){const [px,py,a]=this.muzzle(),q=this.barrel;q.left=px;q.top=py;q.angle=a*DEG;}}
  damage(n,src){if(!this.alive)return;if(this.inv>0&&src!=='lightning')return;this.hp-=n*DF().dmg;this.flash=6;this.inv=src==='gun'?4:20;S.hurt=1;shake=Math.max(shake,Math.min(12,n*0.5));sfx('hurt');gunnerJolt(({bomb:30,flak:15,lightning:40})[src]||0);
    if(this.hp<=0){this.hp=0;this.alive=false;this.dead=true;explosion(this.x,this.y,1.5,true);addEnt(new GroundWreck(this.vt==='tank',this.gx,this.face<0));onPilotLost(this);}}
  heal(n){this.hp=Math.min(this.spec.hp,this.hp+n);}
}
class Parked{ // 내려둔 탈것 (다시 탈 수 있음)
  constructor(vt,gx,face,hpF){Object.assign(this,{kind:'deco',type:'parked',vt,gx,face,hpF,ind:'#7dff9a',z:Z.GROUND,cull:100});
    this.obj=vt==='tank'?buildTank(false,true):buildTruck(false,true);this.obj.flipX=face<0;place(this.obj,gx);this.x=this.obj.left;this.y=this.obj.top;}
  update(){if(Math.abs(this.gx-player.x)>4000)this.dead=true;}
  sync(){}
}
class Downed{ // 불시착한 비행기: 점프해서 올라타면 내구도 50%로 이륙. 스틱맨이 격추한 적기는 5초 안에 타야 하고, 지나면 불 → 2초 뒤 폭발
  constructor(o,x,sv){Object.assign(this,{kind:'deco',type:'downed',spec:sv.spec,hpF:sv.hpF,own:sv.own,face:sv.face,x,ind:null,z:Z.GROUND,cull:120,life:sv.own?5400:3600,timed:!!sv.timed,tl:300,burning:false,bt:120});
    this.obj=o;const gy=groundY(x),a=slopeA(x);o.angle=(sv.face>0?a+0.1:Math.PI+a-0.1)*DEG;o.flipY=sv.face<0;o.scaleY=1;o.opacity=1;o.left=x;o.top=gy-9;this.y=gy-9;}
  update(){this.ind=((this.own||S.groundWar)&&!this.burning)?'#7dff9a':null;
    if(this.timed){if(!this.burning){if((this.tl-=DT)<=0){this.burning=true;sfx('flak');}}
      else{if(frame%2===0)particle(this.x+rand(-26,26),this.y+rand(-6,4),{r:rand(5,9),c:pick(FIRE),vy:-rand(0.8,1.8),life:20,s1:0.4});if(frame%4===0)smoke(this.x+rand(-20,20),this.y-10,1.3);if((this.bt-=DT)<=0){this.blow();return;}}}
    if(frame%6===0&&onScreen(this.x,this.y,60))smoke(this.x-this.face*20,this.y-6,0.9);
    if((this.life-=DT)<60)this.obj.opacity=Math.max(0,this.life/60);if(this.life<=0||Math.abs(this.x-player.x)>4000)this.dead=true;}
  blow(){if(this.dead)return;this.dead=true;explosion(this.x,this.y,1.8,true);for(let i=0;i<10;i++)addEnt(new Shrapnel(this.x+rand(-14,14),this.y-8));
    if(player.alive&&dist(this.x,this.y,player.x,player.y)<85)player.damage(15,'bomb');}
  sync(){}
}
class Shrapnel{ // 폭발 파편 (맞으면 피해)
  constructor(x,y){const a=-Math.PI/2+rand(-1.25,1.25),sp=rand(3.5,7.5);Object.assign(this,{kind:'shrap',x,y,life:150,z:Z.FX,cull:40,gScale:1,angle:0,rot:rand(-20,20)});
    this.body=Bodies.circle(x,y,4,{isSensor:true,frictionAir:0.005,collisionFilter:filt('EBULLET')});Body.setVelocity(this.body,{x:Math.cos(a)*sp,y:Math.sin(a)*sp});
    this.obj=PG([{x:-5,y:-2},{x:-1,y:-5},{x:5,y:-1},{x:2,y:4},{x:-4,y:3}],'#2e2a26',{originX:'center',originY:'center',objectCaching:false,stroke:'#ff8a3a',strokeWidth:1});}
  update(){grazeCheck(this,6);if(frame%3===0)particle(this.x,this.y,{r:2.5,c:pick(FIRE),life:12,s1:0.3});if((this.life-=DT)<=0||this.y>groundY(this.x)+20)this.dead=true;}
  sync(){const o=this.obj;o.left=this.x;o.top=this.y;o.angle=(o.angle+this.rot)%360;}
}
class TankShell{ // 전차 포탄: g=0이면 앞으로 직사, g>0이면 곡사
  constructor(x,y,vx,vy,g,team,dmg){Object.assign(this,{kind:team==='p'?'ptshell':'etshell',mine:team==='p',team,x,y,vx,vy,g,dmg,life:220,z:Z.SHOT,cull:50,kinematic:true,noRot:true,angle:Math.atan2(vy,vx)});
    this.obj=new fabric.Ellipse({rx:7,ry:3.6,fill:team==='p'?'#ffd36b':'#3a3a3a',stroke:team==='p'?'#ffffff':'#ffb347',strokeWidth:1.2,originX:'center',originY:'center',objectCaching:false});
    this.body=Bodies.circle(x,y,6,{isSensor:true,frictionAir:0,collisionFilter:filt(team==='p'?'PBULLET':'EBULLET')});}
  update(){if(!this.mine)grazeCheck(this,10);this.vy+=this.g*DT;this.x+=this.vx*DT;this.y+=this.vy*DT;this.angle=Math.atan2(this.vy,this.vx);
    if(frame%3===0)particle(this.x-this.vx,this.y-this.vy,{r:2.5,c:'#c8c8c8',life:16,s1:1.6,a:0.5});
    if((this.life-=DT)<=0)this.dead=true;else if(this.y>groundY(this.x)-2)this.boom();}
  sync(){const o=this.obj;o.left=this.x;o.top=this.y;o.angle=this.angle*DEG;}
  boom(){if(this.dead)return;this.dead=true;explosion(this.x,this.y,0.9);dust(this.x,this.y,5);
    if(this.team==='p')areaBlast(this.x,this.y,55,this.dmg);else if(player.alive&&dist(this.x,this.y,player.x,player.y)<50)player.damage(this.dmg,'shell');}
}
