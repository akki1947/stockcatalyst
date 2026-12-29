import os
import time
import json
import random
import socket
import pickle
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


def fetch_chunked_ohlcv(tickers, period="1y", chunk_size=25, force_refresh=False):
    cache_path = OHLCV_5Y_CACHE if period == "5y" else OHLCV_1Y_CACHE
    cached_data = load_pickle_cache(cache_path)

    if not force_refresh and _is_cache_fresh(cache_path) and len(cached_data) >= len(tickers) * 0.85:
        print(f"[CACHE HIT] Loaded {len(cached_data)} symbols from {cache_path}")
        return cached_data

    missing = [t for t in tickers if t not in cached_data or force_refresh]
    if not missing:
        return cached_data

    chunks = [missing[i:i + chunk_size] for i in range(0, len(missing), chunk_size)]
    print(f"[FETCH] Downloading {len(missing)} symbols in {len(chunks)} chunks ({period})...")

    for idx, batch in enumerate(chunks, 1):
        retries = 3
        backoff = 2.0
        while retries > 0:
            try:
                df = yf.download(
                    tickers=batch,
                    period=period,
                    interval="1d",
                    group_by="ticker",
                    auto_adjust=True,
                    threads=False,
                    progress=False,
                )
                if df is not None and not df.empty:
                    if len(batch) == 1:
                        sym = batch[0]
                        sub = df.dropna(how="all")
                        if not sub.empty:
                            cached_data[sym] = sub
                    else:
                        lvl0 = df.columns.get_level_values(0)
                        for sym in batch:
                            if sym in lvl0:
                                sub = df[sym].dropna(how="all")
                                if not sub.empty:
                                    cached_data[sym] = sub
                break
            except Exception as exc:
                retries -= 1
                wait = backoff + random.uniform(0.5, 1.5)
                print(f"[WARN] Chunk {idx}/{len(chunks)} retry ({exc}) in {wait:.1f}s")
                time.sleep(wait)
                backoff *= 2.0

        time.sleep(random.uniform(1.0, 2.0))

    still_missing = [t for t in tickers if t not in cached_data]
    if still_missing:
        print(f"[RESCUE] Retrying {len(still_missing)} dropped symbols individually...")
        for sym in still_missing:
            try:
                single = yf.download(tickers=sym, period=period, interval="1d", auto_adjust=True, threads=False, progress=False)
                if single is not None and not single.empty:
                    if isinstance(single.columns, pd.MultiIndex):
                        single.columns = single.columns.get_level_values(0)
                    cached_data[sym] = single.dropna(how="all")
                time.sleep(random.uniform(1.0, 1.8))
            except Exception:
                pass

    if cached_data:
        save_pickle_cache(cache_path, cached_data)
        print(f"[SAVED] Persisted {len(cached_data)} symbols to {cache_path}")

    return cached_data


def fetch_persistent_metadata(tickers, max_age_days=7):
    meta = {}
    if os.path.exists(META_CACHE):
        try:
            with open(META_CACHE, "r", encoding="utf-8") as f:
                meta = json.load(f)
        except Exception:
            meta = {}

    now_ts = time.time()
    updated = False

    for sym in tickers:
        entry = meta.get(sym, {})
        if (now_ts - entry.get("_updated_ts", 0)) < (max_age_days * 86400) and "sector" in entry:
            continue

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
            updated = True
            time.sleep(random.uniform(0.5, 1.0))
        except Exception:
            if sym not in meta:
                meta[sym] = {"name": sym, "sector": "Unclassified", "_updated_ts": 0}

    if updated:
        tmp_path = META_CACHE + ".tmp"
        with open(tmp_path, "w", encoding="utf-8") as f:
            json.dump(meta, f, indent=2)
        os.replace(tmp_path, META_CACHE)

    return meta