// Radar Invest — « Mon portefeuille » (privé). Données dans Supabase, accessibles seulement avec ton code.
// La clé ci-dessous est la clé PUBLIQUE (publishable) : sans le code, elle ne donne accès à rien.
const PF={url:"https://qhmhoolmzfthgzquouwk.supabase.co",key:"sb_publishable_RNg4xrNz0yw_US0uALJhGA_4uwm7yk3",ck:"ri_pf_code"};
let PFS={code:localStorage.getItem(PF.ck)||"",data:null,uni:null,radar:null,edit:null,msg:""};
async function pfRpc(fn,body){const r=await fetch(PF.url+"/rest/v1/rpc/"+fn,{method:"POST",headers:{apikey:PF.key,"Content-Type":"application/json"},body:JSON.stringify(body)});
 let d=null;try{d=await r.json()}catch(e){}
 if(!r.ok)throw new Error((d&&d.message)||("erreur "+r.status));if(d&&d.error)throw new Error(d.error);return d}
const eur=(v,d=2)=>v==null?"—":Number(v).toLocaleString("fr-FR",{minimumFractionDigits:d,maximumFractionDigits:d})+" €";
const sgn=v=>v==null?"—":(v>0?"+":"")+fmt(v,1)+" %";
async function pfRadar(){if(PFS.radar)return PFS.radar;try{PFS.radar=await (await fetch("data/radar.json?t="+Date.now(),{cache:"no-store"})).json()}catch(e){PFS.radar={}}return PFS.radar}
function pfSpot(tk,kind){const r=PFS.radar||{};tk=(tk||"").trim().toUpperCase();
 if(kind==="crypto"||tk==="ETH"||tk==="BETH")return (r.crypto&&r.crypto.eth_eur)||null;
 const e=(r.etfs||[]).find(x=>(x.ticker||"").toUpperCase()===tk||(x.ticker||"").toUpperCase().split(".")[0]===tk.split(".")[0]);
 if(e&&e.price!=null)return e.price;
 const s=((r.stocks&&r.stocks.items)||[]).find(x=>(x.ticker||"").toUpperCase()===tk.split(":").pop());
 if(s)return s.price_eur!=null?s.price_eur:s.price;
 const l=(((PFS.data||{}).verdicts||{}).lines||[]).find(x=>(x.ticker||"").toUpperCase()===tk);
 return l&&l.price_eur}
async function pfLoad(){try{PFS.data=await pfRpc("pf_list",{p_code:PFS.code});localStorage.setItem(PF.ck,PFS.code);PFS.msg=""}
 catch(e){PFS.data=null;PFS.msg=e.message==="code invalide"?"Code incorrect.":"Impossible de joindre la base ("+e.message+")."; if(e.message==="code invalide"){localStorage.removeItem(PF.ck);PFS.code=""}}
 pfRender()}
async function pfUni(){if(PFS.uni)return;try{PFS.uni=await (await fetch("data/universe.json?t="+Date.now(),{cache:"no-store"})).json()}catch(e){PFS.uni=[]}
 const dl=document.getElementById("pf-dl");if(dl)dl.innerHTML=PFS.uni.map(u=>`<option value="${esc(u.k==="etf"?u.t:u.s)}">${esc(u.n)} · ${esc(u.z)}</option>`).join("")}
function pfLock(){return `<div class="card"><div class="t">Mon portefeuille (privé)</div><div class="sub">Entre ton code personnel. Il reste mémorisé sur ce téléphone.</div>
 <form onsubmit="event.preventDefault();PFS.code=document.getElementById('pf-code').value.trim().toUpperCase();pfLoad()"><input id="pf-code" class="in" type="password" autocomplete="current-password" placeholder="XXXX-XXXX-XXXX-XXXX"><button class="btn">Déverrouiller</button></form>
 ${PFS.msg?`<div class="sub warnt">${esc(PFS.msg)}</div>`:""}</div>`}
function pfSell(s){if(!s)return "";
 const lim=s.limit_eur!=null?eur(s.limit_eur):(s.limit!=null?fmt(s.limit,2)+" "+(s.currency||""):null);
 const frac=s.fraction_label?` · vendre ${esc(s.fraction_label)}`:"";
 let h=`<div class="reason"><b>Vente : ${esc(s.label)}</b>${frac}${lim?` · ordre limite vers ${lim}`:""}</div>`;
 h+=`<div class="sub">${(s.reasons||[]).map(x=>esc((x.text||x)+(x.investor?` (${x.investor})`:""))).join("<br>")}</div>`;
 if(s.rebuy_text||s.rebuy_eur!=null)h+=`<div class="sub">${esc(s.rebuy_text||("Zone de rachat : "+eur(s.rebuy_eur)))}</div>`;
 if(s.tax_note&&s.action&&s.action!=="hold")h+=`<div class="sub">${esc(s.tax_note)}</div>`;
 return h}
function pfPros(p){if(!p)return "";
 let h=`<div class="roles pros"><div class="grp">Ce qu'en disent les pros</div>`;
 (p.analysts||[]).forEach(a=>{h+=`<div class="role">•<div>${esc(a.text)}${a.url?` <a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.source||"source")}</a>`:a.source?` <span class="sub">(${esc(a.source)})</span>`:""}</div></div>`});
 if(p.blackrock){const b=p.blackrock;h+=`<div class="role">•<div>${esc(b.text||"")}${b.url?` <a href="${esc(b.url)}" target="_blank" rel="noopener">${esc(b.source||"BlackRock")}</a>`:""}</div></div>`}
 (p.news||[]).slice(0,4).forEach(n=>{h+=`<div class="role">•<div>${n.url?`<a href="${esc(n.url)}" target="_blank" rel="noopener">${esc(n.title)}</a>`:esc(n.title)} <span class="sub">(${esc(n.source||"news")})</span></div></div>`});
 (p.forum||[]).forEach(f=>{h+=`<div class="role">•<div>${esc(f.text)}${f.url?` <a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.source||"forum")}</a>`:""}</div></div>`});
 if(p.links&&p.links.length)h+=`<div class="sub" style="margin-top:6px">${p.links.map(l=>`<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join(" · ")}</div>`;
 return h+"</div>"}
function pfTot(rows){
 const t={cost_eur:0,value_eur:null,pnl_eur:null,pnl_pct:null};let kc=0,tv=0,known=0;
 for(const x of rows){const c=+(x.cost||0);t.cost_eur+=c;if(x.value!=null&&isFinite(x.value)){tv+=+x.value;kc+=c;known++}}
 if(known){t.value_eur=tv+(t.cost_eur-kc);t.pnl_eur=tv-kc;t.pnl_pct=kc?(tv/kc-1)*100:null}
 return t}
function pfRowVal(a,l){
 const cost=(l&&l.cost_eur!=null)?+l.cost_eur:(a?+a.c:0);
 if(l&&l.value_eur!=null)return {cost,value:+l.value_eur};
 const spot=a?pfSpot(a.ticker,a.kind):null;
 if(spot!=null&&a&&a.q)return {cost,value:spot*a.q};
 return {cost,value:null}}
function pfSummary(t,title){
 if(!t)return "";
 const head=title?`<div class="grp pf-sec">${esc(title)}</div>`:"";
 const cls=t.pnl_eur==null?"":(t.pnl_eur>=0?"pos":"neg");
 return head+`<div class="summary"><div class="card"><div class="sub">Investi</div><b>${eur(t.cost_eur,0)}</b></div><div class="card"><div class="sub">Valeur</div><b>${eur(t.value_eur,0)}</b></div><div class="card"><div class="sub">Gain ou perte</div><b class="${cls}">${eur(t.pnl_eur,0)} (${sgn(t.pnl_pct)})</b></div></div>`}
function pfKn(a){return {etf:"ETF",crypto:"Crypto (OKX)",stock:"Action"}[a.kind]||a.kind}
function pfTgt(k,a,l){const PRU=l&&l.pru_eur!=null?+l.pru_eur:(a&&a.q?a.c/a.q:null);
 let t=l&&l.target;
 if(!t||t.pct==null){const r=PFS.radar||{};const tk=String(k||"").toUpperCase();
  const e=(r.etfs||[]).find(x=>(x.ticker||"").toUpperCase()===tk||(x.ticker||"").toUpperCase().split(".")[0]===tk.split(".")[0]);
  const s=((r.stocks&&r.stocks.items)||[]).find(x=>(x.ticker||"").toUpperCase()===tk.split(":").pop());
  t=(e&&e.adapted_target)||(s&&s.adapted_target)||null}
 if(!t||t.pct==null||!PRU)return "";
 const note=pfIsIntel(k,a,l)?"Intel : bloqué jusqu'en mars 2027, pas de vente possible avant":"calculé depuis ton PRU";
 return tgtHtml({pct:t.pct,vol_pct:t.vol_pct,months:t.months},{price:PRU*(1+t.pct/100),note:note,prog:(l&&l.pnl_pct!=null)?l.pnl_pct:null})}
function pfCard(k,a,l){
 if(!l)return `<div class="card"><div class="row">${mono(k)}<div><div class="t">${esc(k)} · ${esc(a.name||"")}</div><div class="sub">${pfKn(a)} · ${fmt(a.q,4)} × PRU ${eur(a.c/a.q)}</div>${pfTgt(k,a,l)}</div></div><div class="reason">En attente du prochain passage (8h).</div></div>`;
 return `<div class="card" onclick="this.classList.toggle('open')"><div class="row">${mono(l.ticker)}<div><div class="t">${esc(l.ticker)} · ${esc(l.name)}</div><div class="sub">${pfKn(l)} · ${esc((l.accounts||[]).join(" + "))} · ${fmt(l.quantity,4)} × PRU ${eur(l.pru_eur)}${l.weight_pct!=null?` · ${fmt(l.weight_pct,0)} % du portefeuille`:""}${l.sector_family?` · ${esc(l.sector_family)}`:""}</div></div><div class="right"><div class="big">${eur(l.price_eur)}</div>${/Attendre un repli/.test(l.verdict||"")?badge("orange","Attendre un repli"):badge(l.light,{green:"Renforcer",orange:"Conserver",red:"Attention",partial:"Vendre 1/3"}[(l.sell&&l.sell.action==="partial")?"partial":l.light]||l.light)}<div class="sub ${(l.pnl_eur||0)>=0?"pos":"neg"}">${eur(l.pnl_eur)} (${sgn(l.pnl_pct)})</div></div></div>
  ${l.kind!=="crypto"&&typeof isinHtml==="function"?isinHtml(l.isin,true):""}${l.kind!=="crypto"?pfTgt(k,a,l):""}
  ${l.kind==="stock"&&typeof U_pfRangeBar==="function"?U_pfRangeBar(l.pru_eur,l.price_eur,l.target,false):""}
  ${l.earnings&&typeof U_earningsChip==="function"?'<div style="margin-top:6px">'+U_earningsChip(l.earnings,false)+'</div>':""}
  ${l.news&&l.news.length&&typeof U_newsBlock==="function"?U_newsBlock(l.news,false):""}
  <div class="reason"><b>Achat : ${esc(l.verdict)}</b></div><div class="sub">${(l.reasons||[]).map(esc).join("<br>")}</div>
  ${pfSell(l.sell)}
  ${l.roles?roles(l.roles,l.kind==="etf"?R:RS):""}${l.checklist?checklist(l):""}${pfPros(l.pros)}</div>`}
function pfSectors(sc){if(!sc||!(sc.families||[]).length)return "";
 let h=`<div class="card"><div class="t">Secteurs de ton bloc Trade Republic</div>`;
 for(const f of sc.families){const pct=f.pct==null?0:Math.max(0,Math.min(100,f.pct));
  h+=`<div class="secrow"><div class="row"><div>${esc(f.family)} <span class="sub">(${esc((f.tickers||[]).join(", "))})</span></div><div class="right"><b class="${f.over_cap?"warnt":""}">${f.pct==null?"—":fmt(f.pct,0)+" %"}</b></div></div><div class="secbar ${f.over_cap?"over":""}${f.diversified?" div":""}"><i style="width:${pct}%"></i></div></div>`}
 for(const w of sc.warnings||[])h+=`<div class="reason warnt">${esc(w)}</div>`;
 const g=sc.screener_greens||[];
 if(g.length){h+=`<div class="grp">Vertes du radar aujourd'hui</div>`+g.map(x=>`<div class="role"><span>${x.flag?"⚠️":"🟢"}</span><div><b>${esc(x.ticker)}</b> ${esc(x.name||"")} <span class="sub">· ${esc(x.sector_family||"")}</span>${x.isin&&typeof isinHtml==="function"?`<br>${isinHtml(x.isin,false)}`:""}${x.flag?`<br><span class="flag">${esc(x.flag)}${x.sector_pct!=null?` (${fmt(x.sector_pct,0)} %)`:""}</span>`:""}</div></div>`).join("")}
 h+=`<div class="sub" style="margin-top:8px">${esc(sc.note||"")}</div></div>`;
 return h}
function pfIsIntel(k,a,l){const tk=String((a&&a.ticker)||(l&&l.ticker)||k||"").toUpperCase().split(":").pop().split(".")[0];
 const nm=String((a&&a.name)||"")+" "+String((l&&l.name)||"");
 return tk==="INTC"||/\bintel\b/i.test(nm)}
function pfLines(){const v=PFS.data.verdicts,hs=PFS.data.holdings;const byT={};(v&&v.lines||[]).forEach(l=>byT[l.ticker]=l);
 const agg={};hs.forEach(h=>{const k=h.ticker;const a=agg[k]||(agg[k]={ticker:k,kind:h.kind,name:h.name,q:0,c:0});a.q+=+h.quantity;a.c+=h.quantity*h.price_eur});
 const keys=[...(v&&v.lines||[]).map(l=>l.ticker).filter(k=>agg[k]),...Object.keys(agg).filter(k=>!byT[k])];
 const secs=[{title:"Crypto (OKX)",ok:k=>agg[k]&&agg[k].kind==="crypto"},{title:"Actions + ETF (Trade Republic)",ok:k=>agg[k]&&(agg[k].kind==="stock"||agg[k].kind==="etf")}];
 // En-tête : solde Trade Republic (actions + ETF) hors Intel (cadeau, bloqué jusqu’en mars 2027) et hors crypto (OKX).
 const headKeys=keys.filter(k=>secs[1].ok(k)&&!pfIsIntel(k,agg[k],byT[k]));
 const HT=pfTot(headKeys.map(k=>pfRowVal(agg[k],byT[k])));window.HERO_PF=HT;if(window.renderHero)setTimeout(renderHero,0);
 let h=pfSummary(HT,"Solde Trade Republic (hors Intel et hors crypto)");
 h+='<div class="sub" style="margin:6px 4px">Valeur actuelle de tes actions et ETF sur Trade Republic, hors Intel (cadeau, bloqué jusqu’en mars 2027) et hors crypto (OKX). Intel et la crypto restent affichés plus bas.</div>';
 h+=`<div class="sub" style="margin:6px 4px">${v?"Verdicts du "+new Date(PFS.data.verdicts_at||v.updated_at).toLocaleString("fr-FR",{timeZone:"Europe/Paris",dateStyle:"short",timeStyle:"short"})+" (heure de Paris), mêmes règles que le radar.":"Pas encore de verdict : le prochain passage est demain vers 8h."}</div>`;
 for(const s of secs){const ks=keys.filter(s.ok);if(!ks.length)continue;h+=pfSummary(pfTot(ks.map(k=>pfRowVal(agg[k],byT[k]))),s.title);if(s.title.indexOf("Trade Republic")>=0)h+=pfSectors(v&&v.sector_cap);for(const k of ks)h+=pfCard(k,agg[k],byT[k])}
 return h}
function pfForm(){const e=PFS.edit||{};const today=new Date().toISOString().slice(0,10);
 const total=e.id&&e.quantity&&e.price_eur!=null?(Number(e.quantity)*Number(e.price_eur)):"";
 return `<div class="card"><div class="t">${e.id?"Modifier l'achat":"Ajouter un achat"}</div>
 <form id="pf-form" onsubmit="event.preventDefault();pfSave()">
 <label class="lb">Action, ETF ou ETH<input class="in" id="f-t" list="pf-dl" required maxlength="40" value="${esc(e.ticker||"")}" placeholder="ex. ETH, CW8.PA ou NYSE:ASC" oninput="pfGuess();pfPru()"></label><datalist id="pf-dl"></datalist>
 <div class="g2"><label class="lb">Type<select class="in" id="f-k" onchange="pfKind();pfPru()"><option value="stock"${e.kind==="stock"?" selected":""}>Action</option><option value="etf"${e.kind==="etf"?" selected":""}>ETF</option><option value="crypto"${e.kind==="crypto"?" selected":""}>Crypto (ETH)</option></select></label>
 <label class="lb">Compte<select class="in" id="f-a"><option value="PEA"${e.account==="PEA"?" selected":""}>PEA</option><option value="CTO"${e.account==="CTO"?" selected":""}>Compte-titres</option><option value="OKX"${e.account==="OKX"?" selected":""}>OKX</option></select></label></div>
 <div class="g2"><label class="lb">Quantité<input class="in" id="f-q" type="number" step="any" min="0" inputmode="decimal" required value="${e.quantity??""}" oninput="pfPru()"></label>
 <label class="lb">Montant total payé (€, frais compris)<input class="in" id="f-total" type="number" step="any" min="0" inputmode="decimal" required value="${total}" oninput="pfPru()"></label></div>
 <div id="f-pru" class="sub" style="margin-top:8px">Le prix unitaire (PRU de cet achat) s'affichera ici.</div>
 <div id="f-warn" class="sub warnt" style="display:none"></div>
 <label class="lb">Date d'achat<input class="in" id="f-d" type="date" required value="${esc(e.bought_on||today)}"></label>
 <label class="lb">Note (facultatif)<input class="in" id="f-n" maxlength="200" value="${esc(e.note||"")}"></label>
 <button class="btn">${e.id?"Enregistrer":"Ajouter"}</button>${e.id?` <button type="button" class="btn ghost" onclick="PFS.edit=null;pfRender()">Annuler</button>`:""}</form>
 <div class="sub">Indique le montant total débité (frais compris) et la quantité : le prix unitaire est calculé tout seul. Plusieurs achats du même titre sont regroupés (PRU = prix moyen pondéré). Pour une action US, prends le total en euros affiché par Trade Republic. ETH staké en BETH sur OKX : saisis ETH ou BETH (1 BETH = 1 ETH), compte OKX, montant total payé en €</div></div>`}
function pfKind(){if(document.getElementById("f-k").value==="crypto"){document.getElementById("f-a").value="OKX";const t=document.getElementById("f-t");if(!t.value)t.value="ETH"}}
function pfGuess(){const v=document.getElementById("f-t").value.trim().toUpperCase();
 if(v==="ETH"||v==="BETH"){document.getElementById("f-k").value="crypto";document.getElementById("f-a").value="OKX";if(v==="BETH")document.getElementById("f-t").value="ETH";pfPru();return}
 const u=(PFS.uni||[]).find(x=>(x.k==="etf"?x.t:x.s).toUpperCase()===v);
 if(u){document.getElementById("f-k").value=u.k;document.getElementById("f-a").value=u.k==="etf"?"PEA":u.k==="crypto"?"OKX":"CTO"}
 pfPru()}
function pfUnit(){const q=parseFloat(document.getElementById("f-q")&&document.getElementById("f-q").value);const tot=parseFloat(document.getElementById("f-total")&&document.getElementById("f-total").value);
 if(!q||!tot||q<=0||tot<=0||!isFinite(q)||!isFinite(tot))return null;return tot/q}
function pfPru(){const box=document.getElementById("f-pru"),warn=document.getElementById("f-warn");if(!box)return;
 const unit=pfUnit();
 if(unit==null){box.textContent="Le prix unitaire (PRU de cet achat) s'affichera ici.";if(warn){warn.style.display="none";warn.textContent=""}return}
 const tk=(document.getElementById("f-t").value||"").trim().toUpperCase();
 const kind=document.getElementById("f-k").value;
 const spot=pfSpot(tk,kind);
 box.innerHTML="Prix unitaire de cet achat (PRU) : <b>"+eur(unit,4)+"</b>"+(spot!=null?` · cours actuel environ ${eur(spot,2)}`:"");
 if(warn){
  if(spot!=null&&spot>0&&Math.abs(unit/spot-1)>0.5){
   warn.style.display="block";
   warn.textContent="Attention : ce prix unitaire est très loin du cours actuel (écart de plus de 50 %). Tu as peut-être mis le montant total à la place de la quantité, ou l'inverse. Vérifie avant d'enregistrer.";
  }else{warn.style.display="none";warn.textContent=""}
 }
}
async function pfSave(){const g=id=>document.getElementById(id).value;const u=(PFS.uni||[]).find(x=>(x.k==="etf"?x.t:x.s).toUpperCase()===g("f-t").trim().toUpperCase());
 const unit=pfUnit();if(unit==null||unit<=0){alert("Indique une quantité et le montant total payé (frais compris).");return}
 const warn=document.getElementById("f-warn");
 if(warn&&warn.textContent&&!confirm(warn.textContent+"\n\nEnregistrer quand même ?"))return;
 try{await pfRpc("pf_upsert",{p_code:PFS.code,p_id:PFS.edit&&PFS.edit.id||null,p_ticker:g("f-t"),p_name:u?u.n:(PFS.edit&&PFS.edit.name)||null,p_kind:g("f-k"),p_account:g("f-a"),
  p_quantity:+g("f-q"),p_price_eur:unit,p_bought_on:g("f-d"),p_note:g("f-n")||null});PFS.edit=null;await pfLoad()}catch(e){alert("Échec : "+e.message)}}
async function pfDel(id){if(!confirm("Supprimer cet achat ?"))return;try{await pfRpc("pf_delete",{p_code:PFS.code,p_id:id});await pfLoad()}catch(e){alert("Échec : "+e.message)}}
function pfEdit(id){PFS.edit=PFS.data.holdings.find(h=>h.id===id);pfRender();document.getElementById("pf-form").scrollIntoView({behavior:"smooth"});pfPru()}
function pfBuys(){const hs=PFS.data.holdings;if(!hs.length)return "";
 const groups=[["Crypto (OKX)",h=>h.kind==="crypto"],["Actions + ETF (Trade Republic)",h=>h.kind==="stock"||h.kind==="etf"]];
 const row=h=>`<div class="role"><div style="flex:1"><b>${esc(h.ticker)}</b> · ${fmt(h.quantity,4)} × ${eur(h.price_eur)} · total ${eur(h.quantity*h.price_eur)} · ${new Date(h.bought_on).toLocaleDateString("fr-FR")} · ${esc(h.account)}${h.note?` <span class="sub">(${esc(h.note)})</span>`:""}</div><button class="btn sm ghost" onclick="pfEdit(${h.id})">Modifier</button><button class="btn sm ghost" onclick="pfDel(${h.id})">Supprimer</button></div>`;
 let inner="";for(const [title,ok] of groups){const g=hs.filter(ok);if(!g.length)continue;inner+=`<div class="grp pf-sec">${esc(title)}</div>`+g.map(row).join("")}
 return `<div class="card"><div class="t">Mes achats</div>${inner}</div>`}
function pfRender(){const el=document.getElementById("portfolio");if(!el)return;
 if(!PFS.data){window.HERO_PF=null;if(window.renderHero)setTimeout(renderHero,0);el.innerHTML=pfLock();return}
 el.innerHTML=pfLines()+pfForm()+pfBuys()+`<div class="card sub">Verdicts d'achat : ETF (CW8) 🟢 Acheter ou ⏰ rattrapage = renforcer (achat groupé 40-50 €) ; 🟠 Attendre = conserver sans renforcer ; 🔴 krach = attention, pas de renfort. Actions : 🟢 renforcer seulement si les règles du radar sont au vert et que la ligne pèse ≤ 20 % ; sinon 🟠 conserver ou 🔴 attention. ETH : 🟢 renforcer en 3 tranches ; 🟠 achat mensuel normal seulement ; 🔴 pas de renfort.<br><br>Verdicts de vente (actions) : 🟠 Garder, 🟡 Vendre une partie (1/3) quand le gain atteint l'objectif adapté de chaque titre (affiché sur sa ligne : sa volatilité sur 3 mois, entre 6 % et 30 %), ou 🔴 Tout vendre — règles d'O'Neil, Lynch, Buffett, Weinstein / Minervini (le nom est indiqué à côté). CW8 et ETH : pas de vente de trading, seulement une vraie alerte (ETH au plus haut historique, selon ton plan). Chaque ordre manuel coûte 1 € chez Trade Republic, et les gains du compte-titres sont taxés à 30 %. Papier : aucun ordre n'est passé. <a href="#" onclick="event.preventDefault();localStorage.removeItem(PF.ck);PFS={code:'',data:null,uni:PFS.uni,radar:PFS.radar,edit:null,msg:'Code oublié sur ce téléphone.'};pfRender()">Oublier le code sur ce téléphone</a></div>`;
 pfUni().then(()=>{const dl=document.getElementById("pf-dl");if(dl&&!dl.children.length&&PFS.uni)dl.innerHTML=PFS.uni.map(u=>`<option value="${esc(u.k==="etf"?u.t:u.s)}">${esc(u.n)} · ${esc(u.z)}</option>`).join("");pfPru()});
 pfRadar().then(()=>pfPru())}
function pfInit(){if(PFS.code){pfRadar();pfLoad()}else pfRender()}
