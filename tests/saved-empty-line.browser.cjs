// With Playwright installed: node --test tests/saved-empty-line.browser.cjs
const A=require('node:assert/strict'),path=require('node:path');
const {test}=require('node:test'),{chromium}=require('playwright');

test('a blank first line stays editable after saving a styled draft and reloading',async t=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 t.after(()=>browser.close());
 const dir=path.resolve(__dirname,'..'),origin='http://textivo.test';
 const page=await browser.newPage({serviceWorkers:'block',viewport:{width:390,height:844}});
 const errors=[],files=new Set(['/index.html','/js/app.js','/css/style.css','/assets/textivo-icon.svg','/manifest.json']);
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{
   const u=new URL(r.request().url());
   return u.origin===origin&&files.has(u.pathname)?r.fulfill({path:path.join(dir,u.pathname)}):r.abort();
 });
 await page.goto(origin+'/index.html');
 const lines=page.locator('#editor > .text-line');
 await lines.first().fill('');
 await page.locator('#addLine').click();
 await lines.last().fill('Салом, дӯст!');
 await page.keyboard.press('Home');
 await page.keyboard.press('Shift+End');
 await page.locator('[data-cmd=bold]').click();
 const styled=lines.last().locator('b,strong,[style*="font-weight"]').first();
 A.equal(await styled.textContent(),'Салом, дӯст!');
 A.equal(await styled.evaluate(el=>getComputedStyle(el).fontWeight),'700');
 await page.locator('#saveBtn').click();
 await page.reload();
 A.deepEqual(await lines.allTextContents(),['','Салом, дӯст!']);
 A.equal(await lines.first().evaluate(el=>el.isContentEditable),true);
 A.equal(await styled.textContent(),'Салом, дӯст!');
 A.equal(await styled.evaluate(el=>getComputedStyle(el).fontWeight),'700');
 await lines.first().click();
 await page.keyboard.insertText('Сатри аввал');
 A.deepEqual(await lines.allTextContents(),['Сатри аввал','Салом, дӯст!']);
 A.deepEqual(await page.locator('#previewText .text-line').allTextContents(),['Сатри аввал','Салом, дӯст!']);
 A.equal(await styled.evaluate(el=>getComputedStyle(el).fontWeight),'700');
 A.deepEqual(errors,[]);
});
