// Radar Invest — « Mon portefeuille » (privé). Données dans Supabase, accessibles seulement avec ton code.
// La clé ci-dessous est la clé PUBLIQUE (publishable) : sans le code, elle ne donne accès à rien.
const PF={url:"https://qhmhoolmzfthgzquouwk.supabase.co",key:"sb_publishable_RNg4xrNz0yw_US0uALJhGA_4uwm7yk3",ck:"ri_pf_code"};
let PFS={code:localStorage.getItem(PF.ck)||"",data:null,uni:null,edit:null,msg:""};
async function pfRpc(fn,body){const r=await fetch(PF.url+"/rest/v1/rpc/"+fn,{method:"POST",headers:{apikey:PF.key,"Content-Type":"application/json"},body:JSON.stringify(body)});
 let d=null;try{d=await r.json()}catch(e){}
 if(!r.ok)throw new Error((d&&d.message)||("erreur "+r.status));if(d&&d.error)throw new Error(d.error);return d}
const eur=(v,d=2)=>v==null?"—":Number(v).toLocaleString("fr-FR",{minimumFractionDigits:d,maximumFractionDigits:d})+" €";
const sgn=v=>v==null?"—":(v>0?"+":"")+fmt(v,1)+" %";
async function pfLoad(){try{PFS.data=await pfRpc("pf_list",{p_code:PFS.code});localStorage.setItem(PF.ck,PFS.code);PFS.msg=""}
 catch(e){PFS.data=null;PFS.msg=e.message==="code invalide"?"Code incorrect.":"Impossible de joindre la base ("+e.message+")."; if(e.message==="code invalide"){localStorage.removeItem(PF.ck);PFS.code=""}}
 pfRender()}
async function pfUni(){if(PFS.uni)return;try{PFS.uni=await (await fetch("data/universe.json?t="+Date.now(),{cache:"no-store"})).json()}catch(e){PFS.uni=[]}
 const dl=document.getElementById("pf-dl");if(dl)dl.innerHTML=PFS.uni.map(u=>`<option value="${esc(u.k==="etf"?u.t:u.s)}">${esc(u.n)} · ${esc(u.z)}</option>`).join("")}
function pfLock(){return `<div class="card"><div class="t">Mon portefeuille (privé)</div><div class="sub">Entre ton code personnel. Il reste mémorisé sur ce téléphone.</div>
 <form onsubmit="event.preventDefault();PFS.code=document.getElementById('pf-code').value.trim().toUpperCase();pfLoad()"><input id="pf-code" class="in" type="password" autocomplete="current-password" placeholder="XXXX-XXXX-XXXX-XXXX"><button class="btn">Déverrouiller</button></form>
 ${PFS.msg?`<div class="sub warnt">${esc(PFS.msg)}</div>`:""}</div>`}
function pfLines(){const v=PFS.data.verdicts,hs=PFS.data.holdings;const byT={};(v&&v.lines||[]).forEach(l=>byT[l.ticker]=l);
 // lignes saisies mais pas encore évaluées
 const agg={};hs.forEach(h=>{const k=h.ticker;const a=agg[k]||(agg[k]={ticker:k,kind:h.kind,name:h.name,q:0,c:0});a.q+=+h.quantity;a.c+=h.quantity*h.price_eur});
 let h="";const t=v&&v.totals;
 if(t)h+=`<div class="summary"><div class="card"><div class="sub">Investi</div><b>${eur(t.cost_eur,0)}</b></div><div class="card"><div class="sub">Valeur</div><b>${eur(t.value_eur,0)}</b></div><div class="card"><div class="sub">± latent</div><b class="${(t.pnl_eur||0)>=0?"pos":"neg"}">${eur(t.pnl_eur,0)} (${sgn(t.pnl_pct)})</b></div></div>`;
 h+=`<div class="sub" style="margin:6px 4px">${v?"Verdicts du "+new Date(PFS.data.verdicts_at).toLocaleString("fr-FR",{timeZone:"Europe/Paris",dateStyle:"short",timeStyle:"short"})+" (heure de Paris), mêmes règles que le radar.":"Pas encore de verdict : le prochain passage est demain vers 8h."}</div>`;
 const keys=[...(v&&v.lines||[]).map(l=>l.ticker).filter(k=>agg[k]),...Object.keys(agg).filter(k=>!byT[k])];
 for(const k of keys){const a=agg[k],l=byT[k];
  const kn=a=>({etf:"ETF",crypto:"Crypto (OKX)",stock:"Action"}[a.kind]||a.kind);
  if(!l){h+=`<div class="card"><div class="row">${dot("unknown")}<div><div class="t">${esc(k)} · ${esc(a.name||"")}</div><div class="sub">${kn(a)} · ${fmt(a.q,4)} × PRU ${eur(a.c/a.q)}</div></div></div><div class="reason">En attente du prochain passage (8h).</div></div>`;continue}
  h+=`<div class="card" onclick="this.classList.toggle('open')"><div class="row">${dot(l.light)}<div><div class="t">${esc(l.ticker)} · ${esc(l.name)}</div><div class="sub">${kn(l)} · ${esc((l.accounts||[]).join(" + "))} · ${fmt(l.quantity,4)} × PRU ${eur(l.pru_eur)}${l.weight_pct!=null?` · ${fmt(l.weight_pct,0)} % du portefeuille`:""}</div></div><div class="right"><div class="big">${eur(l.price_eur)}</div><div class="sub ${(l.pnl_eur||0)>=0?"pos":"neg"}">${eur(l.pnl_eur)} (${sgn(l.pnl_pct)})</div></div></div>
  <div class="reason"><b>${esc(l.verdict)}</b></div><div class="sub">${(l.reasons||[]).map(esc).join("<br>")}</div>
  ${l.roles?roles(l.roles,l.kind==="etf"?R:RS):""}${l.checklist?checklist(l):""}</div>`}
 return h}
function pfForm(){const e=PFS.edit||{};const today=new Date().toISOString().slice(0,10);
 return `<div class="card"><div class="t">${e.id?"Modifier l'achat":"Ajouter un achat"}</div>
 <form id="pf-form" onsubmit="event.preventDefault();pfSave()">
 <label class="lb">Action, ETF ou ETH<input class="in" id="f-t" list="pf-dl" required maxlength="40" value="${esc(e.ticker||"")}" placeholder="ex. ETH, CW8.PA ou NYSE:ASC" oninput="pfGuess()"></label><datalist id="pf-dl"></datalist>
 <div class="g2"><label class="lb">Type<select class="in" id="f-k" onchange="pfKind()"><option value="stock"${e.kind==="stock"?" selected":""}>Action</option><option value="etf"${e.kind==="etf"?" selected":""}>ETF</option><option value="crypto"${e.kind==="crypto"?" selected":""}>Crypto (ETH)</option></select></label>
 <label class="lb">Compte<select class="in" id="f-a"><option value="PEA"${e.account==="PEA"?" selected":""}>PEA</option><option value="CTO"${e.account==="CTO"?" selected":""}>Compte-titres</option><option value="OKX"${e.account==="OKX"?" selected":""}>OKX</option></select></label></div>
 <div class="g2"><label class="lb">Quantité<input class="in" id="f-q" type="number" step="any" min="0" inputmode="decimal" required value="${e.quantity??""}"></label>
 <label class="lb">Prix payé par unité (€)<input class="in" id="f-p" type="number" step="any" min="0" inputmode="decimal" required value="${e.price_eur??""}"></label></div>
 <label class="lb">Date d'achat<input class="in" id="f-d" type="date" required value="${esc(e.bought_on||today)}"></label>
 <label class="lb">Note (facultatif)<input class="in" id="f-n" maxlength="200" value="${esc(e.note||"")}"></label>
 <button class="btn">${e.id?"Enregistrer":"Ajouter"}</button>${e.id?` <button type="button" class="btn ghost" onclick="PFS.edit=null;pfRender()">Annuler</button>`:""}</form>
 <div class="sub">Plusieurs achats du même titre sont regroupés (PRU = prix moyen pondéré). Pour une action US payée en dollars, mets le prix converti en euros affiché par Trade Republic. ETH staké en BETH sur OKX : saisis ETH ou BETH (1 BETH = 1 ETH), compte OKX, prix payé en €.</div></div>`}
function pfKind(){if(document.getElementById("f-k").value==="crypto"){document.getElementById("f-a").value="OKX";const t=document.getElementById("f-t");if(!t.value)t.value="ETH"}}
function pfGuess(){const v=document.getElementById("f-t").value.trim().toUpperCase();
 if(v==="ETH"||v==="BETH"){document.getElementById("f-k").value="crypto";document.getElementById("f-a").value="OKX";if(v==="BETH")document.getElementById("f-t").value="ETH";return}
 const u=(PFS.uni||[]).find(x=>(x.k==="etf"?x.t:x.s).toUpperCase()===v);
 if(u){document.getElementById("f-k").value=u.k;document.getElementById("f-a").value=u.k==="etf"?"PEA":u.k==="crypto"?"OKX":"CTO"}}
async function pfSave(){const g=id=>document.getElementById(id).value;const u=(PFS.uni||[]).find(x=>(x.k==="etf"?x.t:x.s).toUpperCase()===g("f-t").trim().toUpperCase());
 try{await pfRpc("pf_upsert",{p_code:PFS.code,p_id:PFS.edit&&PFS.edit.id||null,p_ticker:g("f-t"),p_name:u?u.n:(PFS.edit&&PFS.edit.name)||null,p_kind:g("f-k"),p_account:g("f-a"),
  p_quantity:+g("f-q"),p_price_eur:+g("f-p"),p_bought_on:g("f-d"),p_note:g("f-n")||null});PFS.edit=null;await pfLoad()}catch(e){alert("Échec : "+e.message)}}
async function pfDel(id){if(!confirm("Supprimer cet achat ?"))return;try{await pfRpc("pf_delete",{p_code:PFS.code,p_id:id});await pfLoad()}catch(e){alert("Échec : "+e.message)}}
function pfEdit(id){PFS.edit=PFS.data.holdings.find(h=>h.id===id);pfRender();document.getElementById("pf-form").scrollIntoView({behavior:"smooth"})}
function pfBuys(){const hs=PFS.data.holdings;if(!hs.length)return "";return `<div class="card"><div class="t">Mes achats</div>${hs.map(h=>`<div class="role"><div style="flex:1"><b>${esc(h.ticker)}</b> · ${fmt(h.quantity,4)} × ${eur(h.price_eur)} · ${new Date(h.bought_on).toLocaleDateString("fr-FR")} · ${esc(h.account)}${h.note?` <span class="sub">(${esc(h.note)})</span>`:""}</div><button class="btn sm ghost" onclick="pfEdit(${h.id})">Modifier</button><button class="btn sm ghost" onclick="pfDel(${h.id})">Supprimer</button></div>`).join("")}</div>`}
function pfRender(){const el=document.getElementById("portfolio");if(!el)return;
 if(!PFS.data){el.innerHTML=pfLock();return}
 el.innerHTML=pfLines()+pfForm()+pfBuys()+`<div class="card sub">Verdicts ETF (CW8) : 🟢 Acheter ou ⏰ rattrapage = renforcer (achat groupé 40-50 €) ; 🟠 Attendre = conserver sans renforcer ; 🔴 krach = attention, pas de renfort. Verdicts actions : 🟢 renforcer = toutes les règles du radar (et ≤ 20 % du portefeuille) ; 🟠 conserver ; 🔴 attention = veto, tendance cassée ou fondamentaux qui se dégradent. ETH : suit le radar long terme (feu A) — 🟢 renforcer en 3 tranches (maintenant, +7 j, +14 j) ; 🟠 conserver, achat mensuel normal seulement ; 🔴 attention, pas de renfort (feu rouge ou veto de choc). L'ETH n'est pas soumis à la limite de 20 %, mais son poids s'affiche. Plan : le garder jusqu'à son plus haut historique. Papier : aucun ordre n'est passé. <a href="#" onclick="event.preventDefault();localStorage.removeItem(PF.ck);PFS={code:'',data:null,uni:PFS.uni,edit:null,msg:'Code oublié sur ce téléphone.'};pfRender()">Oublier le code sur ce téléphone</a></div>`;
 pfUni().then(()=>{const dl=document.getElementById("pf-dl");if(dl&&!dl.children.length&&PFS.uni)dl.innerHTML=PFS.uni.map(u=>`<option value="${esc(u.k==="etf"?u.t:u.s)}">${esc(u.n)} · ${esc(u.z)}</option>`).join("")})}
function pfInit(){if(PFS.code)pfLoad();else pfRender()}
