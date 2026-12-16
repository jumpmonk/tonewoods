# Global Tonewood & Acoustic Ecology Atlas

[![CI & Deploy](https://github.com)](https://github.com)

An interactive geospatial and quantitative visualization linking **global forest ecology** (Pacific Northwest, Amazon, West/Central Africa, India, Madagascar) with **orthotropic wood acoustics** and **CITES conservation status**.

---

## Verification & Ingestion

```bash
# Install JS & Python dev dependencies
npm install
python3 -m pip install ruff mypy pytest

# Refresh GBIF global botanical occurrence dataset
npm run ingest

# Run all static, type, unit, and physics gates
npm test

# Run headless Chromium smoke test
npx playwright install chromium
npm run test:e2e
```
