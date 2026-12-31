window.SankeyMoneyFlowStudio = function (props) {
  const e = React.createElement;
  const mf = props.moneyFlow || { stocks: [] };
  const candidateMap = props.candidateMap || {};
  const [groupMode, setGroupMode] = React.useState("Themes");
  const [timeframe, setTimeframe] = React.useState("1W");
  const [selectedGroup, setSelectedGroup] = React.useState(null);
  const [hoveredGroup, setHoveredGroup] = React.useState(null);
  const [snapStatus, setSnapStatus] = React.useState("");

  function fmtCr(v) { return "Rs " + Math.round(Number(v || 0)).toLocaleString("en-IN") + " cr"; }

  const stocks = mf.stocks || [];
  const bucketMap = {};
  stocks.forEach(function (st) {
    const fl = (st.flows || {})[timeframe] || { in_cr: 0, out_cr: 0, net_cr: 0, ret_pct: 0, vel: 1 };
    const keys = groupMode === "Themes" ? (st.themes || ["Broad Market"]) : groupMode === "Sectors" ? [st.sector || "Other"] : [st.industry || st.sector || "Other"];
    keys.forEach(function (k) {
      if (!k || k === "Unclassified") return;
      if (!bucketMap[k]) bucketMap[k] = { name: k, inCr: 0, outCr: 0, retSum: 0, velSum: 0, count: 0, items: [] };
      bucketMap[k].inCr += Number(fl.in_cr || 0);
      bucketMap[k].outCr += Number(fl.out_cr || 0);
      bucketMap[k].retSum += Number(fl.ret_pct || 0);
      bucketMap[k].velSum += Number(fl.vel || 1);
      bucketMap[k].count += 1;
      bucketMap[k].items.push({ symbol: st.symbol, inCr: fl.in_cr, outCr: fl.out_cr, netCr: fl.net_cr, retPct: fl.ret_pct, vel: fl.vel, hasFiling: candidateMap[st.symbol] && (candidateMap[st.symbol].filing_headlines || []).length > 0 });
    });
  });

  const allGroups = Object.values(bucketMap).filter(function (g) { return g.count >= 2; }).map(function (g) {
    g.avgRet = g.retSum / g.count; g.avgVel = g.velSum / g.count; g.netCr = g.inCr - g.outCr; return g;
  }).sort(function (a, b) { return b.netCr - a.netCr; }).slice(0, 15);

  const activeName = hoveredGroup || selectedGroup || (allGroups[0] ? allGroups[0].name : null);
  const activeBucket = allGroups.find(function (g) { return g.name === activeName; }) || allGroups[0];
  const totalInAll = allGroups.reduce(function (a, g) { return a + g.inCr; }, 0);
  const totalOutAll = allGroups.reduce(function (a, g) { return a + g.outCr; }, 0);
  const netAll = totalInAll - totalOutAll;
  const stocksIn = activeBucket ? activeBucket.items.filter(function (x) { return x.netCr > 0; }).sort(function (a, b) { return b.netCr - a.netCr; }).slice(0, 7) : [];
  const stocksOut = activeBucket ? activeBucket.items.filter(function (x) { return x.netCr < 0; }).sort(function (a, b) { return Math.abs(b.netCr) - Math.abs(a.netCr); }).slice(0, 7) : [];
  const bucketInTotal = stocksIn.reduce(function (a, x) { return a + Math.round(x.netCr); }, 0);
  const bucketOutTotal = stocksOut.reduce(function (a, x) { return a + Math.round(Math.abs(x.netCr)); }, 0);
  const maxBar = Math.max.apply(null, allGroups.map(function (g) { return Math.max(g.inCr, g.outCr); }).concat([1]));
  const rowH = 36, svgW = 360, svgH = Math.max(540, allGroups.length * rowH + 20);
  const activeIdx = Math.max(0, allGroups.findIndex(function (g) { return g.name === activeName; }));
  const srcY = 26 + activeIdx * rowH;

  function handleSnapshot() {
    setSnapStatus("Copying...");
    const canvas = document.createElement("canvas");
    canvas.width = 2560; canvas.height = 1280;
    const ctx = canvas.getContext("2d"); ctx.scale(2, 2);
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, 1280, 640);
    ctx.fillStyle = "#0f172a"; ctx.font = "bold 18px system-ui, sans-serif";
    ctx.fillText("StockCatalyst | Money Flow (" + groupMode + " - " + timeframe + ")", 24, 34);
    ctx.font = "bold 13px monospace";
    ctx.fillStyle = netAll >= 0 ? "#059669" : "#e11d48"; ctx.fillText("Net " + (netAll >= 0 ? "+" : "") + fmtCr(netAll), 660, 34);
    ctx.fillStyle = "#047857"; ctx.fillText("In " + fmtCr(totalInAll), 860, 34);
    ctx.fillStyle = "#be123c"; ctx.fillText("Out " + fmtCr(totalOutAll), 1060, 34);
    allGroups.forEach(function (g, idx) {
      const y = 78 + idx * 36, isAct = activeBucket && activeBucket.name === g.name;
      if (isAct) { ctx.fillStyle = "#0f172a"; ctx.fillRect(16, y - 16, 480, 28); }
      ctx.fillStyle = isAct ? "#ffffff" : "#1e293b"; ctx.font = "bold 12px system-ui, sans-serif"; ctx.fillText(g.name.slice(0, 24), 24, y + 2);
      ctx.fillStyle = g.avgRet >= 0 ? (isAct ? "#6ee7b7" : "#059669") : (isAct ? "#fda4af" : "#e11d48"); ctx.font = "bold 11px monospace";
      ctx.fillText((g.avgRet >= 0 ? "+" : "") + g.avgRet.toFixed(1) + "%", 235, y + 2);
      ctx.fillStyle = "#10b981"; ctx.fillRect(305, y - 8, Math.max(4, Math.round((g.inCr / maxBar) * 110)), 5);
      ctx.fillStyle = "#f43f5e"; ctx.fillRect(305, y, Math.max(4, Math.round((g.outCr / maxBar) * 110)), 5);
      ctx.fillStyle = isAct ? "#a7f3d0" : "#047857"; ctx.font = "10px monospace"; ctx.fillText(Math.round(g.inCr).toLocaleString("en-IN"), 430, y - 2);
      ctx.fillStyle = isAct ? "#fecdd3" : "#be123c"; ctx.fillText(Math.round(g.outCr).toLocaleString("en-IN"), 430, y + 8);
    });
    ctx.fillStyle = "#0f172a"; ctx.font = "bold 13px system-ui, sans-serif"; ctx.fillText("Net stocks in (" + (activeBucket ? activeBucket.name : "") + ")", 900, 82);
    ctx.fillStyle = "#059669"; ctx.font = "bold 13px monospace"; ctx.fillText("+" + fmtCr(bucketInTotal), 1140, 82);
    stocksIn.forEach(function (st, i) { const y = 110 + i * 32; ctx.fillStyle = "#0f172a"; ctx.font = "bold 12px system-ui, sans-serif"; ctx.fillText(st.symbol, 900, y); ctx.fillStyle = "#047857"; ctx.font = "bold 11px monospace"; ctx.fillText("+" + fmtCr(st.netCr).replace(" cr", ""), 1140, y); });
    ctx.fillStyle = "#0f172a"; ctx.font = "bold 13px system-ui, sans-serif"; ctx.fillText("Net stocks out", 900, 350);
    ctx.fillStyle = "#e11d48"; ctx.font = "bold 13px monospace"; ctx.fillText("-" + fmtCr(bucketOutTotal), 1140, 350);
    stocksOut.forEach(function (st, i) { const y = 380 + i * 32; ctx.fillStyle = "#0f172a"; ctx.font = "bold 12px system-ui, sans-serif"; ctx.fillText(st.symbol, 900, y); ctx.fillStyle = "#be123c"; ctx.font = "bold 11px monospace"; ctx.fillText("-" + fmtCr(Math.abs(st.netCr)).replace(" cr", ""), 1140, y); });
    canvas.toBlob(function (blob) {
      if (!blob) { setSnapStatus(""); return; }
      if (navigator.clipboard && window.ClipboardItem) {
        navigator.clipboard.write([new window.ClipboardItem({ "image/png": blob })]).then(function () { setSnapStatus("Copied!"); setTimeout(function () { setSnapStatus(""); }, 2200); }).catch(function () { setSnapStatus(""); });
      } else { setSnapStatus(""); }
    }, "image/png");
  }
  return e("div", { className: "bg-white text-slate-900 border border-slate-200 rounded-2xl shadow-xl overflow-hidden" },
    e("div", { className: "px-4 sm:px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3" },
      e("div", { className: "flex flex-wrap items-center gap-2" },
        e("span", { className: "text-base font-extrabold tracking-tight text-slate-900 mr-2" }, "Money flow"),
        e("div", { className: "inline-flex rounded-lg bg-slate-200/80 p-0.5 text-xs font-semibold" }, ["Sectors", "Industries", "Themes"].map(function (m) {
          return e("button", { key: m, type: "button", onClick: function () { setGroupMode(m); setSelectedGroup(null); setHoveredGroup(null); }, className: "px-3 py-1 rounded-md transition-all " + (groupMode === m ? "bg-slate-900 text-white shadow-xs" : "text-slate-600 hover:text-slate-900") }, m);
        })),
        e("div", { className: "inline-flex rounded-lg bg-slate-200/80 p-0.5 text-xs font-semibold ml-1" }, ["1D", "1W", "1M", "3M"].map(function (tf) {
          return e("button", { key: tf, type: "button", onClick: function () { setTimeframe(tf); }, className: "px-2.5 py-1 rounded-md transition-all " + (timeframe === tf ? "bg-slate-900 text-white shadow-xs" : "text-slate-600 hover:text-slate-900") }, tf);
        })),
        e("span", { className: "text-[11px] font-mono text-slate-500 ml-2 hidden xl:inline" }, stocks.length + " NSE stocks | Ranked by Net Rupee Flow")
      ),
      e("div", { className: "flex flex-wrap items-center gap-2.5 text-xs font-mono" },
        e("span", { className: "font-bold " + (netAll >= 0 ? "text-emerald-600" : "text-rose-600") }, "Net " + (netAll >= 0 ? "+" : "") + fmtCr(netAll)),
        e("span", { className: "text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded" }, "In " + fmtCr(totalInAll)),
        e("span", { className: "text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded" }, "Out " + fmtCr(totalOutAll))
      )
    ),
    e("div", { className: "px-6 py-2 bg-slate-50/70 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500" },
      e("span", null, "Sorted by strongest net rupee inflow first (hover or click any row)"),
      e("span", { className: "font-mono hidden md:inline" }, "wider ribbon = more Net Rs Cr | faster dots = busier than 60D normal"),
      e("div", { className: "flex items-center gap-2 ml-auto" },
        e("span", { className: "font-bold text-slate-800" }, activeBucket ? ("Selected: " + activeBucket.name) : ""),
        e("button", { type: "button", onClick: handleSnapshot, title: "Copy Money Flow snapshot to clipboard", className: "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-sans font-semibold shadow-xs transition-colors" },
          e("svg", { className: "w-3.5 h-3.5 shrink-0", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" },
            e("path", { d: "M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" }),
            e("circle", { cx: 12, cy: 13, r: 4 })
          ),
          snapStatus ? e("span", null, snapStatus) : null
        )
      )
    ),
    e("div", { className: "grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200" },
      e("div", { className: "lg:col-span-5 py-3 px-3 space-y-1 bg-white" }, allGroups.map(function (g) {
        const isAct = activeBucket && activeBucket.name === g.name;
        return e("div", { key: g.name, onMouseEnter: function () { setHoveredGroup(g.name); }, onClick: function () { setSelectedGroup(g.name); }, className: "h-8 px-2.5 rounded-lg cursor-pointer flex items-center justify-between gap-2 transition-colors " + (isAct ? "bg-slate-900 text-white shadow-sm" : "hover:bg-slate-100 text-slate-800") },
          e("div", { className: "min-w-0 flex-1 flex items-center justify-between gap-1.5" },
            e("span", { className: "text-xs font-bold truncate" }, g.name),
            e("span", { className: "font-mono text-[11px] font-bold " + (g.avgRet >= 0 ? (isAct ? "text-emerald-300" : "text-emerald-600") : (isAct ? "text-rose-300" : "text-rose-600")) }, (g.avgRet >= 0 ? "+" : "") + g.avgRet.toFixed(1) + "%")
          ),
          e("div", { className: "w-24 shrink-0 space-y-1" },
            e("div", { className: "w-full h-1.5 bg-slate-200/80 rounded-full overflow-hidden" }, e("div", { className: "h-full bg-emerald-500 rounded-full", style: { width: Math.max(4, Math.round((g.inCr / maxBar) * 100)) + "%" } })),
            e("div", { className: "w-full h-1.5 bg-slate-200/80 rounded-full overflow-hidden" }, e("div", { className: "h-full bg-rose-500 rounded-full", style: { width: Math.max(4, Math.round((g.outCr / maxBar) * 100)) + "%" } }))
          ),
          e("div", { className: "w-16 text-right font-mono text-[10px] leading-tight shrink-0" },
            e("div", { className: isAct ? "text-emerald-300 font-bold" : "text-emerald-700 font-semibold" }, Math.round(g.inCr).toLocaleString("en-IN")),
            e("div", { className: isAct ? "text-rose-300" : "text-rose-600" }, Math.round(g.outCr).toLocaleString("en-IN"))
          )
        );
      })),
      e("div", { className: "lg:col-span-4 bg-slate-50/40 flex items-center justify-center py-3 px-1 relative overflow-hidden" },
        e("svg", { className: "w-full h-[540px]", viewBox: "0 0 " + svgW + " " + svgH },
          stocksIn.map(function (st, i) {
            const ty = 48 + i * 31, sw = Math.max(2.2, Math.min(11, (st.netCr / Math.max(bucketInTotal, 1)) * 38)), d = "M 0 " + srcY + " C 140 " + srcY + ", 210 " + ty + ", " + svgW + " " + ty;
            return e("g", { key: "in-" + st.symbol }, e("path", { d: d, fill: "none", stroke: "rgba(16, 185, 129, 0.38)", strokeWidth: sw }), e("circle", { r: Math.max(2.3, sw * 0.38), fill: "#059669" }, e("animateMotion", { dur: Math.max(1.1, 3.2 - Math.min(st.vel, 2.0)).toFixed(2) + "s", repeatCount: "indefinite", path: d })));
          }),
          stocksOut.map(function (st, i) {
            const ty = 325 + i * 31, sw = Math.max(2.2, Math.min(11, (Math.abs(st.netCr) / Math.max(bucketOutTotal, 1)) * 38)), d = "M 0 " + (srcY + 4) + " C 140 " + (srcY + 4) + ", 210 " + ty + ", " + svgW + " " + ty;
            return e("g", { key: "out-" + st.symbol }, e("path", { d: d, fill: "none", stroke: "rgba(244, 63, 94, 0.38)", strokeWidth: sw }), e("circle", { r: Math.max(2.3, sw * 0.38), fill: "#e11d48" }, e("animateMotion", { dur: Math.max(1.1, 3.2 - Math.min(st.vel, 2.0)).toFixed(2) + "s", repeatCount: "indefinite", path: d })));
          })
        )
      ),
      e("div", { className: "lg:col-span-3 p-4 bg-white flex flex-col justify-between space-y-5" },
        e("div", null,
          e("div", { className: "flex items-baseline justify-between border-b border-emerald-100 pb-2 mb-2.5" }, e("span", { className: "text-xs font-bold text-slate-700" }, "Net stocks in"), e("span", { className: "text-sm font-extrabold font-mono text-emerald-600" }, "+" + fmtCr(bucketInTotal))),
          e("div", { className: "space-y-1.5" }, stocksIn.map(function (st) {
            return e("div", { key: "rin-" + st.symbol, onClick: function () { if (props.onSelectSymbol) props.onSelectSymbol(st.symbol); }, className: "flex items-center justify-between text-xs hover:bg-emerald-50/70 px-1.5 py-1 rounded cursor-pointer" },
              e("div", { className: "flex items-center gap-1.5 min-w-0" }, e("span", { className: "w-2 h-2 rounded-full bg-emerald-500 shrink-0" }), e("span", { className: "font-bold text-slate-900 truncate" }, st.symbol), st.hasFiling ? e("span", { className: "text-[9px] px-1 rounded bg-amber-100 text-amber-800 font-bold" }, "FILING") : null, e("span", { className: "font-mono text-[11px] font-semibold " + (st.retPct >= 0 ? "text-emerald-600" : "text-rose-600") }, (st.retPct >= 0 ? "+" : "") + st.retPct.toFixed(1) + "%")),
              e("span", { className: "font-mono font-bold text-emerald-700 shrink-0" }, "+" + fmtCr(st.netCr).replace(" cr", ""))
            );
          }))
        ),
        e("div", null,
          e("div", { className: "flex items-baseline justify-between border-b border-rose-100 pb-2 mb-2.5" }, e("span", { className: "text-xs font-bold text-slate-700" }, "Net stocks out"), e("span", { className: "text-sm font-extrabold font-mono text-rose-600" }, "-" + fmtCr(bucketOutTotal))),
          e("div", { className: "space-y-1.5" }, stocksOut.map(function (st) {
            return e("div", { key: "rout-" + st.symbol, onClick: function () { if (props.onSelectSymbol) props.onSelectSymbol(st.symbol); }, className: "flex items-center justify-between text-xs hover:bg-rose-50/70 px-1.5 py-1 rounded cursor-pointer" },
              e("div", { className: "flex items-center gap-1.5 min-w-0" }, e("span", { className: "w-2 h-2 rounded-full bg-rose-500 shrink-0" }), e("span", { className: "font-bold text-slate-900 truncate" }, st.symbol), e("span", { className: "font-mono text-[11px] font-semibold " + (st.retPct >= 0 ? "text-emerald-600" : "text-rose-600") }, (st.retPct >= 0 ? "+" : "") + st.retPct.toFixed(1) + "%")),
              e("span", { className: "font-mono font-bold text-rose-700 shrink-0" }, "-" + fmtCr(Math.abs(st.netCr)).replace(" cr", ""))
            );
          }))
        )
      )
    )
  );
};
