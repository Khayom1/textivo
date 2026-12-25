const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const { join } = require('node:path');
const { test } = require('node:test');
const { chromium } = require('playwright');

const origin = 'http://textivo.test';
const files = new Set(['/index.html', '/js/app.js', '/css/style.css', '/assets/textivo-icon.svg']);
const values = ['кӯл 🙂', 'ку\u0304л 🙂'];

test('portrait PNG keeps shaped text runs when either spacing control is nonzero', async t => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  t.after(() => browser.close());
  for (const [letter, word, fallback] of [[0, 0, false], [2, 0, false], [0, 2, false], [2, 2, true]]) {
    const page = await browser.newPage({ serviceWorkers: 'block', acceptDownloads: true });
    t.after(() => page.close());
    await page.addInitScript(({ fallback }) => {
      const proto = CanvasRenderingContext2D.prototype;
      if (fallback) {
        delete proto.letterSpacing;
        delete proto.wordSpacing;
      }
      const fillText = proto.fillText;
      window.pngCalls = [];
      proto.fillText = function(text, ...args) {
        if (this.canvas.width === 1080 && this.canvas.height === 1920) {
          window.pngCalls.push({text, letter: 'letterSpacing' in this ? this.letterSpacing : null,
            word: 'wordSpacing' in this ? this.wordSpacing : null});
        }
        return Reflect.apply(fillText, this, [text, ...args]);
      };
    }, { fallback });
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      return url.origin === origin && files.has(url.pathname)
        ? route.fulfill({path: join(__dirname, '..', url.pathname)}) : route.abort();
    });
    await page.goto(origin + '/index.html');

    async function download(id) {
      const pending = page.waitForEvent('download');
      await page.locator(id).click();
      const file = await pending;
      return readFile(await file.path());
    }

    const project = JSON.parse(await download('#projectJsonBtn'));
    project.settings.canvasPreset = '9:16';
    project.content.html = values.map(text => '<div class="text-line"><span style="font-size:96px;letter-spacing:' +
      letter + 'px;word-spacing:' + word + 'px">' + text + '</span></div>').join('');
    page.on('dialog', dialog => dialog.accept());
    await page.locator('#projectImportFile').setInputFiles({ name: 'fixture.json', mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(project)) });
    await page.waitForFunction(() => document.querySelector('#editor').children.length === 2);
    assert.deepEqual(await page.locator('#editor > .text-line').allTextContents(), values);
    assert.deepEqual(await page.locator('#previewText > .text-line').allTextContents(), values);
    const image = await download('#pngBtn');
    assert.equal(image.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    const dimensions = await page.evaluate(async data => {
      const image = new Image();
      image.src = 'data:image/png;base64,' + data;
      await image.decode();
      return [image.naturalWidth, image.naturalHeight];
    }, image.toString('base64'));
    assert.deepEqual(dimensions, [1080, 1920]);
    const calls = await page.evaluate(() => window.pngCalls);
    assert.deepEqual(calls.map(call => call.text), values, 'a shaped run must be drawn as a whole');
    for (const call of calls) {
      if (fallback) {
        assert.equal(call.letter, null);
        assert.equal(call.word, null);
      } else {
        if (call.letter !== null) assert.ok(Math.abs(parseFloat(call.letter) - letter * 1080 / 1600) < 0.001);
        if (call.word !== null) assert.ok(Math.abs(parseFloat(call.word) - word * 1080 / 1600) < 0.001);
      }
    }
    const restored = JSON.parse(await download('#projectJsonBtn'));
    const strings = await page.evaluate(html => [...new DOMParser().parseFromString(html, 'text/html').body.children]
      .map(row => row.textContent), restored.content.html);
    assert.deepEqual(strings, values);
  }
});
