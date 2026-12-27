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
for(const f of ['app.css','app.js','privacy.html']) copy(path.join(here,'src',f),f);
let h=fs.readFileSync(path.join(root,'index.html'),'utf8');
const rep=(a,b)=>{ if(!a.test(h)) throw new Error('바꿀 곳을 못 찾음: '+a); h=h.replace(a,b); };
rep(/<link rel="preconnect"[^>]*>\s*/,'');
rep(/<link[^>]*fonts\.googleapis\.com\/css2[^>]*>/,'<link rel="stylesheet" href="vendor/fonts.css">');
rep(/https:\/\/cdn\.jsdelivr\.net\/npm\/fabric@[^"]+/,'vendor/fabric.min.js');
rep(/https:\/\/cdn\.jsdelivr\.net\/npm\/matter-js@[^"]+/,'vendor/matter.min.js');
rep(/<script src="js\/core\.js"><\/script>/,'<script src="vendor/capacitor.js"></script>\n<script src="vendor/capacitor-app.js"></script>\n<script src="js/core.js"></script>');
rep(/<script src="js\/ui\.js"><\/script>/,'<script src="js/ui.js"></script>\n<script src="app.js"></script>\n<link rel="stylesheet" href="app.css">');
if(!/viewport-fit/.test(h)) rep(/user-scalable=no/,'user-scalable=no, viewport-fit=cover');
fs.writeFileSync(path.join(out,'index.html'),h);
const net=path.join(out,'js/net.js'); /* 첫 출시는 온라인 제외: 외부 코드 주소 제거 */
fs.writeFileSync(net,fs.readFileSync(net,'utf8').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/peerjs[^'"]+/,'about:blank'));
console.log('www 만들기 완료');
