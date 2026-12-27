// npm run www 후 Playwright와 Chrome이 있는 환경에서 node test/android.cjs
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({channel:'chrome', headless:true});
  try {
    const page = await browser.newPage({hasTouch:true, isMobile:true, deviceScaleFactor:2});
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('requestfailed', r => errors.push(r.url()));
    page.on('request', r => { if (/^https?:/.test(r.url())) errors.push(r.url()); });
    await page.context().setOffline(true);
    await page.goto(pathToFileURL(path.join(__dirname, '../www/index.html')).href);
    assert.equal(await page.title(), '스카이 에이스: 비상탈출 (Sky Ace: Bailout)');
    assert.equal(await page.locator('#menu h1 small').textContent(), 'Sky Ace: Bailout');
    const tap = id => page.locator('#' + id).tap();
    const center = async id => {
      const b = await page.locator('#' + id).boundingBox();
      return { x:b.x + b.width/2, y:b.y + b.height/2 };
    };
    const back = () => page.evaluate(() => window.appBack());
    for (const [width,height] of [[568,320],[740,360],[915,412],[1280,800],[800,360]]) {
      await page.setViewportSize({width,height});
      await page.waitForFunction(w => innerWidth === w, width);
      for (const id of ['startBtn','prevPlane','nextPlane','setBtn','rushBtn']) {
        const {x,y} = await center(id);
        assert.equal(await page.evaluate(([x,y]) => document.elementFromPoint(x,y)?.id, [x,y]),id);
      }
    }
    await tap('prevPlane');
    assert(await page.locator('#startBtn').isDisabled());
    await tap('nextPlane');
    await tap('nextPlane');
    await tap('setBtn');
    await tap('set-leftHand');
    await tap('set-autoFire');
    await page.locator('#set-padSize').selectOption('large');
    await tap('ppLink');
    await page.frameLocator('#privacy iframe').locator('h1').waitFor();
    await back();
    assert(await page.locator('#settings').isVisible());
    await back();
    await page.reload();
    assert.deepEqual(await page.evaluate(() => [S.sel,SET.autoFire,SET.leftHand,SET.padSize]),[1,true,true,'large']);
    await tap('startBtn');
    await page.waitForFunction(() => touch.fire && S.time > 0);
    assert((await center('stick')).x > (await center('tFire')).x);
    await back();
    await tap('pSetBtn');
    await tap('setReset');
    await back();
    assert(await page.evaluate(() => S.paused && !SET.autoFire && !SET.leftHand));
    await tap('resBtn');

    const client = await page.context().newCDPSession(page);
    const stick = await center('stick'), fire = await center('tFire');
    const send = (type, touchPoints) => client.send('Input.dispatchTouchEvent', {type,touchPoints});
    const thumb = { ...stick,x:stick.x+30,id:1 };
    await send('touchStart',[thumb]);
    await send('touchStart',[thumb,{...fire,id:2}]);
    await page.waitForFunction(() => touch.x > 0.2 && touch.fire);
    // Drag through cardinal and diagonal directions while firing.
    for (const [dx,dy] of [[0,-32],[-32,0],[24,24],[32,0]]) {
      await send('touchMove',[{x:stick.x+dx,y:stick.y+dy,id:1},{...fire,id:2}]);
      await page.waitForFunction(([dx,dy]) =>
        Math.abs(wrapA(player.angle - Math.atan2(dy,dx))) < 0.06 && touch.fire,[dx,dy]);
    }
    await send('touchCancel',[]);
    await page.waitForFunction(() => !touch.x && !touch.fire);
    await send('touchStart',[thumb,{...fire,id:2}]);
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    await send('touchCancel',[]);
    assert(await page.evaluate(() => S.paused && !touch.fire && touch.x===0));
    await page.waitForFunction(() => !AC || AC.state === 'suspended');
    await tap('resBtn');
    await page.waitForFunction(() => !AC || AC.state === 'running');
    await page.evaluate(() => { S.bt = 100; });
    await tap('tItem');
    await page.waitForFunction(() => S.btT > 0);
    await tap('tSp');
    await page.waitForFunction(() => player.spCD > 0);
    await page.evaluate(() => player.die());
    await page.waitForFunction(() => $('tSp').textContent === '점프');
    await page.evaluate(() => boardFrom({e:{type:'vehicle',tank:true,gx:gunner.x,dir:1}}));
    await page.waitForFunction(() => $('tSp').textContent === '하차');
    await tap('tSp');
    await page.waitForFunction(() => player === gunner && $('tSp').textContent === '점프');
    await page.evaluate(() => { S.score = 1250; gameOver(); });
    await tap('saveBtn');
    await page.locator('#rankBody tr.me').waitFor();
    await back();
    await tap('menuBtn');
    await tap('rushBtn');
    await tap('startBtn');
    await page.waitForFunction(() => S.mode === 'play' && S.rush && S.nextBoss === 6);
    // Use the real weapon, hit, crash and boarding paths for both vehicles.
    for (const tank of [true,false]) {
      const result = await page.evaluate(tank => {
        startGame();
        player.die();
        const x = gunner.x;
        boardFrom({e:{type:'vehicle',tank,gx:x,dir:1}});
        const vehicle = player;
        keys.f = true;
        step();
        keys.f = false;
        const shot = ents.find(e => e.owner === vehicle && e.kind === (tank?'ptshell':'pshot'));
        if (!shot) throw Error('Missing vehicle projectile');
        if (!tank) exitRover(vehicle);
        const enemy = addEnt(new Fighter(x,groundY(x)-110,0,tank?'A':'C'));
        enemy.hp = 1;
        shot.x = enemy.x;
        shot.y = enemy.y;
        hit(shot,enemy);
        const wreck = ents.find(e => !e.dead && e.kind==='wreck' && e.salv);
        if (!wreck) throw Error('Missing falling fighter');
        for (let i=0;i<200 && !wreck.dead;i++) step();
        if (tank) exitRover(vehicle);
        const target = findBoard(x,groundY(x)-26,true);
        if (target?.e.type !== 'downed') throw Error('No aircraft to board');
        boardFrom(target);
        return [player.spec.id,player.hp,Math.round(player.spec.hp/2),target.e.tl,player instanceof Player];
      },tank);
      assert.deepEqual(result,[tank?'capA':'capC',result[2],result[2],1200,true]);
    }
    assert.deepEqual(errors, []);
    console.log('OK: offline startup, 5 viewports, hangar, controls, pause, audio lifecycle, items, records, restart');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode=1; });
