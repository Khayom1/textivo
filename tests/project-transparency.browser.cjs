// With Playwright installed: node --test tests/project-transparency.browser.cjs
const A=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs/promises');
const {test}=require('node:test'),{chromium}=require('playwright');

test('Project JSON restores canvas ratio and transparency in a fresh offline editor',async t=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 t.after(()=>browser.close());
 const dir=path.resolve(__dirname,'..'),origin='http://textivo.test';
 const assets=new Set(['/index.html','/js/app.js','/css/style.css','/assets/textivo-icon.svg','/manifest.json']);
 const open=async()=>{
  const context=await browser.newContext({offline:true,acceptDownloads:true,serviceWorkers:'block',viewport:{width:390,height:844}});
  const page=await context.newPage(),errors=[];
  await page.route('**/*',r=>{
   const u=new URL(r.request().url());
   return u.origin===origin&&assets.has(u.pathname)?r.fulfill({path:path.join(dir,u.pathname)}):r.abort();
  });
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/index.html');
  return {page,errors};
 };
 const source=await open();
 await source.page.locator('#editor .text-line').first().fill('Манзараи шаффоф');
 await source.page.locator('#canvasPreset').selectOption('4:5');
 await source.page.locator('#canvasBg').fill('#123456');
 await source.page.locator('#transparentBg').check();
 const event=source.page.waitForEvent('download');
 await source.page.locator('#projectJsonBtn').click();
 const file=await event;
 const buffer=await fs.readFile(await file.path()), project=JSON.parse(buffer.toString());
 A.equal(project.settings.canvasPreset,'4:5');
 A.equal(project.content.transparentBackground,true);
 A.equal(project.content.background,'#123456');
 const target=await open(), p=target.page;
 A.equal(await p.locator('#transparentBg').isChecked(),false);
 A.notEqual(await p.locator('#canvasPreset').inputValue(),'4:5');
 p.on('dialog',d=>d.accept());
 await p.locator('#projectImportFile').setInputFiles({name:'textivo-project.json',mimeType:'application/json',buffer});
 await p.waitForFunction(()=>document.querySelector('#editor .text-line').textContent==='Манзараи шаффоф');
 A.equal(await p.locator('#transparentBg').isChecked(),true);
 A.equal(await p.locator('#canvasPreset').inputValue(),'4:5');
 await p.waitForFunction(()=>getComputedStyle(document.querySelector('#preview')).aspectRatio==='4 / 5');
 await p.waitForFunction(()=>getComputedStyle(document.querySelector('#preview')).backgroundColor==='rgba(0, 0, 0, 0)');
 await p.locator('#transparentBg').uncheck();
 await p.waitForFunction(()=>getComputedStyle(document.querySelector('#preview')).backgroundColor==='rgb(18, 52, 86)');
 A.deepEqual(source.errors,[]); A.deepEqual(target.errors,[]);
});
