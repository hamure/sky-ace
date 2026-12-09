// 스카이 에이스 — 캔버스·물리 엔진, 충돌 처리, 지형 조각, 배경, 파티클·효과
'use strict';
// ---------- engine & canvas ----------
let viewW=innerWidth,viewH=innerHeight;
const canvas=new fabric.StaticCanvas('c',{width:viewW,height:viewH,renderOnAddRemove:false,skipOffscreen:false,enableRetinaScaling:true});
const engine=Engine.create();engine.gravity.x=0;engine.gravity.y=0;
const TERRAIN={kind:'terrain'};
let DT=1,TS=1,MS=1; // DT: 지금 업데이트 중인 대상의 시간 배율, TS: 주변(적·탄환·폭탄·파티클), MS: 내 쪽
let ents=[],parts=[],texts=[],hitQ=[],hullQ=[],needSort=false,deadObjs=false,player=null,gunner=null,pilot=null,frame=0,camX=0,camY=-900,shake=0,debrisN=0;
const S={bt:0,btReady:false,btT:0,snSlow:0,item:null,lastPlane:'',mode:'menu',paused:false,time:0,score:0,kills:0,level:1,weather:null,wT:0,lightT:0,rainI:0,turbI:0,darkI:0,flash:0,bolt:null,over:0,hurt:0,sel:0,best:0,two:false,rescues:0,boss:null,nextBoss:120,bossIdx:0,bossWarn:0,rush:false,bossKills:0,groundWar:false,hijacks:0,reorder:false,gwT:0,killCnt:0,combo:0,comboT:0,maxCombo:0,kc:null,tod:0.03,night:0,wasNight:false,nightStart:null,spot:0,st:{},ms:[],newMedals:[],chainN:0,chainF:-999,skyjacks:0};
const SP={fighter:0,transport:0,bomber:0,flak:0,vehicle:0,gold:0,tanker:0,light:0};
const keys={},press={},touch={x:0,y:0,fire:false,sp:false},mouse={x:0,y:0,on:false,l:false,r:false};

function addObj(o,z){o.z=z;canvas.add(o);needSort=true;return o;}
function killObj(o){if(o){o.__dead=true;deadObjs=true;}}
function addEnt(e){if(S.vs&&S.vs.items===false&&(e.kind==='item'||e.kind==='crate')){e.dead=true;return e;} /* 대전 아이템 끔 */
  ents.push(e);if(e.mine&&e.owner===undefined&&e.kind!=='player')e.owner=OWNER;if(S.vs&&e.mine&&e.body&&e.body.collisionFilter.category===CAT.PBULLET)e.body.collisionFilter.mask|=CAT.PLAYER;if(e.isTarget&&typeof e.hp==='number'&&!e._hs){e._hs=1;const m=DF().hp;e.hp=Math.max(1,Math.round(e.hp*m));if(e.maxHp)e.maxHp=Math.max(1,Math.round(e.maxHp*m));}if(e.body){e.body.plugin.ent=e;Composite.add(engine.world,e.body);}
  if(e.obj&&!e.obj.canvas)addObj(e.obj,e.z??Z.ENEMY);if(e.extra)for(const [o,z] of e.extra)addObj(o,z);return e;}
function reap(){let n=0;
  for(const e of ents)if(e.dead&&!e._gone){e._gone=true;n++;if(e.body)Composite.remove(engine.world,e.body);killObj(e.obj);if(e.extra)for(const [o] of e.extra)killObj(o);}
  if(n)ents=ents.filter(e=>!e._gone);
  if(deadObjs){canvas._objects=canvas._objects.filter(o=>!o.__dead);deadObjs=false;}}
const onScreen=(x,y,m)=>x>camX-m&&x<camX+viewW+m&&y>camY-m&&y<camY+viewH+m;
const count=t=>{let n=0;for(const e of ents)if(e.type===t&&!e.dead)n++;return n;};

Events.on(engine,'collisionStart',ev=>{for(const p of ev.pairs){const a=p.bodyA.plugin.ent,b=p.bodyB.plugin.ent;if(a&&b)hitQ.push(a,b);}});
function processHits(){for(let i=0;i<hitQ.length;i+=2){hit(hitQ[i],hitQ[i+1]);hit(hitQ[i+1],hitQ[i]);}hitQ.length=0;for(const a of hullQ)if(!a.dead){a.dead=true;spark(a.x,a.y,'#d0d4da');}hullQ.length=0;OWNER=null;}
function hit(a,b){
  if(a.dead||b.dead)return;const T=b.kind==='terrain';OWNER=a.owner||null;
  switch(a.kind){
    case 'pshot':if(b.isTarget){b.hurt(a.dmg);a.dead=true;spark(a.x,a.y);sfx('hit');}else if(vsFoe(a.owner,b)){b.damage(a.dmg,'gun');a.dead=true;spark(a.x,a.y);sfx('hit');}else if(b.kind==='bosshull')hullQ.push(a);else if(T){a.dead=true;dust(a.x,a.y,2);}break;
    case 'pmissile':case 'pbomb':if(b.isTarget||T||b.kind==='bosshull'||vsFoe(a.owner,b))a.explode();break;
    case 'emissile':if(b.kind==='player')a.explode(true);else if(T)a.explode(false);break;
    case 'eshot':if(b.kind==='player'){b.damage(a.dmg,'gun');a.dead=true;spark(a.x,a.y,'#ffe9a8');}else if(b.kind==='gunner'){b.shot(a.dmg);a.dead=true;spark(a.x,a.y,'#ffe9a8');}else if(T)a.dead=true;break;
    case 'gunner':if(T&&a.state!=='ride')a.land();break;
    case 'ebomb':if(b.kind==='player'||T)a.explode();break;
    case 'flakshell':if(b.kind==='player')a.burst();else if(T)a.dead=true;break;
    case 'wreck':if(T)a.crash();break;
    case 'trooper':case 'crate':if(T)a.land();else if(a.kind==='crate'&&(b.kind==='player'||b===player))a.pick(b);break;
    case 'item':if(b.kind==='player'||b===player)a.pick(b);break;
    case 'shrap':if(b.kind==='player'||b===player){b.damage(8,'shrap');a.dead=true;spark(a.x,a.y,'#ffb347');}else if(T){a.dead=true;dust(a.x,a.y,2);}break;
    case 'ptshell':if(b.isTarget||T||vsFoe(a.owner,b))a.boom();break;
    case 'etshell':if(b.kind==='player'||b===player||T)a.boom();break;
    case 'enemy':if(T&&a.isPlane)a.hurt(999,false);break;
    case 'player':if(b.isPlane&&a.alive&&!b.stun&&!a.perch){a.damage(b.big?30:22,'ram');b.hurt(b.big?45:999,true);}else if(b.kind==='bosshull'&&a.alive)a.damage(25,'ram');break;
  }
}

// ---------- terrain chunks ----------
const CW=1200,chunks=new Map();
function buildChunk(i){
  const rng=mulberry32(i*7919+13),x0=i*CW,x1=x0+CW,o=[],top=[];
  for(let x=x0;x<=x1+20;x+=20)top.push({x,y:groundY(x)});
  const layer=(off,fill)=>PG([...top.map(p=>({x:p.x,y:p.y+off})),{x:x1+20,y:470},{x:x0,y:470}],fill);
  o.push(layer(0,'#8cc955'),layer(8,'#6fae40'),layer(38,'#5c9636'),layer(105,'#4d812e'),layer(210,'#416e28'));
  const flat=x=>Math.abs(groundY(x+15)-groundY(x-15))<9;
  for(let k=0;k<2;k++)if(rng()<0.6){const fx=x0+rng()*(CW-320),fl=140+rng()*200,col=rng()<0.5?'#e3ca5c':'#c4d65c',pts=[];
    for(let x=fx;x<=fx+fl;x+=10)pts.push({x,y:groundY(x)-7});for(let x=fx+fl;x>=fx;x-=10)pts.push({x,y:groundY(x)+3});
    o.push(PG(pts,col));for(let x=fx+6;x<fx+fl;x+=12)o.push(R(x,groundY(x)-9,1.6,6,'#b39a3c'));}
  if(rng()<0.5){const fx=x0+rng()*(CW-200),rail=[],rail2=[];for(let x=fx;x<=fx+140;x+=14){const gy=groundY(x);o.push(R(x-1.5,gy-15,3,15,'#7a5a3a'));rail.push({x,y:gy-12});rail2.push({x,y:gy-6});}
    o.push(new fabric.Polyline(rail,{stroke:'#7a5a3a',strokeWidth:2,fill:''}),new fabric.Polyline(rail2,{stroke:'#7a5a3a',strokeWidth:2,fill:''}));}
  for(let k=0,n=Math.floor(rng()*3);k<n;k++){const hx=x0+rng()*CW;if(flat(hx)){const gy=groundY(hx)+2;o.push(E(hx,gy-7,12,10,'#e2c46a'),E(hx-3,gy-11,5,3,'#f0d98a'));}}
  for(let k=0,n=3+Math.floor(rng()*6);k<n;k++){const tx=x0+20+rng()*(CW-40);if(Math.abs(slopeA(tx))>0.5)continue;const gy=groundY(tx)+3,s=0.8+rng()*0.6;
    if(rng()<0.62){o.push(R(tx-3*s,gy-22*s,6*s,22*s,'#6b4a2b'),C(tx-9*s,gy-25*s,10*s,'#3f7d32'),C(tx+9*s,gy-25*s,10*s,'#3f7d32'),C(tx,gy-32*s,13*s,'#468a37'),C(tx-4*s,gy-36*s,7*s,'#5ca447'));}
    else{o.push(R(tx-2*s,gy-12*s,4*s,12*s,'#5a3d22'),PG([{x:tx-12*s,y:gy-10*s},{x:tx,y:gy-34*s},{x:tx+12*s,y:gy-10*s}],'#2f6b3a'),PG([{x:tx-9*s,y:gy-24*s},{x:tx,y:gy-46*s},{x:tx+9*s,y:gy-24*s}],'#387a43'));}}
  if(rng()<0.3){const hx=x0+120+rng()*(CW-240);if(flat(hx)){const gy=groundY(hx)+2;
    o.push(R(hx-22,gy-26,44,26,'#efe3c4'),PG([{x:hx-27,y:gy-26},{x:hx,y:gy-46},{x:hx+27,y:gy-26}],'#b4452f'),R(hx-6,gy-14,9,14,'#6b4a2b'),R(hx+8,gy-20,8,7,'#9fd0e8'),R(hx+12,gy-46,5,12,'#7a6a5a'));}}
  for(let k=0;k<22;k++){const fx=x0+rng()*CW;o.push(C(fx,groundY(fx)+3+rng()*5,1.5,rng()<0.5?'#fff8d0':'#ffd84a'));}
  const g=addObj(new fabric.Group(o),Z.TERRAIN);
  const bodies=[];
  for(let x=x0;x<x1;x+=40){const ya=groundY(x),yb=groundY(x+40),a=Math.atan2(yb-ya,40),th=60,mx=x+20,my=(ya+yb)/2;
    const b=Bodies.rectangle(mx-Math.sin(a)*th/2,my+Math.cos(a)*th/2,Math.hypot(40,yb-ya)+2,th,{isStatic:true,angle:a,friction:0.9,restitution:0.1,collisionFilter:filt('TERRAIN')});
    b.plugin.ent=TERRAIN;bodies.push(b);}
  Composite.add(engine.world,bodies);
  const decos=[];
  if(rng()<0.42){const dx=x0+80+rng()*(CW-160);if(Math.abs(slopeA(dx))<0.3){const ob=rng()<0.5?buildTank(true):buildTruck(true);ob.flipX=rng()<0.5;place(ob,dx);addObj(ob,Z.DECO);decos.push({o:ob,x:dx,y:groundY(dx)-16});}}
  return {g,bodies,decos,props:spawnProps(i)};
}
function place(o,x,lift=14){const gy=groundY(x),a=slopeA(x);o.left=x+Math.sin(a)*lift;o.top=gy-Math.cos(a)*lift;o.angle=a*DEG;}
function updChunks(){const keep=new Set(),cs=[camX];if(S.vs)cs.push(S.vs.cam.x); /* 대전: 두 시점 모두 지형을 만든다 */
  for(const cx of cs){const a=Math.floor((cx-500)/CW),b=Math.floor((cx+viewW+500)/CW);for(let i=a-1;i<=b+1;i++)keep.add(i);for(let i=a;i<=b;i++)if(!chunks.has(i))chunks.set(i,buildChunk(i));}
  for(const [i,c] of chunks)if(!keep.has(i)){killObj(c.g);for(const d of c.decos)killObj(d.o);for(const p of c.props)p.dead=true;Composite.remove(engine.world,c.bodies);chunks.delete(i);}}
function decoSmoke(){if(frame%7)return;for(const c of chunks.values())for(const d of c.decos)if(onScreen(d.x,d.y,60))smoke(d.x+rand(-8,8),d.y-6,0.9);}

// ---------- background: mountains & clouds ----------
const mtns=[],clouds=[],TILE=2400;
function buildBackground(){
  for(const Lr of [{f:0.12,col:'#a9c3dc',amp:[80,40,18],base:150,ph:0.3},{f:0.24,col:'#8db3a6',amp:[60,30,14],base:95,ph:1.7}])
    for(let k=0;k<3;k++){const pts=[];for(let x=0;x<=TILE;x+=40){const t=x/TILE*Math.PI*2;pts.push({x,y:-(Lr.base+Lr.amp[0]*Math.sin(t*2+Lr.ph)+Lr.amp[1]*Math.sin(t*5+Lr.ph*2)+Lr.amp[2]*Math.sin(t*11+Lr.ph*3))});}
      pts.push({x:TILE,y:2600},{x:0,y:2600});const o=PG(pts,Lr.col,{objectCaching:false});o.minY=Math.min(...pts.map(p=>p.y));o.f=Lr.f;o.k=k;addObj(o,Z.MTN+Lr.f*0.1);mtns.push(o);}
  const rng=mulberry32(99);
  for(let i=0;i<34;i++){const fg=i>=28,f=fg?1.3:0.35+rng()*0.5;
    const alt=fg||rng()<0.8?CLOUD_LO+rng()*(CLOUD_HI-CLOUD_LO):300+rng()*2300;
    const o=buildCloud(rng,(fg?1.4:0.6+f*0.9)*(0.8+rng()*0.5));o.opacity=fg?0.42:0.78+rng()*0.22;o.px=rng()*4000;o.wy=-alt;o.f=f;
    addObj(o,fg?Z.FG:Z.CLOUD+f*0.1);clouds.push(o);}
}
function updBackground(){
  const camLow=140-viewH;
  for(const o of mtns){const off=camX*o.f,sx=(Math.floor(off/TILE)+o.k)*TILE-off,base=(viewH-150)-o.f*(camY-camLow);
    o.left=camX+sx;o.top=camY+base+o.minY;o.visible=base+o.minY<viewH+40&&sx<viewW&&sx+TILE>0;}
  const M=420,W=viewW+2*M,wind=S.turbI>0.3?1.2:0.25;
  for(const o of clouds){o.px-=wind*o.f;const sx=((o.px-camX*o.f)%W+W)%W-M,sy=(o.wy-camY-viewH/2)*o.f+viewH/2;
    o.left=camX+sx;o.top=camY+sy;o.visible=sy>-320&&sy<viewH+320;}
}

// ---------- particles & effects ----------
function particle(x,y,o){
  const lo=SET.particles==='low'||S.vs,cap=S.vs?100:SET.particles==='low'?150:SET.particles==='high'?450:300;if(lo&&Math.random()<(S.vs?0.6:0.45))return; /* 대전: 파티클 최소 */
  if(parts.length>cap){const p=parts.shift();killObj(p.o);}
  const c=addObj(new fabric.Circle({left:x,top:y,radius:o.r||4,fill:o.c||'#fff',originX:'center',originY:'center',strokeWidth:0,objectCaching:false,opacity:o.a??1}),o.z??Z.FX);
  parts.push({o:c,x,y,vx:o.vx||0,vy:o.vy||0,life:o.life||30,max:o.life||30,s0:o.s0??1,s1:o.s1??1,a:o.a??1,drag:o.drag??1,g:o.g||0,glow:o.glow??(FIRE.includes(o.c)||o.c==='#fff6c8'||o.c==='#fff4c2')});}
function updParts(){for(let i=parts.length-1;i>=0;i--){const p=parts[i];if((p.life-=TS)<=0){killObj(p.o);parts.splice(i,1);continue;}
  const dg=p.drag===1?1:Math.pow(p.drag,TS);p.vx*=dg;p.vy=p.vy*dg+p.g*TS;p.x+=p.vx*TS;p.y+=p.vy*TS;const t=1-p.life/p.max,s=p.s0+(p.s1-p.s0)*t,o=p.o;
  o.left=p.x;o.top=p.y;o.scaleX=o.scaleY=s;o.opacity=p.a*(1-t);o.visible=onScreen(p.x,p.y,80);}}
const smoke=(x,y,s=1)=>particle(x,y,{r:6*s,c:pick(['#6a6a6a','#7d7d7d','#595959']),vx:rand(-0.3,0.3),vy:rand(-1,-0.5),life:randi(50,80),s0:0.7,s1:2.6,a:0.55,drag:0.99});
const spark=(x,y,c='#fff3b0')=>{for(let i=0;i<4;i++){const a=rand(0,6.28);particle(x,y,{r:2,c,vx:Math.cos(a)*rand(1,3),vy:Math.sin(a)*rand(1,3),life:10,s1:0.3});}};
const dust=(x,y,n)=>{for(let i=0;i<n;i++)particle(x,y,{r:rand(3,6),c:pick(['#a88a5a','#8f7a52','#c2a774']),vx:rand(-1.5,1.5),vy:rand(-2,-0.4),life:randi(25,45),s1:2,a:0.8,drag:0.95,g:0.04});};
const muzzle=(x,y)=>particle(x,y,{r:5,c:'#fff6c8',life:4,s1:1.6});
function explosion(x,y,s=1,deb=false){
  particle(x,y,{r:16*s,c:'#fff4c2',life:10,s0:0.6,s1:2.4,a:0.95});
  for(let i=0;i<5+4*s;i++){const a=rand(0,6.283),v=rand(0.5,2.4)*s;particle(x,y,{r:rand(5,10)*s,c:pick(['#5a5a5a','#6e6e6e','#484848']),vx:Math.cos(a)*v*0.6,vy:Math.sin(a)*v*0.6-0.6,life:randi(50,85),s0:0.8,s1:2.6,a:0.65,drag:0.96});}
  for(let i=0;i<6+5*s;i++){const a=rand(0,6.283),v=rand(1,3.4)*s;particle(x,y,{r:rand(5,9)*s,c:pick(FIRE),vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:randi(16,30),s1:1.9,drag:0.9});}
  if(deb)for(let i=0;i<Math.round(3*s);i++)if(debrisN<40){addEnt(new Debris(x,y));debrisN++;}
  const d=player?dist(x,y,player.x,player.y):9999;shake=Math.max(shake,clamp(14*s-d/60,0,16));sfx(s>=1.7?'bigboom':'boom');}
function flakPuff(x,y){particle(x,y,{r:9,c:'#ffb347',life:8,s1:2});for(let i=0;i<6;i++){const a=rand(0,6.28);particle(x,y,{r:rand(7,11),c:'#2e2e2e',vx:Math.cos(a)*rand(0.5,1.6),vy:Math.sin(a)*rand(0.5,1.6),life:randi(45,70),s0:0.6,s1:2.3,a:0.8,drag:0.95});}sfx('flak');}
function popText(x,y,txt,col='#fff36b'){if(!SET.popups)return;const t=addObj(new fabric.Text(txt,{left:x,top:y,fontFamily:'"Black Han Sans","Noto Sans KR",sans-serif',fontSize:22,fill:col,stroke:'#1b1b1b',strokeWidth:4,paintFirst:'stroke',originX:'center',originY:'center'}),Z.TEXT);texts.push({o:t,y,life:60});}
function updTexts(){for(let i=texts.length-1;i>=0;i--){const t=texts[i];t.y-=0.8;t.o.top=t.y;t.o.opacity=Math.min(1,t.life/20);if(--t.life<=0){killObj(t.o);texts.splice(i,1);}}}
function award(e){const m=comboHit(),sc=Math.round(e.score*DF().score*m);S.score+=sc;S.kills++;if(S.vs){const sd=OWNER&&OWNER.side!=null?OWNER.side:0;S.vs.sc[sd]+=sc;if(S.vs.mode==='race')S.vs.k[sd]++;}popText(e.x,e.y-30,'+'+sc+(m>1?' ×'+m:''),m>=3?'#ffb3f6':'#fff36b');killTick(e.x,e.y);onKill(e);}
function killTick(x,y){if(++S.killCnt>=DF().item){S.killCnt=0;const q=Math.random(),k=S.vs||q<0.5?'energy':q<0.75?'bullet':'sonic';addEnt(new Item(x,y,k));toast(`적 ${DF().item}대 처치 — ${ITEMS[k].n} 아이템 등장!`,'good');}}
function areaBlast(x,y,r,dmg){for(const e of ents)if(e.isTarget&&!e.dead){const d=dist(x,y,e.x,e.y);if(d<r)e.hurt(dmg*(1-d/r*0.5));}
  if(S.vs){const ow=OWNER;for(const p of vsPlanes())if(vsFoe(ow,p)){const d=dist(x,y,p.x,p.y);if(d<r)p.damage(dmg*0.6*(1-d/r*0.5),'bomb');}}}

