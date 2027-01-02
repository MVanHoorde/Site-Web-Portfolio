"""Les trois types du 074 au navigateur, sur la vraie base : « Légende le schéma »,
« Monte le protocole », « Trace la flèche ».

    python _outils/tests/quiz-legende-parcours.py [dossier_captures] [classe|fin|solo]

Même montage que quiz-types-parcours.py (Postgres jetable, Playwright, rien ne
sort de la machine).
  classe  un écran projeté (1280 × 720) et trois appareils tactiles : iPad couché,
          iPad debout, téléphone. Étiquettes touchées, glissées, reprises ;
          protocole réordonné à la poignée et aux boutons ; flèche tirée, touchée,
          ajustée. Un quatrième joueur envoie des réponses fabriquées. Trois
          questions ordinaires, puis les trois plus chargées que le format permet.
          Chaque quiz_etat reçu pendant une question est relu en JSON : aucune clé
          ni aucun texte de la réponse ne doit y être.
  fin     ce qui est placé part tout seul à la fin du temps, sans pari ; puis une
          courte partie en mise libre.
  solo    tout au clavier, sans souris ni doigt.
"""
import functools
import http.server
import importlib.util
import json
import re
import sys
import threading
from pathlib import Path

_spec = importlib.util.spec_from_file_location('quiz_types_parcours', Path(__file__).with_name('quiz-types-parcours.py'))
qt = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(qt)
qp = qt.qp
verifier, attendre, capture = qp.verifier, qp.attendre, qp.capture


def doigt(e, points):
    """Le doigt s'arrête avant de lâcher. Lancé, Chromium avale la touche qui suit : vérifié sur une page nue."""
    qt.doigt(e, list(points) + [points[-1], points[-1]])


# Un montage dessiné pour le banc : le navigateur le reçoit du test, pas du dépôt.
SVG = {
    'banc-large.svg': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400"><rect width="600" height="400" fill="#fff"/><g fill="none" stroke="#1c1813" stroke-width="4">'
                      '<path d="M90 60v170h80V60"/><path d="M90 130h80" stroke="#1f3b6e"/><path d="M250 40v140l-50 120h130l-50-120V40"/><path d="M215 262h100" stroke="#1f3b6e"/><rect x="400" y="120" width="140" height="160"/><path d="M430 200h80M400 330h140"/></g></svg>',
    'banc-haut.svg': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 420"><rect width="300" height="420" fill="#fff"/><g fill="none" stroke="#1c1813" stroke-width="4"><path d="M150 20v240M120 20h60M130 60h40v180h-40zM110 300h80v90h-80zM60 400h180M60 400V40h60"/></g></svg>',
}
LONG = ' en gardant la même verrerie, sans jamais la poser sur la paillasse mouillée'
QUIZ = {
    'slug': 'banc-074', 'titre': 'Banc : trois types', 'niveau': '2de',
    'questions': [
        {'type': 'legende', 'enonce': 'Légende le schéma du dosage par étalonnage.', 'temps': 90, 'notion': 'Verrerie', 'cours': 'La fiole jaugée mesure un seul volume, avec précision.',
         'legende': {'src': 'assets/img/quiz/banc-large.svg', 'alt': 'Trois récipients posés sur une paillasse',
                     'points': [{'x': 21, 'y': 20, 't': 'pipette jaugée'}, {'x': 24, 'y': 30, 't': 'trait de jauge'}, {'x': 44, 'y': 60, 't': 'fiole jaugée'},
                                {'x': 78, 'y': 45, 't': 'balance'}, {'x': 78, 'y': 84, 't': 'paillasse'}],
                     'leurres': ['bécher', 'éprouvette graduée']}},
        {'type': 'protocole', 'enonce': 'Prépare 100 mL d’une solution par dissolution.', 'temps': 120, 'notion': 'Dissolution', 'cours': 'On complète toujours au trait de jauge en dernier.',
         'protocole': {'etapes': ['Peser le solide dans une coupelle.', 'Verser le solide dans la fiole jaugée avec un entonnoir.', 'Ajouter de l’eau distillée jusqu’aux trois quarts.',
                                  'Boucher et agiter pour dissoudre.', 'Compléter jusqu’au trait de jauge.'],
                       'intrus': [['Chauffer la fiole jaugée.', 'Une fiole jaugée ne se chauffe pas : son volume changerait.'], ['Prélever le solide avec une pipette.', 'Une pipette prélève un liquide.']]}},
        {'type': 'vecteur', 'enonce': 'Trace la somme des forces $\\sum\\vec{F}$ qui s’exercent sur la barque.', 'temps': 90, 'notion': 'Forces', 'cours': 'On met les vecteurs bout à bout.',
         'vecteur': {'l': 14, 'h': 9, 'origine': [3, 6], 'valeur': [4, -3], 'tolerance': 0.5, 'nom': '∑F', 'echelle': '1 carreau pour 100 N',
                     'donnes': [{'de': [3, 6], 'v': [4, 0], 'nom': 'F', 'indice': '1', 'couleur': 'violet'}, {'de': [3, 6], 'v': [0, -3], 'nom': 'F', 'indice': '2', 'couleur': 'bleu'}],
                     'pieges': [{'v': [4, 3], 'message': 'PIEGE-BANC : la seconde force est vers le haut.'}]}},
        {'type': 'legende', 'enonce': 'Légende le montage de chauffage à reflux, du bas vers le haut, sans oublier le sens de circulation de l’eau.', 'temps': 120, 'notion': 'Montage',
         'legende': {'src': 'assets/img/quiz/banc-haut.svg', 'alt': 'Un montage vertical',
                     'points': [{'x': x, 'y': y, 't': t} for x, y, t in ((50, 4, 'sortie de l’eau froide du réfrigérant'), (43, 16, 'arrivée de l’eau froide du réfrigérant'), (57, 18, 'réfrigérant à eau'),
                                                                        (50, 50, 'colonne'), (40, 74, 'ballon'), (62, 76, 'mélange réactionnel, avec pierre ponce'), (50, 93, 'chauffe-ballon'), (20, 40, 'potence'))],
                     'leurres': ['erlenmeyer posé sur un support élévateur', 'ampoule à décanter', 'thermomètre']}},
        {'type': 'protocole', 'enonce': 'Remets dans l’ordre le protocole complet du dosage.', 'temps': 180, 'notion': 'Dosage',
         'protocole': {'etapes': [f'Étape {m} :' + LONG + '.' for m in ('une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept')],
                       'intrus': [[f'Faux pas {m} :' + LONG + '.', 'POURQUOI-BANC : cette étape fausse la mesure, car le volume n’est plus connu.'] for m in ('A', 'B', 'C', 'D')]}},
        {'type': 'vecteur', 'enonce': 'Trace le vecteur vitesse de la balle au point de départ, pour une vitesse de norme 5 m/s, selon la tangente.', 'temps': 90, 'notion': 'Vitesse',
         'vecteur': {'l': 20, 'h': 8, 'pas': 0.5, 'origine': [1.5, 7], 'valeur': [12, -5.5], 'tolerance': 0.5, 'nom': 'v', 'indice': 'balle',
                     'donnes': [{'de': [1, 1], 'v': [1, 0], 'nom': 'AB', 'couleur': 'or'}]}},
    ]
}
TAILLES = {'iPad couché': (1024, 768), 'iPad debout': (768, 1024), 'Téléphone': (390, 844)}
RANGS = {}          # texte d'une étiquette → rang de son repère


def contexte(nav, base, relais, stats, taille, tactile):
    ctx = nav.new_context(viewport={'width': taille[0], 'height': taille[1]}, is_mobile=tactile, has_touch=tactile, reduced_motion='reduce')
    qp.brancher_contexte(ctx, base, relais, stats)
    for nom, svg in SVG.items():
        ctx.route('**/' + nom, lambda route, request, svg=svg: route.fulfill(status=200, content_type='image/svg+xml', body=svg))
    return ctx


def surveiller(pg, nom, vus):
    """Ce que quiz_etat envoie pendant la question, lu en JSON."""
    def lu(rep):
        if not rep.url.endswith('/rpc/quiz_etat'):
            return
        try:
            e = rep.json()
        except Exception:
            return
        if not e or e.get('phase') != 'question':
            return
        q = e['question']; t = q['type']; z = q[t]; tout = json.dumps(e, ensure_ascii=False)
        vus.append(t)
        permis = {'legende': {'src', 'alt', 'points', 'etiquettes'}, 'protocole': {'cartes'},
                  'vecteur': {'l', 'h', 'pas', 'origine', 'nom', 'indice', 'echelle', 'donnes'}}[t]
        verifier(set(z) <= permis, f'fuite ({nom}, {t}) : clés {set(z) - permis}')
        verifier('correction' not in e and not re.search(r'PIEGE-BANC|POURQUOI-BANC|se chauffe pas|"valeur"|"tolerance"|"leurres"|"intrus"|"etapes"|"cours"', tout), f'fuite ({nom}, {t}) : {tout[:300]}')
        if t == 'legende':
            verifier(all(set(p) == {'x', 'y'} for p in z['points']) and [x['id'] for x in z['etiquettes']] == list(range(len(z['etiquettes']))), f'fuite : {z}')
        if t == 'protocole':
            verifier(all(set(c) == {'id', 'texte'} for c in z['cartes']) and [c['id'] for c in z['cartes']] == list(range(len(z['cartes']))), f'fuite : {z}')
    pg.on('response', lu)


def milieu(loc):
    b = loc.bounding_box()
    return b['x'] + b['width'] / 2, b['y'] + b['height'] / 2


def exact(texte):
    return re.compile(r'^\d*' + re.escape(texte))


# ------------------------------------------------------------------
#  Répondre, au doigt
# ------------------------------------------------------------------
def legender(e, q, mode, complet):
    l = q['legende']; t = [p['t'] for p in l['points']]; n = len(t)
    if mode == 'partiel':            # deux étiquettes échangées
        t[0], t[1] = t[1], t[0]
    elif mode == 'faux':             # chacune au repère suivant
        t = t[1:] + t[:1]
    puce = lambda x: e.locator('.lg-puce').filter(has_text=exact(x)).first
    repere = lambda i: e.locator(f'.lg-repere[data-r="{i}"]')
    attendre([e], lambda: e.evaluate('() => { const i = document.querySelector(".lg-image img"); return i.complete && i.naturalWidth > 0; }'), 5); e.wait_for_timeout(40)
    # chaque repère se touche sur 40 px au moins, sans qu'un voisin le couvre
    durs = e.evaluate("""() => [...document.querySelectorAll('.lg-repere')].map(b => { const r = b.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
        return [[0, 0], [19.5, 0], [-19.5, 0], [0, 19.5], [0, -19.5]].every(([a, c]) => { const z = document.elementFromPoint(x + a, y + c); return y + c < 0 || y + c > innerHeight || (z && z.closest('.lg-repere') === b); }) ? null : b.dataset.r; }).filter(x => x != null)""")
    verifier(not durs, f'légende : repères difficiles à toucher {durs}')
    verifier(e.locator('#b-valider').is_disabled(), 'légende : envoi possible sans rien poser')
    for i, x in enumerate(t):
        p = puce(x); p.scroll_into_view_if_needed()
        if complet and i == 1:                         # glissée au doigt
            e.evaluate('() => document.querySelector(".lg-image").scrollIntoView({ block: "center" })')
            a, b = milieu(p), milieu(repere(i)); doigt(e, [a, ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), b]); e.wait_for_timeout(60)
        elif complet and i == 2:                       # le repère d'abord, l'étiquette ensuite
            repere(i).tap(); p.tap()
        else:
            p.tap()
            verifier(p.get_attribute('aria-pressed') == 'true', 'légende : l’étiquette touchée n’est pas choisie')
            if i == 1:
                capture(e, f'choix-{mode}')
            repere(i).tap()
        verifier(x in repere(i).locator('.sr').inner_text(), f'légende : « {x} » n’est pas sur le repère {i + 1} ({repere(i).locator(".sr").inner_text()})')
    if complet:                                        # une étiquette posée se reprend, et se glisse dehors
        repere(0).tap(); verifier('vide' in repere(0).locator('.sr').inner_text() and e.locator('#b-valider').is_disabled(), 'légende : l’étiquette ne se reprend pas')
        repere(0).tap(); a = milieu(repere(3)); doigt(e, [a, (a[0] + 30, a[1] + 30), (a[0], 5)]); e.wait_for_timeout(60)
        verifier('vide' in repere(3).locator('.sr').inner_text(), 'légende : glissée dehors, l’étiquette est restée')
        puce(t[3]).tap(); repere(3).tap()
    verifier(e.locator('.lg-repere.plein').count() == n and not e.locator('#b-valider').is_disabled(), 'légende : tout n’est pas posé')


def monter(e, q, mode, complet):
    p = q['protocole']; et = list(p['etapes'])
    carte = lambda x: e.locator('.pr-carte').filter(has_text=x).first
    li = lambda x: e.locator('.pr-suite li').filter(has_text=x).first
    lire = lambda: [x.strip() for x in e.locator('.pr-suite li .texte').all_inner_texts()]
    verifier(e.locator('#b-valider').is_disabled(), 'protocole : envoi possible à vide')

    def prendre(x):
        carte(x).scroll_into_view_if_needed(); carte(x).tap(); e.wait_for_timeout(270)
    if mode == 'faux':
        for x in p['intrus']:
            prendre(x[0])
        return
    if mode == 'partiel':                              # une étape oubliée, un intrus
        for x in et[:-1] + [p['intrus'][0][0]]:
            prendre(x)
        return
    depart = et if not complet else [et[1], et[0], p['intrus'][0][0]] + et[3:] + [et[2]]
    for x in depart:
        prendre(x)
    if complet:
        li(p['intrus'][0][0]).locator('.pr-retirer').tap()
        verifier(carte(p['intrus'][0][0]).count() == 1 and len(lire()) == len(et), 'protocole : la carte retirée n’est pas revenue dans la pile')
        li(et[0]).locator('[data-dir="-1"]').tap()
        verifier(lire()[:2] == et[:2], f'protocole : ▲ n’a pas échangé les étapes ({lire()[:2]})')
        # la dernière remonte à sa place, tirée par sa poignée
        li(et[2]).scroll_into_view_if_needed()
        a, c = milieu(li(et[2]).locator('.poignee')), e.locator('.pr-suite li').nth(2).bounding_box()
        doigt(e, [a, (a[0], (a[1] + c['y']) / 2), (a[0], c['y'] + 4)])
        # ailleurs que sur la poignée, le doigt fait défiler, il ne range rien
        b = li(et[4]).locator('.texte').bounding_box(); doigt(e, [(b['x'] + 30, b['y'] + 10), (b['x'] + 30, b['y'] - 90)])
    verifier(lire() == et, f'protocole : attendu {et}, lu {lire()}')


def point(e, v, x, y):
    return e.evaluate("""([x, y]) => { const m = document.querySelector('.vec-dessin svg').getScreenCTM(); return [m.a * x * 40 + m.e, m.d * y * 40 + m.f]; }""", [x, y])


def flecher(e, q, mode, complet):
    v = q['vecteur']; o, a = v['origine'], v['valeur']
    cible = {'juste': a, 'partiel': [a[0], -a[1]] if q['vecteur'].get('pieges') else [a[0] - 4, a[1] + 2], 'faux': [1, 1 if o[1] < v['h'] else 0]}[mode]
    fin = [o[0] + cible[0], o[1] + cible[1]]
    e.locator('.vec-dessin').scroll_into_view_if_needed()
    verifier(e.locator('#b-valider').is_disabled(), 'flèche : envoi possible sans flèche')
    if complet:                                        # tirée depuis le rond, un carreau trop loin, puis ajustée au bouton
        p0, p1 = point(e, v, *o), point(e, v, fin[0] + v.get('pas', 1), fin[1])
        doigt(e, [p0, ((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 - 20), p1])
        verifier(e.locator('.vf.mienne').count() == 1, 'flèche : la tirer depuis le rond n’a rien tracé')
        e.locator('.vec-pas .vp1').tap()
    else:
        e.touchscreen.tap(*point(e, v, *fin))
    lu = e.inner_text('.vec-dit')
    attendu = e.evaluate('v => v', str(abs(cible[0])).replace('.', ','))
    verifier(attendu in lu, f'flèche : {cible} attendu, lu « {lu} »')


GESTES = {'legende': legender, 'protocole': monter, 'vecteur': flecher}


def sans_defaut(pg, quoi, projete=False):
    (qt.deborde if projete else qt.telephone_deborde)(pg, quoi)
    abim = pg.evaluate("() => [...document.querySelectorAll('.lg-image img')].filter(i => i.complete && !i.naturalWidth).length")
    verifier(not abim, f'{quoi} : image absente')
    verifier('\u20d7' not in pg.evaluate("() => [...document.querySelectorAll('.vec-svg text, .vec-dit, .barres, .verdict')].map(x => x.textContent).join('')"), f'{quoi} : un nom porte U+20D7 au lieu d’une flèche dessinée')


def classe(nav, base, relais, stats, site):
    vus = []
    prof = qt.page_de(contexte(nav, base, relais, stats, (1280, 720), False), 'prof')
    prof.goto(site + 'animer.html')
    prof.fill('#c-mail', 'prof@exemple.fr'); prof.fill('#c-mdp', 'x'); prof.click('#f-cnx button')
    prof.set_input_files('#f-import', files=[{'name': 'q.json', 'mimeType': 'application/json', 'buffer': json.dumps(QUIZ).encode()}])
    prof.wait_for_selector('[data-lancer]', timeout=15000)
    prof.click('[data-apercu]'); prof.wait_for_selector('#apercu-corps section')
    for nom in ('Légende le schéma', 'Monte le protocole', 'Trace la flèche'):
        verifier(nom.lower() in prof.inner_text('#apercu-corps').lower(), f'aperçu : « {nom} » absent')
    capture(prof, 'prof-apercu')
    prof.locator('#d-apercu .boutons button').first.click()
    prof.click('[data-lancer]'); prof.fill('#l-groupe', '2de'); prof.click('#l-ok')
    prof.wait_for_selector('.accueil .pin')
    pin = re.sub(r'\D', '', prof.inner_text('.accueil .pin'))
    tels = {}
    for nom, t in TAILLES.items():
        pg = qt.page_de(contexte(nav, base, relais, stats, t, True), nom); surveiller(pg, nom, vus)
        pg.goto(site + '?pin=' + pin); pg.wait_for_selector('#pseudo'); pg.fill('#pseudo', nom); pg.locator('button[type=submit]').click()
        tels[nom] = pg
    pages = [prof] + list(tels.values())
    tordu = base.rpc('anon', None, 'quiz_rejoindre', {'p_pin': pin, 'p_pseudo': 'Tordu'})[1]['jeton']
    tordues = [{'legende': [None, 'x', [0, 'y'], [0, 0], [0, 1], ['00', 2], [3, 99], {'a': 1}]}, {'protocole': [0, 0, 1, 1, '2', None]}, {'v': ['4', None]},
               {'legende': [[i, 0] for i in range(11)]}, {'protocole': {'length': 3}}, {'v': [1e300, 5]}]
    verifier(attendre(pages, lambda: prof.locator('#inscrits button').count() == 4, 20), 'les trois appareils n’entrent pas')
    modes = ['juste', 'partiel', 'faux']
    for k, q in enumerate(QUIZ['questions']):
        t, charge = q['type'], k > 2
        prof.keyboard.press('Space')
        verifier(attendre(pages, lambda: all(p.locator('#' + t).count() for p in tels.values()) and prof.locator('.q-enonce').count(), 15), f'question {k + 1} absente')
        s = base.rpc('anon', None, 'quiz_repondre', {'p_jeton': tordu, 'p_idx': k, 'p_reponse': tordues[k]})[0]
        verifier(s == 200, f'question {k + 1} : réponse tordue refusée ({s})')
        prof.wait_for_timeout(250)
        for nom, p in tels.items():
            sans_defaut(p, f'question {k + 1}, {nom}'); capture(p, f'q{k + 1}-{TAILLES[nom][0]}')
        sans_defaut(prof, f'question {k + 1}, tableau', True); capture(prof, f'prof-q{k + 1}')
        for i, (nom, p) in enumerate(tels.items()):
            m = modes[(i + k) % 3]
            GESTES[t](p, q, m, m == 'juste' and not charge)
            capture(p, f'pose{k + 1}-{TAILLES[nom][0]}')
            p.locator('#b-valider').tap()
        verifier(attendre(pages, lambda: prof.locator('.correction').count() > 0 and all(p.locator('.verdict').count() for p in tels.values()), 15), f'question {k + 1} : pas de correction')
        prof.wait_for_timeout(200)
        for i, (nom, p) in enumerate(tels.items()):
            m, c, lu = modes[(i + k) % 3], p.locator('.verdict').get_attribute('class'), p.inner_text('.verdict')
            attendu = m if m != 'partiel' or not (t == 'vecteur' and charge) else ('partiel' if 'partiel' in c else 'faux')
            verifier(attendu in c, f'question {k + 1}, {m} : verdict {c} « {lu} »')
            if m == 'partiel':                                                  # ce qui était juste, dit en clair, même quand un piège est reconnu
                verifier({2: 'Norme juste', 5: 'Direction et sens justes'}.get(k, ' sur ') in lu, f'question {k + 1}, {m} : « {lu} »')
            n = len(q[t].get('points', q[t].get('etapes', [])))
            if m == 'partiel' and t != 'vecteur':
                phrase = f'{n - 2} étiquettes bien posées sur {n}' if t == 'legende' else f'{n - 1} étapes bien rangées sur {n}, moins 1 intrus'
                verifier(phrase in lu, f'question {k + 1} : « {lu} » au lieu de « {phrase} »')
            if m == 'partiel' and k == 2:
                verifier('PIEGE-BANC' in p.inner_text('main'), 'flèche : le piège n’est pas expliqué')
            sans_defaut(p, f'correction {k + 1}, {nom}')
            capture(p, f'c{k + 1}-{TAILLES[nom][0]}-{m}')
        sans_defaut(prof, f'correction {k + 1}, tableau', True); capture(prof, f'prof-c{k + 1}')
        corps = prof.inner_text('.scene .corps')
        verifier(all(int(x) <= 100 for x in re.findall(r'(\d+)\s*%', corps)), f'correction {k + 1} : plus de 100 %')
        if k == 2:
            verifier(prof.locator('.vf.report').count() == 2 or prof.locator('.vf.report').count() == 1, 'somme des forces : pas de construction bout à bout')
            verifier('Flèche tracée : 4 carreaux vers la droite, 3 carreaux vers le bas' in corps, 'flèche : le piège n’est pas nommé au tableau')
        prof.keyboard.press('Space'); prof.wait_for_timeout(150)
    verifier(set(vus) == set(GESTES), f'fuite : types relus {set(vus)}')
    print('  quiz_etat relu en JSON pendant les questions :', {t: vus.count(t) for t in GESTES})


def lancer(base, options):
    code, r = base.rpc('authenticated', qp.PROF, 'quiz_importer', {'p_quiz': QUIZ})
    code, r = base.rpc('authenticated', qp.PROF, 'quiz_lancer', {'p_quiz': r if isinstance(r, str) else r['id'], 'p_groupe': 'Fin', 'p_options': options})
    with base.verrou:
        pin = base.c.execute('select pin from public.quiz_parties where id = %s', (r['id'],)).fetchone()[0]; base.c.commit()
    return r['id'], pin


def entrer(nav, base, relais, stats, site, pin, nom, taille):
    pg = qt.page_de(contexte(nav, base, relais, stats, taille, True), nom)
    pg.goto(site + '?pin=' + pin); pg.wait_for_selector('#pseudo'); pg.fill('#pseudo', nom); pg.locator('button[type=submit]').click()
    return pg


def fin_du_temps(nav, base, relais, stats, site):
    pid, pin = lancer(base, {'pari': True})
    a, b = (entrer(nav, base, relais, stats, site, pin, n, (820, 1180)) for n in ('Place A.', 'Rien B.'))

    def piloter(action, idx=None, p=None):
        return base.rpc('authenticated', qp.PROF, 'quiz_piloter', {'p_partie': p or pid, 'p_action': action, 'p_idx': idx})[1]

    def lignes(p=None):
        with base.verrou:
            l = base.c.execute('select j.pseudo, r.reponse, r.points, r.sur, r.mise, r.juste from public.quiz_reponses r join public.quiz_joueurs j on j.id = r.joueur_id '
                               'where r.partie_id = %s and r.idx = (select idx from public.quiz_parties where id = %s)', (p or pid, p or pid)).fetchall(); base.c.commit()
        return l
    for idx, t in enumerate(('legende', 'protocole', 'vecteur')):
        q = QUIZ['questions'][idx]; piloter('question', idx)
        verifier(attendre([a, b], lambda: all(p.locator('#' + t).count() for p in (a, b)), 15), f'fin du temps : {t} absent')
        if t == 'legende':
            for i in (0, 2):
                a.locator('.lg-puce').filter(has_text=exact(q['legende']['points'][i]['t'])).tap(); a.locator(f'.lg-repere[data-r="{i}"]').tap()
        elif t == 'protocole':
            for x in q['protocole']['etapes'][:2]:
                a.locator('.pr-carte').filter(has_text=x).tap(); a.wait_for_timeout(270)
        else:
            a.touchscreen.tap(*point(a, q['vecteur'], 7, 3))
        a.locator('#c-pari').check()                   # coché, mais jamais envoyé à sa place
        b.locator('.enonce').tap()
        piloter('presser')
        verifier(attendre([a, b], lambda: len(lignes()) == 1 and b.locator('.envoye-msg').count() and a.locator('.envoye-msg').count(), 9), f'fin du temps, {t} : reçu {lignes()}')
        for pseudo, rep, pts, sur, mise, juste in lignes():
            verifier(pseudo == 'Place A.' and not sur, f'fin du temps, {t} : {pseudo}, pari {sur}')
            mini, maxi = {'legende': (300, 401), 'protocole': (300, 401), 'vecteur': (480, 1000)}[t]   # deux justes sur cinq, peu après l'affichage
            verifier(mini < pts < maxi, f'fin du temps, {t} : {rep} vaut {pts} points')
        verifier('parti tout seul' in a.inner_text('main') and 'Temps écoulé' in b.inner_text('main'), f'fin du temps, {t} : messages')
        piloter('corriger')
        verifier(attendre([a, b], lambda: all(p.locator('.verdict').count() for p in (a, b)), 12), f'fin du temps, {t} : pas de correction')
        if t == 'legende':
            capture(b, 'sans-reponse')
    # la mise libre : rien à miser d'abord, puis tout, perdu avec une réponse en partie juste
    pid2, pin = lancer(base, {'mise': True})
    m = entrer(nav, base, relais, stats, site, pin, 'Mise M.', (1024, 768))
    for idx, mode in ((2, 'juste'), (0, 'partiel')):
        t = QUIZ['questions'][idx]['type']; piloter('question', idx if idx else 0, pid2)
        verifier(attendre([m], lambda: m.locator('#' + t).count() > 0, 15), f'mise : {t} absent')
        GESTES[t](m, QUIZ['questions'][idx], mode, False)
        m.locator('#b-valider').tap()
        verifier(attendre([m], lambda: len(lignes(pid2)) == 1, 8), 'mise : réponse non reçue')
        piloter('corriger', None, pid2); attendre([m], lambda: m.locator('.verdict').count() > 0, 8)
        verifier(mode in m.locator('.verdict').get_attribute('class'), f'mise, {t} : {m.inner_text(".verdict")}')


def solo(nav, base, relais, stats, site):
    """Sans souris ni doigt : Tab, Entrée, chiffres et flèches."""
    base.rpc('authenticated', qp.PROF, 'quiz_importer', {'p_quiz': QUIZ})
    with base.verrou:
        code = base.c.execute("select salle from public.quiz_quiz where slug = 'banc-074'").fetchone()[0]; base.c.commit()
    s = qt.page_de(contexte(nav, base, relais, stats, (1024, 768), False), 'solo')
    s.goto(site + '?salle=' + code + '&seul=1')
    s.fill('#pseudo', 'Solo S.'); s.click('#f-salle button'); s.wait_for_selector('#b-go'); s.click('#b-go')
    for k, q in enumerate(QUIZ['questions']):
        t = q['type']
        verifier(attendre([s], lambda: s.locator('#' + t).count() > 0), f'solo, question {k + 1} absente')
        if t == 'legende':
            for i, p in enumerate(q['legende']['points']):
                s.locator('.lg-puce').filter(has_text=exact(p['t'])).first.focus()
                if i % 2:
                    s.keyboard.press(str(i + 1))
                else:
                    s.keyboard.press('Enter'); s.locator(f'.lg-repere[data-r="{i}"]').focus(); s.keyboard.press('Enter')
        elif t == 'protocole':
            et = q['protocole']['etapes']
            for x in [et[1], et[0], q['protocole']['intrus'][0][0]] + et[2:]:
                s.locator('.pr-carte').filter(has_text=x).focus(); s.keyboard.press('Enter')
            s.locator('.pr-suite li').nth(1).focus(); s.keyboard.press('ArrowUp')
            verifier(s.evaluate('() => document.activeElement.textContent').strip().startswith(et[0]), 'solo : le clavier a perdu l’étape déplacée')
            s.locator('.pr-suite li').nth(2).focus(); s.keyboard.press('Delete')
        else:
            v = q['vecteur']; s.locator('.vec-dessin').focus()
            for d, (moins, plus) in zip(v['valeur'], (('ArrowLeft', 'ArrowRight'), ('ArrowUp', 'ArrowDown'))):
                for _ in range(round(abs(d) / v.get('pas', 1))):
                    s.keyboard.press(plus if d > 0 else moins)
        s.locator('#b-valider').focus(); s.keyboard.press('Enter')
        verifier(attendre([s], lambda: s.locator('.verdict').count() > 0), f'solo, question {k + 1} : pas de correction')
        verifier('juste' in s.locator('.verdict').get_attribute('class'), f'solo, question {k + 1} : {s.inner_text("main")[:200]}')
        s.click('#b-suite')
    verifier(attendre([s], lambda: 'entraînement terminé' in s.inner_text('main').lower()), 'solo : pas de bilan')


def main():
    quoi = sys.argv[2] if len(sys.argv) > 2 else 'tout'
    base = qp.Base(); stats = {}; relais = qp.Relais()

    class Muet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Muet, directory=str(qp.RACINE)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    site = f'http://127.0.0.1:{srv.server_port}/outils/quiz/'
    try:
        with qp.sync_playwright() as p:
            nav = p.chromium.launch()
            for nom, f in (('classe', classe), ('fin', fin_du_temps), ('solo', solo)):
                if quoi in ('tout', nom):
                    f(nav, base, relais, stats, site)
            nav.close()
    finally:
        srv.shutdown(); base.fermer()
    print('✓ LÉGENDE, PROTOCOLE, FLÈCHE : SANS FAUTE' if not qp.FAUTES else f'{len(qp.FAUTES)} faute(s) :\n  - ' + '\n  - '.join(dict.fromkeys(qp.FAUTES)))
    return 1 if qp.FAUTES else 0


if __name__ == '__main__':
    sys.exit(main())
