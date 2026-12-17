// regrouper.mjs — la page des tablettes en trois fichiers au lieu de soixante
//
//   node _outils/formation/regrouper.mjs              écrit
//   node _outils/formation/regrouper.mjs --verifier   échoue si c'est périmé
//
// Pourquoi : GitHub Pages refuse une adresse IP qui demande trop de fichiers
// (erreur 429). Mesuré le 17/12/2026 : environ 6 000 en une minute, puis plus
// rien pendant plusieurs minutes. Un établissement sort par une seule adresse :
// 80 tablettes × 62 fichiers au même moment, et la séance ne s'ouvre plus.
//
// On modifie formation/seance/participer.source.html et les fichiers qu'il
// charge ; ce script fabrique participer.html, etapes/tablette.css et
// etapes/tablette.js, qui ne s'éditent jamais à la main. Ils vivent dans
// etapes/ parce que ouverture.js cherche ses images à côté de son propre script.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const SEANCE = resolve(dirname(fileURLToPath(import.meta.url)), '../../formation/seance');
const ETAPES = resolve(SEANCE, 'etapes');
const POLICES = /\/(Inter-(400|500|600|700)|SpaceGrotesk-(500|600|700))\.woff2$/;   // celles que toute tablette demande
const lire = f => readFileSync(f, 'utf8').replace(/^﻿/, '').replace(/\r\n/g, '\n');
const chemin = (de, vers) => relative(de, vers).replace(/\\/g, '/');
const empreinte = t => createHash('sha256').update(t).digest('hex').slice(0, 10);

let page = lire(resolve(SEANCE, 'participer.source.html'));
const entete = page.slice(0, page.indexOf('</head>'));
const feuilles = [...page.matchAll(/<link rel="stylesheet" href="([^"]+)">\n/g)];
const scripts = [...page.slice(entete.length).matchAll(/<script src="([^"]+)"><\/script>\n/g)];
const tete = [...entete.matchAll(/<script src="([^"]+)"><\/script>\n/g)];

let css = '/* fabriqué par _outils/formation/regrouper.mjs : ne pas modifier ici */\n';
for (const [, href] of feuilles) {
  const f = resolve(SEANCE, href);
  css += `/* ${href} */\n` + lire(f)
    .replace(/@import\s+url\(['"]?fonts\.css['"]?\)\s*;/g, '')            // déjà là, en tête
    .replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (tout, q, u) => {
      if (/^(data:|https?:|#)/.test(u)) return tout;
      const cible = resolve(dirname(f), u);
      if (POLICES.test(cible.replace(/\\/g, '/')) && existsSync(cible)) return `url('data:font/woff2;base64,${readFileSync(cible).toString('base64')}')`;
      return `url('${chemin(ETAPES, cible)}')`;
    }) + '\n';
}
if (/@import/.test(css)) throw new Error('Un @import resterait au milieu de la feuille : à traiter.');

// chaque fichier garde son filet : une erreur dans l'un n'arrête pas les autres, comme avec des balises séparées
let js = '/* fabriqué par _outils/formation/regrouper.mjs : ne pas modifier ici */\n';
for (const [, src] of scripts) {
  const t = lire(resolve(SEANCE, src));
  if (/^(let|const|class)\s/m.test(t)) throw new Error(src + ' : let, const ou class au premier niveau, invisible des autres fichiers une fois regroupé.');
  js += `/* ${src} */\ntry {\n${t}\n} catch (e) { setTimeout(function () { throw e; }); }\n`;
}

const bloc = (liste, texte) => { page = page.replace(liste[0][0], '\u0000'); for (const x of liste.slice(1)) page = page.replace(x[0], ''); page = page.replace('\u0000', () => texte); };
// un fichier refusé ou perdu : la page se recharge seule, à des moments différents d'une tablette à l'autre
const secours = `<script>
var incomplete = false;
function pageIncomplete() {
  if (incomplete) return;
  incomplete = true;
  var n = 9, s = document.getElementById('s-scene');
  try { n = Number(sessionStorage.getItem('seance.essais')) || 0; sessionStorage.setItem('seance.essais', n + 1); } catch (e) { /* sans mémoire : pas de boucle */ }
  if (s) s.innerHTML = '<p style="margin:auto;padding:2rem;text-align:center;font:600 1.4rem/1.4 Inter,system-ui,sans-serif">' + (n < 8 ? 'Un instant, la page se recharge…' : 'La page n’arrive pas. Rechargez-la dans une minute.') + '</p>';
  if (n < 8) setTimeout(function () { location.reload(); }, 2000 + Math.random() * 5000 * (n + 1));
}
window.addEventListener('load', function () { if (!incomplete) try { sessionStorage.removeItem('seance.essais'); } catch (e) { /* rien */ } });
</script>
`;
bloc(feuilles, secours + `<link rel="stylesheet" href="etapes/tablette.css?v=${empreinte(css)}" onerror="pageIncomplete()">\n`);
bloc(tete, tete.map(([, src]) => `<script>\n${lire(resolve(SEANCE, src))}</script>\n`).join(''));
bloc(scripts, `<script src="etapes/tablette.js?v=${empreinte(js)}" onerror="pageIncomplete()"></script>\n`);
page = page.replace('<html lang="fr">', '<!-- fabriqué par _outils/formation/regrouper.mjs depuis participer.source.html : ne pas modifier ici -->\n<html lang="fr">');

const sorties = { 'participer.html': page, 'etapes/tablette.css': css, 'etapes/tablette.js': js };
if (process.argv.includes('--verifier')) {
  const vieux = Object.keys(sorties).filter(f => !existsSync(resolve(SEANCE, f)) || lire(resolve(SEANCE, f)) !== sorties[f]);
  console.log(vieux.length ? 'PÉRIMÉ : ' + vieux.join(', ') + ' — relancer node _outils/formation/regrouper.mjs' : 'La page des tablettes est à jour.');
  process.exit(vieux.length ? 1 : 0);
}
for (const f in sorties) writeFileSync(resolve(SEANCE, f), sorties[f]);
console.log(`${feuilles.length} feuilles et ${scripts.length + tete.length} scripts regroupés ·`, Object.entries(sorties).map(([f, t]) => `${f} ${Math.round(Buffer.byteLength(t) / 1024)} Ko`).join(' · '));
