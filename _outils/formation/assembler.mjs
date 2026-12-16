/* ============================================================
 *  assembler.mjs — produit formation/donnees/fiches.js
 *
 *  Sources (à éditer) :
 *    formation/donnees/cadre.json           portes, pôles, chiffres de l'année
 *    formation/demos/<dossier>/fiche.json   une réalisation : sa démo, son récit, ses sources
 *    formation/donnees/regroupements.json   les réalisations réunies en une fiche à onglets
 *    formation/donnees/titres.json          le titre de chaque fiche (ce qu'un collègue peut en faire),
 *                                           l'exemple (quel cours) et le coût (temps, argent, la suite)
 *    <dossier d'audit>/<dossier>.json       ce qui ne se publie pas : doutes et sources internes.
 *                                           Hors du dépôt, qui est public (voir AUDIT plus bas) ;
 *                                           sans lui, l'assemblage se fait, sans ces contrôles.
 *  Produit (à ne pas éditer à la main) :
 *    formation/donnees/fiches.js            window.FORMATION_DONNEES
 *                                           window.FORMATION_ALIAS { numéro réuni: fiche qui le contient }
 *    formation/donnees/audit-local.js       doutes et sources, pour le mode audit sur cet ordinateur ;
 *                                           ignoré par Git (formation/.gitignore)
 *
 *  Usage, depuis la racine du dépôt : node _outils/formation/assembler.mjs
 *  (--provisoire : une démo pas encore construite ne bloque pas)
 *
 *  Une fiche regroupée porte ses propres titre, accroche, identité, tuiles,
 *  retour court et citation, et « volets » : un par onglet, avec sa démo, son
 *  récit, ses liens et ses sources.
 *
 *  Contrôles. Un écart arrête l'assemblage, et rien n'est écrit :
 *    - chaque réalisation : identifiant unique, dossier, portes et pôles connus,
 *      démo accordée à sa page, verdict connu, liens et images présents, rendu court ;
 *    - chaque regroupement : un numéro dans un seul groupe, portes et pôles repris
 *      des fiches réunies, rien d'inventé (puce mot pour mot ou reformulée avec sa
 *      source, aucun nombre absent des sources), pas plus long qu'une fiche seule ;
 *    - rien d'interne dans ce qui part en ligne : ni doute, ni source autre qu'un lien public ;
 *    - le nombre de fiches attendu ; les coups de cœur et les portes des pages.
 *  Les champs encore vides sont listés, sans bloquer.
 * ============================================================ */
import { readFileSync, writeFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import { runInNewContext } from "node:vm";

const RACINE = process.cwd();
const F = join(RACINE, "formation");
/* les notes d'audit : une autre machine ne les a pas, et n'en a pas besoin pour assembler */
const AUDIT = process.env.FORMATION_AUDIT || join(homedir(), "Downloads", "Seance-IA-outils-claude", "audit-fiches");
const avecAudit = existsSync(AUDIT);
const lireAudit = (nom) => { const p = join(AUDIT, nom + ".json"); return existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : null; };
const LIEN = /^https:\/\//;
const cadre = JSON.parse(readFileSync(join(F, "donnees", "cadre.json"), "utf8"));
const portes = new Set(cadre.portes.map((p) => p.id));
const poles = new Set(cadre.poles.map((p) => p.id));
const TYPES = new Set(["scinde", "bascule", "seule", "aucune"]);
const VUES = new Set(["eleve", "prof", "projection", "collegue", "gestionnaire", "observateur", "referent", "normale", "pap"]);

const VERDICTS = new Set(["", "ok", "peaufiner", "limite"]);
/* --provisoire : pendant la construction, une démo absente ne bloque pas ;
   la fiche porte demo.absente = true et fiche.html l'annonce « en construction ». */
const PROVISOIRE = process.argv.includes("--provisoire");

const erreurs = [];
const vides = [];   /* pas bloquant : des champs encore à remplir */
const fiches = [];

/* Le rendu court, obligatoire :
   identite { temps, pourQui, outil } · tuiles [2 ou 3 × { valeur, libelle }]
   retourCourt { marche, rate, cout, apport, pourVous : 2 à 4 puces de 15 mots au plus }
   Aucune citation de Loïc (sa décision du 16/12) : le champ est refusé.
   La source de chaque tuile est dans le dossier d'audit. */
const CARTES = ["marche", "rate", "cout", "apport", "pourVous"];
const texte = (s) => typeof s === "string" && s.trim() !== "";
const mots = (s) => s.split(/\s+/).filter((m) => /[\p{L}\p{N}]/u.test(m)).length;
const balise = (s) => typeof s === "string" && /<[a-z!\/]/i.test(s);
function controlerRenduCourt(f, d, maxPuces = 4) {
  const err = (m) => erreurs.push(`${d} : ${m}`);
  for (const k of ["identite", "tuiles", "retourCourt"]) if (f[k] === undefined) err(`${k} absent`);
  if (f.identite !== undefined) {
    const i = f.identite;
    if (!i || typeof i !== "object" || Array.isArray(i)) err("identite doit être un objet");
    else {
      for (const k of Object.keys(i)) if (!["temps", "pourQui", "outil"].includes(k)) err(`identite.${k} inconnu (temps, pourQui, outil)`);
      for (const [k, v] of Object.entries(i)) {
        if (!texte(v)) err(`identite.${k} vide ou pas un texte`);
        else if (mots(v) > 8) err(`identite.${k} : ${mots(v)} mots, 8 au plus`);
      }
    }
  }
  if (f.tuiles !== undefined) {
    if (!Array.isArray(f.tuiles) || f.tuiles.length < 2 || f.tuiles.length > 3) err("tuiles : 2 ou 3");
    else for (const t of f.tuiles) {
      if (!t || !texte(t.valeur) || !texte(t.libelle) || (avecAudit && !texte(t.source))) err(`tuile mal formée (valeur, libelle, source) ${JSON.stringify(t)}`);
      else if (mots(t.libelle) > 6) err(`tuile « ${t.valeur} » : libellé de ${mots(t.libelle)} mots, 6 au plus`);
    }
  }
  if (f.retourCourt !== undefined) {
    const rc = f.retourCourt;
    if (!rc || typeof rc !== "object" || Array.isArray(rc)) err("retourCourt doit être un objet");
    else {
      for (const k of Object.keys(rc)) if (!CARTES.includes(k)) err(`retourCourt.${k} inconnu (${CARTES.join(", ")})`);
      for (const k of CARTES) {
        const l = rc[k];
        if (l === undefined) { vides.push(`${d} : retourCourt.${k}`); continue; }
        if (!Array.isArray(l) || l.length < 2 || l.length > maxPuces) { err(`retourCourt.${k} : 2 à ${maxPuces} puces`); continue; }
        l.forEach((p, n) => {
          if (!texte(p)) err(`retourCourt.${k}[${n}] vide`);
          else if (mots(p) > 15) err(`retourCourt.${k}[${n}] : ${mots(p)} mots, 15 au plus`);
        });
      }
    }
  }
  if (f.citation !== undefined) err("citation : retirées le 16/12, à la demande de Loïc");
  /* pas de HTML dans les nouveaux champs : tout est échappé, autant le dire tôt */
  const tous = JSON.stringify([f.identite, f.tuiles, f.retourCourt]);
  if (balise(tous)) err("balise HTML dans identite, tuiles ou retourCourt");
}
/* Une fiche.json est publiée telle quelle : on refuse ce qui doit rester au
   dossier d'audit, puis on complète avec lui, le temps des contrôles. */
function completer(f, d) {
  for (const k of Object.keys(f.audit || {})) if (k !== "statut") erreurs.push(`${d} : audit.${k} dans fiche.json, à mettre dans le dossier d'audit`);
  const a = avecAudit ? lireAudit(d) : null;
  if (avecAudit && !a) erreurs.push(`${d} : pas de notes dans le dossier d'audit`);
  for (const k of ["tuiles", "chiffres"]) for (const x of Array.isArray(f[k]) ? f[k] : []) {
    if (x.source && !LIEN.test(x.source)) erreurs.push(`${d} : source interne dans ${k} « ${x.valeur} », à mettre dans le dossier d'audit`);
    if (a && !x.source && (a[k] || {})[x.valeur]) x.source = a[k][x.valeur];
  }
  if (a) f.audit = { statut: (f.audit || {}).statut, sources: a.sources || [], doutes: a.doutes || [] };
}
for (const d of readdirSync(join(F, "demos")).sort()) {
  const dossier = join(F, "demos", d);
  if (!statSync(dossier).isDirectory() || d.startsWith("_")) continue;
  const chemin = join(dossier, "fiche.json");
  if (!existsSync(chemin)) { erreurs.push(`${d} : fiche.json absent`); continue; }
  let f;
  try { f = JSON.parse(readFileSync(chemin, "utf8")); } catch (e) { erreurs.push(`${d}/fiche.json illisible : ${e.message}`); continue; }
  completer(f, d);
  if (f.dossier !== d) erreurs.push(`${d} : « dossier » vaut ${f.dossier}`);
  if (!/^\d\d$/.test(f.id || "") || !d.startsWith(f.id + "-")) erreurs.push(`${d} : id ${f.id} ne correspond pas au dossier`);
  for (const p of f.portes || []) if (!portes.has(p)) erreurs.push(`${d} : porte inconnue ${p}`);
  if (!(f.portes || []).length) erreurs.push(`${d} : aucune porte`);
  for (const p of f.poles || []) if (!poles.has(p)) erreurs.push(`${d} : pôle inconnu ${p}`);
  const demo = f.demo || {};
  if (!TYPES.has(demo.type)) erreurs.push(`${d} : type de démo inconnu ${demo.type}`);
  for (const v of demo.vues || []) if (!VUES.has(v)) erreurs.push(`${d} : vue inconnue ${v}`);
  if (demo.type !== "aucune") {
    const entree = demo.entree || "index.html";
    if (!existsSync(join(dossier, entree))) {
      if (PROVISOIRE) { f.demo.absente = true; vides.push(`${d} : démo pas encore construite`); }
      else erreurs.push(`${d} : entrée ${entree} absente`);
    }
    if ((demo.type === "scinde" || demo.type === "bascule") && (demo.vues || []).length < 2) erreurs.push(`${d} : ${demo.type} sans deux vues`);
    const html = existsSync(join(dossier, entree)) ? readFileSync(join(dossier, entree), "utf8") : "";
    const m = /data-vues="([^"]+)"/.exec(html);
    const declarees = m ? m[1].split(",").map((v) => v.trim()).sort().join(",") : "";
    if (html && declarees !== [...(demo.vues || [])].sort().join(",")) erreurs.push(`${d} : data-vues de ${entree} (${declarees}) ≠ demo.vues (${(demo.vues || []).join(",")})`);
    if (html && !/data-demo="([^"]+)"/.test(html)) erreurs.push(`${d} : ${entree} sans data-demo`);
    else if (html && /data-demo="([^"]+)"/.exec(html)[1] !== d) erreurs.push(`${d} : data-demo ne vaut pas ${d}`);
  }
  const r = f.retour || {};
  if (!VERDICTS.has(r.verdict || "")) erreurs.push(`${d} : verdict inconnu ${r.verdict}`);
  for (const l of f.liens || []) {
    if (l.chemin && !existsSync(join(RACINE, l.chemin.split(/[?#]/)[0]))) erreurs.push(`${d} : lien vers ${l.chemin} introuvable`);
    if (!l.chemin && !/^https:\/\//.test(l.url || "")) erreurs.push(`${d} : lien sans chemin ni url https`);
  }
  for (const c of f.chiffres || []) if (typeof c !== "object" || !c.valeur || !c.libelle) erreurs.push(`${d} : chiffre mal formé ${JSON.stringify(c)}`);
  for (const c of demo.code || []) if (typeof c !== "object" || !c.source) erreurs.push(`${d} : demo.code mal formé ${JSON.stringify(c)}`);
  for (const im of demo.images || []) {
    const p = im && im.chemin ? join(RACINE, im.chemin) : "";
    if (!p || !existsSync(p)) { erreurs.push(`${d} : image introuvable ${im && im.chemin}`); continue; }
    if (!im.alt) erreurs.push(`${d} : image sans texte de remplacement (alt) ${im.chemin}`);
    if (statSync(p).size > 300 * 1024) vides.push(`${d} : image lourde (> 300 Ko) ${im.chemin}`);
  }
  controlerRenduCourt(f, d);
  for (const champ of ["accroche", "enBref"]) if (!f[champ]) vides.push(`${d} : ${champ}`);
  if (demo.type !== "aucune" && !demo.consigne) vides.push(`${d} : demo.consigne`);
  if (!r.verdict) vides.push(`${d} : retour.verdict`);
  fiches.push(f);
}
const ids = fiches.map((f) => f.id);
ids.filter((x, i) => ids.indexOf(x) !== i).forEach((x) => erreurs.push(`id en double : ${x}`));

/* ---------- les regroupements ---------- */
const parId = Object.fromEntries(fiches.map((f) => [f.id, f]));
const plan = JSON.parse(readFileSync(join(F, "donnees", "regroupements.json"), "utf8"));
const alias = {};            /* numéro réuni → fiche qui le contient */
const regroupees = new Map();
let reformulees = 0;
/* apostrophes et espaces insécables ne comptent pas comme une différence */
const plat = (s) => String(s).replace(/[’‘]/g, "'").replace(/[\u00a0\u202f]/g, " ").replace(/\s+/g, " ").trim();
const nombres = (s) => plat(s).match(/\d+/g) || [];
/* ce qu'un onglet garde de sa réalisation ; le rendu court vient du groupe */
const CHAMPS_VOLET = ["id", "dossier", "titre", "accroche", "demo", "enBref", "retour", "temps", "chiffres", "traces", "liens", "audit"];

function regrouper(g) {
  const nom = `groupe ${g.id}`, err = (m) => erreurs.push(`${nom} : ${m}`);
  const onglets = g.onglets || [];
  if (onglets.length < 2) return err("au moins deux onglets");
  if (!onglets.some((o) => o.id === g.id)) return err("son numéro n'est pas dans ses onglets");
  const sources = [];
  for (const o of onglets) {
    if (!parId[o.id]) { err(`réalisation ${o.id} introuvable`); continue; }
    if (regroupees.has(o.id)) err(`${o.id} est déjà dans le groupe ${regroupees.get(o.id)}`);
    regroupees.set(o.id, g.id);
    if (o.id !== g.id) alias[o.id] = g.id;
    if (!texte(o.nom) || o.nom.length > 24) err(`nom d'onglet de ${o.id} : 24 caractères au plus`);
    sources.push(parId[o.id]);
  }
  if (sources.length !== onglets.length) return;
  const deQui = (ids) => ids.split(/\s+/).map((id) => sources.find((f) => f.id === id));

  /* titre, accroche, identité : courts, sans nombre absent des sources */
  const corpus = new Set(nombres(JSON.stringify(sources)));
  if (!texte(g.titre) || g.titre.length > 64) err("titre : 64 caractères au plus");
  if (!texte(g.accroche) || mots(g.accroche) > 35) err(`accroche : ${mots(g.accroche || "")} mots, 35 au plus`);
  for (const s of [g.titre, g.accroche, ...Object.values(g.identite || {})])
    for (const n of nombres(s)) if (!corpus.has(n)) err(`« ${n} » n'est dans aucune fiche réunie (${s})`);
  if (balise(g.titre + g.accroche + onglets.map((o) => o.nom).join(" "))) err("balise HTML dans le titre, l'accroche ou un onglet");

  for (const c of ["portes", "poles"]) {
    const connus = new Set(sources.flatMap((f) => f[c] || []));
    if (!(g[c] || []).length) err(`${c} : vide`);
    for (const x of g[c] || []) if (!connus.has(x)) err(`${c} : ${x} n'est dans aucune fiche réunie`);
  }

  const tuiles = (g.tuiles || []).map((t) => {
    const f = deQui(t.de)[0], x = f && (f.tuiles || []).find((y) => plat(y.valeur) === plat(t.valeur));
    if (!x) err(`tuile « ${t.valeur} » absente de la fiche ${t.de}`);
    return x;
  }).filter(Boolean);

  const retourCourt = {};
  for (const k of CARTES) {
    const dispo = sources.flatMap((f) => (f.retourCourt || {})[k] || []);
    retourCourt[k] = ((g.retourCourt || {})[k] || []).map((p) => {
      if (typeof p === "string") {
        const x = dispo.find((y) => plat(y) === plat(p));
        if (!x) err(`retourCourt.${k} : puce ni reprise ni sourcée « ${p} »`);
        return x || p;
      }
      const qui = p && p.de ? deQui(p.de) : [];
      if (!texte(p && p.texte) || !qui.length || qui.includes(undefined)) { err(`retourCourt.${k} : puce reformulée sans source ${JSON.stringify(p)}`); return ""; }
      const ici = new Set(nombres(JSON.stringify(qui)));
      for (const n of nombres(p.texte)) if (!ici.has(n)) err(`retourCourt.${k} : « ${n} » absent de la fiche ${p.de} (${p.texte})`);
      reformulees++;
      return p.texte;
    });
  }

  const volets = onglets.map((o, i) => {
    const v = { onglet: o.nom };
    for (const c of CHAMPS_VOLET) if (sources[i][c] !== undefined) v[c] = sources[i][c];
    return v;
  });
  const tete = parId[g.id], avecDemo = sources.find((f) => f.demo.type !== "aucune" && !f.demo.absente);
  const demo = !avecDemo ? { type: "aucune" } : {
    type: avecDemo.demo.type, vues: avecDemo.demo.vues,
    /* urlDemo() part du dossier de la fiche */
    entree: (avecDemo === tete ? "" : `../${avecDemo.dossier}/`) + (avecDemo.demo.entree || "index.html"),
  };
  const statuts = sources.map((f) => (f.audit || {}).statut);
  const f = {
    id: g.id, dossier: tete.dossier, titre: g.titre, accroche: g.accroche, portes: g.portes, poles: g.poles,
    demo, identite: g.identite, tuiles, retourCourt, retour: { verdict: (sources[0].retour || {}).verdict },
    audit: { statut: statuts.every((s) => s === "valide") ? "valide" : "relu" }, volets,
  };
  controlerRenduCourt(f, nom, 3);
  return f;
}

const groupes = (plan.groupes || []).map(regrouper).filter(Boolean);
const finales = fiches.filter((f) => !regroupees.has(f.id)).concat(groupes);
finales.sort((a, b) => a.id.localeCompare(b.id));
if (finales.length !== plan.fiches_attendues) erreurs.push(`${finales.length} fiches, ${plan.fiches_attendues} attendues (regroupements.json)`);

/* ---------- titres, exemples et coûts : ce que lit un collègue d'une autre matière ---------- */
const titres = JSON.parse(readFileSync(join(F, "donnees", "titres.json"), "utf8"));
for (const id of Object.keys(titres.fiches)) if (!finales.some((f) => f.id === id)) erreurs.push(`titres.json : ${id} n'est pas une fiche`);
for (const f of finales) {
  const t = titres.fiches[f.id], err = (m) => erreurs.push(`titres.json, ${f.id} : ${m}`);
  if (!t) { err("absente"); continue; }
  const c = t.cout || {}, connus = new Set(nombres(JSON.stringify(f)));
  if (!texte(t.titre) || t.titre.length > 56) err("titre : 56 caractères au plus");
  if (!texte(t.exemple) || mots(t.exemple) > 18) err("exemple : 18 mots au plus");
  if (!texte(c.temps) || !texte(c.suite)) err("cout.temps et cout.suite obligatoires");
  for (const s of [t.titre, t.exemple, c.temps, c.argent || "", c.suite]) {
    for (const n of nombres(s)) if (!connus.has(n)) err(`« ${n} » n'est pas dans la fiche (${s})`);
    if (balise(s)) err("balise HTML");
  }
  f.titre = t.titre; f.exemple = t.exemple;
  f.cout = { temps: c.temps, argent: c.argent === undefined ? titres.argent_courant : c.argent, suite: c.suite };
  f.identite = { ...f.identite, temps: c.temps };
  delete f.retourCourt.cout;
}

/* ---------- ce que les autres données désignent par numéro ---------- */
const final = Object.fromEntries(finales.map((f) => [f.id, f]));
function lireDonnees(nom) {
  const w = {};
  runInNewContext(readFileSync(join(F, "donnees", nom), "utf8"), { window: w });
  return w;
}
for (const c of lireDonnees("coups-de-coeur.js").FORMATION_COUPS_DE_COEUR || [])
  if (!final[c.id]) erreurs.push(`coups-de-coeur.js : ${c.id} n'est pas une fiche${alias[c.id] ? ` (elle est dans ${alias[c.id]})` : ""}`);
for (const [porte, ids] of Object.entries(lireDonnees("a-voir-dabord.js").FORMATION_A_VOIR_DABORD || {})) {
  if (!portes.has(porte)) erreurs.push(`a-voir-dabord.js : porte inconnue ${porte}`);
  for (const id of ids) if (!final[id] || final[id].portes[0] !== porte) erreurs.push(`a-voir-dabord.js : ${id} n'est pas derrière la porte ${porte}`);
}
for (const p of portes) if (!finales.some((f) => f.portes[0] === p)) erreurs.push(`porte sans fiche : ${p}`);
for (const f of fiches) for (const l of f.liens || []) {
  const m = /fiche\.html\?f=(\d\d)/.exec(l.chemin || "");
  if (m && !parId[m[1]]) erreurs.push(`${f.dossier} : lien vers la fiche ${m[1]}, inconnue`);
}

/* ---------- ce qui part en ligne, ce qui reste ici ---------- */
const interne = (x) => { const s = x && x.source; if (s && !LIEN.test(s)) { delete x.source; return s; } };
function separer(f) {
  const notes = { tuiles: (f.tuiles || []).map(interne) };
  notes.volets = (f.volets || [f]).map((v) => {
    const { statut, doutes = [], sources = [] } = v.audit || {};
    v.audit = { statut };
    return { doutes, sources, chiffres: (v.chiffres || []).map(interne) };
  });
  return notes;
}
const publiees = JSON.parse(JSON.stringify(finales));
const notes = Object.fromEntries(publiees.map((f) => [f.id, separer(f)]));
const INTERNE = /(?<!notes dans la )mémoire de Claude|paroles_loic|scratchpad|Téléchargements|[A-Z]:[\\/]+Users|"doutes"/gi;
for (const f of publiees) for (const m of new Set(JSON.stringify(f).match(INTERNE) || [])) erreurs.push(`fiche ${f.id} : « ${m} » partirait en ligne`);

if (erreurs.length) {
  console.error("❌ Assemblage refusé :\n  · " + erreurs.join("\n  · "));
  process.exit(1);
}
const { portes: lesPortes, poles: lesPoles } = cadre;
const tete = { maj: cadre.maj, date_formation: cadre.date_formation, portes: lesPortes, poles: lesPoles, cadre: { maj: cadre.maj, chiffres: cadre.chiffres } };
/* une fiche par ligne : lisible dans un diff, et plus léger à charger */
const sortie = "/* Généré par _outils/formation/assembler.mjs — ne pas éditer à la main.\n" +
  "   Sources : formation/donnees/cadre.json et regroupements.json, formation/demos/<dossier>/fiche.json. */\n" +
  "window.FORMATION_DONNEES = Object.assign(" + JSON.stringify(tete) + ", { fiches: [\n" +
  publiees.map((f) => JSON.stringify(f)).join(",\n") + "\n] });\n" +
  "/* numéro d'une réalisation réunie → la fiche qui la contient */\n" +
  "window.FORMATION_ALIAS = " + JSON.stringify(alias) + ";\n";
writeFileSync(join(F, "donnees", "fiches.js"), sortie, "utf8");
if (avecAudit) writeFileSync(join(F, "donnees", "audit-local.js"),
  "/* Généré, ignoré par Git : doutes et sources, pour le mode audit sur cet ordinateur. Ne jamais publier. */\n" +
  "window.Formation.poserAudit(" + JSON.stringify({ fiches: notes, pages: lireAudit("_pages") || {} }) + ");\n", "utf8");
/* la phrase de Loïc qui manque à une réalisation réunie n'est pas attendue : celle du groupe compte */
const reunies = new Set(fiches.filter((f) => regroupees.has(f.id)).map((f) => f.dossier));
const aRemplir = vides.filter((v) => !(v.includes(" : citation ") && reunies.has(v.split(" : ")[0])));
if (aRemplir.length) console.log(`⚠ ${aRemplir.length} champ(s) encore vide(s) :\n  · ` + aRemplir.join("\n  · "));
const demos = fiches.filter((f) => f.demo.type !== "aucune" && !f.demo.absente).length;
console.log(`✅ ${fiches.length} réalisations → ${finales.length} fiches, dont ${groupes.length} à onglets ; ${Object.keys(alias).length} numéros redirigés`);
console.log(`   ${demos} démos, dans ${finales.filter((f) => f.demo.type !== "aucune").length} fiches ; ${reformulees} puces reformulées ; ${finales.filter((f) => f.audit.statut !== "valide").length} fiches non validées par Loïc`);
console.log(avecAudit ? "   audit-local.js écrit (doutes et sources, hors de Git)" : "   ⚠ dossier d'audit absent : sources non contrôlées, audit-local.js non écrit");
