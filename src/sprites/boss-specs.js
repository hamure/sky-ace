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

