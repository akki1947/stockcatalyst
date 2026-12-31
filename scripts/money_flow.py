import math
import pandas as pd
import numpy as np

THEME_MAP = {
    "Defence": ["HAL", "BEL", "MAZDOCK", "COCHINSHIP", "GRSE", "BDL", "DATAPATTNS", "PARAS", "ASTRAMICRO", "ZENTEC", "IDEAFORGE", "MTARTECH", "SOLARINDS", "BEML", "MIDHANI", "DCXINDIA"],
    "Pharma CDMO": ["DIVISLAB", "LAURUSLABS", "SYNGENE", "SUVENPHAR", "NEULANDLAB", "PIRAMALPHAR", "GLAND", "SHILPAMED", "AUROPHARMA", "NAVINFLUOR", "FLUOROCHEM", "JUBLINGREA"],
    "Auto Components": ["BELRISE", "SONACOMS", "SANSERA", "MOTHERSON", "MINDACORP", "GABRIEL", "CRAFTSMAN", "RKFORGE", "ENDURANCE", "UNO MINDA", "UNOMINDA", "BHARATFORG", "BOSCHLTD", "EXIDEIND", "AMARAJABAT"],
    "Capital Markets": ["BSE", "MCX", "CDSL", "CAMS", "KFINTECH", "ANGELONE", "MOTILALOFS", "NUVAMA", "360ONE", "ANANDRATHI", "IEX", "GROWW"],
    "Electronics (EMS)": ["KAYNES", "DIXON", "AMBER", "PGEL", "SYRMA", "AVALON", "CENTUM", "CYIENTDLM", "ELIN", "DCXINDIA"],
    "Power T&D Equipment": ["POWERINDIA", "ABB", "SIEMENS", "CGPOWER", "TRITURBINE", "TDPOWERSYS", "APARINDS", "KEI", "POLYCAB", "VOLTAMP", "SCHNEIDER", "GET&D", "GVT&D"],
    "Renewable Energy": ["SUZLON", "INOXWIND", "WAAREEENER", "PREMIERENE", "TATAPOWER", "ADANIGREEN", "JSWENERGY", "NTPCGREEN", "IREDA", "KPIGREEN", "BORORENEW"],
    "Railways & Infra": ["RVNL", "IRFC", "IRCTC", "TITAGARH", "JWL", "TEXRAIL", "RITES", "RAILTEL", "NBCC", "HUDCO", "BEML"],
    "Gold & Jewellery": ["TITAN", "KALYANKJIL", "SENCO", "SKYGOLD", "THANGAMAYL", "PCJEWELLER"],
    "Hospitals & Diagnostics": ["APOLLOHOSP", "MAXHEALTH", "FORTIS", "MEDANTA", "NARAYANHRT", "ASTERDM", "LALPATHLAB", "METROPOLIS", "VIJAYA", "KIMS"],
    "Semiconductors & AI Tech": ["NETWEB", "E2E", "TATAELXSI", "KPITTECH", "PERSISTENT", "COFORGE", "OFSS", "KAYNES", "MOSCHIP", "SPELS"],
    "Travel & Hospitality": ["INDHOTEL", "THELEELA", "EIHOTEL", "CHALET", "LEMONTREE", "INDIGO", "IXIGO", "EASEMYTRIP"],
    "Cables & Wires": ["POLYCAB", "KEI", "FINCABLES", "RRKABEL", "APARINDS", "UNIVERSCBL"],
    "Telecom & Digital Infra": ["BHARTIARTL", "INDUSTOWER", "TATACOMM", "STLTECH", "HFCL", "TEJASNET", "ITI"],
    "Electric Vehicles": ["OLECTRA", "TATAMOTORS", "M&M", "ATHERENERG", "EXIDEIND", "SONACOMS", "KPITTECH", "TVSMOTOR", "BAJAJ-AUTO"],
}

def _safe_num(val, default=0.0):
    try:
        f = float(val)
        return f if math.isfinite(f) else default
    except Exception:
        return default

def assign_themes(symbol, sector, industry):
    sym = symbol.replace(".NS", "").upper()
    matched = [th for th, syms in THEME_MAP.items() if sym in syms]
    if not matched:
        ind = (industry or "").lower()
        sec = (sector or "").lower()
        if "pharma" in ind or "biotech" in ind or "healthcare" in sec:
            matched.append("Pharma & Healthcare")
        elif "bank" in ind or "financial" in sec or "capital" in ind:
            matched.append("Financials & Lending")
        elif "software" in ind or "it " in ind or "technology" in sec:
            matched.append("IT & Digital Platforms")
        elif "chemical" in ind or "basic materials" in sec:
            matched.append("Specialty Chemicals")
        elif "auto" in ind or "consumer cyclical" in sec:
            matched.append("Consumer & Auto")
        elif "industrial" in sec or "machinery" in ind or "engineering" in ind:
            matched.append("Industrial Engineering")
        else:
            matched.append(sector if sector and sector != "Unclassified" else "Broad Market")
    return matched

def compute_money_flow_payload(ohlcv_dict, meta_dict):
    """
    Computes multi-timeframe (1D, 1W=5D, 1M=20D, 3M=60D) institutional rupee turnover
    inflows and outflows (in Rs Crores) using Chaikin Money Flow Multiplier weighting.
    """
    windows = {"1D": 1, "1W": 5, "1M": 20, "3M": 60}
    stock_flows = []

    for sym, df in ohlcv_dict.items():
        if sym == "^NSEI" or sym.startswith("DUMMY") or df is None or len(df) < 65:
            continue
        clean_sym = sym.replace(".NS", "")
        info = meta_dict.get(sym, {})
        sector = info.get("sector") or "Unclassified"
        industry = info.get("industry") or sector
        name = info.get("name") or clean_sym
        themes = assign_themes(clean_sym, sector, industry)

        c = df["Close"].astype(float)
        h = df["High"].astype(float)
        l = df["Low"].astype(float)
        v = df["Volume"].fillna(0.0).astype(float)

        prev_c = c.shift(1)
        hl_span = (h - l).replace(0, np.nan)
        mfm = (((c - l) - (h - c)) / hl_span).fillna(0.0).clip(-1.0, 1.0)
        turnover_cr = (c * v) / 1e7
        avg_turn_60 = float(turnover_cr.tail(60).mean()) if len(turnover_cr) >= 60 else 0.0

        tf_stats = {}
        for label, win in windows.items():
            c_sub = c.tail(win)
            pc_sub = prev_c.tail(win)
            t_sub = turnover_cr.tail(win)
            m_sub = mfm.tail(win)

            up_mask = c_sub > pc_sub
            dn_mask = c_sub < pc_sub

            in_cr = float((t_sub[up_mask] * m_sub[up_mask].clip(lower=0.25)).sum())
            out_cr = float((t_sub[dn_mask] * (-m_sub[dn_mask]).clip(lower=0.25)).sum())
            ret_pct = float(((c.iloc[-1] / c.iloc[-1 - win]) - 1.0) * 100.0) if len(c) > win else 0.0
            vel = float(t_sub.mean() / avg_turn_60) if avg_turn_60 > 0 else 1.0

            tf_stats[label] = {
                "in_cr": round(_safe_num(in_cr), 1),
                "out_cr": round(_safe_num(out_cr), 1),
                "net_cr": round(_safe_num(in_cr - out_cr), 1),
                "ret_pct": round(_safe_num(ret_pct), 2),
                "vel": round(_safe_num(vel, 1.0), 2),
            }

        stock_flows.append({
            "symbol": clean_sym,
            "name": name,
            "sector": sector,
            "industry": industry,
            "themes": themes,
            "price": round(_safe_num(c.iloc[-1]), 2),
            "flows": tf_stats,
        })

    return {
        "windows": ["1D", "1W", "1M", "3M"],
        "stocks": stock_flows,
    }