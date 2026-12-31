// ---------- 아이템 · 불릿타임 · 소닉붐 ----------
const ITEMS={energy:{n:'에너지',c:'#5fe07a',g:'rgba(125,255,154,0.3)',ind:'#7dff9a'},bullet:{n:'불릿타임',c:'#a77bff',g:'rgba(190,150,255,0.32)',ind:'#c9a6ff'},sonic:{n:'소닉붐',c:'#2fc3f0',g:'rgba(120,220,255,0.32)',ind:'#7fe3ff'}};
const itemKey=()=>document.body.classList.contains('touch')?'아이템 버튼':S.two?'Q':'X';
function buildItem(k){const it=ITEMS[k],o=[C(0,0,17,it.g),C(0,0,10.5,it.c,{stroke:'#ffffff',strokeWidth:2})];
  if(k==='energy')o.push(R(-1.8,-6,3.6,12,'#fff'),R(-6,-1.8,12,3.6,'#fff'));
  else if(k==='bullet')o.push(C(0,0,6,'rgba(0,0,0,0)',{stroke:'#fff',strokeWidth:1.8}),R(-0.9,-5,1.8,5,'#fff'),R(-0.9,-0.9,4.5,1.8,'#fff'));
  else o.push(P('M -6 -5 L 1 0 L -6 5 Z','#fff'),P('M -1 -5 L 6 0 L -1 5 Z','#fff'));
  return grp(o,38,38);}
class Item{ // 처치 보상: 에너지(즉시 회복) / 불릿타임(게이지 가득) / 소닉붐(보관했다가 발동)
  constructor(x,y,k){if(player&&player.onGround)y=groundY(x)-30;else y=Math.min(y,groundY(x)-40);
    Object.assign(this,{kind:'item',k,x,y,by:y,t:0,life:900,ind:ITEMS[k].ind,z:Z.TROOP,cull:60,kinematic:true,noRot:true,angle:0});
    this.obj=buildItem(k);this.body=Bodies.circle(x,y,18,{isSensor:true,frictionAir:0,collisionFilter:filt('PICKUP')});}
  update(){this.t+=DT;this.y=this.by+Math.sin(this.t*0.08)*6;if(frame%10===0)particle(this.x+rand(-8,8),this.y+rand(-8,8),{r:2.5,c:ITEMS[this.k].ind,vy:-0.6,life:24,s1:0.3});if((this.life-=DT)<=0)this.dead=true;}
  sync(){const o=this.obj;o.left=this.x;o.top=this.y;o.scaleX=o.scaleY=1+Math.sin(this.t*0.15)*0.08;o.opacity=this.life<180&&frame%10<5?0.35:1;}
  pick(by){if(this.dead)return;this.dead=true;const it=ITEMS[this.k];
    if(this.k==='energy'){(S.vs&&by&&by.kind==='player'?by:player).heal(30);toast('에너지 회복 +30','good');popText(this.x,this.y-20,'+30',it.ind);}
    else if(this.k==='bullet'){S.bt=100;S.btReady=true;toast(`불릿타임 게이지 충전! ${itemKey()}로 발동`,'good');popText(this.x,this.y-20,'불릿타임',it.ind);}
    else if(S.item==='sonic'){S.score+=200;popText(this.x,this.y-20,'+200',it.ind);}
    else{S.item='sonic';toast(`소닉붐 획득! 비행 중 ${itemKey()}로 발동`,'good');popText(this.x,this.y-20,'소닉붐',it.ind);}
    sfx('pickup');for(let i=0;i<8;i++){const a=i/8*6.283;particle(this.x,this.y,{r:3,c:it.ind,vx:Math.cos(a)*2.5,vy:Math.sin(a)*2.5,life:18,s1:0.3});}}
}
// 그레이즈: 적탄·미사일이 아슬아슬하게 스쳐 지나가면(맞지 않고 8프레임 생존) 불릿타임 게이지 충전
function grazeCheck(e,amt){const p=player;if(S.vs||!p||!p.alive||e.dead||e.gz===-1)return;
  if(!e.gz){const rr=p.kind==='gunner'?32:p.type==='rover'?46:48;if(Math.abs(e.x-p.x)<rr&&Math.abs(e.y-p.y)<rr&&dist(e.x,e.y,p.x,p.y)<rr)e.gz=frame;}
  else if(frame-e.gz>8){e.gz=-1;stat('graze');if(S.btT>0)return;S.bt=Math.min(100,S.bt+amt*SET.graze);popText(e.x,e.y-12,'GRAZE','#d6b3ff');sfx('graze');particle(e.x,e.y,{r:6,c:'#e4d2ff',life:10,s1:2,a:0.8});
    if(S.bt>=100&&!S.btReady){S.btReady=true;toast(`불릿타임 게이지 가득 — ${itemKey()}로 발동`,'good');}}}
function timeScales(){let w=1,m=1;if(S.kc){const k=kcScale();w=Math.min(w,k);m=Math.min(m,k);}if(S.btT>0){w=Math.min(w,SET.btWorld);m=Math.min(m,SET.btSelf);}if(S.snSlow>0){w=Math.min(w,SET.snWorld);m=Math.min(m,SET.snSelf);}return [w,m];}
function useItem(){const p=player;if(!p||!p.alive)return;const inPlane=p instanceof Player;
  if(S.item==='sonic'&&inPlane&&!p.sonic){S.item=null;p.startSonic();return;}
  if(S.bt>=100&&S.btT<=0){S.bt=0;S.btReady=false;S.btT=SET.btDur*60;sfx('btOn');toast('불릿타임!','good');return;}
  if(S.item==='sonic'&&!inPlane){toast('소닉붐은 비행기에 탔을 때 쓸 수 있어요');return;}
  if(S.btT<=0)toast(`불릿타임 게이지 ${Math.floor(S.bt)}% — 적탄을 아슬아슬하게 스쳐서 채우세요`);}
function updBT(){const bb=$('btBar'),bi=bb.firstElementChild,k=itemKey(),p=player,inPlane=p instanceof Player;
  if(S.btT>0){bi.style.width=(S.btT/(SET.btDur*60)*100)+'%';bb.classList.add('full');$('btT').textContent=`불릿타임 발동 중 ${Math.ceil(S.btT/60)}초`;}
  else{bi.style.width=S.bt+'%';bb.classList.toggle('full',S.bt>=100);$('btT').textContent=S.bt>=100?`불릿타임 준비! ${k} 발동`:`불릿타임 ${Math.floor(S.bt)}% · 적탄 스치기로 충전`;}
  $('itemT').innerHTML=S.item==='sonic'?`<b>${k}</b> ▶ 소닉붐 ${inPlane?(p.sonic?'(발동 중)':'발동 가능'):'(비행기에서 사용)'}`:`아이템: 없음 · ${DF().item}대 처치마다 등장`;}
const cvEl=$('c');
function zoomTo(z,ease){if(!SET.zoom||S.vs)z=1;cvEl.style.transition=ease?'transform .55s cubic-bezier(.2,.8,.2,1)':'none';cvEl.style.transform=z===1?'':`scale(${z.toFixed(3)})`;}
class Fx{ // 잠깐 보였다 사라지는 연출 (베이퍼 콘, 충격 링)
  constructor(obj,x,y,life,o={}){Object.assign(this,{kind:'fx',mine:true,obj,x,y,life,max:life,s0:o.s0??1,s1:o.s1??1,a0:o.a0??1,follow:o.follow||null,ang:o.ang||0,z:Z.FX+0.5,cull:300});obj.objectCaching=false;}
  update(){const f=this.follow;if(f&&f.alive){this.x=f.x;this.y=f.y;this.ang=f.angle;}if((this.life-=DT)<=0)this.dead=true;}
  sync(){const o=this.obj,t=1-this.life/this.max,sc=this.s0+(this.s1-this.s0)*t;o.left=this.x;o.top=this.y;o.scaleX=o.scaleY=sc;o.angle=this.ang*DEG;o.opacity=this.a0*(1-t);}
}
function sonicBurst(p){
  addEnt(new Fx(grp([P('M 34 0 L -46 -34 Q -60 0 -46 34 Z','rgba(255,255,255,0.75)'),E(-46,0,8,34,'rgba(235,245,255,0.9)'),E(-20,0,5,20,'rgba(255,255,255,0.6)')],140,80),p.x,p.y,30,{s0:0.7,s1:1.7,a0:0.95,follow:p,ang:p.angle}));
  addEnt(new Fx(new fabric.Circle({radius:30,fill:'',stroke:'rgba(255,255,255,0.9)',strokeWidth:5,originX:'center',originY:'center'}),p.x,p.y,36,{s0:0.4,s1:5,a0:0.9}));
  S.flash=Math.max(S.flash,0.35);shake=Math.max(shake,14);}
class Wake{ // 충격파 웨이크: 적기는 흔들리다 서서히 추락, 적탄·미사일은 지워짐(방패)
  constructor(x,y,a){Object.assign(this,{kind:'wake',mine:true,x,y,angle:a,life:240,max:240,hits:new Set(),z:Z.FX-0.5,cull:120});
    this.obj=grp([P('M 20 0 L -36 -30 L -24 0 L -36 30 Z','rgba(255,255,255,0.55)'),P('M 8 0 L -30 -20 L -22 0 L -30 20 Z','rgba(200,230,255,0.5)')],80,70);}
  update(){if((this.life-=DT)<=0){this.dead=true;return;}
    for(const e of ents){if(e.dead||this.hits.has(e))continue;const k=e.kind,ty=e.type;
      const foe=ty==='fighter'||ty==='gold'||ty==='balloon'||ty==='transport'||ty==='bomber'||ty==='bosspart'||k==='eshot'||k==='emissile'||k==='etshell'||k==='flakshell'||k==='shrap'||k==='ebomb';if(!foe)continue;
      const rr=e.big?110:ty==='bosspart'?60:46;if(Math.abs(e.x-this.x)>rr||Math.abs(e.y-this.y)>rr||dist(e.x,e.y,this.x,this.y)>rr)continue;this.hits.add(e);
      if(ty==='fighter')e.shock();else if(ty==='gold'||ty==='balloon')e.hurt(14);else if(ty==='transport'||ty==='bomber')e.hurt(18);else if(ty==='bosspart')e.hurt(8);
      else{if(k==='emissile')e.explode(false);else e.dead=true;spark(e.x,e.y,'#dff4ff');}}}
  sync(){const o=this.obj,t=1-this.life/this.max;o.left=this.x;o.top=this.y;o.angle=this.angle*DEG;o.scaleX=o.scaleY=0.7+t*0.8;o.opacity=0.85*(1-t);}
}

