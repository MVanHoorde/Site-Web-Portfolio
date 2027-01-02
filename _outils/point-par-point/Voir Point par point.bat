@echo off
chcp 65001 >nul
title Point par point - apercu
python "%~dp0apercu-local.py"
pause
