"""Voir « Point par point » sur ce PC avant de le publier.

    python _outils/point-par-point/apercu-local.py [port]

Sert le site et le Python de Résonance (dépôt voisin ../Tutorat, dossiers
outils/ et vendor/ seulement) aux mêmes adresses que GitHub Pages. Écoute
sur ce PC uniquement. 🔴 La connexion, elle, va sur la vraie base.
"""
import http.server
import sys
import threading
import webbrowser
from pathlib import Path
from urllib.parse import unquote, urlparse

RACINE = Path(__file__).resolve().parents[2]
TUTORAT = RACINE.parent / 'Tutorat'
ROUTES = (('/Site-Web-Portfolio/', RACINE), ('/tutorat_pc_isaac/outils/', TUTORAT / 'outils'), ('/tutorat_pc_isaac/vendor/', TUTORAT / 'vendor'))


class Site(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.mjs': 'text/javascript', '.js': 'text/javascript', '.wasm': 'application/wasm'}

    def translate_path(self, chemin):
        p = unquote(urlparse(chemin).path)
        for prefixe, dossier in ROUTES:
            if p.startswith(prefixe) and '..' not in p and '/.' not in p:
                f = dossier / p[len(prefixe):]
                return str(f / 'index.html' if f.is_dir() else f)
        return str(RACINE / 'introuvable')

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')      # toujours la dernière version
        super().end_headers()

    def log_message(self, *a):
        pass


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8791
    adresse = f'http://localhost:{port}/Site-Web-Portfolio/prof/point-par-point.html'
    s = http.server.ThreadingHTTPServer(('127.0.0.1', port), Site)
    print('Aperçu ouvert :', adresse, '\nFermer cette fenêtre pour l\'arrêter.')
    if '--sans-navigateur' not in sys.argv:
        threading.Timer(0.5, webbrowser.open, (adresse,)).start()
    s.serve_forever()
