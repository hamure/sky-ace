// 순서와 개행을 보존한다. 검증이 모두 끝나기 전에 출력 파일을 덮어쓰지 않는다.
const fs = require('node:fs');
const path = require('node:path');
const { Script } = require('node:vm');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const dir = path.join(root, 'src');
const manifest = require(path.join(dir, 'parts.json'));
const seen = new Set();
const outputs = new Map();
for (const [name, files] of Object.entries(manifest)) {
  const source = files.map(file => {
    if (seen.has(file)) throw Error('중복 모듈 ' + file);
    seen.add(file);
    return fs.readFileSync(path.join(dir,file),'utf8').replace(/\r\n/g,'\n');
  }).join('');
  if (name.startsWith('game/')) {
    execFileSync(process.execPath, ['--input-type=module','--check'], {input:source});
  } else if (name.endsWith('.js')) new Script(source,{filename:name});
  outputs.set(name,source);
}
for (const file of fs.readdirSync(dir,{recursive:true})) {
  if (file !== 'parts.json' && fs.statSync(path.join(dir,file)).isFile() &&
      !seen.has(file.split(path.sep).join('/'))) throw Error('목록에서 누락 ' + file);
}
const check = process.argv.includes('--check');
for (const [name,source] of outputs) {
  const file = path.join(root,name);
  if (fs.existsSync(file) && fs.readFileSync(file,'utf8') === source) continue;
  if (check) throw Error(name+' 불일치. node tools/parts.cjs 실행 후 변경 사항을 확인하세요.');
  fs.writeFileSync(file,source);
}
console.log(seen.size+' modules → '+outputs.size+' files OK');
