/* ============================================================
 *  assembler.mjs — produit formation/donnees/fiches.js
 *
 *  Sources (à éditer) :
 *    formation/donnees/textes.json          LES TEXTES : tout ce qu'un collègue lit sur une fiche
 *    formation/demos/<dossier>/fiche.json   LA DÉMO : { id, dossier, demo { type, vues, entree, consigne } }
 *    formation/donnees/cadre.json           portes, pôles, chiffres de l'année
 *  Produit (à ne pas éditer à la main) :
 *    formation/donnees/fiches.js            window.FORMATION_DONNEES
 *                                           window.FORMATION_ALIAS { ancien numéro: fiche d'aujourd'hui }
 *    formation/donnees/audit-local.js       les notes de page, pour le mode audit sur l'ordinateur de
 *                                           Loïc ; ignoré par Git. Seulement si leur dossier est là.
 *
 *  Usage, depuis la racine du dépôt : node _outils/formation/assembler.mjs
 *
 *  Une fiche qui montre plusieurs démos les range en onglets (« volets »,
 *  un par démo) ; les textes, eux, sont communs.
 *
 *  Contrôles. Un écart arrête l'assemblage, et rien n'est écrit :
 *    - champs connus, longueurs, pas de HTML, rien d'interne ni de nominatif ;
 *    - portes et pôles connus, aucune porte sans fiche, 29 fiches ;
 *    - liens et images présents, texte de remplacement, images de moins de 200 Ko ;
 *    - la démo accordée à sa page (data-demo, data-vues) ;
 *    - coups de cœur et « à voir d'abord » sur des fiches qui existent ;
 *    - chaque ancien numéro mène à une fiche.
 * ============================================================ */
import { readFileSync, writeFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import { runInNewContext } from "node:vm";

const RACINE = process.cwd();
const F = join(RACINE, "formation");
const FICHES_ATTENDUES = 29;
const lireJson = (p) => JSON.parse(readFileSync(p, "utf8"));
const cadre = lireJson(join(F, "donnees", "cadre.json"));
const textes = lireJson(join(F, "donnees", "textes.json"));
const portes = new Set(cadre.portes.map((p) => p.id));
const poles = new Set(cadre.poles.map((p) => p.id));
const TYPES = new Set(["scinde", "bascule", "seule", "aucune"]);
const VUES = new Set(["eleve", "prof", "projection", "collegue", "gestionnaire", "observateur", "referent", "normale", "pap"]);

const erreurs = [], vides = [];
const texte = (s) => typeof s === "string" && s.trim() !== "";
const mots = (s) => String(s).split(/\s+/).filter((m) => /[\p{L}\p{N}]/u.test(m)).length;

/* ---------- les démos ---------- */
const demos = {};
for (const d of readdirSync(join(F, "demos")).sort()) {
  const dossier = join(F, "demos", d), chemin = join(dossier, "fiche.json");
  if (!statSync(dossier).isDirectory() || d.startsWith("_") || !existsSync(chemin)) continue;
  const err = (m) => erreurs.push(`${d} : ${m}`);
  let f;
  try { f = lireJson(chemin); } catch (e) { err(`fiche.json illisible, ${e.message}`); continue; }
  for (const k of Object.keys(f)) if (!["id", "dossier", "demo"].includes(k)) err(`« ${k} » n'a rien à faire dans fiche.json : les textes sont dans donnees/textes.json`);
  if (f.dossier !== d || !/^\d\d$/.test(f.id || "") || !d.startsWith(f.id + "-")) err(`id ${f.id} et dossier ${f.dossier} à accorder`);
  if (demos[f.id]) err(`numéro ${f.id} en double`);
  demos[f.id] = f;
  const demo = f.demo || {};
  if (!TYPES.has(demo.type)) err(`type de démo inconnu ${demo.type}`);
  if (demo.type === "aucune") continue;
  for (const v of demo.vues || []) if (!VUES.has(v)) err(`vue inconnue ${v}`);
  if (demo.debut && !(demo.vues || []).includes(demo.debut)) err(`debut « ${demo.debut} » n'est pas une de ses vues`);
  if (demo.type !== "seule" && (demo.vues || []).length < 2) err(`${demo.type} sans deux vues`);
  if (demo.consigne && mots(demo.consigne) > 32) err(`consigne de ${mots(demo.consigne)} mots, 32 au plus`);
  const entree = demo.entree || "index.html";
  if (!existsSync(join(dossier, entree))) { err(`entrée ${entree} absente`); continue; }
  const html = readFileSync(join(dossier, entree), "utf8");
  const declarees = ((/data-vues="([^"]+)"/.exec(html) || [])[1] || "").split(",").map((v) => v.trim()).sort().join(",");
  if (declarees !== [...(demo.vues || [])].sort().join(",")) err(`data-vues de ${entree} (${declarees}) ≠ demo.vues (${(demo.vues || []).join(",")})`);
  if ((/data-demo="([^"]+)"/.exec(html) || [])[1] !== d) err(`data-demo de ${entree} ne vaut pas ${d}`);
}

/* ---------- taille d'une image : la page réserve sa place avant de la charger ---------- */
function taille(p) {
  const b = readFileSync(p);
  if (b.toString("latin1", 1, 4) === "PNG") return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b.toString("latin1", 8, 12) === "WEBP") {
    const t = b.toString("latin1", 12, 16);
    if (t === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    if (t === "VP8L") { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
    if (t === "VP8X") return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  }
  return null;
}

/* ---------- les fiches ---------- */
const CARTES = ["marche", "peaufiner", "corrige", "noms", "imaginer"];
const CHAMPS = ["titre", "court", "exemple", "portes", "poles", "quand", "phrase", "liens", "construit", "etapesTitre", "etapes",
  "conclusion", "images", "demos", "ailleurs", "voir", ...CARTES];
/* ce qui ne s'écrit pas sur une fiche : adresses de l'ordinateur, sources internes, le site d'un éditeur */
const INTERNE = /scratchpad|Téléchargements|[A-Z]:[\\/]+Users|"doutes"|quiz[ée]o/gi;
const fiches = [];
for (const [id, t] of Object.entries(textes.fiches)) {
  const err = (m) => erreurs.push(`textes.json, ${id} : ${m}`);
  for (const k of Object.keys(t)) if (!CHAMPS.includes(k)) err(`champ inconnu « ${k} »`);
  const long = (k, s, max) => { if (!texte(s)) err(`${k} vide`); else if (mots(s) > max) err(`${k} : ${mots(s)} mots, ${max} au plus`); };
  const puces = (k, l, max) => {
    if (!Array.isArray(l) || !l.length || l.length > max) return err(`${k} : de 1 à ${max} puces`);
    l.forEach((p) => long(k, p, 26));
  };
  if (!texte(t.titre) || t.titre.length > 56) err("titre : 56 caractères au plus");
  if (!texte(t.court) || t.court.length > 28) err("court : 28 caractères au plus");
  long("exemple", t.exemple, 16); long("phrase", t.phrase, 46);
  if (!/^2026-(0[1-9]|1[0-2])$/.test(t.quand || "")) err("quand : AAAA-MM");
  for (const p of t.portes || []) if (!portes.has(p)) err(`porte inconnue ${p}`);
  for (const p of t.poles || []) if (!poles.has(p)) err(`pôle inconnu ${p}`);
  if (!(t.portes || []).length || !(t.poles || []).length) err("au moins une porte et un pôle");
  for (const k of CARTES) if (t[k]) puces(k, t[k], 4);
  if (t.construit) { long("construit.titre", t.construit.titre, 10); puces("construit", t.construit.puces, 5); }
  if (t.conclusion) long("conclusion", t.conclusion, 30);

  const lien = (l) => {
    long("lien", l.texte, 12); if (l.geste) long("geste", l.geste, 14);
    if (l.chemin ? !existsSync(join(RACINE, l.chemin.split(/[?#]/)[0])) : !/^https:\/\/mvanhoorde\.github\.io\//.test(l.url || "")) err(`lien introuvable ou hors de mes sites : ${l.chemin || l.url}`);
  };
  (t.liens || []).forEach(lien);
  if (t.ailleurs) { long("ailleurs.titre", t.ailleurs.titre, 10); t.ailleurs.liens.forEach(lien); }

  /* les fiches voisines : quatre au plus, jamais elle-même, une raison de 8 mots */
  if (t.voir) {
    if (t.voir.length > 4) err("voir : 4 fiches au plus");
    for (const v of t.voir) {
      if (!textes.fiches[v.fiche] || v.fiche === id) err(`voir : fiche ${v.fiche} inconnue`);
      long("voir", v.raison, 8);
    }
  }

  const lesImages = (l) => (l || []).map((im) => {
    const p = join(RACINE, im.chemin || "?");
    if (!existsSync(p)) {
      if (im.siPresente) vides.push(`${id} : image pas encore là, ${im.chemin}`); else err(`image introuvable ${im.chemin}`);
      return null;
    }
    if (!texte(im.alt)) err(`image sans texte de remplacement ${im.chemin}`);
    if (im.legende) long("légende", im.legende, 14);
    if (statSync(p).size > 200 * 1024) err(`image de plus de 200 Ko ${im.chemin}`);
    const n = taille(p), x = { chemin: im.chemin, alt: im.alt, legende: im.legende };
    if (n) { x.l = n[0]; x.h = n[1]; } else err(`format d'image inattendu ${im.chemin}`);
    return x;
  }).filter(Boolean);
  const images = lesImages(t.images);
  const etapes = (t.etapes || []).map((e) => {
    long("étape", e.titre, 10); if (e.texte) long("étape", e.texte, 34);
    return { ...e, images: lesImages(e.images) };
  });

  const siennes = (t.demos || []).map((x) => {
    const d = demos[x.id];
    if (!d || d.demo.type === "aucune") { err(`pas de démo ${x.id}`); return null; }
    if (!d.demo.consigne) err(`démo ${x.id} sans consigne`);
    return { id: x.id, dossier: d.dossier, onglet: x.nom, demo: d.demo };
  }).filter(Boolean);
  if (siennes.length > 1) siennes.forEach((x) => { if (!texte(x.onglet) || x.onglet.length > 28) err(`nom d'onglet de ${x.id} : 28 caractères au plus`); });

  const f = {
    id, dossier: siennes.length ? siennes[0].dossier : (demos[id] || {}).dossier || id,
    titre: t.titre, court: t.court, exemple: t.exemple, accroche: t.phrase, quand: t.quand, portes: t.portes, poles: t.poles,
    demo: siennes.length ? siennes[0].demo : { type: "aucune" },
  };
  for (const k of ["liens", "construit", "etapesTitre", "conclusion", "ailleurs", "voir", ...CARTES]) if (t[k]) f[k] = t[k];
  if (images.length) f.images = images;
  if (etapes.length) f.etapes = etapes;
  if (siennes.length > 1) f.volets = siennes;
  else if (siennes.length && siennes[0].id !== id) f.demoId = siennes[0].id;
  const tout = JSON.stringify(f);
  if (/<[a-z!\/]/i.test(tout)) err("balise HTML");
  for (const m of new Set(tout.match(INTERNE) || [])) err(`« ${m} » partirait en ligne`);
  fiches.push(f);
}
fiches.sort((a, b) => a.id.localeCompare(b.id));
if (fiches.length !== FICHES_ATTENDUES) erreurs.push(`${fiches.length} fiches, ${FICHES_ATTENDUES} attendues`);

/* ---------- ce que les autres données désignent par numéro ---------- */
const parId = Object.fromEntries(fiches.map((f) => [f.id, f])), alias = textes.anciens || {};
for (const [a, n] of Object.entries(alias)) if (parId[a] || !parId[n]) erreurs.push(`anciens : ${a} → ${n}`);
for (const id of Object.keys(demos)) if (!parId[id] && !alias[id]) erreurs.push(`anciens : ${id} ne mène à aucune fiche`);
function lireDonnees(nom) {
  const w = {};
  runInNewContext(readFileSync(join(F, "donnees", nom), "utf8"), { window: w });
  return w;
}
for (const c of lireDonnees("coups-de-coeur.js").FORMATION_COUPS_DE_COEUR || [])
  if (!parId[c.id]) erreurs.push(`coups-de-coeur.js : ${c.id} n'est pas une fiche`);
for (const [porte, ids] of Object.entries(lireDonnees("a-voir-dabord.js").FORMATION_A_VOIR_DABORD || {})) {
  if (!portes.has(porte)) erreurs.push(`a-voir-dabord.js : porte inconnue ${porte}`);
  for (const id of ids) if (!parId[id] || parId[id].portes[0] !== porte) erreurs.push(`a-voir-dabord.js : ${id} n'est pas derrière la porte ${porte}`);
}
for (const p of portes) if (!fiches.some((f) => f.portes[0] === p)) erreurs.push(`porte sans fiche : ${p}`);

if (erreurs.length) {
  console.error("❌ Assemblage refusé :\n  · " + erreurs.join("\n  · "));
  process.exit(1);
}

/* une fiche par ligne : lisible dans un diff */
const tete = {
  maj: cadre.maj, date_formation: cadre.date_formation, portes: cadre.portes, poles: cadre.poles,
  cadre: { maj: cadre.maj, chiffres: cadre.chiffres }, mention: textes.mention, chronologie: textes.chronologie,
};
writeFileSync(join(F, "donnees", "fiches.js"),
  "/* Généré par _outils/formation/assembler.mjs — ne pas éditer à la main.\n" +
  "   Sources : formation/donnees/textes.json et cadre.json, formation/demos/<dossier>/fiche.json. */\n" +
  "window.FORMATION_DONNEES = Object.assign(" + JSON.stringify(tete) + ", { fiches: [\n" +
  fiches.map((f) => JSON.stringify(f)).join(",\n") + "\n] });\n" +
  "/* un ancien numéro → la fiche d'aujourd'hui */\n" +
  "window.FORMATION_ALIAS = " + JSON.stringify(alias) + ";\n", "utf8");

/* les notes de page : hors du dépôt, qui est public */
const notes = join(process.env.FORMATION_AUDIT || join(homedir(), "Downloads", "Seance-IA-outils-claude", "audit-fiches"), "_pages.json");
const avecNotes = existsSync(notes);
if (avecNotes) writeFileSync(join(F, "donnees", "audit-local.js"),
  "/* Généré, ignoré par Git : notes de page, pour le mode audit sur cet ordinateur. Ne jamais publier. */\n" +
  "window.Formation.poserAudit(" + JSON.stringify({ fiches: {}, pages: lireJson(notes) }) + ");\n", "utf8");

if (vides.length) console.log("⚠ " + vides.join("\n⚠ "));
const avecDemo = fiches.filter((f) => f.demo.type !== "aucune");
console.log(`✅ ${fiches.length} fiches, dont ${avecDemo.length} avec démo ; ${Object.keys(alias).length} anciens numéros redirigés${avecNotes ? " ; audit-local.js écrit" : ""}`);
const servies = new Set(fiches.flatMap((f) => f.volets ? f.volets.map((v) => v.id) : f.demo.type !== "aucune" ? [f.demoId || f.id] : []));
const inutiles = Object.values(demos).filter((d) => d.demo.type !== "aucune" && !servies.has(d.id)).map((d) => d.dossier);
if (inutiles.length) console.log(`   démos qu'aucune fiche ne montre : ${inutiles.join(", ")}`);
