@echo off
rem Sauvegarde du travail des eleves (README.md a cote). Lancee par la tache planifiee.
cd /d "%~dp0..\.."
set PYTHONIOENCODING=utf-8
python "_outils\sauvegarde\sauvegarder-travaux.py"
