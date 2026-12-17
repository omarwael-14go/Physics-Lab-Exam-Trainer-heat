# Physics Lab Exam Trainer (مدرب امتحان معمل الفيزياء)

A mobile-first, RTL-ready static web app designed for university students preparing for a **written-results practical Physics exam** covering **Heat Lab (H1, H4, H5, H7)** and **Properties of Matter Lab (P2, P5, P6, P7, P8, P9)**.

## Features
- **Egyptian Arabic UI + English toggle (`AR / EN`)**, Cairo & Tajawal fonts, Dark/Light mode, KaTeX math formulas.
- **Explain Mode (`شرح التجارب`)**: Objective, KaTeX formulas, Arabic *Solving Key* (`مفتاح الحل`), ordered steps, unit traps, common mistakes, and worked example from Dataset #1.
- **Practice Mode (`تدريب من غير جراف` & `تدريب بجراف`)**:
  - 3 curated presets per experiment (Dataset #1 reproduces the lab notebook PDF) + seeded random generator (`ولّد أرقام جديدة`) with reproducible seed codes.
  - Exam-style Results tables, unit-labeled decimal inputs (supporting Arabic-Indic digits `٠-٩` and comma decimals), tolerance checking, `% error`, likely mistake diagnostics, and full step-by-step substituted solutions.
- **Custom Millimeter Graph Paper SVG (`Graph Lab`)**:
  - Notebook-style millimeter grid with axes crossing at `(0,0)`, auto-scaled nice tick steps, hover/tap coordinate readout, connect points / best-fit line / smooth curve toggles, dashed axis extensions to visualize intercepts, **P-N Junction linear-region selector** for threshold voltage $V_\gamma$, CSV/space-separated paste, and **PNG export**.
- **Exam Simulation (`امتحان`)**:
  - Strictly generates **1 graph experiment + 2 non-graph experiments** randomly from both labs combined, with optional 45-minute timer, grading breakdown, and `localStorage` history + progress chart.
- **Formula Cheat Sheet (`ورقة القوانين`)**: All 10 experiments and top unit traps on one screen.

## Running Locally
You can **double-click `index.html` directly** (`file://`) thanks to the bundled `./app.bundle.js`, or serve over HTTP:

```bash
python -m http.server 8080
```
Then open `http://localhost:8080` in your browser.

If you edit files inside `src/`, regenerate the bundle with:
```bash
python scripts/build_bundle.py
```

## Running Automated Tests
Requires Python 3 and Playwright (`playwright` pip package + Edge/Chrome):

```bash
python tests/run_all.py
```

Or open `http://localhost:8080/tests/unit_tests.html` in any browser to view the unit test suite directly.

## Deploying to GitHub Pages / Netlify
- **GitHub Pages**: Push the repository to GitHub and enable Pages from the `main` branch (`/root`). No build step required.
- **Netlify**: Drag and drop the folder into Netlify Drop, or connect the repo with an empty build command and publish directory `.`.
