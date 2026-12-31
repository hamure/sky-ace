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

