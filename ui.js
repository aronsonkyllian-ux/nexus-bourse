// Radar Invest — couche « appli » (v19) : listes compactes, fiche qui glisse du bas, onglets façon appli.
// Affichage seulement : aucun calcul ni règle du radar n'est modifié. Le portefeuille reste privé (déverrouillage + Supabase, côté téléphone).
var U_o = { stocks: window.stocks, etf: window.etf, crypto: window.crypto, method: window.method, pfRender: window.pfRender, pfLines: window.pfLines, pfLock: window.pfLock };
var U_pfRadar = false, U_D = null, U_SH = {}, U_SER = {}, U_N = 0;
var U_RM = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function U_e(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function U_f(v, d) { d = d == null ? 2 : d; return v == null || isNaN(v) ? "—" : Number(v).toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d }); }
function U_pc(v) { return v == null || isNaN(v) ? "—" : (v > 0 ? "+" : v < 0 ? "−" : "") + U_f(Math.abs(v), 1) + " %"; }
function U_eu(v) { return v == null || isNaN(v) ? "—" : (v > 0 ? "+" : v < 0 ? "−" : "") + U_f(Math.abs(v), 2) + " €"; }
function U_cl(v) { return v == null || isNaN(v) ? "mut" : (v >= 0 ? "pos" : "neg"); }
function U_tk(t) { return String(t || "?").split(":").pop().split(".")[0].toUpperCase(); }
function U_hue(t) { var h = 0, s = String(t); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; }
var U_SECPAL = ["#b68cff", "#ffd23f", "#ff6bd6", "#4d8bff", "#7cf2c8", "#ff9f6b", "#c8e86b", "#ff5f8a"];
function U_secCol(f) {
  if (!f) return "#5f6f68";
  var s = String(f);
  if (/nergie|pétrol|petrol/i.test(s)) return "#ff7a45";
  if (/Diversifi/i.test(s)) return "#00e5ff";
  if (/inconnu|sans secteur/i.test(s)) return "#5f6f68";
  return U_SECPAL[U_hue(s) % U_SECPAL.length];
}
function U_short(n) { return String(n || "").replace(/\s+(Corporation|Corp\.?|Incorporated|Inc\.?|Ltd\.?|Limited|plc|Plc|PLC|SE|S\.A\.|N\.V\.|Holdings?|Group|Class [A-Z]).*$/i, "").replace(/[,.]$/, "").trim() || n; }
function U_mono(t, label) { var k = U_tk(t); return '<span class="umono" style="--h:' + U_hue(k) + '">' + U_e((label || k).slice(0, 4)) + '</span>'; }
function U_chg(a, n) { if (!a || a.length < 2) return null; var b = n ? a.slice(-n - 1) : a; if (b.length < 2 || !b[0]) return null; return (b[b.length - 1] / b[0] - 1) * 100; }
function U_svg(v, h, w, big, lv) {
  v = (v || []).filter(function (x) { return x != null && !isNaN(x); });
  if (v.length < 2) return "";
  w = w || 100; h = h || 30; lv = lv || null;
  var mn = Math.min.apply(null, v), mx = Math.max.apply(null, v), pad = big ? 10 : 3;
  var pru = lv && lv.pru > 0 ? Number(lv.pru) : null;
  var tgt = lv && lv.target > 0 ? Number(lv.target) : null;
  var tgtClamped = false;
  if (pru != null) { mn = Math.min(mn, pru); mx = Math.max(mx, pru); }
  if (tgt != null) {
    if (tgt <= mx * 1.15) mx = Math.max(mx, tgt);
    else tgtClamped = true;
  }
  var yOf = function (val) { return h - pad - (val - mn) / ((mx - mn) || 1) * (h - 2 * pad); };
  var pts = v.map(function (x, i) { return [i / (v.length - 1) * w, yOf(x)]; });
  var line = pts.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ");
  var up = v[v.length - 1] >= v[0], col = up ? "#00e68a" : "#ff4766", id = "ug" + (++U_N);
  var last = pts[pts.length - 1];
  var s = '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true">';
  if (big) s += '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + col + '" stop-opacity=".28"/><stop offset="1" stop-color="' + col + '" stop-opacity="0"/></linearGradient></defs><polygon points="0,' + h + ' ' + line + ' ' + w + ',' + h + '" fill="url(#' + id + ')"/>';
  if (pru != null) {
    var yp = yOf(pru).toFixed(1);
    s += '<line x1="0" y1="' + yp + '" x2="' + w + '" y2="' + yp + '" stroke="rgba(255,204,102,.78)" stroke-width="1" stroke-dasharray="' + (big ? "4,3" : "2.5,2") + '" vector-effect="non-scaling-stroke"/>';
    if (big) s += '<text x="' + (w - 3) + '" y="' + (Math.max(11, Number(yp) - 3)).toFixed(1) + '" text-anchor="end" fill="#ffcc66" font-size="9" font-family="JetBrains Mono,monospace">PRU ' + U_f(pru) + '€</text>';
  }
  if (tgt != null) {
    var yt = tgtClamped ? (pad + 1) : yOf(tgt);
    s += '<line x1="0" y1="' + yt.toFixed(1) + '" x2="' + w + '" y2="' + yt.toFixed(1) + '" stroke="rgba(0,230,138,.78)" stroke-width="1" stroke-dasharray="' + (big ? "3,3" : "2,2") + '" vector-effect="non-scaling-stroke"/>';
    if (big) s += '<text x="' + (w - 3) + '" y="' + (yt + 10).toFixed(1) + '" text-anchor="end" fill="#00e68a" font-size="9" font-family="JetBrains Mono,monospace">OBJ ' + (tgtClamped ? "↑ " : "") + U_f(tgt) + '€</text>';
  }
  s += '<polyline points="' + line + '" fill="none" stroke="' + col + '" stroke-width="' + (big ? 2.1 : 1.6) + '" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>';
  if (big) s += '<circle cx="' + last[0].toFixed(1) + '" cy="' + last[1].toFixed(1) + '" r="3.5" fill="' + col + '"/>';
  return s + '</svg>';
}
// grand graphique : seulement les périodes réellement disponibles dans les données
function U_chart(series, h, lv) {
  series = (series || []).filter(function (x) { return x != null && !isNaN(x); });
  if (series.length < 2) return '<div class="uchart none">Pas d\'historique de cours disponible.</div>';
  var id = "uc" + (++U_N);
  var R = [["1 sem.", 5], ["1 mois", 22], ["3 mois", 66], ["6 mois", 130], ["1 an", 252]];
  var opts = [];
  R.forEach(function (r) { if (series.length >= r[1] + 1) opts.push(r); });
  var all = series.length - 1;
  var lastLbl = all >= 252 ? "1 an" : all >= 130 ? "6 mois" : all >= 66 ? "3 mois" : all >= 22 ? "1 mois" : all >= 5 ? "1 sem." : "dispo";
  if (!opts.length || opts[opts.length - 1][1] < all) { if (!opts.some(function (o) { return o[0] === lastLbl; })) opts.push([lastLbl === "dispo" ? "Tout" : lastLbl, all]); }
  U_SER[id] = { s: series, h: h || 180, lv: lv || null };
  var def = opts.length > 1 && opts[1][0] === "1 mois" ? 1 : opts.length - 1;
  for (var i = 0; i < opts.length; i++) if (opts[i][0] === "1 mois") def = i;
  var cur = opts[def];
  var ch = U_chg(series, cur[1]);
  var btn = opts.length > 1 ? '<div class="uranges">' + opts.map(function (o, i) { return '<button type="button" class="' + (i === def ? "on" : "") + '" data-uc="' + id + '" data-n="' + o[1] + '" data-l="' + U_e(o[0]) + '">' + U_e(o[0]) + '</button>'; }).join("") + '</div>' : '<div class="uranges single"><span>' + U_e(cur[0]) + '</span></div>';
  return '<div class="uchart" id="' + id + '"><div class="uchg ' + U_cl(ch) + '"><b>' + U_pc(ch) + '</b> <span>sur ' + U_e(cur[0]) + '</span></div><div class="usvg">' + U_svg(series.slice(-cur[1] - 1), U_SER[id].h, 360, true, lv) + '</div></div>' + btn;
}
document.addEventListener("click", function (ev) {
  var b = ev.target.closest && ev.target.closest("[data-uc]");
  if (!b) return;
  var id = b.getAttribute("data-uc"), n = +b.getAttribute("data-n"), S = U_SER[id], el = document.getElementById(id);
  if (!S || !el) return;
  el.querySelector(".usvg").innerHTML = U_svg(S.s.slice(-n - 1), S.h, 360, true, S.lv);
  var ch = U_chg(S.s, n);
  el.querySelector(".uchg").className = "uchg " + U_cl(ch);
  el.querySelector(".uchg").innerHTML = "<b>" + U_pc(ch) + "</b> <span>sur " + U_e(b.getAttribute("data-l")) + "</span>";
  b.parentNode.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); });
});
function U_badge(k, t) { return '<span class="ubdg ' + k + '">' + U_e(t) + '</span>'; }

// ---------- Timing, Résultats, News & Barre Alerte→PRU→Objectif (v21)
function U_frDateShort(iso) {
  if (!iso) return "";
  try {
    var d = new Date(String(iso).slice(0, 10) + "T12:00:00Z");
    if (isNaN(d.getTime())) return String(iso);
    return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });
  } catch (e) { return String(iso); }
}
function U_timingBadge(tm, withNote) {
  if (!tm || !tm.state) return "";
  var ic = tm.state === "reprise" ? "↗ " : tm.state === "baisse" ? "↘ " : "→ ";
  var h = '<span class="utimb ' + U_e(tm.state) + '">' + ic + U_e(tm.label || tm.state) + '</span>';
  if (withNote && tm.note) h += '<div class="utimnote">' + U_e(tm.note) + '</div>';
  return h;
}
function U_earningsChip(e, compact) {
  if (!e || !e.date) return "";
  var dStr = U_frDateShort(e.date);
  var jStr = e.days === 0 ? "Aujourd'hui" : e.days === 1 ? "Demain" : (e.days > 1 ? "J-" + e.days : "");
  var soon = e.soon || (e.days != null && e.days >= 0 && e.days <= 14);
  var txt = compact
    ? ("📅 " + dStr + (jStr ? " · " + jStr : ""))
    : ("📅 Résultats : " + dStr + (jStr ? " (" + jStr + ")" : ""));
  return '<span class="uearn' + (soon ? " soon" : "") + '">' + U_e(txt) + '</span>';
}
function U_newsBlock(news, openDef) {
  if (!news || !news.length) return "";
  var items = news.slice(0, 3).map(function (n) {
    var meta = [n.source, n.date ? U_frDateShort(n.date) : ""].filter(Boolean).join(" · ");
    var ttl = n.link
      ? '<a href="' + U_e(n.link) + '" target="_blank" rel="noopener">' + U_e(n.title || "") + '</a>'
      : U_e(n.title || "");
    return '<div class="unews-item"><div class="unews-t">' + ttl + '</div>' + (meta ? '<div class="unews-m">' + U_e(meta) + '</div>' : "") + '</div>';
  }).join("");
  return '<details class="unews"' + (openDef ? " open" : "") + ' onclick="event.stopPropagation()"><summary>📰 Actualités (' + Math.min(3, news.length) + ')</summary><div class="unews-list">' + items + '</div></details>';
}
function U_pfRangeBar(pru, priceEur, target, compact) {
  if (!pru || pru <= 0 || !target || target.pct == null || target.pct <= 0 || priceEur == null) return "";
  var alertPct = -8;
  var tgtPct = Number(target.pct);
  var alertPx = pru * (1 + alertPct / 100);
  var tgtPx = target.price_eur != null ? Number(target.price_eur) : pru * (1 + tgtPct / 100);
  var span = tgtPct - alertPct;
  var pruPos = ((0 - alertPct) / span) * 100;
  var curPct = (priceEur / pru - 1) * 100;
  var curPos = Math.max(0, Math.min(100, ((curPct - alertPct) / span) * 100));
  var stat = "";
  if (curPct >= tgtPct) stat = '<span class="upfstat ok">🎯 Objectif atteint</span>';
  else if (curPct >= tgtPct * 0.8) stat = '<span class="upfstat ok">🎯 Proche objectif</span>';
  else if (curPct <= alertPct) stat = '<span class="upfstat alert">🔴 Alerte −8 %</span>';
  else if (curPct <= -6) stat = '<span class="upfstat warn">⚠️ Proche alerte</span>';
  var dotCls = curPct >= 0 ? "pos" : (curPct <= -6 ? "alert" : "neg");
  var head = (!compact || stat)
    ? '<div class="upfbar-head"><span>' + (compact ? "" : "Suivi Alerte → PRU → Objectif") + '</span><span class="upfbar-right">' + stat + (!compact ? '<b class="' + U_cl(curPct) + '">' + U_pc(curPct) + '</b>' : "") + '</span></div>'
    : "";
  return '<div class="upfbar' + (compact ? " compact" : "") + '">' + head +
    '<div class="upfbar-track" aria-label="Position entre alerte -8 %, PRU et objectif">' +
      '<div class="upfbar-neg" style="width:' + pruPos.toFixed(1) + '%"></div>' +
      '<div class="upfbar-pos" style="left:' + pruPos.toFixed(1) + '%;width:' + (100 - pruPos).toFixed(1) + '%"></div>' +
      '<span class="upfbar-pru" style="left:' + pruPos.toFixed(1) + '%" title="PRU"></span>' +
      '<span class="upfbar-dot ' + dotCls + '" style="left:' + curPos.toFixed(1) + '%" title="' + U_e(U_f(priceEur) + " € (" + U_pc(curPct) + ")") + '"></span>' +
    '</div>' +
    '<div class="upfbar-caps">' +
      '<span class="cap-l">Alerte −8 %<b>' + U_f(alertPx) + ' €</b></span>' +
      '<span class="cap-c">PRU<b>' + U_f(pru) + ' €</b></span>' +
      '<span class="cap-r">Obj. +' + U_f(tgtPct, 0) + ' %<b>' + U_f(tgtPx) + ' €</b></span>' +
    '</div></div>';
}


// ---------- v23 : TradingView Lightweight Charts, Jauge Météo Marché, Heatmap 5j & Filtres Rapides
var U_TV_CHART = null;
var U_TV_RO = null;
var U_TV_PENDING = null;
var U_FILTER = "all";

function U_destroyTvChart() {
  if (U_TV_RO) { try { U_TV_RO.disconnect(); } catch (e) {} U_TV_RO = null; }
  if (U_TV_CHART) { try { U_TV_CHART.remove(); } catch (e) {} U_TV_CHART = null; }
  U_TV_PENDING = null;
}

function U_tvChartHtml(chart60, opts, fallbackSpark) {
  if (!chart60 || chart60.length < 5 || typeof window.LightweightCharts === "undefined") {
    return fallbackSpark ? U_chart(fallbackSpark, 165, opts) : "";
  }
  var id = "utv-" + (++U_N);
  U_TV_PENDING = { id: id, data: chart60, opts: opts || {} };
  var last = chart60[chart60.length - 1], first = chart60[0];
  var chg = first[1] ? (last[1] / first[1] - 1) * 100 : null;
  var tags = '<span class="utv-t"><i style="background:#38e4ff"></i>MM20</span>';
  if (opts && opts.pru) tags += '<span class="utv-t"><i style="background:#f59e0b"></i>PRU ' + U_f(opts.pru) + '€</span>';
  if (opts && opts.target) tags += '<span class="utv-t"><i style="background:#22c55e"></i>Obj ' + U_f(opts.target) + '€</span>';
  if (opts && opts.alert) tags += '<span class="utv-t"><i style="background:#ef4444"></i>Alerte ' + U_f(opts.alert) + '€</span>';
  return '<div class="utv-wrap">' +
    '<div class="utv-bar"><span class="utv-read" id="' + id + '-r"><b>' + U_f(last[1]) + ' €</b> <span class="' + U_cl(chg) + '">' + U_pc(chg) + ' (60j)</span></span><span class="utv-hint">Glisse le doigt</span></div>' +
    '<div class="utv-box" id="' + id + '"></div>' +
    '<div class="utv-leg">' + tags + '</div></div>';
}

function U_mountTvChart() {
  var cfg = U_TV_PENDING;
  if (!cfg || typeof window.LightweightCharts === "undefined") return;
  var el = document.getElementById(cfg.id);
  if (!el) return;
  U_destroyTvChart();
  var LC = window.LightweightCharts;
  var data = cfg.data, opts = cfg.opts || {};
  var up = data[data.length - 1][1] >= data[0][1];
  var lineCol = up ? "#00e68a" : "#ff4766";
  var chart = LC.createChart(el, {
    width: el.clientWidth || 320,
    height: 220,
    layout: { background: { type: "solid", color: "#070b10" }, textColor: "#7c8fa3", fontFamily: "JetBrains Mono, monospace", fontSize: 10 },
    grid: { vertLines: { color: "rgba(25,35,48,.55)" }, horzLines: { color: "rgba(25,35,48,.55)" } },
    rightPriceScale: { borderColor: "#192330", scaleMargins: { top: 0.1, bottom: 0.26 } },
    timeScale: { borderColor: "#192330", timeVisible: false },
    crosshair: { mode: LC.CrosshairMode ? LC.CrosshairMode.Normal : 0 },
    handleScroll: { mouseWheel: false, pressedMouseMove: true, horzTouchDrag: true, vertTouchDrag: false },
    handleScale: { mouseWheel: false, pinch: true, axisPressedMouseMove: false }
  });
  var area = chart.addAreaSeries({
    lineColor: lineCol,
    topColor: up ? "rgba(0,230,138,.26)" : "rgba(255,71,102,.24)",
    bottomColor: "rgba(7,11,16,0)",
    lineWidth: 2,
    priceLineVisible: false,
    lastValueVisible: true
  });
  var pData = data.map(function (r) { return { time: r[0], value: Number(r[1]) }; });
  area.setData(pData);

  // MM20 line
  if (data.length >= 20) {
    var maData = [];
    for (var i = 19; i < data.length; i++) {
      var sum = 0;
      for (var j = i - 19; j <= i; j++) sum += Number(data[j][1]);
      maData.push({ time: data[i][0], value: Number((sum / 20).toFixed(3)) });
    }
    var maSeries = chart.addLineSeries({ color: "#38e4ff", lineWidth: 1.4, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false });
    maSeries.setData(maData);
  }

  // Volume histogram in bottom 22%
  var hasVol = data.some(function (r) { return r[2] > 0; });
  if (hasVol) {
    var vol = chart.addHistogramSeries({ priceFormat: { type: "volume" }, priceScaleId: "" });
    vol.priceScale().applyOptions({ scaleMargins: { top: 0.78, bottom: 0 } });
    vol.setData(data.map(function (r, idx) {
      var prev = idx > 0 ? data[idx - 1][1] : r[1];
      return { time: r[0], value: Number(r[2] || 0), color: r[1] >= prev ? "rgba(0,230,138,.32)" : "rgba(255,71,102,.32)" };
    }));
  }

  // Horizontal reference lines (PRU, Alerte -8%, Objectif, Entrée)
  var LS = LC.LineStyle || { Dashed: 2, Dotted: 1 };
  if (opts.pru > 0) area.createPriceLine({ price: Number(opts.pru), color: "#f59e0b", lineWidth: 1.5, lineStyle: LS.Dashed, axisLabelVisible: true, title: "PRU" });
  if (opts.alert > 0) area.createPriceLine({ price: Number(opts.alert), color: "#ef4444", lineWidth: 1.2, lineStyle: LS.Dotted, axisLabelVisible: true, title: "Alerte −8%" });
  if (opts.target > 0) area.createPriceLine({ price: Number(opts.target), color: "#22c55e", lineWidth: 1.5, lineStyle: LS.Dashed, axisLabelVisible: true, title: "Obj." });
  if (opts.entry > 0) area.createPriceLine({ price: Number(opts.entry), color: "#f59e0b", lineWidth: 1.2, lineStyle: LS.Dashed, axisLabelVisible: true, title: "Entrée" });

  // Interactive crosshair readout
  var readEl = document.getElementById(cfg.id + "-r");
  var defHtml = readEl ? readEl.innerHTML : "";
  var byTime = {};
  data.forEach(function (r) { byTime[r[0]] = r; });
  chart.subscribeCrosshairMove(function (param) {
    if (!readEl) return;
    if (!param || !param.time) { readEl.innerHTML = defHtml; return; }
    var row = byTime[String(param.time)];
    if (!row) return;
    var volTxt = row[2] > 0 ? (" · vol " + (row[2] >= 1e6 ? U_f(row[2] / 1e6, 1) + "M" : row[2] >= 1e3 ? U_f(row[2] / 1e3, 0) + "k" : row[2])) : "";
    readEl.innerHTML = '<b>' + U_f(row[1]) + ' €</b> <span class="mut">' + U_e(U_frDateShort(row[0])) + volTxt + '</span>';
  });

  chart.timeScale().fitContent();
  U_TV_CHART = chart;
  if (typeof ResizeObserver !== "undefined") {
    U_TV_RO = new ResizeObserver(function () {
      if (U_TV_CHART && el.clientWidth > 0) U_TV_CHART.applyOptions({ width: el.clientWidth });
    });
    U_TV_RO.observe(el);
  }
}

function U_marketGauge(d, items) {
  var vixObj = (d && d.market && d.market.vix) || {};
  var vix = vixObj.last != null ? Number(vixObj.last) : null;
  var fng = (d && d.market && d.market.fng_crypto) || null;
  // Score 0 (Peur extrême) -> 100 (Euphorie) derived from VIX (35 -> 0, 12 -> 100)
  var score = vix != null ? Math.max(0, Math.min(100, (35 - vix) / (35 - 12) * 100)) : 50;
  var mood, moodCls, note;
  if (vix == null) { mood = "Indisponible"; moodCls = "mut"; note = "Indice VIX indisponible aujourd'hui."; }
  else if (vix <= 14) { mood = "Euphorie"; moodCls = "cy"; note = "Volatilité très basse · marchés très confiants."; }
  else if (vix <= 19) { mood = "Marché calme"; moodCls = "pos"; note = "Climat sain pour les actions US."; }
  else if (vix <= 25) { mood = "Prudence"; moodCls = "warn"; note = "Nervosité modérée · privilégier les reprises confirmées."; }
  else { mood = "Tension élevée"; moodCls = "neg"; note = "Forte peur (VIX > 25) · mouvements brusques possibles."; }

  var angle = -90 + (score / 100) * 180;
  var gCount = items.filter(function (x) { return x.light === "green"; }).length;
  var repCount = items.filter(function (x) { return x.light === "green" && x.timing && x.timing.state === "reprise"; }).length;
  var oc = U_overCap();
  var ocChip = (oc && oc.length) ? '<span class="ukpi-w">⚠️ ' + U_e(oc[0].family.split(" ")[0]) + ' ' + U_f(oc[0].pct, 0) + '%</span>' : "";

  return '<div class="ugauge">' +
    '<div class="ugauge-top">' +
      '<div class="ugauge-svg">' +
        '<svg viewBox="0 0 120 70" aria-hidden="true">' +
          '<defs><linearGradient id="ugarc" x1="0%" y1="0%" x2="100%" y2="0%">' +
            '<stop offset="0%" stop-color="#ff4766"/><stop offset="38%" stop-color="#ffb020"/>' +
            '<stop offset="72%" stop-color="#00e68a"/><stop offset="100%" stop-color="#38e4ff"/>' +
          '</linearGradient></defs>' +
          '<path d="M 14 60 A 46 46 0 0 1 106 60" fill="none" stroke="#182330" stroke-width="9" stroke-linecap="round"/>' +
          '<path d="M 14 60 A 46 46 0 0 1 106 60" fill="none" stroke="url(#ugarc)" stroke-width="9" stroke-linecap="round"/>' +
          '<g transform="rotate(' + angle.toFixed(1) + ' 60 60)">' +
            '<line x1="60" y1="60" x2="60" y2="20" stroke="#eef5fc" stroke-width="2.4" stroke-linecap="round"/>' +
          '</g>' +
          '<circle cx="60" cy="60" r="4.5" fill="#eef5fc"/>' +
        '</svg>' +
      '</div>' +
      '<div class="ugauge-info">' +
        '<div class="ugauge-k">MÉTÉO MARCHÉ</div>' +
        '<div class="ugauge-v ' + moodCls + '">' + U_e(mood) + '</div>' +
        '<div class="ugauge-pills">' +
          (vix != null ? '<span class="upill">VIX <b>' + U_f(vix, 1) + '</b></span>' : "") +
          (fng && fng.value != null ? '<span class="upill">F&amp;G Crypto <b>' + U_e(fng.value) + '</b></span>' : "") +
        '</div>' +
        '<div class="ugauge-n">' + U_e(note) + '</div>' +
      '</div>' +
    '</div>' +
    '<div class="ukpi"><span><b>' + gCount + '</b> verte' + (gCount > 1 ? "s" : "") + '</span><i>·</i><span><b>' + repCount + '</b> en reprise</span><i>·</i><span><b>' + items.length + '</b> analysées</span>' + ocChip + '</div>' +
  '</div>';
}

function U_heatTone(p) {
  if (p == null || isNaN(p)) return "h-neu";
  if (p >= 4) return "h-up2";
  if (p >= 1) return "h-up1";
  if (p <= -4) return "h-dn2";
  if (p <= -1) return "h-dn1";
  return "h-neu";
}

function U_heatmap(items) {
  if (!items || !items.length) return "";
  var top = items.slice(0, 12);
  var tiles = top.map(function (x, i) {
    var p5 = (x.timing && x.timing.ret_5d != null) ? x.timing.ret_5d : U_chg(x.spark, 5);
    var sid = U_reg(function () { return U_stockSheet(x); });
    var meta = (x.score != null ? x.score : "—") + (x.timing && x.timing.rel_vol != null ? " · ×" + U_f(x.timing.rel_vol, 1) : "");
    return '<div class="uhtile ' + U_heatTone(p5) + (i < 3 ? " feat" : "") + (x.light === "green" ? " is-g" : "") + '" role="button" tabindex="0" data-sheet="' + sid + '">' +
      '<div class="uhtk">' + U_e(x.ticker) + '</div>' +
      '<div class="uhpc">' + U_pc(p5) + '</div>' +
      '<div class="uhm">' + U_e(meta) + '</div>' +
    '</div>';
  }).join("");
  return '<div class="uheat"><div class="uheat-h"><span>HEATMAP 5J · TOP 12</span><span class="mut">Touche un titre</span></div><div class="uheat-grid">' + tiles + '</div></div>';
}

function U_filterMatch(x, key) {
  if (key === "buy") return U_status(x)[0] === "buy";
  if (key === "reprise") return !!(x.timing && x.timing.state === "reprise");
  if (key === "vol") return !!(x.timing && x.timing.rel_vol != null && x.timing.rel_vol >= 1.5);
  if (key === "no_energy") return (x.sector_family || "") !== "Énergie & transport pétrolier";
  if (key === "earnings") return !!(x.earnings && x.earnings.days != null && x.earnings.days >= 0 && x.earnings.days <= 45);
  return true;
}

function U_renderStockList(items, filterKey) {
  var colHead = '<div class="ucolh"><span>TITRE · SIGNAL</span><span>COURBE</span><span>COURS / 5J</span></div>';
  if (filterKey && filterKey !== "all") {
    var matched = items.filter(function (x) { return U_filterMatch(x, filterKey); });
    if (!matched.length) return '<div class="uempty">Aucune action ne correspond à ce filtre aujourd\'hui.</div>';
    return '<div class="ulist">' + colHead + matched.map(U_stockRow).join("") + '</div>';
  }
  var g = items.filter(function (x) { return x.light === "green"; });
  var cap = g.filter(function (x) { return U_status(x)[0] === "cap"; });
  var g2 = g.filter(function (x) { return cap.indexOf(x) < 0; });
  var buy = g2.filter(function (x) { return !(x.entry && x.entry.too_high); }), wait = g2.filter(function (x) { return x.entry && x.entry.too_high; });
  var rest = items.filter(function (x) { return x.light !== "green"; });
  var h = U_sec("buy", "À acheter", buy.length);
  var capH = cap.length ? U_sec("wait", "Secteur plein chez toi", cap.length) + '<div class="ulist">' + colHead + cap.map(U_stockRow).join("") + '</div>' : "";
  h += buy.length ? '<div class="ulist">' + colHead + buy.map(U_stockRow).join("") + '</div>' : '<div class="uempty">' + (g.length ? "Aucune action au bon prix aujourd\'hui : les vertes sont trop proches de leur plus haut." : "Aucune action verte aujourd\'hui.") + '</div>';
  if (wait.length) h += U_sec("wait", "Attendre un repli", wait.length) + '<div class="ulist">' + colHead + wait.map(U_stockRow).join("") + '</div>';
  h += capH;
  h += U_sec("other", "Autres", rest.length) + '<details class="ufold"><summary>Voir les ' + rest.length + ' autres actions analysées</summary><div class="ulist">' + colHead + rest.map(U_stockRow).join("") + '</div></details>';
  return h;
}

function U_filterBar(items) {
  var defs = [
    ["all", "Tous"],
    ["buy", "À acheter"],
    ["reprise", "Reprise"],
    ["vol", "Gros vol."],
    ["no_energy", "Hors énergie"],
    ["earnings", "Résultats"]
  ];
  return '<div class="ufilters" id="ufilters" role="tablist" aria-label="Filtres rapides">' + defs.map(function (f) {
    var cnt = f[0] === "all" ? items.length : items.filter(function (x) { return U_filterMatch(x, f[0]); }).length;
    return '<button type="button" class="ufpill' + (U_FILTER === f[0] ? " on" : "") + '" data-flt="' + f[0] + '">' + U_e(f[1]) + ' <span>' + cnt + '</span></button>';
  }).join("") + '</div>';
}

document.addEventListener("click", function (ev) {
  var b = ev.target.closest && ev.target.closest("[data-flt]");
  if (!b || !U_D || !U_D.stocks) return;
  U_FILTER = b.getAttribute("data-flt") || "all";
  var bar = document.getElementById("ufilters");
  if (bar) bar.querySelectorAll(".ufpill").forEach(function (x) { x.classList.toggle("on", x === b); });
  var box = document.getElementById("ustock-list");
  if (box) box.innerHTML = U_renderStockList(U_D.stocks.items || [], U_FILTER);
});

// ---------- Salle de marché (v22) : bandeau marché + fil d'alertes scanner/positions
function U_renderTickerStrip(d) {
  var el = document.getElementById("mktstrip");
  if (!el) return;
  var list = (d && d.market && d.market.ticker_strip) || [];
  if (!list.length) { el.hidden = true; return; }
  el.innerHTML = list.map(function (q) {
    var dec = q.decimals != null ? q.decimals : 2;
    var px = U_f(q.price, dec) + (q.unit || "");
    var ch = q.chg_pct;
    return '<div class="mkcell"><div class="mkl">' + U_e(q.label) + '</div><div class="mkv">' + U_e(px) + '</div><div class="mkc ' + U_cl(ch) + '">' + U_pc(ch) + '</div></div>';
  }).join("");
  el.hidden = false;
}
function U_scannerAlerts(items) {
  if (!items || !items.length) return "";
  var pool = items.filter(function (x) { return x.light === "green"; });
  if (!pool.length) pool = items.slice(0, 10);
  var out = [];
  var byVol = pool.filter(function (x) { return x.timing && x.timing.rel_vol != null && x.timing.rel_vol >= 1.3; })
    .sort(function (a, b) { return b.timing.rel_vol - a.timing.rel_vol; });
  if (byVol.length) {
    var v0 = byVol[0];
    out.push({ tag: "VOL", cls: "cy", x: v0, txt: "vol. ×" + U_f(v0.timing.rel_vol, 1) + " · " + (v0.timing.label || "") });
  }
  var byReb = pool.filter(function (x) { return x.timing && x.timing.ret_5d != null && x.timing.ret_5d > 0; })
    .sort(function (a, b) { return b.timing.ret_5d - a.timing.ret_5d; });
  if (byReb.length) {
    var r0 = byReb[0];
    out.push({ tag: "REBOND", cls: "pos", x: r0, txt: U_pc(r0.timing.ret_5d) + " (5j) · " + (r0.timing.above_ma10 ? "au-dessus MM10" : "sous MM10") });
  }
  var byEarn = pool.filter(function (x) { return x.earnings && x.earnings.days != null && x.earnings.days >= 0 && x.earnings.days <= 45; })
    .sort(function (a, b) { return a.earnings.days - b.earnings.days; });
  if (byEarn.length) {
    var e0 = byEarn[0];
    out.push({ tag: "RÉSULT.", cls: e0.earnings.soon ? "warn" : "mut", x: e0, txt: U_frDateShort(e0.earnings.date) + " (J-" + e0.earnings.days + ")" });
  }
  var byDip = pool.filter(function (x) { return x.timing && x.timing.state === "baisse"; })
    .sort(function (a, b) { return (a.timing.ret_5d || 0) - (b.timing.ret_5d || 0); });
  if (byDip.length && out.length < 4) {
    var d0 = byDip[0];
    out.push({ tag: "TIMING", cls: "warn", x: d0, txt: "En baisse · " + U_pc(d0.timing.ret_5d) + " (5j)" });
  }
  if (!out.length) return "";
  return '<div class="ualerts"><div class="ualerts-h"><span class="live-dot"></span>ALERTES SCANNER</div>' +
    out.slice(0, 4).map(function (a) {
      var sid = U_reg(function () { return U_stockSheet(a.x); });
      return '<div class="ualert" role="button" tabindex="0" data-sheet="' + sid + '"><span class="utag ' + a.cls + '">' + U_e(a.tag) + '</span><b>' + U_e(a.x.ticker) + '</b><span class="utxt">' + U_e(a.txt) + '</span><span class="uchev">›</span></div>';
    }).join("") + '</div>';
}
function U_pfAlerts(keys, agg, byT) {
  var out = [];
  keys.forEach(function (k) {
    var a = agg[k], l = byT[k];
    if (!a || a.kind !== "stock" || !l) return;
    var PRU = l.pru_eur != null ? Number(l.pru_eur) : (a.q ? a.c / a.q : null);
    var px = l.price_eur != null ? Number(l.price_eur) : null;
    var tgt = l.target;
    if (PRU && px != null) {
      var cp = (px / PRU - 1) * 100;
      if (tgt && tgt.pct > 0 && cp >= tgt.pct * 0.8) {
        out.push({ tag: "OBJECTIF", cls: "pos", k: k, a: a, l: l, txt: U_pc(cp) + " sur +" + U_f(tgt.pct, 0) + " %" });
      } else if (cp <= -6) {
        out.push({ tag: "ALERTE", cls: cp <= -8 ? "neg" : "warn", k: k, a: a, l: l, txt: U_pc(cp) + " (seuil −8 %)" });
      }
    }
    if (l.earnings && l.earnings.days != null && l.earnings.days >= 0 && l.earnings.days <= 14) {
      out.push({ tag: "RÉSULT.", cls: "warn", k: k, a: a, l: l, txt: U_frDateShort(l.earnings.date) + " (J-" + l.earnings.days + ")" });
    }
  });
  if (!out.length) return "";
  return '<div class="ualerts pf-alerts"><div class="ualerts-h"><span class="live-dot warn"></span>ALERTES POSITIONS</div>' +
    out.slice(0, 4).map(function (it) {
      var sid = U_reg(function () { return U_pfSheet(it.k, it.a, it.l); });
      return '<div class="ualert" role="button" tabindex="0" data-sheet="' + sid + '"><span class="utag ' + it.cls + '">' + U_e(it.tag) + '</span><b>' + U_e(U_tk(it.k)) + '</b><span class="utxt">' + U_e(it.txt) + '</span><span class="uchev">›</span></div>';
    }).join("") + '</div>';
}
// une ligne de liste : r = {sheet, tk, label, title, sub, sec, spark, sparkLv, price, chg, chgTxt, bk, bt, extraBadges, subLine, foot}
function U_row(r) {
  var bdgs = (r.bt ? U_badge(r.bk, r.bt) : "") + (r.extraBadges || "");
  var bdgHtml = bdgs ? '<div class="ubadges">' + bdgs + '</div>' : "";
  if (r.price === "") return '<div class="urow simple" role="button" tabindex="0" data-sheet="' + r.sheet + '">' + U_mono(r.tk, r.label) + '<div class="unm"><div class="ut">' + U_e(r.title) + '</div><div class="us">' + U_e(r.sub || "") + '</div>' + bdgHtml + (r.subLine || "") + '</div><span class="uchev">›</span></div>';
  var main = '<div class="urow' + (r.cls ? ' ' + r.cls : '') + (r.foot ? ' has-foot' : '') + '" role="button" tabindex="0" data-sheet="' + r.sheet + '">' + U_mono(r.tk, r.label) +
    '<div class="unm"><div class="ut">' + (r.sec ? '<i class="usec" style="background:' + U_secCol(r.sec) + '" title="' + U_e(r.sec) + '"></i>' : "") + U_e(r.title) + '</div><div class="us">' + U_e(r.sub || "") + '</div>' + bdgHtml + (r.subLine || "") + '</div>' +
    '<div class="uspk">' + (r.spark ? U_svg(r.spark, 30, 100, false, r.sparkLv) : "") + '</div>' +
    '<div class="upx"><div class="up">' + U_e(r.price) + '</div><div class="uc ' + U_cl(r.chg) + '">' + U_e(r.chgTxt != null ? r.chgTxt : U_pc(r.chg)) + '</div></div></div>';
  return r.foot ? '<div class="urow-wrap">' + main + '<div class="urow-foot" data-sheet="' + r.sheet + '">' + r.foot + '</div></div>' : main;
}
function U_reg(fn) { var id = "s" + (++U_N); U_SH[id] = fn; return id; }
function U_list(rows) { return '<div class="ulist">' + rows.join("") + '</div>'; }
function U_sec(cls, t, n) { return '<h2 class="usect ' + cls + '">' + U_e(t) + (n != null ? '<span class="n">' + n + '</span>' : "") + '</h2>'; }
function U_tile(k, v, d, cls, bar) { return '<div class="utile ' + (cls || "") + '"><div class="k">' + k + '</div><div class="v">' + v + '</div>' + (bar != null ? '<div class="ubar"><i style="width:' + Math.max(0, Math.min(100, bar)).toFixed(0) + '%"></i></div>' : "") + (d ? '<div class="d">' + d + '</div>' : "") + '</div>'; }
function U_head(tk, label, title, sub, price, chgHtml, bdg) {
  return '<div class="ushead">' + U_mono(tk, label) + '<div class="unm"><div class="ut">' + U_e(title) + '</div><div class="us">' + U_e(sub) + '</div></div><div class="ushp"><div class="up">' + price + '</div>' + (chgHtml || "") + (bdg || "") + '</div></div>';
}
function U_more(html, title) { return html ? '<details class="umore"><summary>' + U_e(title || "Tout le détail") + '</summary><div class="umorebody">' + html + '</div></details>' : ""; }
function U_expl(t) { return t ? '<div class="uexpl">' + U_e(t) + '</div>' : ""; }
// ---------- Actions
function U_capOf(x) { var oc = U_overCap(); if (!oc || !x || !x.sector_family) return null; return oc.find(function (f) { return f.family === x.sector_family; }) || null; }
function U_status(x) {
  if (x.light === "green") { var cf = U_capOf(x); if (cf) return ["cap", "Secteur plein · " + U_f(cf.pct, 0) + " %"]; }
  if (x.light === "green") return (x.entry && x.entry.too_high) ? ["wait", "Attendre un repli"] : ["buy", "À acheter"];
  if (x.light === "orange") return ["watch", "Surveiller"];
  return ["no", "Non"];
}
function U_held(tk) { var v = (typeof PFS !== "undefined") && PFS.data && PFS.data.verdicts; if (!v || !v.lines) return null; tk = U_tk(tk); return v.lines.find(function (l) { return U_tk(l.ticker) === tk; }) || null; }
function U_stockSheet(x) {
  var st = U_status(x), e = x.entry || {}, t = x.adapted_target || {};
  var c1 = U_chg(x.spark, 22);
  var h = U_head(x.ticker, null, x.ticker, U_short(x.name) + " · " + (x.exchange || "") + (x.sector_family ? " · " + x.sector_family : ""), U_f(x.price_eur) + " €",
    '<div class="usub">' + (x.currency && x.currency !== "EUR" ? U_f(x.price, 2) + " " + U_e(x.currency) : "") + '</div>', U_badge(st[0], st[1]));
  var tvOpts = { target: t.price_eur || null, entry: (st[0] === "wait" && e.entry_eur) ? e.entry_eur : null };
  h += U_tvChartHtml(x.chart_60d, tvOpts, x.spark);
  var metaHtml = "";
  if (x.timing) metaHtml += '<div class="umeta-row">' + U_timingBadge(x.timing, true) + '</div>';
  if (x.earnings) metaHtml += '<div class="umeta-row">' + U_earningsChip(x.earnings, false) + '</div>';
  if (metaHtml) h += '<div class="umetabox">' + metaHtml + '</div>';
  var tiles = [];
  if (t.pct != null) tiles.push(U_tile("🎯 Objectif adapté", '<span class="pos">+' + U_f(t.pct, 0) + ' %</span> → ' + U_f(t.price_eur) + ' €', "depuis le cours actuel · ≈ " + (t.months || 3) + " mois · volatilité " + U_f(t.vol_pct, 0) + " %/an", "", 0));
  if (st[0] === "wait") tiles.push(U_tile("Acheter en dessous de", U_f(e.entry_eur) + " €", (e.entry_local != null && x.currency !== "EUR" ? U_f(e.entry_local, 2) + " " + U_e(x.currency) + " · " : "") + U_pc(e.entry_gap_pct) + " pour y arriver", "wait"));
  else if (st[0] === "buy") tiles.push(U_tile("Prix d'entrée", "Prix OK", U_f(Math.abs(e.pct_from_high), 1) + " % sous son plus haut 52 sem.", "ok"));
  if (x.score != null) tiles.push(U_tile("Score radar", U_f(x.score, 0) + '<small>/100</small>', null, "", x.score));
  if (e.high_52w_eur != null) tiles.push(U_tile("Plus haut 52 sem.", U_f(e.high_52w_eur) + " €", "cours " + U_pc(e.pct_from_high) + " · " + U_pc(e.pct_vs_ma50) + " vs moy. 50 j"));
  h += '<div class="utiles">' + tiles.join("") + '</div>';
  h += '<div class="uisin">' + (x.isin ? isinHtml(x.isin, true) : '<span class="us">ISIN introuvable – cherche le nom</span>') + '</div>';
  var cfx = U_capOf(x);
  var ex = st[0] === "cap" ? "Signal radar : " + ((x.entry && x.entry.too_high) ? "Attendre un repli" : "À acheter") + ", mais secteur « " + x.sector_family + " » déjà à " + U_f(cfx.pct, 0) + " % de ton portefeuille (plafond 30 %) : ne pas renforcer ce secteur."
    : st[0] === "wait" ? "Verte au radar, mais trop proche de son plus haut : on attend un repli sous " + U_f(e.entry_eur) + " € avant d'acheter."
    : st[0] === "buy" ? "Verte au radar et prix correct. Petite ligne possible (5 % max du budget, compte-titres), fractions possibles chez Trade Republic."
      : String(x.reason || "");
  h += U_expl(ex);
  h += U_newsBlock(x.news, true);
  var held = U_held(x.ticker);
  if (held) h += '<div class="uverd"><div class="k">Ta ligne</div><b>Achat : ' + U_e(held.verdict) + '</b>' + (held.sell ? '<br><b>Vente : ' + U_e(held.sell.label) + '</b>' : "") + '</div>';
  var more = '<div class="sub">PER ' + fmt(x.pe) + ' · objectif analystes ' + (x.target_upside_pct == null ? "—" : U_pc(x.target_upside_pct)) + ' · 3 mois ' + U_pc(x.perf_3m) + ' · 12 mois ' + U_pc(x.perf_12m) + ' · cap. ' + fmt(x.market_cap_musd, 0) + ' M$</div>' +
    '<div class="reason">' + U_e(x.reason) + '</div><div><span class="pill">' + U_e(x.account) + '</span><span class="pill">Trade Republic : ' + U_e(x.trade_republic) + '</span>' + (x.tv ? '<a class="pill" href="' + U_e(x.tv) + '" target="_blank" rel="noopener">Graphique TradingView</a>' : "") + '</div>' +
    roles(x.roles, RS) + checklist(x) + (x.pros ? prosView(x.pros) : "");
  h += U_more(more, "Tout le détail (règles, avis des pros)");
  return h;
}
function U_stockRow(x) {
  var st = U_status(x);
  var extra = (U_held(x.ticker) ? '<span class="ubdg held">Détenue</span>' : "") + U_timingBadge(x.timing, false);
  var metrics = [];
  if (x.score != null) metrics.push('<span>SC <b>' + U_f(x.score, 0) + '</b></span>');
  if (x.timing && x.timing.rel_vol != null) metrics.push('<span>VOL <b>×' + U_f(x.timing.rel_vol, 1) + '</b></span>');
  if (x.earnings && x.earnings.days != null) metrics.push('<span class="' + (x.earnings.soon ? "soon" : "") + '">RÉS <b>J-' + x.earnings.days + '</b></span>');
  var subLine = metrics.length ? '<div class="uterm-m">' + metrics.join("") + '</div>' : "";
  var chg5 = x.timing && x.timing.ret_5d != null ? x.timing.ret_5d : U_chg(x.spark, 22);
  var chgTxt = x.timing && x.timing.ret_5d != null ? (U_pc(x.timing.ret_5d) + " 5j") : U_pc(chg5);
  return U_row({ sheet: U_reg(function () { return U_stockSheet(x); }), tk: x.ticker, title: x.ticker, sub: U_short(x.name), sec: x.sector_family, spark: x.spark, price: U_f(x.price_eur) + " €", chg: chg5, chgTxt: chgTxt, bk: st[0], bt: st[1], extraBadges: extra, subLine: subLine, cls: "term" });
}
function U_overCap() { var v = (typeof PFS !== "undefined") && PFS.data && PFS.data.verdicts; var sc = v && v.sector_cap; if (!sc || !sc.families) return null; return sc.families.filter(function (f) { return f.over_cap; }); }
function U_month(d) {
  var items = (d.stocks && d.stocks.items) || [];
  var g = items.filter(function (x) { return x.light === "green"; });
  var buy = g.filter(function (x) { return !(x.entry && x.entry.too_high); }), wait = g.filter(function (x) { return x.entry && x.entry.too_high; });
  var e = (d.etfs || []).find(function (x) { return x.show !== false; }) || {};
  var cw = e.light === "green" || e.signal === "buy" ? "CW8 au vert (acheter en groupant 40-50 €)" : e.light === "red" ? "CW8 en alerte" : "CW8 : attendre";
  var p = [];
  p.push(buy.length ? buy.length + " action" + (buy.length > 1 ? "s" : "") + " à acheter (" + buy.map(function (x) { return x.ticker; }).join(", ") + ")" : "aucune action à acheter");
  if (wait.length) p.push(wait.length + " en attente d'un repli");
  p.push(cw);
  var oc = U_overCap(), tail;
  if (oc === null) tail = "Déverrouille ton portefeuille pour voir les secteurs à éviter.";
  else if (oc.length) {
    tail = "Ne renforce pas : " + oc.map(function (f) { return f.family + " (" + U_f(f.pct, 0) + " %)"; }).join(", ") + ".";
    var avoid = buy.filter(function (x) { return oc.some(function (f) { return f.family === x.sector_family; }); });
    var ok = buy.filter(function (x) { return avoid.indexOf(x) < 0; });
    if (avoid.length && ok.length) tail += " Pour diversifier : " + ok.map(function (x) { return x.ticker; }).join(", ") + ".";
  } else tail = "Aucun secteur au-dessus de 30 % chez toi.";
  var s = p.join(" · ");
  return '<div class="umonth" id="umonth"><div class="k">Ce mois-ci</div><div class="v">' + U_e(s.charAt(0).toUpperCase() + s.slice(1)) + '.</div><div class="d">' + U_e(tail) + '</div></div>';
}
window.stocks = function (d) {
  U_D = d; setTimeout(function () { U_afterData(); if (typeof PFS !== "undefined" && PFS.data && !U_pfRadar) window.pfRender(); }, 0);
  var s = d.stocks;
  if (!s || !s.available) return '<div class="card warn">Le filtre d\'actions n\'a pas répondu aujourd\'hui.</div>';
  fillTargets(d);
  var items = s.items || [];
  var g = items.filter(function (x) { return x.light === "green"; });
  var buy = g.filter(function (x) { return !(x.entry && x.entry.too_high); }), wait = g.filter(function (x) { return x.entry && x.entry.too_high; });
  var rest = items.filter(function (x) { return x.light !== "green"; });
  U_renderTickerStrip(d);
  var h = U_marketGauge(d, items) + U_scannerAlerts(items) + U_heatmap(items) + U_filterBar(items);
  h += '<div id="ustock-list">' + U_renderStockList(items, U_FILTER) + '</div>';
  h += '<div class="unote">' + U_e(s.screened) + ' actions passent le filtre aujourd\'hui. Papier : ce n\'est pas un ordre d\'achat.</div>';
  return h;
};
// ---------- CW8
window.etf = function (d) {
  var shown = (d.etfs || []).filter(function (e) { return e.show !== false; });
  var h = "";
  shown.forEach(function (e) {
    var sig = e.signal === "buy" || e.light === "green" ? ["buy", "Acheter"] : e.light === "red" ? ["no", "Alerte"] : e.light === "catchup" ? ["wait", "Rattrapage"] : ["watch", "Attendre"];
    h += '<div class="uhero"><div class="lbl">' + U_e(e.name) + '</div><div class="big">' + U_f(e.price) + ' <small>€</small></div><div class="usig">' + U_badge(sig[0], e.signal_label || sig[1]) + '</div>' + U_chart(e.spark, 150) + '</div>';
    h += '<div class="utiles">' + U_tile("Sous le plus haut 52 sem.", U_pc(e.from_52w_high), "3 mois : " + U_pc(e.from_3m_high)) + U_tile("12 mois", '<span class="' + U_cl(e.perf_12m) + '">' + U_pc(e.perf_12m) + '</span>', "1 mois : " + U_pc(e.perf_1m)) + '</div>';
    var id = U_reg(function () { return U_etfSheet(e, sig); });
    h += U_sec("other", "Ton ETF") + U_list([U_row({ sheet: id, tk: "CW8", title: "CW8", sub: "Amundi MSCI World · frais " + U_f(e.ter, 2) + " %/an", sec: "Diversifié (ETF monde)", spark: (e.spark || []).slice(-23), price: U_f(e.price) + " €", chg: U_chg(e.spark, 22), bk: sig[0], bt: sig[1] })]);
  });
  h += '<div class="unote">' + U_e((d.dca && d.dca.note) || "") + '</div>';
  return h;
};
function U_etfSheet(e, sig) {
  var t = e.adapted_target || {};
  var h = U_head("CW8", null, "CW8", "Amundi MSCI World · " + (e.ticker || ""), U_f(e.price) + " €", "", U_badge(sig[0], e.signal_label || sig[1]));
  h += U_chart(e.spark, 180);
  var tiles = [];
  if (t.pct != null) tiles.push(U_tile("🎯 Objectif adapté", '<span class="pos">+' + U_f(t.pct, 0) + ' %</span> → ' + U_f(t.price_eur) + ' €', "≈ " + (t.months || 3) + " mois · indicatif (pas de vente de trading)"));
  tiles.push(U_tile("Dernier signal", e.last_signal ? new Date(e.last_signal).toLocaleDateString("fr-FR") : "—", e.days_since_signal != null ? "il y a " + e.days_since_signal + " j" : ""));
  tiles.push(U_tile("Sous le plus haut 52 sem.", U_pc(e.from_52w_high), "12 mois " + U_pc(e.perf_12m)));
  tiles.push(U_tile("Frais", U_f(e.ter, 2) + " %/an", "PEA : " + U_e(e.pea)));
  h += '<div class="utiles">' + tiles.join("") + '</div><div class="uisin">' + isinHtml(e.isin, true) + '</div>' + U_expl(e.reason);
  h += U_more('<div class="reason">' + U_e(e.reason) + '</div><div><span class="pill">Réplication : ' + U_e(e.replication) + '</span><span class="pill">PEA : ' + U_e(e.pea) + '</span></div>' + roles(e.roles) + prosView(e.pros));
  var held = U_held("CW8");
  if (held) h += '<div class="uverd"><div class="k">Ta ligne</div><b>Achat : ' + U_e(held.verdict) + '</b>' + (held.sell ? '<br><b>Vente : ' + U_e(held.sell.label) + '</b>' : "") + '</div>';
  return h;
}
// ---------- Crypto
window.crypto = function (d) {
  var c = d.crypto;
  if (!c || !c.available) return '<div class="card warn">' + U_e(c && c.note) + '</div>';
  var bk = function (l) { return l === "green" ? "buy" : l === "red" ? "no" : "wait"; };
  var h = '<div class="uhero"><div class="lbl">ETH · OKX</div><div class="big">' + U_f(c.eth_eur) + ' <small>€</small></div>' + (d.market && d.market.fng_crypto ? '<div class="us">Fear &amp; Greed crypto : <b>' + U_e(d.market.fng_crypto.value) + '</b> (' + U_e(d.market.fng_crypto.label) + ')</div>' : "") + '</div>';
  h += U_sec("other", "Verdicts du radar crypto", (c.items || []).length);
  h += U_list((c.items || []).map(function (i) {
    var id = U_reg(function () {
      return U_head(i.key || "C", i.coin && i.coin !== "None" ? String(i.coin).split("-")[0] : (i.key === "A" ? "ETH" : i.key), i.title, i.label + (i.coin ? " · " + i.coin : ""), "", "", U_badge(bk(i.light), i.label)) +
        U_expl(i.summary) + '<div class="ureasons">' + (i.reasons || []).map(function (t) { return '<div class="role">•<div>' + U_e(t) + '</div></div>'; }).join("") + '</div>';
    });
    return U_row({ sheet: id, tk: i.key === "A" ? "ETH" : (i.coin && i.coin !== "None" ? String(i.coin).split("-")[0] : i.key), title: i.title, sub: i.summary, price: "", chg: null, chgTxt: "", bk: bk(i.light), bt: i.label });
  }));
  h += '<div class="unote">Mis à jour ' + U_e(new Date(c.updated_at).toLocaleString("fr-FR", { timeZone: "Europe/Paris", dateStyle: "short", timeStyle: "short" })) + ' (heure de Paris)' + (c.stale ? " — ⚠️ données de plus de 30 h" : "") + '. Où : ' + U_e(c.where) + '. <a href="' + U_e(c.site) + '">Radar crypto détaillé</a></div>';
  return h;
};
// ---------- Méthode
window.method = function (d) {
  var m = d.method || {};
  fillTargets(d);
  var bi = bilan(d.bilan_radar), cp = comparatif(d.comparatif_regles), h = "";
  h += U_sec("other", "Bilans (papier)");
  if (bi) h += '<details class="fold"><summary><span>Bilan du radar (vs CW8)<small class="foldwhy">Le radar fait-il mieux que le CW8 ?</small></span></summary><div class="foldbody">' + bi + '</div></details>';
  if (cp) h += '<details class="fold"><summary><span>Test des règles de vente<small class="foldwhy">+20 % fixe, ton +8 % ou l\'objectif adapté ?</small></span></summary><div class="foldbody">' + cp + '</div></details>';
  var topics = [
    ["⏳", "Quand acheter une action", "On n'achète pas les plus hauts", '<div class="uexpl full">On n\'achète pas les plus hauts. Une action verte du radar n\'est « À acheter » que si son cours n\'est pas trop haut : « trop haut » = cours à 95 % ou plus de son plus haut 52 semaines, ou cours plus de 10 % au-dessus de sa moyenne 50 jours (clôtures journalières en euros, environ 1 an). Sinon elle passe dans « Attendre un repli », avec le prix « acheter en dessous de » = le plus bas entre 95 % du plus haut 52 semaines et 105 % de la moyenne 50 jours. Ce filtre ne change ni le score, ni le choix des 5 vertes, ni le plafond par secteur. Même règle pour « Renforcer » dans ton portefeuille. Le signal d\'achat du CW8 ne change pas. Bilan du radar et test des règles : un nouveau choix n\'y entre que s\'il est « À acheter » ce jour-là.</div>'],
    ["🌍", "ETF : un seul, le CW8", "Acheter sur signal, en groupant 40-50 €", m.etf ? '<div class="uexpl full">' + U_e(m.etf) + '</div>' : ""],
    ["💰", "Vendre ou garder", "Règles des grands investisseurs", m.sell ? '<div class="uexpl full">' + U_e(m.sell) + '</div>' : ""],
    ["🧭", "Les rôles (actions)", "Qualité, tendance, valeur, sentiment, risque", '<div class="ureasons">' + Object.keys(RS).map(function (k) { return m[k] ? '<div class="role">•<div><b>' + RS[k] + '</b> : ' + U_e(m[k]) + '</div></div>' : ""; }).join("") + '<div class="role">•<div><b>Décision</b> : ' + U_e(m.decision) + '</div></div></div>'],
    ["📡", "Sources du jour", Object.values(d.sources || {}).filter(function (v) { return v === "ok"; }).length + " / " + Object.keys(d.sources || {}).length + " sources OK", '<div class="ureasons">' + Object.entries(d.sources || {}).map(function (kv) { return '<div class="role">' + dot(kv[1] === "ok" ? "green" : kv[1] === "partiel" ? "orange" : "red") + '<div>' + U_e(kv[0]) + ' : ' + U_e(kv[1]) + (d.source_errors && d.source_errors[kv[0]] ? ' <span class="sub">(' + U_e(d.source_errors[kv[0]]) + ')</span>' : "") + '</div></div>'; }).join("") + '</div><div class="unote">Une source en échec passe en « inconnu » ; le radar ne s\'arrête jamais pour ça.</div>'],
    ["🏦", "Courtiers", "Trade Republic · OKX", '<div class="uexpl full">ETF : ' + U_e(d.broker && d.broker.etf) + '<br>Actions : ' + U_e(d.broker && d.broker.stocks) + '<br>Crypto : ' + U_e(d.broker && d.broker.crypto) + '</div>']
  ];
  h += U_sec("other", "Comment ça marche");
  h += U_list(topics.filter(function (t) { return t[3]; }).map(function (t) {
    var id = U_reg(function () { return '<div class="ushead"><span class="umono emo">' + t[0] + '</span><div class="unm"><div class="ut">' + U_e(t[1]) + '</div><div class="us">' + U_e(t[2]) + '</div></div></div>' + t[3]; });
    return '<div class="urow simple" role="button" tabindex="0" data-sheet="' + id + '"><span class="umono emo">' + t[0] + '</span><div class="unm"><div class="ut">' + U_e(t[1]) + '</div><div class="us">' + U_e(t[2]) + '</div></div><span class="uchev">›</span></div>';
  }));
  h += '<div class="unote">' + U_e(d.disclaimer) + '</div>';
  return h;
};
// ---------- Portefeuille (privé : calculé ici, sur ton téléphone)
window.pfLock = function () {
  return '<div class="uhero lockhero"><div class="lbl">Mon portefeuille · privé</div><div class="big lockic">🔒</div><div class="us">Entre ton code personnel. Il reste mémorisé sur ce téléphone.</div>' +
    '<form onsubmit="event.preventDefault();PFS.code=document.getElementById(\'pf-code\').value.trim().toUpperCase();pfLoad()"><input id="pf-code" class="in" type="password" autocomplete="current-password" placeholder="XXXX-XXXX-XXXX-XXXX"><button class="btn">Déverrouiller</button></form>' +
    (PFS.msg ? '<div class="us warnt">' + U_e(PFS.msg) + '</div>' : "") + '</div>';
};
function U_pfBadge(k, a, l) {
  if (pfIsIntel(k, a, l)) return ["lock", "Bloqué → mars 2027"];
  if (!l) return ["watch", "En attente (8h)"];
  if (l.sell && l.sell.action === "sell_all") return ["no", "Tout vendre"];
  if (l.sell && l.sell.action === "partial") return ["wait", "Vendre 1/3"];
  if (/Attendre un repli/.test(l.verdict || "")) return ["wait", "Attendre un repli"];
  if (/secteur/i.test(l.verdict || "")) return ["watch", "Ne pas renforcer"];
  if (l.light === "green") return ["buy", "Renforcer"];
  if (l.light === "red") return ["no", "Attention"];
  return ["watch", "Conserver"];
}
function U_radarItem(k) {
  var r = PFS.radar || U_D || {}, tk = U_tk(k);
  var e = (r.etfs || []).find(function (x) { return U_tk(x.ticker) === tk; });
  if (e) return { spark: e.spark, kind: "etf", it: e };
  var s = ((r.stocks && r.stocks.items) || []).find(function (x) { return U_tk(x.ticker) === tk; });
  if (s) return { spark: s.spark, kind: "stock", it: s };
  return null;
}
function U_pfSheet(k, a, l) {
  var b = U_pfBadge(k, a, l), ri = U_radarItem(k), rv = pfRowVal(a, l);
  var price = l && l.price_eur != null ? U_f(l.price_eur) + " €" : "—";
  var h = U_head(k, null, U_tk(k), (l && l.name) || a.name || "", price, '<div class="usub">' + (l && l.quantity != null ? fmt(l.quantity, 4) : fmt(a.q, 4)) + ' part(s)</div>', U_badge(b[0], b[1]));
  var t = l && l.target;
  if (!t && ri && ri.it.adapted_target) t = ri.it.adapted_target;
  var PRU = l && l.pru_eur != null ? +l.pru_eur : (a && a.q ? a.c / a.q : null);
  var pfSpark = (l && l.spark && l.spark.length >= 2) ? l.spark : (ri && ri.spark ? ri.spark : null);
  var pfChart60 = (l && l.chart_60d && l.chart_60d.length >= 5) ? l.chart_60d : (ri && ri.it && ri.it.chart_60d ? ri.it.chart_60d : null);
  var lv = (a.kind === "stock" && PRU) ? { pru: PRU, alert: PRU * 0.92, target: (t && t.pct != null) ? (t.price_eur || PRU * (1 + t.pct / 100)) : null } : null;
  if (pfChart60 && typeof window.LightweightCharts !== "undefined") h += U_tvChartHtml(pfChart60, lv, pfSpark);
  else if (pfSpark) h += U_chart(pfSpark, 160, lv);
  var pnl = rv.value != null ? rv.value - rv.cost : null, pnlp = l && l.pnl_pct != null ? l.pnl_pct : (rv.value != null && rv.cost ? (rv.value / rv.cost - 1) * 100 : null);
  var tiles = [U_tile("Valeur", U_f(rv.value) + " €", "investi " + U_f(rv.cost) + " €"), U_tile("Gain ou perte", '<span class="' + U_cl(pnl) + '">' + U_eu(pnl) + '</span>', U_pc(pnlp) + (l && l.pru_eur != null ? " · PRU " + U_f(l.pru_eur) + " €" : ""))];
  if (t && t.pct != null && PRU && a.kind !== "crypto") tiles.push(U_tile("🎯 Objectif adapté", '<span class="pos">+' + U_f(t.pct, 0) + ' %</span> → ' + U_f(PRU * (1 + t.pct / 100)) + ' €', (pnlp != null ? U_pc(pnlp) + " sur +" + U_f(t.pct, 0) + " %" : "") + (pfIsIntel(k, a, l) ? " · Intel bloqué jusqu'en mars 2027" : " · depuis ton PRU"), "", pnlp != null ? pnlp / t.pct * 100 : 0));
  if (l && l.entry && l.entry.too_high) tiles.push(U_tile("Renforcer en dessous de", U_f(l.entry.entry_eur) + " €", U_pc(l.entry.entry_gap_pct) + " pour y arriver", "wait"));
  else if (l && l.entry) tiles.push(U_tile("Plus haut 52 sem.", U_f(l.entry.high_52w_eur) + " €", "cours " + U_pc(l.entry.pct_from_high) + " · prix OK"));
  if (ri && ri.kind === "stock" && ri.it.score != null) tiles.push(U_tile("Score radar", U_f(ri.it.score, 0) + '<small>/100</small>', null, "", ri.it.score));
  var pxEur = l && l.price_eur != null ? Number(l.price_eur) : (rv.value != null && a.q ? rv.value / a.q : null);
  if (a.kind === "stock" && PRU && pxEur != null && t && t.pct != null) h += U_pfRangeBar(PRU, pxEur, t, false);
  var pfMeta = "";
  if (l && l.earnings) pfMeta += '<div class="umeta-row">' + U_earningsChip(l.earnings, false) + '</div>';
  if (l && l.timing) pfMeta += '<div class="umeta-row">' + U_timingBadge(l.timing, true) + '</div>';
  if (pfMeta) h += '<div class="umetabox">' + pfMeta + '</div>';
  h += '<div class="utiles">' + tiles.join("") + '</div>';
  if (l) {
    h += '<div class="uverd"><div class="k">Verdicts</div><b>Achat : ' + U_e(l.verdict) + '</b>' + (l.sell ? '<br><b>Vente : ' + U_e(l.sell.label) + '</b>' + (l.sell.fraction_label ? " · vendre " + U_e(l.sell.fraction_label) : "") : "") + '</div>';
    if (l.isin && a.kind !== "crypto") h += '<div class="uisin">' + isinHtml(l.isin, true) + '</div>';
    h += U_expl((l.reasons || []).join(" "));
    h += U_newsBlock(l.news, true);
    h += U_more('<div class="sub">' + (l.reasons || []).map(U_e).join("<br>") + '</div>' + pfSell(l.sell) + (l.roles ? roles(l.roles, l.kind === "etf" ? R : RS) : "") + (l.checklist ? checklist(l) : "") + pfPros(l.pros), "Tout le détail (raisons, vente, pros)");
  } else h += '<div class="unote">En attente du prochain passage du radar (8h).</div>';
  return h;
}
function U_donut(sc) {
  if (!sc || !(sc.families || []).length) return "";
  var fam = sc.families.filter(function (f) { return f.pct != null && f.pct > 0; });
  var tot = fam.reduce(function (s, f) { return s + f.pct; }, 0) || 1, a0 = 0, R = 42, C = 2 * Math.PI * R, segs = "";
  fam.forEach(function (f) { var len = f.pct / tot * C; segs += '<circle r="' + R + '" cx="60" cy="60" fill="none" stroke="' + U_secCol(f.family) + '" stroke-width="16" stroke-dasharray="' + len.toFixed(2) + ' ' + (C - len).toFixed(2) + '" stroke-dashoffset="' + (-a0).toFixed(2) + '" transform="rotate(-90 60 60)"/>'; a0 += len; });
  var top = fam.slice().sort(function (x, y) { return y.pct - x.pct; })[0];
  var leg = fam.map(function (f) { return '<div class="uleg"><i style="background:' + U_secCol(f.family) + '"></i><span>' + U_e(f.family) + '</span><b class="' + (f.over_cap ? "warnt" : "") + '">' + U_f(f.pct, 0) + ' %</b></div>'; }).join("");
  return U_sec("other", "Secteurs · Trade Republic") + '<div class="udonut"><svg viewBox="0 0 120 120" aria-hidden="true"><circle r="' + R + '" cx="60" cy="60" fill="none" stroke="#111" stroke-width="16"/>' + segs + '<text x="60" y="57" text-anchor="middle" class="dv">' + U_f(top.pct, 0) + ' %</text><text x="60" y="73" text-anchor="middle" class="dk">1er secteur</text></svg><div class="ulegs">' + leg + '</div></div>' +
    (sc.warnings || []).map(function (w) { return '<div class="uwarn">' + U_e(w) + '</div>'; }).join("") + '<div class="unote">Plafond : 30 % par secteur. Le CW8 est diversifié (~1 500 entreprises).</div>';
}
window.pfLines = function () {
  var v = PFS.data.verdicts, hs = PFS.data.holdings, byT = {};
  (v && v.lines || []).forEach(function (l) { byT[l.ticker] = l; });
  var agg = {};
  hs.forEach(function (h) { var k = h.ticker; var a = agg[k] || (agg[k] = { ticker: k, kind: h.kind, name: h.name, q: 0, c: 0 }); a.q += +h.quantity; a.c += h.quantity * h.price_eur; });
  var keys = (v && v.lines || []).map(function (l) { return l.ticker; }).filter(function (k) { return agg[k]; }).concat(Object.keys(agg).filter(function (k) { return !byT[k]; }));
  var isTR = function (k) { return agg[k] && (agg[k].kind === "stock" || agg[k].kind === "etf"); }, isC = function (k) { return agg[k] && agg[k].kind === "crypto"; };
  // En-tête : solde Trade Republic (actions + ETF) hors Intel (cadeau, bloqué jusqu'en mars 2027) et hors crypto (OKX).
  var headKeys = keys.filter(function (k) { return isTR(k) && !pfIsIntel(k, agg[k], byT[k]); });
  var HT = pfTot(headKeys.map(function (k) { return pfRowVal(agg[k], byT[k]); }));
  U_pfRadar = !!(PFS.radar || U_D); window.HERO_PF = HT; if (window.renderHero) setTimeout(renderHero, 0);
  var hist = []; try { hist = JSON.parse(localStorage.getItem("ri_hero_hist") || "[]"); } catch (x) { }
  if (HT.value_eur != null) { var day = new Date().toISOString().slice(0, 10); if (hist.length && hist[hist.length - 1][0] === day) hist[hist.length - 1][1] = HT.value_eur; else hist.push([day, HT.value_eur]); hist = hist.slice(-120); try { localStorage.setItem("ri_hero_hist", JSON.stringify(hist)); } catch (x) { } }
  var cw = ((PFS.radar || U_D || {}).etfs || []).find(function (x) { return x.show !== false; }) || {};
  var ser = hist.length >= 2 ? hist.map(function (x) { return x[1]; }) : null;
  var h = '<div id="pf-app">' + U_pfAlerts(keys, agg, byT) + '<div class="uhero"><div class="lbl">Solde Trade Republic · hors Intel et crypto</div><div class="big">' + U_f(HT.value_eur) + ' <small>€</small></div><div class="uchg2 ' + U_cl(HT.pnl_eur) + '">' + U_eu(HT.pnl_eur) + ' (' + U_pc(HT.pnl_pct) + ') <span class="mut">depuis tes achats</span></div>' +
    (ser ? '<div class="usvg uhchart">' + U_svg(ser, 90, 360, true) + '</div><div class="unote">Courbe : tes visites sur ce téléphone depuis le ' + dfr(hist[0][0]) + '.</div>' : '<div class="usvg uhchart">' + U_svg((cw.spark || []).slice(-66), 90, 360, true) + '</div><div class="unote">Courbe de référence : CW8 sur 3 mois. Ta propre courbe se construit à chaque visite.</div>') + '</div>';
  h += '<div class="utiles three">' + U_tile("Investi", U_f(HT.cost_eur) + " €") + U_tile("Gain", '<span class="' + U_cl(HT.pnl_eur) + '">' + U_eu(HT.pnl_eur) + '</span>') + U_tile("Lignes", String(keys.length)) + '</div>';
  h += '<div class="unote">' + (v ? "Verdicts du " + new Date(PFS.data.verdicts_at || v.updated_at).toLocaleString("fr-FR", { timeZone: "Europe/Paris", dateStyle: "short", timeStyle: "short" }) + " (heure de Paris), mêmes règles que le radar." : "Pas encore de verdict : le prochain passage est demain vers 8h.") + '</div>';
  var mk = function (k) {
    var a = agg[k], l = byT[k], rv = pfRowVal(a, l), b = U_pfBadge(k, a, l), ri = U_radarItem(k);
    var pnl = rv.value != null ? rv.value - rv.cost : null, pnlp = l && l.pnl_pct != null ? l.pnl_pct : (rv.value != null && rv.cost ? (rv.value / rv.cost - 1) * 100 : null);
    var sec = l && l.sector_family ? l.sector_family : (a.kind === "etf" ? "Diversifié (ETF monde)" : a.kind === "crypto" ? null : null);
    var PRU = l && l.pru_eur != null ? Number(l.pru_eur) : (a && a.q ? a.c / a.q : null);
    var pxEur = l && l.price_eur != null ? Number(l.price_eur) : (rv.value != null && a.q ? rv.value / a.q : null);
    var tgt = (l && l.target) || (ri && ri.it && ri.it.adapted_target) || null;
    var extra = (l && l.earnings) ? U_earningsChip(l.earnings, true) : "";
    var foot = (a.kind === "stock" && PRU && pxEur != null && tgt && tgt.pct != null) ? U_pfRangeBar(PRU, pxEur, tgt, true) : "";
    var spk = (l && l.spark && l.spark.length >= 2) ? l.spark.slice(-23) : (ri && ri.spark ? ri.spark.slice(-23) : null);
    var spkLv = (a.kind === "stock" && PRU) ? { pru: PRU, target: (tgt && tgt.pct != null) ? (tgt.price_eur || PRU * (1 + tgt.pct / 100)) : null } : null;
    return U_row({ sheet: U_reg(function () { return U_pfSheet(k, a, l); }), tk: k, title: U_tk(k), sub: U_short((l && l.name) || a.name || ""), sec: sec, spark: spk, sparkLv: spkLv, price: U_f(rv.value) + " €", chg: pnl, chgTxt: U_eu(pnl) + " · " + U_pc(pnlp), bk: b[0], bt: b[1], extraBadges: extra, foot: foot, cls: "pf" });
  };
  var tr = keys.filter(isTR), cr = keys.filter(isC);
  if (tr.length) h += U_sec("other", "Actions + ETF · Trade Republic", tr.length) + U_list(tr.map(mk));
  h += U_donut(v && v.sector_cap);
  if (cr.length) h += U_sec("other", "Crypto · OKX", cr.length) + U_list(cr.map(mk));
  return h + '</div>';
};
var U_pfSeen = null;
window.pfRender = function () {
  U_o.pfRender();
  if (U_D && typeof PFS !== "undefined" && PFS.data && U_pfSeen !== PFS.data) {
    U_pfSeen = PFS.data;
    var se = document.getElementById("stocks");
    if (se && window.stocks) { try { se.innerHTML = window.stocks(U_D); } catch (x) { } }
  }
  var el = document.getElementById("portfolio");
  if (el && PFS.data) {
    var app = document.getElementById("pf-app");
    if (app) {
      var det = document.createElement("details"); det.className = "fold umanage"; if (PFS.edit) det.open = true;
      det.innerHTML = '<summary><span>Gérer mes achats<small class="foldwhy">Ajouter, modifier ou supprimer un achat · règles des verdicts</small></span></summary>';
      var body = document.createElement("div"); body.className = "foldbody";
      while (app.nextSibling) body.appendChild(app.nextSibling);
      det.appendChild(body); el.appendChild(det);
    }
  }
  var mc = document.getElementById("umonth");
  if (mc && U_D) { var t = document.createElement("div"); t.innerHTML = U_month(U_D); mc.replaceWith(t.firstChild); }
  setTimeout(U_afterData, 0);
};
// ---------- Fiche (bottom sheet)
var U_sheetOpen = false;
function U_open(id) {
  var fn = U_SH[id]; if (!fn) return;
  U_destroyTvChart();
  var sh = document.getElementById("usheet");
  sh.querySelector(".usbody").innerHTML = fn();
  sh.scrollTop = 0; sh.style.transform = "";
  document.body.classList.add("usheet-on");
  if (U_TV_PENDING) setTimeout(U_mountTvChart, 40);
  if (!U_sheetOpen) { U_sheetOpen = true; try { history.pushState({ usheet: 1 }, ""); } catch (x) { } }
}
function U_close(fromPop) {
  if (!U_sheetOpen) return;
  U_sheetOpen = false;
  U_destroyTvChart();
  var sh = document.getElementById("usheet"); sh.style.transform = "";
  document.body.classList.remove("usheet-on");
  if (!fromPop && history.state && history.state.usheet) { try { history.back(); } catch (x) { } }
}
window.addEventListener("popstate", function () { if (U_sheetOpen) U_close(true); });
document.addEventListener("click", function (ev) {
  if (ev.target.closest && ev.target.closest(".copybtn,a,button,summary,input,select,textarea,form")) { if (!ev.target.closest(".urow")) return; }
  var r = ev.target.closest && ev.target.closest("[data-sheet]");
  if (r && !ev.target.closest("#usheet")) { U_open(r.getAttribute("data-sheet")); return; }
  if (ev.target.id === "uscrim" || (ev.target.closest && ev.target.closest(".ushandle"))) U_close();
});
document.addEventListener("keydown", function (ev) {
  if (ev.key === "Escape") U_close();
  if ((ev.key === "Enter" || ev.key === " ") && ev.target.classList && ev.target.classList.contains("urow")) { ev.preventDefault(); U_open(ev.target.getAttribute("data-sheet")); }
});
(function () { // glisser vers le bas pour fermer
  var sh, y0 = null, dy = 0;
  document.addEventListener("touchstart", function (e) { sh = document.getElementById("usheet"); if (!U_sheetOpen || !sh || !sh.contains(e.target) || sh.scrollTop > 0) { y0 = null; return; } y0 = e.touches[0].clientY; dy = 0; sh.style.transition = "none"; }, { passive: true });
  document.addEventListener("touchmove", function (e) { if (y0 == null) return; dy = e.touches[0].clientY - y0; if (dy > 0) sh.style.transform = "translateY(" + dy + "px)"; }, { passive: true });
  document.addEventListener("touchend", function () { if (y0 == null) return; sh.style.transition = ""; if (dy > 110) U_close(); else sh.style.transform = ""; y0 = null; });
})();
// ---------- Pastilles « nouveau » sur les onglets (comparaison avec ta dernière visite, gardée sur ce téléphone)
function U_sigs() {
  var d = U_D || {}, s = {};
  var items = (d.stocks && d.stocks.items) || [];
  s.stocks = items.filter(function (x) { return x.light === "green" && !(x.entry && x.entry.too_high); }).map(function (x) { return x.ticker; }).sort().join(",") + "|" + items.filter(function (x) { return x.light === "green" && x.entry && x.entry.too_high; }).map(function (x) { return x.ticker; }).sort().join(",");
  var e = (d.etfs || []).find(function (x) { return x.show !== false; }) || {};
  s.etf = String(e.signal || e.light || "");
  s.crypto = ((d.crypto && d.crypto.items) || []).map(function (i) { return i.key + ":" + i.light; }).join(",");
  var v = (typeof PFS !== "undefined") && PFS.data && PFS.data.verdicts;
  if (v && v.lines) s.portfolio = v.lines.filter(function (l) { return l.sell && l.sell.action && l.sell.action !== "hold"; }).map(function (l) { return l.ticker + ":" + l.sell.action; }).sort().join(",") + "|" + v.lines.filter(function (l) { return /Attendre un repli/.test(l.verdict || "") || l.light === "green"; }).map(function (l) { return l.ticker + ":" + l.light; }).sort().join(",");
  return s;
}
function U_seen() { try { return JSON.parse(localStorage.getItem("ri_seen") || "{}"); } catch (x) { return {}; } }
function U_cur() { var b = document.querySelector("#tabs button.on"); return b ? b.dataset.tab : "stocks"; }
function U_afterData() {
  if (!U_D) return;
  U_renderTickerStrip(U_D);
  var s = U_sigs(), seen = U_seen(), cur = U_cur(), ch = false;
  Object.keys(s).forEach(function (k) {
    var b = document.querySelector('#tabs button[data-tab="' + k + '"]');
    if (seen[k] == null || k === cur) { seen[k] = s[k]; ch = true; }
    if (b) b.classList.toggle("udot", seen[k] !== s[k]);
  });
  if (ch) try { localStorage.setItem("ri_seen", JSON.stringify(seen)); } catch (x) { }
}
document.addEventListener("click", function (ev) {
  var b = ev.target.closest && ev.target.closest("#tabs button,#info-btn");
  if (!b) return;
  U_close();
  var k = b.dataset.tab, s = U_sigs(), seen = U_seen();
  if (s[k] != null) { seen[k] = s[k]; try { localStorage.setItem("ri_seen", JSON.stringify(seen)); } catch (x) { } }
  b.classList.remove("udot");
});
// ---------- Tirer pour rafraîchir
function U_reload() {
  var ind = document.getElementById("uptr");
  ind.classList.add("busy");
  return fetch("data/radar.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (d) {
    U_SH = {}; U_SER = {};
    document.getElementById("updated").textContent = "MAJ " + new Date(d.updated_at).toLocaleString("fr-FR", { timeZone: "Europe/Paris", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).replace(",", "");
    document.getElementById("etf").innerHTML = etf(d); document.getElementById("crypto").innerHTML = crypto(d); document.getElementById("stocks").innerHTML = stocks(d); document.getElementById("method").innerHTML = method(d);
    RADAR = d; try { tape(d); renderHero(); } catch (e) { console.error(e); }
    if ((typeof PFS !== "undefined") && PFS.code) { PFS.radar = d; return pfLoad(); } else if ((typeof PFS !== "undefined")) pfRender();
  }).catch(function () { }).then(function () { ind.classList.remove("busy", "pull"); ind.style.transform = ""; });
}
(function () {
  var y0 = null, dy = 0, ind;
  document.addEventListener("touchstart", function (e) { ind = document.getElementById("uptr"); if (U_sheetOpen || window.scrollY > 0 || e.target.closest("#tabs,input,textarea,select")) { y0 = null; return; } y0 = e.touches[0].clientY; dy = 0; }, { passive: true });
  document.addEventListener("touchmove", function (e) { if (y0 == null) return; dy = e.touches[0].clientY - y0; if (dy > 0 && window.scrollY <= 0) { ind.classList.add("pull"); ind.style.transform = "translate(-50%," + Math.min(dy * .5, 70) + "px) rotate(" + (dy * 2) + "deg)"; } }, { passive: true });
  document.addEventListener("touchend", function () { if (y0 == null) return; if (dy > 90) U_reload(); else { ind.classList.remove("pull"); ind.style.transform = ""; } y0 = null; });
})();
// éléments d'interface de l'appli
(function () {
  var s = document.createElement("div"); s.id = "uscrim"; document.body.appendChild(s);
  var sh = document.createElement("div"); sh.id = "usheet"; sh.setAttribute("role", "dialog"); sh.setAttribute("aria-modal", "true");
  sh.innerHTML = '<div class="ushandle" aria-label="Fermer"><span></span></div><div class="usbody"></div>'; document.body.appendChild(sh);
  var p = document.createElement("div"); p.id = "uptr"; p.innerHTML = "↻"; document.body.appendChild(p);
})();
