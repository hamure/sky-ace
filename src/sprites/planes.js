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

