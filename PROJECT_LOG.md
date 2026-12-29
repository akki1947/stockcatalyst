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

## [v1.0.2] - 2026-12-29
- Removed deprecated 'public' property from vercel.json to satisfy Vercel schema validation.
n## [v1.1.0] - 2026-12-29n- Upgraded public/app.js to institutional FII Alpha Desk UI: 4-card KPI strip, sector pill bar, sortable columns, color-coded signal badges, and slide-over Stock Tearsheet Drawer.
n## [v1.1.0] - 2026-12-29n- Upgraded public/app.js to institutional FII Alpha Desk UI: 4-card KPI strip, sector pill bar, sortable columns, color-coded signal badges, and slide-over Stock Tearsheet Drawer.
n## [v1.2.0] - 2026-12-29n- Added PowerBI-style interactive SVG Dashboard page (Sector Alpha Bar Chart, Conviction Donut, RS Alpha vs Volume Surge Scatter Matrix, and Top 10 Trend Leaders).n- Added [?] hover tooltips across all KPI cards, chart headers, screener columns, and Tearsheet Drawer metrics.nn## [v1.2.0] - 2026-12-29n- Added PowerBI-style interactive SVG Dashboard page (Sector Alpha Bar Chart, Conviction Donut, RS Alpha vs Volume Surge Scatter Matrix, and Top 10 Trend Leaders).n- Added [?] hover tooltips across all KPI cards, chart headers, screener columns, and Tearsheet Drawer metrics.n
## [v1.2.0] - 2026-12-29
- Added PowerBI-style interactive SVG Dashboard page (Sector Alpha Bar Chart, Conviction Donut, RS Alpha vs Volume Surge Scatter Matrix, and Top 10 Trend Leaders).
- Added [?] hover tooltips across all KPI cards, chart headers, screener columns, and Tearsheet Drawer metrics.
n## [v1.2.1] - 2026-12-29n- Fixed Executive Dashboard vs Alpha Screener tab isolation so each tab renders a dedicated view.n- Fixed Scatter Matrix overlapping labels (outlier + hover labels only) and added numeric axis tick markers.n- Fixed downward tooltip positioning on top KPI cards/table headers to prevent viewport clipping, and colored negative 60D momentum bars rose.

## [v1.2.1] - 2026-12-29
- Fixed Executive Dashboard vs Alpha Screener tab isolation, scatter matrix label overlap + axis ticks, downward tooltip positioning, and rose negative 60D bars.

## [v1.3.0] - 2026-12-29
- Upgraded Institutional Footprint Matrix visibility (numeric gridlines, 1.30x threshold, quadrant watermarks, cursor readout bar, Zoom Breakout Quadrant toggle) and added collapsible FII Alpha Directives Playbook.
n## [v1.3.1] - 2026-12-29n- Replaced v1.2.0 scatter and top-10 bar visuals with v1.3.1 high-contrast quadrant matrix, cursor readout bar, Zoom Breakout Quadrant filter, and rose negative 60D bars.

## [v1.3.1] - 2026-12-29
- Completed v1.3.1 Institutional Footprint Matrix (gridlines, 1.30x threshold, quadrant labels, cursor readout bar, Zoom Breakout Quadrant) and rose negative 60D bars.
