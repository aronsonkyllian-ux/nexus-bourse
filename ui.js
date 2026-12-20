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
function U_svg(v, h, w, big) {
  v = (v || []).filter(function (x) { return x != null && !isNaN(x); });
  if (v.length < 2) return "";
  w = w || 100; h = h || 30;
  var mn = Math.min.apply(null, v), mx = Math.max.apply(null, v), pad = big ? 8 : 3;
  var pts = v.map(function (x, i) { return [i / (v.length - 1) * w, h - pad - (x - mn) / ((mx - mn) || 1) * (h - 2 * pad)]; });
  var line = pts.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ");
  var up = v[v.length - 1] >= v[0], col = up ? "#00ff9c" : "#ff3b5c", id = "ug" + (++U_N);
  var last = pts[pts.length - 1];
  var s = '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true">';
  if (big) s += '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + col + '" stop-opacity=".32"/><stop offset="1" stop-color="' + col + '" stop-opacity="0"/></linearGradient></defs><polygon points="0,' + h + ' ' + line + ' ' + w + ',' + h + '" fill="url(#' + id + ')"/>';
  s += '<polyline points="' + line + '" fill="none" stroke="' + col + '" stroke-width="' + (big ? 2.2 : 1.7) + '" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>';
  if (big) s += '<circle cx="' + last[0].toFixed(1) + '" cy="' + last[1].toFixed(1) + '" r="3.5" fill="' + col + '"/>';
  return s + '</svg>';
}
// grand graphique : seulement les périodes réellement disponibles dans les données
function U_chart(series, h) {
  series = (series || []).filter(function (x) { return x != null && !isNaN(x); });
  if (series.length < 2) return '<div class="uchart none">Pas d\'historique de cours disponible.</div>';
  var id = "uc" + (++U_N);
  var R = [["1 sem.", 5], ["1 mois", 22], ["3 mois", 66], ["6 mois", 130], ["1 an", 252]];
  var opts = [];
  R.forEach(function (r) { if (series.length >= r[1] + 1) opts.push(r); });
  var all = series.length - 1;
  var lastLbl = all >= 252 ? "1 an" : all >= 130 ? "6 mois" : all >= 66 ? "3 mois" : all >= 22 ? "1 mois" : all >= 5 ? "1 sem." : "dispo";
  if (!opts.length || opts[opts.length - 1][1] < all) { if (!opts.some(function (o) { return o[0] === lastLbl; })) opts.push([lastLbl === "dispo" ? "Tout" : lastLbl, all]); }
  U_SER[id] = { s: series, h: h || 180 };
  var def = opts.length > 1 && opts[1][0] === "1 mois" ? 1 : opts.length - 1;
  for (var i = 0; i < opts.length; i++) if (opts[i][0] === "1 mois") def = i;
  var cur = opts[def];
  var ch = U_chg(series, cur[1]);
  var btn = opts.length > 1 ? '<div class="uranges">' + opts.map(function (o, i) { return '<button type="button" class="' + (i === def ? "on" : "") + '" data-uc="' + id + '" data-n="' + o[1] + '" data-l="' + U_e(o[0]) + '">' + U_e(o[0]) + '</button>'; }).join("") + '</div>' : '<div class="uranges single"><span>' + U_e(cur[0]) + '</span></div>';
  return '<div class="uchart" id="' + id + '"><div class="uchg ' + U_cl(ch) + '"><b>' + U_pc(ch) + '</b> <span>sur ' + U_e(cur[0]) + '</span></div><div class="usvg">' + U_svg(series.slice(-cur[1] - 1), U_SER[id].h, 360, true) + '</div></div>' + btn;
}
document.addEventListener("click", function (ev) {
  var b = ev.target.closest && ev.target.closest("[data-uc]");
  if (!b) return;
  var id = b.getAttribute("data-uc"), n = +b.getAttribute("data-n"), S = U_SER[id], el = document.getElementById(id);
  if (!S || !el) return;
  el.querySelector(".usvg").innerHTML = U_svg(S.s.slice(-n - 1), S.h, 360, true);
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
// une ligne de liste : r = {sheet, tk, label, title, sub, sec, spark, price, chg, chgTxt, bk, bt, extraBadges, subLine, foot}
function U_row(r) {
  var bdgs = (r.bt ? U_badge(r.bk, r.bt) : "") + (r.extraBadges || "");
  var bdgHtml = bdgs ? '<div class="ubadges">' + bdgs + '</div>' : "";
  if (r.price === "") return '<div class="urow simple" role="button" tabindex="0" data-sheet="' + r.sheet + '">' + U_mono(r.tk, r.label) + '<div class="unm"><div class="ut">' + U_e(r.title) + '</div><div class="us">' + U_e(r.sub || "") + '</div>' + bdgHtml + (r.subLine || "") + '</div><span class="uchev">›</span></div>';
  var main = '<div class="urow' + (r.cls ? ' ' + r.cls : '') + (r.foot ? ' has-foot' : '') + '" role="button" tabindex="0" data-sheet="' + r.sheet + '">' + U_mono(r.tk, r.label) +
    '<div class="unm"><div class="ut">' + (r.sec ? '<i class="usec" style="background:' + U_secCol(r.sec) + '" title="' + U_e(r.sec) + '"></i>' : "") + U_e(r.title) + '</div><div class="us">' + U_e(r.sub || "") + '</div>' + bdgHtml + (r.subLine || "") + '</div>' +
    '<div class="uspk">' + (r.spark ? U_svg(r.spark, 30, 100, false) : "") + '</div>' +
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
function U_status(x) {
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
  h += U_chart(x.spark, 180);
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
  var ex = st[0] === "wait" ? "Verte au radar, mais trop proche de son plus haut : on attend un repli sous " + U_f(e.entry_eur) + " € avant d'acheter."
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
  var extra = U_timingBadge(x.timing, false) + U_earningsChip(x.earnings, true);
  var subLine = (x.timing && x.timing.note && (st[0] === "buy" || st[0] === "wait"))
    ? '<div class="utimnote">' + U_e(x.timing.note) + '</div>' : "";
  return U_row({ sheet: U_reg(function () { return U_stockSheet(x); }), tk: x.ticker, title: x.ticker, sub: U_short(x.name), sec: x.sector_family, spark: x.spark, price: U_f(x.price_eur) + " €", chg: U_chg(x.spark, 22), bk: st[0], bt: st[1], extraBadges: extra, subLine: subLine });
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
  var h = U_month(d);
  h += U_sec("buy", "À acheter", buy.length);
  h += buy.length ? U_list(buy.map(U_stockRow)) : '<div class="uempty">' + (g.length ? "Aucune action au bon prix aujourd'hui : les vertes sont trop proches de leur plus haut." : "Aucune action verte aujourd'hui.") + '</div>';
  if (wait.length) h += U_sec("wait", "Attendre un repli", wait.length) + U_list(wait.map(U_stockRow));
  h += U_sec("other", "Autres", rest.length) + '<details class="ufold"><summary>Voir les ' + rest.length + ' autres actions analysées</summary>' + U_list(rest.map(U_stockRow)) + '</details>';
  h += '<div class="unote">' + U_e(s.screened) + ' actions passent le filtre aujourd\'hui. Couleur du point = secteur. Papier : ce n\'est pas un ordre d\'achat.</div>';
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
  if (ri && ri.spark) h += U_chart(ri.spark, 160);
  var pnl = rv.value != null ? rv.value - rv.cost : null, pnlp = l && l.pnl_pct != null ? l.pnl_pct : (rv.value != null && rv.cost ? (rv.value / rv.cost - 1) * 100 : null);
  var tiles = [U_tile("Valeur", U_f(rv.value) + " €", "investi " + U_f(rv.cost) + " €"), U_tile("Gain ou perte", '<span class="' + U_cl(pnl) + '">' + U_eu(pnl) + '</span>', U_pc(pnlp) + (l && l.pru_eur != null ? " · PRU " + U_f(l.pru_eur) + " €" : ""))];
  var t = l && l.target;
  if (!t && ri && ri.it.adapted_target) t = ri.it.adapted_target;
  var PRU = l && l.pru_eur != null ? +l.pru_eur : (a && a.q ? a.c / a.q : null);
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
  var h = '<div id="pf-app"><div class="uhero"><div class="lbl">Solde Trade Republic · hors Intel et crypto</div><div class="big">' + U_f(HT.value_eur) + ' <small>€</small></div><div class="uchg2 ' + U_cl(HT.pnl_eur) + '">' + U_eu(HT.pnl_eur) + ' (' + U_pc(HT.pnl_pct) + ') <span class="mut">depuis tes achats</span></div>' +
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
    return U_row({ sheet: U_reg(function () { return U_pfSheet(k, a, l); }), tk: k, title: U_tk(k), sub: U_short((l && l.name) || a.name || ""), sec: sec, spark: ri && ri.spark ? ri.spark.slice(-23) : null, price: U_f(rv.value) + " €", chg: pnl, chgTxt: U_eu(pnl) + " · " + U_pc(pnlp), bk: b[0], bt: b[1], extraBadges: extra, foot: foot, cls: "pf" });
  };
  var tr = keys.filter(isTR), cr = keys.filter(isC);
  if (tr.length) h += U_sec("other", "Actions + ETF · Trade Republic", tr.length) + U_list(tr.map(mk));
  h += U_donut(v && v.sector_cap);
  if (cr.length) h += U_sec("other", "Crypto · OKX", cr.length) + U_list(cr.map(mk));
  return h + '</div>';
};
window.pfRender = function () {
  U_o.pfRender();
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
  var sh = document.getElementById("usheet");
  sh.querySelector(".usbody").innerHTML = fn();
  sh.scrollTop = 0; sh.style.transform = "";
  document.body.classList.add("usheet-on");
  if (!U_sheetOpen) { U_sheetOpen = true; try { history.pushState({ usheet: 1 }, ""); } catch (x) { } }
}
function U_close(fromPop) {
  if (!U_sheetOpen) return;
  U_sheetOpen = false;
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
  var s = U_sigs(), seen = U_seen(), cur = U_cur(), ch = false;
  Object.keys(s).forEach(function (k) {
    var b = document.querySelector('#tabs button[data-tab="' + k + '"]');
    if (seen[k] == null || k === cur) { seen[k] = s[k]; ch = true; }
    if (b) b.classList.toggle("udot", seen[k] !== s[k]);
  });
  if (ch) try { localStorage.setItem("ri_seen", JSON.stringify(seen)); } catch (x) { }
}
document.addEventListener("click", function (ev) {
  var b = ev.target.closest && ev.target.closest("#tabs button");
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
