// Run with Playwright installed: node --test tests/graphemes.browser.cjs
const assert = require('node:assert/strict');
const {test, before, after} = require('node:test');
const {join} = require('node:path');
const {chromium} = require('playwright');

const expected = ['Ғ','Ӣ','Қ','Ӯ','Ҳ','Ҷ',' ','И\u0304',' ','У\u0304',' ','👩🏽‍💻',' ','🇹🇯'];
let browser;

before(async () => {
  browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
});
after(async () => browser?.close());

async function openEditor(t, fallback = false) {
  const page = await browser.newPage({serviceWorkers: 'block'});
  t.after(() => page.close());
  if (fallback) await page.addInitScript(() => { Intl.Segmenter = undefined; });
  const files = new Set(['/index.html', '/js/app.js', '/css/style.css', '/assets/textivo-icon.svg']);
  await page.route('**/*', route => {
    const path = new URL(route.request().url()).pathname;
    return files.has(path) ? route.fulfill({path: join(__dirname, '..', path)}) : route.abort();
  });
  await page.goto('http://127.0.0.1:3100/index.html');
  await page.selectOption('#animateBy', 'character');
  await page.selectOption('#loopMode', 'type');
  await page.evaluate(() => {
    document.querySelector('#unitDuration').value = 100;
    document.querySelector('#unitDelay').value = 150;
  });
  return page;
}

async function exportSvg(t, page) {
  const download = page.waitForEvent('download');
  await page.click('#svgBtn');
  const path = await (await download).path();
  // Give a clean, offline browser context only the bytes of the downloaded SVG.
  const svg = await browser.newPage({offline: true});
  t.after(() => svg.close());
  const url = 'http://127.0.0.1:3101/standalone.svg';
  await svg.route(url, route => route.fulfill({path, contentType: 'image/svg+xml'}));
  await svg.goto(url);
  assert.equal(await svg.locator('parsererror, script, foreignObject').count(), 0);
  await svg.evaluate(() => document.documentElement.pauseAnimations());
  return svg;
}

test('live count, preview and standalone SVG use the same 14 graphemes', async t => {
  const page = await openEditor(t);
  await page.fill('#editor .text-line', expected.join(''));
  assert.equal(await page.innerText('#textStats'), 'Characters: 14 · Words: 5 · Lines: 1');
  await page.click('#playBtn');
  await page.waitForFunction(() => !document.querySelector('#playBtn').disabled, null, {timeout: 8000});
  assert.deepEqual(await page.locator('#animationScreen > span').allTextContents(), expected);

  const svg = await exportSvg(t, page);
  assert.deepEqual(await svg.locator('tspan.svg-unit').allTextContents(), expected);
  const frames = await svg.evaluate(() => {
    const root = document.documentElement;
    const units = [...root.querySelectorAll('tspan.svg-unit')];
    return units.map((_, i) => {
      root.setCurrentTime(i * 0.15 + 0.05);
      return units.map(el => Number(getComputedStyle(el).opacity));
    });
  });
  for (const [i, frame] of frames.entries()) {
    for (const [j, opacity] of frame.entries()) {
      const target = j < i ? 1 : j === i ? 0.5 : 0;
      assert.ok(Math.abs(opacity - target) < 0.001, 'frame ' + i + ', unit ' + j + ', opacity ' + opacity);
    }
  }
});

for (const fallback of [false, true]) {
  test('style boundaries do not split clusters, fallback=' + fallback, async t => {
    const page = await openEditor(t, fallback);
    await page.locator('#editor .text-line').evaluate(row => {
      row.innerHTML = 'ҒӢҚӮҲҶ <b>И</b>\u0304 У<span>\u0304</span> 👩<i>🏽‍</i>💻 🇹<b>🇯</b>';
      row.dispatchEvent(new Event('input', {bubbles: true}));
    });
    assert.match(await page.innerText('#textStats'), /^Characters: 14 /);
    const svg = await exportSvg(t, page);
    assert.deepEqual(await svg.locator('tspan.svg-unit').allTextContents(), expected);
    assert.equal(await svg.locator('#txv-0-7').getAttribute('font-weight'), '700');
  });
}

test('spaces and XML-sensitive text survive export in all modes', async t => {
  const page = await openEditor(t);
  const text = 'Ҷ\u00a0<&>';
  await page.fill('#editor .text-line', text);
  for (const [mode, count] of [['line', 1], ['word', 3], ['character', 5]]) {
    await page.selectOption('#animateBy', mode);
    const svg = await exportSvg(t, page);
    assert.equal(await svg.locator('text').textContent(), text);
    assert.equal(await svg.locator('animate').count(), count);
  }
});
