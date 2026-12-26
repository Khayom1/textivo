// Real Chromium: upgrade a returning user's same-origin v16 save to v17.
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {execFileSync} = require('node:child_process');
const {createServer} = require('node:http');
const {join} = require('node:path');
const {test} = require('node:test');
const {chromium} = require('playwright');

const root = join(__dirname, '..');
const v16 = 'f07c82d17d6065c5335311369d52b25d7f93225b';
const assets = new Map([
  ['index.html','text/html'], ['js/app.js','text/javascript'],
  ['css/style.css','text/css'], ['sw.js','text/javascript'],
  ['manifest.json','application/json'], ['assets/textivo-icon.svg','image/svg+xml']
]);

test('same-origin v16 save survives current activation and an offline Spanish reload', {timeout: 60_000}, async () => {
  // CI already checks out full history. Pin the exact prior source; no network or copied fixture.
  const previous = new Map([...assets.keys()].map(path => [
    path, execFileSync('git',['show',v16+':'+path],{cwd:root,maxBuffer:4*1024*1024})
  ]));
  assert.match(previous.get('sw.js').toString(), /textivo-v16/);
  assert.match(previous.get('index.html').toString(), /sw\.js\?v=16/);
  const currentVersion = readFileSync(join(root,'js/app.js'),'utf8').match(/window\.TEXTIVO_BUILD\s*=\s*"(v\d+)"/)?.[1];
  assert(currentVersion && currentVersion!=='v16');
  let current = false;
  const server = createServer((request,response) => {
    const url = new URL(request.url,'http://fixture.test');
    const path = url.pathname === '/textivo/' ? 'index.html' : url.pathname.slice('/textivo/'.length);
    if (!url.pathname.startsWith('/textivo/') || !assets.has(path)) {
      response.writeHead(404);response.end();return;
    }
    response.writeHead(200,{'Content-Type':assets.get(path),'Cache-Control':'no-store'});
    response.end(current ? readFileSync(join(root,path)) : previous.get(path));
  });
  let browser;
  try {
    await new Promise((resolve,reject) => {server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
    const origin = 'http://127.0.0.1:'+server.address().port;
    browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
    const context = await browser.newContext({serviceWorkers:'allow',viewport:{width:390,height:844}});
    const page = await context.newPage();
    page.setDefaultTimeout(15_000);
    const home=origin+'/textivo/';
    const controlled = async version => page.waitForFunction(v => {
      const controller=navigator.serviceWorker.controller;
      return window.TEXTIVO_BUILD===v &&
        controller && new URL(controller.scriptURL).searchParams.get('v')===v.slice(1);
    },version);
    const cacheReady = async version => page.waitForFunction(async v => {
      const names=await caches.keys();
      return names.includes('textivo-'+v) &&
        names.filter(k=>k.startsWith('textivo-')).length===1;
    },version);
    const state = async (version,language,text,size) => {
      assert.equal(await page.evaluate(()=>window.TEXTIVO_BUILD),version);
      assert.equal(await page.locator('html').getAttribute('lang'),language);
      assert.equal(await page.locator('#language').inputValue(),language);
      assert.equal(await page.locator('#editor .text-line').first().textContent(),text);
      assert.equal(await page.locator('#canvasPreset').inputValue(),'4:5');
      assert.equal(await page.locator('#size').inputValue(),size);
    };
    const saved=()=>page.evaluate(()=>localStorage.getItem('textivo-project-v13'));
    const legacy='дӯстон ñandú 中文 👩‍🎨 Cafe\u0301';

    await page.goto(home);
    await controlled('v16');await cacheReady('v16');
    await page.selectOption('#language','tg');
    await page.locator('#editor .text-line').first().fill(legacy);
    await page.selectOption('#canvasPreset','4:5');await page.fill('#size','48');
    await page.click('#saveBtn');
    const legacySave=await saved();assert(legacySave);
    assert.equal(JSON.parse(legacySave).lang,'tg');
    await page.reload();await controlled('v16');
    await state('v16','tg',legacy,'48');
    // This is a returning browser, same origin/scope/context. No clear-storage or unregister.
    current=true;
    await page.reload();await controlled(currentVersion);await cacheReady(currentVersion);
    await state(currentVersion,'tg',legacy,'48');
    assert.equal(await saved(),legacySave,'online upgrade must not modify the saved project');

    const spanish=legacy+' — edición';
    await page.selectOption('#language','es');
    await page.locator('#editor .text-line').first().fill(spanish);
    await page.fill('#size','64');await page.click('#saveBtn');
    const newSave=await saved();assert.equal(JSON.parse(newSave).lang,'es');
    assert.equal(JSON.parse(newSave).settings.size,'64');
    assert.notEqual(newSave,legacySave);
    await context.setOffline(true);
    await page.reload();await controlled(currentVersion);await cacheReady(currentVersion);
    await state(currentVersion,'es',spanish,'64');
    assert.equal(await saved(),newSave,'offline reload retains the new saved project');
    assert.equal(await page.locator('#saveBtn').textContent(),'Guardar proyecto');
  } finally {
    await browser?.close();
    if(server.listening) await new Promise(resolve=>server.close(resolve));
  }
});
