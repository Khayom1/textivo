const assert = require('node:assert/strict');
const {test, before, after} = require('node:test');
const {join} = require('node:path');
const {chromium} = require('playwright');

const composed = 'дӯстон';
const decomposed = 'ду\u0304стон';
let browser;

before(async () => {
  browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
});
after(async () => browser?.close());

async function openEditor(t, rows) {
  const page = await browser.newPage({serviceWorkers: 'block'});
  t.after(() => page.close());
  const origin = 'http://127.0.0.1:3100';
  const files = new Set(['/index.html', '/js/app.js', '/css/style.css', '/assets/textivo-icon.svg']);
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    return url.origin === origin && files.has(url.pathname)
      ? route.fulfill({path: join(__dirname, '..', url.pathname)}) : route.abort();
  });
  await page.goto(origin + '/index.html');
  const editor = page.locator('#editor');
  await editor.evaluate((root, html) => {
    root.innerHTML = html.map(row => '<div class="text-line" contenteditable="true" spellcheck="false">' + row + '</div>').join('');
    root.dispatchEvent(new Event('input', {bubbles: true}));
  }, rows);
  return {page, editor, lines: editor.locator('.text-line')};
}

test('Title Case preserves combining marks and styling across text nodes', async t => {
  const {page, editor, lines} = await openEditor(t, [
    composed + ' — САЛОМ',
    '<b>ду</b><span>\u0304</span>стон — САЛОМ'
  ]);
  const before = await editor.innerHTML();
  await page.locator('#titleCaseBtn').click();
  assert.deepEqual((await lines.allTextContents()).map(text => text.normalize('NFC')),
    ['Дӯстон — Салом', 'Дӯстон — Салом']);
  assert.equal(await lines.nth(1).locator('b').textContent(), 'Ду');
  assert.equal(await lines.nth(1).locator('span').textContent(), '\u0304');
  await page.locator('#undoBtn').click();
  assert.equal(await editor.innerHTML(), before);
});

test('duplicate removal compares canonical forms while retaining the styled first row', async t => {
  const {page, editor, lines} = await openEditor(t, ['<b>' + decomposed + '</b>', composed, 'дистон']);
  const before = await editor.innerHTML();
  await page.locator('#dedupeLinesBtn').click();
  assert.deepEqual(await lines.allTextContents(), [decomposed, 'дистон']);
  assert.equal(await lines.first().locator('b').textContent(), decomposed);
  await page.locator('#undoBtn').click();
  assert.equal(await editor.innerHTML(), before);
});
