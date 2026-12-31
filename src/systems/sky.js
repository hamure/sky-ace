// ---------- canvas hooks: sky (before) and overlays (after) ----------
const SKY={lt:[92,170,240],lb:[205,234,255],ht:[26,62,140],hb:[120,170,230]};
canvas.on('before:render',({ctx})=>{
  const cAlt=-(camY+viewH/2),t=clamp(cAlt/2600,0,1),d=S.darkI;
  let top=mixC(SKY.lt,SKY.ht,t),bot=mixC(SKY.lb,SKY.hb,t);[top,bot]=skyTint(top,bot);if(d>0){top=mixC(top,[58,66,80],d*0.8);bot=mixC(bot,[110,118,128],d*0.8);}
  const g=ctx.createLinearGradient(0,0,0,viewH);g.addColorStop(0,rgb(top));g.addColorStop(1,rgb(bot));ctx.fillStyle=g;ctx.fillRect(0,0,viewW,viewH);
  drawSkyNight(ctx);const sa=(1-Math.min(1,d*1.4))*(1-S.night);if(sa>0.03){const sx=viewW*0.8,sy=clamp(130-(cAlt-800)*0.04,40,230),gl=ctx.createRadialGradient(sx,sy,10,sx,sy,140);
    gl.addColorStop(0,`rgba(255,250,215,${0.55*sa})`);gl.addColorStop(1,'rgba(255,250,215,0)');ctx.fillStyle=gl;ctx.fillRect(sx-140,sy-140,280,280);
    ctx.fillStyle=`rgba(255,248,220,${sa})`;ctx.beginPath();ctx.arc(sx,sy,30,0,6.283);ctx.fill();}
});
canvas.on('after:render',({ctx})=>{
  ctx.save();const cx=viewW/2,cy=viewH/2;drawPre(ctx);
  if(S.btT>0){ctx.fillStyle='rgba(110,80,210,0.12)';ctx.fillRect(0,0,viewW,viewH);const bv=ctx.createRadialGradient(cx,cy,Math.min(viewW,viewH)*0.3,cx,cy,Math.hypot(cx,cy));bv.addColorStop(0,'rgba(70,40,140,0)');bv.addColorStop(1,'rgba(70,40,140,0.4)');ctx.fillStyle=bv;ctx.fillRect(0,0,viewW,viewH);}
  drawNight(ctx);
  if(player&&player.alive){const a=-player.y;if(a>CLOUD_LO&&a<CLOUD_HI){ctx.fillStyle='rgba(255,255,255,0.07)';ctx.fillRect(0,0,viewW,viewH);}}
  if(S.rainI>0.01&&SET.rain>0){const I=Math.min(S.rainI,1.25)*SET.rain;
    ctx.fillStyle=`rgba(52,62,80,${0.34*I})`;ctx.fillRect(0,0,viewW,viewH);
    ctx.strokeStyle=`rgba(200,215,240,${0.5*Math.min(I,1)})`;ctx.lineWidth=1.2;ctx.beginPath();const n=Math.floor(rain.length*Math.min(1,I));
    for(let i=0;i<n;i++){const r=rain[i];ctx.moveTo(r.x,r.y);ctx.lineTo(r.x+r.l*0.22,r.y-r.l);}ctx.stroke();
    for(const g of glass){const gr=ctx.createRadialGradient(g.x-g.r*0.3,g.y-g.r*0.3,1,g.x,g.y,g.r);gr.addColorStop(0,`rgba(255,255,255,${0.22*I})`);gr.addColorStop(0.7,`rgba(180,200,225,${0.12*I})`);gr.addColorStop(1,`rgba(40,50,70,${0.22*I})`);ctx.fillStyle=gr;ctx.beginPath();ctx.arc(g.x,g.y,g.r,0,6.283);ctx.fill();}
    const vg=ctx.createRadialGradient(cx,cy,Math.min(viewW,viewH)*0.2,cx,cy,Math.hypot(cx,cy));vg.addColorStop(0,'rgba(20,26,38,0)');vg.addColorStop(1,`rgba(20,26,38,${0.6*Math.min(I,1)})`);ctx.fillStyle=vg;ctx.fillRect(0,0,viewW,viewH);}
  if(S.turbI>0.01){ctx.strokeStyle=`rgba(255,255,255,${0.22*S.turbI})`;ctx.lineWidth=1.5;ctx.beginPath();for(const w of wind){ctx.moveTo(w.x,w.y);ctx.quadraticCurveTo(w.x+w.l/2,w.y+Math.sin(frame*0.1+w.y)*6,w.x+w.l,w.y);}ctx.stroke();}
  if(S.bolt){const b=S.bolt,dr=pts=>{ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0]-camX,p[1]-camY):ctx.moveTo(p[0]-camX,p[1]-camY));ctx.stroke();};
    ctx.shadowColor='#bcd7ff';ctx.shadowBlur=18;ctx.strokeStyle='#ffffff';ctx.lineWidth=3.2;dr(b.pts);ctx.lineWidth=1.4;b.br.forEach(dr);ctx.shadowBlur=0;}
  if(S.flash>0){ctx.fillStyle=`rgba(235,240,255,${S.flash*0.6})`;ctx.fillRect(0,0,viewW,viewH);}
  if(player){let g=clamp((-player.y-WARN_ALT)/(STALL_ALT-WARN_ALT),0,1);if(player.stalled)g=Math.max(g,0.9);
    if(g>0.01&&player.alive){const vg=ctx.createRadialGradient(cx,cy,Math.min(viewW,viewH)*(0.5-0.3*g),cx,cy,Math.hypot(cx,cy));vg.addColorStop(0,'rgba(128,128,130,0)');vg.addColorStop(1,`rgba(118,118,122,${0.5+0.42*g})`);ctx.fillStyle=vg;ctx.fillRect(0,0,viewW,viewH);
      ctx.fillStyle=`rgba(128,128,132,${0.14*g})`;ctx.fillRect(0,0,viewW,viewH);ctx.lineWidth=12+34*g;ctx.strokeStyle=`rgba(140,140,145,${0.9*g})`;ctx.strokeRect(0,0,viewW,viewH);}}
  if(S.boss&&S.boss.state==='fly'){const B=S.boss;for(const pt of B.parts){if(pt.broken)continue;const sx=pt.x-camX,sy=pt.y-camY,pw=pt.pd.w,ph=pt.pd.h;if(sx<-80||sx>viewW+80||sy<-80||sy>viewH+80)continue;
    if(pt.pd.k==='core'){ctx.lineWidth=2.5;if(B.coreOpen){ctx.strokeStyle=`rgba(255,77,109,${0.55+0.35*Math.sin(frame*0.2)})`;ctx.setLineDash([]);}else{ctx.strokeStyle='rgba(156,220,255,0.55)';ctx.setLineDash([6,6]);}
      ctx.beginPath();ctx.ellipse(sx,sy,pw/2+8,ph/2+8,0,0,6.283);ctx.stroke();ctx.setLineDash([]);if(!B.coreOpen)continue;}
    if(pt.hp<pt.maxHp){const bw=Math.max(30,Math.min(70,pw*0.6)),bx=sx-bw/2,by=sy-ph/2-12;ctx.fillStyle='rgba(0,0,0,0.55)';ctx.fillRect(bx-1,by-1,bw+2,6);ctx.fillStyle=pt.hp/pt.maxHp<0.3?'#ff4d3d':'#ffd23f';ctx.fillRect(bx,by,bw*pt.hp/pt.maxHp,4);}}}
  for(const e of ents){if(e.type!=='downed'||!e.timed||e.dead)continue;const sx=e.x-camX,sy=e.y-camY-62;if(sx<-60||sx>viewW+60||sy<-60||sy>viewH+60)continue;
    ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,0.45)';ctx.beginPath();ctx.arc(sx,sy,15,0,6.283);ctx.stroke();
    if(!e.burning){ctx.strokeStyle='#ffd23f';ctx.beginPath();ctx.arc(sx,sy,15,-Math.PI/2,-Math.PI/2+6.283*e.tl/300);ctx.stroke();ctx.fillStyle='#fff';ctx.font='700 15px "Noto Sans KR",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(Math.ceil(e.tl/60)),sx,sy+1);}
    else if(frame%10<6){ctx.fillStyle='#ff4d3d';ctx.beginPath();ctx.arc(sx,sy,13,0,6.283);ctx.fill();ctx.fillStyle='#fff';ctx.font='900 16px "Noto Sans KR",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('!',sx,sy+1);}}
  if(gunner&&player===gunner&&gunner.near){const e=gunner.near.e,sx=e.x-camX,sy=e.y-camY-44,k=gunner.near.key,txt=`${S.two?k:(k==='↓'?'↓ / S':'↑ / W')}  ${gunner.near.label}`;ctx.font='700 13px "Noto Sans KR",sans-serif';const w=ctx.measureText(txt).width+18;
    ctx.fillStyle='rgba(26,32,20,0.88)';ctx.fillRect(sx-w/2,sy-12,w,24);ctx.strokeStyle='#7dff9a';ctx.lineWidth=1.5;ctx.strokeRect(sx-w/2,sy-12,w,24);ctx.fillStyle='#f4f1e6';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,sx,sy+1);}
  drawHints(ctx);
  if(player&&player.alive&&SET.arrows){ctx.globalAlpha=1-0.5*Math.min(S.rainI,1);const m=28;
    for(const e of ents){if(e.dead||!e.ind)continue;const sx=e.x-camX,sy=e.y-camY;if(sx>-20&&sx<viewW+20&&sy>-20&&sy<viewH+20)continue;
      const dx=sx-cx,dy=sy-cy,k=Math.min((cx-m)/Math.abs(dx||1e-6),(cy-m)/Math.abs(dy||1e-6)),d=dist(e.x,e.y,player.x,player.y);if(d>2600&&e.kind!=='gunner'&&!e.isBoss&&!(S.vs&&e.kind==='player'))continue;
      const z=e.isBoss?16:e.big||e.kind==='gunner'?12:8;ctx.save();ctx.translate(cx+dx*k,cy+dy*k);ctx.rotate(Math.atan2(dy,dx));ctx.fillStyle=e.ind;ctx.strokeStyle='rgba(0,0,0,0.6)';ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(z,0);ctx.lineTo(-z,-z*0.8);ctx.lineTo(-z*0.5,0);ctx.lineTo(-z,z*0.8);ctx.closePath();ctx.stroke();ctx.fill();ctx.restore();}}
  ctx.restore();
});

