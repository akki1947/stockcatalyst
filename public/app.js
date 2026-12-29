const e = React.createElement;

function StatusBadge(props) {
  const score = props.score;
  let label = "Early Watchlist";
  let classes = "bg-slate-800 text-slate-300 border-slate-700";

  if (score >= 70) {
    label = "High-Conviction Institutional Breakout";
    classes = "bg-emerald-950 text-emerald-300 border-emerald-700";
  } else if (score >= 45) {
    label = "Accumulation & Inflection Setup";
    classes = "bg-amber-950 text-amber-300 border-amber-700";
  }

  return e(
    "span",
    { className: "px-2.5 py-1 text-xs font-medium rounded border " + classes },
    label + " (" + score + "/100)"
  );
}

function App() {
  const [payload, setPayload] = React.useState(null);
  const [filterText, setFilterText] = React.useState("");
  const [minScore, setMinScore] = React.useState(0);
  const [errorMsg, setErrorMsg] = React.useState("");

  React.useEffect(function () {
    fetch("./data.json")
      .then(function (res) {
        if (!res.ok) {
          throw new Error("Screener dataset not found. Run scripts/run_all_patterns.py first.");
        }
        return res.json();
      })
      .then(function (json) {
        setPayload(json);
      })
      .catch(function (err) {
        setErrorMsg(err.message);
      });
  }, []);

  if (errorMsg) {
    return e(
      "div",
      { className: "max-w-4xl mx-auto p-8 mt-12 bg-rose-950/50 border border-rose-800 rounded-lg" },
e("h2", { className: "text-lg font-semibold text-rose-300" }, "Pipeline Dataset Unavailable"),
e("p", { className: "text-sm text-rose-200 mt-2" }, errorMsg)
);
}
if (!payload) {
return e(
"div",
{ className: "max-w-7xl mx-auto p-8 text-slate-400 text-sm" },
"Loading Institutional Catalyst Screener..."
);
}
const study = payload.backtest_5y_study || {};
const candidates = (payload.candidates || []).filter(function (item) {
const q = filterText.trim().toLowerCase();
const matchesText =
!q ||
item.symbol.toLowerCase().includes(q) ||
item.sector.toLowerCase().includes(q) ||
item.signals.join(" ").toLowerCase().includes(q);
return matchesText && item.catalyst_score >= minScore;
});
return e(
"div",
{ className: "max-w-7xl mx-auto px-4 py-8" },
e(
"header",
{ className: "flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-6 gap-4" },
e(
"div",
null,
e("h1", { className: "text-2xl font-bold tracking-tight text-white" }, "StockCatalyst Institutional Terminal"),
e(
"p",
{ className: "text-sm text-slate-400 mt-1" },
"Zero-Cost Early Multibagger Catalyst Detection | Last Updated: " + payload.generated_at_utc
)
),
e(
"div",
{ className: "grid grid-cols-3 gap-3 bg-slate-900 border border-slate-800 p-3 rounded-lg text-center" },
e(
"div",
null,
e("div", { className: "text-xs text-slate-400" }, "5Y Verified Signals"),
e("div", { className: "text-base font-semibold text-white" }, study.total_trades || 0)
),
e(
"div",
null,
e("div", { className: "text-xs text-slate-400" }, "5Y Historical Win Rate"),
e("div", { className: "text-base font-semibold text-emerald-400" }, (study.win_rate || 0) + "%")
),
e(
"div",
null,
e("div", { className: "text-xs text-slate-400" }, "Avg 60D Post-Trigger Return"),
e("div", { className: "text-base font-semibold text-sky-400" }, "+" + (study.avg_return_60d || 0) + "%")
)
)
),
e(
"div",
{ className: "flex flex-col sm:flex-row gap-4 my-6" },
e("input", {
type: "text",
placeholder: "Filter by NSE symbol, sector, or trigger...",
value: filterText,
onChange: function (ev) { setFilterText(ev.target.value); },
className: "flex-1 bg-slate-900 border border-slate-700 rounded px-3.5 py-2 text-sm text-white focus:outline-none focus:border-sky-500"
}),
e(
"select",
{
value: minScore,
onChange: function (ev) { setMinScore(Number(ev.target.value)); },
className: "bg-slate-900 border border-slate-700 rounded px-3.5 py-2 text-sm text-white"
},
e("option", { value: 0 }, "All Conviction Tiers"),
e("option", { value: 45 }, "Accumulation & Inflection (45+)"),
e("option", { value: 70 }, "High-Conviction Breakouts (70+)")
)
),
e(
"div",
{ className: "overflow-x-auto bg-slate-900 border border-slate-800 rounded-lg" },
e(
"table",
{ className: "w-full text-left border-collapse text-sm" },
e(
"thead",
{ className: "bg-slate-800/70 text-slate-300 text-xs uppercase" },
e(
"tr",
null,
e("th", { className: "py-3 px-4" }, "NSE Symbol"),
e("th", { className: "py-3 px-4" }, "Sector"),
e("th", { className: "py-3 px-4 text-right" }, "CMP (INR)"),
e("th", { className: "py-3 px-4 text-right" }, "20D RS Alpha vs Nifty"),
e("th", { className: "py-3 px-4 text-right" }, "Vol Surge"),
e("th", { className: "py-3 px-4 text-right" }, "OPM %"),
e("th", { className: "py-3 px-4" }, "Institutional Status"),
e("th", { className: "py-3 px-4" }, "Active Triggers")
)
),
e(
"tbody",
{ className: "divide-y divide-slate-800" },
candidates.map(function (row) {
return e(
"tr",
{ key: row.symbol, className: "hover:bg-slate-800/40 transition-colors" },
e("td", { className: "py-3 px-4 font-semibold text-white" }, row.symbol),
e("td", { className: "py-3 px-4 text-slate-300" }, row.sector),
e("td", { className: "py-3 px-4 text-right font-mono" }, row.price.toFixed(2)),
e(
"td",
{
className:
"py-3 px-4 text-right font-mono font-medium " +
(row.rs_alpha_pct >= 0 ? "text-emerald-400" : "text-rose-400")
},
(row.rs_alpha_pct >= 0 ? "+" : "") + row.rs_alpha_pct.toFixed(2) + "%"
),
e("td", { className: "py-3 px-4 text-right font-mono text-slate-300" }, row.vol_ratio.toFixed(2) + "x"),
e("td", { className: "py-3 px-4 text-right font-mono text-slate-300" }, row.opm_pct.toFixed(1) + "%"),
e("td", { className: "py-3 px-4" }, e(StatusBadge, { score: row.catalyst_score })),
e(
"td",
{ className: "py-3 px-4 text-xs text-slate-300" },
row.signals.join(" | ")
)
);
})
)
)
)
);
}
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(e(App));