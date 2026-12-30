<div align="center">

# Textivo

**Typography, motion and portable text design.**

Turn a phrase into a quote card, a headline into an animated title, or a lesson into a shareable visual — directly in your browser.

**Text-only · Local-first · No account required**

**Source version: v21** (not a published release)

[Quick start](#quick-start) · [Features](#features) · [Export](#export) · [Languages](#languages) · [Testing](#testing)

[User guide](GUIDE.md) · [Installation](INSTALL.txt) · [Report an issue](https://github.com/Khayom1/textivo/issues)

</div>

---

## Make words stand out

Textivo is a focused creative studio built for expressive typography. Compose several lines, style individual words or characters, preview them against a canvas, then add motion or export a static design.

Use it for social-media headlines, quote cards, announcements, educational cards and animated titles.

| Write | Style | Animate | Share |
| --- | --- | --- | --- |
| Organize text and clean up a composition | Adjust type, color and spacing at selection level | Animate lines, words or characters | Export a portable composition or editable backup |

Textivo intentionally stays text-only. It is not a photo editor, illustration tool, video editor or image generator.

## Quick start

Install Git and Python 3, then run these commands on Linux or macOS:

```bash
git clone https://github.com/Khayom1/textivo.git
cd textivo
python3 -m http.server 8080 --bind 127.0.0.1
```

Open **http://127.0.0.1:8080** in a modern browser. Keep the server running while editing; press Ctrl+C to stop it.

For Android with Termux or further setup, see [Installation](INSTALL.txt). Node.js is only needed for repository checks, not for using the editor. This quickstart uses a local server; no public demo is linked here.

### Create your first composition

1. Replace the starter text or choose one of the five starter templates. A template replaces the current text, so back up anything important first.
2. Write your text, select a phrase, and apply your formatting.
3. Pick a canvas ratio and check the live preview.
4. Optionally set up Motion Studio and play the animation.
5. Save locally, download a **Project JSON** backup, then export the format you want to share.

### Make a Tajik quote card

1. Type `Ҳар рӯз як қадам.` in one line of the editor.
2. Set **Canvas format** to **Square · 1:1**. For a dark card, leave **Transparent background** off, set the canvas background to `#20202b`, and the default text color to `#ffffff`.
3. In **Export & projects**, choose **Export project JSON** for an editable backup (`textivo-project.json`), then **Export PNG** for a shareable 1080 × 1080 image (`textivo.png`).

## Features

| Area | What you can do today |
| --- | --- |
| Text workspace | Editable lines, new lines with Enter, undo and redo |
| Text tools | Character/word/line counts, find and replace, case conversion, space cleanup, empty/duplicate-line removal, A–Z sort |
| Typography | Bold, italic, underline, strikethrough, font family and size, weight, color, highlight, letter/word spacing, alignment |
| Canvas | Background and default text color, transparency, shadow and glow, live preview |
| Starter templates | Quote card, Announcement, Study card, Creator title, Minimal statement |
| Motion Studio | Animate by line, word or character; choose entry/exit effects, adjust timing, play once, loop, type-only or delete-only |
| Projects | Save on the current browser, download and import editable Project JSON |
| Portable output | HTML, animated HTML, SVG and static PNG |

### Canvas presets

| Format | PNG size | Example use |
| --- | --- | --- |
| Landscape · 16:9 | 1600 × 900 | Presentation title |
| Square · 1:1 | 1080 × 1080 | Quote card |
| Story · 9:16 | 1080 × 1920 | Vertical headline |
| Portrait · 4:5 | 1080 × 1350 | Feed announcement |

## Export

| Button (English interface) | Best for | Editable in Textivo later? |
| --- | --- | --- |
| Export project JSON | Back up the composition and supported settings | Yes, via **Import project JSON** |
| Export HTML | Portable static web typography | No |
| Export animated HTML | Standalone browser playback | No |
| Export SVG | Scalable typography, with supported SVG motion | No |
| Export PNG | Static image to share | No |
| Copy text | Reuse the wording without formatting | Text only; no styles or settings |

Preview an exported file in your intended browser or viewer. Fonts, glyph shaping and motion support can differ across environments. SVG and HTML are not guaranteed to look identical on devices with different fonts. Textivo does not currently export an MP4 or GIF animation. For multi-line selection styling, verify that editor rows remain separate; style line by line if needed. Check mixed-script images, particularly when using nonzero spacing. Normalize spaces trims ASCII spaces and tabs at row edges and collapses repeated interior spaces or tabs across styled segments. It keeps one separator in the first whitespace run, retains a single interior tab and leaves nonbreaking spaces and other characters unchanged. Review the result and use Undo if needed.

## Languages

This source offers six interface choices, including Brazilian Portuguese introduced in v19.

| Language | Status |
| --- | --- |
| English · EN | Available |
| Русский · RU | Available |
| Тоҷикӣ · TG | Available |
| Español · ES | Available |
| Français · FR | Available |
| Português (Brasil) · PT-BR | Available since v19 |

Changing the interface language does **not** translate authored text. Save or export an editable Project JSON to retain the selected language with the composition. Missing or unsupported interface-language values fall back to English. Static and animated HTML include localized titles; the animated player also includes localized controls and status messages. Text rendering also depends on the device/browser fonts. Broader translation, native input-method and right-to-left script support are roadmap goals rather than a claim of complete current support.

## Local projects, privacy and recovery

The core editor runs in the browser without an account, backend or paid API. Exports are generated locally; the service worker can cache the app for offline use after a successful initial load in a supported browser.

- **Save project** keeps the last saved composition in browser storage, on that browser and origin.
- **Project JSON** is the portable, editable backup. Keep an independent copy for important work.
- Importing replaces the active workspace after confirmation; future-format or invalid files are refused without replacing it. Press **Save project** afterward if you want that version to reopen.
- If a saved copy is unreadable, recovery may offer an older, potentially stale copy without changing saved bytes. The editor asks before overwriting those copies. If Save fails, keep the page open, export the displayed project as JSON, and retry after resolving the storage problem. The two storage writes are not atomic; a backup of the displayed project does not recover unreadable saved bytes. See the [recovery guide](GUIDE.md#9-save-and-manage-project-files).
- Import files must be at most 2,000,000 bytes. Local Save limits the serialized project to 2,000,000 JavaScript string units, and browser storage limits can be lower.
- Offline caching is not a backup. Clearing site data may permanently remove a locally saved project; restore from a downloaded JSON if available.

## Testing

The editor is built with HTML, CSS, vanilla JavaScript, DOM Selection, Canvas, SVG, Web Animations and service-worker APIs.

For basic repository checks from the root, use Node.js 20+ and Python 3:

```bash
node --check js/app.js
node --check sw.js
node --test tests/service-worker.test.mjs
node --check scripts/check-project.mjs
node scripts/check-project.mjs
python3 -m json.tool manifest.json
```

The [GitHub Actions quality workflow](.github/workflows/quality.yml) runs regression tests with pinned Playwright Chromium; local browser tests use Node.js 22+. See [TESTING.md](TESTING.md) for the exact install and test commands, service-worker regression details and manual test cases.

**Verified baseline:** [GitHub Actions run 51236016401](https://github.com/Khayom1/textivo/actions/runs/51236016401) passed the quality workflow for commit `d87e593503feb7021fea6ccdb5a8f31f16c74f87`, including unit and real Chromium regression steps.

**Regression evidence:** [v17 main CI 51986092349](https://github.com/Khayom1/textivo/actions/runs/51986092349) passed the four-language suite and a warm offline upgrade. [v18 CI 52009382124](https://github.com/Khayom1/textivo/actions/runs/52009382124) passed all 44 unit and pinned Chromium checks at source revision `b0199da3af67ecd343e63d378f2bc0568ddca5e8`, including French local save and JSON import, five-language HTML exports, responsive controls, and returning-browser upgrades from v16 and v17 with offline reload. This is not evidence of physical-device, native input-method or assistive-technology testing.

**Post-merge baseline:** [v19 main CI 52354133710](https://github.com/Khayom1/textivo/actions/runs/52354133710) passed on commit `269effad5e18bbbcc13f7ae74a9426b318ad4976`, including Portuguese persistence, localized HTML exports and a warm v18→v19 offline upgrade.

**Recovery regression evidence:** [v20 PR CI 52415083478](https://github.com/Khayom1/textivo/actions/runs/52415083478) passed all 51 unit and pinned Chromium checks on commit `c44fc6c364e2ca8191959f6ce999c11d0b33ddf7`, including v19→v20 offline Portuguese persistence, recovery and overwrite consent, save-failure retry, and future-format import refusal. [Post-merge CI 52581130303](https://github.com/Khayom1/textivo/actions/runs/52581130303) then passed all 51 checks on main commit `5037a86c55a02dd031a8cb52047b8be60498e6c0`. This is source verification, not a published release or deployment.

**Styled-text regression evidence:** [v21 candidate CI 52625344884](https://github.com/Khayom1/textivo/actions/runs/52625344884) passed all 54 unit and pinned Chromium checks on commit `2e01a28baeca762ea7871ea7fa60a078faaa7837`, including styled word separators, Undo/Redo, saved-project preservation and a warm v20→v21 offline upgrade. This verifies that candidate source only; it is not evidence of a published release or deployment. Check the current revision’s CI for integrated-tree results.

Automated Chromium tests are not physical-phone, native screen-reader, native keyboard/input-method or Firefox/Safari acceptance. Font rendering, touch selection, keyboard access and exported-file fidelity need separate checks.

## Roadmap

The goal is a polished typography studio, not a copy of a general design suite.

- Expand interface language coverage with Simplified Chinese, Hindi and Arabic; validate native input, fonts and bidirectional rendering before broader support claims.
- Improve keyboard and touch access, Unicode shaping, bidirectional text and preview/export consistency.
- Add original typography templates, reusable type styles and more flexible canvas workflows.
- Explore multilingual composition checks (missing glyphs, overflow, reading direction) and repeatable multi-format exports while preserving local-first editing.

These are planned directions, not shipped features or release promises.

## Project and contributions

Report reproducible issues with the browser version, device, steps and a synthetic or non-sensitive sample at [GitHub Issues](https://github.com/Khayom1/textivo/issues). Read the [user guide](GUIDE.md) and [test guide](TESTING.md) first when contributing.

**License status:** the reviewed source revision does not contain explicit source redistribution terms. A license and bundled asset permissions must be clarified by the owner before claiming open-source licensing or redistributing the project. Public source visibility does not itself establish reuse permission.

Created by **Khayom Abdurahmonov** · [@Khayom1](https://github.com/Khayom1)

<div align="center">

**Your words. Your style. Your motion.**

</div>
