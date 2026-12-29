import os
import json
import pandas as pd
from fetcher import fetch_chunked_ohlcv, fetch_persistent_metadata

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
    nifty_df = ohlcv_5y.get("^NSEI")
    if nifty_df is None or nifty_df.empty:
        return {"total_trades": 0, "win_rate": 0.0, "avg_return_60d": 0.0}

    nifty_ret_20d = nifty_df["Close"].pct_change(20)
    total_trades = 0
    wins = 0
    returns_60d = []

    for sym, df in ohlcv_5y.items():
        if sym == "^NSEI" or len(df) < 260:
            continue
        aligned = df.reindex(nifty_df.index).dropna()
        if len(aligned) < 260:
            continue

        close = aligned["Close"]
        vol = aligned["Volume"]
        ema50 = close.ewm(span=50).mean()
        vol_ma20 = vol.rolling(20).mean()
        stock_ret_20d = close.pct_change(20)
        fwd_60d = close.shift(-60) / close - 1.0

        cond = (
            (nifty_ret_20d.reindex(aligned.index) < -0.02)
            & (stock_ret_20d > 0.05)
            & (close > ema50)
            & (vol > 2.0 * vol_ma20)
        )

        last_trig = None
        for dt in aligned.index[cond]:
            if last_trig is not None and (dt - last_trig).days < 30:
                continue
            r60 = fwd_60d.loc[dt]
            if pd.notna(r60):
                total_trades += 1
                if r60 > 0:
                    wins += 1
                returns_60d.append(float(r60))
                last_trig = dt

    win_rate = round((wins / total_trades) * 100, 2) if total_trades > 0 else 0.0
    avg_ret = round((sum(returns_60d) / len(returns_60d)) * 100, 2) if returns_60d else 0.0

    return {
        "total_trades": total_trades,
        "win_rate": win_rate,
        "avg_return_60d": avg_ret,
    }


def score_live_candidates(ohlcv_1y, meta):
    nifty_df = ohlcv_1y.get("^NSEI")
    nifty_20d = 0.0
    if nifty_df is not None and len(nifty_df) > 21:
        nifty_20d = float(nifty_df["Close"].iloc[-1] / nifty_df["Close"].iloc[-21] - 1.0)

    candidates = []
    for sym, df in ohlcv_1y.items():
        if sym == "^NSEI" or len(df) < 60:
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

        candidates.append({
            "symbol": sym.replace(".NS", ""),
            "name": info.get("name", sym),
            "sector": info.get("sector", "Unclassified"),
            "price": round(curr_price, 2),
            "ret_20d_pct": round(ret_20d * 100, 2),
            "ret_60d_pct": round(ret_60d * 100, 2),
            "rs_alpha_pct": rs_alpha,
            "vol_ratio": round(vol_ratio, 2),
            "opm_pct": opm,
            "rev_growth_pct": rev_g,
            "catalyst_score": score,
            "signals": tags if tags else ["Base Consolidation"],
        })

    candidates.sort(key=lambda x: x["catalyst_score"], reverse=True)
    return candidates


def main():
    ohlcv_5y = fetch_chunked_ohlcv(CORE_UNIVERSE, period="5y", chunk_size=15)
    ohlcv_1y = {sym: df.tail(260) for sym, df in ohlcv_5y.items() if df is not None and not df.empty}
    meta = fetch_persistent_metadata([s for s in CORE_UNIVERSE if s != "^NSEI"])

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

    candidates = score_live_candidates(ohlcv_1y, meta)

    output = {
        "generated_at_utc": pd.Timestamp.now("UTC").strftime("%Y-%m-%d %H:%M:%S UTC"),
        "backtest_5y_study": study_to_save,
        "candidates": candidates,
    }

    with open(PUBLIC_DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(output, f, indent=2)
    print(f"[DONE] Wrote {len(candidates)} scored candidates to {PUBLIC_DATA_FILE}")


if __name__ == "__main__":
    main()