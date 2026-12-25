# Manual testing — Textivo

GitHub Actions is not required. Run these checks directly in Termux.

## 1. Update the repository

If the project is already cloned:

```bash
cd ~/textivo
git pull --ff-only origin main
```

If it is not cloned yet:

```bash
pkg update
pkg install git nodejs-lts python
git clone https://github.com/Khayom1/textivo.git
cd textivo
```

## 2. Run static checks

```bash
node --check js/app.js
node --check sw.js
node --test tests/service-worker.test.mjs
node --check scripts/check-project.mjs
node scripts/check-project.mjs
python -m json.tool manifest.json
```

All commands should finish without a syntax error or assertion failure.

## 3. Start the local server

```bash
python -m http.server 8080 --bind 127.0.0.1
```

Open this address in Chrome on the same phone:

```text
http://127.0.0.1:8080
```

Keep Termux open while testing. Stop the server with `Ctrl+C`.

## 4. Manual browser checklist

- [ ] Switch the interface between English, Russian, and Tajik.
- [ ] Change canvas format between 16:9, 1:1, 9:16, and 4:5. The preview ratio must change immediately.
- [ ] Change canvas background, default text color, font, size, weight, alignment, and shadow. Preview must update without editing the text.
- [ ] Add multiple lines, edit them, split a line with Enter, and verify Undo / Redo.
- [ ] Check live character, word, and line counts while editing.
- [ ] Test Find and Replace first/all, including case-insensitive matches and empty replacement text.
- [ ] Test uppercase, lowercase, and title case with English, Russian, and Tajik text.
- [ ] Test space cleanup, empty-line removal, duplicate-line removal, and language-aware A–Z sorting.
- [ ] Verify each Text tools button label and status message changes with the interface language.
- [ ] Select one word, apply color/highlight/spacing, and verify only the selection changes.
- [ ] Apply each template and verify the preview.
- [ ] Export PNG in each canvas format. Confirm the downloaded image dimensions match the selected format.
- [ ] Export SVG. Open it in a browser and check left, center, and right alignment plus the shadow.
- [ ] Export Project JSON, reset the editor, import the JSON, and verify the content and settings return.
- [ ] Export animated HTML and test Play / Stop in the exported file.
- [ ] In Motion Studio, test word-by-word animation with leading spaces, repeated spaces, punctuation, and multiple styled spans. Confirm whitespace does not appear as a separate animated word.
- [ ] Repeat the same whitespace cases in the exported Animated HTML file.
- [ ] Test transparent canvas export.
- [ ] Load the app once, then turn off internet and reload to check the service-worker offline cache.
- [ ] When hosting under a subpath (for example GitHub Pages at `/textivo/`), verify in DevTools that the registered service-worker scope is that subpath and that same-origin requests outside it (for example `/another-app/` or `/textivox/`) are not served from or added to the Textivo cache.

## 4.1. Multilingual typography regression cases

Use a fresh project (back up any existing work first). Enter the synthetic samples below exactly, using separate editable lines only when specified. Run each case independently.

| ID | Sample | Steps | Expected result |
| --- | --- | --- | --- |
| TG-01 | `ғӣқӯҳҷ` | Enter as one line; inspect editor, preview and counters. | All six letters remain intact; 6 characters, 1 word, 1 line. |
| TG-02 | `ғӣқӯҳҷ` | Apply Uppercase, then Lowercase. | Uppercase produces `ҒӢҚӮҲҶ`; lowercase restores the original six letters. |
| TG-03 | `Hello Мир Салом` | Enter as one line and inspect counters; switch the interface EN → RU → TG. | 15 characters including spaces, 3 words, 1 line; changing interface language does not change the text. |
| TG-04 | Line 1: `Салом`; line 2: `Hello` | Create two editable lines; inspect counters and preview. | Two lines, two words; both lines remain in order. |
| TG-05 | `Салом ҷаҳон` | Select only `ҷаҳон`, apply a distinct color, then Undo and Redo. | Only the selected word changes; Undo restores the previous style; Redo reapplies it without altering characters. |
| TG-06 | `Ҳаёт ва дониш` | Use Find and Replace to replace `дониш` with `илм`. | Editor and preview show `Ҳаёт ва илм`; unrelated words remain unchanged. |

### Export regression cases (second contributor)

Using the same samples, add reproducible cases for PNG, SVG and Project JSON. Include the selected canvas ratio and style settings, expected output, and actual observed result. Check that Tajik letters and line breaks survive the export or round-trip.

### Execution record

The cases above describe expected behavior, not completed browser tests. Record PASS, FAIL, or NOT RUN separately for each environment. Include the tested commit SHA and the actual result.

- **GitHub Actions:** Link the run for the tested commit and list the checks it ran. A successful syntax or integrity job does not establish browser coverage.
- **Manual browser or Chromium emulation:** Record the browser version, operating system, and viewport. State whether touch was emulated. Do not report this as a physical-device result.
- **Physical device:** Record the device model, OS version, and browser version. Mark device-specific checks NOT RUN unless you performed them on that device.

| Case ID | Commit SHA | Evidence type and environment | Observed result | Status |
| --- | --- | --- | --- | --- |
| TG-01–TG-06 | Not recorded | Not recorded | No result recorded in this guide | NOT RUN |

## 5. Report a failure

If a command fails, copy the complete Termux output. If a browser feature fails, include the exact steps and a screenshot. Do not send passwords or GitHub tokens.
## Export validation

Verify that Tajik characters remain readable in PNG exports.

- Verify that SVG exports preserve text formatting.

- Verify that JSON imports restore text and canvas settings.


## Automated regression suite

The quality workflow runs syntax and repository checks, the existing service-worker
unit tests, all editor/export browser tests, and the real service-worker browser
suite. It checks out and prints the exact PR head SHA with read-only permissions.
The standard public Linux runner has a ten-minute job limit; no deployment or
artifact upload is part of this workflow.

For the same browser version locally (Node.js 22 or newer):

```sh
npm install --no-save --package-lock=false --ignore-scripts --omit=optional playwright@1.66.0
./node_modules/.bin/playwright install --with-deps chromium
node --test --test-concurrency=1 tests/*.test.mjs tests/*.browser.cjs
```

Playwright and playwright-core are pinned to 1.66.0 (Apache-2.0,
[upstream package](https://github.com/microsoft/playwright/blob/v1.66.0/packages/playwright/package.json)).
The installed CLI selects its versioned Chromium bundle. CHROMIUM_PATH can select
an existing browser for local debugging, but that is a different runtime from CI.

The service-worker suite serves the unchanged sw.js and real app assets over
loopback under /textivo/. It exercises native Cache Storage rejection of 200
responses carrying Vary: *, preservation of response bodies and stale offline
entries, 206 bypass, both caching policies, origin/path/method boundaries, and
offline editor reload with local storage. QuotaExceededError is deliberately
injected into the running worker's Cache.put; the test does not exhaust real
device storage. No production URL, user project or external API is used.

The final CI step runs the same rejected-write cases against the immutable
pre-fix worker f5b4635042780052281e06b6a5a9194a14f32d13. It requires four failures
and two passing normal-cache controls, preserving the raw diagnostic output.
That expected-red check cannot substitute for the fully passing current suite.

Browser coverage is Chromium, including the existing mobile viewport/touch
emulation. It does not establish physical Android, WebKit, Firefox, battery or
performance acceptance. Failed assertions stay visible in the job log.
