import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const source = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const expected = {
  en: ["B — Bold", "I — Italic", "U — Underline", "S — Strikethrough"],
  ru: ["B — Полужирный", "I — Курсив", "U — Подчёркивание", "S — Зачёркивание"],
  tg: ["B — Ғафс", "I — Моил", "U — Зерхат", "S — Хат аз миён"]
};
const commands = ["bold", "italic", "underline", "strikeThrough"];
for (const [i, cmd] of commands.entries()) {
  test(`formatting button ${cmd} has a descriptive fallback name and explicit type`, () => {
    const tags = source.match(new RegExp('<button\\b[^>]*\\bdata-cmd="' + cmd + '"[^>]*>', 'g')) || [];
    assert.equal(tags.length, 1);
    assert.ok(tags[0].includes('aria-label="' + expected.en[i] + '"'));
    assert.ok(tags[0].includes('type="button"'));
  });
}

test("formatting group uses the translated selection heading", () => {
  assert.match(source, /<div\b[^>]*id="formattingToolbar"[^>]*role="group"[^>]*aria-labelledby="selectionTitle"[^>]*>/);
});

test("formatting labels synchronize on initial load, language changes and fallback", () => {
  const code = source.match(/<script id="formatting-a11y">([\s\S]*?)<\/script>/)?.[1];
  assert.ok(code, "Missing localization script");
  const root = {lang: "tg"};
  const buttons = commands.map(cmd => ({dataset: {cmd}, setAttribute(key, value) { assert.equal(key, "aria-label"); this.label = value; }}));
  const toolbar = {querySelectorAll(selector) {assert.equal(selector, "button[data-cmd]"); return buttons;}};
  let callback;
  class MutationObserver {
    constructor(fn) { callback = fn; }
    observe(target, options) {
      assert.equal(target, root);
      assert.equal(options.attributes, true);
      assert.deepEqual(Array.from(options.attributeFilter), ["lang"]);
    }
  }
  runInNewContext(code, {document: {documentElement: root, getElementById(id) { assert.equal(id, "formattingToolbar"); return toolbar; }}, MutationObserver});
  assert.deepEqual(buttons.map(b => b.label), expected.tg);
  for (const lang of ["ru", "en", "tg", "unsupported", "__proto__"]) {
    root.lang = lang;
    callback();
    assert.deepEqual(buttons.map(b => b.label), Object.hasOwn(expected, lang) ? expected[lang] : expected.en);
  }
});
