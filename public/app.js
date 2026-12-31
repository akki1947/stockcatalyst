const e = React.createElement;

const HELP_TEXT = {
  bestSector: "The sector with the highest share of stocks breaking out on strong buying volume right now. Big winners usually move together by sector first.",
  earlyBreakouts: "Stocks scoring 75+ out of 100: beating the Nifty 50, trading above key moving averages, with above-average buying volume or fresh company orders.",
  liveFilings: "Stocks that recently filed real business news on NSE/BSE such as new order wins, USFDA approvals, capacity expansion, or demergers.",
  backtestWin: "Tested across 746 NSE stocks over 5 years (1,790 trades): 64.41% of these setups were higher after 6 months, with an average gain of +18.02%.",
  sectorHeatmap: "Click any sector box to filter the screener to that industry. Green boxes are beating the Nifty 50 with active breakouts.",
  catalystDrivers: "Shows which exact triggers are active across the market today. Click any bar to list the stocks firing that trigger.",
  sectorBreadth: "Compares all NSE sectors by average 1-month return vs Nifty 50 and how many stocks in each sector are in a strong uptrend.",
  topSetups: "Top 10 stocks combining strong price momentum, heavy buying volume, healthy profit margins, and fresh business catalysts. Click any row for full details.",
  cmp: "Current Market Price in Rupees (INR).",
  vsNifty: "How much this stock gained or lost compared to the Nifty 50 over the last 1 month (20 trading days).",
  gain3m: "Total price return over the last 3 months (60 trading days).",
  volume: "Recent 5-day average volume compared to 20-day average volume. Above 1.3x means buyers are stepping in aggressively.",
  margin: "Operating Profit Margin (%): higher margins show stronger business quality and pricing power.",
  score: "Setup Score (0 to 100): combines price strength, buying volume, profit margin, and fresh NSE announcements. 75+ = Strong Early Breakout."
};

function InfoTip(props) { return null;
  const [open, setOpen] = React.useState(false);
  const posClass = props.pos === "left"
    ? "top-full mt-2 right-0"
    : "top-full mt-2 left-1/2 -translate-x-1/2";
  return e(
    "span",
    {
      className: "relative inline-flex items-center ml-1.5 align-middle",
      onMouseEnter: function () { setOpen(true); },
      onMouseLeave: function () { setOpen(false); },
      onClick: function (ev) { ev.stopPropagation(); setOpen(!open); }
    },
    e(
      "button",
      {
        type: "button",
        "aria-label": "Explanation",
        className: "w-4 h-4 rounded-full bg-slate-800 hover:bg-sky-500/30 text-slate-300 hover:text-sky-200 border border-slate-600 text-[10px] font-bold inline-flex items-center justify-center"
      },
      "?"
    ),
    open
      ? e(
          "div",
          {
            className: "fixed sm:absolute z-50 w-64 p-3 rounded-lg bg-slate-950 border border-slate-700 shadow-2xl text-[11px] font-normal normal-case tracking-normal text-slate-200 leading-relaxed pointer-events-none " + posClass
          },
          props.text
        )
      : null
  );
}

function formatInr(val) {
  if (val === null || val === undefined || isNaN(val)) return "--";
  return "Rs " + Number(val).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatIstTimestamp(utcStr) {
  if (!utcStr) return "NSE Sync Pending";
  const iso = String(utcStr).replace(" UTC", "Z").replace(" ", "T");
  const d = new Date(iso);
  if (isNaN(d.getTime())) return String(utcStr);

  const istParts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).formatToParts(d);

  const map = {};
  istParts.forEach(function (p) { map[p.type] = p.value; });
  const hh = Number(map.hour || 0);
  const mm = Number(map.minute || 0);
  const mins = hh * 60 + mm;
  const isWeekday = ["Mon", "Tue", "Wed", "Thu", "Fri"].indexOf(map.weekday) >= 0;
  const isNseOpen = isWeekday && mins >= (9 * 60 + 15) && mins <= (15 * 60 + 30);

  const formatted = d.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true
  }).toUpperCase() + " IST";

  const sessionTag = isNseOpen ? "NSE LIVE" : "NSE EOD (3:30 PM IST)";
  return sessionTag + " | Synced: " + formatted;
}
function ScreenerGuideBanner() {
  const [open, setOpen] = React.useState(false);
  const steps = [
    {
      step: "1. CHECK MONEY FLOW FIRST",
      title: "Spot Institutional Sector & Theme Inflows",
      body: "Open the Money Flow tab and toggle between Themes, Sectors, and 1D / 1W / 1M timeframes. Focus on top rows with wide green inflow bars and positive % price change."
    },
    {
      step: "2. FILTER HIGH-CONVICTION SETUPS",
      title: "Use Score 75+ & Leading Sector Filters",
      body: "In All Stocks Table, filter by Strong Early Breakouts (75+) or select the top-performing sector. Prioritize stocks with 1W Vol (5D/20D) >= 1.3x and positive 1M vs Nifty alpha."
    },
    {
      step: "3. VERIFY LIVE NSE CATALYSTS",
      title: "Look for Filing: Badges & High Margins",
      body: "Search 'Filing:' in the search bar or click any stock row to read recent NSE/BSE order wins, USFDA approvals, capacity expansions, and operating profit margins (15%+)."
    },
    {
      step: "4. EXPORT & MANAGE RISK",
      title: "Download TradingView CSV & Avoid Chasing",
      body: "Click Download CSV or Download Top Breakouts for TradingView import. Avoid chasing extended vertical spikes (>18% 1W move); enter near 20-day support with a strict stop-loss."
    }
  ];

  return e(
    "div",
    { className: "bg-slate-900 border border-slate-800 rounded-xl p-4 mb-4" },
    e(
      "div",
      { className: "flex flex-wrap items-center justify-between gap-3" },
      e("div", { className: "flex items-center gap-2.5" },
        e("span", { className: "px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded bg-sky-500/20 text-sky-300 border border-sky-500/40" }, "SCREENER DIRECTIVES"),
        e("span", { className: "text-xs sm:text-sm font-bold text-white" }, "How to Use This Screener: 4-Step Institutional Workflow")
      ),
      e(
        "button",
        {
          type: "button",
          onClick: function () { setOpen(!open); },
          className: "px-3 py-1 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
        },
        open ? "Hide Instructions" : "How to Use"
      )
    ),
    open
      ? e(
          "div",
          { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mt-3.5 pt-3.5 border-t border-slate-800" },
          steps.map(function (st) {
            return e(
              "div",
              { key: st.step, className: "bg-slate-950/80 border border-slate-800 rounded-lg p-3" },
              e("span", { className: "inline-block text-[10px] font-mono font-bold text-emerald-300 mb-1" }, st.step),
              e("div", { className: "text-xs font-bold text-white mb-1" }, st.title),
              e("p", { className: "text-[11px] text-slate-300 leading-relaxed" }, st.body)
            );
          })
        )
      : null
  );
}

function exportWatchlistCsv(rows, prefix) {
  const headers = new Array(
    "Symbol",
    "TradingView_Symbol",
    "Company",
    "Sector",
    "Price_INR",
    "Vs_Nifty_1M_Pct",
    "Return_3M_Pct",
    "Volume_vs_Avg",
    "Profit_Margin_Pct",
    "Setup_Score",
    "Catalysts",
    "Latest_NSE_Filings"
  );
  function esc(v) {
    return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
  }
  const lines = new Array(headers.join(","));
  rows.forEach(function (r) {
    const headlines = (r.filing_headlines || new Array())
      .map(function (h) { return (h.date || "") + " " + (h.headline || ""); })
      .join(" | ");
    lines.push(new Array(
      esc(r.symbol),
      esc("NSE:" + r.symbol),
      esc(r.name),
      esc(r.sector),
      Number(r.price || 0).toFixed(2),
      Number(r.rs_alpha_pct || 0).toFixed(2),
      Number(r.ret_60d_pct || 0).toFixed(2),
      Number(r.vol_ratio || 0).toFixed(2),
      Number(r.opm_pct || 0).toFixed(1),
      Number(r.catalyst_score || 0),
      esc((r.signals || new Array()).join("; ")),
      esc(headlines)
    ).join(","));
  });
  const blob = new Blob([lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "stockcatalyst_" + prefix + "_" + new Date().toISOString().slice(0, 10) + ".csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function toPlainSignal(tag) {
  const map = {
    "RS Divergence": "Beating Nifty 50",
    "Above 50 EMA": "Price Above 50-Day Avg",
    "Volume Pocket Pivot": "Heavy Buying Volume",
    "High Operating Margin": "High Profit Margin (15%+)",
    "Revenue Inflection": "Sales Growth Picking Up",
    "Base Consolidation": "Building Base"
  };
  return map[tag] || tag;
}

function getScoreBadge(score) {
  if (score >= 75) {
    return {
      label: "Strong Setup",
      badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40"
    };
  }
  if (score >= 45) {
    return {
      label: "Watchlist",
      badgeClass: "bg-amber-500/15 text-amber-300 border-amber-500/40"
    };
  }
  return {
    label: "Early / Quiet",
    badgeClass: "bg-slate-800 text-slate-400 border-slate-700"
  };
}

function getSignalBadgeClass(tag) {
  if (tag.indexOf("Filing:") === 0) {
    return "bg-amber-500/20 text-amber-200 border-amber-400/50 font-semibold";
  }
  if (tag === "RS Divergence" || tag === "Volume Pocket Pivot") {
    return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
  }
  return "bg-sky-500/15 text-sky-300 border-sky-500/30";
}
function SectorHeatmapGrid(props) {
  const candidates = props.candidates || new Array();
  const selectedSector = props.selectedSector || "ALL";
  const map = {};
  candidates.forEach(function (c) {
    const s = c.sector || "Other";
    if (!map[s]) map[s] = { sector: s, count: 0, strong: 0, rsSum: 0 };
    map[s].count += 1;
    map[s].rsSum += Number(c.rs_alpha_pct || 0);
    if (c.catalyst_score >= 75) map[s].strong += 1;
  });

  const sectors = Object.values(map)
    .filter(function (t) { return t.sector !== "Unclassified" && t.count >= 5; })
    .map(function (t) {
      t.avgRs = t.rsSum / Math.max(t.count, 1);
      t.score = t.strong * 5 + t.avgRs * 3;
      return t;
    })
    .sort(function (a, b) { return b.score - a.score; });

  return e(
    "div",
    { className: "bg-slate-900 border border-slate-800 rounded-xl p-5" },
    e(
      "div",
      { className: "flex items-center justify-between mb-3" },
      e("div", null,
        e("h3", { className: "text-base font-bold text-white flex items-center" },
          "1. Which Sectors Are Leading Right Now",
          e(InfoTip, { text: HELP_TEXT.sectorHeatmap })
        ),
        e("p", { className: "text-xs text-slate-400 mt-0.5" }, "Click any sector box to filter stocks in that industry")
      ),
      selectedSector !== "ALL"
        ? e("button", {
            onClick: function () { props.onSelectSector("ALL"); },
            className: "px-2.5 py-1 text-xs font-semibold rounded bg-slate-800 text-sky-300 border border-slate-700 hover:bg-slate-700"
          }, "Show All Sectors")
        : null
    ),
    e(
      "div",
      { className: "grid grid-cols-2 sm:grid-cols-3 gap-2.5" },
      sectors.map(function (t) {
        const isSel = selectedSector === t.sector;
        const cardTone = t.avgRs >= 1.5
          ? "bg-emerald-500/15 border-emerald-500/40 hover:border-emerald-400"
          : t.avgRs >= 0
          ? "bg-sky-500/15 border-sky-500/40 hover:border-sky-400"
          : "bg-slate-950/80 border-slate-800 hover:border-slate-600";
        return e(
          "button",
          {
            key: t.sector,
            onClick: function () { props.onSelectSector(isSel ? "ALL" : t.sector); },
            className: "p-3 rounded-lg border text-left transition-all " + cardTone + (isSel ? " ring-2 ring-white" : "")
          },
          e("div", { className: "text-xs font-bold text-white truncate" }, t.sector),
          e("div", { className: "mt-1.5 flex items-baseline justify-between" },
            e("span", { className: "text-sm font-extrabold font-mono " + (t.avgRs >= 0 ? "text-emerald-400" : "text-rose-400") },
              (t.avgRs >= 0 ? "+" : "") + t.avgRs.toFixed(1) + "% vs Nifty"
            ),
            e("span", { className: "text-[11px] font-mono text-slate-300" }, t.strong + " strong")
          ),
          e("div", { className: "text-[11px] text-slate-400 mt-0.5" }, t.count + " stocks tracked")
        );
      })
    )
  );
}

function CatalystDriversCard(props) {
  const candidates = props.candidates || new Array();
  const activeSignal = props.activeSignal || "ALL";
  const counts = {};

  candidates.forEach(function (c) {
    (c.signals || new Array()).forEach(function (sig) {
      if (sig === "Base Consolidation") return;
      counts[sig] = (counts[sig] || 0) + 1;
    });
  });

  const rows = Object.keys(counts)
    .map(function (k) { return { raw: k, label: toPlainSignal(k), count: counts[k] }; })
    .sort(function (a, b) { return b.count - a.count; })
    .slice(0, 7);

  const maxVal = Math.max.apply(null, rows.map(function (r) { return r.count; }).concat(1));

  return e(
    "div",
    { className: "bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between" },
    e(
      "div",
      { className: "flex items-center justify-between mb-3" },
      e("div", null,
        e("h3", { className: "text-base font-bold text-white flex items-center" },
          "2. What Is Moving Stocks Today",
          e(InfoTip, { text: HELP_TEXT.catalystDrivers })
        ),
        e("p", { className: "text-xs text-slate-400 mt-0.5" }, "Click any catalyst bar to see matching stocks")
      ),
      activeSignal !== "ALL"
        ? e("button", {
            onClick: function () { props.onSelectSignal("ALL"); },
            className: "px-2.5 py-1 text-xs font-semibold rounded bg-slate-800 text-amber-300 border border-slate-700"
          }, "Clear Filter")
        : null
    ),
    e(
      "div",
      { className: "space-y-3 my-auto" },
      rows.map(function (r) {
        const pct = Math.max(8, Math.round((r.count / maxVal) * 100));
        const isFiling = r.raw.indexOf("Filing:") === 0;
        const isSel = activeSignal === r.raw;
        return e(
          "div",
          {
            key: r.raw,
            onClick: function () { props.onSelectSignal(isSel ? "ALL" : r.raw); },
            className: "p-2 rounded-lg cursor-pointer transition-colors " + (isSel ? "bg-slate-800 ring-1 ring-sky-400" : "hover:bg-slate-800/50")
          },
          e("div", { className: "flex items-center justify-between text-xs mb-1.5" },
            e("span", { className: "font-semibold " + (isFiling ? "text-amber-300" : "text-slate-100") }, r.label),
            e("span", { className: "font-mono font-bold text-slate-300" }, r.count + " stocks")
          ),
          e("div", { className: "w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800" },
            e("div", {
              className: "h-full rounded-full " + (isFiling ? "bg-amber-400" : "bg-sky-400"),
              style: { width: pct + "%" }
            })
          )
        );
      })
    )
  );
}

function TopBreakoutListCard(props) {
  const topList = (props.candidates || new Array()).slice(0, 10);

  return e(
    "div",
    { className: "bg-slate-900 border border-slate-800 rounded-xl p-5" },
    e(
      "div",
      { className: "flex items-center justify-between mb-3" },
      e("div", null,
        e("h3", { className: "text-base font-bold text-white flex items-center" },
          "3. Top 10 Early Breakout Stocks Today",
          e(InfoTip, { text: HELP_TEXT.topSetups })
        ),
        e("p", { className: "text-xs text-slate-400 mt-0.5" }, "Click any stock to read its full business & price details")
      ),
      e(
        "button",
        {
          onClick: props.onOpenScreener,
          className: "px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-colors"
        },
        "See All " + (props.totalCount || 0) + " Stocks ->"
      )
    ),
    e(
      "div",
      { className: "divide-y divide-slate-800/80" },
      topList.length === 0 ? e("div", { className: "py-8 text-center text-xs text-slate-400" }, "No stocks match this exact filter combination. Click Show All Sectors or Clear Filter above.") : topList.map(function (c, idx) {
        const badges = (c.signals || new Array()).filter(function (s) { return s !== "Base Consolidation"; }).slice(0, 2);
        return e(
          "div",
          {
            key: c.symbol,
            onClick: function () { props.onSelectStock(c); },
            className: "py-2.5 px-2 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 hover:bg-slate-800/50 rounded-lg cursor-pointer transition-colors"
          },
          e(
            "div",
            { className: "min-w-0 flex-1" },
            e("div", { className: "flex items-center gap-2" },
              e("span", { className: "text-xs font-mono text-slate-500" }, "#" + (idx + 1)),
              e("span", { className: "font-bold text-sm text-white" }, c.symbol),
              e("span", { className: "text-xs text-slate-400 truncate" }, c.sector)
            ),
            e(
              "div",
              { className: "flex flex-wrap gap-1 mt-1" },
              badges.map(function (b) {
                return e("span", { key: b, className: "px-2 py-0.5 text-[10px] rounded border " + getSignalBadgeClass(b) }, toPlainSignal(b));
              })
            )
          ),
          e(
            "div",
            { className: "flex items-center gap-4 text-right font-mono text-xs shrink-0" },
            e("div", null,
              e("div", { className: "text-slate-400 text-[10px]" }, "1M vs Nifty"),
              e("div", { className: "font-bold " + (c.rs_alpha_pct >= 0 ? "text-emerald-400" : "text-rose-400") },
                (c.rs_alpha_pct >= 0 ? "+" : "") + c.rs_alpha_pct.toFixed(1) + "%"
              )
            ),
            e("div", null,
              e("div", { className: "text-slate-400 text-[10px]" }, "Volume"),
              e("div", { className: "font-bold " + (c.vol_ratio >= 1.3 ? "text-purple-300" : "text-slate-200") },
                c.vol_ratio.toFixed(2) + "x"
              )
            ),
            e("div", null,
              e("div", { className: "text-slate-400 text-[10px]" }, "Score"),
              e("div", { className: "font-extrabold text-emerald-300" }, c.catalyst_score + "/100")
            )
          )
        );
      })
    )
  );
}

function SectorUptrendCard(props) {
  const candidates = props.candidates || new Array();
  const selectedSector = props.selectedSector || "ALL";
  const map = {};
  candidates.forEach(function (c) {
    const s = c.sector || "Other";
    if (!map[s]) map[s] = { sector: s, total: 0, uptrend: 0 };
    map[s].total += 1;
    if (c.ret_60d_pct > 0 && c.rs_alpha_pct > 0) map[s].uptrend += 1;
  });

  const list = Object.values(map)
    .filter(function (x) { return x.sector !== "Unclassified" && x.total >= 5; })
    .map(function (x) {
      x.pct = Math.round((x.uptrend / Math.max(x.total, 1)) * 100);
      return x;
    })
    .sort(function (a, b) { return b.pct - a.pct; });

  return e(
    "div",
    { className: "bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between" },
    e(
      "div",
      { className: "mb-3" },
e("h3", { className: "text-base font-bold text-white flex items-center" },
"4. Sector Uptrend Strength (% of Stocks Rising)",
e(InfoTip, { text: HELP_TEXT.sectorBreadth })
),
e("p", { className: "text-xs text-slate-400 mt-0.5" }, "Higher % means broad buying across the whole sector, not just 1 stock")
),
e(
"div",
{ className: "space-y-3 my-auto" },
list.map(function (item) {
const isSel = selectedSector === item.sector;
return e(
"div",
{
key: item.sector,
onClick: function () { props.onSelectSector(isSel ? "ALL" : item.sector); },
className: "cursor-pointer p-1.5 rounded-lg transition-colors " + (isSel ? "bg-slate-800 ring-1 ring-emerald-400" : "hover:bg-slate-800/50")
},
e("div", { className: "flex items-center justify-between text-xs mb-1" },
e("span", { className: "font-semibold text-white" }, item.sector),
e("span", { className: "font-mono text-slate-300" }, item.uptrend + "/" + item.total + " rising (" + item.pct + "%)")
),
e("div", { className: "w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800" },
e("div", {
className: "h-full rounded-full " + (item.pct >= 40 ? "bg-emerald-400" : "bg-sky-400"),
style: { width: Math.max(4, item.pct) + "%" }
})
)
);
})
)
);
}
function StockDetailDrawer(props) {
const row = props.stock;
const onClose = props.onClose;
React.useEffect(function () {
  if (!row) return;
  const prevOverflow = document.body.style.overflow;
  document.body.style.overflow = "hidden";
  function handleKeyDown(ev) {
    if (ev.key === "Escape" && onClose) onClose();
  }
  window.addEventListener("keydown", handleKeyDown);
  return function () {
    document.body.style.overflow = prevOverflow;
    window.removeEventListener("keydown", handleKeyDown);
  };
}, [row, onClose]);
if (!row) return null;
const meta = getScoreBadge(row.catalyst_score);
const headlines = row.filing_headlines || new Array();
return e(
"div",
{
className: "fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex justify-end",
onClick: props.onClose
},
e(
"div",
{
className: "w-full max-w-xl bg-slate-900 border-l border-slate-800 h-full overflow-y-auto p-6 shadow-2xl",
onClick: function (ev) { ev.stopPropagation(); }
},
e(
"div",
{ className: "flex items-start justify-between gap-4 border-b border-slate-800 pb-4" },
e("div", null,
e("div", { className: "flex items-center gap-2.5" },
e("h2", { className: "text-2xl font-bold text-white" }, row.symbol),
e("span", { className: "px-2.5 py-0.5 text-xs font-semibold rounded-full border " + meta.badgeClass }, meta.label + " (" + row.catalyst_score + "/100)")
),
e("p", { className: "text-sm text-slate-400 mt-1" }, row.name + " | " + row.sector)
),
e("div", { className: "flex items-center gap-2 shrink-0" },
  e("a", {
    href: "https://www." + "tradingview.com/chart/?symbol=NSE%3A" + encodeURIComponent(row.symbol),
    target: "_blank",
    rel: "noopener noreferrer",
    title: "Open " + row.symbol + " on TradingView",
    className: "px-3 py-1.5 text-xs font-semibold rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30 transition-colors"
  }, "TradingView Chart"),
  e("button", {
    onClick: props.onClose,
    className: "px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
  }, "Close")
)
),
e(
"div",
{ className: "grid grid-cols-2 sm:grid-cols-3 gap-3 mt-5" },
e("div", { className: "bg-slate-950 border border-slate-800 rounded-lg p-3" },
e("div", { className: "text-xs text-slate-400 flex items-center" }, "Current Price", e(InfoTip, { text: HELP_TEXT.cmp })),
e("div", { className: "text-base font-bold text-white mt-1" }, formatInr(row.price))
),
e("div", { className: "bg-slate-950 border border-slate-800 rounded-lg p-3" },
e("div", { className: "text-xs text-slate-400 flex items-center" }, "1M vs Nifty 50", e(InfoTip, { text: HELP_TEXT.vsNifty })),
e("div", { className: "text-base font-bold mt-1 " + (row.rs_alpha_pct >= 0 ? "text-emerald-400" : "text-rose-400") },
(row.rs_alpha_pct >= 0 ? "+" : "") + Number(row.rs_alpha_pct).toFixed(2) + "%"
)
),
e("div", { className: "bg-slate-950 border border-slate-800 rounded-lg p-3" },
e("div", { className: "text-xs text-slate-400 flex items-center" }, "3M Price Gain", e(InfoTip, { text: HELP_TEXT.gain3m, pos: "left" })),
e("div", { className: "text-base font-bold mt-1 " + (row.ret_60d_pct >= 0 ? "text-sky-400" : "text-rose-400") },
(row.ret_60d_pct >= 0 ? "+" : "") + Number(row.ret_60d_pct).toFixed(2) + "%"
)
),
e("div", { className: "bg-slate-950 border border-slate-800 rounded-lg p-3" },
e("div", { className: "text-xs text-slate-400 flex items-center" }, "Buying Volume", e(InfoTip, { text: HELP_TEXT.volume })),
e("div", { className: "text-base font-bold text-purple-300 mt-1" }, Number(row.vol_ratio).toFixed(2) + "x normal")
),
e("div", { className: "bg-slate-950 border border-slate-800 rounded-lg p-3" },
e("div", { className: "text-xs text-slate-400 flex items-center" }, "Profit Margin", e(InfoTip, { text: HELP_TEXT.margin })),
e("div", { className: "text-base font-bold text-amber-300 mt-1" }, Number(row.opm_pct).toFixed(1) + "%")
),
e("div", { className: "bg-slate-950 border border-slate-800 rounded-lg p-3" },
e("div", { className: "text-xs text-slate-400 flex items-center" }, "Setup Score", e(InfoTip, { text: HELP_TEXT.score, pos: "left" })),
e("div", { className: "text-base font-bold text-white mt-1" }, row.catalyst_score + " / 100")
)
),
e(
"div",
{ className: "mt-5" },
e("h3", { className: "text-xs font-bold uppercase tracking-wider text-slate-400 mb-2" }, "Why This Stock Is Flagged"),
e(
"div",
{ className: "flex flex-wrap gap-2" },
(row.signals || new Array()).map(function (sig) {
return e("span", { key: sig, className: "px-3 py-1 text-xs font-medium rounded-lg border " + getSignalBadgeClass(sig) }, toPlainSignal(sig));
})
)
),
headlines.length > 0
? e(
"div",
{ className: "mt-5 bg-amber-950/25 border border-amber-500/40 rounded-xl p-4" },
e("h3", { className: "text-xs font-bold uppercase tracking-wider text-amber-300 mb-2" }, "Recent NSE Company Announcements"),
e(
"ul",
{ className: "space-y-2 text-xs text-slate-200" },
headlines.map(function (fh, idx) {
return e("li", { key: idx, className: "border-b border-slate-800/70 pb-1.5 last:border-b-0" },
e("span", { className: "font-mono text-[11px] text-amber-400 mr-2" }, fh.date),
fh.headline
);
})
)
)
: null,
e(
"div",
{ className: "mt-5 bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-slate-300 leading-relaxed" },
e("strong", { className: "text-white block mb-1" }, "How to Use This Setup:"),
"Check the company's latest quarterly results and NSE order announcements to confirm earnings growth. Look for clean price consolidation near support before entering, and always use a strict stop-loss."
)
)
);
}
function App() {
const [payload, setPayload] = React.useState(null);
const [error, setError] = React.useState(null);
const [activeTab, setActiveTab] = React.useState("OVERVIEW");
const [filterText, setFilterText] = React.useState("");
const [selectedSector, setSelectedSector] = React.useState("ALL");
const [activeSignal, setActiveSignal] = React.useState("ALL");
const [minScore, setMinScore] = React.useState(0);
const [sortField, setSortField] = React.useState("catalyst_score");
const [sortAsc, setSortAsc] = React.useState(false);
const [activeStock, setActiveStock] = React.useState(null);
const [flowData, setFlowData] = React.useState(null);
const [flowError, setFlowError] = React.useState(null);
React.useEffect(function () {
  if (activeTab !== "FLOW" || flowData) return;
  if (payload && payload.money_flow) { setFlowData(payload.money_flow); return; }
  fetch("./moneyflow_data.json?t=" + Math.floor(Date.now() / 60000), { cache: "no-store" })
    .then(function (res) { if (!res.ok) throw new Error("Could not load moneyflow_data.json"); return res.json(); })
    .then(function (json) { setFlowData(json); })
    .catch(function (err) { setFlowError(err.message); });
}, [activeTab, flowData, payload]);
React.useEffect(function () {
fetch("./data.json?t=" + Math.floor(Date.now() / 60000), { cache: "no-store" })
.then(function (res) {
if (!res.ok) throw new Error("Could not load data.json");
return res.json();
})
.then(function (json) { setPayload(json); })
.catch(function (err) { setError(err.message); });
}, new Array());
if (error) {
return e("div", { className: "min-h-screen flex items-center justify-center p-6 text-rose-400" }, "Error: " + error);
}
if (!payload) {
return e("div", { className: "min-h-screen flex items-center justify-center p-6 text-slate-400 text-sm" }, "Loading NSE market scanner...");
}
const study = payload.backtest_5y_study || payload.study || {};
const allCandidates = payload.candidates || new Array(); const candidateMap = {}; allCandidates.forEach(function (c) { candidateMap[c.symbol] = c; });
const sectorCounts = {};
const sectorRs = {};
const sectorStrong = {};
allCandidates.forEach(function (c) {
const s = c.sector || "Other";
sectorCounts[s] = (sectorCounts[s] || 0) + 1;
sectorRs[s] = (sectorRs[s] || 0) + Number(c.rs_alpha_pct || 0);
if (c.catalyst_score >= 75) sectorStrong[s] = (sectorStrong[s] || 0) + 1;
});
const sectors = new Array("ALL").concat(Object.keys(sectorCounts).sort());
let bestSectorName = "Industrials";
let bestSectorRank = -999;
Object.keys(sectorCounts).forEach(function (s) {
if (sectorCounts[s] < 5) return;
const avgRs = sectorRs[s] / sectorCounts[s];
const strongPct = ((sectorStrong[s] || 0) / sectorCounts[s]) * 100;
const rank = avgRs * 2 + strongPct;
if (rank > bestSectorRank) {
bestSectorRank = rank;
bestSectorName = s;
}
});
const strongCount = allCandidates.filter(function (c) { return c.catalyst_score >= 75; }).length;
const filingCount = allCandidates.filter(function (c) { return (c.filing_headlines || new Array()).length > 0; }).length;
function toggleSort(field) {
if (sortField === field) {
setSortAsc(!sortAsc);
} else {
setSortField(field);
setSortAsc(false);
}
}
function sortMark(field) {
if (sortField !== field) return "";
return sortAsc ? " ^" : " v";
}
const filtered = allCandidates
.filter(function (item) {
const q = filterText.trim().toLowerCase();
const matchQ = !q ||
item.symbol.toLowerCase().includes(q) ||
item.name.toLowerCase().includes(q) ||
item.sector.toLowerCase().includes(q) ||
item.signals.join(" ").toLowerCase().includes(q);
const matchSec = selectedSector === "ALL" || item.sector === selectedSector;
const matchSig = activeSignal === "ALL" || (item.signals || new Array()).indexOf(activeSignal) >= 0;
return matchQ && matchSec && matchSig && item.catalyst_score >= minScore;
})
.sort(function (a, b) {
const vA = a[sortField];
const vB = b[sortField];
if (typeof vA === "string") return sortAsc ? vA.localeCompare(vB) : vB.localeCompare(vA);
return sortAsc ? vA - vB : vB - vA;
});
const kpiCards = new Array(
{
title: "Best Sector Right Now",
value: bestSectorName,
sub: (sectorStrong[bestSectorName] || 0) + " of " + (sectorCounts[bestSectorName] || 0) + " stocks breaking out",
color: "text-emerald-400",
tip: HELP_TEXT.bestSector,
onClick: function () { setSelectedSector(bestSectorName); setActiveTab("SCREENER"); }
},
{
title: "Early Breakouts Today",
value: strongCount + " / " + allCandidates.length,
sub: "Score 75+ (Strong Volume + Momentum)",
color: "text-sky-400",
tip: HELP_TEXT.earlyBreakouts,
onClick: function () { setMinScore(75); setActiveTab("SCREENER"); }
},
{
title: "Stocks With New Orders / Filings",
value: String(filingCount),
sub: "Live NSE Order, USFDA & Plant News",
color: "text-amber-300",
tip: HELP_TEXT.liveFilings,
onClick: function () { setFilterText("Filing:"); setActiveTab("SCREENER"); }
},
{
title: "5-Year Backtest Win Rate",
value: (study.win_rate || 0) + "%",
sub: (study.total_trades || 0) + " trades | Avg 6M gain: +" + ((study.avg_return_120d != null ? study.avg_return_120d : study.avg_return_60d) || 0) + "%",
color: "text-emerald-300",
tip: HELP_TEXT.backtestWin,
onClick: null
}
);
const overviewTab = e(
"div",
{ className: "mt-6 space-y-6" },
(selectedSector !== "ALL" || activeSignal !== "ALL" || minScore > 0)
? e(
"div",
{ className: "flex flex-wrap items-center justify-between gap-3 bg-sky-950/50 border border-sky-500/40 rounded-xl px-4 py-2.5 text-xs" },
e("div", { className: "flex flex-wrap items-center gap-2" },
e("span", { className: "font-bold text-sky-300" }, "Active Filter:"),
selectedSector !== "ALL" ? e("span", { className: "px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-white" }, "Sector: " + selectedSector) : null,
activeSignal !== "ALL" ? e("span", { className: "px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-amber-300" }, "Trigger: " + toPlainSignal(activeSignal)) : null,
e("span", { className: "text-slate-300" }, "(" + filtered.length + " matching stocks)")
),
e("div", { className: "flex items-center gap-2" },
e("button", {
onClick: function () { setActiveTab("SCREENER"); },
className: "px-3 py-1 rounded-lg bg-emerald-500 text-slate-950 font-bold"
}, "View Stocks in Table ->"),
e("button", {
onClick: function () { setSelectedSector("ALL"); setActiveSignal("ALL"); setMinScore(0); },
className: "px-3 py-1 rounded-lg bg-slate-900 text-slate-200 border border-slate-700"
}, "Clear")
)
)
: null,
e(
"div",
{ className: "grid grid-cols-1 lg:grid-cols-2 gap-6" },
e(SectorHeatmapGrid, {
candidates: allCandidates,
selectedSector: selectedSector,
onSelectSector: function (s) { setSelectedSector(s); }
}),
e(CatalystDriversCard, {
candidates: filtered,
activeSignal: activeSignal,
onSelectSignal: function (sig) { setActiveSignal(sig); }
})
),
e(
"div",
{ className: "grid grid-cols-1 lg:grid-cols-2 gap-6" },
e(TopBreakoutListCard, {
candidates: filtered,
totalCount: filtered.length,
onSelectStock: function (st) { setActiveStock(st); },
onOpenScreener: function () { setActiveTab("SCREENER"); }
}),
e(SectorUptrendCard, {
candidates: allCandidates,
selectedSector: selectedSector,
onSelectSector: function (s) { setSelectedSector(s); }
})
)
);
const screenerTab = e(
"div",
{ className: "mt-6" },
e(ScreenerGuideBanner),
e(
"div",
{ className: "bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between" },
e("input", {
type: "text",
placeholder: "Search stock symbol, company, sector, or 'Filing:'...",
value: filterText,
onChange: function (ev) { setFilterText(ev.target.value); },
className: "flex-1 bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
}),
e(
"div",
{ className: "flex flex-wrap gap-2.5" },
e(
"select",
{
value: selectedSector,
onChange: function (ev) { setSelectedSector(ev.target.value); },
className: "bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
},
sectors.map(function (sec) {
const cnt = sec === "ALL" ? allCandidates.length : sectorCounts[sec];
return e("option", { key: sec, value: sec }, sec === "ALL" ? "All Sectors (" + cnt + ")" : sec + " (" + cnt + ")");
})
),
e(
"select",
{
value: minScore,
onChange: function (ev) { setMinScore(Number(ev.target.value)); },
className: "bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
},
e("option", { value: 0 }, "All Stocks (" + allCandidates.length + ")"),
e("option", { value: 45 }, "Watchlist & Strong (45+)"),
e("option", { value: 75 }, "Strong Early Breakouts (75+)")
),
e("button", {
onClick: function () { setFilterText(""); setSelectedSector("ALL"); setActiveSignal("ALL"); setMinScore(0); },
className: "px-3 py-2 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
}, "Reset"),
e("button", {
onClick: function () { exportWatchlistCsv(filtered, "filtered"); },
className: "px-3 py-2 text-xs font-semibold rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/40"
}, "Download CSV (" + filtered.length + ")"),
e("button", {
onClick: function () { exportWatchlistCsv(allCandidates.filter(function (c) { return c.catalyst_score >= 75; }), "top_breakouts"); },
className: "px-3 py-2 text-xs font-semibold rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40"
}, "Download Top Breakouts (" + strongCount + ")")
)
),
e(
"div",
{ className: "mt-4 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden" },
e(
"div",
{ className: "overflow-x-auto" },
e(
"table",
{ className: "w-full text-left border-collapse text-sm" },
e(
"thead",
{ className: "bg-slate-950 text-slate-400 text-[11px] uppercase tracking-wider border-b border-slate-800" },
e(
"tr",
null,
e("th", { className: "py-3 px-4 cursor-pointer whitespace-nowrap hover:text-white", onClick: function () { toggleSort("symbol"); } }, "Stock / Company" + sortMark("symbol")),
e("th", { className: "py-3 px-3 cursor-pointer hover:text-white", onClick: function () { toggleSort("sector"); } }, "Sector" + sortMark("sector")),
e("th", { className: "py-3 px-3 text-right cursor-pointer whitespace-nowrap hover:text-white", onClick: function () { toggleSort("price"); }, title: "Latest NSE closing price in INR" }, "Price" + sortMark("price"), e(InfoTip, { text: HELP_TEXT.cmp })),
e("th", { className: "py-3 px-3 text-right cursor-pointer whitespace-nowrap hover:text-white", onClick: function () { toggleSort("rs_alpha_pct"); }, title: "20-day return minus Nifty 50 return" }, "1M vs Nifty" + sortMark("rs_alpha_pct"), e(InfoTip, { text: HELP_TEXT.vsNifty })),
e("th", { className: "py-3 px-3 text-right cursor-pointer whitespace-nowrap hover:text-white", onClick: function () { toggleSort("ret_60d_pct"); }, title: "60-trading-day price return" }, "3M Gain" + sortMark("ret_60d_pct"), e(InfoTip, { text: HELP_TEXT.gain3m })),
e("th", { className: "py-3 px-3 text-right cursor-pointer whitespace-nowrap hover:text-white", onClick: function () { toggleSort("vol_ratio"); }, title: "1W Volume Surge: 5-Day Avg Volume divided by 20-Day Avg Volume" }, "1W Vol (5D/20D)" + sortMark("vol_ratio"), e(InfoTip, { text: HELP_TEXT.volume })),
e("th", { className: "py-3 px-3 text-right cursor-pointer whitespace-nowrap hover:text-white", onClick: function () { toggleSort("opm_pct"); }, title: "Operating Profit Margin %" }, "Margin %" + sortMark("opm_pct"), e(InfoTip, { text: HELP_TEXT.margin })),
e("th", { className: "py-3 px-3 text-center cursor-pointer whitespace-nowrap hover:text-white", onClick: function () { toggleSort("catalyst_score"); }, title: "Composite Catalyst & Breakout Score (0-100)" }, "Score" + sortMark("catalyst_score"), e(InfoTip, { text: HELP_TEXT.score })),
e("th", { className: "py-3 px-4" }, "Why It Is Moving")
)
),
e(
"tbody",
{ className: "divide-y divide-slate-800/70" },
filtered.map(function (row) {
const meta = getScoreBadge(row.catalyst_score);
return e(
"tr",
{
key: row.symbol,
onClick: function () { setActiveStock(row); },
className: "hover:bg-slate-800/60 cursor-pointer transition-colors"
},
e("td", { className: "py-3 px-4" },
e("div", { className: "font-bold text-white" }, row.symbol),
e("div", { className: "text-xs text-slate-400 truncate max-w-[180px]" }, row.name)
),
e("td", { className: "py-3 px-3 text-xs text-slate-300" }, row.sector),
e("td", { className: "py-3 px-3 text-right font-mono text-xs text-slate-200" }, formatInr(row.price)),
e("td", { className: "py-3 px-3 text-right font-mono text-xs font-semibold " + (row.rs_alpha_pct >= 0 ? "text-emerald-400" : "text-rose-400") },
(row.rs_alpha_pct >= 0 ? "+" : "") + Number(row.rs_alpha_pct).toFixed(2) + "%"
),
e("td", { className: "py-3 px-3 text-right font-mono text-xs " + (row.ret_60d_pct >= 0 ? "text-sky-400" : "text-rose-400") },
(row.ret_60d_pct >= 0 ? "+" : "") + Number(row.ret_60d_pct).toFixed(2) + "%"
),
e("td", { className: "py-3 px-3 text-right font-mono text-xs " + (row.vol_ratio >= 1.3 ? "text-purple-300 font-semibold" : "text-slate-300") },
Number(row.vol_ratio).toFixed(2) + "x"
),
e("td", { className: "py-3 px-3 text-right font-mono text-xs text-slate-300" }, Number(row.opm_pct).toFixed(1) + "%"),
e("td", { className: "py-3 px-3 text-center" },
e("span", { className: "inline-block px-2.5 py-0.5 text-xs font-semibold rounded-full border " + meta.badgeClass },
row.catalyst_score + " (" + meta.label + ")"
)
),
e("td", { className: "py-3 px-4" },
e("div", { className: "flex flex-wrap gap-1.5" },
(row.signals || new Array()).map(function (sig) {
return e("span", { key: sig, className: "px-2 py-0.5 text-[11px] rounded border " + getSignalBadgeClass(sig) }, toPlainSignal(sig));
})
)
)
);
})
)
)
)
)
);
return e(
"div",
{ className: "min-h-screen bg-slate-950 text-slate-100 pb-16" },
e(
"nav",
{ className: "sticky top-0 z-30 bg-slate-950/95 backdrop-blur-md border-b border-slate-800" },
e(
"div",
{ className: "max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4" },
e("div", { className: "flex items-center gap-3" },
e("div", { className: "w-2.5 h-2.5 rounded-full bg-emerald-400" }),
e("span", { className: "text-lg font-bold tracking-tight text-white" }, "STOCKCATALYST"),
e("span", { className: "hidden sm:inline-block text-xs text-slate-400" }, "Early Sector & Breakout Scanner")
),
e(
"div",
{ className: "flex items-center gap-1.5 bg-slate-900 border border-slate-800 p-1 rounded-lg" },
e("button", {
onClick: function () { setActiveTab("OVERVIEW"); },
className: "px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors " +
(activeTab === "OVERVIEW" ? "bg-emerald-500 text-slate-950" : "text-slate-300 hover:text-white")
}, "Sector & Market Overview"),
e("button", {
onClick: function () { setActiveTab("SCREENER"); },
className: "px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors " +
(activeTab === "SCREENER" ? "bg-sky-500 text-slate-950" : "text-slate-300 hover:text-white")
}, "All Stocks Table (" + allCandidates.length + ")"),
            e("button", { onClick: function () { setActiveTab("FLOW"); }, className: "px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors " + (activeTab === "FLOW" ? "bg-amber-400 text-slate-950" : "text-slate-300 hover:text-white") }, "Money Flow")
)
)
),
e(
"main",
{ className: "max-w-[1440px] mx-auto px-4 sm:px-6 pt-6" },
e(
"div",
{ className: "flex flex-col md:flex-row md:items-end md:justify-between gap-2 pb-5 border-b border-slate-800" },
e("div", null,
e("h1", { className: "text-xl sm:text-2xl font-bold text-white" }, "Spot Leading Sectors & Early Breakouts Before the Crowd"),
e("p", { className: "text-xs sm:text-sm text-slate-400 mt-1" },
"Scans " + allCandidates.length + " liquid NSE stocks daily for sector strength, unusual buying volume, profit margin growth, and new NSE company filings."
)
),
e("div", { className: "text-xs font-mono text-slate-400" }, "Updated: " + formatIstTimestamp(payload.generated_at_utc || payload.generated_at))
),
e(
"section",
{ className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-5" },
kpiCards.map(function (card) {
return e(
"div",
{
key: card.title,
onClick: card.onClick || undefined,
className: "bg-slate-900 border border-slate-800 rounded-xl p-4 " + (card.onClick ? "cursor-pointer hover:border-slate-600 transition-colors" : "")
},
e("div", { className: "text-xs font-semibold text-slate-400 flex items-center" }, card.title, e(InfoTip, { text: card.tip })),
e("div", { className: "text-2xl font-extrabold mt-1.5 " + card.color }, card.value),
e("div", { className: "text-xs text-slate-400 mt-1" }, card.sub)
);
})
),
activeTab === "OVERVIEW" ? overviewTab : activeTab === "FLOW" && window.SankeyMoneyFlowStudio ? e("div", { className: "mt-6" }, flowError ? e("div", { className: "p-6 text-rose-400" }, "Error: " + flowError) : !flowData ? e("div", { className: "p-8 text-center text-slate-400 text-sm" }, "Loading institutional money flow...") : e(window.SankeyMoneyFlowStudio, { moneyFlow: flowData, candidateMap: candidateMap, onSelectSymbol: function (sym) { if (candidateMap[sym]) setActiveStock(candidateMap[sym]); } })) : screenerTab
),
e(StockDetailDrawer, { stock: activeStock, onClose: function () { setActiveStock(null); } })
);
}
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(e(App));