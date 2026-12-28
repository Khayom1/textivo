// Run with Playwright installed: node --test tests/portable.browser.cjs
const assert = require('node:assert/strict');
const {readFile} = require('node:fs/promises');
const {join} = require('node:path');
const {test, before, after} = require('node:test');
const {chromium} = require('playwright');

const mobile = {offline: true, serviceWorkers: 'block', isMobile: true, hasTouch: true, viewport: {width: 390, height: 844}};
let browser;
before(async () => { browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH}); });
after(async () => browser?.close());

async function openEditor(t) {
  const page = await browser.newPage(mobile);
  t.after(() => page.close());
  const files = new Set(['/index.html', '/js/app.js', '/css/style.css', '/assets/textivo-icon.svg']);
  await page.route('**/*', route => {
    const {pathname} = new URL(route.request().url());
    return files.has(pathname) ? route.fulfill({path: join(__dirname, '..', pathname)}) : route.abort();
  });
  await page.goto('http://127.0.0.1:3100/index.html');
  return page;
}

async function download(page, button) {
  const event = page.waitForEvent('download');
  await page.tap(button);
  return readFile(await (await event).path());
}

async function importFile(page, buffer, confirm = true) {
  const dialogs = [];
  const handle = dialog => {
    dialogs.push([dialog.type(), dialog.message()]);
    return dialog.type() === 'confirm' && !confirm ? dialog.dismiss() : dialog.accept();
  };
  page.on('dialog', handle);
  await page.setInputFiles('#projectImportFile', {name: 'project.json', mimeType: 'application/json', buffer});
  await page.waitForFunction(() => !document.getElementById('projectImportFile').value);
  page.off('dialog', handle);
  return dialogs;
}

function workspace(page) {
  return page.evaluate(() => ({
    editor: document.getElementById('editor').innerHTML,
    preview: document.getElementById('preview').outerHTML,
    language: document.documentElement.lang,
    controls: [...document.querySelectorAll('select, input:not([type=file])')].map(el => [el.value, el.checked]),
    saved: {...localStorage}
  }));
}

test('invalid projects cannot replace unsaved edits, settings, history or the local save', async t => {
  const page = await openEditor(t);
  await page.selectOption('#language', 'tg');
  await page.selectOption('#canvasPreset', '9:16');
  await page.fill('#editor .text-line', 'Сабт');
  await page.tap('#saveBtn');
  await page.fill('#editor .text-line', 'Тағйироти нав');
  const before = await workspace(page);
  const project = (html, settings = {}) => Buffer.from(JSON.stringify({
    format: 'textivo-project', schemaVersion: 2, content: {html}, settings
  }));
  for (const buffer of [project(''), project('Салом'), project('<div>А</div>Б'),
    project('<div>B</div>', []), project('<div>B</div>', {size: {}}), Buffer.from('{')]) {
    const dialogs = await importFile(page, buffer);
    assert.deepEqual(await workspace(page), before);
    assert.deepEqual(dialogs.map(([type]) => type), ['alert']);
    assert.match(dialogs[0][1], /лоиҳа/i);
  }
  await page.tap('#undoBtn');
  assert.equal(await page.innerText('#editor'), 'Сабт');
  await page.tap('#redoBtn');
  assert.equal(await page.innerText('#editor'), 'Тағйироти нав');
});

test('the 2 MB boundary, cancellation and a saved JSON round trip preserve editable lines', async t => {
  const page = await openEditor(t);
  await page.selectOption('#language', 'ru');
  await page.selectOption('#canvasPreset', '4:5');
  await page.fill('#editor .text-line', 'ҒӢҚӮҲҶ Мир Hello');
  await page.tap('#addLine');
  const file = await download(page, '#projectJsonBtn');
  const exact = Buffer.alloc(2_000_000, ' ');
  file.copy(exact);
  await page.selectOption('#language', 'en');
  await page.selectOption('#canvasPreset', '1:1');
  await page.locator('#editor .text-line').first().fill('New draft');
  const draft = await workspace(page);
  const oversized = await importFile(page, Buffer.concat([exact, Buffer.from(' ')]));
  assert.deepEqual(oversized.map(([type]) => type), ['alert']);
  assert.match(oversized[0][1], /2 MB/);
  assert.deepEqual(await workspace(page), draft);
  const cancelled = await importFile(page, file, false);
  assert.deepEqual(cancelled.map(([type]) => type), ['confirm']);
  assert.deepEqual(await workspace(page), draft);
  const accepted = await importFile(page, exact);
  assert.deepEqual(accepted.map(([type]) => type), ['confirm', 'alert']);
  const check = async () => {
    assert.deepEqual(await page.locator('#editor > .text-line[contenteditable=true]').allTextContents(), ['ҒӢҚӮҲҶ Мир Hello', '']);
    assert.equal(await page.inputValue('#language'), 'ru');
    assert.equal(await page.inputValue('#canvasPreset'), '4:5');
  };
  await check();
  await page.tap('#saveBtn');
  await page.reload();
  await check();
});

test('a backup styled with Select all keeps every line and its formatting', async t => {
  const page = await openEditor(t);
  await page.fill('#editor .text-line', 'Салом');
  await page.tap('#addLine');
  await page.locator('#editor .text-line').last().fill('Мир');
  await page.fill('#color', '#008800');
  await page.tap('#selectAll');
  await page.tap('#applyStyle');
  const file = await download(page, '#projectJsonBtn');
  await page.reload();
  const dialogs = await importFile(page, file);
  assert.deepEqual(dialogs.map(([type]) => type), ['confirm', 'alert']);
  assert.deepEqual(await page.locator('#editor div.text-line').allTextContents(), ['Салом', 'Мир']);
  assert.equal(await page.locator('#editor div.text-line').last().evaluate(el => el.isContentEditable && getComputedStyle(el).color), 'rgb(0, 136, 0)');
});

async function standalone(t, page, button, filename, contentType) {
  const body = await download(page, button);
  const offline = await browser.newPage(mobile);
  t.after(() => offline.close());
  const errors = [];
  offline.on('pageerror', error => errors.push(error.message));
  const url = 'http://127.0.0.1:3101/' + filename;
  const unexpected = [];
  await offline.route('**/*', route => {
    if (route.request().url() === url) return route.fulfill({body, contentType});
    unexpected.push(route.request().url());
    return route.abort();
  });
  t.after(() => assert.deepEqual(unexpected, []));
  await offline.goto(url);
  assert.deepEqual(errors, []);
  t.after(() => assert.deepEqual(errors, []));
  return offline;
}

const playerLocales = [
  ['en','Textivo — Animated Export','Play animation','Stop','Ready','Line','Stopped','Animation finished','No text to animate'],
  ['ru','Textivo — Экспорт анимации','Воспроизвести анимацию','Остановить','Готово','Строка','Остановлено','Анимация завершена','Нет текста для анимации'],
  ['tg','Textivo — Экспорти аниматсия','Аниматсияро оғоз кунед','Қатъ кунед','Омода','Сатр','Қатъ шуд','Аниматсия анҷом ёфт','Матне барои аниматсия нест'],
  ['es','Textivo — Exportación animada','Reproducir animación','Detener','Listo','Línea','Detenido','Animación finalizada','No hay texto para animar'],
  ['fr','Textivo — Exportation animée','Lancer l’animation','Arrêter','Prêt','Ligne','Arrêté','Animation terminée','Aucun texte à animer'],
 ["pt-BR", "Textivo — Exportação animada", "Reproduzir animação", "Parar", "Pronto", "Linha", "Parado", "Animação concluída", "Nenhum texto para animar"]
];
for (const [lang,title,play,stop,ready,line,stopped,finished,empty] of playerLocales) {
test(`standalone animated HTML uses ${lang} controls and replays both lines after Stop`, async t => {
  const page = await openEditor(t);
  await page.selectOption('#language', lang);
  const lines = ['ҒӢ', 'И\u0304🇹🇯'];
  await page.fill('#editor .text-line', lines[0]);
  await page.tap('#addLine');
  await page.locator('#editor .text-line').last().fill(lines[1]);
  await page.selectOption('#loopMode', 'type');
  await page.selectOption('#animateBy', 'character');
  await page.selectOption('#entranceEffect', 'zoom');
  await page.evaluate(() => {
    document.getElementById('unitDuration').value = 100;
    document.getElementById('unitDelay').value = 0;
    document.getElementById('linePause').value = 0;
    const row = document.getElementById('editor').lastElementChild;
    row.innerHTML = '<b>И</b>\u0304🇹🇯';
    row.dispatchEvent(new Event('input', {bubbles: true}));
  });
  const offline = await standalone(t, page, '#portableHtmlBtn', 'animated.html', 'text/html');
  assert.deepEqual(await offline.locator('#stage > .text-line').allTextContents(), lines);
  assert.equal(await offline.locator('html').getAttribute('lang'),lang);
  assert.equal(await offline.title(),title);
  assert.equal(await offline.getByRole('button',{name:play,exact:true}).count(),1);
  assert.equal(await offline.getByRole('button',{name:stop,exact:true}).count(),1);
  assert.ok((await offline.getByRole('status').textContent()).startsWith(ready));
  await offline.getByRole('button',{name:play,exact:true}).click();
  assert.ok((await offline.getByRole('status').textContent()).startsWith(line+' '));
  await offline.getByRole('button',{name:stop,exact:true}).click();
  assert.equal(await offline.textContent('#status'),stopped);
  await offline.getByRole('button',{name:play,exact:true}).click();
  await offline.waitForFunction(expected => document.getElementById('status').textContent === expected, finished, {timeout: 5000});
  const units = offline.locator('#stage > .unit');
  assert.deepEqual(await units.allTextContents(), ['Ғ', 'Ӣ', 'И\u0304', '🇹🇯']);
  assert.equal(await units.nth(2).evaluate(el => getComputedStyle(el).fontWeight), '700');
  const rows=page.locator('#editor .text-line');
  for (const row of await rows.all()) await row.fill('');
  const blank = await standalone(t,page,'#portableHtmlBtn','empty.html','text/html');
  await blank.getByRole('button',{name:play,exact:true}).click();
  assert.equal(await blank.getByRole('status').textContent(),empty);
});
}

test('HTML, SVG and PNG use preview typography and color instead of editor styles', async t => {
  const page = await openEditor(t);
  await page.fill('#editor .text-line', 'ҒӢҚӮҲҶ Мир Hello');
  await page.selectOption('#language', 'ru');
  assert.match(await page.innerText('#textStats'), /^Символов/);
  await page.selectOption('#font', 'Georgia');
  await page.selectOption('#weight', '700');
  await page.fill('#size', '36');
  await page.fill('#defaultColor', '#00ff00');
  const style = el => {
    const css = getComputedStyle(el);
    return [css.fontFamily, css.fontSize, css.fontWeight, el.localName === 'tspan' ? css.fill : css.color];
  };
  const preview = await page.locator('#previewText > div').evaluate(style);
  assert.deepEqual(preview, ['Georgia', '36px', '700', 'rgb(0, 255, 0)']);
  const html = await standalone(t, page, '#htmlBtn', 'design.html', 'text/html');
  assert.deepEqual(await html.locator('main > div').evaluate(style), preview);
  const svg = await standalone(t, page, '#svgBtn', 'design.svg', 'image/svg+xml');
  assert.deepEqual(await svg.locator('tspan').first().evaluate(style), preview);
  const png = await standalone(t, page, '#pngBtn', 'design.png', 'image/png');
  const hasGreen = await png.evaluate(async () => {
    const image = document.images[0];
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0);
    const {data} = ctx.getImageData(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] === 0 && data[i + 1] === 255 && data[i + 2] === 0) return true;
    }
    return false;
  });
  assert.equal(hasGreen, true);
});

test('mobile editor and import controls fit the viewport in each language', async t => {
  const page = await openEditor(t);
  for (const width of [320, 390, 430, 600]) {
    await page.setViewportSize({width, height: 844});
    for (const language of ['en', 'ru', 'tg', 'es', 'fr', 'pt-BR']) {
      await page.selectOption('#language', language);
      const actual = await page.evaluate(() => document.documentElement.scrollWidth);
      assert.ok(actual <= width, language + ' layout is ' + actual + 'px wide at ' + width + 'px');
      const button = await page.locator('#projectImportBtn').boundingBox();
      assert.ok(button.x >= 0 && button.x + button.width <= width);
    }
  }
});

const staticLocales = [
 ['en','Textivo Export','Created with Textivo'],['ru','Экспорт Textivo','Создано в Textivo'],
 ['tg','Экспорти Textivo','Бо Textivo сохта шудааст'],['es','Exportación de Textivo','Creado con Textivo'],['fr','Exportation Textivo','Créé avec Textivo'],["pt-BR", "Exportação do Textivo", "Criado com Textivo"]
];
for(const [lang,title,credit] of staticLocales)test('standalone static HTML locale '+lang, async t=>{
 const page=await openEditor(t);
 const authored='ñandú дӯстон 中文 👩‍🎨 Cafe\u0301';
 await page.fill('#editor .text-line',authored);await page.selectOption('#language',lang);
 const offline=await standalone(t,page,'#htmlBtn','static.html','text/html');
 assert.equal(await offline.locator('html').getAttribute('lang'),lang);
 assert.equal(await offline.title(),title);
 assert.equal(await offline.locator('main .text-line').textContent(),authored);
 assert((await offline.locator('footer').textContent()).startsWith(credit));
});
