const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
  fs.mkdirSync('shots',{recursive:true});
  const browser = await chromium.launch({args:['--disable-gpu']});
  try {
    const p = await browser.newPage({viewport:{width:1440,height:810}});
    const errors = [];
    p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
    const url = 'https://example.test/sky-ace/';
    await p.route('**/*',r=>r.request().url()===url ? r.fulfill({path:'dist/SkyAce.html',contentType:'text/html'}) : r.abort());
    await p.goto(url);
    await p.evaluate(()=>{
      localStorage.skyace_best='10987';
      localStorage.skyace_prog=JSON.stringify({total:6200,runs:22,medals:{first:true}});
      localStorage.skyace_settings=JSON.stringify({diff:'easy'});
    });
    await p.reload();
    assert.deepEqual(await p.evaluate(()=>[S.best,Prog.total,Prog.runs,SET.diff]),[10987,6200,22,'easy']);
    await p.screenshot({path:'shots/sky-menu.jpg',quality:92});
    await p.locator('#startBtn').click();
    await p.waitForFunction(()=>S.mode==='play' && S.time>2.5 && player.alive);
    await p.screenshot({path:'shots/sky-play.jpg',quality:94});
    await p.evaluate(()=>togglePause());
    assert(await p.evaluate(()=>S.paused));
    await p.evaluate(()=>{togglePause();S.best=12345;saveBest();saveProg()});
    await p.reload();
    assert.deepEqual(await p.evaluate(()=>[S.best,Prog.total,SET.diff]),[12345,6200,'easy']);
    assert.deepEqual(errors,[]);
    console.log('web standalone, flight, pause, save, reload OK');
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
