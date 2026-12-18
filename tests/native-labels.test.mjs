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
