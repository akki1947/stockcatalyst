# StockCatalyst - Institutional Multibagger Catalyst Screener
**Version:** 4.10.2
**Architecture:** Zero-Cost Static Jamstack + GitHub Actions Batch Compute

## System Pillars
1. **Anti-Blocking Data Pipeline (scripts/fetcher.py)**: Multi-symbol chunked batching (25 tickers/batch), global socket.setdefaulttimeout(15) guard, shared .pkl & .json disk caches.
2. **4-Pillar Catalyst Engine (scripts/run_all_patterns.py)**: Operating leverage, Relative Strength (RS) divergence during Nifty drawdowns, volume accumulation, and institutional metrics.
3. **Study Preservation Guard (scripts/run_all_patterns.py)**: Prevents cache misses or network outages from overwriting verified 5-year backtest metrics with 0-trade outputs.
4. **Minimal React 18 UMD Frontend (public/index.html + public/app.js)**: Strict ASCII-only, React.createElement architecture hosted on Vercel.

## Screener Usage Directives (Institutional 4-Step Workflow)
1. **Check Money Flow First:** Use the `Money Flow` tab (`Themes`, `Sectors`, `1D / 1W / 1M`) to identify where institutional rupee volume is flowing in with positive price return.
2. **Filter High-Conviction Setups:** In `All Stocks Table`, filter by `Strong Early Breakouts (75+)` or select the top-ranked sector. Prioritize stocks with `1W Vol (5D/20D) >= 1.3x` and positive `1M vs Nifty` relative strength.
3. **Verify Live NSE Catalysts:** Filter by `Filing:` or click any stock row to confirm real business triggers (order wins, USFDA approvals, plant expansions, demergers) alongside `15%+` operating profit margins.
4. **Execute With Discipline & Export CSV:** Export filtered candidates or top breakouts to CSV for TradingView. Avoid chasing extended vertical spikes (`>18%` 1W rally); enter on low-volume pullbacks near 20-day support with a strict stop-loss.