const L={green:"Acheter",orange:"Attendre",red:"Krach",unknown:"Inconnu",catchup:"Rattrapage",partial:"Vendre une partie"};
const R={tendance:"Tendance",valeur:"Valeur",sentiment:"Sentiment",risque:"Veto risque"};
const RS={qualite:"Qualité",tendance:"Tendance",valeur:"Valeur",sentiment:"Sentiment",risque:"Veto risque"};
const GRP={qualite:"Qualité (Piotroski, Buffett, Greenblatt, Lynch, O'Neil)",valeur:"Valeur (Greenblatt, Graham, Lynch)",tendance:"Tendance (O'Neil)",sentiment:"Sentiment",smart:"Smart money (bonus, jamais seul)"};
const ICON={pass:"✅",fail:"❌",unknown:"❔",na:"➖"};
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt=(v,d=1)=>v==null?"—":Number(v).toLocaleString("fr-FR",{maximumFractionDigits:d});
const dot=l=>`<span class="dot ${esc(l||"unknown")}"></span>`;
// Code ISIN + bouton « Copier » (pour retrouver le titre dans la recherche Trade Republic). Sans ISIN validé : rien d'inventé.
function isinHtml(isin,missing){if(isin)return `<span class="isinrow"><span class="isinlbl">ISIN :</span> <span class="isincode">${esc(isin)}</span><button type="button" class="copybtn" data-copy="${esc(isin)}" aria-label="Copier l'ISIN ${esc(isin)}">📋 Copier</button></span>`;
 return missing?`<span class="isinrow none">ISIN introuvable – cherche le nom</span>`:""}
function copyFallback(t){const a=document.createElement("textarea");a.value=t;a.setAttribute("readonly","");a.style.position="fixed";a.style.top="0";a.style.left="0";a.style.opacity="0";document.body.appendChild(a);a.focus();a.select();a.setSelectionRange(0,t.length);let ok=false;try{ok=document.execCommand("copy")}catch(e){}a.remove();return ok}
function copyText(t){if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(t).then(()=>true,()=>copyFallback(t));return Promise.resolve(copyFallback(t))}
document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest(".copybtn");if(!b)return;
 ev.preventDefault();ev.stopPropagation();
 copyText(b.dataset.copy||"").then(ok=>{const old=b.dataset.label||b.textContent;b.dataset.label=old;b.textContent=ok?"Copié ✓":"Copie impossible";b.classList.toggle("done",ok);
  clearTimeout(b._t);b._t=setTimeout(()=>{b.textContent=old;b.classList.remove("done")},1800)})},true);
function roles(rs,RR){RR=RR||R;return `<div class="roles">${Object.keys(RR).filter(k=>rs&&rs[k]).map(k=>`<div class="role">${dot(rs[k].light)}<div><b>${RR[k]}</b> : ${esc(rs[k].text)}${rs[k].source?` <span class="sub">(${esc(rs[k].source)})</span>`:""}</div></div>`).join("")}</div>`}

function prosView(p){if(!p)return "";
 let h=`<div class="roles pros"><div class="grp">Ce qu'en disent les pros</div>`;
 (p.analysts||[]).forEach(a=>{h+=`<div class="role">•<div>${esc(a.text)}${a.url?` <a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.source||"source")}</a>`:a.source?` <span class="sub">(${esc(a.source)})</span>`:""}</div></div>`});
 if(p.blackrock){const b=p.blackrock;h+=`<div class="role">•<div>${esc(b.text||"")}${b.url?` <a href="${esc(b.url)}" target="_blank" rel="noopener">${esc(b.source||"BlackRock")}</a>`:""}</div></div>`}
 (p.news||[]).slice(0,4).forEach(n=>{h+=`<div class="role">•<div>${n.url?`<a href="${esc(n.url)}" target="_blank" rel="noopener">${esc(n.title)}</a>`:esc(n.title)} <span class="sub">(${esc(n.source||"news")})</span></div></div>`});
 (p.forum||[]).forEach(f=>{h+=`<div class="role">•<div>${esc(f.text)}${f.url?` <a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.source||"forum")}</a>`:""}</div></div>`});
 if(p.links&&p.links.length)h+=`<div class="sub" style="margin-top:6px">${p.links.map(l=>`<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join(" · ")}</div>`;
 return h+"</div>"}
function spark(v,o){o=o||{};if(!v||v.length<5)return"";const a=v.filter(x=>x!=null),mn=Math.min(...a),mx=Math.max(...a),w=300,h=o.h||42;
 const p=a.map((x,i)=>(i/(a.length-1)*w).toFixed(1)+","+(h-3-(x-mn)/((mx-mn)||1)*(h-6)).toFixed(1)).join(" ");
 const up=a[a.length-1]>=a[0],col=up?"#00ff9c":"#ff3b5c",id="sg"+(++SPK);
 return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true" style="height:${h}px"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".30"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs><polygon fill="url(#${id})" points="0,${h} ${p} ${w},${h}"/><polyline fill="none" stroke="${col}" stroke-width="1.8" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round" points="${p}"/></svg>`}
let SPK=0;
// monogramme coloré (pas de logo : aucune source libre fiable sans domaine) + badge de signal
function mono(t){const k=String(t||"?").split(":").pop().split(".")[0];let h=0;for(const c of k)h=(h*31+c.charCodeAt(0))%360;
 return `<span class="mono" style="--h:${h}" aria-hidden="true">${esc(k.slice(0,4))}</span>`}
function badge(l,txt){return `<span class="badge ${esc(l||"unknown")}">${esc(txt||L[l]||l||"—")}</span>`}
function sp1m(x){if(!x.spark||x.spark.length<5)return "";const a=x.spark,ch=(a[a.length-1]/a[0]-1)*100;
 return `<div class="sparkrow"><div class="sub">1 mois <b class="${pcCls(ch)}">${pc(ch)}</b></div>${spark(a,{h:38})}</div>`}
function scoreBar(x){return x.score==null?"":`<div class="meter score"><span>Score</span><div class="bar"><i style="width:${Math.max(0,Math.min(100,x.score))}%"></i></div><b>${fmt(x.score,0)}/100</b></div>`}
function count(items,keys){keys=keys||["green","orange","red"];const c={};(items||[]).forEach(i=>c[i.light]=(c[i.light]||0)+1);
 return `<div class="summary">${keys.map(k=>`<div class="card"><div class="row" style="justify-content:center">${dot(k)}<span class="big">${c[k]||0}</span></div><div class="sub">${L[k]||k}</div></div>`).join("")}</div>`}
function etf(d){const shown=(d.etfs||[]).filter(e=>e.show!==false);
 let h=`<h2>Quand acheter le CW8</h2><div class="card"><div class="sub">${esc((d.dca&&d.dca.note)||"")}</div></div>`;
 for(const e of shown){h+=`<div class="card open"><div class="row">${mono(e.ticker)}<div><div class="t">${esc(e.signal_label||L[e.light]||e.name)}</div><div class="sub">${esc(e.name)} · ${esc(e.ticker)}${e.ter!=null?` · frais ${fmt(e.ter,2)} %/an`:""}</div></div><div class="right"><div class="big">${fmt(e.price,2)}</div><div class="sub">${esc(e.currency||"EUR")}</div></div></div>
 ${isinHtml(e.isin,true)}${tgtHtml(e.adapted_target,{cur:e.currency})}${spark(e.spark,{h:56})}<div class="sub">3 mois ${fmt(e.from_3m_high)} % sous le plus haut · 12 mois ${fmt(e.perf_12m)} % · ${fmt(e.from_52w_high)} % sous le plus haut 52 sem.${e.last_signal?` · dernier signal le ${new Date(e.last_signal).toLocaleDateString("fr-FR")}`:""}</div>
 <div class="reason">${esc(e.reason)}</div><div><span class="pill">Réplication : ${esc(e.replication)}</span><span class="pill">PEA : ${esc(e.pea)}</span><span class="pill">Trade Republic</span></div>${roles(e.roles)}${prosView(e.pros)}</div>`}
 return h}
function crypto(d){const c=d.crypto;if(!c.available)return `<div class="card warn">${esc(c.note)}</div>`;
 let h=`<div class="card"><div class="sub">Verdicts du radar crypto OKX (mis à jour ${esc(new Date(c.updated_at).toLocaleString("fr-FR",{timeZone:"Europe/Paris"}))}, heure de Paris)${c.stale?" — ⚠️ données de plus de 30 h":""}. Où : ${esc(c.where)}. <a href="${esc(c.site)}">Radar crypto détaillé</a></div>${d.market.fng_crypto?`<div style="margin-top:6px">Fear &amp; Greed crypto : <b>${d.market.fng_crypto.value}</b> (${esc(d.market.fng_crypto.label)})</div>`:""}</div>`;
 for(const i of c.items){h+=`<div class="card open"><div class="row">${dot(i.light)}<div><div class="t">${esc(i.title)}</div><div class="sub">${esc(i.label)}${i.coin?" · "+esc(i.coin):""}</div></div></div><div class="reason">${esc(i.summary)}</div><div class="roles">${(i.reasons||[]).map(t=>`<div class="role">•<div>${esc(t)}</div></div>`).join("")}</div></div>`}
 return h}
function checklist(x){if(!x.checklist)return "";let h=`<div class="roles"><div class="sub">Score ${x.score}/100${x.bonus_smart?` (dont bonus smart money +${x.bonus_smart})`:""} · vert = qualité + valeur + tendance au vert, aucun veto, score ≥ 70, 5 verts max</div>`;
 for(const g of Object.keys(GRP)){const l=x.checklist[g];if(!l||!l.length)continue;h+=`<div class="grp">${GRP[g]}</div>`+l.map(i=>`<div class="role"><span>${ICON[i.status]||"❔"}</span><div>${esc(i.label)}${i.value?` — <b>${esc(i.value)}</b>`:""} <span class="sub">(${esc(i.investor)})</span></div></div>`).join("")}
 return h+"</div>"}
function entryHtml(x,mode){const e=x.entry;if(!e||!mode)return "";
 const usd=(e.entry_local!=null&&x.currency&&x.currency!=="EUR")?` (${fmt(e.entry_local,2)} ${esc(x.currency)})`:"";
 if(mode==="wait")return `<div class="entry wait">⏳ <b>Attendre un repli</b> · acheter en dessous de <b>${eur2(e.entry_eur)}</b>${usd} · <b>${pc(e.entry_gap_pct)}</b> pour y arriver <span class="sub">(${fmt(Math.abs(e.pct_from_high),1)} % sous son plus haut 52 sem. · ${pc(e.pct_vs_ma50)} vs moyenne 50 j)</span></div>`;
 return `<div class="entry ok">✅ <b>Prix OK</b> (${fmt(Math.abs(e.pct_from_high),1)} % sous son plus haut 52 sem.)</div>`}
function stockCard(x,compact,mode){return `<div class="card${compact?" compact":""}" onclick="this.classList.toggle('open')"><div class="row">${mono(x.ticker)}<div><div class="t">${esc(x.ticker)} · ${esc(x.name)}</div><div class="sub">${esc(x.zone)} · ${esc(x.exchange)} · ${esc(x.sector_family||x.sector||"sans secteur")}</div></div><div class="right"><div class="big">${fmt(x.price,2)}</div><div class="sub">${esc(x.currency||"")} / part${x.currency&&x.currency!=="EUR"?` ≈ ${fmt(x.price_eur,2)} €`:""}</div>${mode==="wait"?badge("orange","Attendre un repli"):badge(x.light,{green:"À étudier",orange:"Surveiller",red:"Non"}[x.light])}</div></div>
 ${isinHtml(x.isin,true)}${entryHtml(x,mode)}${tgtHtml(x.adapted_target,{cur:x.currency})}${sp1m(x)}${scoreBar(x)}
 <div class="sub">PER ${fmt(x.pe)} · objectif analystes ${x.target_upside_pct==null?"—":(x.target_upside_pct>0?"+":"")+fmt(x.target_upside_pct,0)+" %"} · 3 mois ${fmt(x.perf_3m)} % · 12 mois ${fmt(x.perf_12m)} % · cap. ${fmt(x.market_cap_musd,0)} M$</div>
 <div class="reason">${esc(x.reason)}</div><div><span class="pill">${esc(x.account)}</span><span class="pill">Trade Republic : ${esc(x.trade_republic)}</span><a class="pill" href="${esc(x.tv)}" target="_blank" rel="noopener">Graphique</a></div>${roles(x.roles,RS)}${checklist(x)}${x.pros?prosView(x.pros):""}</div>`}
function stocks(d){const s=d.stocks;if(!s.available)return `<div class="card warn">Le filtre d'actions n'a pas répondu aujourd'hui.</div>`;
 fillTargets(d);
 const greens=(s.items||[]).filter(x=>x.light==="green"),rest=(s.items||[]).filter(x=>x.light!=="green");
 const buy=greens.filter(x=>!(x.entry&&x.entry.too_high)),wait=greens.filter(x=>x.entry&&x.entry.too_high);
 let h=`<h2 class="buy">À acheter · actions vertes du radar au bon prix</h2>`;
 h+=buy.length?buy.map(x=>stockCard(x,false,"ok")).join(""):`<div class="card"><div class="sub">${greens.length?"Aucune action à acheter aujourd'hui : les "+greens.length+" actions vertes du radar sont trop proches de leur plus haut. Regarde « Attendre un repli » ci-dessous.":"Aucune action verte aujourd'hui : pas d'achat d'action à faire."}</div></div>`;
 if(wait.length){h+=`<h2 class="wait">Attendre un repli · vertes mais trop haut</h2><div class="sub" style="margin:0 4px 6px">On n'achète pas les plus hauts : ces actions sont vertes au radar, mais le cours est à moins de 5 % de son plus haut 52 semaines ou plus de 10 % au-dessus de sa moyenne 50 jours. Attends que le cours passe sous le prix indiqué.</div>`+wait.map(x=>stockCard(x,false,"wait")).join("")}
 h+=count(s.items);
 h+=`<h2>Autres actions analysées (à surveiller / non)</h2><div class="sub" style="margin:0 4px 6px">${esc(s.rules)} ${s.screened} actions passent le filtre aujourd'hui. Pas de limite de prix par part : Trade Republic permet d'acheter des fractions. Vert = à étudier, petite ligne de 5 % max du budget. Ce n'est pas un ordre d'achat.</div>${rest.map(x=>stockCard(x,true)).join("")}${watch(s)}`;
 return h}
function fillTargets(d){CMPT={};((d.comparatif_regles||{}).picks||[]).forEach(q=>{if(q.adapted_target_pct!=null)CMPT[q.ticker]={pct:q.adapted_target_pct,vol_pct:q.adapted_vol_pct,months:3,price_eur:q.target_price_eur}})}

function pc(v){return v==null?"—":(v>0?"+":"")+fmt(v,1)+" %"}
function pcCls(v){return v==null?"":(v>=0?"pos":"neg")}
function hz(h){if(!h||!h.available)return `<span class="sub">pas encore</span>`;
 return `<span class="${pcCls(h.stock_pct)}">${pc(h.stock_pct)}</span> <span class="sub">/ CW8 ${pc(h.cw8_pct)}</span>`}
function bilan(b){if(!b||!(b.picks||[]).length)return "";
 const st=b.stats||{};
 let h=`<h2>Bilan du radar</h2><div class="card"><div class="sub">${esc(b.note||"")}</div><div class="reason"><b>${esc(b.summary||"")}</b></div>
 <div class="summary" style="margin-top:8px"><div class="card"><div class="sub">Moyenne des choix</div><b class="${pcCls(st.avg_stock_pct)}">${pc(st.avg_stock_pct)}</b></div><div class="card"><div class="sub">CW8 même période</div><b class="${pcCls(st.avg_cw8_pct)}">${pc(st.avg_cw8_pct)}</b></div><div class="card"><div class="sub">Choix qui battent le CW8</div><b>${st.beat_cw8_pct==null?"—":fmt(st.beat_cw8_pct,0)+" %"}</b></div></div></div>`;
 for(const p of b.picks){const s=p.since||{},H=p.horizons||{};
  h+=`<div class="card"><div class="row">${mono(p.ticker)}<div><div class="t">${esc(p.ticker)} · ${esc(p.name||"")}</div>${isinHtml(p.isin,true)}<div class="sub">Entrée le ${new Date(p.first_date).toLocaleDateString("fr-FR")} · ${fmt(p.entry_price,2)} ${esc(p.currency||"")}${p.entry_price_eur!=null&&p.currency!=="EUR"?` ≈ ${eur2(p.entry_price_eur)}`:""}${p.sector_family?` · ${esc(p.sector_family)}`:""}</div></div><div class="right"><div class="big ${pcCls(s.stock_pct)}">${pc(s.stock_pct)}</div><div class="sub">CW8 ${pc(s.cw8_pct)}</div></div></div>
  ${tgtHtml(CMPT[p.ticker],{note:"depuis le prix d'entrée",prog:s.stock_pct})}
  <div class="sub" style="margin-top:6px">Depuis l'entrée : action <b class="${pcCls(s.stock_pct)}">${pc(s.stock_pct)}</b> · CW8 <b class="${pcCls(s.cw8_pct)}">${pc(s.cw8_pct)}</b>${s.diff_pts!=null?` · écart ${s.diff_pts>0?"+":""}${fmt(s.diff_pts,1)} pts`:""}</div>
  <div class="hz"><div><span class="sub">à 1 mois</span><br>${hz(H["1m"])}</div><div><span class="sub">à 3 mois</span><br>${hz(H["3m"])}</div><div><span class="sub">à 6 mois</span><br>${hz(H["6m"])}</div></div></div>`}
 return h}
function tgtHtml(t,o){o=o||{};if(!t||t.pct==null)return "";
 const p=o.price!=null?o.price:t.price_eur;
 const loc=(o.price==null&&t.price_local!=null&&o.cur&&o.cur!=="EUR")?` (${fmt(t.price_local,2)} ${esc(o.cur)})`:"";
 const bar=(o.prog!=null&&t.pct)?`<div class="meter"><span>Chemin vers l'objectif</span><div class="bar ${o.prog<0?"neg":""}"><i style="width:${Math.max(0,Math.min(100,o.prog/t.pct*100)).toFixed(0)}%"></i></div><b class="${o.prog<0?"neg":"pos"}">${pc(o.prog)} / +${fmt(t.pct,0)} %</b></div>`:"";
 return `<div class="sub tgt">🎯 Objectif adapté : <b>+${fmt(t.pct,0)} %</b>${p!=null?` → <b>${eur2(p)}</b>${loc}`:""} · délai typique ≈ ${t.months||3} mois (indicatif) · volatilité ${t.vol_pct==null?"—":fmt(t.vol_pct,0)} %/an${o.note?" · "+esc(o.note):""}${bar}</div>`}
let CMPT={};
const eur2=v=>v==null?"—":Number(v).toLocaleString("fr-FR",{minimumFractionDigits:2,maximumFractionDigits:2})+" €";
function watch(s){const sm=s.pipeline&&s.pipeline.smart_money;const w=(sm&&(sm.watch||sm.watch_under_20))||[];
 let h=`<div class="card"><div class="t">Smart money : actions de l'univers détenues par de grands investisseurs</div><div class="sub">13F = positions au 30/09, publiées avec jusqu'à 45 jours de retard : bonus d'information, jamais une raison d'acheter.</div>`;
 if(!sm||!sm.ok)return h+`<div class="sub" style="margin-top:6px">Source 13F indisponible aujourd'hui (inconnu).</div></div>`;
 h+=w.length?w.map(i=>`<div class="role">•<div><b>${esc(i.ticker)}</b> ${esc(i.name)} : ${i.managers.map(m=>esc(m.manager)+" "+fmt(m.pct,1)+" %"+(m.change?" ("+esc(m.change)+")":"")).join(", ")}${i.vetoes.length?` <span class="sub">— veto : ${esc(i.vetoes[0])}</span>`:""}</div></div>`).join(""):`<div class="sub" style="margin-top:6px">Aucune action du filtre n'est détenue par les gestionnaires suivis.</div>`;
 h+=`<div class="sub" style="margin-top:6px">Suivis : ${sm.managers.map(m=>esc(m.name.split(" (")[0])+" "+(m.status==="ok"?"✅":"⚠ "+esc(m.status))).join(" · ")}</div></div>`;return h}
function method(d){const m=d.method||{};let h="";
 fillTargets(d);
 const bi=bilan(d.bilan_radar),cp=comparatif(d.comparatif_regles);
 if(bi)h+=`<details class="fold"><summary><span>Bilan du radar (vs CW8)<small class="foldwhy">Pour vérifier que le radar fait mieux qu'acheter juste du CW8.</small></span></summary><div class="foldbody">`+bi+`</div></details>`;
 if(cp)h+=`<details class="fold"><summary><span>Test des règles de vente (papier)<small class="foldwhy">Pour voir quelle règle de vente gagne le plus : +20 % fixe, ton +8 % ou l'objectif adapté.</small></span></summary><div class="foldbody">`+cp+`</div></details>`;
 h+=`<div class="card"><div class="t">Quand acheter : on n'achète pas les plus hauts</div><div class="sub">On n'achète pas les plus hauts. Une action verte du radar n'est « À acheter » que si son cours n'est pas trop haut : « trop haut » = cours à 95 % ou plus de son plus haut 52 semaines, ou cours plus de 10 % au-dessus de sa moyenne 50 jours (clôtures journalières en euros, environ 1 an). Sinon elle passe dans « Attendre un repli », avec le prix « acheter en dessous de » = le plus bas entre 95 % du plus haut 52 semaines et 105 % de la moyenne 50 jours. Ce filtre ne change ni le score, ni le choix des 5 vertes, ni le plafond par secteur : il dit seulement quand entrer. Même règle pour « Renforcer » dans ton portefeuille. Le signal d'achat du CW8 ne change pas. Bilan du radar et test des règles : un nouveau choix n'y entre que s'il est « À acheter » ce jour-là. Papier, information seulement.</div></div>`;
 if(m.etf)h+=`<div class="card"><div class="t">ETF : un seul, le CW8</div><div class="sub">${esc(m.etf)}</div></div>`;
 if(m.sell)h+=`<div class="card"><div class="t">Vendre ou garder (règles des grands investisseurs)</div><div class="sub">${esc(m.sell)}</div></div>`;
 h+=`<div class="card"><div class="t">Les rôles (pour les actions)</div>${Object.keys(RS).map(k=>m[k]?`<div class="role">•<div><b>${RS[k]}</b> : ${esc(m[k])}</div></div>`:"").join("")}<div class="role">•<div><b>Décision</b> : ${esc(m.decision)}</div></div></div>`;
 h+=`<div class="card"><div class="t">Sources du jour</div>${Object.entries(d.sources).map(([k,v])=>`<div class="role">${dot(v==="ok"?"green":v==="partiel"?"orange":"red")}<div>${esc(k)} : ${esc(v)}${d.source_errors[k]?` <span class="sub">(${esc(d.source_errors[k])})</span>`:""}</div></div>`).join("")}<div class="sub">Une source en échec passe en « inconnu » ; le radar ne s'arrête jamais pour ça.</div></div>`;
 h+=`<div class="card"><div class="t">Courtiers</div><div class="sub">ETF : ${esc(d.broker.etf)} · Actions : ${esc(d.broker.stocks)} · Crypto : ${esc(d.broker.crypto)}</div></div><div class="card sub">${esc(d.disclaimer)}</div>`;return h}
let _lastTab="stocks";
document.querySelectorAll("#tabs button,#info-btn").forEach(b=>b.onclick=()=>{
 const tgt=b.dataset.tab;
 const isInfo=b.id==="info-btn";
 const next=(isInfo&&b.classList.contains("on"))?_lastTab:tgt;
 if(!isInfo) _lastTab=next;
 document.querySelectorAll("#tabs button,#info-btn,.tab").forEach(x=>x.classList.remove("on"));
 const btn=document.querySelector('#tabs button[data-tab="'+next+'"]')||document.querySelector('#info-btn[data-tab="'+next+'"]');
 if(btn)btn.classList.add("on");
 const sec=document.getElementById(next);if(sec)sec.classList.add("on");
 const hh=document.getElementById("hero");if(hh)hh.classList.toggle("off",!["stocks","portfolio"].includes(next));
 window.scrollTo(0,0)});
fetch("data/radar.json?t="+Date.now(),{cache:"no-store"}).then(r=>r.json()).then(d=>{
 document.getElementById("updated").textContent="MAJ "+new Date(d.updated_at).toLocaleString("fr-FR",{timeZone:"Europe/Paris",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}).replace(",","")+"";
 document.getElementById("etf").innerHTML=etf(d);document.getElementById("crypto").innerHTML=crypto(d);document.getElementById("stocks").innerHTML=stocks(d);document.getElementById("method").innerHTML=method(d);
RADAR=d;try{tape(d);renderHero()}catch(e){console.error(e)}
}).catch(e=>{document.getElementById("updated").textContent="Données indisponibles ("+e+")"});
if("serviceWorker" in navigator){navigator.serviceWorker.register("sw.js").catch(()=>{})}

// Test des règles de vente (papier) : A « +20 % fixe » vs B « Ta règle +8 % » vs C « Objectif adapté », mêmes actions que le Bilan du radar.
const eurS=v=>v==null?"—":(v>0?"+":v<0?"−":"")+Number(Math.abs(v)).toLocaleString("fr-FR",{minimumFractionDigits:2,maximumFractionDigits:2})+" €";
const dfr=s=>{if(!s)return "—";const [y,m,d]=String(s).slice(0,10).split("-");return `${d}/${m}/${y}`};
function cmpCard(k,t,title,sub){t=t||{};
 return `<div class="cmpcard ${k}"><div class="t">${title}</div><div class="sub">${sub}</div>
 <div class="cmpbig ${pcCls(t.gain_eur)}">${eurS(t.gain_eur)}</div><div class="sub">gain brut ${_frp(t.gain_pct)}</div>
 <div class="cmprow"><span>Net après frais et impôt</span><b class="${pcCls(t.net_gain_eur)}">${eurS(t.net_gain_eur)} (${_frp(t.net_gain_pct)})</b></div>
 <div class="cmprow"><span>Investi</span><b>${eur2(t.invested_eur)}</b></div>
 <div class="cmprow"><span>Valeur actuelle</span><b>${eur2(t.value_eur)}</b></div>
 <div class="cmprow"><span>Frais (1 €/ordre)</span><b>${eur2(t.fees_eur)}</b></div>
 <div class="cmprow"><span>Impôt 30 % (gains réalisés)</span><b>${eur2(t.tax_eur)}</b></div>
 <div class="cmprow"><span>Ventes</span><b>${t.n_sales??"—"}</b></div>
 <div class="cmprow"><span>Encore ouvertes</span><b>${t.n_open??"—"}</b></div></div>`}
function _frp(v){return v==null?"—":(v>0?"+":v<0?"−":"")+fmt(Math.abs(v),1)+" %"}
function stPill(r){if(!r)return "—";const c=r.status==="vendue"?"sold":r.status==="vendue 1/3"?"part":"open";
 const rg=r.n_sales?`<br><span class="sub">gain réalisé ${eurS(r.realized_gain_eur)}</span>`:"";
 return `<span class="st ${c}">${esc(r.status)}</span>${rg}`}
function comparatif(c){if(!c||!(c.picks||[]).length)return "";
 const T=c.totals||{},V=c.verdict_dates||{},R=c.rules||{};
 let h=`<h2>Test des règles de vente (papier)</h2><div class="card">
 <div class="flag">📝 ${esc(c.paper_note||"Ce n'est pas de l'argent réel.")}</div>
 <div class="sub" style="margin-top:6px">On compare trois façons de vendre, sur les mêmes actions que le Bilan du radar, avec 100 € par action dans chaque règle. On regarde une fois par jour le cours de clôture.</div>
 <div class="cmpgrid" style="margin-top:10px">${cmpCard("A",T.A,"A · +20 % fixe","Garder ; vendre 1/3 à +20 % pour toutes les actions ; tout vendre si le radar dit « Tout vendre »")}${cmpCard("B",T.B,"B · Ta règle +8 %","Tout vendre à +8 % ; tout vendre aussi si le radar dit « Tout vendre »")}${cmpCard("C",T.C,"C · Objectif adapté","Vendre 1/3 quand l'action atteint SON objectif (selon sa volatilité, 6 à 30 %) ; tout vendre si le radar dit « Tout vendre »")}</div>
 <div class="cmpref">📌 Référence CW8 (même argent, mêmes dates, gardé) : <b class="${pcCls((T.CW8||{}).gain_eur)}">${eurS((T.CW8||{}).gain_eur)}</b> brut (${_frp((T.CW8||{}).gain_pct)}) · net après frais <b class="${pcCls((T.CW8||{}).net_gain_eur)}">${eurS((T.CW8||{}).net_gain_eur)}</b></div>
 <div class="reason"><b>⏳ Verdict dans 3 mois (vers le ${dfr(V["3m"])})</b> <span class="sub">· 1 mois d'historique à partir du ${dfr(V["1m"])}</span></div>
 <div class="sub">Clôture utilisée : ${dfr(c.as_of_close)}</div></div>`;
 h+=`<div class="card"><div class="t">Action par action</div><div class="tblwrap"><table class="cmp"><thead><tr><th>Action</th><th>Entrée</th><th>Depuis</th><th>Objectif</th><th>A · +20 %</th><th>B · +8 %</th><th>C · adapté</th></tr></thead><tbody>`;
 for(const p of c.picks){
  h+=`<tr><td><b>${esc(p.ticker)}</b><br><span class="sub">${esc((p.name||"").replace(/[,\s]+(Corp\.?|Corporation|Ltd\.?|Limited|Inc\.?|plc|S\.A\.|SE|AG|NV)(\s.*)?$/i,""))}</span></td>
  <td>${dfr(p.first_date)}<br><span class="sub">${eur2(p.entry_price_eur)}</span></td>
  <td class="${pcCls(p.pct_vs_entry)}">${_frp(p.pct_vs_entry)}</td>
  <td>${p.adapted_target_pct==null?"—":"+"+fmt(p.adapted_target_pct,0)+" %"}${p.target_price_eur!=null?`<br><span class="sub">${eur2(p.target_price_eur)}</span>`:""}</td><td>${stPill(p.A)}</td><td>${stPill(p.B)}</td><td>${stPill(p.C)}</td></tr>`}
 h+=`</tbody></table></div>`;
 const sold=[];
 for(const p of c.picks){for(const k of ["A","B","C"]){for(const s of ((p[k]||{}).sales||[])){sold.push(`${esc(p.ticker)} (${k}) : ${esc(s.reason)} le ${dfr(s.date)}, clôture ${_frp(s.pct_vs_entry)} vs entrée`)}}}
 h+=sold.length?`<div class="sub" style="margin-top:6px">Ventes simulées : ${sold.join(" · ")}</div>`:`<div class="sub" style="margin-top:6px">Aucune vente simulée pour l'instant.</div>`;
 const tv=[...new Set(c.picks.filter(p=>p.radar_sell_today&&p.radar_sell_today.sell_all).map(p=>p.ticker))];
 const unk=c.picks.filter(p=>!(p.radar_sell_today&&p.radar_sell_today.known)).map(p=>p.ticker);
 h+=`<div class="sub" style="margin-top:4px">Verdict « Tout vendre » du radar aujourd'hui : ${tv.length?tv.join(", "):"aucune action"}.${unk.length?` Non vérifiable aujourd'hui : ${unk.join(", ")}.`:""}</div></div>`;
 h+=`<div class="card"><details><summary class="t">Comment ça marche</summary>
 <div class="role">•<div><b>A</b> : ${esc(R.A||"")}</div></div><div class="role">•<div><b>B</b> : ${esc(R.B||"")}</div></div><div class="role">•<div><b>C</b> : ${esc(R.C||"")}</div></div>
 <div class="role">•<div>${esc(R.common||"")}</div></div><div class="role">•<div>${esc(R.cw8||"")}</div></div>
 <div class="sub" style="margin-top:6px">Si le cours dépasse le seuil entre deux clôtures, on vend au cours de clôture du jour (pas pile au seuil). Papier, information seulement : ce n'est pas un conseil en investissement.</div></details></div>`;
 return h}

// ---- bandeau de cours (actions du radar, variation de la dernière séance) et carte « solde » du haut de page
let RADAR=null;
function tape(d){const el=document.getElementById("tape");if(!el)return;
 const chg=a=>a&&a.length>=2?(a[a.length-1]/a[a.length-2]-1)*100:null;
 const cell=(tk,px,ch)=>`<span><b>${esc(tk)}</b>${px==null?"":fmt(px,2)} ${ch==null?"":`<span class="${ch>=0?"up":"dn"}">${ch>=0?"▲":"▼"}${fmt(Math.abs(ch),2)} %</span>`}</span>`;
 const e=(d.etfs||[]).find(x=>x.show!==false);
 const items=[...(d.stocks&&d.stocks.items||[])].filter(x=>x.spark&&x.spark.length>=2).sort((a,b)=>({green:0,orange:1,red:2}[a.light]??3)-({green:0,orange:1,red:2}[b.light]??3));
 const one=(e?cell("CW8",e.price,chg(e.spark)):"")+items.map(x=>cell(x.ticker,x.price_eur,chg(x.spark))).join("");
 if(!one)return;el.innerHTML=`<div class="tape-in">${one}${one}</div>`;el.hidden=false}
function renderHero(){const el=document.getElementById("hero");if(!el||!RADAR)return;const d=RADAR,P=window.HERO_PF;
 const e=(d.etfs||[]).find(x=>x.show!==false)||{};
 if(P&&P.value_eur!=null){
  // Solde Trade Republic hors Intel : calculé ici à partir de tes achats privés ; l'historique reste dans ce téléphone (localStorage), jamais publié.
  let hist=[];try{hist=JSON.parse(localStorage.getItem("ri_hero_hist")||"[]")}catch(x){}
  const day=new Date().toISOString().slice(0,10);if(hist.length&&hist[hist.length-1][0]===day)hist[hist.length-1][1]=P.value_eur;else hist.push([day,P.value_eur]);
  hist=hist.slice(-120);try{localStorage.setItem("ri_hero_hist",JSON.stringify(hist))}catch(x){}
  const cl=P.pnl_eur>=0?"pos":"neg";
  const sp=hist.length>=2?spark(hist.map(x=>x[1]),{h:54}):spark((e.spark||[]).slice(-66),{h:54});
  el.innerHTML=`<div class="lbl">Solde Trade Republic · hors Intel et crypto</div><div class="fig">${fmt(P.value_eur,2)}<small>€</small></div>
  <div class="chg ${cl}">${eurS(P.pnl_eur)} (${_frp(P.pnl_pct)}) <span class="sub">depuis ton achat</span></div>${sp}
  <div class="hsub">${hist.length>=2?"Courbe : tes visites sur ce téléphone depuis le "+dfr(hist[0][0])+".":"Courbe de référence : CW8 sur ~3 mois. Ta propre courbe se construit à chaque visite."}</div>`;
 }else{
  const n=(d.stocks&&d.stocks.items||[]).filter(x=>x.light==="green").length;
  const ch=e.perf_1m;
  el.innerHTML=`<div class="lbl">Marché · CW8 (ETF monde)</div><div class="fig">${fmt(e.price,2)}<small>€</small></div>
  <div class="chg ${pcCls(ch)}">${ch==null?"":pc(ch)+" sur 1 mois"} <span class="sub">· ${esc(e.signal_label||"")}</span></div>${spark((e.spark||[]).slice(-66),{h:54})}
  <div class="hsub">${n} action${n>1?"s":""} verte${n>1?"s":""} au radar aujourd'hui.</div>
  <button type="button" class="lock" onclick="document.querySelector('[data-tab=portfolio]').click();window.scrollTo(0,0)">🔒 Déverrouille « Portefeuille » pour voir ton solde</button>`}
 el.hidden=false}
