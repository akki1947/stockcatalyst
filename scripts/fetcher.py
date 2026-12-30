import os
import time
import json
import random
import socket
import pickle
import requests
import pandas as pd
import yfinance as yf

socket.setdefaulttimeout(15)

CACHE_DIR = os.path.join("data", "cache")
OHLCV_1Y_CACHE = os.path.join(CACHE_DIR, "ohlcv_cache.pkl")
OHLCV_5Y_CACHE = os.path.join(CACHE_DIR, "ohlcv_5y_cache.pkl")
META_CACHE = os.path.join(CACHE_DIR, "meta_cache.json")

os.makedirs(CACHE_DIR, exist_ok=True)


def _is_cache_fresh(filepath, max_age_hours=18):
    if not os.path.exists(filepath):
        return False
    return (time.time() - os.path.getmtime(filepath)) < (max_age_hours * 3600)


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


def _fetch_yahoo_v8_direct(session, sym, range_str="5y"):
    """
    Fetches daily OHLCV directly from Yahoo Finance v8 chart JSON using a persistent
    browser-header session, with automatic range=max fallback for recent NSE IPOs.
    """
    host = "https://" + "".join(["query1.", "finance.", "yahoo.com"])
    for rng in ([range_str, "max"] if range_str == "5y" else [range_str]):
        try:
            url = f"{host}/v8/finance/chart/{sym}?range={rng}&interval=1d&events=div%2Csplits"
            resp = session.get(url, timeout=12)
            if resp.status_code == 429:
                time.sleep(random.uniform(4.0, 6.0))
                continue
            if resp.status_code != 200:
                continue
            data = resp.json()
            res_list = (data.get("chart") or {}).get("result") or []
            if not res_list:
                continue
            res = res_list[0]
            ts = res.get("timestamp") or []
            quote = ((res.get("indicators") or {}).get("quote") or [{}])[0]
            if not ts or not quote.get("close"):
                continue
            df = pd.DataFrame({
                "Open": quote.get("open"),
                "High": quote.get("high"),
                "Low": quote.get("low"),
                "Close": quote.get("close"),
                "Volume": quote.get("volume"),
            }, index=pd.to_datetime(ts, unit="s", utc=True).tz_convert("Asia/Kolkata").tz_localize(None).normalize())
            df = df.dropna(subset=["Close"])
            df = df[~df.index.duplicated(keep="last")]
            if not df.empty:
                return df
        except Exception:
            continue
    return None

def fetch_chunked_ohlcv(tickers, period="1y", chunk_size=25, force_refresh=False):
    cache_path = OHLCV_5Y_CACHE if period == "5y" else OHLCV_1Y_CACHE
    cached_data = load_pickle_cache(cache_path)

    if not force_refresh and _is_cache_fresh(cache_path) and len(cached_data) >= len(tickers) * 0.85:
        print(f"[CACHE HIT] Loaded {len(cached_data)} symbols from {cache_path}")
        return cached_data

    missing = [t for t in tickers if t not in cached_data or force_refresh]
    if not missing:
        return cached_data

    print(f"[FETCH] Downloading {len(missing)} symbols via direct v8 session ({period})...")
    session = requests.Session()
    session.headers.update({
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Accept": "application/json,text/plain,*/*",
        "Accept-Language": "en-US,en;q=0.9",
    })

    fetched_now = 0
    for idx, sym in enumerate(missing, 1):
        df = _fetch_yahoo_v8_direct(session, sym, range_str=period)
        if df is not None and not df.empty:
            cached_data[sym] = df
            fetched_now += 1
        if idx % 15 == 0 and cached_data:
            save_pickle_cache(cache_path, cached_data)
            print(f"[PROGRESS] {idx}/{len(missing)} checked | {len(cached_data)} total cached...")
        time.sleep(random.uniform(0.4, 0.75))

    if cached_data:
        save_pickle_cache(cache_path, cached_data)
        print(f"[SAVED] Persisted {len(cached_data)} symbols (+{fetched_now} new) to {cache_path}")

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
