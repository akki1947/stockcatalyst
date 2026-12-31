import os
import time
import json
import random
import socket
import pickle
from concurrent.futures import ThreadPoolExecutor, as_completed
import requests
import pandas as pd
import yfinance as yf

socket.setdefaulttimeout(15)

CACHE_DIR = os.path.join("data", "cache")
OHLCV_1Y_CACHE = os.path.join(CACHE_DIR, "ohlcv_cache.pkl")
OHLCV_5Y_CACHE = os.path.join(CACHE_DIR, "ohlcv_5y_cache.pkl")
META_CACHE = os.path.join(CACHE_DIR, "meta_cache.json")

os.makedirs(CACHE_DIR, exist_ok=True)


def load_pickle_cache(filepath):
    if os.path.exists(filepath):
        try:
            with open(filepath, "rb") as f:
                return pickle.load(f)
        except Exception:
            return {}
    return {}


def save_pickle_cache(filepath, data):
    tmp_path = filepath + ".tmp"
    with open(tmp_path, "wb") as f:
        pickle.dump(data, f, protocol=pickle.HIGHEST_PROTOCOL)
    os.replace(tmp_path, filepath)


def _new_yahoo_session():
    session = requests.Session()
    session.headers.update({
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Accept": "application/json,text/plain,*/*",
        "Accept-Language": "en-US,en;q=0.9",
    })
    return session


def _fetch_yahoo_v8_direct(session, sym, range_str="5y"):
    """
    Fetches daily OHLCV directly from Yahoo Finance v8 chart JSON, backfilling
    any trailing NaN bar from meta.regularMarketPrice so EOD/intraday bars are never dropped.
    """
    host = "https://" + "".join(["query1.", "finance.", "yahoo.com"])
    for rng in ([range_str, "max"] if range_str == "5y" else [range_str]):
        try:
            url = f"{host}/v8/finance/chart/{sym}?range={rng}&interval=1d&events=div%2Csplits"
            resp = session.get(url, timeout=12)
            if resp.status_code == 429:
                time.sleep(random.uniform(3.0, 5.0))
                continue
            if resp.status_code != 200:
                continue
            data = resp.json()
            res_list = (data.get("chart") or {}).get("result") or []
            if not res_list:
                continue
            res = res_list[0]
            meta = res.get("meta") or {}
            ts = res.get("timestamp") or []
            quote = ((res.get("indicators") or {}).get("quote") or [{}])[0]
            if not ts or not quote.get("close"):
                continue

            idx = pd.to_datetime(ts, unit="s", utc=True).tz_convert("Asia/Kolkata").tz_localize(None).normalize()
            df = pd.DataFrame({
                "Open": quote.get("open"),
                "High": quote.get("high"),
                "Low": quote.get("low"),
                "Close": quote.get("close"),
                "Volume": quote.get("volume"),
            }, index=idx)
            df = df[~df.index.duplicated(keep="last")]

            reg_price = meta.get("regularMarketPrice")
            reg_time = meta.get("regularMarketTime")
            if reg_price is not None and float(reg_price) > 0:
                rp = float(reg_price)
                if not df.empty and pd.isna(df["Close"].iloc[-1]):
                    last_dt = df.index[-1]
                    df.loc[last_dt, "Close"] = rp
                    if pd.isna(df.loc[last_dt, "Open"]):
                        df.loc[last_dt, "Open"] = float(meta.get("regularMarketOpen") or rp)
                    if pd.isna(df.loc[last_dt, "High"]):
                        df.loc[last_dt, "High"] = float(meta.get("regularMarketDayHigh") or rp)
                    if pd.isna(df.loc[last_dt, "Low"]):
                        df.loc[last_dt, "Low"] = float(meta.get("regularMarketDayLow") or rp)
                elif reg_time:
                    rt_dt = pd.to_datetime(int(reg_time), unit="s", utc=True).tz_convert("Asia/Kolkata").tz_localize(None).normalize()
                    if df.empty or rt_dt > df.index[-1]:
                        df.loc[rt_dt] = {
                            "Open": float(meta.get("regularMarketOpen") or rp),
                            "High": float(meta.get("regularMarketDayHigh") or rp),
                            "Low": float(meta.get("regularMarketDayLow") or rp),
                            "Close": rp,
                            "Volume": float(meta.get("regularMarketVolume") or 0),
                        }

            df = df.dropna(subset=["Close"])
            df = df[~df.index.duplicated(keep="last")].sort_index()
            if not df.empty:
                return df
        except Exception:
            continue
    return None


def _merge_ohlcv(old_df, recent_df):
    if old_df is None or old_df.empty:
        return recent_df
    if recent_df is None or recent_df.empty:
        return old_df
    combined = pd.concat([old_df, recent_df])
    combined = combined[~combined.index.duplicated(keep="last")].sort_index()
    return combined


def fetch_chunked_ohlcv(tickers, period="1y", chunk_size=25, force_refresh=False):
    cache_path = OHLCV_5Y_CACHE if period == "5y" else OHLCV_1Y_CACHE
    cached_data = load_pickle_cache(cache_path)

    probe_session = _new_yahoo_session()
    nifty_live = _fetch_yahoo_v8_direct(probe_session, "^NSEI", range_str="1mo")
    if nifty_live is not None and not nifty_live.empty:
        cached_data["^NSEI"] = _merge_ohlcv(cached_data.get("^NSEI"), nifty_live)
        target_date = nifty_live.index[-1].strftime("%Y-%m-%d")
    else:
        target_date = pd.Timestamp.now("Asia/Kolkata").strftime("%Y-%m-%d")

    cache_age_sec = (time.time() - os.path.getmtime(cache_path)) if os.path.exists(cache_path) else 999999
    refresh_today = cache_age_sec > 7200

    to_fetch = []
    for t in tickers:
        if t == "^NSEI":
            continue
        existing = cached_data.get(t)
        if existing is None or existing.empty or force_refresh:
            to_fetch.append((t, period))
        else:
            last_bar = existing.index[-1].strftime("%Y-%m-%d")
            if last_bar < target_date or (last_bar == target_date and refresh_today):
                to_fetch.append((t, "1mo"))

    if not to_fetch:
        print(f"[CACHE HIT] All {len(cached_data)} symbols up-to-date through {target_date}.")
        return cached_data

    print(f"[SYNC] Refreshing {len(to_fetch)} stale/new symbols through {target_date}...")

    def _worker(item):
        sym, rng = item
        s = _new_yahoo_session()
        time.sleep(random.uniform(0.05, 0.25))
        return sym, rng, _fetch_yahoo_v8_direct(s, sym, range_str=rng)

    updated = 0
    with ThreadPoolExecutor(max_workers=6) as pool:
        futures = [pool.submit(_worker, item) for item in to_fetch]
        for idx, fut in enumerate(as_completed(futures), 1):
            sym, rng, df = fut.result()
            if df is not None and not df.empty:
                cached_data[sym] = _merge_ohlcv(cached_data.get(sym), df) if rng == "1mo" else df
                updated += 1
            if idx % 100 == 0 and cached_data:
                save_pickle_cache(cache_path, cached_data)
                print(f"[PROGRESS] {idx}/{len(to_fetch)} synced ({updated} updated)...")

    if cached_data:
        save_pickle_cache(cache_path, cached_data)
        print(f"[SAVED] Persisted {len(cached_data)} symbols ({updated} updated through {target_date}) to {cache_path}")

    return cached_data


def fetch_persistent_metadata(tickers, max_age_days=7, max_new_per_run=60):
    meta = {}
    if os.path.exists(META_CACHE):
        try:
            with open(META_CACHE, "r", encoding="utf-8") as f:
                meta = json.load(f)
        except Exception:
            meta = {}

    now_ts = time.time()
    fetched_count = 0

    for sym in tickers:
        entry = meta.get(sym, {})
        if (now_ts - entry.get("_updated_ts", 0)) < (max_age_days * 86400) and "sector" in entry:
            continue
        if fetched_count >= max_new_per_run:
            break

        try:
            info = yf.Ticker(sym).info or {}
            meta[sym] = {
                "name": info.get("shortName", sym),
                "sector": info.get("sector", "Unclassified"),
                "industry": info.get("industry", "Unclassified"),
                "marketCap": info.get("marketCap", 0),
                "operatingMargins": info.get("operatingMargins", 0),
                "returnOnEquity": info.get("returnOnEquity", 0),
                "revenueGrowth": info.get("revenueGrowth", 0),
                "earningsGrowth": info.get("earningsGrowth", 0),
                "_updated_ts": now_ts,
            }
            fetched_count += 1
            if fetched_count % 20 == 0:
                tmp = META_CACHE + ".tmp"
                with open(tmp, "w", encoding="utf-8") as f:
                    json.dump(meta, f, indent=2)
                os.replace(tmp, META_CACHE)
            time.sleep(random.uniform(0.35, 0.7))
        except Exception:
            if sym not in meta:
                meta[sym] = {"name": sym, "sector": "Unclassified", "_updated_ts": 0}

    if fetched_count > 0:
        tmp = META_CACHE + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(meta, f, indent=2)
        os.replace(tmp, META_CACHE)

    return meta