const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const { join } = require('node:path');
const { test } = require('node:test');
const { chromium } = require('playwright');

const origin = 'http://127.0.0.1:3100';
const files = new Set(['/index.html', '/js/app.js', '/css/style.css', '/assets/textivo-icon.svg']);
const sizes = {
  '16:9': [1600, 900],
  '1:1': [1080, 1080],
  '9:16': [1080, 1920],
  '4:5': [1080, 1350]
};

test('PNG presets keep their dimensions and preserve transparent backgrounds', async t => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
  t.after(() => browser.close());
  const page = await browser.newPage({serviceWorkers: 'block', acceptDownloads: true});
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    return url.origin === origin && files.has(url.pathname)
      ? route.fulfill({path: join(__dirname, '..', url.pathname)}) : route.abort();
  });
  await page.goto(origin + '/index.html');
  await page.locator('#editor .text-line').fill('Салом');

  async function png() {
    const ready = page.waitForEvent('download');
    await page.locator('#pngBtn').click();
    const download = await ready;
    assert.equal(download.suggestedFilename(), 'textivo.png');
    const bytes = await readFile(await download.path());
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    return page.evaluate(async data => {
      const img = new Image();
      img.src = 'data:image/png;base64,' + data;
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const corner = [...ctx.getImageData(0, 0, 1, 1).data];
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let hasVisibleText = false;
      for (let i = 3; i < pixels.length; i += 4) {
        if (pixels[i] > 0) { hasVisibleText = true; break; }
      }
      return {size: [canvas.width, canvas.height], corner, hasVisibleText};
    }, bytes.toString('base64'));
  }

  await page.locator('#transparentBg').check();
  for (const [preset, size] of Object.entries(sizes)) {
    await page.locator('#canvasPreset').selectOption(preset);
    const result = await png();
    assert.deepEqual(result.size, size, preset);
    assert.equal(result.corner[3], 0, preset + ' has a transparent corner');
    assert.equal(result.hasVisibleText, true, preset + ' is not an empty image');
  }
  await page.locator('#transparentBg').uncheck();
  await page.locator('#canvasBg').fill('#123456');
  const opaque = await png();
  assert.deepEqual(opaque.size, sizes['4:5']);
  assert.deepEqual(opaque.corner, [18, 52, 86, 255]);
});
