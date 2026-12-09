// 스카이 에이스 — 낮과 밤 (별·달, 좁아지는 시야, 빛나는 예광탄, 서치라이트)
'use strict';
const DAY_LEN=200; // 하루 한 바퀴(초): 낮 → 노을 → 밤 → 새벽
const smooth=t=>t*t*(3-2*t);
function nightK(t){return t<0.5?0:t<0.58?smooth((t-0.5)/0.08):t<0.88?1:t<0.96?1-smooth((t-0.88)/0.08):0;}
function duskK(t){return Math.max(0,1-Math.abs(t-0.535)/0.06,1-Math.abs(t-0.925)/0.05);}
function todStep(){if(!SET.daynight||S.mode!=='play'||S.vs){S.night=0;return;}
  const pn=S.night;S.tod=(S.tod+1/(DAY_LEN*60))%1;S.night=nightK(S.tod);
  if(pn<0.5&&S.night>=0.5){S.nightStart=S.time;toast('밤이 됐습니다 — 시야가 좁아지고 서치라이트가 켜집니다','wx');radio('hq',pick(['해가 졌다. 서치라이트에 걸리면 대공포가 몰려온다.','야간 비행이다. 예광탄 불빛을 잘 봐.']),'night',30,1);}
  if(pn>=0.5&&S.night<0.5&&S.nightStart!=null){S.nightStart=null;toast('새벽이 밝았습니다','good');radio('hq','날이 밝는다. 밤새 수고했다.','dawn',30,1);medal('owl');}}
const STARS=Array.from({length:110},()=>({x:Math.random(),y:Math.random()*0.75,b:0.4+Math.random()*0.6,f:0.02+Math.random()*0.05,r:Math.random()<0.15?1.8:1.1}));
// 하늘 색: 밤에는 남색, 노을 무렵에는 지평선이 주황빛
function skyTint(top,bot){const n=S.night,k=SET.daynight&&S.mode==='play'?duskK(S.tod):0;
  if(k>0){top=mixC(top,[120,86,150],k*0.35);bot=mixC(bot,[255,146,86],k*0.6);}
  if(n>0){top=mixC(top,[6,10,30],n*0.9);bot=mixC(bot,[26,34,66],n*0.85);}return [top,bot];}
function drawSkyNight(ctx){const n=S.night;if(n<0.03)return;
  for(const s of STARS){const x=((s.x*viewW-camX*0.01)%viewW+viewW)%viewW,y=s.y*viewH,a=n*s.b*(0.65+0.35*Math.sin(frame*s.f+s.x*40));ctx.fillStyle=`rgba(255,255,240,${a.toFixed(3)})`;ctx.fillRect(x,y,s.r,s.r);}
  const mx=viewW*0.22,my=90,g=ctx.createRadialGradient(mx,my,8,mx,my,90);g.addColorStop(0,`rgba(230,236,255,${0.35*n})`);g.addColorStop(1,'rgba(230,236,255,0)');ctx.fillStyle=g;ctx.fillRect(mx-90,my-90,180,180);
  ctx.fillStyle=`rgba(242,244,255,${n})`;ctx.beginPath();ctx.arc(mx,my,22,0,6.283);ctx.fill();
  ctx.fillStyle=`rgba(200,206,226,${n})`;for(const [dx,dy,r] of [[-7,-5,4],[6,4,5],[-3,9,2.5]]){ctx.beginPath();ctx.arc(mx+dx,my+dy,r,0,6.283);ctx.fill();}}
const GLOW_K={pshot:'255,232,150',ptshell:'255,232,150',pmissile:'255,220,160',eshot:'255,120,80',etshell:'255,120,80',flakshell:'255,150,90',emissile:'255,110,90',shrap:'255,140,70'};
// 어둠 + 시야 + 빛나는 것들 (탄환, 불꽃, 서치라이트 빔, 항법등)
function drawNight(ctx){const n=S.night;if(n<0.01)return;
  ctx.fillStyle=`rgba(5,8,26,${(0.48*n).toFixed(3)})`;ctx.fillRect(0,0,viewW,viewH);
  if(player){const px=player.x-camX,py=player.y-camY,g=ctx.createRadialGradient(px,py,150,px,py,Math.max(viewW,viewH)*0.62);g.addColorStop(0,'rgba(3,5,18,0)');g.addColorStop(1,`rgba(3,5,18,${(0.6*n).toFixed(3)})`);ctx.fillStyle=g;ctx.fillRect(0,0,viewW,viewH);}
  ctx.globalCompositeOperation='lighter';
  for(const e of ents){if(e.type!=='searchlight'||e.dead||!e.on)continue;const sx=e.px-camX,sy=e.py-camY,L=1500,w=0.075,a=e.a;
    const g=ctx.createLinearGradient(sx,sy,sx+Math.cos(a)*L,sy+Math.sin(a)*L);g.addColorStop(0,`rgba(255,248,205,${(0.42*n*e.pw).toFixed(3)})`);g.addColorStop(1,'rgba(255,248,205,0)');ctx.fillStyle=g;
    ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx+Math.cos(a-w)*L,sy+Math.sin(a-w)*L);ctx.lineTo(sx+Math.cos(a+w)*L,sy+Math.sin(a+w)*L);ctx.closePath();ctx.fill();
    ctx.fillStyle=`rgba(255,250,220,${0.8*n})`;ctx.beginPath();ctx.arc(sx,sy,6,0,6.283);ctx.fill();}
  for(const e of ents){if(e.dead)continue;const c=GLOW_K[e.kind];if(!c)continue;const sx=e.x-camX,sy=e.y-camY;if(sx<-30||sx>viewW+30||sy<-30||sy>viewH+30)continue;
    ctx.fillStyle=`rgba(${c},${(0.32*n).toFixed(3)})`;ctx.beginPath();ctx.arc(sx,sy,7,0,6.283);ctx.fill();ctx.fillStyle=`rgba(${c},${(0.14*n).toFixed(3)})`;ctx.beginPath();ctx.arc(sx,sy,17,0,6.283);ctx.fill();}
  for(const p of parts){if(!p.glow||!p.o.visible)continue;const sx=p.x-camX,sy=p.y-camY,r=(p.o.radius||4)*(p.o.scaleX||1)*2,a=0.22*n*(p.o.opacity??1);if(a<0.01)continue;
    ctx.fillStyle=`rgba(255,170,80,${a.toFixed(3)})`;ctx.beginPath();ctx.arc(sx,sy,r,0,6.283);ctx.fill();}
  const blink=frame%50<25;
  for(const e of ents){if(e.dead||!(e.isPlane||e.kind==='player'||e.type==='tanker'))continue;const sx=e.x-camX,sy=e.y-camY;if(sx<-40||sx>viewW+40||sy<-40||sy>viewH+40)continue;
    const foe=e.kind==='enemy',c=e.gold?'255,215,0':foe?'255,60,60':'80,255,140';if(foe&&!blink&&!e.gold)continue;
    ctx.fillStyle=`rgba(${c},${0.9*n})`;ctx.beginPath();ctx.arc(sx,sy-(e.big?20:9),2.6,0,6.283);ctx.fill();ctx.fillStyle=`rgba(${c},${0.25*n})`;ctx.beginPath();ctx.arc(sx,sy-(e.big?20:9),9,0,6.283);ctx.fill();}
  ctx.globalCompositeOperation='source-over';}

// ---------- 서치라이트: 밤에만 켜져 하늘을 훑고, 걸리면 따라오며 대공포가 더 자주 쏜다 ----------
function buildSearchlight(){return grp([R(-20,2,40,10,'#3b3f35',{rx:3,ry:3}),C(-12,13,5,'#222'),C(12,13,5,'#222'),R(-4,-12,8,16,'#4a4f43'),C(0,-14,9,'#5a6052'),C(0,-14,5.5,'#e8e2c0')],48,40);}
class Searchlight{
  constructor(gx){Object.assign(this,{kind:'enemy',type:'searchlight',isTarget:true,ind:null,gx,hp:40,score:150,flash:0,a:-Math.PI/2+rand(-0.7,0.7),as:rand(0.006,0.01)*(Math.random()<0.5?-1:1),lock:0,on:false,pw:0,z:Z.GROUND,cull:120,kinematic:true,angle:0});
    this.obj=buildSearchlight();place(this.obj,gx,12);this.x=this.obj.left;this.y=this.obj.top;this.px=this.x;this.py=this.y-14;this.angle=slopeA(gx);
    this.body=Bodies.rectangle(this.x,this.y,44,30,{isStatic:true,isSensor:true,angle:this.angle,collisionFilter:filt('ENEMY')});}
  update(){if(this.flash>0)this.flash-=DT;if(Math.abs(this.gx-player.x)>3200){this.dead=true;return;}
    this.on=S.night>0.3;this.pw+=((this.on?1:0)-this.pw)*0.05;if(!this.on){this.lock=0;return;}
    const p=player;if(this.lock>0&&p.alive){this.lock-=DT;const pa=Math.atan2(p.y-this.py,p.x-this.px);this.a=wrapA(this.a+clamp(wrapA(pa-this.a),-0.03*DT,0.03*DT));}
    else{this.a+=this.as*DT;if(this.a>-0.35){this.a=-0.35;this.as=-Math.abs(this.as);}if(this.a<-Math.PI+0.35){this.a=-Math.PI+0.35;this.as=Math.abs(this.as);}}
    if(p.alive&&!p.onGround){const dx=p.x-this.px,dy=p.y-this.py;if(dy<0&&Math.hypot(dx,dy)<1500&&Math.abs(wrapA(Math.atan2(dy,dx)-this.a))<0.08){if(S.spot<=0){toast('서치라이트에 포착! 대공포가 집중합니다','bad');sfx('siren1');}this.lock=150;S.spot=Math.max(S.spot,100);}}}
  sync(){this.obj.opacity=this.flash>0?0.5:1;}
  hurt(n,byP=true){if(this.dead)return;this.hp-=n;this.flash=3;if(this.hp<=0){this.dead=true;if(byP)award(this);explosion(this.x,this.y,1,true);}}
}
