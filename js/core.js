// 스카이 에이스 — 설정, 상수, 유틸, 지형 높이, 도형 헬퍼
'use strict';
const $=id=>document.getElementById(id);
if(!window.fabric||!window.Matter){$('loadMsg').textContent='게임 라이브러리를 불러오지 못했습니다. 새로고침해 주세요.';throw new Error('libs missing');}
const {Engine,Bodies,Body,Composite,Events}=Matter;
// ---------- 설정 (이 기기에 저장) ----------
const SET_DEF={btDur:5,btWorld:0.3,btSelf:1,graze:1,snDur:5,snMach:2,snSlow:0.6,snWorld:0.4,snSelf:0.8,zoom:true,shake:1,sfx:0.7,engine:0.5,rain:1,particles:'normal',hq:true,arrows:true,popups:true,weather:true,diff:'normal',bossGap:120,daynight:true,killcam:true,radio:true,music:0.5,keybar:true};
const SET=Object.assign({},SET_DEF,(()=>{try{const o=JSON.parse(localStorage.getItem('skyace_settings')||'{}'),q={};for(const k in SET_DEF)if(k in o&&typeof o[k]===typeof SET_DEF[k])q[k]=o[k];return q;}catch(e){return {};}})());
const saveSet=()=>{try{localStorage.setItem('skyace_settings',JSON.stringify(SET));}catch(e){}};
// 난이도: 받는 피해, 적 체력, 등장 간격, 사격 간격, 탄속, 최대 적 수, 아이템 주기(처치 수), 점수 배율
const DIFF={easy:{n:'쉬움',dmg:0.6,hp:0.8,sp:1.3,fire:1.35,bspd:0.85,cap:-1,item:6,score:0.8,note:'받는 피해 -40% · 적 체력 -20% · 적이 덜 자주·느리게 쏨 · 아이템 6대마다 · 점수 ×0.8'},
  normal:{n:'보통',dmg:1,hp:1,sp:1,fire:1,bspd:1,cap:0,item:8,score:1,note:'지금까지의 기본 밸런스 · 아이템 8대마다 · 점수 ×1'},
  hard:{n:'어려움',dmg:1.4,hp:1.25,sp:0.75,fire:0.8,bspd:1.15,cap:2,item:10,score:1.5,note:'받는 피해 +40% · 적 체력 +25% · 적이 더 많고 자주·빠르게 쏨 · 아이템 10대마다 · 점수 ×1.5'}};
const DF=()=>DIFF[SET.diff]||DIFF.normal;
fabric.devicePixelRatio=SET.hq?Math.min(window.devicePixelRatio||1,1.5):1;
fabric.perfLimitSizeTotal=16777216;fabric.maxCacheSideLimit=8192;
fabric.Object.prototype.selectable=false;fabric.Object.prototype.evented=false;
fabric.Text.prototype._setTextStyles=function(ctx,cs,fm){ctx.textBaseline='alphabetic';ctx.font=this._getFontDeclaration(cs,fm);};

// ---------- constants ----------
const WARN_ALT=1900,STALL_ALT=2400,RECOVER_ALT=1650,CLOUD_LO=850,CLOUD_HI=1850,G=0.001,STEP=1000/60,DEG=180/Math.PI;
const Z={MTN:0,CLOUD:1,TERRAIN:2,DECO:3,GROUND:4,TROOP:5,ENEMY:6,TURRET:7,PLAYER:8,SHOT:9,FX:10,FG:11,TEXT:12};
const CAT={TERRAIN:1,PLAYER:2,ENEMY:4,PBULLET:8,EBULLET:16,DEBRIS:32,PICKUP:64,GUNNER:128};
const MASK={GUNNER:CAT.TERRAIN|CAT.EBULLET|CAT.PICKUP,TERRAIN:CAT.ENEMY|CAT.PBULLET|CAT.EBULLET|CAT.DEBRIS|CAT.PICKUP|CAT.GUNNER,PLAYER:CAT.ENEMY|CAT.EBULLET|CAT.PICKUP,ENEMY:CAT.PBULLET|CAT.PLAYER|CAT.TERRAIN,PBULLET:CAT.ENEMY|CAT.TERRAIN,EBULLET:CAT.PLAYER|CAT.TERRAIN|CAT.GUNNER,DEBRIS:CAT.TERRAIN,PICKUP:CAT.TERRAIN|CAT.PLAYER|CAT.GUNNER};
const filt=k=>({category:CAT[k],mask:MASK[k]});
const FIRE=['#ff9a2e','#ff5a1f','#ffd04a','#ffb347'];

// ---------- utils ----------
const rand=(a,b)=>a+Math.random()*(b-a),randi=(a,b)=>Math.floor(rand(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,dist=(a,b,c,d)=>Math.hypot(c-a,d-b);
const wrapA=a=>{while(a>Math.PI)a-=Math.PI*2;while(a<-Math.PI)a+=Math.PI*2;return a;};
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const mixC=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)],rgb=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;

// ---------- terrain shape ----------
let ARENA=null; // 한 화면 대전 경기장 (arena.js)
function groundY(x){if(ARENA)return arenaGY(x);
  let h=Math.sin(x*0.0021)*12+Math.sin(x*0.0053+1.7)*6+20;
  const m=Math.sin(x*0.00043+0.5)*0.62+Math.sin(x*0.00119+2.1)*0.38;
  if(m>0.3){const t=(m-0.3)/0.7;h+=t*t*(3-2*t)*240*(0.75+0.25*Math.sin(x*0.0037));}
  return -h;
}
const slopeA=x=>Math.atan2(groundY(x+8)-groundY(x-8),16);

// ---------- fabric shape helpers ----------
const E=(cx,cy,rx,ry,fill,o)=>new fabric.Ellipse(Object.assign({left:cx,top:cy,rx,ry,fill,originX:'center',originY:'center',strokeWidth:0},o));
const C=(cx,cy,r,fill,o)=>new fabric.Circle(Object.assign({left:cx,top:cy,radius:r,fill,originX:'center',originY:'center',strokeWidth:0},o));
const R=(x,y,w,h,fill,o)=>new fabric.Rect(Object.assign({left:x,top:y,width:w,height:h,fill,strokeWidth:0},o));
const P=(d,fill,o)=>new fabric.Path(d,Object.assign({fill,strokeWidth:0},o));
const PG=(pts,fill,o)=>new fabric.Polygon(pts,Object.assign({fill,strokeWidth:0},o));
const L=(x1,y1,x2,y2,stroke,w)=>new fabric.Line([x1,y1,x2,y2],{stroke,strokeWidth:w});
function grp(objs,w,h,o){objs.unshift(new fabric.Rect({left:-w/2,top:-h/2,width:w,height:h,fill:'rgba(0,0,0,0)',strokeWidth:0}));return new fabric.Group(objs,Object.assign({originX:'center',originY:'center'},o));}
const PROP='rgba(230,230,230,0.38)';

