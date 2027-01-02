/* La paire de clés qui protège les noms des élèves (TP « Point par point »).
 *
 *   node _outils/point-par-point/generer-cle.mjs "<dossier privé>" ["<attendus.json>"]
 *
 *  · la clé PUBLIQUE va dans le dépôt : outils/point-par-point/cle-publique.js.
 *    Elle sait chiffrer, pas déchiffrer : elle peut être lue par tous.
 *  · la clé PRIVÉE va dans le dossier donné, HORS du dépôt et hors OneDrive.
 *    Le fichier porte aussi les réponses attendues (attendus.json), pour
 *    qu'elles ne soient pas dans un dépôt public.
 *
 *  🔴 Refuse d'écraser une clé existante : la perdre rend illisibles les noms
 *  déjà envoyés (le compte de l'élève, lui, reste connu).
 *  Le script n'affiche jamais la clé privée, seulement son empreinte. */
import { webcrypto as c } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ici = dirname(fileURLToPath(import.meta.url));
const depot = resolve(ici, '../..');
const [dossier, attendus] = process.argv.slice(2);
if (!dossier) { console.error('Donner le dossier privé.'); process.exit(1); }
const prive = resolve(dossier);
if (prive.startsWith(depot) || /onedrive/i.test(prive)) {
  console.error('Refusé : ce dossier est dans le dépôt ou dans OneDrive.'); process.exit(1);
}
const fichier = join(prive, 'cle-tp-point-par-point.json');

if (existsSync(fichier)) {
  if (!attendus) { console.error('Une clé existe déjà : ' + fichier + ' — rien n\'a été changé.'); process.exit(1); }
  /* la clé reste, seules les réponses attendues sont mises à jour */
  const t = JSON.parse(readFileSync(fichier, 'utf8'));
  t.attendus = JSON.parse(readFileSync(attendus, 'utf8'));
  writeFileSync(fichier, JSON.stringify(t, null, 2) + '\n');
  console.log('Clé conservée (' + t.empreinte + '), réponses attendues mises à jour.');
  process.exit(0);
}

const paire = await c.subtle.generateKey(
  { name: 'RSA-OAEP', modulusLength: 3072, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
  true, ['encrypt', 'decrypt']);
const pub = await c.subtle.exportKey('jwk', paire.publicKey);
const priv = await c.subtle.exportKey('jwk', paire.privateKey);
const h = Buffer.from(await c.subtle.digest('SHA-256', new TextEncoder().encode(pub.n))).toString('hex');
const empreinte = h.slice(0, 16);

mkdirSync(prive, { recursive: true });
writeFileSync(fichier, JSON.stringify({
  a_lire: 'Clé privée des TP « Point par point ». Elle seule ouvre les noms des élèves. Ne pas la mettre en ligne, dans un dépôt ou dans OneDrive. En garder une copie sur une clé USB.',
  empreinte, cree_le: new Date().toISOString(), cle_privee: priv,
  attendus: attendus ? JSON.parse(readFileSync(attendus, 'utf8')) : {}
}, null, 2) + '\n', { flag: 'wx' });
writeFileSync(join(depot, 'outils/point-par-point/cle-publique.js'),
  '/* Clé PUBLIQUE des TP : elle chiffre le nom des élèves, elle ne sait pas le relire.\n'
  + '   La clé privée est sur le PC du professeur. Fichier écrit par _outils/point-par-point/generer-cle.mjs. */\n'
  + 'window.PPP_CLE = ' + JSON.stringify({ empreinte, jwk: { kty: pub.kty, n: pub.n, e: pub.e, alg: pub.alg, ext: true } }) + ';\n');
console.log('Clé créée, empreinte ' + empreinte);
console.log('Privée   : ' + fichier);
console.log('Publique : outils/point-par-point/cle-publique.js');
