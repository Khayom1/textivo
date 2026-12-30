// Real Chromium: upgrade returning saves from the reviewed v16, v17, v18, v19 and v20 versions.
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {execFileSync} = require('node:child_process');
const {createServer} = require('node:http');
const {join} = require('node:path');
const {test} = require('node:test');
const {chromium} = require('playwright');

const root = join(__dirname, '..');
const upgrades=[
  {prior:'v16',commit:'f07c82d17d6065c5335311369d52b25d7f93225b',before:'tg',after:'es',saveLabel:'Guardar proyecto'},
  {prior:'v17',commit:'0d4c44ec43235c150e9850b0f690b842bcf54679',before:'es',after:'fr',saveLabel:'Enregistrer le projet'},
  {prior:'v18',commit:'546a90221b361c683529ccff5cec1cadaa4cf489',before:'fr',after:'pt-BR',saveLabel:'Salvar projeto'},
  {prior:'v19',commit:'269effad5e18bbbcc13f7ae74a9426b318ad4976',before:'pt-BR',after:'pt-BR',saveLabel:'Salvar projeto'},
  {prior:'v20',commit:'5037a86c55a02dd031a8cb52047b8be60498e6c0',before:'pt-BR',after:'pt-BR',saveLabel:'Salvar projeto'}
];
const assets = new Map([
  ['index.html','text/html'], ['js/app.js','text/javascript'],
  ['css/style.css','text/css'], ['sw.js','text/javascript'],
  ['manifest.json','application/json'], ['assets/textivo-icon.svg','image/svg+xml']
]);

for(const upgrade of upgrades)test('same-origin '+upgrade.prior+' save survives current activation and offline '+upgrade.after+' reload', {timeout: 60_000}, async () => {
  // CI already checks out full history. Pin the exact prior source; no network or copied fixture.
  const previous = new Map([...assets.keys()].map(path => [
    path, execFileSync('git',['show',upgrade.commit+':'+path],{cwd:root,maxBuffer:4*1024*1024})
  ]));
  assert(previous.get('sw.js').toString().includes('textivo-'+upgrade.prior));
  assert(previous.get('index.html').toString().includes('sw.js?v='+upgrade.prior.slice(1)));
  const currentVersion = readFileSync(join(root,'js/app.js'),'utf8').match(/window\.TEXTIVO_BUILD\s*=\s*"(v\d+)"/)?.[1];
  assert(currentVersion && currentVersion!==upgrade.prior);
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
      if(!names.includes('textivo-'+v) ||
        names.filter(k=>k.startsWith('textivo-')).length!==1) return false;
      const cache=await caches.open('textivo-'+v);
      const scope=new URL('./',location.href);
      const app=new URL('js/app.js?v='+v.slice(1),scope);
      const css=new URL('css/style.css?v='+v.slice(1),scope);
      const [script,style]=await Promise.all([cache.match(app),cache.match(css)]);
      return Boolean(script && style && (await script.text()).includes('window.TEXTIVO_BUILD = "'+v+'"'));
    },version);
    const state = async (version,language,text,size) => {
      assert.equal(await page.evaluate(()=>window.TEXTIVO_BUILD),version);
      assert.equal(await page.locator('html').getAttribute('lang'),language);
      assert.equal(await page.locator('#language').inputValue(),language);
      assert.equal(await page.locator('#editor .text-line').first().textContent(),text);
      assert.equal(await page.locator('#canvasPreset').inputValue(),'4:5');
      assert.equal(await page.locator('#size').inputValue(),size);
    };
    const saved=()=>page.evaluate(()=>({primary:localStorage.getItem('textivo-project-v13'),legacy:localStorage.getItem('textivo-project-v9')}));
    const legacy='дӯстон ñandú 中文 👩‍🎨 Cafe\u0301';

    await page.goto(home);
    await controlled(upgrade.prior);await cacheReady(upgrade.prior);
    await page.selectOption('#language',upgrade.before);
    await page.locator('#editor .text-line').first().fill(legacy);
    await page.selectOption('#canvasPreset','4:5');await page.fill('#size','48');
    await page.click('#saveBtn');
    const legacySave=await saved();assert(legacySave.primary);
    assert.equal(legacySave.primary,legacySave.legacy);
    assert.equal(JSON.parse(legacySave.primary).lang,upgrade.before);
    await page.reload();await controlled(upgrade.prior);
    await state(upgrade.prior,upgrade.before,legacy,'48');
    await context.setOffline(true);await page.reload();await controlled(upgrade.prior);
    await state(upgrade.prior,upgrade.before,legacy,'48');assert.deepEqual(await saved(),legacySave);
    await context.setOffline(false);
    // This is a returning browser, same origin/scope/context. No clear-storage or unregister.
    current=true;
    await page.reload();await controlled(currentVersion);await cacheReady(currentVersion);
    await state(currentVersion,upgrade.before,legacy,'48');
    assert.deepEqual(await saved(),legacySave,'online upgrade must not modify either saved project key');

    const edited=legacy+(upgrade.after==='es'?' — edición':upgrade.after==='pt-BR'?' — edição':' — édition');
    await page.selectOption('#language',upgrade.after);
    await page.locator('#editor .text-line').first().fill(edited);
    await page.fill('#size','64');await page.click('#saveBtn');
    const newSave=await saved();assert.equal(newSave.primary,newSave.legacy);
    assert.equal(JSON.parse(newSave.primary).lang,upgrade.after);
    assert.equal(JSON.parse(newSave.primary).settings.size,'64');
    assert.notEqual(newSave.primary,legacySave.primary);
    await context.setOffline(true);
    await page.reload();await controlled(currentVersion);await cacheReady(currentVersion);
    await state(currentVersion,upgrade.after,edited,'64');
    assert.deepEqual(await saved(),newSave,'offline reload retains both saved project keys');
    assert.equal(await page.locator('#saveBtn').textContent(),upgrade.saveLabel);
  } finally {
    await browser?.close();
    if(server.listening) await new Promise(resolve=>server.close(resolve));
  }
});
