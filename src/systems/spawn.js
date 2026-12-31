// 스카이 에이스 — 적 등장, 날씨, 하늘·오버레이 그리기, HUD, 소리
'use strict';
// ---------- spawning ----------
function spawnFighter(){const side=Math.random()<0.5?-1:1;const x=player.x+side*(viewW*0.65+rand(100,400)),alt=clamp(-player.y+rand(-300,300),300,WARN_ALT-250);const r=Math.random();addEnt(new Fighter(x,-alt,side>0?Math.PI:0,S.level>=2&&r<0.25?'C':r<0.6?'A':'B'));}
function spawner(){
  const Lv=S.level;if(S.kc)return;
  bossStep();const bossOn=!!S.boss;
  const dfc=DF();if((SP.fighter-=TS)<=0){if(count('fighter')<(bossOn?2:Math.max(1,Math.min(2+Lv,9)+dfc.cap)))spawnFighter();SP.fighter=(Math.max(60,170-Lv*15)+randi(0,60))*dfc.sp;}
  if(!bossOn&&(SP.transport-=TS)<=0){if(count('transport')<(Lv>=4?2:1))addEnt(new Transport());SP.transport=(Math.max(900,1800-Lv*120)+randi(0,300))*dfc.sp;}
  if(!bossOn&&(SP.bomber-=TS)<=0){if(count('bomber')<(Lv>=5?2:1))addEnt(new Bomber());SP.bomber=(Math.max(800,1500-Lv*100)+randi(0,300))*dfc.sp;}
  if((SP.flak-=TS)<=0){if(count('flak')<Math.min(1+Math.floor(Lv/2),3)){const dir=player.vx>=0?1:-1,gx=player.x+dir*(viewW*0.6+rand(200,600));if(Math.abs(slopeA(gx))<0.35)addEnt(new FlakGun(gx));}SP.flak=randi(700,1100);}
  if((SP.vehicle-=TS)<=0){if(count('vehicle')<5)addEnt(new Vehicle());SP.vehicle=randi(240,420);}
  if(!bossOn&&(SP.gold-=TS)<=0){SP.gold=randi(2700,4200);if(S.time>20)spawnGold();}
  if(player instanceof Player&&player.hp<player.spec.hp*0.45)SP.tanker-=TS;
  if(!bossOn&&(SP.tanker-=TS)<=0){SP.tanker=randi(5400,7200);if(player instanceof Player&&!count('tanker'))spawnTanker();else SP.tanker=600;}
  if(S.night>0.4&&(SP.light-=TS)<=0){SP.light=randi(500,800);if(count('searchlight')<2){const dir=player.vx>=0?1:-1,gx=player.x+dir*(viewW*0.6+rand(150,600));if(Math.abs(slopeA(gx))<0.3)addEnt(new Searchlight(gx));}}
  const nl=1+Math.floor(S.time/40);if(nl>S.level){S.level=nl;toast(`웨이브 ${nl} — 적이 늘어납니다`);}
}

