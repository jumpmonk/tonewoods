# TONEWOODS — AI Agent & Engineering Directives

## Project Mission
**Global Tonewood & Acoustic Ecology Atlas** — an interactive geospatial and quantitative visualization linking global tree species distributions (PNW, Amazon, West/Central Africa, India, Madagascar) with orthotropic wood acoustics and CITES conservation status.

---

## Architectural Boundaries (Strict Separation of Concerns)

1. **Python Data Ingestion (`scripts/`)**
   - All external API fetching (GBIF Occurrence API, climate/elevation enrichment) and static JSON compilation lives strictly in `scripts/`.
   - Ingestion must be deterministic, idempotent, and write validated schema artifacts into `data/processed/`.
   - **Never** import browser/DOM code or mix presentation logic into `scripts/`.

2. **Pure Acoustic & Spatial Domain Math (`js/domain/`)**
   - All physics calculations (`acoustics.js`: sound speed $c$, radiation ratio $R$, acoustic impedance $Z$, relative plate thickness scaling) and spatial filtering (`spatial.js`) must be pure, side-effect-free functions with zero DOM or rendering imports.
   - Standard textbook orthotropic acoustics formulas (USDA FPL *Wood Handbook*; Wegst 2006) are used exclusively; do not embed proprietary third-party spreadsheets.

3. **Visualization & UI Layers (`js/viz/`, `js/ui/`, `js/main.js`)**
   - `js/viz/` renders the interactive global map (`worldMap.js`) and Ashby acoustic space plot (`ashbyPlot.js`) from immutable domain state.
   - `js/ui/` manages filter controls, species detail cards, and methodology citations.

---

## Mandatory Verification Gates (`npm test`)

Before committing or finishing any change, run all static and runtime gates:

```bash
npm test
```

Verify that:
- **Biome (`npm run lint:js`):** Zero lint errors or unused variables/imports in `js/` and `tests/`.
- **Ruff (`npm run lint:py`):** Zero style or import issues in `scripts/` and `tests/`.
- **Mypy (`npm run typecheck:py`):** `mypy --strict` passes with zero errors.
- **Pytest (`npm run test:py`):** Ingestion schema & acoustic parity tests pass.
- **Vitest (`npm run test:unit`):** Acoustic physics invariants ($c = \sqrt{E/\rho}$, $R = c/\rho$, $Z = \rho c$) and spatial queries pass.
- **Playwright (`npm run test:e2e`):** Headless browser renders map + Ashby plot with zero console/page errors.
