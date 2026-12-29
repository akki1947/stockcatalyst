const e = React.createElement;

const PARAM_TIPS = {
  signals5y: "Total 5-year historical instances across 746 Nifty index stocks where a liquid leader (>=25 Cr turnover, >50-EMA >200-SMA) posted >+15% 60D RS alpha with >2x volume in a confirmed Nifty uptrend.",
  winRate5y: "Percentage of historical 5Y Regime RS Leader signals across 746 Nifty index equities that delivered positive forward returns over a 120-trading-day institutional holding window.",
  tier1Count: "Equities scoring >= 75/100 across relative strength, trend structure, volume absorption, and operating margin inflection.",
  rsLeader: "Stock generating the highest 20-day excess return (alpha) relative to the Nifty 50 benchmark index.",
  cmp: "Latest adjusted closing market price on NSE in Indian Rupees (INR).",
  rsAlpha: "20-Day Relative Strength Alpha = Stock 20D Return minus Nifty 50 20D Return. Positive values show institutional accumulation insulated from index drag.",
  mom60d: "60-Day Trend Momentum: cumulative price return over ~3 months confirming sustained Stage-2 institutional uptrend.",
  volSurge: "5-Day average volume divided by prior 20-Day average volume. Readings > 1.30x indicate abnormal institutional block participation.",
  opm: "Operating Profit Margin (EBITDA/Operating Margin %). High or expanding OPM signals pricing power and operating leverage.",
  conviction: "Composite 0-100 institutional score combining RS Divergence (30), 50-EMA Trend (20), Volume Accumulation (20), High OPM (15), and Revenue Inflection (15)."
};

function formatInr(val) {
  return Number(val || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function getTierMeta(score) {
  if (score >= 75) {
    return {
      id: "T1",
      label: "Tier 1: Breakout",
      badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40",
      bar: "bg-emerald-400",
      hex: "#34d399"
    };
  }
  if (score >= 45) {
    return {
      id: "T2",
      label: "Tier 2: Accumulation",
      badge: "bg-amber-500/15 text-amber-300 border-amber-500/40",
      bar: "bg-amber-400",
      hex: "#fbbf24"
    };
  }
  return {
    id: "T3",
    label: "Tier 3: Watchlist",
    badge: "bg-slate-800 text-slate-300 border-slate-700",
    bar: "bg-slate-500",
    hex: "#64748b"
  };
}

function getTriggerBadgeClass(tag) {
  if (tag.indexOf("Filing:") === 0) {
    return "bg-amber-500/20 text-amber-200 border-amber-400/50 font-semibold";
  }
  if (tag.indexOf("RS Divergence") !== -1) {
    return "bg-sky-500/15 text-sky-300 border-sky-500/30";
  }
  if (tag.indexOf("Volume") !== -1) {
    return "bg-purple-500/15 text-purple-300 border-purple-500/30";
  }
  if (tag.indexOf("Margin") !== -1 || tag.indexOf("Revenue") !== -1) {
    return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
  }
  return "bg-slate-800/90 text-slate-300 border-slate-700";
}

function InfoTip(props) {
  const posClass = props.pos === "top"
    ? "bottom-full mb-2 left-1/2 -translate-x-1/2"
    : props.pos === "left"
    ? "top-full mt-2 right-0"
    : "top-full mt-2 right-0 sm:left-1/2 sm:-translate-x-1/2 sm:right-auto";
  return e(
    "span",
    {
      className: "relative inline-flex items-center ml-1.5 group cursor-help align-middle",
      onClick: function (ev) { ev.stopPropagation(); }
    },
    e(
      "span",
      { className: "w-4 h-4 rounded-full bg-slate-800 border border-slate-600 text-[10px] font-mono font-bold text-slate-300 inline-flex items-center justify-center group-hover:border-sky-400 group-hover:text-sky-300 transition-colors" },
      "?"
    ),
    e(
      "span",
      { className: "pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute z-50 w-64 p-2.5 rounded-lg bg-slate-950 border border-sky-500/40 shadow-2xl text-[11px] font-normal normal-case tracking-normal leading-relaxed text-slate-200 whitespace-normal text-left " + posClass },
      props.text
    )
  );
}

function KpiCard(props) {
  return e(
    "div",
    { className: "bg-slate-900/90 border border-slate-800/90 rounded-xl p-4 shadow-sm hover:border-slate-700 transition-colors" },
    e(
      "div",
      { className: "flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400" },
      e("span", null, props.title),
      props.tip ? e(InfoTip, { text: props.tip }) : null
    ),
    e(
      "div",
      { className: "mt-2 flex items-baseline justify-between gap-2" },
      e("span", { className: "text-2xl font-bold font-mono tracking-tight " + (props.accent || "text-white") }, props.value),
      props.sub ? e("span", { className: "text-xs text-slate-400 font-medium truncate" }, props.sub) : null
    )
  );
}

function SectorParticipationChart(props) {
  const candidates = props.candidates || new Array();
  const map = {};
  candidates.forEach(function (c) {
    const s = c.sector || "Unclassified";
    if (!map[s]) map[s] = { sector: s, count: 0, sumRs: 0, tier1: 0 };
    map[s].count += 1;
    map[s].sumRs += Number(c.rs_alpha_pct || 0);
    if (c.catalyst_score >= 75) map[s].tier1 += 1;
  });

  const rows = Object.keys(map)
    .map(function (k) {
      const item = map[k];
      return {
        sector: item.sector,
        count: item.count,
        tier1: item.tier1,
        avgRs: item.count ? item.sumRs / item.count : 0
      };
    })
    .sort(function (a, b) { return b.avgRs - a.avgRs; });

  const absVals = rows.map(function (r) { return Math.abs(r.avgRs); });
  absVals.push(5);
  const maxAbs = Math.max.apply(null, absVals);

  return e(
    "div",
    { className: "bg-slate-900/90 border border-slate-800 rounded-xl p-5 flex flex-col justify-between" },
    e(
      "div",
      { className: "flex items-center justify-between mb-4" },
      e(
        "div",
        null,
        e("h3", { className: "text-sm font-bold text-white flex items-center" },
          "Sector Alpha & Institutional Participation",
          e(InfoTip, { text: "PowerBI Cross-Filter Visual: Compares average 20D RS Alpha (%) and constituent count across sectors. Click any bar to filter the dashboard." })
        ),
        e("p", { className: "text-xs text-slate-400 mt-0.5" }, "Click a sector bar to cross-filter equities")
      ),
      props.selectedSector !== "ALL"
        ? e("button", {
            onClick: function () { props.onSelectSector("ALL"); },
            className: "text-xs px-2.5 py-1 rounded bg-sky-500/20 text-sky-300 border border-sky-500/40"
          }, "Clear: " + props.selectedSector)
        : null
    ),
    e(
      "div",
      { className: "space-y-3" },
      rows.map(function (r) {
        const pct = Math.min(100, Math.round((Math.abs(r.avgRs) / maxAbs) * 100));
        const active = props.selectedSector === r.sector;
        return e(
          "div",
          {
            key: r.sector,
            onClick: function () { props.onSelectSector(active ? "ALL" : r.sector); },
            className: "cursor-pointer group p-2 rounded-lg border transition-colors " +
              (active ? "bg-sky-950/40 border-sky-500/50" : "bg-slate-950/40 border-slate-800/70 hover:border-slate-700")
          },
          e(
            "div",
            { className: "flex items-center justify-between text-xs mb-1.5" },
            e("span", { className: "font-semibold text-slate-200 group-hover:text-sky-300" }, r.sector),
            e(
              "div",
              { className: "flex items-center gap-3 font-mono" },
              e("span", { className: "text-slate-400" }, r.count + " stocks (" + r.tier1 + " T1)"),
              e("span", { className: r.avgRs >= 0 ? "text-emerald-400 font-bold" : "text-rose-400 font-bold" },
                (r.avgRs >= 0 ? "+" : "") + r.avgRs.toFixed(2) + "%"
              )
            )
          ),
          e(
            "div",
            { className: "w-full h-2 bg-slate-800 rounded-full overflow-hidden" },
            e("div", {
              className: "h-full rounded-full transition-all duration-300 " + (r.avgRs >= 0 ? "bg-gradient-to-r from-sky-500 to-emerald-400" : "bg-rose-500"),
              style: { width: Math.max(6, pct) + "%" }
            })
          )
        );
      })
    )
  );
}

function ConvictionDonutChart(props) {
  const candidates = props.candidates || new Array();
  const total = candidates.length || 1;
  const t1 = candidates.filter(function (c) { return c.catalyst_score >= 75; }).length;
  const t2 = candidates.filter(function (c) { return c.catalyst_score >= 45 && c.catalyst_score < 75; }).length;
  const t3 = candidates.filter(function (c) { return c.catalyst_score < 45; }).length;

  const slices = new Array(
    { key: 75, label: "Tier 1: Breakout (75+)", count: t1, color: "#34d399", dot: "bg-emerald-400" },
    { key: 45, label: "Tier 2: Accumulation (45-74)", count: t2, color: "#fbbf24", dot: "bg-amber-400" },
    { key: 0, label: "Tier 3: Watchlist (<45)", count: t3, color: "#64748b", dot: "bg-slate-500" }
  );

  const r = 52;
  const circ = 2 * Math.PI * r;
  let offset = 0;

  return e(
    "div",
    { className: "bg-slate-900/90 border border-slate-800 rounded-xl p-5 flex flex-col justify-between" },
    e(
      "div",
      null,
      e("h3", { className: "text-sm font-bold text-white flex items-center" },
        "Conviction Tier Distribution",
        e(InfoTip, { text: "Breakdown of screened NSE equities by composite institutional score. Click a legend row to filter by minimum score." })
      ),
      e("p", { className: "text-xs text-slate-400 mt-0.5" }, "Participation breadth across conviction tiers")
    ),
    e(
      "div",
      { className: "flex flex-col sm:flex-row items-center justify-around gap-6 my-auto py-4" },
      e(
        "div",
        { className: "relative w-36 h-36 flex items-center justify-center" },
        e(
          "svg",
          { className: "w-36 h-36 -rotate-90", viewBox: "0 0 140 140" },
e("circle", { cx: 70, cy: 70, r: r, fill: "transparent", stroke: "#1e293b", strokeWidth: 16 }),
slices.map(function (s) {
const len = (s.count / total) * circ;
const dash = len + " " + (circ - len);
const curOffset = -offset;
offset += len;
if (s.count === 0) return null;
return e("circle", {
key: s.label,
cx: 70,
cy: 70,
r: r,
fill: "transparent",
stroke: s.color,
strokeWidth: 16,
strokeDasharray: dash,
strokeDashoffset: curOffset
});
})
),
e(
"div",
{ className: "absolute inset-0 flex flex-col items-center justify-center text-center" },
e("span", { className: "text-2xl font-bold font-mono text-white" }, candidates.length),
e("span", { className: "text-[10px] uppercase tracking-wider text-slate-400" }, "Equities")
)
),
e(
"div",
{ className: "flex-1 w-full space-y-2.5" },
slices.map(function (s) {
const share = Math.round((s.count / total) * 100);
return e(
"div",
{
key: s.label,
onClick: function () { props.onSelectMinScore(s.key); },
className: "flex items-center justify-between p-2 rounded-lg bg-slate-950/50 border border-slate-800/80 hover:border-slate-700 cursor-pointer text-xs"
},
e(
"div",
{ className: "flex items-center gap-2" },
e("span", { className: "w-2.5 h-2.5 rounded-full " + s.dot }),
e("span", { className: "text-slate-200 font-medium" }, s.label)
),
e("span", { className: "font-mono text-slate-300 font-semibold" }, s.count + " (" + share + "%)")
);
})
)
)
);
}
function AlphaVolumeScatterChart(props) {
  const candidates = props.candidates || new Array();
  const [hovered, setHovered] = React.useState(null);
  const [onlyBreakout, setOnlyBreakout] = React.useState(false);

  const basePool = candidates.slice(0, 120);
  const pts = onlyBreakout
    ? candidates.filter(function (c) { return c.rs_alpha_pct > 0 && c.vol_ratio >= 1.3; })
    : basePool;

  const w = 660;
  const h = 320;
  const padL = 54;
  const padR = 26;
  const padT = 24;
  const padB = 40;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const rsVals = pts.map(function (c) { return c.rs_alpha_pct; });
  const minX = Math.max(-25, Math.floor(Math.min.apply(null, rsVals.concat(-5)) / 5) * 5);
  const maxX = Math.min(40, Math.ceil((Math.max.apply(null, rsVals.concat(15)) + 2) / 5) * 5);
  const maxY = 4.0;

  function toX(v) {
    const clamped = Math.max(minX, Math.min(maxX, v));
    return padL + ((clamped - minX) / Math.max(maxX - minX, 1)) * plotW;
  }
  function toY(v) {
    const clamped = Math.max(0, Math.min(maxY, v));
    return padT + plotH - (clamped / maxY) * plotH;
  }

  const zeroX = toX(0);
  const vol13Y = toY(1.3);
  const xTicks = new Array(-20, -10, 0, 10, 20, 30, 40);
  const yTicks = new Array(0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0);

  return e(
    "div",
    { className: "bg-slate-900/95 border border-slate-800 rounded-xl p-5 flex flex-col justify-between shadow-lg" },
    e(
      "div",
      { className: "flex flex-wrap items-start justify-between gap-2 mb-3" },
      e("div", null,
        e("h3", { className: "text-sm font-bold text-white flex items-center" },
          "Institutional Footprint Matrix (Top Leaders: 20D RS vs. Vol Surge)",
          e(InfoTip, { text: "Displays top 120 conviction equities (Y-axis capped at 4.0x+ for clarity). Top-right emerald zone (RS > 0% and Vol >= 1.3x) highlights institutional breakouts." })
        ),
        e("p", { className: "text-xs text-slate-400 mt-0.5" }, "Hover any bubble for exact coordinates | Click to open Tearsheet")
      ),
      e("button", {
        onClick: function () { setOnlyBreakout(!onlyBreakout); },
        className: "px-2.5 py-1 text-[11px] font-semibold rounded-md border " +
          (onlyBreakout ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/50" : "bg-slate-950 text-slate-300 border-slate-700")
      }, onlyBreakout ? "Showing All Breakout Zone" : "Zoom Breakout Quadrant")
    ),
    e("div", { className: "min-h-[30px] mb-2 flex items-center px-3 py-1.5 rounded-lg bg-slate-950/90 border border-slate-800 text-xs font-mono" },
      hovered
        ? e("div", { className: "flex flex-wrap items-center gap-3 text-slate-200" },
            e("span", { className: "font-bold text-sky-300" }, hovered.symbol),
            e("span", { className: hovered.rs_alpha_pct >= 0 ? "text-emerald-400" : "text-rose-400" },
              "20D RS: " + (hovered.rs_alpha_pct >= 0 ? "+" : "") + hovered.rs_alpha_pct.toFixed(2) + "%"
            ),
            e("span", { className: "text-purple-300" }, "Vol: " + hovered.vol_ratio.toFixed(2) + "x"),
            e("span", { className: "text-amber-300" }, "OPM: " + hovered.opm_pct.toFixed(1) + "%"),
            e("span", { className: "text-slate-400" }, "Score: " + hovered.catalyst_score + "/100")
          )
        : e("span", { className: "text-slate-400 text-[11px]" }, "Cursor Readout: Hover over any bubble to inspect exact alpha and volume coordinates")
    ),
    e("svg", { className: "w-full h-72 select-none", viewBox: "0 0 " + w + " " + h },
      e("rect", { x: Math.max(padL, zeroX), y: padT, width: Math.max(0, w - padR - Math.max(padL, zeroX)), height: Math.max(0, vol13Y - padT), fill: "rgba(16, 185, 129, 0.12)", rx: 4 }),
      xTicks.map(function (tx) {
        const xp = toX(tx);
        if (xp < padL || xp > w - padR) return null;
        return e("g", { key: "gx-" + tx },
          e("line", { x1: xp, y1: padT, x2: xp, y2: padT + plotH, stroke: "#1e293b", strokeWidth: 1 }),
          e("text", { x: xp, y: padT + plotH + 15, textAnchor: "middle", fill: "#94a3b8", fontSize: "10", fontFamily: "monospace" }, (tx > 0 ? "+" : "") + tx + "%")
        );
      }),
      yTicks.map(function (ty) {
        const yp = toY(ty);
        return e("g", { key: "gy-" + ty },
          e("line", { x1: padL, y1: yp, x2: w - padR, y2: yp, stroke: "#1e293b", strokeWidth: 1 }),
          e("text", { x: padL - 8, y: yp + 3, textAnchor: "end", fill: "#94a3b8", fontSize: "10", fontFamily: "monospace" }, ty === 4.0 ? "4.0x+" : ty.toFixed(1) + "x")
        );
      }),
      e("line", { x1: padL, y1: padT + plotH, x2: w - padR, y2: padT + plotH, stroke: "#475569", strokeWidth: 1.5 }),
      e("line", { x1: padL, y1: padT, x2: padL, y2: padT + plotH, stroke: "#475569", strokeWidth: 1.5 }),
      zeroX >= padL && zeroX <= w - padR ? e("line", { x1: zeroX, y1: padT, x2: zeroX, y2: padT + plotH, stroke: "#64748b", strokeDasharray: "4 4", strokeWidth: 1.5 }) : null,
      e("line", { x1: padL, y1: vol13Y, x2: w - padR, y2: vol13Y, stroke: "#c084fc", strokeDasharray: "5 3", strokeWidth: 1.5 }),
      e("text", { x: padL + 6, y: vol13Y - 5, fill: "#d8b4fe", fontSize: "9", fontFamily: "monospace", fontWeight: "bold" }, "1.30x Institutional Vol Threshold"),
      e("text", { x: w - padR - 8, y: padT + 15, textAnchor: "end", fill: "#34d399", fontSize: "10", fontWeight: "bold" }, "INSTITUTIONAL BREAKOUT ZONE"),
      e("text", { x: w / 2, y: h - 5, textAnchor: "middle", fill: "#cbd5e1", fontSize: "11", fontWeight: "bold" }, "20D Relative Strength Alpha vs Nifty 50 (%)"),
      e("text", { x: 14, y: h / 2, textAnchor: "middle", fill: "#cbd5e1", fontSize: "11", fontWeight: "bold", transform: "rotate(-90 14 " + (h / 2) + ")" }, "5D / 20D Volume Surge (x)"),
      pts.map(function (c, idx) {
        const cx = toX(c.rs_alpha_pct);
        const cy = toY(c.vol_ratio);
        const tier = getTierMeta(c.catalyst_score);
        const rad = Math.max(5.0, Math.min(11, 4.5 + (c.opm_pct || 0) / 6));
        const isHov = hovered && hovered.symbol === c.symbol;
        const isTop3 = idx < 3;
        return e("g", {
          key: c.symbol,
          className: "cursor-pointer",
          onMouseEnter: function () { setHovered(c); },
          onMouseLeave: function () { setHovered(null); },
          onClick: function () { props.onSelectStock(c); }
        },
          e("circle", { cx: cx, cy: cy, r: isHov ? rad + 3 : rad, fill: tier.hex, fillOpacity: isHov ? 1.0 : 0.82, stroke: isHov ? "#ffffff" : "#020617", strokeWidth: isHov ? 2.5 : 1.2 }),
          isTop3 || isHov
            ? e("g", null,
                e("rect", { x: cx - 34, y: cy - rad - 18, width: 68, height: 14, rx: 3, fill: "#020617", fillOpacity: 0.92, stroke: isHov ? "#38bdf8" : "#334155", strokeWidth: 0.8 }),
                e("text", { x: cx, y: cy - rad - 8, textAnchor: "middle", fill: isHov ? "#38bdf8" : "#f8fafc", fontSize: "9", fontWeight: "bold", fontFamily: "monospace" }, c.symbol)
              )
            : null
        );
      })
    ),
    e("div", { className: "mt-3 pt-2.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400" },
      e("div", { className: "flex items-center gap-4" },
        e("span", { className: "flex items-center gap-1.5" }, e("span", { className: "w-2.5 h-2.5 rounded-full bg-emerald-400" }), "Tier 1 (75+)"),
        e("span", { className: "flex items-center gap-1.5" }, e("span", { className: "w-2.5 h-2.5 rounded-full bg-amber-400" }), "Tier 2 (45-74)"),
        e("span", { className: "flex items-center gap-1.5" }, e("span", { className: "w-2.5 h-2.5 rounded-full bg-slate-500" }), "Tier 3 (<45)")
      ),
      e("span", { className: "font-mono text-slate-400" }, "Y-Axis Capped at 4.0x+ | Bubble Size = OPM %")
    )
  );
}
function TopLeadersTrendChart(props) {
  const top10 = (props.candidates || new Array()).slice(0, 10);
  const compVals = top10.map(function (c) { return Math.max(Math.abs(c.rs_alpha_pct), Math.abs(c.ret_60d_pct)); });
  compVals.push(10);
  const maxVal = Math.max.apply(null, compVals);

  return e(
    "div",
    { className: "bg-slate-900/95 border border-slate-800 rounded-xl p-5 shadow-lg" },
    e(
      "div",
      { className: "flex items-center justify-between mb-4" },
      e("div", null,
        e("h3", { className: "text-sm font-bold text-white flex items-center" },
          "Top 10 Catalyst Leaders: 20D RS Alpha vs. 60D Trend",
          e(InfoTip, { text: "Dual-bar comparison of 20D RS Alpha against 60D Momentum. Rose bars indicate negative 60D trend." })
        ),
        e("p", { className: "text-xs text-slate-400 mt-0.5" }, "Click any leader row to open institutional tearsheet")
      ),
      e("div", { className: "flex items-center gap-3 text-[11px]" },
        e("span", { className: "flex items-center gap-1.5 text-emerald-300" }, e("span", { className: "w-2.5 h-2.5 rounded-xs bg-emerald-400" }), "20D RS"),
        e("span", { className: "flex items-center gap-1.5 text-sky-300" }, e("span", { className: "w-2.5 h-2.5 rounded-xs bg-sky-400" }), "+60D"),
        e("span", { className: "flex items-center gap-1.5 text-rose-300" }, e("span", { className: "w-2.5 h-2.5 rounded-xs bg-rose-400" }), "-60D")
      )
    ),
    e(
      "div",
      { className: "space-y-2.5" },
      top10.map(function (c) {
        const wRs = Math.min(100, Math.round((Math.abs(c.rs_alpha_pct) / maxVal) * 100));
        const w60 = Math.min(100, Math.round((Math.abs(c.ret_60d_pct) / maxVal) * 100));
        const bar60Color = c.ret_60d_pct >= 0 ? "bg-sky-400" : "bg-rose-400";
        return e("div", {
          key: c.symbol,
          onClick: function () { props.onSelectStock(c); },
          className: "p-2 rounded-lg bg-slate-950/50 border border-slate-800/80 hover:border-slate-700 cursor-pointer"
        },
          e("div", { className: "flex items-center justify-between text-xs mb-1" },
            e("span", { className: "font-bold text-white" }, c.symbol + " ", e("span", { className: "font-normal text-slate-400" }, "(" + c.sector + ")")),
            e("span", { className: "font-mono text-slate-300" },
              "RS: " + (c.rs_alpha_pct >= 0 ? "+" : "") + c.rs_alpha_pct.toFixed(1) + "% | 60D: " + (c.ret_60d_pct >= 0 ? "+" : "") + c.ret_60d_pct.toFixed(1) + "%"
            )
          ),
          e("div", { className: "space-y-1" },
            e("div", { className: "w-full h-1.5 bg-slate-800 rounded-full overflow-hidden" },
              e("div", { className: "h-full bg-emerald-400 rounded-full", style: { width: Math.max(3, wRs) + "%" } })
            ),
            e("div", { className: "w-full h-1.5 bg-slate-800 rounded-full overflow-hidden" },
              e("div", { className: "h-full rounded-full " + bar60Color, style: { width: Math.max(3, w60) + "%" } })
            )
          )
        );
      })
    )
  );
}
function AlphaPlaybookGuide() {
  const [open, setOpen] = React.useState(true);
  const steps = new Array(
    {
      num: "01",
      title: "Isolate Rotating Sectors",
      accent: "text-sky-400 border-sky-500/40 bg-sky-500/10",
      desc: "Start with Sector Alpha & Institutional Participation. Click the highest RS-alpha sector bar to cross-filter equities insulated from Nifty drawdowns."
    },
    {
      num: "02",
      title: "Target Breakout Quadrant",
      accent: "text-emerald-400 border-emerald-500/40 bg-emerald-500/10",
      desc: "In the Institutional Footprint Matrix, prioritize large bubbles in the top-right emerald zone (20D RS Alpha > 0% + Volume Surge >= 1.30x)."
    },
    {
      num: "03",
      title: "Confirm Dual-Horizon Trend",
      accent: "text-purple-300 border-purple-500/40 bg-purple-500/10",
      desc: "Verify in Top 10 Catalyst Leaders that both 20D RS Alpha (emerald) and 60D Trend (sky) are positive - filtering out dead-cat bounces."
    },
    {
      num: "04",
      title: "Verify Filings & Execute",
      accent: "text-amber-300 border-amber-500/40 bg-amber-500/10",
      desc: "Click any bubble or screener row to inspect its Tearsheet Drawer. Cross-check BSE/NSE announcements (orders, USFDA, capex) before sizing."
    }
  );

  return e(
    "section",
    { className: "mt-6 bg-gradient-to-r from-slate-900 via-slate-900/95 to-sky-950/30 border border-slate-800 rounded-xl p-4 shadow-md" },
    e(
      "div",
      { className: "flex items-center justify-between gap-4" },
      e(
        "div",
        { className: "flex items-center gap-2.5" },
        e("span", { className: "px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30" }, "FII ALPHA DIRECTIVES"),
        e("h2", { className: "text-sm font-bold text-white" }, "How to Use This Dashboard & Institutional Workflow")
      ),
      e(
        "button",
        {
          onClick: function () { setOpen(!open); },
          className: "px-3 py-1 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
        },
        open ? "Minimize Guide" : "Show Playbook"
      )
    ),
    open
      ? e(
          "div",
          { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mt-4 pt-4 border-t border-slate-800/80" },
          steps.map(function (st) {
            return e(
              "div",
              { key: st.num, className: "bg-slate-950/70 border border-slate-800/90 rounded-lg p-3.5" },
              e(
                "div",
                { className: "flex items-center gap-2 mb-1.5" },
                e("span", { className: "px-1.5 py-0.5 text-[10px] font-mono font-bold rounded border " + st.accent }, "STEP " + st.num),
                e("span", { className: "text-xs font-bold text-white" }, st.title)
              ),
              e("p", { className: "text-xs text-slate-300 leading-relaxed" }, st.desc)
            );
          })
        )
      : null
  );
}
function TearsheetDrawer(props) {
const row = props.stock;
if (!row) return null;
const tier = getTierMeta(row.catalyst_score);
return e(
"div",
{
className: "fixed inset-0 z-50 flex justify-end bg-slate-950/75 backdrop-blur-xs",
onClick: props.onClose
},
e(
"div",
{
className: "w-full max-w-lg bg-slate-900 border-l border-slate-800 h-full overflow-y-auto p-6 shadow-2xl flex flex-col justify-between",
onClick: function (ev) { ev.stopPropagation(); }
},
e(
"div",
null,
e(
"div",
{ className: "flex items-start justify-between border-b border-slate-800 pb-4" },
e(
"div",
null,
e(
"div",
{ className: "flex items-center gap-2.5" },
e("h2", { className: "text-2xl font-bold text-white tracking-tight" }, row.symbol),
e("span", { className: "text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700" }, "NSE")
),
e("p", { className: "text-sm text-slate-400 mt-1" }, row.name + " | " + row.sector)
),
e(
"button",
{
onClick: props.onClose,
className: "px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
},
"Close [ESC]"
)
),
e(
"div",
{ className: "mt-5 flex items-center justify-between bg-slate-950/70 border border-slate-800 rounded-xl p-4" },
e(
"div",
null,
e("div", { className: "text-xs text-slate-400 flex items-center" }, "Current Market Price", e(InfoTip, { text: PARAM_TIPS.cmp })),
e("div", { className: "text-2xl font-bold font-mono text-white mt-0.5" }, "INR " + formatInr(row.price))
),
e(
"div",
{ className: "text-right" },
e("div", { className: "text-xs text-slate-400 mb-1 flex items-center justify-end" }, "Institutional Conviction", e(InfoTip, { text: PARAM_TIPS.conviction, pos: "left" })),
e("span", { className: "inline-block px-3 py-1 text-xs font-semibold rounded-md border " + tier.badge }, tier.label + " (" + row.catalyst_score + ")")
)
),
e(
"div",
{ className: "grid grid-cols-2 gap-3 mt-5" },
e(
"div",
{ className: "bg-slate-950/50 border border-slate-800/80 rounded-lg p-3.5" },
e("div", { className: "text-xs text-slate-400 flex items-center" }, "20D RS Alpha", e(InfoTip, { text: PARAM_TIPS.rsAlpha })),
e(
"div",
{ className: "text-lg font-mono font-bold mt-1 " + (row.rs_alpha_pct >= 0 ? "text-emerald-400" : "text-rose-400") },
(row.rs_alpha_pct >= 0 ? "+" : "") + row.rs_alpha_pct.toFixed(2) + "%"
)
),
e(
"div",
{ className: "bg-slate-950/50 border border-slate-800/80 rounded-lg p-3.5" },
e("div", { className: "text-xs text-slate-400 flex items-center" }, "60D Trend Momentum", e(InfoTip, { text: PARAM_TIPS.mom60d, pos: "left" })),
e(
"div",
{ className: "text-lg font-mono font-bold mt-1 " + (row.ret_60d_pct >= 0 ? "text-sky-400" : "text-rose-400") },
(row.ret_60d_pct >= 0 ? "+" : "") + row.ret_60d_pct.toFixed(2) + "%"
)
),
e(
"div",
{ className: "bg-slate-950/50 border border-slate-800/80 rounded-lg p-3.5" },
e("div", { className: "text-xs text-slate-400 flex items-center" }, "5D vs 20D Vol Surge", e(InfoTip, { text: PARAM_TIPS.volSurge })),
e("div", { className: "text-lg font-mono font-bold text-purple-300 mt-1" }, row.vol_ratio.toFixed(2) + "x")
),
e(
"div",
{ className: "bg-slate-950/50 border border-slate-800/80 rounded-lg p-3.5" },
e("div", { className: "text-xs text-slate-400 flex items-center" }, "Operating Margin", e(InfoTip, { text: PARAM_TIPS.opm, pos: "left" })),
e("div", { className: "text-lg font-mono font-bold text-emerald-300 mt-1" }, row.opm_pct.toFixed(1) + "%")
)
),
e(
"div",
{ className: "mt-6" },
e("h3", { className: "text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3" }, "Detected Institutional Catalyst Signals"),
e(
"div",
{ className: "flex flex-wrap gap-2" },
row.signals.map(function (sig) {
return e(
"span",
{ key: sig, className: "px-3 py-1.5 text-xs font-medium rounded-md border " + getTriggerBadgeClass(sig) },
sig
);
})
)
),
(row.filing_headlines && row.filing_headlines.length > 0)
          ? e(
              "div",
              { className: "mt-6 bg-amber-950/25 border border-amber-500/40 rounded-xl p-4" },
              e("h3", { className: "text-xs font-semibold uppercase tracking-wider text-amber-300 mb-2" }, "Matched NSE Corporate Filing Headlines"),
              e(
                "ul",
                { className: "space-y-2 text-xs text-slate-200" },
                row.filing_headlines.map(function (fh, i) {
                  return e("li", { key: i, className: "border-b border-slate-800/70 pb-1.5 last:border-b-0" },
                    e("span", { className: "font-mono text-[10px] text-amber-400 mr-2" }, fh.date),
                    fh.headline
                  );
                })
              )
            )
          : null,
        e(
"div",
{ className: "mt-6 bg-slate-950/60 border border-slate-800 rounded-xl p-4" },
e("h3", { className: "text-xs font-semibold uppercase tracking-wider text-slate-400" }, "FII Desk Execution Note"),
e(
"p",
{ className: "text-xs text-slate-300 leading-relaxed mt-2" },
"Composite score of " + row.catalyst_score + "/100 combines relative strength outperformance during benchmark drawdowns, 50-EMA trend structure, institutional volume absorption (" + row.vol_ratio.toFixed(2) + "x), and operating margin profile (" + row.opm_pct.toFixed(1) + "%). Verify latest BSE/NSE corporate announcements and quarterly earnings call transcripts before sizing."
)
)
),
e(
"div",
{ className: "border-t border-slate-800 pt-4 mt-6 text-[11px] text-slate-500" },
"Zero-Cost Institutional Research Engine | For analytical research only."
)
)
);
}
function App() {
const [payload, setPayload] = React.useState(null);
const [activeTab, setActiveTab] = React.useState("DASHBOARD");
const [filterText, setFilterText] = React.useState("");
const [selectedSector, setSelectedSector] = React.useState("ALL");
const [minScore, setMinScore] = React.useState(0);
const [sortField, setSortField] = React.useState("catalyst_score");
const [sortAsc, setSortAsc] = React.useState(false);
const [activeStock, setActiveStock] = React.useState(null);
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
}, new Array());
React.useEffect(function () {
function onKey(ev) {
if (ev.key === "Escape") setActiveStock(null);
}
window.addEventListener("keydown", onKey);
return function () { window.removeEventListener("keydown", onKey); };
}, new Array());
if (errorMsg) {
return e(
"div",
{ className: "max-w-3xl mx-auto p-6 mt-12 bg-rose-950/60 border border-rose-800 rounded-xl" },
e("h2", { className: "text-base font-semibold text-rose-300" }, "Pipeline Dataset Unavailable"),
e("p", { className: "text-sm text-rose-200 mt-1" }, errorMsg)
);
}
if (!payload) {
return e(
"div",
{ className: "max-w-7xl mx-auto p-12 text-center text-slate-400 text-sm font-mono" },
"Initializing StockCatalyst Institutional Terminal..."
);
}
const allCandidates = payload.candidates || new Array();
const study = payload.backtest_5y_study || {};
const sectorCounts = {};
allCandidates.forEach(function (c) {
const sec = c.sector || "Unclassified";
sectorCounts[sec] = (sectorCounts[sec] || 0) + 1;
});
const sectors = new Array("ALL").concat(Object.keys(sectorCounts).sort());
const tier1Count = allCandidates.filter(function (c) { return c.catalyst_score >= 75; }).length;
const topRsStock = allCandidates.reduce(function (best, cur) {
return !best || cur.rs_alpha_pct > best.rs_alpha_pct ? cur : best;
}, null);
function toggleSort(field) {
if (sortField === field) {
setSortAsc(!sortAsc);
} else {
setSortField(field);
setSortAsc(false);
}
}
function sortIndicator(field) {
if (sortField !== field) return "";
return sortAsc ? " [ASC]" : " [DESC]";
}
const filtered = allCandidates
.filter(function (item) {
const q = filterText.trim().toLowerCase();
const matchesText =
!q ||
item.symbol.toLowerCase().includes(q) ||
item.name.toLowerCase().includes(q) ||
item.sector.toLowerCase().includes(q) ||
item.signals.join(" ").toLowerCase().includes(q);
const matchesSector = selectedSector === "ALL" || item.sector === selectedSector;
return matchesText && matchesSector && item.catalyst_score >= minScore;
})
.sort(function (a, b) {
const vA = a[sortField];
const vB = b[sortField];
if (typeof vA === "string") {
return sortAsc ? vA.localeCompare(vB) : vB.localeCompare(vA);
}
return sortAsc ? vA - vB : vB - vA;
});
const screenerSection = e(
"section",
{ className: "mt-6" },
e(
"div",
{ className: "bg-slate-900/70 border border-slate-800/90 rounded-xl p-4" },
e(
"div",
{ className: "flex flex-col lg:flex-row gap-3 justify-between" },
e("input", {
type: "text",
placeholder: "Search NSE ticker, company name, sector, or catalyst trigger...",
value: filterText,
onChange: function (ev) { setFilterText(ev.target.value); },
className: "flex-1 bg-slate-950 border border-slate-700/90 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
}),
e(
"div",
{ className: "flex flex-wrap gap-3" },
e(
"select",
{
value: minScore,
onChange: function (ev) { setMinScore(Number(ev.target.value)); },
className: "bg-slate-950 border border-slate-700/90 rounded-lg px-3.5 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
},
e("option", { value: 0 }, "All Conviction Tiers (" + allCandidates.length + ")"),
e("option", { value: 45 }, "Tier 1 & 2: Inflection+ (45+)"),
e("option", { value: 75 }, "Tier 1: Institutional Breakouts (75+)")
),
e(
"button",
{
onClick: function () { setFilterText(""); setSelectedSector("ALL"); setMinScore(0); },
className: "px-3.5 py-2.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
},
"Reset Filters"
)
)
),
e(
"div",
{ className: "flex items-center gap-2 overflow-x-auto pt-3 mt-3 border-t border-slate-800/70 pb-1" },
sectors.map(function (sec) {
const active = selectedSector === sec;
const count = sec === "ALL" ? allCandidates.length : sectorCounts[sec];
return e(
"button",
{
key: sec,
onClick: function () { setSelectedSector(sec); },
className:
"whitespace-nowrap px-3 py-1 rounded-full text-xs font-medium border transition-colors " +
(active
? "bg-sky-500/20 text-sky-300 border-sky-500/50"
: "bg-slate-950/70 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700")
},
sec + " (" + count + ")"
);
})
)
),
e(
"div",
{ className: "mt-4 bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden shadow-xl" },
e(
"div",
{ className: "px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400" },
e("span", null, "Showing " + filtered.length + " screened equities (Hover [?] for parameter definitions | Click row for Tearsheet)"),
e("span", { className: "font-mono text-slate-500" }, "Click column headers to sort")
),
e(
"div",
{ className: "overflow-x-auto" },
e(
"table",
{ className: "w-full text-left border-collapse text-sm" },
e(
"thead",
{ className: "bg-slate-950/90 text-slate-400 text-[11px] uppercase tracking-wider border-b border-slate-800" },
e(
"tr",
null,
e("th", { className: "py-3.5 px-4 cursor-pointer hover:text-white", onClick: function () { toggleSort("symbol"); } }, "Symbol / Company" + sortIndicator("symbol")),
e("th", { className: "py-3.5 px-3 cursor-pointer hover:text-white", onClick: function () { toggleSort("sector"); } }, "Sector" + sortIndicator("sector")),
e("th", { className: "py-3.5 px-3 text-right cursor-pointer hover:text-white whitespace-nowrap", onClick: function () { toggleSort("price"); } },
"CMP (INR)" + sortIndicator("price"),
e(InfoTip, { text: PARAM_TIPS.cmp })
),
e("th", { className: "py-3.5 px-3 text-right cursor-pointer hover:text-white whitespace-nowrap", onClick: function () { toggleSort("rs_alpha_pct"); } },
"20D RS Alpha" + sortIndicator("rs_alpha_pct"),
e(InfoTip, { text: PARAM_TIPS.rsAlpha })
),
e("th", { className: "py-3.5 px-3 text-right cursor-pointer hover:text-white whitespace-nowrap", onClick: function () { toggleSort("ret_60d_pct"); } },
"60D Mom" + sortIndicator("ret_60d_pct"),
e(InfoTip, { text: PARAM_TIPS.mom60d })
),
e("th", { className: "py-3.5 px-3 text-right cursor-pointer hover:text-white whitespace-nowrap", onClick: function () { toggleSort("vol_ratio"); } },
"Vol Surge" + sortIndicator("vol_ratio"),
e(InfoTip, { text: PARAM_TIPS.volSurge })
),
e("th", { className: "py-3.5 px-3 text-right cursor-pointer hover:text-white whitespace-nowrap", onClick: function () { toggleSort("opm_pct"); } },
"OPM %" + sortIndicator("opm_pct"),
e(InfoTip, { text: PARAM_TIPS.opm })
),
e("th", { className: "py-3.5 px-3 cursor-pointer hover:text-white whitespace-nowrap", onClick: function () { toggleSort("catalyst_score"); } },
"Conviction" + sortIndicator("catalyst_score"),
e(InfoTip, { text: PARAM_TIPS.conviction })
),
e("th", { className: "py-3.5 px-4" }, "Active Catalyst Signals")
)
),
e(
"tbody",
{ className: "divide-y divide-slate-800/70" },
filtered.map(function (row) {
const tier = getTierMeta(row.catalyst_score);
return e(
"tr",
{
key: row.symbol,
onClick: function () { setActiveStock(row); },
className: "hover:bg-slate-800/50 cursor-pointer transition-colors group"
},
e(
"td",
{ className: "py-3.5 px-4 whitespace-nowrap" },
e("div", { className: "font-bold text-white group-hover:text-sky-300 transition-colors" }, row.symbol),
e("div", { className: "text-xs text-slate-400 truncate max-w-[180px]" }, row.name)
),
e(
"td",
{ className: "py-3.5 px-3 whitespace-nowrap" },
e("span", { className: "text-xs px-2.5 py-1 rounded-md bg-slate-800/80 text-slate-300 border border-slate-700/80" }, row.sector)
),
e("td", { className: "py-3.5 px-3 text-right font-mono text-slate-100 whitespace-nowrap" }, formatInr(row.price)),
e(
"td",
{
className:
"py-3.5 px-3 text-right font-mono font-semibold whitespace-nowrap " +
(row.rs_alpha_pct >= 0 ? "text-emerald-400" : "text-rose-400")
},
(row.rs_alpha_pct >= 0 ? "+" : "") + row.rs_alpha_pct.toFixed(2) + "%"
),
e(
"td",
{
className:
"py-3.5 px-3 text-right font-mono whitespace-nowrap " +
(row.ret_60d_pct >= 0 ? "text-sky-400" : "text-rose-400")
},
(row.ret_60d_pct >= 0 ? "+" : "") + row.ret_60d_pct.toFixed(2) + "%"
),
e(
"td",
{
className:
"py-3.5 px-3 text-right font-mono whitespace-nowrap " +
(row.vol_ratio >= 1.3 ? "text-purple-300 font-semibold" : "text-slate-400")
},
row.vol_ratio.toFixed(2) + "x"
),
e(
"td",
{
className:
"py-3.5 px-3 text-right font-mono whitespace-nowrap " +
(row.opm_pct >= 15 ? "text-emerald-300" : "text-slate-300")
},
row.opm_pct.toFixed(1) + "%"
),
e(
"td",
{ className: "py-3.5 px-3 whitespace-nowrap" },
e(
"div",
{ className: "flex items-center gap-2.5" },
e(
"div",
{ className: "w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden" },
e("div", {
className: "h-full rounded-full " + tier.bar,
style: { width: row.catalyst_score + "%" }
})
),
e("span", { className: "font-mono text-xs font-bold text-white" }, row.catalyst_score)
),
e(
"div",
{ className: "mt-1" },
e("span", { className: "inline-block px-2 py-0.5 text-[10px] font-medium rounded border whitespace-nowrap " + tier.badge }, tier.label)
)
),
e(
"td",
{ className: "py-3.5 px-4" },
e(
"div",
{ className: "flex flex-wrap gap-1.5 max-w-[340px]" },
row.signals.map(function (sig) {
return e(
"span",
{
key: sig,
className: "px-2 py-0.5 text-[11px] font-medium rounded border whitespace-nowrap " + getTriggerBadgeClass(sig)
},
sig
);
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
const dashboardSection = e(
"section",
{ className: "mt-6 space-y-6" },
e(
"div",
{ className: "grid grid-cols-1 lg:grid-cols-2 gap-6" },
e(SectorParticipationChart, {
candidates: allCandidates,
selectedSector: selectedSector,
onSelectSector: function (sec) { setSelectedSector(sec); }
}),
e(ConvictionDonutChart, {
candidates: allCandidates,
onSelectMinScore: function (score) {
setMinScore(score);
setActiveTab("SCREENER");
}
})
),
e(
"div",
{ className: "grid grid-cols-1 lg:grid-cols-2 gap-6" },
e(AlphaVolumeScatterChart, {
candidates: filtered,
onSelectStock: function (st) { setActiveStock(st); }
}),
e(TopLeadersTrendChart, {
candidates: filtered,
onSelectStock: function (st) { setActiveStock(st); }
})
)
);
return e(
"div",
{ className: "min-h-screen bg-slate-950 text-slate-100 pb-16" },
e(
"nav",
{ className: "sticky top-0 z-30 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/90" },
e(
"div",
{ className: "max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4" },
e(
"div",
{ className: "flex items-center gap-3" },
e("div", { className: "w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" }),
e("span", { className: "text-lg font-bold tracking-tight text-white" }, "STOCKCATALYST"),
e("span", { className: "hidden md:inline-block text-[11px] font-mono uppercase px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30" }, "FII ALPHA DESK v1.8.0")
),
e(
"div",
{ className: "flex items-center gap-1.5 bg-slate-900 border border-slate-800 p-1 rounded-lg" },
e(
"button",
{
onClick: function () { setActiveTab("DASHBOARD"); },
className: "px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors " +
(activeTab === "DASHBOARD" ? "bg-sky-500 text-slate-950" : "text-slate-300 hover:text-white")
},
"Executive Dashboard"
),
e(
"button",
{
onClick: function () { setActiveTab("SCREENER"); },
className: "px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors " +
(activeTab === "SCREENER" ? "bg-sky-500 text-slate-950" : "text-slate-300 hover:text-white")
},
"Alpha Screener (" + filtered.length + ")"
)
),
e(
"div",
{ className: "hidden lg:flex items-center gap-3 text-xs text-slate-400 font-mono" },
e("span", null, "SYNC: " + payload.generated_at_utc)
)
)
),
e(
"main",
{ className: "max-w-[1440px] mx-auto px-4 sm:px-6 pt-6" },
e(
"div",
{ className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" },
e(KpiCard, {
title: "5Y Verified Signals",
value: String(study.total_trades || 0),
sub: "746 Nifty Index Equities",
tip: PARAM_TIPS.signals5y
}),
e(KpiCard, {
title: "5Y Historical Win Rate",
value: (study.win_rate || 0) + "%",
sub: "Avg 120D: +" + (study.avg_return_60d || 0) + "%",
accent: "text-emerald-400",
tip: PARAM_TIPS.winRate5y
}),
e(KpiCard, {
title: "Tier-1 Breakouts",
value: tier1Count + " / " + allCandidates.length,
sub: "Conviction Score >= 75",
accent: "text-sky-400",
tip: PARAM_TIPS.tier1Count
}),
e(KpiCard, {
title: "20D RS Alpha Leader",
value: topRsStock ? topRsStock.symbol : "-",
sub: topRsStock ? ("+" + topRsStock.rs_alpha_pct.toFixed(2) + "% vs Nifty") : "",
accent: "text-amber-300",
tip: PARAM_TIPS.rsLeader
})
),
activeTab === "DASHBOARD"
? e(
"div",
null,
e(AlphaPlaybookGuide), dashboardSection,
e(
"div",
{ className: "mt-6 flex items-center justify-between bg-slate-900/80 border border-slate-800 rounded-xl p-4" },
e(
"div",
null,
e("div", { className: "text-sm font-bold text-white" }, "Full Institutional Alpha Screener Table"),
e("div", { className: "text-xs text-slate-400 mt-0.5" }, "Filter by sector, conviction tier, or sort across all " + filtered.length + " screened NSE equities.")
),
e(
"button",
{
onClick: function () { setActiveTab("SCREENER"); },
className: "px-4 py-2 text-xs font-semibold rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 transition-colors"
},
"Open Alpha Screener (" + filtered.length + ") ->"
)
)
)
: screenerSection
),
e(TearsheetDrawer, {
stock: activeStock,
onClose: function () { setActiveStock(null); }
})
);
}
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(e(App));