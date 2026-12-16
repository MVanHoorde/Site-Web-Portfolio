/* ============================================================
   repris de Correcteur/correcteur/web/app.js : l'en-tête et la barre des
   étapes (barre), puis l'étape « 5. Correction » en entier (vueAudit,
   dessinerListe, dessinerPages, boutonsPts, carteQuestion, teteCopie,
   dessinerCorrection, brancherTete, modifier), recopiés tels quels.
   Trois retouches pour la démo, marquées « DÉMO » :
   · api() répond par fauxApi() (faux-serveur.js) au lieu de fetch("/api/…") ;
   · urlVue() rend une page fictive dessinée au lieu de la photo de la copie ;
   · route() ne connaît que l'étape 5 ; les autres étapes ne sont pas dans la démo.
   Les étapes 1 à 4 et 6 (dont « 3. Noms ») ne sont PAS recopiées.
   ============================================================ */
"use strict";
// Correcteur — interface locale. Tout passe par /api avec le jeton de la session.

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = x => (x === null || x === undefined || x === "") ? "—" : String(Math.round(Number(x) * 100) / 100).replace(".", ",");
const main = $("#main");
const S = { eid: null, ev: null };

// DÉMO : en vrai, fetch("/api/" + chemin) vers l'appli du PC (127.0.0.1), avec le jeton de la session.
async function api(chemin, opts = {}) { return await fauxApi(chemin, opts); }
// DÉMO : en vrai, la photo redressée de la page, servie par l'appli, en-tête flouté ou non.
const urlVue = (vid, l, flou = true) => fausseVue(vid, flou);

function toast(msg, erreur = false) {
  const t = document.createElement("div");
  t.className = "toast" + (erreur ? " erreur" : "");
  t.textContent = msg;
  $("#toasts").appendChild(t);
  setTimeout(() => t.remove(), erreur ? 9000 : 3500);
}
const essai = f => async (...a) => { try { return await f(...a); } catch (e) { toast(e.message, true); console.error(e); } };

function modal(html) { $("#modal-corps").innerHTML = html; $("#modal").classList.add("ouvert"); }
$("#modal").addEventListener("click", e => { if (e.target.id === "modal" || e.target.dataset.fermer !== undefined) $("#modal").classList.remove("ouvert"); });
document.addEventListener("keydown", e => { if (e.key === "Escape") $("#modal").classList.remove("ouvert"); });
function zoom(vid, flou = true) {
  modal(`<div class="rangee" style="justify-content:space-between;margin-bottom:.5rem"><span class="doux petit">Échap pour fermer</span><button data-fermer>Fermer</button></div><img src="${urlVue(vid, null, flou)}">`);
}

// ---------------------------------------------------------------- routage
window.addEventListener("hashchange", () => route());
async function route() {
  const p = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  try {
    // DÉMO : une seule évaluation, une seule étape (« 5. Correction »).
    S.eid = DONNEES38.EVAL.id;
    await rafraichirEval();
    const etape = "audit";
    barre(etape);
    const vues = { audit: vueAudit };
    await vues[etape](p[2] === "audit" && p[3] ? decodeURIComponent(p[3]) : null);
  } catch (e) { main.innerHTML = `<div class="carte"><b>Erreur</b> : ${esc(e.message)}</div><p><a href="#/">Retour à l'accueil</a></p>`; }
}
async function rafraichirEval() { S.ev = await api(`eval/${S.eid}`); $("#titre-eval").textContent = S.ev.titre + (S.ev.classe ? " · " + S.ev.classe : ""); }
function barre(etape) {
  const st = S.ev.stats, n = S.ev.grille.GRILLE.length;
  const etapes = [
    ["sujet", "1. Sujet et grille", n ? `${n} critères` : "grille à faire"],
    ["copies", "2. Copies", `${st.copies} copie${st.copies > 1 ? "s" : ""}`],
    ["noms", "3. Noms", `${st.nommees} sur ${st.copies}`],
    ["claude", "4. Claude", `${st.lues} lue${st.lues > 1 ? "s" : ""}`],
    ["audit", "5. Correction", `${st.validees} validée${st.validees > 1 ? "s" : ""}`],
    ["pdf", "6. PDF élèves", `${st.pdf} PDF`],
  ];
  $("#etapes").innerHTML = etapes.map(([k, t, s]) => `<a href="#/e/${S.eid}/${k}" class="${k === etape ? "actif" : ""}">${t}<small>${s}</small></a>`).join("");
}

// ---------------------------------------------------------------- 5. correction (audit)
const AU = { flou: true };
function totalCopie(cc) { let t = 0; for (const g of S.ev.grille.GRILLE) { const r = (cc.res || {})[g.id]; if (r && r.pts !== null && r.pts !== undefined) t += Number(r.pts); } return t; }
function classePts(p, b) { if (p === null || p === undefined) return ""; return p >= b - 1e-9 ? "plein" : (p > 0 ? "partiel" : "zero"); }
function etatCopie(code) {
  const cc = AU.K[code];
  if (!cc || !cc.lu_par_ia && !Object.keys(cc.res || {}).length) return ["○", "non lue"];
  if (cc.valide) return ["✔", "validée"];
  const nb = Object.values(cc.res || {}).filter(r => r.auteur === "ia" && r.st !== "v").length;
  return [nb ? `${nb}🟠` : "◐", "à valider"];
}
async function vueAudit(code) {
  const [C, K, N] = await Promise.all([api(`eval/${S.eid}/copies`), api(`eval/${S.eid}/corrections`), api(`eval/${S.eid}/noms`)]);
  Object.assign(AU, { C, K, N: N.noms, P: new Set(N.pap || []) });
  if (!C.ordre.length) { main.innerHTML = `<p>Pas encore de copie : <a href="#/e/${S.eid}/copies">étape 2</a>.</p>`; return; }
  if (!code || !C.copies[code]) code = C.ordre.find(c => !(K[c] || {}).valide) || C.ordre[0];
  AU.code = code;
  main.innerHTML = `<div class="audit"><nav class="liste-copies" id="au-liste"></nav><section class="colonne-pages" id="au-pages"></section><section id="au-corr"></section></div>`;
  dessinerListe(); dessinerPages(); dessinerCorrection();
}
function dessinerListe() {
  $("#au-liste").innerHTML = `<div class="petit doux" style="padding:.3rem .5rem">${AU.C.ordre.length} copies</div>` + AU.C.ordre.map(c => {
    const [ic, t] = etatCopie(c);
    return `<a href="#/e/${S.eid}/audit/${c}" class="${c === AU.code ? "actif" : ""}" title="${t}">${esc(AU.N[c] || c)}${AU.P.has(c) ? ' <span class="badge-pap">PAP</span>' : ""}<span class="etat">${ic}</span></a>`;
  }).join("");
}
function dessinerPages() {
  const cop = AU.C.copies[AU.code], n = S.ev.nb_pages;
  $("#au-pages").innerHTML = `<p class="rangee petit"><label><input type="checkbox" id="au-flou" ${AU.flou ? "" : "checked"}> afficher les en-têtes</label><span class="doux">clic = agrandir</span></p>` +
    Array.from({ length: n }, (_, k) => { const ids = cop.pages[String(k + 1)] || [];
      return `<div class="pg" id="pg-${k + 1}"><div class="pg-t">Page ${k + 1}</div>${ids.length ? `<img loading="lazy" src="${urlVue(ids[0], 1000, AU.flou)}" data-zoom="${ids[0]}">` : '<div class="case manque" style="width:100%;height:120px">page non numérisée</div>'}</div>`; }).join("");
  $("#au-flou").onchange = e => { AU.flou = !e.target.checked; dessinerPages(); };
  $$("#au-pages [data-zoom]").forEach(im => im.onclick = () => zoom(im.dataset.zoom, AU.flou));
}
function boutonsPts(g, r) {
  const bar = Number(g.bar), pts = r ? r.pts : null;
  if (bar <= 1.5) {
    const vals = []; for (let x = 0; x <= bar + 1e-9; x += 0.25) vals.push(Math.round(x * 100) / 100);
    return vals.map(v => `<button class="p ${pts !== null && pts !== undefined && Math.abs(pts - v) < 1e-9 ? "choisi" : ""}" data-pts="${v}" data-id="${g.id}">${fmt(v)}</button>`).join("");
  }
  return `<input type="number" step="0.25" min="0" max="${bar}" value="${pts ?? ""}" data-k="pts-${g.id}" data-id="${g.id}" data-champ="pts" style="width:5rem"> sur ${fmt(bar)}`;
}
function carteQuestion(q) {
  const gr = S.ev.grille, cc = AU.K[AU.code] || { lu: {}, res: {} }, cop = AU.C.copies[AU.code];
  const crits = gr.GRILLE.filter(g => String(g.q) === q);
  const bar = crits.reduce((s, g) => s + Number(g.bar), 0);
  const ptsL = crits.map(g => (cc.res || {})[g.id]?.pts);
  const pts = ptsL.every(p => p === null || p === undefined) ? null : ptsL.reduce((s, p) => s + (Number(p) || 0), 0);
  const page = gr.PAGE_DE_Q[q], manquante = !(cop.pages[String(page)] || []).length;
  const lu = (cc.lu || {})[q] ?? "";
  const douteux = [...lu.matchAll(/\{\{(.*?)\}\}/g)].map(m => m[1]);
  const arevoir = (cc.a_recorriger || []).includes(q);
  const auteurLu = (cc.lu_auteur || {})[q];
  return `<div class="qc ${arevoir ? "arevoir" : ""}" id="q-${q}" data-q="${esc(q)}">
    <div class="qc-t" data-page="${page}"><span>Q${esc(q)} — ${esc(gr.QUESTIONS[q])} <span class="doux petit">(p. ${page})</span></span><span class="pts ${classePts(pts, bar)}">${fmt(pts)} sur ${fmt(bar)}</span></div>
    ${manquante ? '<div class="alerte petit" style="margin-top:.4rem">Page non numérisée : notez de mémoire ou ajoutez la page (étape 2).</div>' : ""}
    ${arevoir ? `<div class="alerte petit" style="margin-top:.4rem">Vous avez corrigé la transcription : revoyez les points. <button class="mini" data-vu="${esc(q)}">Points maintenus</button></div>` : ""}
    <div class="lbl"><span>Lu sur la copie</span><span class="auteur">${auteurLu === "prof" ? "corrigé par vous" : (auteurLu === "ia" ? "lu par Claude" : "")}</span></div>
    <textarea class="lu" rows="${Math.min(8, Math.max(2, Math.ceil(lu.length / 70)))}" data-k="lu-${esc(q)}" data-lu="${esc(q)}" placeholder="(rien d'écrit)">${esc(lu)}</textarea>
    ${douteux.length ? `<div class="douteux">Lecture douteuse : ${douteux.map(esc).join(" · ")}</div>` : ""}
    <details class="attendu"><summary>Attendu</summary>${esc(gr.CORRIGE[q] || "")}</details>
    ${crits.map(g => { const r = (cc.res || {})[g.id], c = gr.COMP[g.comp] || {};
      return `<div class="cr"><div class="cr-t"><span class="badge" style="color:${c.couleur}">${c.sym || ""} ${esc(c.court || g.comp)}</span>${esc(g.crit)} ${g.redige ? "✍" : ""}</div>
        <div class="cr-n">${boutonsPts(g, r)} <button class="st st-${r?.st || "o"}" data-st="${g.id}" title="Clic : sûr / à vérifier / problème">${{ v: "🟢 sûr", o: "🟠 à vérifier", r: "🔴 problème" }[r?.st || "o"]}</button>
          <span class="auteur">${r ? (r.auteur === "prof" ? "vous" : "Claude") : "non noté"}</span></div>
        <textarea class="conseil" rows="${Math.max(1, Math.ceil((r?.conseil || "").length / 70))}" data-k="conseil-${g.id}" data-id="${g.id}" data-champ="conseil" placeholder="Conseil pour l'élève (tutoiement)">${esc(r?.conseil || "")}</textarea>
        <input class="prof" data-k="prof-${g.id}" data-id="${g.id}" data-champ="prof" value="${esc(r?.prof || "")}" placeholder="Note pour vous seulement"></div>`; }).join("")}
  </div>`;
}
function teteCopie() {
  const cc = AU.K[AU.code] || {}, gr = S.ev.grille, total = totalCopie(cc), sur = gr.total || 10;
  const note = cc.note_finale ?? total;
  const i = AU.C.ordre.indexOf(AU.code), suiv = AU.C.ordre[i + 1];
  return `<div class="tete-copie">
    <div class="rangee" style="justify-content:space-between"><span><span class="nom">${esc(AU.N[AU.code] || "Copie sans nom")}</span> <span class="code doux">${AU.code}</span>${AU.P.has(AU.code) ? ' <span class="badge-pap" title="Élève avec plan d\'accompagnement personnalisé">PAP</span>' : ""}</span>
      <span class="doux petit">Points de la grille : <b>${fmt(total)}</b> sur ${fmt(sur)}</span></div>
    <div class="rangee" style="margin-top:.5rem">Note finale <input class="note" id="au-note" type="number" step="0.25" min="0" max="${sur}" value="${note}"> sur ${fmt(sur)}
      ${cc.note_finale !== null && cc.note_finale !== undefined && Math.abs(cc.note_finale - total) > 1e-9 ? `<button class="mini" id="au-resync" title="Reprendre le total de la grille">= ${fmt(total)}</button>` : ""}
      <span style="flex:1"></span>
      ${cc.valide ? `<span class="valide">✔ validée le ${esc((cc.valide_le || "").slice(0, 16))}</span><button class="mini" id="au-deval">Retirer la validation</button>` : `<button class="principal" id="au-valider">Valider la note</button>`}
      ${suiv ? `<a class="bouton" href="#/e/${S.eid}/audit/${suiv}">Suivante →</a>` : `<a class="bouton" href="#/e/${S.eid}/pdf">PDF élèves →</a>`}</div>
  </div>`;
}
function dessinerCorrection() {
  const cc = AU.K[AU.code] || {}, gr = S.ev.grille;
  if (!gr.GRILLE.length) { $("#au-corr").innerHTML = '<div class="alerte">La grille est vide : étape 1.</div>'; return; }
  $("#au-corr").innerHTML = `<div id="au-tete">${teteCopie()}</div>
    ${cc.signal ? `<div class="signal"><b>Pour vous seulement :</b> ${esc(cc.signal)}</div>` : ""}
    ${!cc.lu_par_ia && !Object.keys(cc.res || {}).length ? '<div class="aide">Cette copie n’a pas encore été lue par Claude (étape 4). Vous pouvez aussi la corriger entièrement ici.</div>' : ""}
    ${Object.keys(gr.QUESTIONS).map(carteQuestion).join("")}
    <details class="carte"><summary>Historique des modifications (${(cc.historique || []).length})</summary>
      <div class="petit">${(cc.historique || []).slice().reverse().map(h => `<div>${esc(h.t)} · ${h.qui === "prof" ? "vous" : "Claude"} · ${esc(h.quoi)}${h.avant !== undefined ? ` : « ${esc(String(h.avant ?? "—")).slice(0, 80)} » → « ${esc(String(h.apres ?? "—")).slice(0, 80)} »` : ""}</div>`).join("")}</div></details>`;
  brancherTete();
  const corr = $("#au-corr");
  corr.onclick = essai(async e => {
    const t = e.target;
    if (t.dataset.pts !== undefined) return modifier({ op: "res", id: t.dataset.id, champ: "pts", valeur: Number(t.dataset.pts) }, t);
    if (t.dataset.st) { const r = (AU.K[AU.code]?.res || {})[t.dataset.st]; const suiv = { v: "o", o: "r", r: "v" }[r?.st || "o"]; return modifier({ op: "res", id: t.dataset.st, champ: "st", valeur: suiv }, t); }
    if (t.dataset.vu) return modifier({ op: "vu", q: t.dataset.vu }, t);
    const titre = t.closest(".qc-t");
    if (titre) { const pg = $(`#pg-${titre.dataset.page}`); if (pg) { $$(".pg.vise").forEach(x => x.classList.remove("vise")); pg.classList.add("vise"); pg.scrollIntoView({ behavior: "smooth", block: "start" }); } }
  });
  corr.onchange = essai(async e => {
    const t = e.target;
    if (t.dataset.lu !== undefined) return modifier({ op: "lu", q: t.dataset.lu, valeur: t.value }, t);
    if (t.dataset.champ) return modifier({ op: "res", id: t.dataset.id, champ: t.dataset.champ, valeur: t.dataset.champ === "pts" ? t.value : t.value }, t);
  });
  corr.addEventListener("focusin", e => { const q = e.target.closest(".qc"); if (q) { const pg = $(`#pg-${$(".qc-t", q).dataset.page}`); if (pg && !pg.classList.contains("vise")) { $$(".pg.vise").forEach(x => x.classList.remove("vise")); pg.classList.add("vise"); pg.scrollIntoView({ behavior: "smooth", block: "start" }); } } });
}
function brancherTete() {
  const note = $("#au-note");
  note.onchange = essai(() => modifier({ op: "note", valeur: note.value }));
  if ($("#au-resync")) $("#au-resync").onclick = essai(() => modifier({ op: "note", valeur: "" }));
  if ($("#au-valider")) $("#au-valider").onclick = essai(async () => {
    await modifier({ op: "valider", note: $("#au-note").value });
    toast(`Note validée : ${fmt(AU.K[AU.code].note_finale)}.`);
    const suiv = AU.C.ordre.find(c => c !== AU.code && !(AU.K[c] || {}).valide);
    if (suiv) location.hash = `#/e/${S.eid}/audit/${suiv}`;
  });
  if ($("#au-deval")) $("#au-deval").onclick = essai(() => modifier({ op: "devalider" }));
}
async function modifier(op, el) {
  const q = el?.closest?.(".qc")?.dataset?.q;
  AU.K[AU.code] = await api(`eval/${S.eid}/correction/${AU.code}`, { json: op });
  const k = document.activeElement?.dataset?.k, sel = document.activeElement?.selectionStart;
  const carte = q !== undefined ? document.getElementById("q-" + q) : null;
  if (carte) carte.outerHTML = carteQuestion(carte.dataset.q);
  $("#au-tete").innerHTML = teteCopie(); brancherTete();
  dessinerListe();
  if (k) { const n = $(`[data-k="${CSS.escape(k)}"]`); if (n && n !== document.activeElement) { n.focus(); if (sel !== undefined && n.setSelectionRange) try { n.setSelectionRange(sel, sel); } catch (e) { } } }
  rafraichirEval().then(() => barre("audit"));
}

