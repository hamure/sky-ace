// npm ci --prefix app --ignore-scripts 후 실행. 앱 www나 서명 파일을 건드리지 않는다.
require('./parts.cjs');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(root,f),'utf8');
const vendors = new Map([
  ['https://cdn.jsdelivr.net/npm/fabric@5.3.0/dist/fabric.min.js','fabric/dist/fabric.min.js'],
  ['https://cdn.jsdelivr.net/npm/matter-js@0.19.0/build/matter.min.js','matter-js/build/matter.min.js']
]);
const loaded = new Set();
const page = read('index.html').replace(/<script src="([^"]+)"><\/script>/g, (_,url) => {
  if (loaded.has(url)) throw Error('중복 '+url);
  loaded.add(url);
  const file = vendors.has(url) ? 'app/node_modules/'+vendors.get(url) : url;
  if (!vendors.has(url) && !/^js\/[\w-]+\.js$/.test(url)) throw Error('알 수 없는 스크립트 '+url);
  const code = read(file).replace(/<\/script/gi,'<\\/script');
  new (require('node:vm').Script)(code,{filename:file});
  return '<script>\n'+code+'\n</script>';
});
for (const url of [...vendors.keys(),...fs.readdirSync(path.join(root,'js')).filter(f=>f.endsWith('.js')).map(f=>'js/'+f)]) {
  if (!loaded.has(url)) throw Error('누락 '+url);
}
if (/<script\s+src=/i.test(page)) throw Error('외부 스크립트 잔존');
fs.mkdirSync(path.join(root,'dist'),{recursive:true});
fs.writeFileSync(path.join(root,'dist','SkyAce.html'),page);
console.log('SkyAce.html', loaded.size, 'scripts');
