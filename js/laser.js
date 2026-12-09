// 스카이 에이스 — 레이저 (내 기체 「프리즘」, 레이저 보스 「스펙터」)
// 레이저는 쏜 기체의 기수에 붙어 잠깐 유지되고, 선 위의 대상을 모두 꿰뚫으며 4프레임마다 피해를 준다.
'use strict';
function segDist(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy||1,t=clamp(((px-ax)*dx+(py-ay)*dy)/l2,0,1);return Math.hypot(px-(ax+dx*t),py-(ay+dy*t));}
const hitR=e=>e.pd?Math.max(e.pd.w,e.pd.h)/2:e.big?42:e.isPlane?20:e.type==='vehicle'?28:e.prop?24:e.type==='balloon'?28:22;
class Beam{
  constructor(src,team,o){Object.assign(this,{kind:team==='p'?'pbeam':'ebeam',mine:team==='p',src,team,len:o.len||950,w:o.w||5,dur:o.dur||22,warm:o.warm||0,dmg:o.dmg||8,t:0,tk:0,big:!!o.big,
      col:team==='p'?'120,240,255':'255,70,110',x:src.x,y:src.y,angle:0,L:0,ex:src.x,ey:src.y,z:Z.SHOT,cull:3000,noRot:true});this.aim();}
  firing(){return this.t>=this.warm;}
  aim(){const s=this.src;let ox,oy,a;if(s.beamOrigin)[ox,oy,a]=s.beamOrigin();else{a=s.angle;const n=(s.spec?s.spec.nose:30)*(s.sc||1)+4;ox=s.x+Math.cos(a)*n;oy=s.y+Math.sin(a)*n;}
    this.x=ox;this.y=oy;this.angle=a;let L=this.len;const c=Math.cos(a),si=Math.sin(a);for(let d=24;d<=this.len;d+=24){if(oy+si*d>groundY(ox+c*d)){L=d;break;}}
    this.L=L;this.ex=ox+c*L;this.ey=oy+si*L;}
  gone(){const s=this.src;return !s||s.dead||s.alive===false||s.broken||(s.boss&&s.boss.state!=='fly');}
  update(){if(this.gone()){this.dead=true;return;}this.t+=DT;this.aim();if(!this.firing())return;if(this.t>=this.warm+this.dur){this.dead=true;return;}
    if((this.tk-=DT)>0)return;this.tk=4;const d=this.dmg,ax=this.x,ay=this.y,bx=this.ex,by=this.ey,w=this.w/2;
    if(this.team==='p'){for(const e of ents){if(!e.isTarget||e.dead||lockedCore(e))continue;if(segDist(e.x,e.y,ax,ay,bx,by)<hitR(e)+w){e.hurt(d);if(Math.random()<0.5)spark(e.x+rand(-8,8),e.y+rand(-8,8),'#c8f6ff');}}
      if(S.vs)for(const p of vsPlanes())if(vsFoe(this.owner,p)&&segDist(p.x,p.y,ax,ay,bx,by)<18+w)p.damage(d,'gun');}
    else{const p=player;if(p&&p.alive&&segDist(p.x,p.y,ax,ay,bx,by)<(p.kind==='gunner'?12:18)+w){p.damage(d,'gun');spark(p.x,p.y,'#ff9cb0');}}
    if(this.L<this.len&&Math.random()<0.6)particle(this.ex,this.ey,{r:rand(3,6),c:this.team==='p'?'#bff4ff':'#ffb0c0',vx:rand(-1.5,1.5),vy:-rand(0.5,2),life:16,s1:0.3,glow:true});}
  sync(){}
}
// 화면에 레이저 그리기 (밤 효과 위에, 빛나게)
function drawBeams(ctx){let any=false;for(const b of ents)if(b.kind==='pbeam'||b.kind==='ebeam'){any=true;break;}if(!any)return;
  ctx.save();ctx.lineCap='round';
  for(const b of ents){if(b.dead||(b.kind!=='pbeam'&&b.kind!=='ebeam'))continue;const ax=b.x-camX,ay=b.y-camY,bx=b.ex-camX,by=b.ey-camY;
    if(!b.firing()){const blink=Math.floor(b.t/5)%2===0,k=b.t/b.warm;ctx.globalCompositeOperation='source-over';ctx.setLineDash([10,8]);ctx.lineWidth=1.5+k*2;
      ctx.strokeStyle=`rgba(${b.col},${blink?0.85:0.4})`;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle=`rgba(${b.col},${0.3+0.5*k})`;ctx.beginPath();ctx.arc(ax,ay,4+k*8,0,6.283);ctx.fill();continue;}
    const t=b.t-b.warm,fade=Math.min(1,t/4,(b.dur-t)/6),fl=0.85+Math.random()*0.15,w=b.w*fl*Math.max(0.2,fade);
    ctx.globalCompositeOperation='lighter';
    for(const [m,a] of [[4,0.16],[2.2,0.35],[1,0.9]]){ctx.strokeStyle=`rgba(${b.col},${a*fade})`;ctx.lineWidth=w*m;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.stroke();}
    ctx.strokeStyle=`rgba(255,255,255,${0.95*fade})`;ctx.lineWidth=Math.max(1,w*0.35);ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.stroke();
    ctx.fillStyle=`rgba(${b.col},${0.6*fade})`;ctx.beginPath();ctx.arc(ax,ay,w*1.6,0,6.283);ctx.fill();
    if(b.L<b.len){ctx.beginPath();ctx.arc(bx,by,w*2,0,6.283);ctx.fill();}}
  ctx.restore();}
// 프리즘 레이저 충전 표시 (기체 옆 작은 원)
function drawLaserCharge(ctx){const p=player;if(!p||!p.alive||!p.spec||p.spec.gun!=='laser'||!(p instanceof Player))return;const sx=p.x-camX,sy=p.y-camY-24*(p.sc||1)-6,k=1-Math.max(0,p.fireCD)/p.spec.rate;
  ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,0.45)';ctx.beginPath();ctx.arc(sx,sy,7,0,6.283);ctx.stroke();
  ctx.strokeStyle=k>=1?'#5df2ff':'rgba(93,242,255,0.6)';ctx.beginPath();ctx.arc(sx,sy,7,-Math.PI/2,-Math.PI/2+6.283*Math.min(1,k));ctx.stroke();
  if(k>=1){ctx.fillStyle='rgba(93,242,255,0.8)';ctx.beginPath();ctx.arc(sx,sy,3,0,6.283);ctx.fill();}}
