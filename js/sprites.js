// 스카이 에이스 — 기체·적·보스 그림, 보스 정의, 내 기체 스펙
'use strict';
// ---------- sprites: player planes ----------
function buildHawk(){const b='#3d7fd6',d='#25569c';return grp([
  P('M -30 -3 L -40 -19 L -34 -19 L -20 -5 Z',d),
  P('M 34 -4 C 34 -9 28 -10 20 -10 L -6 -9 C -20 -7 -30 -4 -40 -3 L -40 2 C -30 3 -18 6 -6 8 L 20 9 C 28 9 34 8 34 3 Z',b),
  P('M -40 2 C -30 3 -18 6 -6 8 L 20 9 C 28 9 34 8 34 3 L 30 4 C 20 6 0 5 -40 1 Z','#2f6ab8'),
  E(-33,1,9,2.2,d),P('M -4 -9 Q 6 -19 17 -9 Z','#a8d8ff',{stroke:'#1b3c6e',strokeWidth:1}),
  E(2,4,19,3.6,d),R(-24,-2,40,1.8,'#ffd84d'),C(-12,1,4.6,'#fff'),C(-12,1,2.4,'#2a5bd1'),
  R(26,-8,2,15,'#1d3f75'),E(37,0,3.5,4,'#ffcc33'),E(39,0,2,15,PROP)],92,42);}
function buildBull(){const b='#56713d',d='#38502a';return grp([
  P('M -36 -4 L -48 -24 L -40 -24 L -24 -6 Z',d),
  P('M 44 -5 C 44 -11 36 -13 26 -13 L -6 -12 C -24 -10 -36 -6 -48 -4 L -48 3 C -36 5 -22 9 -6 11 L 26 12 C 38 12 44 10 44 4 Z',b),
  E(-40,1,11,2.8,d),P('M 0 -12 Q 10 -23 22 -12 Z','#a8e0ff',{stroke:'#203018',strokeWidth:1}),
  E(6,6,24,4.5,d),E(14,9,14,6,'#3f5a30'),E(29,9,1.8,10,PROP),
  P('M 44 2 L 34 5 L 44 7 Z','#fff'),P('M 43 3.5 L 36 5 L 43 6 Z','#a01818'),
  C(-14,1,5,'#fff'),C(-14,1,2.6,'#2b59c3'),R(-30,-3,22,2,'#e6c34a'),E(47,0,4,5,'#cc3333'),E(49,0,2.2,18,PROP)],110,52);}
function buildSwift(){const b='#cdd8e4',d='#7f93a8',a='#1fb5a5';return grp([
  P('M -24 -4 L -38 -22 L -30 -22 L -14 -5 Z',a),
  P('M 42 0 C 34 -5 24 -8 10 -8 L -20 -7 C -30 -6 -36 -4 -38 -3 L -38 4 C -30 5 -20 6 -10 7 L 18 7 C 30 6 38 3 42 0 Z',b),
  P('M -4 -8 Q 8 -17 22 -7 Z','#33465a',{stroke:'#1d2a36',strokeWidth:1}),
  P('M 14 3 L -8 3 L -22 8 L -2 8 Z',d),P('M -24 1 L -36 1 L -40 5 L -30 5 Z',d),
  R(-41,-3,4,7,'#4a4a4a'),R(-14,-2,30,2,a),E(24,1,4,3,'#222')],90,48);}

// 색 바꾸기: 그룹 안의 칠 색을 표(map)대로 바꾼다 (스킨, 황금 기체)
const hex2rgb=h=>{h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return [n>>16&255,n>>8&255,n&255];};
const lum=c=>(0.299*c[0]+0.587*c[1]+0.114*c[2])/255;
function recolor(o,m){if(o._objects)for(const q of o._objects)recolor(q,m);else if(typeof o.fill==='string'&&m[o.fill.toLowerCase()])o.set('fill',m[o.fill.toLowerCase()]);o.dirty=true;return o;}
const GOLD_MAP={'#5d6b4e':'#e8b923','#3d4733':'#a87b0a','#9aa58a':'#fff1a8'};

// ---------- sprites: enemies ----------
function buildFighterA(){const b='#b83a2e',d='#7d2119';return grp([ // 1번: 옛날 복엽 프로펠러기
  P('M -26 -3 L -34 -16 L -28 -16 L -18 -4 Z',d),
  P('M 30 -5 C 30 -8 26 -9 20 -9 L -4 -8 C -18 -6 -26 -3 -34 -2 L -34 2 C -26 3 -16 5 -4 7 L 20 8 C 26 8 30 7 30 3 Z',b),
  E(-28,1,7,2,d),E(6,-14,18,2.6,d),L(0,-12,1,2,'#3a1410',1.5),L(12,-12,12,2,'#3a1410',1.5),E(6,4,18,2.8,d),
  C(3,-10,2.8,'#6b4a2b'),R(0,-11,6,2,'#2a2a2a'),R(22,-8,8,15,'#3b3b3b',{rx:2,ry:2}),
  C(-12,0,4,'#f2f2f2'),C(-12,0,1.8,'#222'),E(32,0,2.5,3,'#222'),E(34,0,2,13,PROP)],76,38);}
function buildFighterB(){const b='#5d6b4e',d='#3d4733';return grp([ // 4번: 모양만 다른 단엽기(상어 입)
  P('M -28 -3 L -38 -18 L -31 -19 L -18 -4 Z',d),
  P('M 36 -2 C 32 -8 24 -9 14 -9 L -8 -8 C -22 -6 -30 -3 -38 -2 L -38 2 C -30 3 -20 5 -8 7 L 16 8 C 28 8 34 5 36 2 Z',b),
  P('M -38 2 C -30 3 -20 5 -8 7 L 16 8 C 28 8 34 5 36 2 L 30 3 C 20 5 10 5 -38 1 Z','#9aa58a'),
  E(-31,1,8,2,d),P('M 2 -8 Q 9 -16 18 -8 Z','#bfe3f0',{stroke:'#2a2f24',strokeWidth:1}),
  P('M 16 4 L -8 4 L -12 9 L 12 9 Z',d),P('M 35 -1 L 24 2 L 35 4 Z','#fff'),P('M 34 0 L 26 2 L 34 3 Z','#b02020'),
  C(28,-3,1.4,'#111'),R(-26,-5,8,3,'#f2c230'),E(38,0,3,3.4,'#f2c230'),E(40,0,2,14,PROP)],86,40);}
function buildTransport(){const b='#6e7652',d='#4b5139',w='#cfe8f2';
  const door=R(-52,-15,20,27,'#59603f',{stroke:'#2f3324',strokeWidth:1.5,rx:2,ry:2});
  const o=[P('M -68 -14 L -94 -56 L -78 -56 L -48 -18 Z',d),
    P('M 94 -6 C 94 -22 82 -28 62 -28 L -40 -27 C -70 -23 -86 -15 -100 -11 L -100 -1 C -86 6 -66 14 -40 18 L 62 20 C 84 20 94 12 94 0 Z',b),
    E(-84,-7,18,4,d),P('M 74 -24 L 88 -18 L 90 -10 L 72 -12 Z',w),E(12,-28,62,6,d),E(30,-17,22,8,'#424830'),E(53,-17,2.2,18,PROP),
    door,C(-68,3,5,'#f2f2f2'),C(-68,3,2.4,'#b02020'),R(-40,12,90,3,'#5a6244')];
  for(let i=0;i<5;i++)o.push(C(44-i*15,-2,3.2,w));
  const g=grp(o,204,116);g.door=door;return g;}
function buildBomber(){const b='#60656c',d='#3f4348';
  const bay=R(-36,9,48,8,'#3b3f44',{rx:2,ry:2});
  const g=grp([P('M -78 -10 L -102 -58 L -86 -58 L -58 -14 Z',d),
    P('M 104 -2 C 102 -16 92 -22 74 -22 L -50 -20 C -80 -16 -96 -10 -108 -8 L -108 0 C -96 6 -76 12 -50 16 L 74 18 C 94 18 104 10 104 2 Z',b),
    E(50,-10,16,5,'#53585e'),E(-14,6,20,4,'#53585e'),
    P('M 104 -2 C 102 -14 94 -20 84 -21 L 84 17 C 96 16 104 10 104 2 Z','#bfe3f0',{opacity:0.9}),L(93,-17,93,15,'#5a7a88',1),
    E(-92,-4,20,4.5,d),E(6,-6,70,6.5,d),E(30,2,26,9,'#4a4e54'),E(57,2,2.2,20,PROP),bay,
    P('M -40 -19 Q -30 -27 -20 -19 Z','#9fc6d6'),C(-58,0,6,'#f2f2f2'),C(-58,0,2.8,'#b02020')],224,120);
  g.bay=bay;return g;}
const buildTurret=col=>grp([R(0,-2,24,4,'#1e1e1e'),C(0,0,8.5,col,{stroke:'#1e1e1e',strokeWidth:1.5}),C(1,-1,3.2,'#d9b48a'),R(-2.5,-4.6,7,2.6,'#3b4626')],56,24);
function buildTrooper(){
  const can=P('M -18 -20 Q 0 -44 18 -20 Q 9 -24 0 -20 Q -9 -24 -18 -20 Z','#ece5c8',{stroke:'#8a8466',strokeWidth:1});
  const ln=[L(-17,-20,-3,3,'#5a5a5a',0.8),L(17,-20,3,3,'#5a5a5a',0.8),L(0,-20,0,3,'#5a5a5a',0.8)];
  const g=grp([can,...ln,C(0,5,3.4,'#e0b48a'),R(-4,0,8,3.4,'#4b5a2e',{rx:1.5,ry:1.5}),R(-4.5,8,9,10,'#5a6b38',{rx:2,ry:2}),R(-4,17,3.2,7,'#3b4626'),R(0.8,17,3.2,7,'#3b4626')],40,68);
  g.chute=[can,...ln];return g;}
const CARGO_MAP={'#6e7652':'#7f97b3','#4b5139':'#4f6683','#59603f':'#6a83a1'};
function buildCargo(){return recolor(buildTransport(),CARGO_MAP);}
// 레이저 전투기 프리즘 (흰 기체 + 보라 줄 + 기수의 레이저 발사구)
function buildPrism(){const b='#eef0f6',d='#8a8fa8',a='#9b5cff',c='#5df2ff';return grp([
  P('M -22 -4 L -40 -24 L -30 -24 L -10 -5 Z',a),
  P('M 44 0 C 36 -5 26 -8 12 -8 L -22 -7 C -32 -6 -38 -4 -40 -3 L -40 4 C -32 5 -22 6 -10 7 L 20 7 C 32 6 40 3 44 0 Z',b),
  P('M 14 2 L -14 18 L -26 18 L -4 2 Z',d),P('M 10 -2 L -10 -14 L -18 -14 L -4 -2 Z','#b9bdd0'),
  P('M 20 -6 C 16 -11 9 -12 4 -12 L 2 -6 Z','#33465a',{stroke:'#1d2a36',strokeWidth:1}),R(-32,-1,50,2,a),
  P('M 42 -2 L 52 -3 L 52 3 L 42 2 Z',d),C(53,0,3.2,c),R(-45,-3,5,6,'#55596a')],110,50);}
// 적 스위프트 (빠른 제트 적기)
const ESWIFT_MAP={'#cdd8e4':'#4a4f5a','#7f93a8':'#2b2f37','#1fb5a5':'#e5392b'};
function buildEnemySwift(){return recolor(buildSwift(),ESWIFT_MAP);}
// 레이저 보스 스펙터
function buildSpecterHull(){const b='#2b2f3a',d='#1d2029',g='#9b5cff',c='#5df2ff';return grp([
  P('M -70 -18 L -128 -72 L -108 -74 L -40 -22 Z',d),P('M 60 -8 L -30 -58 L -70 -58 L -16 -12 Z','#343947'),
  P('M 172 4 L 124 -14 L 40 -24 L -84 -22 L -152 -12 L -168 0 L -152 10 L -84 18 L 40 20 L 124 16 Z',b),
  P('M 64 6 L -40 70 L -84 70 L -22 10 Z',d),R(-130,-3,262,3,g),R(-60,60,40,3,g),R(-50,-55,40,3,g),
  P('M 126 -12 L 156 -3 L 126 2 Z',c,{opacity:0.85}),P('M 172 4 L 186 2 L 186 6 Z',d)],380,160);}
const buildEmitter=r=>grp([C(0,0,r,'#1d2029'),C(0,0,r*0.68,'#3a2a55'),C(0,0,r*0.4,'#e2c8ff'),C(-r*0.15,-r*0.15,r*0.14,'#ffffff')],r*2+4,r*2+4);
function buildGoldPlane(){return recolor(buildFighterB(),GOLD_MAP);}
function buildTank(w,fr,nb){const h=w?'#3a3a36':'#6b7a3c',d=w?'#262624':'#4b5629',t=w?'#1d1d1d':'#2e2e2e';
  const o=[R(-34,2,68,12,t,{rx:6,ry:6})];for(let i=0;i<6;i++)o.push(C(-26+i*10.4,8,4,w?'#333':'#5a5a5a'));
  o.push(P('M -30 2 L -24 -8 L 26 -8 L 32 2 Z',h),P('M -14 -8 L -10 -18 L 12 -18 L 16 -8 Z',d));if(!nb)o.push(R(14,-15,w?16:26,4,d,{angle:w?14:0}));
  if(!w&&!fr)o.push(C(-2,-13,2.2,'#d9c27a'));if(fr)o.push(L(-26,-8,-26,-28,'#ddd',1.5),PG([{x:-26,y:-28},{x:-40,y:-24},{x:-26,y:-20}],'#2b6fd6'),C(-2,-13,2.4,'#2b6fd6'));return grp(o,84,fr?60:40);}
function buildTruck(w,fr){const cab=w?'#363633':'#7a6a3c',bed=w?'#2c2c2a':'#5f6b3a';
  const o=[R(-34,-2,46,8,bed)];
  o.push(w?R(-34,-10,3,8,bed):P('M -34 -2 L -34 -16 Q -11 -26 12 -16 L 12 -2 Z','#8a8a62'));
  o.push(P('M 12 -2 L 12 -18 L 26 -18 L 34 -8 L 34 4 L 12 4 Z',cab),R(17,-16,8,7,w?'#111':'#bfe3f0'));
  for(const x of [-22,-8,24])o.push(C(x,8,6,'#222'),C(x,8,2.5,w?'#333':'#777'));
  if(fr)o.push(L(30,-18,30,-32,'#ddd',1.5),PG([{x:30,y:-32},{x:18,y:-28},{x:30,y:-24}],'#2b6fd6'));return grp(o,80,fr?68:40);}
const buildFlakBase=()=>grp([E(0,7,32,7,'#8c7b55'),E(-20,2,11,6.5,'#a8966a'),E(20,2,11,6.5,'#a8966a'),E(0,1,13,7,'#a8966a'),R(-9,-12,18,12,'#4d5a35',{rx:3,ry:3})],72,30);
const buildFlakBarrel=()=>grp([R(0,-4.6,36,3.4,'#2a2a2a'),R(0,1.2,36,3.4,'#2a2a2a'),R(30,-5.6,8,11.2,'#1a1a1a'),C(0,0,7,'#55603d')],84,22);
const buildCrate=()=>{const can=P('M -14 -22 Q 0 -38 14 -22 Z','#f4f4f4',{stroke:'#999',strokeWidth:1}),l1=L(-13,-22,-6,0,'#666',0.8),l2=L(13,-22,6,0,'#666',0.8);
  const g=grp([can,l1,l2,R(-8,0,16,14,'#2f8f46',{stroke:'#1d5a2c',strokeWidth:1.5}),R(-1.6,2,3.2,10,'#fff'),R(-5,5.4,10,3.2,'#fff')],34,64);g.chute=[can,l1,l2];return g;};
const buildMissile=()=>grp([R(-9,-2.5,16,5,'#eeeeee'),P('M 7 -2.5 L 12 0 L 7 2.5 Z','#d33'),P('M -9 -2.5 L -13 -6 L -6 -2.5 Z','#888'),P('M -9 2.5 L -13 6 L -6 2.5 Z','#888')],28,14);
const buildStick=()=>grp([P('M -1 -5 L -14 -9 L -12 -2 Z','#ff5a3c'),L(0,-6,0,5,'#111',2.4),L(0,5,-4.5,15,'#111',2.4),L(0,5,4.5,15,'#111',2.4),C(0,-10.5,4.4,'#ffffff',{stroke:'#111',strokeWidth:2}),R(-4.5,-16.5,9,3,'#ff5a3c',{rx:1.5,ry:1.5}),R(0.5,-12,4,2,'#222')],32,38);
const buildGun=()=>grp([L(0,0,8,0,'#111',2.2),R(4,-1.7,14,3.4,'#3a3a3a'),R(17,-1.1,4,2.2,'#222'),R(7,1.5,3,4,'#3a3a3a')],46,12);
const buildChute=()=>grp([P('M -20 -6 Q 0 -32 20 -6 Q 10 -10 0 -6 Q -10 -10 -20 -6 Z','#ff5a3c',{stroke:'#a83420',strokeWidth:1}),L(-19,-6,-2,18,'#555',0.8),L(19,-6,2,18,'#555',0.8),L(0,-6,0,18,'#555',0.8)],44,64);
const buildBomb=(c,s)=>grp([E(0,0,10,4.5,c),P('M -9 -4 L -15 -7 L -15 7 L -9 4 Z',c),R(-2,-4.6,2.2,9.2,s)],34,18);
function buildCloud(rng,s){const o=[],n=4+Math.floor(rng()*4),pf=[];
  for(let k=0;k<n;k++){const off=k-(n-1)/2;pf.push([off*34*s+(rng()-0.5)*14*s,-(rng()*20*s)-(Math.abs(off)<1.2?14*s:0),(26+rng()*20)*s]);}
  for(const [x,y,r] of pf)o.push(C(x,y+8*s,r,'#cdd7e6'));
  for(const [x,y,r] of pf)o.push(C(x,y,r,'#ffffff'));
  o.push(E(0,14*s,n*19*s,10*s,'#f3f6fb'));
  return new fabric.Group(o,{originX:'center',originY:'center'});}

// ---------- sprites: bosses (original designs) ----------
function buildRavenHull(){const b='#4a4f57',d='#3a3e45',k='#2c3036',ln='#5a6068';return grp([
  P('M -86 -22 L -108 -60 L -96 -62 L -66 -24 Z','#353940'),P('M -100 -20 L -130 -68 L -114 -70 L -76 -24 Z','#40454c'),
  P('M 160 6 L 122 -16 L 72 -26 L -60 -26 L -122 -20 L -152 -10 L -160 0 L -152 10 L -112 18 L 60 22 L 122 18 Z',b),
  P('M 160 6 L 122 18 L 60 22 L -112 18 L -152 10 L -118 6 L 60 10 L 122 8 Z',d),R(-26,-38,32,13,d),
  P('M 130 -14 L 106 -23 L 86 -23 L 94 -12 Z','#c98238'),L(108,-22,112,-13,k,1.5),
  P('M 74 -4 L 44 -1 L 32 8 L 66 5 Z',d),P('M 22 4 L -62 6 L -96 18 L 0 15 Z',k),R(30,6,46,11,k,{rx:3,ry:3}),
  R(-130,-6,26,3,ln),R(0,-14,60,2,ln),R(-100,8,80,2,ln),C(-40,-6,7,'#e8c547'),C(-40,-6,4,k),C(-40,-6,1.8,'#e8c547'),C(140,6,2,'#ff4040')],344,156);}
const buildRadome=()=>grp([E(0,0,64,11,'#30353c'),E(0,-3,60,6,'#3d434b'),E(-16,-5,26,2.4,'rgba(255,255,255,0.28)'),R(-64,-1,128,2,'#22262b'),R(20,-5,10,2,'#e8c547')],132,26);
const buildPod=()=>grp([R(-4,-9,8,6,'#2a2d32'),R(-20,-3,36,4.6,'#e8e2c8',{rx:2,ry:2}),P('M 16 -3 L 23 -0.7 L 16 1.6 Z','#d9b23a'),R(-20,3,36,4.6,'#e8e2c8',{rx:2,ry:2}),P('M 16 3 L 23 5.3 L 16 7.6 Z','#d9b23a'),P('M -20 -3 L -25 -6 L -16 -3 Z','#777'),P('M -20 7.6 L -25 10 L -16 7.6 Z','#777')],52,22);
const buildNozzle=()=>grp([R(-14,-11,24,22,'#2a2d32',{rx:4,ry:4}),E(-14,0,4,9,'#111'),R(-10,-11,3,22,'#3c4148')],34,26);
function buildCitadelHull(){const w='#ece9e2',s='#d4cfc4',g='#c9a24a',c='#b0643a';const o=[
  P('M -150 -48 C -186 -44 -204 -26 -206 -6 L -206 18 C -204 38 -186 46 -150 50 Z','#dedad1'),
  P('M 210 -8 C 210 -40 180 -52 128 -54 L -150 -54 C -176 -52 -192 -40 -196 -10 L -196 22 C -192 42 -176 50 -150 52 L 128 52 C 180 50 210 38 210 14 Z',w),
  R(-170,20,340,5,g),R(-170,27,340,2,s),P('M 206 -4 L 184 -26 L 166 -26 L 176 -2 Z','#2a2f36'),R(168,-31,16,3,g),
  R(-90,50,150,10,'#6e6a62',{rx:3,ry:3}),R(-60,58,30,8,'#4e4a44'),R(10,58,30,8,'#4e4a44'),C(-46,68,6,'#333'),C(24,68,6,'#333'),
  C(-12,-22,13,s,{stroke:'#a8a297',strokeWidth:2}),C(-12,-22,8,'#2a2f36'),C(-15,-25,2.5,'rgba(255,255,255,0.5)'),
  P('M -186 -14 C -166 -14 -160 -2 -160 12',null,{fill:'',stroke:c,strokeWidth:4}),P('M -186 -4 C -172 -4 -168 6 -168 18',null,{fill:'',stroke:'#8a4a2a',strokeWidth:3.5}),P('M -186 6 C -178 6 -176 14 -176 24',null,{fill:'',stroke:c,strokeWidth:3}),
  L(60,-54,60,-74,'#888',1.5),L(66,-54,66,-66,'#888',1.5),L(-160,-50,-160,-66,'#888',1.5)];
  for(let x=-140;x<=140;x+=56)o.push(R(x,-52,1.5,72,s));return grp(o,474,176);}
const buildHangar=()=>grp([R(-26,-13,52,26,'#c7c2b7',{stroke:'#8a857c',strokeWidth:1.5,rx:2,ry:2}),R(-22,-8,44,3,'#8a857c'),R(-22,-1,44,3,'#8a857c'),R(-22,6,44,3,'#8a857c'),R(18,-11,5,4,'#e5392b')],58,30);
const buildRing=()=>grp([C(0,0,32,'#ece9e2',{stroke:'#bdb8ae',strokeWidth:3}),C(0,0,23,'#3a3a3a'),C(0,0,15,'#1e2a33'),C(0,0,7,'#7fd8ff'),C(-4,-4,3.5,'rgba(255,255,255,0.55)'),R(16,-34,6,12,'#b0643a')],72,72);
function buildTitanHull(){const b='#5d6354',d='#41463b';return grp([
  P('M -150 -14 L -184 -78 L -164 -80 L -122 -18 Z',d),
  P('M 200 -2 C 196 -24 180 -32 150 -32 L -120 -28 C -160 -24 -186 -14 -206 -8 L -206 2 C -186 8 -160 16 -120 22 L 150 26 C 182 26 200 14 200 2 Z',b),
  E(70,-20,22,5,'#6a7060'),E(-60,8,30,5,'#6a7060'),
  P('M 200 -2 C 196 -22 184 -30 166 -31 L 166 25 C 186 24 200 14 200 2 Z','#bfe3f0',{opacity:0.9}),L(184,-26,184,21,'#5a7a88',1),
  E(-170,-4,30,6,d),E(10,-6,120,9,d),R(-100,-10,200,2,'#6e7464'),C(-110,4,9,'#f2f2f2'),C(-110,4,4,'#b02020')],444,172);}
const buildNacelle=()=>grp([R(-6,-12,12,6,'#41463b'),E(0,0,22,8,'#7d8472',{stroke:'#2a2e25',strokeWidth:1.5}),R(-4,-6,16,3,'#9aa190'),E(23,0,2.6,17,'rgba(235,235,235,0.5)'),C(23,0,2.4,'#2a2e25'),E(-19,0,5,5,'#222')],56,40);
const buildBay=()=>grp([R(-24,-5,48,10,'#2b2e27',{rx:2,ry:2}),L(0,-5,0,5,'#555',1)],52,14);
const buildBossTurret=col=>({base:grp([E(0,0,15,9,col,{stroke:'#1e1e1e',strokeWidth:1.5}),R(-6,-4,12,3,'rgba(0,0,0,0.35)')],34,22),barrel:grp([R(0,-2.6,30,5.2,'#1e1e1e'),R(26,-3.6,7,7.2,'#111'),C(0,0,6.5,col,{stroke:'#1e1e1e',strokeWidth:1})],70,16)});
function buildStub(w,h){const pts=[];for(let i=0;i<10;i++){const a=i/10*Math.PI*2,k=0.55+Math.random()*0.45;pts.push({x:Math.cos(a)*w/2*k,y:Math.sin(a)*h/2*k});}
  return grp([PG(pts,'#2b2724',{originX:'center',originY:'center',left:0,top:0}),C(rand(-w/5,w/5),0,Math.min(w,h)*0.18,'#ff7a2e',{opacity:0.85})],w+8,h+8);}
const buildEMissile=()=>grp([R(-9,-2.5,16,5,'#e8e2c8'),P('M 7 -2.5 L 12 0 L 7 2.5 Z','#d9b23a'),P('M -9 -2.5 L -13 -6 L -6 -2.5 Z','#666'),P('M -9 2.5 L -13 6 L -6 2.5 Z','#666')],28,14);

// ---------- boss definitions: x,y = 부품 위치(기체 중심 기준), opt = 선택 부품(부수면 느려짐) ----------
const T1={k:'turret',w:30,h:20,hp:80,sc:150,arc:'up',cd:80,burst:3,style:'turret',spd:7.5,dmg:4};
const BOSSES=[
 {id:'raven',name:'AEW 블랙레이븐',spd:0.88,body:[250,40,0,-2],alt:[1000,1250],w:320,h:96,build:buildRavenHull,parts:[
  {k:'radar',n:'레이돔',x:-10,y:-46,w:128,h:24,hp:170,sc:300,b:buildRadome,cd:540},
  {k:'turret',n:'기수 기관포',x:122,y:22,w:30,h:22,hp:110,sc:200,b:()=>buildBossTurret('#3a3e45'),arc:'down',cd:75,burst:4,style:'round',spd:9,dmg:5},
  {k:'missile',n:'미사일 포드 A',x:-22,y:24,w:46,h:18,hp:90,sc:200,b:buildPod,cd:300},
  {k:'missile',n:'미사일 포드 B',x:-66,y:26,w:46,h:18,hp:90,sc:200,b:buildPod,cd:300,delay:150},
  {k:'engine',n:'엔진',x:-164,y:0,w:30,h:26,hp:150,sc:250,b:buildNozzle,opt:true,fl:'#ffb347'},
  {k:'core',n:'동체 핵심부',x:50,y:-6,w:130,h:30,hp:260,sc:2500}]},
 {id:'citadel',name:'화이트 시타델',spd:0.8,body:[400,100,0,0],alt:[950,1200],w:420,h:110,build:buildCitadelHull,parts:[
  {...T1,n:'상부 포탑 1',x:-120,y:-58,b:()=>buildBossTurret('#d8d4cc')},
  {...T1,n:'상부 포탑 2',x:0,y:-58,b:()=>buildBossTurret('#d8d4cc'),delay:30},
  {...T1,n:'상부 포탑 3',x:110,y:-58,b:()=>buildBossTurret('#d8d4cc'),delay:60},
  {k:'flak',n:'하부 포대',x:96,y:58,w:30,h:22,hp:120,sc:200,b:()=>buildBossTurret('#bdb8ae'),arc:'down',cd:110},
  {k:'hangar',n:'격납고',x:-40,y:6,w:56,h:28,hp:160,sc:300,b:buildHangar,cd:480},
  {k:'engine',n:'후방 엔진',x:-214,y:4,w:60,h:60,hp:220,sc:300,b:buildRing,opt:true,fl:'#7fd8ff'},
  {k:'core',n:'함교',x:160,y:-10,w:90,h:50,hp:325,sc:3000}]},
 {id:'titan',name:'타이탄',spd:0.85,body:[380,50,0,-2],alt:[1000,1250],w:400,h:100,build:buildTitanHull,parts:[
  {...T1,n:'상부 포탑 1',x:70,y:-36,hp:90,spd:8,b:()=>buildBossTurret('#41463b')},
  {...T1,n:'상부 포탑 2',x:-50,y:-32,hp:90,spd:8,b:()=>buildBossTurret('#41463b'),delay:40},
  {k:'turret',n:'꼬리 기총',x:-212,y:-2,w:26,h:20,hp:90,sc:150,b:()=>buildBossTurret('#41463b'),arc:'back',cd:60,burst:4,style:'round',spd:9,dmg:5},
  {k:'bay',n:'폭탄창 1',x:30,y:28,w:50,h:12,hp:120,sc:200,b:buildBay,cd:330},
  {k:'bay',n:'폭탄창 2',x:-40,y:26,w:50,h:12,hp:120,sc:200,b:buildBay,cd:330,delay:165},
  {k:'engine',n:'엔진 1',x:96,y:6,w:50,h:18,hp:100,sc:150,b:buildNacelle,opt:true},
  {k:'engine',n:'엔진 2',x:46,y:10,w:50,h:18,hp:100,sc:150,b:buildNacelle,opt:true},
  {k:'engine',n:'엔진 3',x:-4,y:14,w:50,h:18,hp:100,sc:150,b:buildNacelle,opt:true},
  {k:'core',n:'조종석',x:172,y:-4,w:60,h:44,hp:275,sc:2800}]},
 {id:'specter',name:'레이저 전투기 스펙터',spd:0.9,body:[300,36,0,0],alt:[950,1200],w:340,h:150,build:buildSpecterHull,parts:[
  {k:'laser',n:'주포 레이저',x:150,y:10,w:34,h:28,hp:200,sc:400,b:()=>buildEmitter(13),cd:330,warm:70,dur:80,len:1300,bw:12,dmg:9,sweep:0.007},
  {k:'laser',n:'아래 날개 레이저',x:-34,y:54,w:26,h:22,hp:110,sc:250,b:()=>buildEmitter(9),cd:270,warm:45,dur:45,len:800,bw:6,dmg:6,sweep:0.012,delay:90},
  {k:'laser',n:'위 날개 레이저',x:-14,y:-46,w:26,h:22,hp:110,sc:250,b:()=>buildEmitter(9),cd:270,warm:45,dur:45,len:800,bw:6,dmg:6,sweep:0.012,delay:200},
  {...T1,n:'꼬리 포탑',x:-112,y:-28,b:()=>buildBossTurret('#2b2f3a')},
  {k:'engine',n:'플라스마 엔진',x:-170,y:0,w:36,h:26,hp:160,sc:250,b:buildNozzle,opt:true,fl:'#b98bff'},
  {k:'core',n:'조종석',x:122,y:-12,w:56,h:24,hp:260,sc:3000}]},
];

// ---------- plane specs ----------
const PLANES=[
 {id:'hawk',name:'블루호크',role:'밸런스형 프로펠러 전투기',hp:110,speed:6.0,turn:0.062,rate:6,bdmg:4,bspd:15,gun:'twin',nose:38,hit:[64,22],mount:[-14,-8],sp:'missile',spName:'유도 미사일',spDesc:'가까운 적을 쫓는 미사일 2발',spCD:360,st:[3,3,3,3],build:buildHawk,paint:['#3d7fd6','#25569c','#2f6ab8','#1d3f75']},
 {id:'bull',name:'아이언불',role:'중무장 전투폭격기',hp:170,speed:5.0,turn:0.047,rate:11,bdmg:14,bspd:13,gun:'cannon',nose:46,hit:[80,26],mount:[-16,-11],sp:'bomb',spName:'폭탄 투하',spDesc:'지상 표적을 쓸어버리는 폭탄 3발',spCD:300,st:[5,2,2,5],build:buildBull,paint:['#56713d','#38502a','#3f5a30']},
 {id:'swift',name:'스위프트',role:'경량 요격 제트기',hp:80,speed:7.2,turn:0.076,rate:4,bdmg:5,bspd:17,gun:'single',nose:40,hit:[62,20],mount:[-14,-7],sp:'boost',spName:'애프터버너',spDesc:'2.5초 동안 속도 75% 증가',spCD:420,st:[2,5,5,2],build:buildSwift,flame:true,paint:['#cdd8e4','#7f93a8','#1fb5a5']},
 {id:'prism',name:'프리즘',role:'레이저 전투기 · 한 번 쏘고 잠깐 충전',hp:100,speed:6.2,turn:0.064,rate:70,bdmg:8,bspd:0,gun:'laser',nose:48,hit:[72,20],mount:[-14,-9],sp:'mega',spName:'메가 레이저',spDesc:'1.6초 동안 굵은 레이저를 쏜다',spCD:600,st:[3,4,3,5],build:buildPrism,paint:['#eef0f6','#8a8fa8','#9b5cff','#b9bdd0']},
 {id:'cargo',name:'펠리컨 수송기',role:'아군 수송기 · 위아래와 방향만 조종',hp:200,speed:4.3,turn:0.05,rate:7,bdmg:4,bspd:14,gun:'twin',nose:95,hit:[180,44],mount:[10,-30],sp:'para',spName:'공수 부대',spDesc:'아군 낙하산병 5명 투하 (내려오면서도 사격)',spCD:600,st:[5,1,1,3],build:buildCargo,level:true,card:0.95,paint:['#7f97b3','#4f6683','#6a83a1']},
 // 해금 기체: 메달·해금 조건을 채우면 고를 수 있다
 {id:'biplane',lock:'biplane',name:'노획 복엽기',role:'적에게서 빼앗은 곡예 복엽기',hp:95,speed:5.4,turn:0.074,rate:7,bdmg:5,bspd:13,gun:'twin',nose:34,hit:[64,22],mount:[-12,-10],sp:'boost',spName:'애프터버너',spDesc:'2.5초 동안 속도 75% 증가',spCD:400,st:[3,2,5,3],build:buildFighterA,paint:['#b83a2e','#7d2119']},
 {id:'shark',lock:'shark',name:'노획 단엽기',role:'상어 입을 그린 적 단엽기',hp:105,speed:6.3,turn:0.064,rate:6,bdmg:5,bspd:15,gun:'twin',nose:38,hit:[66,22],mount:[-14,-8],sp:'missile',spName:'유도 미사일',spDesc:'가까운 적을 쫓는 미사일 2발',spCD:400,st:[3,4,4,3],build:buildFighterB,paint:['#5d6b4e','#3d4733','#9aa58a']},
 {id:'goldrush',lock:'goldrush',name:'골드러시',role:'황금 전투기를 되살린 에이스 전용기',hp:125,speed:6.6,turn:0.07,rate:5,bdmg:5,bspd:16,gun:'twin',nose:38,hit:[66,22],mount:[-14,-8],sp:'missile',spName:'유도 미사일',spDesc:'가까운 적을 쫓는 미사일 2발',spCD:300,st:[4,4,4,4],build:buildGoldPlane,paint:['#e8b923','#a87b0a','#fff1a8']},
];

