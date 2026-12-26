// Real Chromium service workers and Cache Storage; only quota exhaustion is fault-injected.
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {createServer} = require('node:http');
const {join} = require('node:path');
const {test, before, after} = require('node:test');
const {chromium} = require('playwright');

const root = join(__dirname, '..');
const workerSource = readFileSync(process.env.TEXTIVO_SW_SOURCE || join(root, 'sw.js'));
const assets = new Map([
  ['index.html', 'text/html'], ['css/style.css', 'text/css'],
  ['js/app.js', 'text/javascript'], ['manifest.json', 'application/json'],
  ['assets/textivo-icon.svg', 'image/svg+xml']
]);
const fixtures = new Map();
let browser, server, crossServer, origin, crossOrigin, sequence = 0;

function serve(request, response) {
  const url = new URL(request.url, 'http://fixture.test');
  const headers = {'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*'};
  const fixture = fixtures.get(request.url);
  if (fixture) {
    fixture.hits += 1;
    response.writeHead(fixture.status, {...headers, ...fixture.headers});
    response.end(fixture.body);
    return;
  }
  if (url.pathname === '/textivo/sw.js') {
    response.writeHead(200, {...headers, 'Content-Type': 'text/javascript'});
    response.end(workerSource);
    return;
  }
  if (url.pathname === '/textivo/test-harness.html') {
    response.writeHead(200, {...headers, 'Content-Type': 'text/html'});
    response.end('<!doctype html><title>Service worker regression</title>');
    return;
  }
  const relative = url.pathname === '/textivo/' ? 'index.html' : url.pathname.slice('/textivo/'.length);
  if (url.pathname.startsWith('/textivo/') && assets.has(relative)) {
    response.writeHead(200, {...headers, 'Content-Type': assets.get(relative)});
    response.end(readFileSync(join(root, relative)));
    return;
  }
  response.writeHead(404, headers);
  response.end('Not found');
}

async function listen(instance) {
  await new Promise((resolve, reject) => {
    instance.once('error', reject);
    instance.listen(0, '127.0.0.1', resolve);
  });
  return 'http://127.0.0.1:' + instance.address().port;
}

before(async () => {
  server = createServer(serve);
  crossServer = createServer(serve);
  origin = await listen(server);
  crossOrigin = await listen(crossServer);
  browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
  console.log('Service worker browser: ' + browser.version());
}, {timeout: 30_000});

after(async () => {
  await browser?.close();
  for (const instance of [server, crossServer]) {
    if (instance?.listening) await new Promise(resolve => instance.close(resolve));
  }
});

async function controlledPage(t) {
  const context = await browser.newContext({serviceWorkers: 'allow'});
  t.after(() => context.close());
  // Synthetic loopback data only; the real app does not need external fonts here.
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    return [origin, crossOrigin].includes(url.origin) ? route.continue() : route.abort();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(10_000);
  await page.goto(origin + '/textivo/test-harness.html');
  await page.evaluate(async () => {
    await navigator.serviceWorker.register('./sw.js?v=17', {scope: './', updateViaCache: 'none'});
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) {
      await new Promise(resolve => navigator.serviceWorker.addEventListener('controllerchange', resolve, {once: true}));
    }
  });
  const worker = context.serviceWorkers()[0];
  assert.ok(worker, 'the real worker must be running');
  await worker.evaluate(() => {
    const originalPut = Cache.prototype.put;
    globalThis.cacheProbe = {attempts: [], rejectURL: null};
    Cache.prototype.put = async function(request, response) {
      const url = typeof request === 'string' ? new URL(request, self.location).href : request.url;
      const entry = {url, status: response.status};
      cacheProbe.attempts.push(entry);
      try {
        if (url === cacheProbe.rejectURL) throw new DOMException('Injected quota limit', 'QuotaExceededError');
        const result = await originalPut.call(this, request, response);
        entry.stored = true;
        return result;
      } catch (error) {
        entry.error = error.name;
        throw error;
      }
    };
  });
  const cacheNames = await page.evaluate(async () => (await caches.keys()).filter(name => name.startsWith('textivo-')));
  assert.equal(cacheNames.length, 1, 'installation creates the actual app cache');
  return {context, page, worker, cacheName: cacheNames[0]};
}

function probe(path, {status = 200, headers = {}, host = origin} = {}) {
  const key = path + '?probe=' + (++sequence);
  const fixture = {status, headers, body: 'fresh-response-' + sequence, hits: 0};
  fixtures.set(key, fixture);
  return {url: host + key, fixture};
}

async function request(page, url, options = {}) {
  return page.evaluate(async ({url, options}) => {
    try {
      const response = await fetch(url, {...options, cache: 'no-store'});
      return {status: response.status, body: await response.text(), vary: response.headers.get('vary'),
        range: response.headers.get('content-range')};
    } catch (error) {
      return {error: error.name};
    }
  }, {url, options});
}

async function cached(page, cacheName, url) {
  return page.evaluate(async ({cacheName, url}) => {
    const response = await (await caches.open(cacheName)).match(url);
    return response ? {status: response.status, body: await response.text()} : null;
  }, {cacheName, url});
}

async function seedCache(page, cacheName, url, body) {
  await page.evaluate(async ({cacheName, url, body}) => {
    await (await caches.open(cacheName)).put(url, new Response(body));
  }, {cacheName, url, body});
}

for (const [policy, path] of [['network-first', '/textivo/js/app.js'], ['cache-first', '/textivo/data.json']]) {
  test(policy + ': real Vary: * rejection preserves the fresh 200 response', {timeout: 30_000}, async t => {
    const {page, worker, cacheName} = await controlledPage(t);
    const {url, fixture} = probe(path, {headers: {'Vary': '*'}});
    if (policy === 'network-first') await seedCache(page, cacheName, url, 'stale response');
    const actual = await request(page, url);
    const writes = await worker.evaluate(() => cacheProbe.attempts);
    assert.equal(writes.length, 1);
    assert.equal(writes[0].error, 'TypeError', 'native Cache.put must reject Vary: *');
    assert.deepEqual(actual, {status: 200, body: fixture.body, vary: '*', range: null},
      'successful network response must remain readable');
    assert.equal(fixture.hits, 1);
    assert.deepEqual(await cached(page, cacheName, url),
      policy === 'network-first' ? {status: 200, body: 'stale response'} : null);
  });

  test(policy + ': injected QuotaExceededError preserves the fresh 200 response', {timeout: 30_000}, async t => {
    const {page, worker, cacheName} = await controlledPage(t);
    const {url, fixture} = probe(path);
    if (policy === 'network-first') await seedCache(page, cacheName, url, 'stale response');
    await worker.evaluate(url => { cacheProbe.rejectURL = url; }, url);
    const actual = await request(page, url);
    const writes = await worker.evaluate(() => cacheProbe.attempts);
    assert.equal(writes.length, 1);
    assert.equal(writes[0].error, 'QuotaExceededError');
    assert.deepEqual(actual, {status: 200, body: fixture.body, vary: null, range: null},
      'successful network response must remain readable');
    assert.equal(fixture.hits, 1);
    assert.deepEqual(await cached(page, cacheName, url),
      policy === 'network-first' ? {status: 200, body: 'stale response'} : null);
  });

  test(policy + ': 206 responses bypass Cache.put and retain Content-Range', {timeout: 30_000}, async t => {
    const {page, worker, cacheName} = await controlledPage(t);
    const {url, fixture} = probe(path, {status: 206});
    fixture.headers['Content-Range'] = 'bytes 0-' + (fixture.body.length - 1) + '/' + (fixture.body.length + 10);
    if (policy === 'network-first') await seedCache(page, cacheName, url, 'complete cached response');
    assert.deepEqual(await request(page, url), {status: 206, body: fixture.body, vary: null,
      range: fixture.headers['Content-Range']});
    assert.deepEqual(await worker.evaluate(() => cacheProbe.attempts), []);
    assert.deepEqual(await cached(page, cacheName, url),
      policy === 'network-first' ? {status: 200, body: 'complete cached response'} : null);
  });

  test(policy + ': normal 200 caching retains its original update policy', {timeout: 30_000}, async t => {
    const {page, worker, cacheName} = await controlledPage(t);
    const {url, fixture} = probe(path);
    const first = fixture.body;
    assert.equal((await request(page, url)).body, first);
    fixture.body = 'newer-response';
    const expected = policy === 'network-first' ? fixture.body : first;
    assert.equal((await request(page, url)).body, expected);
    assert.deepEqual(await cached(page, cacheName, url), {status: 200, body: expected});
    assert.equal(fixture.hits, policy === 'network-first' ? 2 : 1);
    assert.ok((await worker.evaluate(() => cacheProbe.attempts)).every(entry => entry.stored));
  });
}

test('a controlled client bypasses foreign origins, sibling paths and POST', {timeout: 30_000}, async t => {
  const {page, worker, cacheName} = await controlledPage(t);
  for (const [path, host, method] of [
    ['/another-app/data.json', origin, 'GET'], ['/textivox/data.json', origin, 'GET'],
    ['/textivo/data.json', crossOrigin, 'GET'], ['/textivo/data.json', origin, 'POST']
  ]) {
    const {url, fixture} = probe(path, {host});
    await seedCache(page, cacheName, url, 'must not leak from the Textivo cache');
    const responseEvent = page.waitForResponse(response => response.url() === url);
    const actual = await request(page, url, {method});
    assert.equal(actual.body, fixture.body);
    assert.equal((await responseEvent).fromServiceWorker(), false);
    assert.equal(fixture.hits, 1);
    assert.deepEqual(await cached(page, cacheName, url), {status: 200, body: 'must not leak from the Textivo cache'});
  }
  assert.deepEqual(await worker.evaluate(() => cacheProbe.attempts), []);
});

test('the real editor reloads offline under a subpath with its local save intact', {timeout: 30_000}, async t => {
  const {page, context} = await controlledPage(t);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(origin + '/textivo/index.html');
  await page.locator('#editor .text-line').first().fill('Салом — offline project');
  await page.click('#saveBtn');
  await context.setOffline(true);
  const response = await page.reload({waitUntil: 'domcontentloaded'});
  assert.equal(response.status(), 200);
  assert.equal(response.fromServiceWorker(), true);
  assert.equal(await page.locator('#editor .text-line').first().textContent(), 'Салом — offline project');
  assert.deepEqual(errors, []);
});
