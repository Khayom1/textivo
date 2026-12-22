// With Playwright installed: node --test tests/editor-keyboard.browser.cjs
const A=require('node:assert/strict'), path=require('node:path');
const {test}=require('node:test'), {chromium}=require('playwright');

test('narrow editor labels its lines and moves keyboard focus to added lines',async t=>{
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
t.after(()=>b.close());
const dir=path.resolve(__dirname,'..'),origin='http://textivo.test';
const p=await b.newPage({serviceWorkers:'block',viewport:{width:320,height:720},isMobile:true,hasTouch:true}), errors=[];
p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(3500);
const files=new Set(['/index.html','/js/app.js','/css/style.css','/assets/textivo-icon.svg','/manifest.json']);
await p.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===origin&&files.has(u.pathname)?r.fulfill({path:path.join(dir,u.pathname)}):r.abort();});
const langNames={en:'Text line',ru:'Строка текста',tg:'Сатри матн'};
for(const [lang,label] of Object.entries(langNames)){
 await p.goto(origin+'/index.html');
 await p.locator('#language').selectOption(lang);
 const editor=p.locator('#editor'), row=editor.getByRole('textbox',{name:label,exact:true}), add=p.locator('#addLine'), templates=p.locator('#applyTemplate');
 A.equal(await row.count(),1,'initial line must expose a localized textbox name');
 A.equal(await row.first().textContent(),'Create something amazing.');
 await templates.focus();await p.keyboard.press('Tab');
 A.equal(await row.first().evaluate(e=>e===document.activeElement),true);
 await p.keyboard.press('Tab');A.equal(await add.evaluate(e=>e===document.activeElement),true);
 await p.keyboard.press('Enter');A.equal(await row.count(),2);
 A.equal(await row.nth(1).evaluate(e=>e===document.activeElement),true);
 await p.keyboard.type('Second line');
 await p.keyboard.press('Enter');
 A.equal(await row.count(),3);A.equal(await row.nth(2).evaluate(e=>e===document.activeElement),true);
 await p.keyboard.type('Third line');
 A.deepEqual(await row.allTextContents(),['Create something amazing.','Second line','Third line']);
 A.equal(await p.locator('#previewText [role=textbox]').count(),0);
 await p.locator('#undoBtn').click();A.equal(await row.count(),3);A.equal(await row.nth(2).textContent(),'Third lin');
 await p.locator('#redoBtn').click();A.equal(await row.nth(2).textContent(),'Third line');
}
A.deepEqual(errors,[]);
});
