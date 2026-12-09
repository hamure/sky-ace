// 스카이 에이스 — 거대 보스기
'use strict';
// ---------- 보스: 거대 비행기 (플레이어보다 살짝 느리게 날아 나란히 따라가며 부품을 부순다) ----------
const arcOk=(arc,a,dir)=>arc==='up'?(a<-0.12&&a>-Math.PI+0.12):arc==='down'?(a>0.12&&a<Math.PI-0.12):arc==='back'?Math.cos(a)*dir<0.2:true;
class EMissile{
  constructor(x,y,a){Object.assign(this,{kind:'emissile',type:'emissile',isTarget:true,x,y,angle:a,sp:4,life:280,z:Z.SHOT,cull:60,kinematic:true});
    this.obj=buildEMissile();this.body=Bodies.rectangle(x,y,20,10,{isSensor:true,angle:a,frictionAir:0,collisionFilter:filt('ENEMY')});}
  update(){grazeCheck(this,14);if(player.alive){const w=Math.atan2(player.y-this.y,player.x-this.x);this.angle=wrapA(this.angle+clamp(wrapA(w-this.angle),-0.032*DT,0.032*DT));}
    this.sp=Math.min(this.sp+0.12*DT,8.2);this.x+=Math.cos(this.angle)*this.sp*DT;this.y+=Math.sin(this.angle)*this.sp*DT;
    if(frame%2===0)particle(this.x-Math.cos(this.angle)*12,this.y-Math.sin(this.angle)*12,{r:3,c:'#d8d8d8',life:26,s1:2.2,a:0.55});
    if(player.alive&&dist(this.x,this.y,player.x,player.y)<30)this.explode(true);
    if((this.life-=DT)<=0||this.y>groundY(this.x))this.explode(false);}
  sync(){const o=this.obj;o.left=this.x;o.top=this.y;o.angle=this.angle*DEG;}
  hurt(n,byP=true){if(this.dead)return;if(byP){S.score+=20;popText(this.x,this.y-16,'+20');}this.explode(false);}
  explode(hitP){if(this.dead)return;this.dead=true;explosion(this.x,this.y,0.8);if(player.alive&&(hitP||dist(this.x,this.y,player.x,player.y)<45))player.damage(18,'flak');}
}
class Boss{
  constructor(def,cyc){const dir=player.vx>=0?1:-1;
    Object.assign(this,{kind:'bosshull',isBoss:true,big:true,ind:'#ff5cf0',def,dir,cyc,hpMul:1+cyc*0.3,age:0,state:'fly',spdF:1,cur:0,turnT:0,dieT:0,flash:0,coreOpen:false,angle:0,z:Z.ENEMY-0.05,cull:420,kinematic:true,noRot:true});
    this.x=player.x+dir*(viewW*0.7+def.w*0.6);this.alt=rand(def.alt[0],def.alt[1]);this.y=-this.alt;this.ox=def.body[2];this.oy=def.body[3];
    this.obj=def.build();this.obj.flipX=dir<0;
    this.body=Bodies.rectangle(this.x,this.y,def.body[0],def.body[1],{isSensor:true,frictionAir:0,collisionFilter:filt('ENEMY')});}
  update(){this.age+=DT;if(this.flash>0)this.flash-=DT;
    if(this.state==='dying'){this.dieT+=DT;this.y+=(0.5+this.dieT*0.01)*DT;this.angle+=0.0012*this.dir*DT;this.x+=this.dir*this.cur*0.7*DT;
      this.dx2=(this.dx2||0)+DT;if(this.dx2>=7){this.dx2=0;explosion(this.x+rand(-0.45,0.45)*this.def.w,this.y+rand(-0.3,0.3)*this.def.h,rand(0.8,1.6));}
      if(frame%3===0)smoke(this.x+rand(-0.4,0.4)*this.def.w,this.y,1.8);
      this.box=this.ox*this.dir;this.boy=this.oy;if(this.dieT>130)this.finish();return;}
    const ahead=(player.x-this.x)*this.dir;let f=this.spdF;
    if(ahead<-1500)f*=0.55; // 너무 뒤처지면 기다려 줌
    if(ahead>2200){if((this.turnT+=DT)>90){this.dir*=-1;this.obj.flipX=this.dir<0;this.turnT=0;}}else this.turnT=0;
    this.cur=player.spec.speed*this.def.spd*f;let vb=this.dir*this.cur;
    /* 보스가 화면 밖이고 내가 화살표(보스) 쪽으로 날고 있으면, 5초 안에 화면에 들어오도록 보스가 속도를 늦추거나 거꾸로 다가온다 */
    {const sx=Math.sign(this.x-player.x)||1,gap=Math.abs(this.x-player.x)-viewW*0.5-this.def.w*0.35,pv=(player.vx||0)*sx;
      if(gap>0&&pv>0.5){const maxAway=pv-Math.max(gap/120,7);if(vb*sx>maxAway)vb=sx*maxAway;}}
    this.x+=vb*DT;
    this.y=-this.alt+Math.sin(this.age*0.008)*40;this.angle=Math.cos(this.age*0.008)*0.012;this.box=this.ox*this.dir;this.boy=this.oy;
    if(this.spdF<1&&frame%4===0)smoke(this.x-this.dir*this.def.w*0.45,this.y,1.4);
    if(this.rage&&player.alive&&!S.kc)this.rageStep();}
  checkCore(){if(this.coreOpen)return;if(this.parts.every(p=>p.broken||p.pd.k==='core'||p.pd.opt)){this.coreOpen=true;toast(`${this.core.pd.n} 노출! 집중 공격하세요 — 보스가 폭주해 탄막을 뿌립니다`,'good');sfx('rage');
    this.rage=true;this.rq=100;callout('보스 폭주! 탄막 주의','#ff4d6d',1500);radio('wing',pick(['코어가 열렸어! 근데 탄막이 쏟아진다, 스치면서 버텨!','지금이야! 탄막 사이로 파고들어!']),null,0,1);}}
  // 분노 탄막: 코어가 열리면 원형 탄막 → 회전 나선 → 조준 부채꼴을 번갈아 쏜다 (느린 탄이라 피하고 스칠 수 있다)
  rageStep(){const c=this.core,sh=(a,sp,dm,st)=>{sp*=DF().bspd;addEnt(new Shot(c.x,c.y,Math.cos(a)*sp,Math.sin(a)*sp,'e',dm,st,230));};this.rq-=DT;
    if(this.spin>0){this.sq=(this.sq||0)+DT;if(this.sq>=5){this.sq=0;this.spin--;for(let k=0;k<3;k++)sh(this.sa+k*2.094,3.4,4,'needle');this.sa+=0.22*this.dir;}}
    if(this.rq>0)return;const pat=this.pat=(this.pat||0)+1,n=({easy:10,normal:14,hard:18})[SET.diff]||14;
    if(pat%3===1){const o=rand(0,6.283);for(let i=0;i<n;i++)sh(o+i/n*6.283,3.2,4,'round');this.rq=140;}
    else if(pat%3===2){this.spin=26;this.sa=rand(0,6.283);this.rq=180;}
    else{const a=Math.atan2(player.y-c.y,player.x-c.x);for(let i=-2;i<=2;i++)sh(a+i*0.17,4.4,5,'needle');this.rq=120;}
    sfx('eshoot');particle(c.x,c.y,{r:22,c:'rgba(255,77,109,0.5)',life:16,s1:2.4,a:0.8});}
  startDying(){if(this.state!=='fly')return;this.state='dying';this.rage=false;const m=comboHit(),sc=Math.round(this.core.pd.sc*(1+this.cyc*0.5)*DF().score*m);S.score+=sc;S.kills++;S.bossKills++;killTick(this.x,this.y);
    medal('boss');if(!Prog.bosses.includes(this.def.id)){Prog.bosses.push(this.def.id);saveProg();}if(Prog.bosses.length>=3)medal('boss3');stat('bosses');startKillcam(this);radio('hq',pick(['목표 격파 확인! 훌륭하다, 에이스.','거대기 추락 중! 해냈다!']),null,0,1);
    popText(this.x,this.y-70,`격파 +${sc}`,'#ff9cf4');toast(`${this.def.name} 격파!`,'good');explosion(this.core.x,this.core.y,2.4,true);}
  finish(){this.dead=true;S.boss=null;S.nextBoss=S.time+(S.rush?12:SET.bossGap);document.body.classList.remove('bossOn');
    for(let i=0;i<3;i++)explosion(this.x+rand(-0.4,0.4)*this.def.w,this.y+rand(-20,20),2.2,true);
    const o=this.obj;this.obj=null;o.opacity=1;const w=addEnt(new WreckPiece(o,this.x,this.y,this.dir*this.cur*0.6,0.6,this.dir*0.003,this.def.w*0.8,this.def.h*0.45,true));w.cull=460;w.huge=true;
    for(const p of this.parts)p.dead=true;for(let i=0;i<2;i++)addEnt(new Crate(this.x+rand(-80,80),this.y+40));}
  sync(){const o=this.obj;o.left=this.x;o.top=this.y;o.angle=this.angle*DEG;o.opacity=(this.flash>0||(this.state==='dying'&&frame%6<3))?0.6:1;}
}
class BossPart{
  constructor(b,pd){const hp=Math.round(pd.hp*b.hpMul);
    Object.assign(this,{kind:'enemy',type:'bosspart',isTarget:true,boss:b,pd,hp,maxHp:hp,score:pd.sc,cd:(pd.cd||60)+(pd.delay||0)+randi(30,90),burst:0,drop:0,broken:false,flash:0,angle:0,z:Z.ENEMY+0.05,cull:220,kinematic:true,noRot:true,
      ta:pd.arc==='up'?-Math.PI/2:pd.arc==='down'?Math.PI/2:(b.dir>0?Math.PI:0)});
    const ex=[];
    if(pd.k==='core')this.obj=new fabric.Rect({width:4,height:4,fill:'rgba(0,0,0,0)',strokeWidth:0,originX:'center',originY:'center'});
    else{const o=pd.b();if(o.base){this.obj=o.base;this.barrel=o.barrel;ex.push([o.barrel,Z.ENEMY+0.04]);}else this.obj=o;
      if(pd.fl){this.flame=E(0,0,15,6,pd.fl,{objectCaching:false,opacity:0.9});ex.push([this.flame,Z.ENEMY-0.06]);}
      this.stub=buildStub(pd.w,pd.h);ex.push([this.stub,Z.ENEMY+0.05]);}
    this.extra=ex;this.pos();this.body=Bodies.rectangle(this.x,this.y,pd.w,pd.h,{isSensor:true,frictionAir:0,collisionFilter:filt('ENEMY')});}
  pos(){const b=this.boss;this.x=b.x+this.pd.x*b.dir;this.y=b.y+this.pd.y;}
  update(){const b=this.boss,pd=this.pd;this.pos();if(this.flash>0)this.flash-=DT;
    if(b.dead){this.dead=true;return;}
    if(this.broken){if(frame%5===0&&onScreen(this.x,this.y,60))smoke(this.x+rand(-6,6),this.y,1.2);return;}
    if(b.state!=='fly'||!player.alive)return;
    const Pl=player,d=dist(this.x,this.y,Pl.x,Pl.y);
    if(pd.k==='laser'){this.laserStep(Pl,d);}
    else if(pd.k==='turret'||pd.k==='flak'){
      let tx=Pl.x,ty=Pl.y;if(pd.k==='flak'){const t=d/8.5;tx+=Pl.vx*t;ty+=Pl.vy*t;}
      const aim=Math.atan2(ty-this.y,tx-this.x),ok=arcOk(pd.arc,aim,b.dir),rest=pd.arc==='up'?-Math.PI/2:pd.arc==='down'?Math.PI/2:(b.dir>0?Math.PI:0);
      this.ta=wrapA(this.ta+clamp(wrapA((ok?aim:rest)-this.ta),-0.05*DT,0.05*DT));
      if((this.cd-=DT)<=0){this.cd=(pd.cd+randi(0,30))*DF().fire;if(ok&&d<(pd.k==='flak'?1100:850)&&Math.abs(wrapA(aim-this.ta))<0.25){
        if(pd.k==='flak'){addEnt(new FlakShell(this.x+Math.cos(this.ta)*30,this.y+Math.sin(this.ta)*30,this.ta,clamp(dist(this.x,this.y,tx,ty)/8.5,15,140)));sfx('flakfire');}else this.burst=pd.burst;}}
      this.bt=(this.bt||0)+DT;if(this.burst>0&&this.bt>=6){this.bt=0;this.burst--;eShot(this.x+Math.cos(this.ta)*32,this.y+Math.sin(this.ta)*32,this.ta+rand(-0.05,0.05),pd.spd,pd.dmg,pd.style,b.dir*b.cur*2,0);}
    }else if((this.cd-=DT)<=0){this.cd=(pd.cd+randi(0,60))*DF().fire;
      if(pd.k==='missile'){if(d<1300){addEnt(new EMissile(this.x+b.dir*10,this.y+8,b.dir>0?0.3:Math.PI-0.3));sfx('missile');}}
      else if(pd.k==='radar'){if(count('fighter')<7){for(let i=0;i<2;i++)addEnt(new Fighter(b.x-b.dir*(b.def.w*0.6+rand(0,120)),b.y+rand(-160,160),b.dir>0?0:Math.PI,Math.random()<0.5?'A':'B'));
        particle(this.x,this.y,{r:30,c:'rgba(150,220,255,0.35)',life:40,s1:5,a:0.8});toast('레이돔이 지원기를 불렀습니다 — 레이돔부터 부수세요');}}
      else if(pd.k==='hangar'){if(count('fighter')<7){const f=addEnt(new Fighter(this.x,this.y+16,b.dir>0?0.5:Math.PI-0.5,'A'));f.hp=18;this.flash=10;}}
      else if(pd.k==='bay'){if(Math.abs(this.x-Pl.x)<1400)this.drop=4;}}
    this.dq=(this.dq||0)+DT;if(this.drop>0&&this.dq>=10){this.dq=0;this.drop--;addEnt(new Bomb(this.x,this.y+8,b.dir*b.cur,0.6,'e'));}}
  // 레이저 부품: 경고선으로 조준 → 발사하며 천천히 따라온다
  laserStep(Pl,d){const pd=this.pd,bm=this.beam,aim=Math.atan2(Pl.y-this.y,Pl.x-this.x);
    if(bm&&!bm.dead){const sp=bm.firing()?pd.sweep:pd.sweep*3.5;this.la=wrapA(this.la+clamp(wrapA(aim-this.la),-sp*DT,sp*DT));return;}
    if((this.cd-=DT)<=0){this.cd=(pd.cd+randi(0,60))*DF().fire;if(d<pd.len+80){this.la=aim;this.beam=addEnt(new Beam(this,'e',{len:pd.len,w:pd.bw,dur:pd.dur,warm:pd.warm,dmg:pd.dmg}));sfx('charge');}}}
  beamOrigin(){const a=this.la||0;return [this.x+Math.cos(a)*12,this.y+Math.sin(a)*12,a];}
  hurt(n,byP=true){if(this.broken||this.dead)return;const b=this.boss;if(b.state!=='fly')return;
    if(this.pd.k==='core'&&!b.coreOpen){if(frame-(this.ting||0)>10){this.ting=frame;spark(this.x+rand(-20,20),this.y+rand(-8,8),'#9cdcff');}return;}
    this.hp-=n;this.flash=3;if(this.pd.k==='core')b.flash=3;if(this.hp<=0)this.breakPart(byP);}
  breakPart(byP){const b=this.boss;this.broken=true;this.hp=0;
    if(this.pd.k==='core'){b.startDying();return;}
    this.isTarget=false;if(this.body){Composite.remove(engine.world,this.body);this.body=null;}
    if(byP){const m=comboHit(),sc=Math.round(this.score*DF().score*m);S.score+=sc;popText(this.x,this.y-24,`${this.pd.n} 파괴 +${sc}${m>1?' ×'+m:''}`,'#ffd36b');stat('parts');}
    explosion(this.x,this.y,1.4,true);
    if(this.pd.k==='engine'){const en=b.parts.filter(q=>q.pd.k==='engine'),dn=en.filter(q=>q.broken||q===this).length;b.spdF=1-0.5*dn/en.length; /* 엔진을 모두 부수면 속도 절반 */
      toast(`${this.pd.n} 파괴 — ${b.def.name}의 속도 ${Math.round(b.spdF*100)}%`);}
    b.checkCore();}
  sync(){const b=this.boss,o=this.obj,br=this.broken;
    o.left=this.x;o.top=this.y;o.flipX=b.dir<0;o.angle=b.angle*DEG;if(br)o.visible=false;o.opacity=this.flash>0?0.45:1;
    if(this.barrel){const q=this.barrel;q.left=this.x;q.top=this.y;q.angle=this.ta*DEG;q.flipY=Math.cos(this.ta)<0;if(br)q.visible=false;}
    if(this.flame){const f=this.flame;f.left=this.x-b.dir*(this.pd.w/2+12);f.top=this.y;f.scaleX=0.75+Math.random()*0.45;if(br||b.state!=='fly')f.visible=false;}
    if(this.stub){const q=this.stub;q.left=this.x;q.top=this.y;if(!br)q.visible=false;}}
}
function bossStep(){
  if(S.boss||!player.alive)return;
  if(S.bossWarn>0){S.bossWarn-=TS;if(S.bossWarn<=0){S.bossWarn=0;$('bossWarn').classList.add('hidden');spawnBoss();}return;}
  if(S.time>=S.nextBoss){S.bossWarn=180;$('bossWarnT').textContent=`경고! 거대 비행기 접근 — ${BOSSES[S.bossIdx%BOSSES.length].name}`;$('bossWarn').classList.remove('hidden');sfx('siren');radio('hq',pick(['대형 기체 접근! 부품부터 하나씩 노려라.','레이더에 거대한 그림자! 전투 준비!']),null,0,1);}
}
function spawnBoss(){const def=BOSSES[S.bossIdx%BOSSES.length],cyc=Math.floor(S.bossIdx/BOSSES.length);S.bossIdx++;
  const b=addEnt(new Boss(def,cyc));b.parts=def.parts.map(pd=>addEnt(new BossPart(b,pd)));b.core=b.parts.find(p=>p.pd.k==='core');S.boss=b;
  $('bName').textContent=def.name;$('bChips').innerHTML=b.parts.filter(p=>p.pd.k!=='core').map(p=>`<span class="chip${p.pd.opt?' opt':''}">${p.pd.n}</span>`).join('');
  document.body.classList.add('bossOn');toast(`${def.name} 출현 — 부품을 하나씩 부수면 ${b.core.pd.n}이(가) 열립니다`);}

