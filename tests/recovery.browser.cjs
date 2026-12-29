const {test}=require('node:test'),A=require('node:assert/strict'),{join}=require('node:path'),{chromium}=require('playwright');
const primary='textivo-project-v13',legacy='textivo-project-v9';
const older=JSON.stringify({html:'<div class="text-line">дӯстон</div>',lang:'tg',settings:{canvasPreset:'9:16',size:'48'}});
test('explicit startup recovery and overwrite confirmation preserve synthetic original bytes',async t=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});t.after(()=>browser.close());
 const pt=JSON.stringify({html:'<div class="text-line">ação Café дӯстон</div>',lang:'pt-BR',settings:{canvasPreset:'4:5',size:'48'}});
 const scenarios=[
  {raw:JSON.stringify({html:'<div class="text-line">Newest</div>',schemaVersion:2}),text:'Newest',decisions:[],healthy:true},
  {raw:null,text:'дӯстон',decisions:[],healthy:true},
  {raw:'{bad',text:'дӯстон',decisions:[true,false,true],acceptSave:true},
  {raw:'{bad',old:pt,text:'ação Café дӯстон',lang:'pt-BR',decisions:[true,false,true],acceptSave:true},
  {raw:'{}',text:'Create something amazing.',decisions:[false,false]},
  {raw:'null',old:'[]',text:'Create something amazing.',decisions:[true,false],alert:true},
  {raw:JSON.stringify({schemaVersion:3,html:'future'}),text:'Create something amazing.',decisions:[true,false],alert:true}
 ];
 for(const s of scenarios){
  const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:320,height:844}});t.after(()=>ctx.close());
  await ctx.addInitScript(({primary,legacy,raw,old})=>{if(raw!==null)localStorage.setItem(primary,raw);localStorage.setItem(legacy,old);window.fixtureWrites=[];const save=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(this===localStorage)window.fixtureWrites.push(k);return save.call(this,k,v)}},{primary,legacy,raw:s.raw,old:s.old??older});
  const page=await ctx.newPage(),messages=[],decisions=s.decisions.slice();
  page.on('dialog',d=>{messages.push([d.type(),d.message()]);return decisions.shift()?d.accept():d.dismiss()});
  const files=new Set(['/index.html','/js/app.js','/css/style.css','/assets/textivo-icon.svg']);
  await page.route('**/*',route=>{const p=new URL(route.request().url()).pathname;return files.has(p)?route.fulfill({path:join(__dirname,'..',p)}):route.abort()});
  await page.goto('http://127.0.0.1:3100/index.html');
  await page.waitForFunction(()=>document.querySelector('#projectJsonBtn'));
  A.equal(await page.locator('#editor .text-line').first().textContent(),s.text);
  const snapshot=()=>page.evaluate(([a,b])=>[localStorage.getItem(a),localStorage.getItem(b)],[primary,legacy]);
  A.deepEqual(await snapshot(),[s.raw,s.old??older]);A.deepEqual(await page.evaluate(()=>window.fixtureWrites),[]);
  if(s.lang){A.equal(await page.locator('#language').inputValue(),s.lang);A.equal(await page.locator('html').getAttribute('lang'),s.lang);A.match(messages[0][1],/cópia anterior.*desatualizada/)}
  if(s.healthy){A.equal(messages.length,0);continue}
  if(s.alert)A.equal(messages[0][0],'alert');else A.equal(messages[0][0],'confirm');
  await page.click('#saveBtn');A.deepEqual(await snapshot(),[s.raw,s.old??older]);A.deepEqual(await page.evaluate(()=>window.fixtureWrites),[]);
  if(s.acceptSave){await page.click('#saveBtn');const [a,b]=await snapshot();A.equal(a,b);A.match(JSON.parse(a).html,/дӯстон/);A.deepEqual(await page.evaluate(()=>window.fixtureWrites),[primary,legacy]);if(s.lang){A.equal(JSON.parse(a).lang,s.lang);A.match(messages[1][1],/Substituir as cópias salvas/)}const count=messages.length;await page.click('#saveBtn');A.equal(messages.length,count)}
 }
});

test('save failure and future project import preserve displayed work and explicit retry', async t=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});t.after(()=>browser.close());
 const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:320,height:844}});t.after(()=>ctx.close());
 await ctx.addInitScript(()=>{
  window.failSaveKey=null;window.fixtureWrites=[];
  const save=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){if(this===localStorage){window.fixtureWrites.push(k);if(k===window.failSaveKey)throw new DOMException('synthetic blocked','QuotaExceededError')}return save.call(this,k,v)};
 });
 const page=await ctx.newPage(),messages=[];
 page.on('dialog',d=>{messages.push([d.type(),d.message()]);return d.dismiss()});
 const files=new Set(['/index.html','/js/app.js','/css/style.css','/assets/textivo-icon.svg']);
 await page.route('**/*',route=>{const p=new URL(route.request().url()).pathname;return files.has(p)?route.fulfill({path:join(__dirname,'..',p)}):route.abort()});
 await page.goto('http://127.0.0.1:3100/index.html');await page.waitForSelector('#projectJsonBtn');
 await page.selectOption('#language','pt-BR');
 const line=page.locator('#editor .text-line').first();await line.fill('Old project');await page.click('#saveBtn');
 const saved=()=>page.evaluate(([a,b])=>[localStorage.getItem(a),localStorage.getItem(b)],[primary,legacy]);
 const old=await saved();A.equal(old[0],old[1]);A.match(await page.locator('#saveBtn').textContent(),/Salvo/);
 await line.fill('ação дӯстон 🙂');await page.evaluate(k=>{window.failSaveKey=k},primary);
 await page.click('#saveBtn');A.deepEqual(await saved(),old);A.match(await page.locator('#saveBtn').textContent(),/Falha ao salvar/);A.match(messages.at(-1)[1],/JSON/);
 await page.selectOption('#language','fr');A.match(await page.locator('#saveBtn').textContent(),/Échec/);
 await page.evaluate(k=>{window.failSaveKey=k},legacy);await page.click('#saveBtn');
 const partial=await saved();A.notEqual(partial[0],old[0]);A.equal(partial[1],old[1]);A.equal(await line.textContent(),'ação дӯстон 🙂');
 await page.evaluate(()=>{window.failSaveKey=null});await page.click('#saveBtn');const final=await saved();A.equal(final[0],final[1]);A.match(await page.locator('#saveBtn').textContent(),/Enregistré/);
 const count=messages.length;
 await page.locator('#projectImportFile').setInputFiles({name:'future.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'textivo-project',schemaVersion:999,content:{html:'<div>Future</div>'},settings:{size:64}}))});
 await page.waitForFunction(()=>document.querySelector('#projectImportFile').value==='');
 A.equal(messages.length,count+1);A.equal(messages.at(-1)[0],'alert');A.match(messages.at(-1)[1],/format plus récent/i);
 A.equal(await line.textContent(),'ação дӯстон 🙂');A.deepEqual(await saved(),final);
});
