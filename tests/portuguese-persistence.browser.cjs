// Native DOM, real localStorage, real download and File import. Run on the candidate in hosted CI.
const {test,before,after}=require('node:test'),assert=require('node:assert/strict'),{join}=require('node:path'),fs=require('node:fs/promises'),{chromium}=require('playwright');
let browser;
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})});
after(async()=>browser?.close());
test('Brazilian Portuguese Save/reload and downloaded JSON round trip; locale fallback and sort',async t=>{
 const page=await browser.newPage({serviceWorkers:'block',acceptDownloads:true,viewport:{width:320,height:844}});
 t.after(()=>page.close());
 const files=new Set(['/index.html','/js/app.js','/css/style.css','/assets/textivo-icon.svg']);
 await page.route('**/*',route=>{const p=new URL(route.request().url()).pathname;return files.has(p)?route.fulfill({path:join(__dirname,'..',p)}):route.abort()});
 await page.goto('http://127.0.0.1:3100/index.html');
 const authored='дӯстон ñandú 中文 👩‍🎨 Cafe\u0301 ação ac\u0327a\u0303o';
 await page.locator('#editor .text-line').first().fill(authored);await page.selectOption('#language','pt-BR');await page.selectOption('#canvasPreset','4:5');await page.fill('#size','48');
 await page.click('#saveBtn');await page.reload();
 assert.equal(await page.locator('#language').inputValue(),'pt-BR');assert.equal(await page.locator('html').getAttribute('lang'),'pt-BR');assert.equal(await page.locator('#editor .text-line').first().textContent(),authored);assert.equal(await page.locator('#canvasPreset').inputValue(),'4:5');assert.equal(await page.locator('#size').inputValue(),'48');
 const downloading=page.waitForEvent('download');await page.click('#projectJsonBtn');const downloaded=await downloading;
 assert.equal(downloaded.suggestedFilename(),'textivo-project.json');const json=JSON.parse(await fs.readFile(await downloaded.path(),'utf8'));assert.equal(json.language,'pt-BR');assert.equal(json.schemaVersion,2);
 const saved=await page.evaluate(()=>localStorage.getItem('textivo-project-v13'));
 page.on('dialog',d=>d.accept());
 await page.selectOption('#language','en');await page.locator('#editor .text-line').first().fill('temporary');
 const load=async j=>{await page.locator('#projectImportFile').setInputFiles({name:'project.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(j))});await page.waitForFunction(()=>document.getElementById('projectImportFile').value==='')};
 await load(json);await page.waitForFunction(()=>document.documentElement.lang==='pt-BR');assert.equal(await page.locator('#editor .text-line').first().textContent(),authored);
 for(const value of [undefined,null,'pt-br','PT-BR','__proto__',['pt-BR'],42]){
  await page.selectOption('#language','pt-BR');await load({...json,language:value});await page.waitForFunction(()=>document.documentElement.lang==='en');assert.equal(await page.locator('#editor .text-line').first().textContent(),authored);
 }
 assert.equal(await page.evaluate(()=>localStorage.getItem('textivo-project-v13')),saved);
 await load({...json,content:{...json.content,html:['zebra','ação','café','maçã'].map(x=>'<div class="text-line">'+x+'</div>').join('')}});
 await page.waitForFunction(()=>document.querySelectorAll('#editor .text-line').length===4);
 await page.click('#sortLinesBtn');assert.deepEqual(await page.locator('#editor .text-line').allTextContents(),['ação','café','maçã','zebra']);
});
