// With Playwright installed: node --test tests/text-replace.browser.cjs
const A=require('node:assert/strict'), path=require('node:path');
const {test}=require('node:test'), {chromium}=require('playwright');

test('find and replace reports actual edits in all three languages',async t=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 t.after(()=>browser.close());
 const dir=path.resolve(__dirname,'..');
 const p=await browser.newPage({serviceWorkers:'block'}), issues=[];
 p.on('pageerror',e=>issues.push(e.message));
 const files=new Set(['/index.html','/js/app.js','/css/style.css','/assets/textivo-icon.svg']);
 await p.route('**/*',r=>{
  const u=new URL(r.request().url());
  return u.origin==='http://textivo.test'&&files.has(u.pathname)?r.fulfill({path:path.join(dir,u.pathname)}):r.abort();
 });
 const labels={
 en:['Enter text to find.','No match found.','No changes were needed.','Replaced one match.'],
 ru:['Введите текст для поиска.','Совпадений не найдено.','Изменения не требуются.','Одно совпадение заменено.'],
 tg:['Аввал матни ҷустуҷӯшавандаро навис.','Ягон мувофиқат ёфт нашуд.','Тағйирот лозим набуд.','Як мувофиқат иваз шуд.']
 };
 for(const [lang,msg] of Object.entries(labels)){
  await p.goto('http://textivo.test/index.html');await p.locator('#language').selectOption(lang);
  const row=p.locator('#editor .text-line').first(), find=p.locator('#findText'), replace=p.locator('#replaceText'), status=p.locator('#textToolsStatus');
  const click=id=>p.locator('#'+id).click();
  await row.fill('Салом САЛОМ');await click('replaceNextBtn');
  A.equal(await status.textContent(),msg[0]);A.equal(await find.evaluate(e=>e===document.activeElement),true);
  await find.fill('саломати');await replace.fill('Ташаккур');await click('replaceAllBtn');
  A.equal(await status.textContent(),msg[1]);A.equal(await row.textContent(),'Салом САЛОМ');
  await find.fill('Салом');await replace.fill('Салом');await click('replaceNextBtn');
  A.equal(await status.textContent(),msg[2],'exact first match must not claim a change or skip to next match');A.equal(await row.textContent(),'Салом САЛОМ');
  await click('replaceAllBtn');
  A.equal(await status.textContent(),msg[3]);A.equal(await row.textContent(),'Салом Салом');
  await click('replaceAllBtn');
  A.equal(await status.textContent(),msg[2]);A.equal(await row.textContent(),'Салом Салом');
  await click('undoBtn');A.equal(await row.textContent(),'Салом САЛОМ');
  await click('redoBtn');A.equal(await row.textContent(),'Салом Салом');
  await replace.fill('Ташаккур');await click('replaceNextBtn');
  A.equal(await status.textContent(),msg[3]);A.equal(await row.textContent(),'Ташаккур Салом');
  await find.fill('Ташаккур');await replace.fill('');await click('replaceAllBtn');
  A.equal(await status.textContent(),msg[3]);A.equal(await row.textContent(),' Салом');
 }
 A.deepEqual(issues,[]);
});
