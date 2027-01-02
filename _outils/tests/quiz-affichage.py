"""L'écran projeté de Diapason, question par question, sur plusieurs écrans.

    python -X utf8 _outils/tests/quiz-affichage.py <quiz.json> <dossier_sortie> [k/n] [motif]

<quiz.json> : une liste de quiz ({id, slug, titre, niveau, questions}) —
par exemple l'export de la base (`select … from quiz_quiz`, au format
`supabase db query -o json`) ; il porte les corrigés : JAMAIS dans le dépôt.
[k/n] : ne traiter que la k-ième tranche sur n (plusieurs processus en
parallèle) ; [motif] : seulement les quiz dont le titre le contient.

Chaque quiz est lancé sur un Postgres local jetable (même montage que
quiz-parcours.py), l'écran enseignant avance à la barre d'espace, et à
chaque question puis à chaque correction la page est mesurée sous six
tailles d'écran (projecteur 4:3, 16:9, navigateur hors plein écran) :
  · texte posé sur un autre texte, une image ou un cadre (chevauchement) ;
  · texte coupé (hors de l'écran ou du cadre) ;
  · contenu qui oblige à faire défiler ;
  · formule que KaTeX n'a pas su lire.
Sept joueurs fictifs répondent (trois justes, quatre faux) : la correction
est aussi pleine qu'en classe. Le banc relève aussi la plus forte réduction
de l'écran (ajuster(), quiz-animer.js) et le plus petit texte, en pixels.
Sortie : rapport.json et une capture par défaut (la première taille où il
apparaît).
"""
import functools
import http.server
import importlib.util
import json
import re
import sys
import threading
from pathlib import Path

ICI = Path(__file__).parent
ARGS = sys.argv[1:]
sys.argv = sys.argv[:1]          # quiz-parcours lirait le 1er argument comme dossier de captures
_spec = importlib.util.spec_from_file_location('quiz_dossiers_parcours', ICI / 'quiz-dossiers-parcours.py')
qd = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(qd)
qp, RACINE, PROF = qd.qp, qd.RACINE, qd.PROF

ECRANS = [(1024, 768), (1024, 650), (1280, 720), (1280, 610), (1366, 657), (1920, 969)]

MESURE = r"""() => {
  const cadre = document.querySelector('.scene .cadre');
  if (!cadre) return [{genre: 'absent', detail: 'pas de scène'}];
  const corps = cadre.querySelector('.corps');
  const W = innerWidth, H = innerHeight, out = [];
  const nom = e => !e ? '?' : (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : e.tagName.toLowerCase());
  const bloc = n => {
    let e = n.nodeType === 3 ? n.parentElement : n;
    const k = e.closest('.katex'); if (k) e = k.parentElement;
    while (e && e !== cadre) {
      const d = getComputedStyle(e).display;
      if (!d.startsWith('inline') && d !== 'contents') return e;
      e = e.parentElement;
    }
    return cadre;
  };
  const inter = (a, b) => {
    const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    return w > 3 && h > 3 ? w * h : 0;
  };
  // 1. les lignes de texte (formules comprises), rangées par bloc
  const textes = [];
  const tw = document.createTreeWalker(cadre, NodeFilter.SHOW_TEXT);
  for (let n = tw.nextNode(); n; n = tw.nextNode()) {
    if (!n.textContent.trim() || n.parentElement.closest('.katex-mathml')) continue;
    const r = document.createRange(); r.selectNodeContents(n);
    for (const x of r.getClientRects()) if (x.width > 1 && x.height > 1) textes.push({r: x, n, b: bloc(n), t: n.textContent.trim().slice(0, 40)});
  }
  // ce qui est caché par le défilement de .corps ne se voit pas : compté à part
  const kv = corps && corps.getBoundingClientRect();
  const cache = t => corps && corps.contains(t.n) && (t.r.bottom > kv.bottom + 1 || t.r.top < kv.top - 1);
  const caches = textes.filter(cache);
  for (const t of caches) if (t.r.top < kv.top - 1 && corps.scrollTop === 0) out.push({genre: 'coupé', detail: 'au-dessus de la zone visible : ' + nom(t.b) + ' « ' + t.t + ' »'});
  textes.splice(0, textes.length, ...textes.filter(t => !cache(t)));
  // 2. les boîtes visibles : images, cadres, fonds (hors formules)
  const boites = [];
  for (const e of cadre.querySelectorAll('*')) {
    if (e === corps || e.closest('.katex')) continue;
    const s = getComputedStyle(e), r = e.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || s.visibility === 'hidden') continue;
    const bord = ['Top', 'Right', 'Bottom', 'Left'].some(c => parseFloat(s['border' + c + 'Width']) > 0 && s['border' + c + 'Style'] !== 'none');
    const fond = (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent') || s.backgroundImage !== 'none';
    let rr = r;
    if (corps && corps.contains(e)) {   // la part visible seulement : le reste est sous le défilement
      const k = corps.getBoundingClientRect();
      const top = Math.max(r.top, k.top), bottom = Math.min(r.bottom, k.bottom);
      if (bottom - top < 2) continue;
      rr = {left: r.left, right: r.right, top, bottom};
    }
    if (e.tagName === 'IMG' || e.tagName === 'svg' || bord || fond) boites.push({r: rr, e});
  }
  // 3. texte sur texte
  for (let i = 0; i < textes.length; i++) for (let j = i + 1; j < textes.length; j++) {
    const a = textes[i], b = textes[j];
    if (a.b === b.b || a.b.contains(b.b) || b.b.contains(a.b)) continue;
    if (inter(a.r, b.r) > 20) out.push({genre: 'chevauchement', detail: nom(a.b) + ' « ' + a.t + ' » / ' + nom(b.b) + ' « ' + b.t + ' »'});
  }
  // 4. texte sur une boîte qui ne le contient pas
  for (const t of textes) for (const x of boites) {
    if (x.e.contains(t.n) || x.e === cadre || x.e.contains(t.b)) continue;
    if (inter(t.r, x.r) > 40) out.push({genre: 'chevauchement', detail: nom(t.b) + ' « ' + t.t + ' » sur ' + nom(x.e)});
  }
  // 5. texte coupé, hors de l'écran ou du cadre
  const c = cadre.getBoundingClientRect();
  for (const t of textes) {
    const r = t.r;
    if (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1) out.push({genre: 'coupé', detail: 'hors de l\'écran : ' + nom(t.b) + ' « ' + t.t + ' »'});
    else if (r.left < c.left - 1 || r.top < c.top - 1 || r.right > c.right + 1 || r.bottom > c.bottom + 1) out.push({genre: 'coupé', detail: 'hors du cadre : ' + nom(t.b) + ' « ' + t.t + ' »'});
  }
  const tete = cadre.querySelector('.tete');
  if (tete && tete.scrollWidth > tete.clientWidth + 1) out.push({genre: 'coupé', detail: 'la tête déborde de ' + (tete.scrollWidth - tete.clientWidth) + ' px'});
  // 6. défilement nécessaire
  if (corps && corps.scrollHeight > corps.clientHeight + 2) out.push({genre: 'défilement', detail: (corps.scrollHeight - corps.clientHeight) + ' px cachés sous le pied'});
  // 7. formule illisible
  for (const e of cadre.querySelectorAll('.katex-error, .tex-brut')) out.push({genre: 'formule', detail: e.textContent.slice(0, 60)});
  const vus = new Set();
  return out.filter(x => { const k = x.genre + x.detail; if (vus.has(k)) return false; vus.add(k); return true; });
}"""


PETIT = """() => { const c = document.querySelector('.scene .corps'), z = parseFloat(c.style.zoom || 1); let m = 99, q = '';
  const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) { const e = n.parentElement; if (!n.textContent.trim() || e.closest('.katex')) continue;
    const s = e.closest('svg'), k = s ? s.getBoundingClientRect().width / s.viewBox.baseVal.width / z : 1, t = parseFloat(getComputedStyle(e).fontSize) * k * z;
    if (t < m) { m = t; q = n.textContent.trim().slice(0, 30); } }
  return [z, Math.round(m * 10) / 10, q]; }"""


def juste_de(q):
    """la bonne réponse, avec le vrai mélange de la partie"""
    if q['type'] == 'assoc':
        return {'paires': [[g, d] for d, g in enumerate(q['melange'])]}
    if q['type'] == 'ordre':
        return {'ordre': [q['melange'].index(k) for k in range(len(q['items']))]}
    return qp.qb.bonne_reponse(q)[1]


def autre_reponse(q, k):
    """une réponse fausse plausible, différente d'un joueur à l'autre"""
    t = q['type']
    if t in ('qcm', 'vf'):
        n = len(q.get('options') or [0, 1]); faux = [i for i in range(n) if i not in q['correct']]
        return {'choix': [faux[k % len(faux)]]}
    if t == 'num':
        p = q['num'].get('pieges') or []; v = p[k % len(p)]['valeur'] if p else q['num']['valeur'] * 3 + k
        return {'valeur': v, 'unite': q['num'].get('unite') or ''}
    if t == 'mot':
        p = q['mot'].get('pieges') or []
        return {'texte': p[k % len(p)]['mot'] if p else f'essai {k}'}
    if t == 'reglage':
        p = q['reglage'].get('pieges') or []
        return {'f': p[k % len(p)]['f'] if p else q['reglage']['f']['min'] + k}
    if t == 'axe':
        a = q['axe']; return {'places': [[i, a['min'] + (a['max'] - a['min']) * (i + k + 1) / 12] for i in range(len(a['etiquettes']))]}
    if t == 'tri':
        return {'tri': [[i, (i + k) % len(q['tri']['boites'])] for i in range(len(q['tri']['cartes']))]}
    if t == 'curseur':
        return {'valeur': q['curseur']['min']}
    if t == 'zone':
        return {'x': 5 + 9 * k, 'y': 8}
    return {}


def main():
    source, sortie = Path(ARGS[0]), Path(ARGS[1])
    tranche = ARGS[2] if len(ARGS) > 2 else '1/1'
    motif = ARGS[3].lower() if len(ARGS) > 3 else ''
    k, n = map(int, tranche.split('/'))
    sortie.mkdir(parents=True, exist_ok=True)
    donnees = json.loads(source.read_text(encoding='utf-8'))
    tous = donnees['rows'] if isinstance(donnees, dict) else donnees
    tous = sorted(tous, key=lambda z: z['titre'])
    liste = [z for i, z in enumerate(tous) if i % n == k - 1 and motif in z['titre'].lower()]

    base, relais, stats = qd.Base(), qp.Relais(), {}
    with base.verrou:
        cur = base.c.cursor()
        for z in liste:
            cur.execute("insert into public.quiz_quiz (id, slug, titre, niveau, questions, auteur, salle) "
                        "values (%s, %s, %s, %s, %s, %s, public.quiz_code_salle())",
                        (z['id'], z['slug'], z['titre'], z.get('niveau'), json.dumps(z['questions']), PROF))
        base.c.commit()
    port = qp.qb.port_libre()

    class Muet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    serveur = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Muet, directory=str(RACINE)))
    threading.Thread(target=serveur.serve_forever, daemon=True).start()
    site = f'http://127.0.0.1:{port}/outils/quiz/'
    rapport, serres = [], []
    try:
        with qp.sync_playwright() as p:
            nav = p.chromium.launch()
            ctx = nav.new_context(viewport={'width': 1280, 'height': 720}, reduced_motion='reduce')
            qd.brancher(ctx, base, relais, stats)
            pg = ctx.new_page()
            pg.on('dialog', lambda d: d.accept())
            pg.on('pageerror', lambda e: qp.FAUTES.append('erreur JS : ' + str(e)))
            pg.goto(site + 'animer.html')
            pg.fill('#c-mail', 'prof@exemple.fr'); pg.fill('#c-mdp', 'x'); pg.click('#f-cnx button')
            pg.wait_for_selector('#b-nouveau, [data-lancer], .vignettes', state='attached')
            for z in liste:
                st, r = base.rpc('authenticated', PROF, 'quiz_lancer', {'p_quiz': z['id'], 'p_groupe': 'Banc', 'p_options': {'pari': False}})
                if st != 200:
                    rapport.append({'quiz': z['titre'], 'q': 0, 'vue': '-', 'ecran': '-', 'genre': 'lancement', 'detail': str(r)})
                    continue
                pid = r['id']
                joueurs = [base.rpc('anon', None, 'quiz_rejoindre', {'p_pin': r['pin'], 'p_pseudo': f'Joueur {j}'})[1]['jeton'] for j in range(7)]
                pg.set_viewport_size({'width': 1280, 'height': 720})
                pg.evaluate("id => localStorage.setItem('quiz.animation', id)", pid)
                pg.goto(site + 'animer.html')
                pg.wait_for_selector('.accueil .pin')
                nq = len(z['questions'])
                for i in range(nq):
                    pg.keyboard.press('Space')
                    pg.wait_for_function("i => document.querySelector('#rond') && (document.querySelector('.q-num')||{}).textContent.startsWith('Question ' + (i + 1) + ' ')", arg=i)
                    for vue in ('question', 'correction'):
                        if vue == 'correction':
                            with base.verrou:
                                qj = base.c.execute('select questions->%s::integer from public.quiz_parties where id = %s', (i, pid)).fetchone()[0]
                            for j, jeton in enumerate(joueurs):
                                rep = autre_reponse(qj, j) if j % 2 or j == 6 else juste_de(qj)
                                base.rpc('anon', None, 'quiz_repondre', {'p_jeton': jeton, 'p_idx': i, 'p_reponse': rep})
                            pg.wait_for_timeout(150)
                            if not pg.locator('.scene .correction').count():      # tout le monde a répondu : elle peut venir seule
                                pg.keyboard.press('Space')
                            pg.wait_for_selector('.scene .correction', state='attached')
                        pg.evaluate('document.fonts.ready')
                        deja = set()
                        for w, h in ECRANS:
                            pg.set_viewport_size({'width': w, 'height': h})
                            pg.evaluate('new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))')
                            pg.wait_for_timeout(30)
                            # les images de l'énoncé et de la correction, chargées
                            pg.evaluate("Promise.all([...document.querySelectorAll('.scene img')].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })))")
                            z0, px, quoi = pg.evaluate(PETIT)
                            serres.append((z0, px, f'{z["titre"][:34]} q{i + 1} {vue} {w}x{h} « {quoi} »'))
                            fautes = pg.evaluate(MESURE)
                            for f in fautes:
                                rapport.append({'quiz': z['titre'], 'niveau': z.get('niveau'), 'q': i + 1, 'type': z['questions'][i]['type'],
                                                'vue': vue, 'ecran': f'{w}x{h}', **f})
                                cle = (vue, f['genre'])
                                if cle not in deja:
                                    deja.add(cle)
                                    nomf = re.sub(r'[^a-z0-9]+', '-', z['slug'].lower())[:40] + f'-q{i + 1:02d}-{vue}-{f["genre"]}-{w}x{h}.png'
                                    pg.screenshot(path=str(sortie / nomf))
                        pg.set_viewport_size({'width': 1280, 'height': 720})
                    pg.keyboard.press('Space')
                    pg.wait_for_selector('.scene .classement', state='attached')
                base.rpc('authenticated', PROF, 'quiz_piloter', {'p_partie': pid, 'p_action': 'fin'})
                print(f'· {z["titre"][:60]} : {nq} q., {sum(1 for x in rapport if x["quiz"] == z["titre"])} constats', flush=True)
            nav.close()
    finally:
        serveur.shutdown()
        base.fermer()
        (sortie / f'rapport-{k}-{n}.json').write_text(json.dumps(rapport, ensure_ascii=False, indent=1), encoding='utf-8')
    if qp.FAUTES:
        print('fautes :', qp.FAUTES[:10])
    print(f'{len(liste)} quiz, {len(rapport)} constats')
    if serres:
        print(f'écran réduit sous 80 % : {sum(1 for s in serres if s[0] < .8)} fois sur {len(serres)} ; texte sous 12 px : {sum(1 for s in serres if s[1] < 12)} fois')
        for s in sorted(serres)[:4] + sorted(serres, key=lambda s: s[1])[:4]:
            print(f'    réduit à {s[0]:.2f}, plus petit texte {s[1]} px — {s[2]}')


if __name__ == '__main__':
    main()
