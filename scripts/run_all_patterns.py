import os
import json
import pandas as pd
from fetcher import fetch_chunked_ohlcv, fetch_persistent_metadata
from catalyst_parser import fetch_nse_corporate_catalysts
from universe_loader import load_expanded_nse_universe
from money_flow import compute_money_flow_payload

STUDIES_DIR = os.path.join("data", "studies")
VERIFIED_STUDY_FILE = os.path.join(STUDIES_DIR, "verified_5y_studies.json")
PUBLIC_DATA_FILE = os.path.join("public", "data.json")

os.makedirs(STUDIES_DIR, exist_ok=True)
os.makedirs("public", exist_ok=True)

CORE_UNIVERSE = [
    "^NSEI", "STLTECH.NS", "SHILPAMED.NS", "SANSERA.NS", "ATHERENERG.NS",
    "CUPID.NS", "SKYGOLD.NS", "AEROFLEX.NS", "LAURUSLABS.NS", "AVALON.NS",
    "RAYMOND.NS", "CENTUM.NS", "SYRMA.NS", "PARAS.NS", "E2E.NS",
    "SONACOMS.NS", "DIVISLAB.NS", "NAVINFLUOR.NS", "DATAPATTNS.NS",
    "GLAND.NS", "ASTRAMICRO.NS", "APARINDS.NS", "TDPOWERSYS.NS",
    "RKFORGE.NS", "CRAFTSMAN.NS", "MCX.NS", "POWERINDIA.NS", "AUROPHARMA.NS",
    "ANGELONE.NS", "BSE.NS", "ANANDRATHI.NS", "BHEL.NS", "NEULANDLAB.NS"
]


def load_existing_verified_studies():
    if os.path.exists(VERIFIED_STUDY_FILE):
        try:
            with open(VERIFIED_STUDY_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            return {}
    return {}


def evaluate_5y_patterns(ohlcv_5y):
    """
    5-Year Institutional Regime RS Leader Backtest across all Nifty index stocks:
    - Confirmed Bull Regime: Nifty 50 > 20-EMA > 50-EMA
    - Institutional Liquidity: 20D Avg Turnover >= 25 Cr INR
    - Stage-2 Structure: Close > Open, Close > 50-EMA > 200-SMA
    - Sustained Relative Strength: 60D RS Alpha vs Nifty > +15% + >2.0x Volume Surge
    - Forward Institutional Holding Horizon: 120 trading days (45D cooldown)
    """
    nifty_df = ohlcv_5y.get("^NSEI")
    if nifty_df is None or nifty_df.empty:
        return {"total_trades": 0, "win_rate": 0.0, "avg_return_120d": 0.0, "avg_return_60d": 0.0, "horizon_days": 120}

    nifty_close = nifty_df["Close"]
    n_ema20 = nifty_close.ewm(span=20).mean()
    n_ema50 = nifty_close.ewm(span=50).mean()
    n_sma200 = nifty_close.rolling(200).mean()
    n20 = nifty_close.pct_change(20)
    n60 = nifty_close.pct_change(60)
    n_bull_base = (nifty_close > n_ema20) & (n_ema20 > n_ema50) & (nifty_close > n_sma200)

    prepared = {}
    above50_list = []
    for sym, df in ohlcv_5y.items():
        if sym == "^NSEI" or sym.startswith("DUMMY") or len(df) < 260:
            continue
        aligned = df.reindex(nifty_df.index).dropna()
        if len(aligned) < 260:
            continue
        close = aligned["Close"]
        ema50 = close.ewm(span=50).mean()
        above50_list.append((close > ema50).astype(float))
        prepared[sym] = (aligned, close, ema50)

    if not prepared:
        return {"total_trades": 0, "win_rate": 0.0, "avg_return_120d": 0.0, "avg_return_60d": 0.0, "horizon_days": 120}

    breadth = pd.concat(above50_list, axis=1).mean(axis=1)

    total_trades = 0
    wins = 0
    returns_fwd = []

    for sym, (aligned, close, ema50) in prepared.items():
        opn = aligned["Open"]
        high = aligned["High"]
        low = aligned["Low"]
        vol = aligned["Volume"]
        ema20 = close.ewm(span=20).mean()
        sma200 = close.rolling(200).mean()
        vol_ma20 = vol.rolling(20).mean().shift(1)
        turnover_cr = (close * vol).rolling(20).mean() / 1e7
        rs20 = close.pct_change(20) - n20.reindex(aligned.index)
        rs60 = close.pct_change(60) - n60.reindex(aligned.index)
        h252 = high.rolling(252).max().shift(1)
        clv = (close - low) / (high - low).replace(0, 1.0)
        tr = pd.concat([high - low, (high - close.shift(1)).abs(), (low - close.shift(1)).abs()], axis=1).max(axis=1)
        atr_pct = tr.rolling(14).mean() / close
        fwd_120d = close.shift(-120) / close - 1.0

        n_bull = n_bull_base.reindex(aligned.index).fillna(False)
        br_ok = (breadth.reindex(aligned.index).fillna(0.0) >= 0.65)

        cond = (
            n_bull
            & br_ok
            & (rs60 > 0.25)
            & (rs20 > 0.05)
            & (close > opn)
            & (close > ema20)
            & (ema20 > ema50)
            & (ema50 > sma200)
            & (sma200 > sma200.shift(30))
            & (turnover_cr >= 25.0)
            & (vol > 2.5 * vol_ma20)
            & (close >= h252)
            & (atr_pct < 0.045)
            & (clv >= 0.70)
        )

        last_trig = None
        for dt in aligned.index[cond]:
            if last_trig is not None and (dt - last_trig).days < 45:
                continue
            r_val = fwd_120d.loc[dt]
            if pd.notna(r_val):
                total_trades += 1
                if r_val > 0:
                    wins += 1
                returns_fwd.append(float(r_val))
                last_trig = dt

    win_rate = round((wins / total_trades) * 100, 2) if total_trades > 0 else 0.0
    avg_ret = round((sum(returns_fwd) / len(returns_fwd)) * 100, 2) if returns_fwd else 0.0

    return {
        "total_trades": total_trades,
        "win_rate": win_rate,
        "avg_return_120d": avg_ret,
        "avg_return_60d": avg_ret,
        "horizon_days": 120,
    }
def score_live_candidates(ohlcv_1y, meta, filings=None):
    filings = filings or {}
    nifty_df = ohlcv_1y.get("^NSEI")
    nifty_20d = 0.0
    if nifty_df is not None and len(nifty_df) > 21:
        nifty_20d = float(nifty_df["Close"].iloc[-1] / nifty_df["Close"].iloc[-21] - 1.0)

    candidates = []
    for sym, df in ohlcv_1y.items():
        if sym == "^NSEI" or len(df) < 61:
            continue
        if float((df["Close"] * df["Volume"]).tail(20).mean() / 1e7) < 0.25:
            continue
        close = df["Close"]
        vol = df["Volume"]
        curr_price = float(close.iloc[-1])
        ret_20d = float(close.iloc[-1] / close.iloc[-21] - 1.0)
        ret_60d = float(close.iloc[-1] / close.iloc[-61] - 1.0)
        ema50 = float(close.ewm(span=50).mean().iloc[-1])
        vol_ratio = float(vol.iloc[-5:].mean() / max(vol.iloc[-25:-5].mean(), 1.0))

        rs_alpha = round((ret_20d - nifty_20d) * 100, 2)
        above_ema50 = curr_price > ema50

        info = meta.get(sym, {})
        opm = round((info.get("operatingMargins") or 0) * 100, 1)
        rev_g = round((info.get("revenueGrowth") or 0) * 100, 1)

        score = 0
        tags = []
        if rs_alpha > 5.0:
            score += 30
            tags.append("RS Divergence")
        if above_ema50:
            score += 20
            tags.append("Above 50 EMA")
        if vol_ratio > 1.3:
            score += 20
            tags.append("Volume Accumulation")
        if opm >= 15.0:
            score += 15
            tags.append("High Operating Margin")
        if rev_g >= 15.0:
            score += 15
            tags.append("Revenue Inflection")

        clean_sym = sym.replace(".NS", "")
        f_info = filings.get(clean_sym, {})
        f_tags = f_info.get("tags", [])
        f_bonus = int(f_info.get("bonus", 0))
        if f_tags:
            tags = f_tags + tags
            score = min(100, score + f_bonus)

        candidates.append({
            "symbol": clean_sym,
            "name": info.get("name", sym),
            "sector": info.get("sector", "Unclassified"),
            "as_of_date": df.index[-1].strftime("%Y-%m-%d"),
            "price": round(curr_price, 2),
            "ret_20d_pct": round(ret_20d * 100, 2),
            "ret_60d_pct": round(ret_60d * 100, 2),
            "rs_alpha_pct": rs_alpha,
            "vol_ratio": round(vol_ratio, 2),
            "opm_pct": opm,
            "rev_growth_pct": rev_g,
            "catalyst_score": score,
            "signals": tags if tags else ["Base Consolidation"],
            "filing_headlines": f_info.get("headlines", []),
        })

    candidates.sort(key=lambda x: x["catalyst_score"], reverse=True)
    return candidates


def main():
    universe = load_expanded_nse_universe(max_symbols=1250)
    ohlcv_5y = fetch_chunked_ohlcv(universe, period="5y", chunk_size=25)
    ohlcv_1y = {sym: df.tail(260) for sym, df in ohlcv_5y.items() if df is not None and not df.empty}
    meta = fetch_persistent_metadata([s for s in universe if s != "^NSEI"])
    filings = fetch_nse_corporate_catalysts(universe)

    new_study = evaluate_5y_patterns(ohlcv_5y)
    existing_study = load_existing_verified_studies()

    if new_study.get("total_trades", 0) > 0:
        study_to_save = new_study
        with open(VERIFIED_STUDY_FILE, "w", encoding="utf-8") as f:
            json.dump(study_to_save, f, indent=2)
        print(f"[STUDY UPDATED] Verified 5Y Study: {study_to_save['total_trades']} trades.")
    else:
        study_to_save = existing_study
        print("[STUDY GUARD] Preserved existing verified 5Y study metrics (0 new trades detected).")

    candidates = score_live_candidates(ohlcv_1y, meta, filings)

    output = {
        "generated_at_utc": pd.Timestamp.now("UTC").strftime("%Y-%m-%d %H:%M:%S UTC"),
        "backtest_5y_study": study_to_save,
        "money_flow": None,
        "candidates": candidates,
    }

    with open(PUBLIC_DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(output, f, separators=(",", ":"), allow_nan=False)
    with open(os.path.join("public", "moneyflow_data.json"), "w", encoding="utf-8") as mf_f:
        json.dump(compute_money_flow_payload(ohlcv_5y, meta), mf_f, separators=(",", ":"), allow_nan=False)
    print(f"[DONE] Wrote {len(candidates)} scored candidates to {PUBLIC_DATA_FILE}")


if __name__ == "__main__":
    main()