"""Les six façons de questionner du 073, au navigateur, sur la vraie base.

    python _outils/tests/quiz-types-parcours.py [dossier_captures] [classe|fin|solo]

Même montage que quiz-parcours.py (Postgres jetable, Playwright, rien ne sort
de la machine). Un écran projeté et trois téléphones de tailles différentes
jouent : l'écoute, « Qui suis-je ? », « Règle la courbe », « Place sur l'axe »,
« Trie vite », « Trouve l'erreur ». Un quatrième joueur envoie des réponses
fabriquées à la main : la correction de la classe doit s'afficher quand même. Puis un entraînement seul, où c'est le
téléphone qui joue le son, avec l'axe et le tri faits au clavier. « fin » : le chrono arrêté, les
réponses placées mais pas envoyées partent toutes seules. Sans second argument, les trois parties se suivent.
"""
import functools
import http.server
import importlib.util
import json
import re
import sys
import threading
from pathlib import Path

_spec = importlib.util.spec_from_file_location('quiz_parcours', Path(__file__).with_name('quiz-parcours.py'))
qp = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(qp)
verifier, attendre, capture = qp.verifier, qp.attendre, qp.capture

QUIZ = {
    'slug': 'banc-types', 'titre': 'Banc : les nouveaux types', 'niveau': '1re ES',
    'questions': [
        {'type': 'vf', 'enonce': 'Écoute les deux sons. Le second est plus aigu que le premier.', 'temps': 40, 'notion': 'Écoute',
         'son': {'pistes': [{'nom': 'Son A', 'f': 220, 'duree': 0.5}, {'nom': 'Son B', 'f': 440, 'duree': 0.5, 'a': [1, 0.5, 0.3]}]},
         'correct': [0], 'pourquoi': [None, 'Le son B a une fréquence deux fois plus grande.']},
        {'type': 'mot', 'enonce': 'Qui suis-je ?', 'temps': 40, 'notion': 'Vocabulaire',
         'devoile': ['Je suis une grandeur.', 'Je me mesure en hertz.', 'Je suis l’inverse de la période.'],
         'mot': {'acceptes': ['fréquence'], 'indice': 'un seul mot', 'pieges': [{'mot': 'période', 'message': 'La période se mesure en seconde.'}]}},
        {'type': 'reglage', 'enonce': 'Règle la courbe pour obtenir un son de fréquence 250 Hz, d’amplitude 2 carreaux.', 'temps': 60, 'notion': 'Signal',
         'reglage': {'tmax': 20, 'grad': 2, 'f': {'min': 50, 'max': 500, 'pas': 25, 'depart': 100, 'valeur': 250, 'tolerance': 10},
                     'a': {'min': 0.5, 'max': 3, 'pas': 0.5, 'depart': 1, 'valeur': 2, 'tolerance': 0.2},
                     'pieges': [{'f': 125, 'message': 'Ce motif dure 8 ms, le double.'}]}},
        {'type': 'axe', 'enonce': 'Place chaque situation sur l’échelle des niveaux d’intensité sonore.', 'temps': 60, 'notion': 'Décibels',
         'axe': {'min': 0, 'max': 140, 'pas': 5, 'grad': 20, 'unite': 'dB', 'titre': 'niveau d’intensité sonore', 'tolerance': 10,
                 'etiquettes': [{'t': 'seuil d’audibilité', 'v': 0}, {'t': 'chuchotement', 'v': 30}, {'t': 'conversation', 'v': 60}, {'t': 'concert', 'v': 105}, {'t': 'seuil de douleur', 'v': 120}]}},
        {'type': 'tri', 'enonce': 'Range chaque carte.', 'temps': 60, 'notion': 'Vocabulaire',
         'tri': {'boites': ['Grandeur', 'Unité'], 'cartes': [['fréquence', 0], ['hertz', 1], ['période', 0], ['seconde', 1], ['amplitude', 0], ['mètre', 1], ['célérité', 0], ['décibel', 1]]}},
        {'type': 'qcm', 'enonce': 'Un signal a une période $T = 4$ ms. Trouve l’erreur dans ce calcul.', 'temps': 60, 'notion': 'Calcul', 'lignes': True,
         'options': ['$f = \\dfrac{1}{T}$', '$T = 4\\ \\text{ms} = 0{,}04\\ \\text{s}$', '$f = \\dfrac{1}{0{,}04} = 25\\ \\text{Hz}$'], 'correct': [1],
         'pourquoi': ['Cette relation est juste.', None, 'Cette ligne suit la précédente sans nouvelle erreur.']},
    ]
}
TAILLES = {'Inès B.': (390, 844), 'Hugo L.': (360, 640), 'Jade M.': (820, 1180)}


def doigt(e, points):
    """Un vrai geste du doigt (défilement compris) : appui, trajet, levée."""
    c = e.context.new_cdp_session(e)
    c.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': points[0][0], 'y': points[0][1]}]})
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        for i in range(1, 9):
            c.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x0 + (x1 - x0) * i / 8, 'y': y0 + (y1 - y0) * i / 8}]})
            e.wait_for_timeout(12)
    c.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
    c.detach(); e.wait_for_timeout(60)


def au_doigt(e):
    return e.evaluate('() => navigator.maxTouchPoints > 0')


def tirer_axe(e, places):
    """Pose chaque étiquette à sa valeur, en touchant l'échelle."""
    if au_doigt(e):                 # un balayage dans le cadre fait défiler la page, il ne pose rien
        e.locator('.axe-zone').scroll_into_view_if_needed()
        z = e.locator('.axe-zone').bounding_box(); x, y = z['x'] + z['width'] - 40, z['y'] + z['height'] * .7
        doigt(e, [(x, y), (x, y - 150)])
        verifier(e.locator('.axe-pose:not(.attente):visible').count() == 0, 'axe : défiler a posé une étiquette')
    for i, (nom, v) in enumerate(places.items()):
        puce = e.locator('.axe-puce', has_text=nom)
        for _ in places:                # sur un téléphone, une seule étiquette à la fois
            if puce.is_visible():
                break
            e.click('.axe-autre')
        puce.click()
        e.locator('.axe-zone').scroll_into_view_if_needed()
        b = e.locator('.axe-piste').bounding_box()
        if i < 2:                       # le rond se tire jusqu'à la valeur ; un simple appui dessus pose l'étiquette
            def milieu(sel):
                m = e.locator(sel).bounding_box(); return m['x'] + m['width'] / 2, m['y'] + m['height'] / 2
            cible = v + 5 if v < 140 else v - 5
            y = b['y'] + b['height'] * (1 - cible / 140)
            (cx, cy) = milieu('.axe-main.attente')
            if i:
                e.touchscreen.tap(cx, cy) if au_doigt(e) else e.mouse.click(cx, cy)
                e.wait_for_timeout(30)
                verifier(e.locator('.axe-pose:not(.attente):visible').count() == 2, 'axe : toucher le rond n’a pas posé l’étiquette')
                (cx, cy) = milieu('.axe-main.reglee')
                z = e.locator('.axe-piste').bounding_box()
                verifier(abs(z['y'] - b['y']) < 1, 'axe : l’échelle bouge quand une étiquette est posée')
            if au_doigt(e):
                doigt(e, [(cx, cy), (cx, (cy + y) / 2), (cx, y)])
            else:
                e.mouse.move(cx, cy); e.mouse.down(); e.mouse.move(cx, (cy + y) / 2); e.mouse.move(cx, y); e.mouse.up()
            e.wait_for_timeout(30)
            verifier(nom in e.inner_text('.ar-nom'), 'axe : la barre de réglage ne suit pas l’étiquette posée')
            # un pas de trop, exprès : le bouton le corrige
            bouton = e.locator('.axe-regle [data-pas="%d"]' % (-1 if cible > v else 1))
            bouton.scroll_into_view_if_needed(); bouton.tap() if au_doigt(e) else bouton.click()
            e.wait_for_timeout(30)
            for lu in (e.locator('.axe-pose:not(.attente):visible', has_text=nom).inner_text(), e.inner_text('.ar-val')):
                verifier(f'{v} dB' in lu.replace('\xa0', ' ').replace('\u202f', ' '), f'axe : {nom}, {v} attendu, se lit « {lu} »')
            continue
        x, y = b['x'] + (150 if v in (30, 105) else 4), b['y'] + b['height'] * (1 - v / 140)
        e.touchscreen.tap(x, y) if au_doigt(e) else e.mouse.click(x, y)
        e.wait_for_timeout(30)


def au_clavier(e, k):
    """L'axe et le tri, justes, sans souris ni doigt."""
    q = QUIZ['questions'][k]
    if k == 3:
        a = q['axe']
        for et in a['etiquettes']:
            puce = e.locator('.axe-puce', has_text=et['t'])
            for _ in a['etiquettes']:                         # sur un téléphone, une seule étiquette à la fois
                if puce.is_visible():
                    break
                e.locator('.axe-autre').focus(); e.keyboard.press('Enter')
            puce.focus()
            e.keyboard.press('ArrowUp')                       # elle se pose au bas de l'échelle
            for touche, n in (('PageUp', et['v'] // 25), ('ArrowUp', et['v'] % 25 // 5)):
                for _ in range(n):
                    e.keyboard.press(touche)
        verifier(e.locator('.axe-fini').is_visible(), 'axe au clavier : tout n’est pas placé')
    else:
        bon = dict((t, b) for t, b in q['tri']['cartes'])
        for _ in bon:
            t = e.inner_text('.tri-carte').strip()
            e.locator('.tri-titre').nth(bon[t]).focus(); e.keyboard.press('Enter')
        t = e.locator('button.tri-mini').first; nom = t.inner_text().strip(); t.focus(); e.keyboard.press('Enter')
        verifier(e.locator('.tri-carte').count() == 1 and e.inner_text('.tri-carte').strip() == nom, 'tri au clavier : la carte reprise n’est pas revenue')
        e.locator('.tri-titre').nth(bon[nom]).focus(); e.keyboard.press('Space')
    e.locator('#b-valider').focus(); e.keyboard.press('Enter')


def repondre(e, k, mode):
    """mode : 'juste', 'partiel' ou 'faux' ; k : le rang de la question."""
    q = QUIZ['questions'][k]
    if k in (0, 5):
        n = len(q.get('options', [0, 1]))
        e.click(f'#grille .rep[data-i="{q["correct"][0] if mode == "juste" else (q["correct"][0] + 1) % n}"]')
        if e.locator('#b-valider').count():
            e.click('#b-valider')
        return
    if k == 1:
        e.fill('#m-val', 'Fréquence' if mode == 'juste' else 'période')
    elif k == 2:
        f, a = {'juste': (250, 2), 'partiel': (125, 2), 'faux': (400, 3)}[mode]
        verifier(e.locator('#b-valider').is_disabled(), 'règle la courbe : envoi possible sans avoir touché aux curseurs')
        for cle, v in (('f', f), ('a', a)):
            e.evaluate('([c, v]) => { const r = document.querySelector(`[data-regle="${c}"] input`); r.value = v; r.dispatchEvent(new Event("input")); }', [cle, v])
        if mode == 'juste':          # et les boutons − + : un pas de trop, puis retour
            e.click('[data-regle="f"] [data-pas="1"]'); e.click('[data-regle="f"] [data-pas="-1"]')
    elif k == 3:
        tirer_axe(e, {'juste': {'seuil d’audibilité': 0, 'chuchotement': 30, 'conversation': 60, 'concert': 105, 'seuil de douleur': 120},
                      'partiel': {'seuil d’audibilité': 0, 'chuchotement': 30, 'conversation': 100, 'concert': 60, 'seuil de douleur': 120},
                      'faux': {'seuil d’audibilité': 120, 'chuchotement': 100, 'conversation': 20, 'concert': 10, 'seuil de douleur': 50}}[mode])
        capture(e, f'tel-axe-{mode}')
    elif k == 4:
        bon = dict((t, b) for t, b in q['tri']['cartes'])
        for i in range(len(bon)):
            t = e.inner_text('.tri-carte').strip()
            b = bon[t] if mode == 'juste' or (mode == 'partiel' and i > 1) else 1 - bon[t]
            if mode == 'juste' and i == 0:        # la carte se pousse aussi, au doigt ou à la souris
                c = e.locator('.tri-carte').bounding_box()
                x, y = c['x'] + c['width'] / 2, c['y'] + c['height'] / 2
                if au_doigt(e):               # en diagonale, jusque dans la boîte
                    z = e.locator(f'.tri-boite[data-b="{b}"]').bounding_box()
                    doigt(e, [(x, y), (z['x'] + z['width'] / 2, z['y'] + 30)])
                else:
                    e.mouse.move(x, y); e.mouse.down(); e.mouse.move(x + (130 if b else -130), y, steps=6); e.mouse.up()
                verifier(e.locator('.tri-dedans .tri-mini').count() == 1, 'trie vite : la carte glissée n’est pas rangée')
            else:
                e.locator(f'.tri-boite[data-b="{b}"]').click()      # au milieu de la boîte, donc parfois sur une carte
            if mode == 'juste' and i == 3:        # on revient d'une carte
                e.click('.tri-annuler')
                verifier(e.inner_text('.tri-carte').strip() == t, 'trie vite : la carte d’avant n’est pas revenue')
                e.locator(f'.tri-boite[data-b="{b}"]').click()
            verifier(e.locator('.tri-dedans .tri-mini').count() == i + 1, f'trie vite : {i + 1} cartes attendues dans les boîtes')
            if i == 2:
                capture(e, f'tel-tri-{mode}')
            e.wait_for_timeout(30)
        verifier(e.locator('.tri-fini').count() == 1, 'trie vite : la pile n’est pas vide')
        if mode == 'juste':                       # on reprend une carte, on la repose
            t = e.locator('button.tri-mini').first.inner_text().strip()
            e.locator('button.tri-mini').first.click()
            verifier(e.locator('#b-valider').is_disabled(), 'trie vite : envoi possible avec une carte en main')
            e.click(f'.tri-boite[data-b="{bon[t]}"] .tri-titre')
        capture(e, f'tel-tri-fini-{mode}')
    e.click('#b-valider')


def deborde(prof, quoi):
    d = prof.evaluate("""() => { const c = document.querySelector('.scene .corps');
        return [c.scrollHeight - c.clientHeight, c.scrollWidth - c.clientWidth]; }""")
    verifier(d[0] <= 2 and d[1] <= 2, f'écran projeté, {quoi} : déborde de {d}')


def telephone_deborde(e, quoi):
    d = e.evaluate('() => document.documentElement.scrollWidth - document.documentElement.clientWidth')
    verifier(d <= 0, f'téléphone, {quoi} : défile de côté ({d} px)')


def contexte(nav, base, relais, stats, taille):
    mobile = taille[0] < 900
    ctx = nav.new_context(viewport={'width': taille[0], 'height': taille[1]}, is_mobile=mobile, has_touch=mobile, reduced_motion='reduce')
    qp.brancher_contexte(ctx, base, relais, stats)
    return ctx


def page_de(ctx, nom):
    pg = ctx.new_page(); pg.set_default_timeout(6000)
    pg.on('pageerror', lambda e: qp.FAUTES.append(f'erreur JS ({nom}) : {e}'))
    # le banc compte les sons joués, sans haut-parleur
    pg.add_init_script("""window.SONS = [];
      const d = OscillatorNode.prototype.start; OscillatorNode.prototype.start = function (t) { window.SONS.push(Math.round(this.frequency.value)); return d.call(this, t); };""")
    return pg


def classe(nav, base, relais, stats, site):
    prof = page_de(contexte(nav, base, relais, stats, (1366, 768)), 'prof')
    prof.goto(site + 'animer.html')
    prof.fill('#c-mail', 'prof@exemple.fr'); prof.fill('#c-mdp', 'x'); prof.click('#f-cnx button')
    prof.set_input_files('#f-import', files=[{'name': 'q.json', 'mimeType': 'application/json', 'buffer': json.dumps(QUIZ).encode()}])
    prof.wait_for_selector('[data-lancer]', timeout=15000)
    prof.click('[data-apercu]'); prof.wait_for_selector('#apercu-corps section')
    verifier(prof.locator('#apercu-corps section').count() == 6 and prof.locator('#apercu-corps .piste-son').count() == 2, 'aperçu incomplet')
    prof.click('#apercu-corps .piste-son'); prof.wait_for_timeout(150)
    verifier(len(prof.evaluate('SONS')) == 1, 'aperçu : le son ne part pas')
    capture(prof, 'prof-apercu')
    prof.locator('#d-apercu .boutons button').first.click()
    prof.click('[data-lancer]'); prof.fill('#l-groupe', '1re'); prof.click('#l-ok')
    prof.wait_for_selector('.accueil .pin')
    pin = re.sub(r'\D', '', prof.inner_text('.accueil .pin'))
    tels = {}
    for nom, t in TAILLES.items():
        pg = page_de(contexte(nav, base, relais, stats, t), nom)
        pg.goto(site + '?pin=' + pin); pg.wait_for_selector('#pseudo'); pg.fill('#pseudo', nom); pg.locator('button[type=submit]').click()
        tels[nom] = pg
    pages = [prof] + list(tels.values())
    tordu = base.rpc('anon', None, 'quiz_rejoindre', {'p_pin': pin, 'p_pseudo': 'Tordu'})[1]['jeton']
    tordues = [{'choix': 'abc'}, {'texte': 'x' * 300}, {'f': [1]}, {'places': [None, 'x', [0, 'y'], [0, 5], [0, 5], ['00', 60], {'a': 1}]},
               {'tri': [None, [0, 0], [0, 0], ['00', 1], [99, 7]]}, {'choix': {'a': 1}}]
    verifier(attendre(pages, lambda: prof.locator('#inscrits button').count() == 4, 20), 'les trois téléphones n’entrent pas')
    modes = ['juste', 'partiel', 'faux']
    for k in range(6):
        prof.evaluate('() => { SONS.length = 0; }')
        prof.keyboard.press('Space')
        verifier(attendre(pages, lambda: all(p.locator('#saisie').count() for p in tels.values()) and prof.locator('.q-enonce').count(), 15), f'question {k + 1} absente')
        if k == 0:
            verifier(attendre([prof], lambda: len(prof.evaluate('SONS')) == 2, 5), 'l’écran projeté ne joue pas les deux sons à l’arrivée')
            prof.wait_for_timeout(1800); prof.keyboard.press('s'); prof.wait_for_timeout(200)
            verifier(len(prof.evaluate('SONS')) == 4, 'la touche S ne rejoue pas les sons')
            t = tels['Inès B.']
            verifier('écoute le son diffusé' in t.inner_text('main').lower() and t.locator('.piste-son').count() == 0, 'en classe, le téléphone devrait renvoyer vers la salle')
        s = base.rpc('anon', None, 'quiz_repondre', {'p_jeton': tordu, 'p_idx': k, 'p_reponse': tordues[k]})[0]
        verifier(s == 200, f'question {k + 1} : réponse tordue refusée ({s})')
        if k == 1:
            t = tels['Inès B.']
            verifier(prof.locator('.q-notion').count() == 0 and 'Vocabulaire' not in t.inner_text('main'), 'mot à taper : la notion s’affiche pendant la question')
            verifier(t.locator('.devoile .su').count() == 1 and t.locator('.devoile .cache').count() == 2, 'qui suis-je : un seul indice au départ')
            verifier('inverse' not in json.dumps(t.evaluate('() => document.body.innerText')), 'qui suis-je : le dernier indice est déjà là')
            t.fill('#m-val', 'fré')
            verifier(attendre(pages, lambda: t.locator('.devoile .su').count() == 2 and prof.locator('.scene .devoile .su').count() == 2, 16), 'qui suis-je : le deuxième indice ne sort pas')
            verifier(t.input_value('#m-val') == 'fré', 'qui suis-je : l’indice a effacé la saisie')
        for nom, p in tels.items():
            telephone_deborde(p, f'question {k + 1}, {nom}')
            capture(p, f'tel-q{k + 1}-{TAILLES[nom][0]}')
        deborde(prof, f'question {k + 1}'); capture(prof, f'prof-q{k + 1}')
        for i, p in enumerate(tels.values()):
            repondre(p, k, modes[(i + k) % 3])
        verifier(attendre(pages, lambda: prof.locator('.correction').count() > 0 and all(p.locator('.verdict').count() for p in tels.values()), 15), f'question {k + 1} : pas de correction')
        for i, (nom, p) in enumerate(tels.items()):
            m, c = modes[(i + k) % 3], p.locator('.verdict').get_attribute('class')
            attendu = 'juste' if m == 'juste' else 'partiel' if m == 'partiel' and k in (2, 3, 4) else 'faux'
            verifier(attendu in c, f'question {k + 1}, {m} : verdict {c}')
            telephone_deborde(p, f'correction {k + 1}, {nom}')
            capture(p, f'tel-c{k + 1}-{m}')
        deborde(prof, f'correction {k + 1}'); capture(prof, f'prof-c{k + 1}')
        verifier('%' not in prof.inner_text('.scene .corps') or all(int(x) <= 100 for x in re.findall(r'(\d+)\s*%', prof.inner_text('.scene .corps'))), f'correction {k + 1} : plus de 100 %')
        if k == 5:
            verifier('l’erreur commence ici' in tels['Jade M.'].inner_text('main').lower() or 'l’erreur commence ici' in tels['Inès B.'].inner_text('main').lower(), 'trouve l’erreur : la ligne fausse est présentée comme la bonne réponse')
        prof.keyboard.press('Space'); prof.wait_for_timeout(150)
        verifier(prof.locator('.classement').count() == 1 or prof.locator('.podium').count() == 1, f'pas de classement après la question {k + 1}')
        if prof.locator('.classement').count():
            deborde(prof, 'classement')
    prof.keyboard.press('Space')
    verifier(attendre(pages, lambda: prof.locator('.podium').count() > 0, 10), 'pas de podium')


def fin_du_temps(nav, base, relais, stats, site):
    """« Arrêter le chrono » : ce qui est placé part tout seul, rien d'autre ne part."""
    code, r = base.rpc('authenticated', qp.PROF, 'quiz_importer', {'p_quiz': QUIZ})
    code, r = base.rpc('authenticated', qp.PROF, 'quiz_lancer', {'p_quiz': r if isinstance(r, str) else r['id'], 'p_groupe': 'Fin', 'p_options': {}})
    pid = r['id']
    with base.verrou:
        pin = base.c.execute('select pin from public.quiz_parties where id = %s', (pid,)).fetchone()[0]
        base.c.commit()
    tels = {}
    for nom in ('Place A.', 'Rien B.', 'Axe C.'):
        pg = page_de(contexte(nav, base, relais, stats, (820, 1180)), nom)
        pg.goto(site + '?pin=' + pin); pg.wait_for_selector('#pseudo'); pg.fill('#pseudo', nom); pg.locator('button[type=submit]').click()
        tels[nom] = pg
    a, b, c = tels.values()
    pages = [a, b, c]
    lire = lambda: {x: (rep, pts) for x, rep, pts in lignes()}

    def lignes():
        with base.verrou:
            l = base.c.execute('select j.pseudo, r.reponse, r.points from public.quiz_reponses r join public.quiz_joueurs j on j.id = r.joueur_id where r.partie_id = %s and r.idx = (select idx from public.quiz_parties where id = %s)', (pid, pid)).fetchall()
            base.c.commit()
        return l
    for idx in (4, 3, 1, 2):
        s, r = base.rpc('authenticated', qp.PROF, 'quiz_piloter', {'p_partie': pid, 'p_action': 'question', 'p_idx': idx})
        verifier(attendre(pages, lambda: all(p.locator('#saisie').count() and p.locator({4: '#tri', 3: '#axe', 1: '#m-val', 2: '#reglage'}[idx]).count() for p in pages), 15), f'fin du temps, question {idx + 1} absente')
        if idx == 4:
            bon = dict((t, x) for t, x in QUIZ['questions'][4]['tri']['cartes'])
            for _ in range(3):
                t = a.inner_text('.tri-carte').strip(); a.locator(f'.tri-boite[data-b="{bon[t]}"] .tri-titre').click(); a.wait_for_timeout(40)
        elif idx == 3:
            m = c.locator('.axe-main.attente').bounding_box(); c.mouse.click(m['x'] + 15, m['y'] + 15)
        elif idx == 1:
            a.fill('#m-val', 'fréquence')
        # un passage à « presser » ne redessine pas la question : rien n'est effacé
        s, r = base.rpc('authenticated', qp.PROF, 'quiz_piloter', {'p_partie': pid, 'p_action': 'presser'})
        verifier(s == 200 and 3000 < r['reste_ms'] <= 4000, f'presser : {s} {r}')
        attendu = {4: {'Place A.'}, 3: {'Axe C.'}, 1: {'Place A.'}, 2: set()}[idx]
        verifier(attendre(pages, lambda: {x for x, _, _ in lignes()} == attendu and b.locator('.envoye-msg').count(), 9), f'fin du temps, question {idx + 1} : reçu de {[x for x, _, _ in lignes()]}, attendu {attendu}')
        if attendu:
            p = a if 'Place A.' in attendu else c
            verifier('parti tout seul' in p.inner_text('main'), f'question {idx + 1} : l’élève ne sait pas que sa réponse est partie')
        verifier('Temps écoulé' in b.inner_text('main'), 'celui qui n’a touché à rien devrait lire « Temps écoulé »')
        if idx == 4:
            rep, pts = lire()['Place A.']
            verifier(len(rep['tri']) == 3 and 150 < pts < 375, f'tri partiel : {rep}, {pts} points')
            capture(a, 'tel-fin-du-temps')
        elif idx == 1:
            verifier(lire()['Place A.'][1] >= 500, 'le mot écrit mais pas envoyé devrait rapporter la moitié des points')
        base.rpc('authenticated', qp.PROF, 'quiz_piloter', {'p_partie': pid, 'p_action': 'corriger'})
        verifier(attendre(pages, lambda: all(p.locator('.verdict').count() for p in pages), 12), f'fin du temps, question {idx + 1} : pas de correction')


def solo(nav, base, relais, stats, site):
    base.rpc('authenticated', qp.PROF, 'quiz_importer', {'p_quiz': QUIZ})
    with base.verrou:
        code = base.c.execute("select salle from public.quiz_quiz where slug = 'banc-types'").fetchone()[0]
        base.c.commit()
    s = page_de(contexte(nav, base, relais, stats, (390, 844)), 'solo')
    s.goto(site + '?salle=' + code + '&seul=1')
    s.fill('#pseudo', 'Solo S.'); s.click('#f-salle button'); s.wait_for_selector('#b-go'); s.click('#b-go')
    lus = s.evaluate('l => l.map(Quiz.lireNombre)', ['100', '1 000', '1024', '1,105', '0,104', '2,4×10^3', '2.10^3', '10^5', '2,4×103', '10-3'])
    verifier(lus == [100, 1000, 1024, 1.105, .104, 2400, 2000, 100000, 2400, .001], f'nombres mal lus : {lus}')
    for k in range(6):
        verifier(attendre([s], lambda: s.locator('#saisie').count() > 0), f'solo, question {k + 1} absente')
        if k == 0:
            verifier(s.locator('.piste-son').count() == 2, 'solo : pas de boutons d’écoute')
            s.locator('.piste-son').nth(1).click(); s.wait_for_timeout(200)
            verifier(s.evaluate('SONS') == [440] and s.locator('.piste-son.joue').count() == 1, f'solo : le son ne part pas ({s.evaluate("SONS")})')
            capture(s, 'tel-solo-son')
        if k == 1:
            verifier(attendre([s], lambda: s.locator('.devoile .su').count() == 2, 14), 'solo : le deuxième indice ne sort pas')
        au_clavier(s, k) if k in (3, 4) else repondre(s, k, 'juste')
        verifier(attendre([s], lambda: s.locator('.verdict.juste').count() > 0), f'solo, question {k + 1} : pas juste')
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
            if quoi in ('tout', 'classe'):
                classe(nav, base, relais, stats, site)
            if quoi in ('tout', 'fin'):
                fin_du_temps(nav, base, relais, stats, site)
            if quoi in ('tout', 'solo'):
                solo(nav, base, relais, stats, site)
            nav.close()
    finally:
        srv.shutdown(); base.fermer()
    print('✓ NOUVEAUX TYPES : SANS FAUTE' if not qp.FAUTES else f'{len(qp.FAUTES)} faute(s) :\n  - ' + '\n  - '.join(dict.fromkeys(qp.FAUTES)))
    return 1 if qp.FAUTES else 0


if __name__ == '__main__':
    sys.exit(main())
