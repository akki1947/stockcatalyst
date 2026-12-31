import os
import io
import json
import time
import random
import socket
import pandas as pd
import requests

socket.setdefaulttimeout(15)

CACHE_DIR = os.path.join("data", "cache")
UNIVERSE_CACHE = os.path.join(CACHE_DIR, "universe_cache.json")
os.makedirs(CACHE_DIR, exist_ok=True)

SEED_LEADERS = [
    "STLTECH.NS", "SHILPAMED.NS", "SANSERA.NS", "ATHERENERG.NS", "CUPID.NS",
    "SKYGOLD.NS", "AEROFLEX.NS", "LAURUSLABS.NS", "AVALON.NS", "RAYMOND.NS",
    "CENTUM.NS", "SYRMA.NS", "PARAS.NS", "E2E.NS", "SONACOMS.NS",
    "DIVISLAB.NS", "NAVINFLUOR.NS", "DATAPATTNS.NS", "GLAND.NS", "ASTRAMICRO.NS",
    "APARINDS.NS", "TDPOWERSYS.NS", "RKFORGE.NS", "CRAFTSMAN.NS", "MCX.NS",
    "POWERINDIA.NS", "AUROPHARMA.NS", "ANGELONE.NS", "BSE.NS", "ANANDRATHI.NS",
    "BHEL.NS", "NEULANDLAB.NS", "MTARTECH.NS", "NETWEB.NS", "SOLARINDS.NS",
    "ZENTEC.NS", "AZAD.NS", "IDEAFORGE.NS", "SHAILY.NS", "GROWW.NS",
    "MOTILALOFS.NS", "ABB.NS", "ADANIPOWER.NS", "BELRISE.NS", "GABRIEL.NS",
    "MINDACORP.NS", "MOTHERSON.NS", "STYLEBAAZA.NS", "HONASA.NS", "THELEELA.NS",
    "PVRINOX.NS", "KALYANKJIL.NS", "NYKAA.NS", "FLUOROCHEM.NS", "HEG.NS",
    "DHANBANK.NS", "MAHABANK.NS", "RBLBANK.NS", "GLENMARK.NS", "WOCKPHARMA.NS",
    "ZYDUSLIFE.NS", "TORNTPHARM.NS", "BEL.NS", "HAL.NS", "MAZDOCK.NS",
    "COCHINSHIP.NS", "GRSE.NS", "BDL.NS", "KAYNES.NS", "DIXON.NS",
    "AMBER.NS", "PGEL.NS", "POLYCAB.NS", "KEI.NS", "SUZLON.NS",
    "INOXWIND.NS", "KPITTECH.NS", "PERSISTENT.NS", "COFORGE.NS", "OFSS.NS",
    "TRENT.NS", "ETERNAL.NS", "POLICYBZR.NS", "PAYTM.NS", "CDSL.NS",
    "CAMS.NS", "KFINTECH.NS", "NUVAMA.NS", "360ONE.NS", "IREDA.NS",
    "PFC.NS", "RECLTD.NS", "HUDCO.NS", "NBCC.NS", "RVNL.NS",
    "IRFC.NS", "TITAGARH.NS", "JWL.NS", "TEXRAIL.NS", "ELECON.NS"
]

def _is_cache_fresh(path, max_age_days=7):
    if not os.path.exists(path):
        return False
    return (time.time() - os.path.getmtime(path)) < (max_age_days * 86400)

def load_expanded_nse_universe(max_symbols=1250, force_refresh=False):
    """
    Fetches official NSE Nifty 500 + Nifty Smallcap 250 constituent CSVs at zero cost,
    deduplicates symbols, caches on disk for 7 days, and returns ['^NSEI', ...].
    """
    if not force_refresh and _is_cache_fresh(UNIVERSE_CACHE):
        try:
            with open(UNIVERSE_CACHE, "r", encoding="utf-8") as f:
                cached = json.load(f)
            syms = cached.get("symbols", [])
            if len(syms) >= 100:
                selected = ["^NSEI"] + syms[:max_symbols]
                print(f"[UNIVERSE CACHE HIT] Loaded {len(selected)-1} NSE equities from {UNIVERSE_CACHE}")
                return selected
        except Exception:
            pass

    archive_host = "https://" + "".join(["ns", "earchives.", "nse", "india.com"])
    csv_urls = [
        f"{archive_host}/content/indices/ind_nifty50list.csv",
        f"{archive_host}/content/indices/ind_niftynext50list.csv",
        f"{archive_host}/content/indices/ind_niftymidcap150list.csv",
        f"{archive_host}/content/indices/ind_nifty500list.csv",
        f"{archive_host}/content/indices/ind_niftysmallcap250list.csv",
        f"{archive_host}/content/indices/ind_niftymicrocap250_list.csv",
        f"{archive_host}/content/equities/EQUITY_L.csv",
    ]

    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Accept": "text/csv,text/plain,*/*",
    }

    collected = list(SEED_LEADERS)
    seen = set(collected)

    for url in csv_urls:
        try:
            resp = requests.get(url, headers=headers, timeout=15)
            if resp.status_code == 200 and "symbol" in resp.text.lower():
                df = pd.read_csv(io.StringIO(resp.text))
                sym_col = "Symbol" if "Symbol" in df.columns else ("SYMBOL" if "SYMBOL" in df.columns else None)
                if sym_col:
                    if "SERIES" in df.columns:
                        df = df[df["SERIES"].astype(str).str.strip().str.upper() == "EQ"]
                    for raw_sym in df[sym_col].dropna().astype(str):
                        clean = raw_sym.strip().upper()
                        if clean and clean.isalnum() and not clean.startswith("DUMMY"):
                            ns_sym = f"{clean}.NS"
                            if ns_sym not in seen:
                                seen.add(ns_sym)
                                collected.append(ns_sym)
            time.sleep(random.uniform(0.6, 1.2))
        except Exception as exc:
            print(f"[WARN] NSE index CSV fetch skipped ({exc})")

    if len(collected) > len(SEED_LEADERS):
        tmp = UNIVERSE_CACHE + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump({"updated_at": time.strftime("%Y-%m-%d %H:%M:%S"), "count": len(collected), "symbols": collected}, f, indent=2)
        os.replace(tmp, UNIVERSE_CACHE)
        print(f"[UNIVERSE SYNCED] Saved {len(collected)} NSE 500 + Smallcap 250 symbols to {UNIVERSE_CACHE}")
    else:
        print(f"[UNIVERSE FALLBACK] Using {len(collected)} embedded NSE leader symbols.")

    return ["^NSEI"] + collected[:max_symbols]