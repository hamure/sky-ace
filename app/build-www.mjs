// 웹 게임(상위 폴더)을 앱용 www/ 로 복사: 라이브러리·글꼴을 앱 안에 넣고 앱 전용 코드를 덧붙인다
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)), root=path.join(here,'..'), out=path.join(here,'www'), nm=path.join(here,'node_modules');
fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(path.join(out,'vendor/files'),{recursive:true});
fs.cpSync(path.join(root,'js'),path.join(out,'js'),{recursive:true});
const copy=(a,b)=>fs.copyFileSync(a,path.join(out,b));
copy(path.join(nm,'fabric/dist/fabric.min.js'),'vendor/fabric.min.js');
copy(path.join(nm,'matter-js/build/matter.min.js'),'vendor/matter.min.js');
copy(path.join(nm,'@capacitor/core/dist/capacitor.js'),'vendor/capacitor.js');
copy(path.join(nm,'@capacitor/app/dist/plugin.js'),'vendor/capacitor-app.js');
let css='';
for(const [pkg,w] of [['black-han-sans',[400]],['noto-sans-kr',[400,700,900]]]) for(const n of w){
  const dir=path.join(nm,'@fontsource',pkg); let c=fs.readFileSync(path.join(dir,n+'.css'),'utf8');
  c=c.replace(/,\s*url\([^)]*\.woff\)\s*format\('woff'\)/g,'');
  for(const m of c.matchAll(/url\(\.\/files\/([^)]+)\)/g)) fs.copyFileSync(path.join(dir,'files',m[1]),path.join(out,'vendor/files',m[1]));
  css+=c;
}
fs.writeFileSync(path.join(out,'vendor/fonts.css'),css);
for(const f of ['app.css','controls.js','app.js','privacy.html']) copy(path.join(here,'src',f),f);
let h=fs.readFileSync(path.join(root,'index.html'),'utf8');
const rep=(a,b)=>{ if(!a.test(h)) throw new Error('바꿀 곳을 못 찾음: '+a); h=h.replace(a,b); };
rep(/<title>스카이 에이스<\/title>/, '<title>스카이 에이스: 비상탈출 (Sky Ace: Bailout)</title>');
rep(/<h1 class="disp">SKY ACE<\/h1><span class="disp">창공의 에이스<\/span>/,
  '<h1 class="disp">스카이 에이스: 비상탈출<small lang="en">Sky Ace: Bailout</small></h1>');
rep(/<link rel="preconnect"[^>]*>\s*/,'');
rep(/<link[^>]*fonts\.googleapis\.com\/css2[^>]*>/,'<link rel="stylesheet" href="vendor/fonts.css">');
rep(/https:\/\/cdn\.jsdelivr\.net\/npm\/fabric@[^"]+/,'vendor/fabric.min.js');
rep(/https:\/\/cdn\.jsdelivr\.net\/npm\/matter-js@[^"]+/,'vendor/matter.min.js');
rep(/<script src="js\/core\.js"><\/script>/,'<script src="vendor/capacitor.js"></script>\n<script src="vendor/capacitor-app.js"></script>\n<script src="js/core.js"></script>');
rep(/<script src="js\/ui\.js"><\/script>/,'<link rel="stylesheet" href="app.css">\n<script src="controls.js"></script>\n<script src="js/ui.js"></script>\n<script src="app.js"></script>');
if(!/viewport-fit/.test(h)) rep(/user-scalable=no/,'user-scalable=no, viewport-fit=cover');
fs.writeFileSync(path.join(out,'index.html'),h);
// 앱은 오프라인 1인용이다. 네트워크 구현은 패키지에 포함하지 않는다.
fs.writeFileSync(path.join(out,'js/net.js'), 'const NET={host:false,guest:false,rival:null}; function netFrame(){}\n');

// 루트 게임은 그대로 두고, 앱 빌드에만 모바일 입력과 상태 전환을 연결한다.
// 원본 구조가 달라지면 불완전한 버전을 만들지 않고 빌드를 중단한다.
function patch(file, edits) {
  const target = path.join(out, 'js', file);
  let source = fs.readFileSync(target, 'utf8');
  for (const [from, to] of edits) {
    if (source.split(from).length !== 2) throw new Error(file + ' 확인 필요: ' + from);
    source = source.replace(from, () => to);
  }
  fs.writeFileSync(target, source);
}
patch('core.js', [
  ['const SET_DEF={', "const SET_DEF={leftHand:false,autoFire:false,padSize:'normal',"]
]);
patch('ui.js', [
  [/function initTouch\(\)\{[\s\S]*?(?=\/\/ ---------- boot)/, ''],
  ['enableRetinaScaling:true});drawCard(i);', 'enableRetinaScaling:false});cardCv[i].setDimensions({width:660,height:300});cardCv[i].setZoom(3);drawCard(i);'],
  ['function startGame(){', 'function startGame(){mobile.reset();'],
  ['function gameOver(){', 'function gameOver(){mobile.reset();'],
  ['function toMenu(){', 'function toMenu(){mobile.reset();'],
  ['S.paused=!S.paused;', 'mobile.reset();S.paused=!S.paused;'],
  ['S.time+=1/60;', 'mobile.tick();S.time+=1/60;'],
  ['initTouch();render();', 'mobile.init();render();'],
  ['function applySet(k){', 'function applySet(k){mobile.configure();'],
  ['←→ 회전, ↑↓ 속도, Space 사격', '조이스틱으로 조종 · 발사를 길게 눌러 연사'],
  ["(S.score>0?$('rankName'):$('againBtn')).focus();", "$('over').scrollTop=0;"],
  ["else if(e.code==='Digit2')setMode(true);", ''],
  ['function select(i){S.sel=i;', 'function select(i){S.sel=i;mobile.selection?.(i);'],
  ['if(S.paused)return;acc+=dt;', 'if(S.paused||document.hidden)return;acc+=dt;']
]);
patch('systems.js', [
  ['function updHud(){', 'function updHud(){mobile.hud();'],
  ["S.two?k:(k==='↓'?'↓ / S':'↑ / W')", "'점프'"],
  ["'특수 버튼'", "'하차 버튼'"]
]);
// 터치 방향을 기수에 직접 적용한다. 키보드, 실속, 지상 이동은 기존 경로를 사용한다.
patch('entities.js', [
  ['if(sp.level){', 'if(main && mobile.aim(this,K)){thr=mobile.throttle(K);} else if(sp.level){'],
  // OWNER는 충돌/폭발 처리 시 발사체에서 복원된다. 하차 후 명중해도 유지된다.
  ['const sv=byP&&player===gunner&&player.alive;', `const vehicleKill=OWNER?.type==='rover';
    const sv=byP && !!CAPTURED[this.v] && (vehicleKill || (player===gunner && player.alive));`],
  ['own:false,timed:true', 'own:false,timed:true,vehicleKill']
]);
patch('sprites.js', [
  ['아군 수송기 · 위아래와 방향만 조종','아군 수송기 · 공수 부대 지원']
]);
patch('ground.js', [
  ['timed:!!sv.timed,tl:300', 'timed:!!sv.timed,tl:sv.vehicleKill?1200:300'],
  ['this.obj=o;const gy=groundY(x),a=slopeA(x);', `if(sv.vehicleKill) toast('적기 불시착! 20초 안에 기체 옆에서 점프해 탑승하세요','good');
    this.obj=o;const gy=groundY(x),a=slopeA(x);`],
  // 내려놓은 차량과 적기가 겹치면 먼저 적기에 탑승한다.
  ['if(d<bd){bd=d;best={e,label:lab,key};}', `if(d>=60)continue;
    const priority=e.type==='downed' && !e.own ? 1 : 0;
    if(priority>(best?.priority??0) || (priority===(best?.priority??0) && d<bd)){
      bd=d;best={e,label:lab,key,priority};
    }`],
  ['발사 버튼, 특수 버튼으로 내리기','발사 버튼, 하차 버튼으로 내리기'],
  ['←→ 이동, ↑ 점프해서 탈것에 올라타기','좌우 이동 · 점프로 탈것에 탑승']
]);
console.log('Android용 www 생성 완료');
