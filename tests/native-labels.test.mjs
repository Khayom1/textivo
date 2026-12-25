import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

// Explicit native label associations survive translation of the visible label text.
const source = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const pairs = [
  [
    "fontLabel",
    "font"
  ],
  [
    "sizeLabel",
    "size"
  ],
  [
    "colorLabel",
    "color"
  ],
  [
    "highlightLabel",
    "highlight"
  ],
  [
    "spacingLabel",
    "spacing"
  ],
  [
    "wordSpacingLabel",
    "wordSpacing"
  ],
  [
    "weightLabel",
    "weight"
  ],
  [
    "alignLabel",
    "align"
  ],
  [
    "bgLabel",
    "canvasBg"
  ],
  [
    "defaultColorLabel",
    "defaultColor"
  ],
  [
    "shadowLabel",
    "shadow"
  ],
  [
    "linePauseLabel",
    "linePause"
  ],
  [
    "deletePauseLabel",
    "deletePause"
  ],
  [
    "modeLabel",
    "loopMode"
  ]
];

function validateLabel(source,label,id){const opening=source.match(new RegExp('<label\\b[^>]*\\bid="'+label+'"[^>]*>','g'))||[];const controls=source.match(new RegExp('<(?:input|select|textarea|button)\\b[^>]*\\bid="'+id+'"[^>]*>','g'))||[];return opening.length===1&&controls.length===1&&opening[0].includes('for="'+id+'"')}

for (const [label, id] of pairs) {
  test(`native label ${label} names control ${id}`, () => {
    assert.ok(validateLabel(source, label, id), `Expected one label and one labelable control connected by for="${id}"`);
  });
}

test("editor group names the editable lines and describes their instructions", () => {
  const groups = source.match(/<div\b[^>]*\bid="editor"[^>]*>/g) || [];
  assert.equal(groups.length, 1);
  for (const attribute of ['role="group"', 'aria-labelledby="writeLabel"', 'aria-describedby="lineHint"']) {
    assert.match(groups[0], new RegExp('\\s'+attribute+'(?=\\s|>)'));
  }
  for (const id of ["writeLabel", "lineHint"]) {
    assert.equal((source.match(new RegExp('\\bid="'+id+'"', "g")) || []).length, 1);
  }
});

const panelHeadingIds = ["workspaceTitle","canvasTitle","previewTitle","animationTitle","exportTitle"];
const toolGroupCases = [["searchReplaceTitle","actionrow","replaceNextBtn"],["caseToolsTitle","tool-grid","upperBtn"],["cleanupToolsTitle","tool-grid","trimSpacesBtn"]];

// Use existing translated heading IDs as accessible names; no duplicate strings.
function validNamedPanel(html, id) {
  const opening = new RegExp('<section\\b[^>]*\\baria-labelledby="' + id + '"[^>]*>\\s*<div class="heading"><h2 id="' + id + '">', 'g');
  return (html.match(opening) || []).length === 1 &&
    (html.match(new RegExp('\\bid="' + id + '"', 'g')) || []).length === 1;
}

function validNamedToolGroup(html, id, cls, button) {
  const opening = new RegExp('<div class="toolbar ' + cls + '" role="group" aria-labelledby="' + id + '"><button id="' + button + '"', 'g');
  return (html.match(opening) || []).length === 1 &&
    (html.match(new RegExp('\\bid="' + id + '"', 'g')) || []).length === 1;
}

for (const id of panelHeadingIds) {
  test(`panel exposes a named region via ${id}`, () => {
    assert.ok(validNamedPanel(source, id));
  });
}

for (const [id, cls, button] of toolGroupCases) {
  test(`text action group has a localized name via ${id}`, () => {
    assert.ok(validNamedToolGroup(source, id, cls, button));
  });
}
