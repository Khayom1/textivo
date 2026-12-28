// Native DOM and viewport acceptance; run with reviewed pinned Playwright runtime.
const {test,before,after}=require('node:test'),assert=require('node:assert/strict'),{join}=require('node:path'),{chromium}=require('playwright');
let browser;
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})});
after(async()=>browser?.close());
const cases=[
 ['en','Text workspace','Language','Bold','Square · 1:1','↶ Undo'],
 ['ru','Рабочая область','Язык','Полужирный','Квадрат · 1:1','↶ Отменить'],
 ['tg','Муҳаррири матн','Забон','Ғафс','Мураббаъ · 1:1','↶ Баргардон'],
 ['es','Espacio de trabajo de texto','Idioma','Negrita','Cuadrado · 1:1','↶ Deshacer'],
 ['fr','Espace de travail du texte','Langue','Gras','Carré · 1:1','↶ Annuler'],
 ["pt-BR", "Área de trabalho de texto", "Idioma", "Negrito", "Quadrado · 1:1", "↶ Desfazer"]
];
for(const width of [320,1024])test('localized studio at '+width+' px, controls and authored text survive switching',async t=>{
 const page=await browser.newPage({offline:true,serviceWorkers:'block',viewport:{width,height:844}});
 t.after(()=>page.close());
 const files=new Set(['/index.html','/js/app.js','/css/style.css','/assets/textivo-icon.svg']);
 await page.route('**/*',route=>{const p=new URL(route.request().url()).pathname;return files.has(p)?route.fulfill({path:join(__dirname,'..',p)}):route.abort()});
 await page.goto('http://127.0.0.1:3100/index.html');
 await page.locator('#editor .text-line').first().fill('дӯстон ñandú 中文 👩‍🎨');
 await page.selectOption('#canvasPreset','1:1');await page.fill('#size','48');
 const state=()=>page.evaluate(()=>({editor:document.getElementById('editor').innerHTML,preview:document.getElementById('previewText').innerHTML,size:document.getElementById('size').value,format:document.getElementById('canvasPreset').value}));
 const before=await state();
 for(const [locale,title,language,bold,square,undo] of cases){
  await page.selectOption('#language',locale);
  assert.equal(await page.locator('html').getAttribute('lang'),locale);
  assert.equal(await page.locator('#workspaceTitle').textContent(),title);
  assert.equal(await page.getByRole('combobox',{name:language,exact:true}).count(),1);
  assert.equal(await page.getByRole('button',{name:bold,exact:true}).count(),1);
  assert.equal(await page.getByRole('button',{name:undo,exact:true}).count(),1);
  assert.equal(await page.locator('#canvasPreset option[value="1:1"]').textContent(),square);
  assert.deepEqual(await state(),before);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
 }
 await page.locator('#language').focus();await page.keyboard.press('Tab');
 assert.equal(await page.evaluate(()=>document.activeElement.id),'saveBtn');
});
