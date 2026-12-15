import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import test from "node:test";

const source = readFileSync(new URL("../sw.js", import.meta.url), "utf8");

function loadWorker({ cacheWriteFails = false, status = 200 } = {}) {
  const listeners = new Map();
  const calls = { fetch: [], cacheMatch: [], cachePut: [] };
  const cache = {
    addAll: async () => {},
    put: async request => {
      calls.cachePut.push(request.url);
      if (cacheWriteFails) throw new Error("Cache write failed");
    }
  };
  const caches = {
    open: async () => cache,
    match: async request => { calls.cacheMatch.push(request.url); return undefined; },
    keys: async () => [],
    delete: async () => true
  };
  const self = {
    location: { origin: "https://textivo.test" },
    registration: { scope: "https://textivo.test/textivo/" },
    clients: { claim: async () => {} },
    skipWaiting: async () => {},
    addEventListener: (name, listener) => listeners.set(name, listener)
  };
  const response = { ok: true, status, clone() { return { ...this }; } };
  const fetch = async request => { calls.fetch.push(request.url); return response; };
  runInNewContext(source, { self, caches, fetch, URL, Response: { error: () => ({ error: true }) } });
  return { listeners, calls };
}

test("does not intercept or cache cross-origin GET requests", () => {
  const worker = loadWorker();
  let intercepted = false;
  worker.listeners.get("fetch")({
    request: { method: "GET", url: "https://cdn.example/library.js" },
    respondWith() { intercepted = true; }
  });
  assert.equal(intercepted, false);
  assert.deepEqual(worker.calls.fetch, []);
  assert.deepEqual(worker.calls.cacheMatch, []);
  assert.deepEqual(worker.calls.cachePut, []);
});

test("does not intercept or cache same-origin requests outside its registration scope", () => {
  const worker = loadWorker();
  for (const url of [
    "https://textivo.test/another-app/data.json",
    "https://textivo.test/textivox/data.json"
  ]) {
    let intercepted = false;
    worker.listeners.get("fetch")({
      request: { method: "GET", url },
      respondWith() { intercepted = true; }
    });
    assert.equal(intercepted, false, `${url} must remain outside the Textivo service-worker scope`);
  }
  assert.deepEqual(worker.calls.fetch, []);
  assert.deepEqual(worker.calls.cacheMatch, []);
  assert.deepEqual(worker.calls.cachePut, []);
});

test("continues to cache same-origin GET responses inside its registration scope", async () => {
  const worker = loadWorker();
  let responsePromise;
  worker.listeners.get("fetch")({
    request: { method: "GET", url: "https://textivo.test/textivo/data.json" },
    respondWith(promise) { responsePromise = promise; }
  });
  const response = await responsePromise;
  assert.equal(response.ok, true);
  assert.deepEqual(worker.calls.fetch, ["https://textivo.test/textivo/data.json"]);
  assert.deepEqual(worker.calls.cachePut, ["https://textivo.test/textivo/data.json"]);
});

for (const path of ["js/app.js?v=16", "data.json"]) {
  test(`returns the network response when caching ${path} fails`, async () => {
    const worker = loadWorker({ cacheWriteFails: true });
    const url = `https://textivo.test/textivo/${path}`;
    let responsePromise;
    worker.listeners.get("fetch")({
      request: { method: "GET", url },
      respondWith(promise) { responsePromise = promise; }
    });
    const response = await responsePromise;
    assert.equal(response.ok, true);
    assert.deepEqual(worker.calls.fetch, [url]);
    assert.deepEqual(worker.calls.cachePut, [url]);
  });
}

for (const path of ["js/app.js?v=16", "data.json"]) {
  test(`returns partial ${path} without writing it to cache`, async () => {
    const worker = loadWorker({ status: 206, cacheWriteFails: true });
    const url = `https://textivo.test/textivo/${path}`;
    let responsePromise;
    worker.listeners.get("fetch")({
      request: { method: "GET", url },
      respondWith(promise) { responsePromise = promise; }
    });
    const response = await responsePromise;
    assert.equal(response.status, 206);
    assert.deepEqual(worker.calls.fetch, [url]);
    assert.deepEqual(worker.calls.cachePut, []);
  });
}
