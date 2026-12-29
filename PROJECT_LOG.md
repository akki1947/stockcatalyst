# Project Log - StockCatalyst

## [v1.0.0] - 2026-12-29
- Automated initialization of directory layout, Vercel routing, and GitHub Actions cross-run cache workflow.
- Created anti-blocking scripts/fetcher.py with global socket timeout guard and shared .pkl caching.
- Created scripts/run_all_patterns.py with 5-year study preservation guard.
- Created <20-line public/index.html and pure-ASCII React 18 UMD public/app.js.
- Created scripts/hygiene_check.py pre-commit verification gate.
## [v1.0.1] - 2026-12-29
- Eliminated duplicate 1y fetch by slicing trailing 260 days from ohlcv_5y_cache.pkl (0 extra API calls).
- Added single-ticker rescue pass for dropped batch symbols (^NSEI, CRAFTSMAN, SONACOMS, ASTRAMICRO).
- Added minimal <20-line public/index.html and fixed Pandas Timestamp.now('UTC') deprecation.
