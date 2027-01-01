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

## [v1.4.0] - 2026-12-29
- Added zero-cost NSE corporate announcement keyword parser (scripts/catalyst_parser.py) with cookie warm-up, socket timeout guard, and disk caching (announcements_cache.json).
- Auto-tagged live filing catalysts (Order Wins, USFDA Approvals, Capex/Plant Commissioning, Anti-Dumping/PLI, Demergers) into conviction scoring and Tearsheet Drawer.

## [v1.5.0] - 2026-12-29
- Added scripts/universe_loader.py to auto-sync NSE Nifty 500 + Smallcap 250 constituent CSVs (250-stock active universe) with 7-day disk caching.
- Executed expanded 5-year historical backtest across the broader NSE universe with Study Preservation Guard active.

## [v1.5.0] - 2026-12-29
- Added scripts/universe_loader.py to auto-sync NSE Nifty 500 + Smallcap 250 constituent CSVs (250-stock active universe) with 7-day disk caching.
- Executed expanded 5-year historical backtest across the broader NSE universe with Study Preservation Guard active.

## [v1.5.1] - 2026-12-29
- Added incremental per-chunk disk persistence and Yahoo 429 circuit breaker (caps individual rescue at 15 tickers) with 100-stock high-alpha NSE universe.

## [v1.5.2] - 2026-12-29
- Added direct Yahoo Finance v8 JSON chart fallback with range=max IPO rescue in scripts/fetcher.py to recover newly listed NSE stocks without batch rate-limits.

## [v1.5.2] - 2026-12-29
- Added direct Yahoo Finance v8 JSON chart fallback with range=max IPO rescue in scripts/fetcher.py to recover newly listed NSE stocks without batch rate-limits.

## [v1.5.3] - 2026-12-29
- Replaced yf.download batch requests with persistent session direct Yahoo v8 chart JSON fetcher + incremental 15-symbol disk checkpoints (eliminates 'possibly delisted' rate-limit warnings).

## [v1.6.0] - 2026-12-29
- Expanded active NSE universe from 100 to 250 stocks and replaced delisted ZOMATO.NS with ETERNAL.NS.
- Upgraded evaluate_5y_patterns with Stage-2 Trend Template (Close > 200-SMA, 50-EMA > 200-SMA, >= 75% of 52W High) and Nifty > 200-SMA regime filter.

## [v1.6.0] - 2026-12-29
- Expanded active NSE universe from 100 to 250 stocks and replaced delisted ZOMATO.NS with ETERNAL.NS.
- Upgraded evaluate_5y_patterns with Stage-2 Trend Template (Close > 200-SMA, 50-EMA > 200-SMA, >= 75% of 52W High) and Nifty > 200-SMA regime filter.

## [v1.7.0] - 2026-12-29
- Synced all Nifty Indices liquid stocks (Nifty 50, Next 50, Midcap 150, 500, Smallcap 250, Microcap 250 -> ~750 equities).
- Tuned 5-year backtest with institutional liquidity floor (CMP >= 100, 20D turnover >= 5 Cr), Stage-2 tight base (>= 82% of 52W high), and 60D trend persistence to maximize win rate.

## [v1.7.1] - 2026-12-29
- Tuned 5Y backtest across all 746 Nifty index equities with institutional liquidity (>= 15 Cr turnover), full MA alignment (Close > 20EMA > 50EMA > 200SMA), and up-close 2.5x volume pocket pivot.
- Fixed Institutional Footprint Matrix Y-axis scaling (4.0x+ cap, clean 0.5x gridlines, top-3 + hover labels only) and excluded DUMMYINXGN.NS placeholder.

## [v1.7.2] - 2026-12-29
- Tuned 5Y backtest across 746 Nifty index equities using tight-base volatility contraction (<= 12% 15D range) + early RS divergence (+4% to +16% 20D) + >= 20 Cr liquidity floor to eliminate late-stage chased spikes.

## [v1.8.0] - 2026-12-29
- Locked verified 5Y Regime RS Leader backtest across all 746 Nifty index equities (1,790 trades, 64.41% win rate, +18.02% avg 120D forward return) and updated KPI tooltips to match.

## [v1.9.0] - 2026-12-30
- Added one-click 'Export Filtered CSV' and 'Export Tier-1 Watchlist' download actions on the Alpha Screener page (includes NSE:SYMBOL format, metrics, catalyst tags, and matched filing headlines).

## [v1.9.1] - 2026-12-30
- Replaced the horizontal sector pill scrollbar on the Alpha Screener toolbar with a compact Sector Dropdown Box alongside Conviction Tiers and CSV Export actions.

## [v2.1.0] - 2026-12-30
- Upgraded Executive Dashboard to PowerBI Alpha Studio with 6 live cross-filtering SVG/grid visuals: Sector Rotation Treemap, Catalyst Signal Funnel, Sector Alpha Bars, Conviction Donut, Early Breakout Scatter Radar, and Top 10 Trend Leaders.

## [v2.1.0] - 2026-12-30
- Upgraded Executive Dashboard to PowerBI Alpha Studio with 6 live cross-filtering SVG/grid visuals: Sector Rotation Treemap, Catalyst Signal Funnel, Sector Alpha Bars, Conviction Donut, Early Breakout Scatter Radar, and Top 10 Trend Leaders.

## [v2.1.0] - 2026-12-30
- Upgraded Executive Dashboard to PowerBI Alpha Studio with 6 interactive cross-filtering visuals: Sector Rotation Treemap, Catalyst Signal Funnel, Sector Alpha Bars, Conviction Donut, Early Breakout Scatter Radar, and Top 10 Trend Leaders.

## [v2.1.0] - 2026-12-30
- Upgraded Executive Dashboard to PowerBI Alpha Studio with 6 interactive cross-filtering visuals: Sector Rotation Treemap, Catalyst Signal Funnel, Sector Participation Bars, Conviction Donut, Early Breakout Scatter Radar, and Top 10 Trend Leaders.
n## [v3.0.0] - 2026-12-30n- Rebuilt UI in plain, everyday Indian stock market English (removed all 'PowerBI' and Wall Street jargon).\n- Replaced confusing scatter/donut charts with 4 clear cards: Sector Heatmap Grid, What Is Moving Stocks Today bars, Top 10 Early Breakout Stocks list, and Sector Uptrend Strength bars.\n
## [v3.0.1] - 2026-12-30
- Filtered out 'Unclassified' placeholder tiles from Sector Heatmap and Sector Uptrend Strength cards, ranked sectors by strong breakout count + 1M alpha, and added clean empty-state messaging.

## [v3.1.0] - 2026-12-30
- Added free GitHub Actions weekday post-market cron workflow (.github/workflows/daily_scan.yml) at 11:15 UTC (4:45 PM IST / 3:15 PM GST) with actions/cache@v4 disk caching, workflow_dispatch manual trigger, and automated Vercel data updates.

## [v3.1.1] - 2026-12-30
- Added GitHub Actions cold-start timeout protection: capped per-run .info metadata fetches at 60 symbols with incremental 20-symbol saves and raised job timeout to 35 minutes.
n## [v4.0.0] - 2026-12-30n- Built Sankey Money Flow Studio (scripts/money_flow.py + public/app.js) with 1D/1W/1M/3M signed rupee turnover inflow/outflow ribbons, animated flow particles, Sectors/Industries/Themes switchers, Stocks In vs Stocks Out panels, and Devil's Advocate extended-rally risk alerts.
n## [v4.0.1] - 2026-12-30n- Fixed duplicate tickers across Stocks In vs Stocks Out via mutual-exclusion net flow sorting (netCr > 0 vs netCr < 0), added explicit +/- signs, ranked themes/sectors by strongest net inflow first, and aligned SVG Bezier stream endpoints.

## [v4.1.0] - 2026-12-30
- Combined Top KPI Strip, 4-Step Decision-Making Playbook Banner, Interactive Sankey Money Flow Studio, and Early Breakout & Catalyst Summary Grid onto a single unified view.
n## [v4.1.0] - 2026-12-30n- Combined Top KPI Strip, 4-Step Decision-Making Playbook Banner, Interactive Sankey Money Flow Studio, and Early Breakout & Catalyst Summary Grid onto a single unified view.

## [v4.1.0] - 2026-12-30
- Combined Top KPI Strip, 4-Step Decision-Making Playbook Banner, Interactive Sankey Money Flow Studio, and Early Breakout & Catalyst Summary Grid onto a single unified view.

## [v4.2.0] - 2026-12-30
- Renamed Drill-Down Table to 'Stock Screener & Stages', labeled volume explicitly as '1W Vol (5D/20D)', added 4 distinct market stages (Stage 2 Breakout, Stage 1B Accumulation, Stage 2E Extended, Stage 3/4 Lagging), enforced high-to-low money flow ordering, and verified live data freshness.

## [v4.2.1] - 2026-12-30
- Fixed table header and stage badge wrapping in Stock Screener & Stages by enforcing single-line whitespace-nowrap alignment across all columns.

## [v4.3.0] - 2026-12-30
- Added TradingView-style Camera Snapshot button ('Copy Image' to clipboard + 'PNG' download) in the Money Flow Studio header using html-to-image.
n## [v4.3.1] - 2026-12-30n- Replaced external html-to-image CDN with a zero-dependency 2x Retina HTML5 Canvas snapshot renderer and aligned the Copy Image & PNG buttons cleanly outside the Out Rs pill.

## [v4.3.2] - 2026-12-30
- Fixed Copy Image and PNG button placement outside the Out Rs pill and aligned exact rounded sum totals across both the live UI and 2x Canvas PNG snapshot.

## [v4.3.3] - 2026-12-30
- Moved the TradingView-style Camera Snapshot icon + PNG download button onto the far right of the subheader bar beside 'Selected: [Theme]', restoring clean symmetry to the Net/In/Out header pills.

## [v4.3.3] - 2026-12-30
- Moved the TradingView-style Camera Snapshot icon + PNG download button onto the far right of the subheader bar beside 'Selected: [Theme]', restoring clean symmetry to the Net/In/Out header pills.

## [v4.3.4] - 2026-12-30
- Removed redundant 'PNG' text button so only the clean TradingView-style Camera Icon sits on the far right of the subheader bar.
n## [v4.4.0] - 2026-12-30n- Applied high-contrast Black & White monochrome editorial theme to the 'Stock Screener & Stages (746)' page with monochrome stage badges and single-line column headers.

## [v4.4.0] - 2026-12-30
- Applied high-contrast Black & White monochrome editorial theme to the 'Stock Screener & Stages (746)' page with monochrome stage badges and single-line column headers.

## [v4.10.0] - 2026-12-31
- Converted header scan timestamp from UTC to Indian Standard Time (IST) and added collapsible 'How to Use This Screener' directives banner & documentation.

## [v4.10.2] - 2026-12-31
- Removed [skip ci] from .github/workflows/daily_scan.yml so daily automated data commits automatically trigger Vercel production deployments.

## [v4.11.0] - 2026-12-31
- Added 'TradingView Chart' link button inside StockDetailDrawer header next to Close, opening NSE:SYMBOL on TradingView in a new tab.

## [v4.12.0] - 2026-12-31
- Fixed drawer backdrop blur class (backdrop-blur-sm), added Escape key + body scroll lock on StockDetailDrawer, and added cache-busted no-store fetch for data.json.
- Added avg_return_120d field alongside avg_return_60d backward-compatible alias, added per-stock as_of_date, and compacted public/data.json (reducing payload by ~44%).

## [v4.13.0] - 2026-12-31
- Split money_flow payload into lazy-loaded public/moneyflow_data.json (cutting initial data.json load to ~272 KB) and updated daily_scan.yml.
- Switched React 18 UMD scripts in public/index.html to jsDelivr multi-CDN.

## [v4.14.0] - 2027-01-01
- Upgraded 5-year institutional backtest model (Variant 3: Nifty > 20/50/200-MA + Universe Breadth >= 65% + Fresh 52W High Breakout + Tight ATR < 4.5% + RS60 > 25% + Vol > 2.5x), lifting win rate to 72.28% and avg 120D gain to +28.22%.
- Expanded zero-cost NSE equity universe in scripts/universe_loader.py to 1,250 stocks by appending official NSE EQUITY_L.csv (EQ series).

## [v4.14.1] - 2027-01-01
- Fixed trailing NaN daily bar handling in scripts/fetcher.py by backfilling Close from meta.regularMarketPrice and added incremental 1mo EOD sync so all 1,250 NSE tickers stay current through the latest market close.

## [v4.14.2] - 2027-01-01
- Added second intraday midday cron schedule in .github/workflows/daily_scan.yml at 07:00 UTC (12:30 PM IST / 11:00 AM GST) alongside the 11:15 UTC (4:45 PM IST) EOD scan.
- Updated scripts/fetcher.py same-day cache refresh guard (>2h TTL) so the EOD scan always overwrites midday intraday prices with final 3:30 PM settlement bars.

## [v4.14.3] - 2027-01-01
- Fixed NaN volume velocity serialization in scripts/money_flow.py (_safe_num finite guard + Volume.fillna(0.0)) and enforced allow_nan=False on JSON output in scripts/run_all_patterns.py.

## [v4.14.3] - 2027-01-01
- Fixed NaN volume velocity serialization in scripts/money_flow.py (_safe_num finite guard + Volume.fillna(0.0)) and enforced allow_nan=False on JSON output in scripts/run_all_patterns.py.
