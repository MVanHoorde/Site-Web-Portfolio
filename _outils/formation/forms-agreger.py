"""Agrège l'export du questionnaire Forms aux collègues pour la séance du 18/12.

Depuis la racine du dépôt :

    python -X utf8 _outils/formation/forms-agreger.py <export.xlsx|.csv>
        [--essai]                n'écrit rien, affiche seulement le résumé
        [--generique]            ignore le plan du 18/12 (autre questionnaire)
        [--direct 1,6]           (générique) questions à poser aussi en direct
        [--ordonnees 1]          (générique) questions dont l'ordre est une échelle
        [--sortie <fichier.js>]  défaut : formation/seance/contenus/donnees-collegues.js

Le dépôt est PUBLIC : ce script n'y écrit que des TOTAUX.
  · Les colonnes d'identité (nom, adresse de messagerie, « votre nom »,
    identifiant…) sont jetées à la lecture : elles ne sont jamais lues.
    Les heures de début et de fin ne servent qu'à une durée moyenne.
  · Aucun texte libre n'est recopié, pas même un mot.
  · Seuil de 5 : une modalité de moins de 5 réponses tombe dans « Autres »
    (et « Autres » lui-même n'est montré que s'il atteint 5). Pas de croisement
    dans le dépôt : un groupe de 6 personnes s'y lirait à une personne près.

Plan du 18/12 (PLAN, plus bas) : l'ordre des diapos, les intitulés courts, les
regroupements, les phrases-titres (calculées sur les chiffres) et les notes du
conducteur. Tout cela est PROPOSITION, à retoucher ici puis à relancer : le
fichier écrit est régénéré à chaque fois.
"""
import argparse, csv, datetime, io, json, re, statistics, sys, unicodedata
from collections import Counter
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]
SORTIE = RACINE / "formation" / "seance" / "contenus" / "donnees-collegues.js"
SEUIL = 5            # en dessous : « Autres », ou rien
MAX_CHOIX = 15       # (générique) au-delà de 15 choix distincts : texte libre


def cle(s):
    """Forme comparable : sans accents, minuscules, lettres et chiffres seuls."""
    s = "".join(c for c in unicodedata.normalize("NFD", str(s)) if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", " ", s.lower()).strip()


# Une colonne d'identité ne passe jamais la lecture.
IDENTITE = re.compile(
    r"^(id|identifiant|adresse|e ?mail|courriel|nom|prenom|name|utilisateur|user)$"
    r"|adresse de messagerie|\be ?mails?\b|courriel|\bnom\b|\bprenom\b|\bname\b|telephone"
    r"|adresse ip|\bip\b|derniere modification|last modified"
)
HEURES = re.compile(r"^heure de (debut|fin)$|^(start|completion) time$")


def lire(chemin):
    """Renvoie (entêtes gardées, lignes) : les colonnes d'identité sont jetées
    cellule par cellule, avant tout traitement."""
    p = Path(chemin)
    if p.suffix.lower() in (".xlsx", ".xlsm"):
        try:
            import openpyxl
        except ImportError:
            sys.exit("openpyxl manque : pip install openpyxl, ou exporter en .csv")
        ws = openpyxl.load_workbook(p, read_only=True, data_only=True).active
        lignes = (["" if v is None else str(v) for v in r] for r in ws.iter_rows(values_only=True))
    else:
        brut = p.read_bytes()
        for enc in ("utf-8-sig", "cp1252"):
            try:
                texte = brut.decode(enc)
                break
            except UnicodeDecodeError:
                continue
        premiere = texte.split("\n", 1)[0]
        sep = ";" if premiere.count(";") > premiere.count(",") else ","
        # newline="" : une cellule de texte libre peut tenir sur plusieurs lignes
        lignes = csv.reader(io.StringIO(texte, newline=""), delimiter=sep)
    lignes = iter(lignes)
    try:
        brutes = [h.strip() for h in next(lignes)]
    except StopIteration:
        sys.exit("export vide")
    garder = [j for j, h in enumerate(brutes) if h and not IDENTITE.search(cle(h))]
    jetees = [h for j, h in enumerate(brutes) if j not in garder]
    corps = []
    for r in lignes:
        r = list(r) + [""] * (len(brutes) - len(r))
        rangee = [str(r[j]).strip() for j in garder]   # seules les colonnes gardées
        if any(rangee):
            corps.append(rangee)
    return [brutes[j] for j in garder], corps, jetees


def choix_de(cellule):
    return [c.strip() for c in cellule.split(";") if c.strip()]


class Table:
    def __init__(self, entetes, corps):
        self.entetes, self.corps = entetes, corps
        self.lues = set()

    def colonne(self, motif):
        m = cle(motif)
        js = [j for j, h in enumerate(self.entetes) if m in cle(h)]
        if len(js) != 1:
            raise KeyError(f"colonne « {motif} » : {len(js)} correspondance(s)")
        self.lues.add(js[0])
        return [r[js[0]] for r in self.corps]


def compter(cellules, multiple=False, regles=()):
    """regles : [(nouveau libellé, [fragments])] — la première règle dont un
    fragment est contenu dans la réponse donne son libellé ; None = écarter
    (montré nulle part). Une réponse sans règle garde son libellé d'origine."""
    c, repondants = Counter(), 0
    for cell in cellules:
        if not cell:
            continue
        repondants += 1
        vus = set()
        for x in (choix_de(cell) if multiple else [cell]):
            lib = x
            for nouveau, fragments in regles:
                if any(cle(f) in cle(x) for f in fragments):
                    lib = nouveau
                    break
            if lib is None or lib in vus:
                continue
            vus.add(lib)
            c[lib] += 1
    return c, repondants


JOURNAL = []


def modalites(c, ordre=None, nom="", autres=True):
    """Seuil appliqué : < 5 → « Autres » (montré s'il atteint 5), sinon tu."""
    libelles = ordre if ordre else [l for l, _ in c.most_common()]
    out, reste, plies = [], 0, 0
    for l in libelles:
        n = c.get(l, 0)
        if n >= SEUIL and cle(l) not in ("autre", "autres"):
            out.append({"libelle": l, "n": n})
        else:
            reste += n
            plies += 1 if n else 0
    for l, n in c.items():      # libellés hors de l'ordre imposé
        if ordre and l not in ordre:
            reste += n
            plies += 1
    if autres and reste >= SEUIL:
        out.append({"libelle": "Autres", "n": reste})
    elif reste:
        JOURNAL.append(f"{nom} : {reste} réponse(s) rare(s) non montrée(s)")
    elif plies:
        pass
    return out


def premiers(c, k, nom=""):
    """Les k premiers (n ≥ 5), ex aequo départagés par l'ordre d'apparition."""
    garde = [{"libelle": l, "n": n} for l, n in c.most_common() if n >= SEUIL][:k]
    return garde


def compte(c, libelle):
    return next((m["n"] for m in c if m["libelle"] == libelle), 0) if isinstance(c, list) else c.get(libelle, 0)


def tuile(valeur, libelle, brut=None):
    """brut : le nombre de personnes derrière la tuile (contrôle du seuil)."""
    n = valeur if brut is None else brut
    if isinstance(n, int) and n < SEUIL:
        raise ValueError(f"tuile « {libelle} » : {n} < {SEUIL}")
    return {"valeur": valeur, "libelle": libelle}


def pct(n, total):
    return round(100 * n / total) if total else 0


def sur10(n, total):
    """« 8 sur 10 », « près de 8 sur 10 », « plus de 8 sur 10 »."""
    x = 10 * n / total
    k = round(x)
    if x < k - 0.05:
        return f"près de {k} sur 10"
    if x > k + 0.05:
        return f"plus de {k} sur 10"
    return f"{k} sur 10"


def virgule(x):
    return (f"{x:.1f}".rstrip("0").rstrip(".")).replace(".", ",")


# ------------------------------------------------------------------
#  PLAN DU 18/12 — une fonction par diapo, dans l'ordre de projection.
#  Chaque fonction reçoit la Table et renvoie une question du schéma
#  (voir contenus/donnees-collegues.js). « note » : conducteur seulement.
# ------------------------------------------------------------------

TACHES = [  # (fragment de l'entête, libellé court)
    ("Rédiger ou reformuler des mails", "Mails, courriers, notes"),
    ("Rédiger des comptes rendus de réunion", "Comptes rendus de réunion"),
    ("Résumer un long document", "Résumer un long document"),
    ("Traduire un texte", "Traduire un texte"),
    ("Rédiger des messages aux familles", "Messages aux familles"),
    ("Organiser mon temps", "Organiser mon temps"),
    ("Préparer une réunion", "Préparer une réunion"),
    ("Préparer un événement", "Préparer un événement"),
    ("Concevoir un questionnaire", "Concevoir un questionnaire"),
    ("Me former, comprendre un sujet nouveau", "Me former, chercher des ressources"),
    ("Tableurs : formules", "Tableurs, analyse de données"),
    ("Présentations (PowerPoint", "Présentations"),
    ("Affiches, visuels", "Affiches, visuels"),
    ("Mise en forme de documents", "Mettre en forme"),
    ("Résoudre un problème informatique", "Dépanner, automatiser"),
    ("Préparer un conseil de classe", "Conseil de classe, appréciations"),
    ("Suivre et accompagner des élèves", "Suivre, accompagner des élèves"),
    ("Adapter un document pour un élève", "Adapter (PAP, PAI, dys…)"),
    ("Préparer un cours, une séquence", "Préparer un cours"),
    ("Créer des exercices, des évaluations", "Exercices, évaluations, corrigés"),
    ("Différencier (parcours", "Différencier"),
    ("Corriger, annoter, commenter des copies", "Corriger des copies"),
    ("Concevoir des activités où les élèves", "Activités où l’élève utilise l’IA"),
]


def d_qui(t, ctx):
    cellules = t.colonne("Quelles sont vos fonctions")
    ens = sum(1 for c in cellules if any(cle("Enseignant") in cle(x) for x in choix_de(c)))
    autres = sum(1 for c in cellules if c) - ens
    tuiles = [tuile(ctx["effectif"], "réponses"), tuile(ens, "enseignants")]
    if autres >= SEUIL:
        tuiles.append(tuile(autres, "autres personnels"))
    if ctx.get("duree"):
        tuiles.append(tuile(f"{round(ctx['duree'])} min", "pour répondre, en moyenne", brut=ctx["effectif"]))
    return {"id": "qui", "type": "chiffres", "intitule": "Le questionnaire",
            "phrase": f"Vous êtes {ctx['effectif']} à avoir répondu",
            "tuiles": tuiles,
            "note": "J’ai construit la séance sur vos réponses : je le dis d’entrée. "
                    f"Réponses reçues {ctx['periode']}. Ceux qui ont répondu ne sont pas toute la salle : "
                    "on va le vérifier tout de suite."}


def d_usage(t, ctx):
    c, rep = compter(t.colonne("Où en êtes-vous avec l'IA"), False, [
        ("Régulièrement", ["régulièrement"]),
        ("De temps en temps", ["de temps en temps"]),
        ("Peu, pas, ou à contrecœur", ["essayé", "évite", "ne l'utilise pas", "ne le souhaite pas"]),
    ])
    mods = modalites(c, ["Régulièrement", "De temps en temps", "Peu, pas, ou à contrecœur"], "usage")
    deja = compte(mods, "Régulièrement") + compte(mods, "De temps en temps")
    return {"id": "usage", "type": "unique", "ordonne": True, "direct": True,
            "intitule": "Où en êtes-vous avec l’IA dans votre travail ?", "effectif": rep,
            "phrase": f"{sur10(deja, rep).capitalize()} s’en servent déjà, au moins de temps en temps",
            "modalites": mods,
            "note": "La salle répond d’abord, sans voir de chiffre. Puis côte à côte. "
                    "« Peu, pas, ou à contrecœur » regroupe cinq réponses du questionnaire "
                    "(essayé, évite, ne l’utilise pas, l’utilise sans le souhaiter)."}


def d_emotions(t, ctx):
    c, rep = compter(t.colonne("Quelles émotions vous inspire"), True, [
        ("Scepticisme ou opposition", ["Scepticisme", "Opposition"]),
        ("Sentiment d’être dépassé·e", ["dépassé"]),
    ])
    ordre = ["Prudence", "Curiosité", "Enthousiasme", "Inquiétude",
             "Scepticisme ou opposition", "Sentiment d’être dépassé·e"]
    mods = sorted(modalites(c, ordre, "émotions", autres=False), key=lambda m: -m["n"])
    a, b = mods[0]["libelle"].lower(), mods[1]["libelle"].lower()
    return {"id": "emotions", "type": "multiple", "direct": True,
            "intitule": "Quelles émotions vous inspire l’IA ?", "effectif": rep,
            "phrase": f"La {a} d’abord, la {b} juste derrière" if (a, b) == ("prudence", "curiosité")
                      else f"« {mods[0]['libelle']} » d’abord",
            "modalites": mods,
            "note": "Plusieurs choix possibles. Scepticisme et opposition sont réunis (seuil de 5)."}


def bins(valeurs):
    v = [int(x) for x in valeurs if x.strip().isdigit()]
    haut = sum(1 for x in v if x >= 7)
    milieu = sum(1 for x in v if 5 <= x <= 6)
    bas = sum(1 for x in v if x <= 4)
    mods = [{"libelle": "7 à 10", "n": haut}, {"libelle": "5 ou 6", "n": milieu}, {"libelle": "1 à 4", "n": bas}]
    for m in mods:
        if m["n"] < SEUIL:
            raise ValueError(f"échelle : classe « {m['libelle']} » sous le seuil, regrouper autrement")
    return v, mods


def d_echelles(t, ctx):
    u, mu = bins(t.colonne("vous semble-t-elle utile"))
    a, ma = bins(t.colonne("vous sentez-vous à l'aise"))
    pu, pa = pct(mu[0]["n"], len(u)), pct(ma[0]["n"], len(a))
    phrase = ("Utile ? À l’aise ? Une moitié met 7 ou plus" if 40 <= pu <= 60 and 40 <= pa <= 60
              else f"Utile : {pu} % mettent 7 ou plus. À l’aise : {pa} %")
    return {"id": "echelles", "type": "duo",
            "intitule": "De 1 à 10 : utile pour votre métier ? à l’aise avec ces outils ?",
            "phrase": phrase,
            "gauche": {"titre": "Utile pour mon métier", "effectif": len(u), "ordonne": True,
                       "note": f"médiane : {virgule(statistics.median(u))} sur 10", "modalites": mu},
            "droite": {"titre": "À l’aise avec les outils", "effectif": len(a), "ordonne": True,
                       "note": f"médiane : {virgule(statistics.median(a))} sur 10", "modalites": ma},
            "note": "Les deux réponses ne vont pas ensemble : on peut être à l’aise et la trouver peu utile, "
                    "ou l’inverse. Ceux qui l’utilisent régulièrement la jugent bien plus utile."}


def d_outils(t, ctx):
    c, rep = compter(t.colonne("Quels outils d'IA utilisez-vous"), True, [
        ("Le Chat (Mistral)", ["Mistral"]),
        ("Gemini", ["Gemini"]),
        ("Copilot", ["Copilot"]),
        ("Canva", ["Canva"]),
        (None, ["Aucun"]),
    ])
    mods = modalites(c, None, "outils")
    nb = sum(1 for m in mods if m["libelle"] != "Autres")
    tete = mods[0]["libelle"]
    return {"id": "outils", "type": "multiple", "intitule": "Quels outils d’IA utilisez-vous dans votre travail ?",
            "effectif": rep, "phrase": f"{tete} en tête, mais {nb} outils cités au moins {SEUIL} fois",
            "modalites": mods,
            "note": "Plusieurs choix possibles. « Autres » : des outils cités moins de 5 fois chacun."}


def d_taches(t, ctx):
    deja, envie = Counter(), Counter()
    for frag, court in TACHES:
        for cell in t.colonne(frag):
            k = cle(cell)
            if "deja" in k:
                deja[court] += 1
            elif "aimerais" in k:
                envie[court] += 1
    a, b = premiers(deja, 7), premiers(envie, 7)
    return {"id": "taches", "type": "duo", "intitule": f"{len(TACHES)} tâches du quotidien, une par une",
            "phrase": "Déjà : se former, préparer. Envie : dépanner, s’organiser, corriger",
            "gauche": {"titre": "Vous le faites déjà avec l’IA", "effectif": ctx["effectif"], "modalites": a},
            "droite": {"titre": "Vous aimeriez savoir si elle peut aider", "effectif": ctx["effectif"], "modalites": b},
            "note": "Les sept premières de chaque côté. À droite : ce que la balade peut vous montrer. "
                    "Corriger des copies : beaucoup d’envie, presque personne ne le fait déjà.",
            "_tetes": (a[0]["libelle"], b[0]["libelle"])}


def d_vigilance(t, ctx):
    c, rep = compter(t.colonne("Quels points de vigilance"), True, [
        ("Triche des élèves", ["triche"]),
        ("Protection des données", ["Protection des données"]),
        ("Perte de compétences", ["Perte de compétences"]),
        ("Fiabilité, erreurs", ["Fiabilité"]),
        ("Impact environnemental", ["environnemental"]),
        ("Place de l’humain", ["Place de l'humain"]),
        ("Droit d’auteur", ["Droit d'auteur"]),
        ("Dépendance aux entreprises", ["Dépendance"]),
        ("Équité entre élèves", ["Équité"]),
        ("Temps pour s’y mettre", ["Temps nécessaire"]),
    ])
    mods = modalites(c, None, "vigilance", autres=False)
    tete = mods[0]
    ex = sum(1 for m in mods[1:] if m["n"] == mods[1]["n"])
    phrase = (f"La triche d’abord : {sur10(tete['n'], rep)}" if tete["libelle"] == "Triche des élèves"
              else f"« {tete['libelle']} » d’abord")
    return {"id": "vigilance", "type": "multiple", "intitule": "Quels points de vigilance vous semblent importants ?",
            "effectif": rep, "phrase": phrase, "modalites": mods,
            "note": "Plusieurs choix possibles."
                    + (f" {ex} points ex aequo juste derrière." if ex > 1 else "")}


def d_ateliers(t, ctx):
    g, rg = compter(t.colonne("Sous-ateliers ouverts à tous"), True, [
        ("Quels outils choisir", ["Quels outils choisir"]),
        ("Données personnelles", ["Données personnelles"]),
        ("Vérifier les réponses", ["Vérifier les réponses"]),
        ("IA et environnement", ["environnement"]),
        ("Bien formuler sa demande", ["formuler sa demande"]),
        ("Présentations et visuels", ["Présentations et visuels"]),
        ("Résumer de longs documents", ["Résumer et exploiter"]),
        ("Découvrir l’IA", ["Découvrir l'IA"]),
        ("Mails, écrits administratifs", ["mails et les écrits"]),
    ])
    d, rd = compter(t.colonne("Sous-ateliers autour des élèves"), True, [
        ("Faire utiliser l’IA aux élèves", ["Faire utiliser l'IA"]),
        ("Repérer, encadrer l’IA des élèves", ["Repérer et encadrer"]),
        ("Corriger des copies avec l’IA", ["Corriger et commenter"]),
        ("Différencier, adapter", ["parcours différenciés"]),
        ("Préparer cours et évaluations", ["Préparer un cours"]),
        ("Débat : quelle place pour l’IA ?", ["Débat"]),
        ("Préparer un conseil de classe", ["conseil de classe"]),
        (None, ["Aucun"]),
    ])
    return {"id": "ateliers", "type": "duo", "intitule": "Les sous-ateliers qui vous intéressent",
            "phrase": "Choisir ses outils. Cadrer l’IA des élèves",
            "gauche": {"titre": "Pour tous les personnels", "effectif": rg, "modalites": premiers(g, 5)},
            "droite": {"titre": "Autour des élèves", "effectif": rd, "modalites": premiers(d, 5)},
            "note": "Les cinq premiers de chaque liste. « Découvrir l’IA » arrive loin derrière. "
                    "[à compléter par Loïc] : ce qui sera proposé après le 18/12."}


def d_niveau(t, ctx):
    c, rep = compter(t.colonne("Quel niveau vous conviendrait"), False, [
        ("Approfondir", ["Approfondissement"]), ("Premiers pas", ["Premiers pas"])])
    ap, pp = c.get("Approfondir", 0), c.get("Premiers pas", 0)
    return {"id": "niveau", "type": "chiffres", "intitule": "Quel niveau vous conviendrait ?",
            "phrase": f"{sur10(ap, rep).capitalize()} veulent approfondir",
            "tuiles": [tuile(ap, "approfondir : des usages avancés"),
                       tuile(pp, "premiers pas : aller un peu plus loin")],
            "note": f"Sur {rep} réponses. Ceux qui l’utilisent régulièrement veulent tous approfondir."}


def d_suite(t, ctx):
    ch, _ = compter(t.colonne("charte d'usage"), False, [("oui", ["Oui"])])
    te, _ = compter(t.colonne("correction de copies assistée"), False, [("oui", ["Oui"]), ("peut", ["Peut"])])
    pa, _ = compter(t.colonne("partager une de vos pratiques"), False, [("oui", ["Oui"]), ("peut", ["Peut"])])
    mi, _ = compter(t.colonne("temps d'échange courts"), False, [("oui", ["Oui"]), ("peut", ["Peut"])])
    tuiles = []
    if ch["oui"] >= SEUIL:
        tuiles.append(tuile(ch["oui"], "pour une charte de l’IA, ensemble"))
    if te["oui"] >= SEUIL:
        plus = f" (et {te['peut']} peut-être)" if te["peut"] >= SEUIL else ""
        tuiles.append(tuile(te["oui"], "volontaires pour tester la correction assistée" + plus))
    if pa["oui"] + pa["peut"] >= SEUIL:
        tuiles.append(tuile(pa["oui"] + pa["peut"], "prêts à partager une pratique (oui ou peut-être)"))
    if mi["oui"] + mi["peut"] >= SEUIL:
        tuiles.append(tuile(mi["oui"] + mi["peut"], "pour des échanges courts le midi (oui ou peut-être)"))
    return {"id": "suite", "type": "chiffres", "intitule": "Et après le 18 décembre ?",
            "phrase": "Vous êtes nombreux à vouloir continuer", "tuiles": tuiles,
            "note": "Charte, équipe de test, partages, midis : je reviens vers vous. [à compléter par Loïc]"}


PLAN = [d_qui, d_usage, d_emotions, d_echelles, d_outils, d_taches, d_vigilance, d_ateliers, d_niveau, d_suite]


def duree_moyenne(entetes, corps):
    js = [j for j, h in enumerate(entetes) if HEURES.search(cle(h))]
    if len(js) != 2:
        return None
    formats = ("%d/%m/%Y %H:%M:%S", "%d/%m/%Y %H:%M", "%m/%d/%Y %H:%M:%S", "%m/%d/%y %H:%M:%S",
               "%Y-%m-%d %H:%M:%S", "%d/%m/%y %H:%M")

    def date(s):
        for f in formats:
            try:
                return datetime.datetime.strptime(s, f)
            except ValueError:
                pass
    durees, debuts = [], []
    for r in corps:
        a, b = date(r[js[0]]), date(r[js[1]])
        if a and b and b >= a:
            durees.append((b - a).total_seconds() / 60)
            debuts.append(a)
    if len(durees) < SEUIL:
        return None
    return statistics.mean(durees), min(debuts), max(debuts)


def plan(entetes, corps):
    t = Table(entetes, corps)
    ctx = {"effectif": len(corps), "periode": "", "duree": None}
    d = duree_moyenne(entetes, corps)
    if d:
        ctx["duree"] = d[0]
        ctx["periode"] = f"du {d[1]:%d/%m} au {d[2]:%d/%m/%Y}"
    questions = []
    for f in PLAN:
        q = f(t, ctx)
        tetes = q.pop("_tetes", None)
        if q["id"] == "taches" and tetes != ("Me former, chercher des ressources", "Dépanner, automatiser"):
            q["phrase"] = f"Déjà : « {tetes[0]} ». Envie : « {tetes[1]} »"
        questions.append(q)
    return questions, ctx, t


def generique(entetes, corps, a):
    """Autre questionnaire : questions fermées comptées telles quelles."""
    direct, ordonnees = numeros(a.direct), numeros(a.ordonnees)
    questions, pris, num = [], set(), 0
    for j, h in enumerate(entetes):
        if HEURES.search(cle(h)):
            continue
        num += 1
        cellules = [r[j] for r in corps]
        remplies = [c for c in cellules if c]
        if not remplies:
            continue
        multiple = any(";" in c for c in remplies)
        c, rep = compter(cellules, multiple)
        frequentes = [o for o, n in c.items() if n >= SEUIL]
        if len(c) > MAX_CHOIX or len(frequentes) < len(c) * 0.5 and len(c) > 0.6 * rep:
            JOURNAL.append(f"Q{num} texte libre ignoré : {h}")
            continue
        q = {"id": slug(h, pris), "intitule": h, "type": "multiple" if multiple else "unique",
             "effectif": rep, "modalites": modalites(c, None, f"Q{num}")}
        if num in ordonnees:
            q["ordonne"] = True
        if num in direct:
            q["direct"] = True
        questions.append(q)
    return questions


def slug(texte, pris):
    s = re.sub(r"[^a-z0-9]+", "-", cle(texte)).strip("-")[:28].strip("-") or "q"
    base, k = s, 2
    while s in pris:
        s, k = f"{base}-{k}", k + 1
    pris.add(s)
    return s


def numeros(texte):
    return {int(x) for x in re.findall(r"\d+", texte or "")}


def verifier_seuil(questions):
    """Dernier filet : aucun nombre de moins de 5 ne sort."""
    for q in questions:
        listes = [q.get("modalites", [])] + [q[k]["modalites"] for k in ("gauche", "droite") if k in q]
        for mods in listes:
            for m in mods:
                assert m["n"] >= SEUIL, (q["id"], m)
        for tu in q.get("tuiles", []):
            if isinstance(tu["valeur"], int):
                assert tu["valeur"] >= SEUIL, (q["id"], tu)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("export")
    ap.add_argument("--direct", default="")
    ap.add_argument("--ordonnees", default="")
    ap.add_argument("--generique", action="store_true")
    ap.add_argument("--sortie", default=str(SORTIE))
    ap.add_argument("--essai", action="store_true")
    a = ap.parse_args()

    entetes, corps, jetees = lire(a.export)
    effectif = len(corps)
    if effectif < SEUIL:
        sys.exit(f"{effectif} réponse(s) : trop peu pour publier quoi que ce soit (seuil {SEUIL}).")
    print(f"Export : {effectif} réponses, {len(entetes) + len(jetees)} colonnes.")
    print(f"Jetées à la lecture (identité, jamais lues) : {len(jetees)} colonne(s).")

    periode = ""
    if a.generique:
        questions = generique(entetes, corps, a)
    else:
        try:
            questions, ctx, t = plan(entetes, corps)
            periode = ctx["periode"]
        except KeyError as e:
            sys.exit(f"Le plan du 18/12 ne s’applique pas à cet export ({e}). Essayer --generique.")
        ignorees = [h for j, h in enumerate(entetes) if j not in t.lues and not HEURES.search(cle(h))]
        print(f"Colonnes non utilisées (dont tout le texte libre) : {len(ignorees)}")
    verifier_seuil(questions)

    for q in questions:
        print(f"  [{q['type']}{' · direct' if q.get('direct') else ''}] {q['id']} — {q.get('phrase', q['intitule'])}")
        for k in ("modalites",):
            if k in q:
                print("      " + ", ".join(f"{m['libelle']} {m['n']}" for m in q[k]))
        for k in ("gauche", "droite"):
            if k in q:
                print(f"      {q[k]['titre']} : " + ", ".join(f"{m['libelle']} {m['n']}" for m in q[k]["modalites"]))
        if "tuiles" in q:
            print("      " + " · ".join(f"{tu['valeur']} {tu['libelle']}" for tu in q["tuiles"]))
    for e in JOURNAL:
        print("  -", e)

    donnees = {"fictif": False, "date": datetime.date.today().strftime("%d/%m/%Y"),
               "periode": periode, "effectif": effectif, "seuil": SEUIL, "questions": questions}
    texte = ("/* Réponses des collègues au questionnaire Forms : des TOTAUX seulement.\n"
             " * Fichier RÉGÉNÉRÉ par _outils/formation/forms-agreger.py : ne pas le retoucher à la main,\n"
             " * retoucher le PLAN dans le script puis le relancer.\n"
             f" * Seuil de {SEUIL} : en dessous, une réponse rejoint « Autres » ou n’est pas montrée.\n"
             " * Aucun texte libre, aucun nom, aucun croisement. Phrases et notes : propositions.\n"
             " *\n"
             " * Schéma : { fictif, date, periode, effectif, seuil, questions: [q] } ; q.type vaut\n"
             " *   'unique' | 'multiple'  { intitule, effectif, modalites: [{libelle, n}], ordonne?, direct?, phrase? }\n"
             " *   'duo'                  { intitule, phrase, gauche: {titre, effectif, note?, ordonne?, modalites},\n"
             " *                            droite: {…} }\n"
             " *   'chiffres'             { intitule, phrase, tuiles: [{valeur, libelle}] }\n"
             " * q.note : ce que Loïc peut dire (conducteur seulement).\n"
             " */\n"
             "window.SEANCE_DONNEES_COLLEGUES = "
             + json.dumps(donnees, ensure_ascii=False, indent=2) + ";\n")
    if a.essai:
        print("\n(--essai : rien n'est écrit)")
        return
    with open(a.sortie, "w", encoding="utf-8", newline="") as f:
        f.write(texte)
    print(f"\nÉcrit : {a.sortie}")


if __name__ == "__main__":
    main()
