# StockCatalyst - Institutional Multibagger Catalyst Screener
**Version:** 3.0.1
**Architecture:** Zero-Cost Static Jamstack + GitHub Actions Batch Compute

## System Pillars
1. **Anti-Blocking Data Pipeline (scripts/fetcher.py)**: Multi-symbol chunked batching (25 tickers/batch), global socket.setdefaulttimeout(15) guard, shared .pkl & .json disk caches.
2. **4-Pillar Catalyst Engine (scripts/run_all_patterns.py)**: Operating leverage, Relative Strength (RS) divergence during Nifty drawdowns, volume accumulation, and institutional metrics.
3. **Study Preservation Guard (scripts/run_all_patterns.py)**: Prevents cache misses or network outages from overwriting verified 5-year backtest metrics with 0-trade outputs.
4. **Minimal React 18 UMD Frontend (public/index.html + public/app.js)**: Strict ASCII-only, React.createElement architecture hosted on Vercel.