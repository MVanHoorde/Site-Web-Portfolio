"""Contrôle d'une démo de la formation (formation/demos/<dossier>/).

Usage, depuis n'importe où :
    python _outils/formation/tester-demo.py <dossier> --sortie <dossier-captures> [--attente 1.5]
    python _outils/formation/tester-demo.py --tout --sortie <dossier-captures>

Ce que ça fait :
  · sert la racine du dépôt sur un port libre (127.0.0.1), le temps du test ;
  · ouvre chaque vue déclarée (data-vues) en pleine largeur (1180×820) et en
    demi-iPad (580×820), puis le banc côte à côte si la démo a deux vues ;
  · relève les erreurs de la console, les exceptions, les requêtes en échec
    et TOUTE requête hors de 127.0.0.1 (règle RGPD : aucune ne doit partir) ;
  · enregistre une capture par cas dans --sortie ;
  · imprime un rapport JSON, et sort en code 1 s'il y a une anomalie.

Les interactions propres à une démo (cliquer, envoyer, vérifier que l'autre
vue a reçu) s'écrivent à part, avec Playwright, sur la même logique.
"""
import argparse, json, re, sys, threading, time
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]


class Silencieux(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def servir():
    srv = ThreadingHTTPServer(("127.0.0.1", 0), partial(Silencieux, directory=str(RACINE)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, srv.server_address[1]


def vues_de(dossier):
    html = (RACINE / "formation" / "demos" / dossier / "index.html").read_text(encoding="utf-8")
    m = re.search(r'data-vues="([^"]+)"', html)
    return [v.strip() for v in (m.group(1) if m else "eleve").split(",") if v.strip()]


def tester(page_fab, base, dossier, sortie, attente):
    rapport = {"dossier": dossier, "cas": [], "anomalies": 0}
    index = RACINE / "formation" / "demos" / dossier / "index.html"
    fiche = RACINE / "formation" / "demos" / dossier / "fiche.json"
    try:
        type_demo = json.loads(fiche.read_text(encoding="utf-8")).get("demo", {}).get("type")
    except (OSError, ValueError):
        type_demo = None
    if type_demo == "aucune":
        rapport["cas"].append({"cas": "aucune", "note": "fiche sans démo : rien à ouvrir"})
        return rapport
    if not index.exists():
        rapport["cas"].append({"cas": "index.html", "erreur": "absent"})
        rapport["anomalies"] += 1
        return rapport
    vues = vues_de(dossier)
    cas = []
    for v in vues:
        cas.append((f"{v}-plein", f"/formation/demos/{dossier}/index.html?vue={v}", (1180, 820)))
        cas.append((f"{v}-demi", f"/formation/demos/{dossier}/index.html?vue={v}", (580, 820)))
    if len(vues) >= 2:
        cas.append(("banc", f"/formation/assets/banc-demo.html?d={dossier}&vues={','.join(vues[:2])}", (1366, 900)))
    for nom, chemin, (l, h) in cas:
        page = page_fab(l, h)
        erreurs, externes, echecs = [], [], []
        page.on("console", lambda m, e=erreurs: m.type == "error" and e.append(m.text[:300]))
        page.on("pageerror", lambda x, e=erreurs: e.append("exception: " + str(x)[:300]))
        page.on("request", lambda r, x=externes: (not r.url.startswith(base) and not r.url.startswith("data:") and not r.url.startswith("blob:")) and x.append(r.url))
        page.on("requestfailed", lambda r, x=echecs: x.append(r.url))
        page.on("response", lambda r, x=echecs: r.status >= 400 and x.append(f"{r.status} {r.url}"))
        try:
            page.goto(base + chemin, wait_until="load", timeout=30000)
            time.sleep(attente)
            capture = Path(sortie) / f"{dossier}--{nom}.png"
            page.screenshot(path=str(capture), full_page=False)
        except Exception as ex:  # noqa: BLE001
            erreurs.append("chargement : " + str(ex)[:300])
            capture = None
        anomalies = len(erreurs) + len(externes) + len(echecs)
        rapport["anomalies"] += anomalies
        rapport["cas"].append({"cas": nom, "capture": str(capture) if capture else None,
                               "erreurs": erreurs, "requetes_externes": externes, "echecs": echecs})
        page.context.close()
    return rapport


def main():
    a = argparse.ArgumentParser()
    a.add_argument("dossier", nargs="?")
    a.add_argument("--tout", action="store_true")
    a.add_argument("--sortie", required=True)
    a.add_argument("--attente", type=float, default=1.5)
    o = a.parse_args()
    Path(o.sortie).mkdir(parents=True, exist_ok=True)
    from playwright.sync_api import sync_playwright
    srv, port = servir()
    base = f"http://127.0.0.1:{port}"
    dossiers = sorted(p.name for p in (RACINE / "formation" / "demos").iterdir()
                      if p.is_dir() and not p.name.startswith("_")) if o.tout else [o.dossier]
    rapports = []
    try:
        with sync_playwright() as p:
            nav = p.chromium.launch()

            def page_fab(l, h):
                ctx = nav.new_context(viewport={"width": l, "height": h}, device_scale_factor=1)
                return ctx.new_page()

            for d in dossiers:
                rapports.append(tester(page_fab, base, d, o.sortie, o.attente))
            nav.close()
    finally:
        srv.shutdown()
    print(json.dumps(rapports if o.tout else rapports[0], ensure_ascii=False, indent=1))
    sys.exit(1 if any(r["anomalies"] for r in rapports) else 0)


if __name__ == "__main__":
    main()
