// ---------- weather (방해요소 2) ----------
const WX={rain:{n:'비',msg:'비가 내립니다 — 시야가 가려집니다'},turb:{n:'난기류',msg:'난기류 — 조종이 둔하고 흔들립니다'},storm:{n:'폭풍',msg:'폭풍 — 비 + 난기류 + 4초마다 번개'}};
function weatherCtl(){const t=S.weather==='turb'||S.weather==='storm';return{turn:t?0.5:1,speed:t?0.78:1,jitter:t};}
function startWeather(w){S.weather=w;S.wT=20;S.lightT=240;toast(WX[w].msg,'wx');radio('hq',w==='storm'?'뇌우 경보! 번개 조심하고 고도 유지해.':w==='turb'?'난기류 구역이다. 조종간 꽉 잡아.':'비가 온다. 시야 확보 어려우니 조심.','wx'+w,40);}
function weatherStep(){if(S.vs){S.weather=null;S.rainI=0;S.turbI=0;S.darkI=0;return;} /* 대전: 날씨 없음 (부하 줄이기) */
  if(S.weather){S.wT-=1/60;if(S.weather==='storm'&&--S.lightT<=0){S.lightT=240;strike();}if(S.wT<=0){S.weather=null;toast('날씨가 개었습니다','good');}}
  else if(SET.weather&&S.mode==='play'&&frame%60===0&&S.time>6&&Math.random()<0.035){const r=Math.random();startWeather(r<0.45?'rain':r<0.8?'turb':'storm');}
  const w=S.weather,tr=w==='rain'?1:w==='storm'?1.25:0,tt=(w==='turb'||w==='storm')?1:0,td=w==='rain'?0.45:w==='storm'?0.9:w==='turb'?0.12:0;
  S.rainI+=(tr-S.rainI)*0.02;S.turbI+=(tt-S.turbI)*0.03;S.darkI+=(td-S.darkI)*0.02;
  if(S.flash>0)S.flash=Math.max(0,S.flash-0.06);if(S.bolt&&--S.bolt.life<=0)S.bolt=null;if(S.hurt>0)S.hurt=Math.max(0,S.hurt-0.05);
  if(S.turbI>0.3)shake=Math.max(shake,1.5*S.turbI);
}
function strike(){
  const hitP=player.alive&&Math.random()<0.22;let tx,ty;
  if(hitP){tx=player.x;ty=player.y;}else{tx=camX+rand(0.08,0.92)*viewW;ty=Math.min(groundY(tx),camY+viewH+20);}
  const sx=tx+rand(-160,160),sy=camY-30,pts=[[sx,sy]];for(let i=1;i<12;i++){const t=i/12;pts.push([lerp(sx,tx,t)+rand(-28,28),lerp(sy,ty,t)]);}pts.push([tx,ty]);
  const br=[];for(let k=0;k<2;k++){const p=pts[randi(3,8)];let bx=p[0],by=p[1];const b=[[bx,by]];for(let m=0;m<4;m++){bx+=rand(-40,40);by+=rand(20,45);b.push([bx,by]);}br.push(b);}
  S.bolt={pts,br,life:16};S.flash=1;sfx('thunder');
  if(hitP){player.damage(15,'lightning');toast('번개에 맞았습니다! 내구도 -15','bad');spark(tx,ty,'#dfeaff');spark(tx,ty,'#ffffff');}
}
let rain=[],glass=[],wind=[];
const newDrop=()=>({x:rand(0,viewW),y:rand(-viewH*0.2,viewH),r:rand(6,18),vy:rand(0.05,0.4),life:randi(200,600)});
function initFx(){rain=Array.from({length:Math.round(viewW*viewH/3600)},()=>({x:rand(0,viewW),y:rand(0,viewH),l:rand(12,24),s:rand(14,22)}));glass=Array.from({length:26},newDrop);wind=Array.from({length:28},()=>({x:rand(0,viewW),y:rand(0,viewH),l:rand(60,160),s:rand(10,20)}));}
function fxStep(){
  if(S.rainI>0.01){for(const d of rain){d.y+=d.s*TS;d.x-=d.s*0.22*TS;if(d.y>viewH){d.y=-d.l;d.x=rand(0,viewW+200);}if(d.x<-20)d.x+=viewW+40;}for(const g of glass){g.y+=g.vy;if(--g.life<=0||g.y>viewH+20)Object.assign(g,newDrop());}}
  if(S.turbI>0.01)for(const w of wind){w.x-=w.s;if(w.x<-w.l){w.x=viewW+rand(0,200);w.y=rand(0,viewH);}}
}

