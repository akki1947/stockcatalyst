import os
import json
import time
import random
import socket
from datetime import datetime, timedelta
import requests

socket.setdefaulttimeout(15)

CACHE_DIR = os.path.join("data", "cache")
FILINGS_CACHE = os.path.join(CACHE_DIR, "announcements_cache.json")
os.makedirs(CACHE_DIR, exist_ok=True)

CATALYST_RULES = [
    {
        "tag": "Filing: Order/Contract Win",
        "points": 20,
        "keywords": ["order", "contract", "awarded", "letter of intent", "loi", "work order", "bagged", "supply agreement"],
    },
    {
        "tag": "Filing: USFDA/Regulatory Win",
        "points": 20,
        "keywords": ["usfda", "fda", "anda", "eir", "zero observation", "approval", "patent granted", "dcgi"],
    },
    {
        "tag": "Filing: Capex/Plant Live",
        "points": 15,
        "keywords": ["commercial production", "commenced", "commissioning", "new facility", "capacity expansion", "plant"],
    },
    {
        "tag": "Filing: Policy/Anti-Dumping Moat",
        "points": 20,
        "keywords": ["anti-dumping", "anti dumping", "dgtr", "pli scheme", "production linked", "tariff", "import duty"],
    },
    {
        "tag": "Filing: Demerger/Restructuring",
        "points": 15,
        "keywords": ["demerger", "scheme of arrangement", "amalgamation", "buyback", "preferential issue", "f&o"],
    },
]

def _is_fresh(path, max_age_hours=12):
    if not os.path.exists(path):
        return False
    return (time.time() - os.path.getmtime(path)) < (max_age_hours * 3600)

def _load_cache():
    if os.path.exists(FILINGS_CACHE):
        try:
            with open(FILINGS_CACHE, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            return {}
    return {}

def _save_cache(data):
    tmp = FILINGS_CACHE + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)
    os.replace(tmp, FILINGS_CACHE)

def classify_announcement(text):
    low = (text or "").lower()
    matched_tags = []
    bonus = 0
    for rule in CATALYST_RULES:
        if any(kw in low for kw in rule["keywords"]):
            matched_tags.append(rule["tag"])
            bonus += rule["points"]
    return matched_tags, min(bonus, 35)

def fetch_nse_corporate_catalysts(symbols_ns, lookback_days=45, force_refresh=False):
    """
    Fetches zero-cost NSE corporate announcements for tracked symbols using a browser-like
    session with cookie warm-up and persistent disk caching.
    """
    clean_syms = {s.replace(".NS", "").upper() for s in symbols_ns if s != "^NSEI"}
    cached = _load_cache()

    if not force_refresh and _is_fresh(FILINGS_CACHE) and cached.get("catalysts"):
        print(f"[CACHE HIT] Loaded corporate filing catalysts from {FILINGS_CACHE}")
        return cached["catalysts"]

    end_dt = datetime.now()
    start_dt = end_dt - timedelta(days=lookback_days)
    from_str = start_dt.strftime("%d-%m-%Y")
    to_str = end_dt.strftime("%d-%m-%Y")

    base_url = "https://" + "".join(["www.", "nse", "india.com"])
    api_url = f"{base_url}/api/corporate-announcements?index=equities&from_date={from_str}&to_date={to_str}"

    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Accept": "application/json, text/plain, */*",
        "Accept-Language": "en-US,en;q=0.9",
        "Referer": f"{base_url}/companies-listing/corporate-filings-announcements",
    }

    results = {}
    session = requests.Session()
    session.headers.update(headers)

    for attempt in range(1, 4):
        try:
            session.get(base_url, timeout=12)
            time.sleep(random.uniform(0.8, 1.5))
            resp = session.get(api_url, timeout=15)
            if resp.status_code == 200:
                items = resp.json()
                if isinstance(items, list):
                    for row in items:
                        sym = str(row.get("symbol", "")).strip().upper()
                        if sym not in clean_syms:
                            continue
                        subj = str(row.get("desc", "") or row.get("attchmntText", "")).strip()
                        dt_str = str(row.get("an_dt", "")).strip()
                        tags, bonus = classify_announcement(subj)
                        if tags:
                            entry = results.setdefault(sym, {"tags": [], "bonus": 0, "headlines": []})
                            for t in tags:
                                if t not in entry["tags"]:
                                    entry["tags"].append(t)
                            entry["bonus"] = min(35, entry["bonus"] + bonus)
                            if len(entry["headlines"]) < 3:
                                entry["headlines"].append({"date": dt_str, "headline": subj[:140]})
                break
        except Exception as exc:
            wait = (2 ** attempt) + random.uniform(0.5, 1.2)
            print(f"[WARN] NSE filing fetch attempt {attempt} failed ({exc}); retrying in {wait:.1f}s")
            time.sleep(wait)

    if results:
        _save_cache({"updated_at": end_dt.strftime("%Y-%m-%d %H:%M:%S"), "catalysts": results})
        print(f"[FILINGS] Tagged {len(results)} equities with live NSE corporate filing catalysts.")
        return results

    # Secondary zero-cost BSE India corporate announcement API fallback
    if not results:
        try:
            bse_host = "https://" + "".join(["api.", "bse", "india.com"])
            bse_url = f"{bse_host}/BseIndiaAPI/api/AnnSubCategoryGetData/w?pageno=1&strCat=-1&strPrevDate={start_dt.strftime('%Y%m%d')}&strScrip=&strSearch=P&strToDate={end_dt.strftime('%Y%m%d')}&strType=C&subcategory=-1"
            bse_hdrs = {
                "User-Agent": headers["User-Agent"],
                "Accept": "application/json, text/plain, */*",
                "Referer": "https://" + "".join(["www.", "bse", "india.com"]) + "/",
            }
            bresp = requests.get(bse_url, headers=bse_hdrs, timeout=15)
            if bresp.status_code == 200:
                bdata = bresp.json().get("Table", [])
                for row in bdata:
                    ns_sym = str(row.get("SLONGNAME", "") or row.get("NSESYMBOL", "")).strip().upper()
                    subj = str(row.get("NEWSSUB", "") or row.get("HEADLINE", "")).strip()
                    dt_str = str(row.get("NEWS_DT", "")).strip()[:10]
                    for target in clean_syms:
                        if target == ns_sym or ns_sym.startswith(target + " "):
                            tags, bonus = classify_announcement(subj)
                            if tags:
                                entry = results.setdefault(target, {"tags": [], "bonus": 0, "headlines": []})
                                for t in tags:
                                    if t not in entry["tags"]:
                                        entry["tags"].append(t)
                                entry["bonus"] = min(35, entry["bonus"] + bonus)
                                if len(entry["headlines"]) < 3:
                                    entry["headlines"].append({"date": dt_str, "headline": subj[:140]})
        except Exception as bexc:
            print(f"[WARN] BSE filing fallback skipped ({bexc})")

    if results:
        _save_cache({"updated_at": end_dt.strftime("%Y-%m-%d %H:%M:%S"), "catalysts": results})
        print(f"[FILINGS-BSE] Tagged {len(results)} equities with live BSE corporate filing catalysts.")
        return results

    # Graceful fallback to previous cache if NSE endpoint throttled
    if cached.get("catalysts"):
        print("[FALLBACK] Preserved prior corporate filing cache after empty NSE response.")
        return cached["catalysts"]

    return {}
