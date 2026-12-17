@echo off
cd /d "%~dp0"
node update-catalog.mjs
start "Manga Library - local" cmd /k node preview.mjs
timeout /t 2 /nobreak >nul
start "" "http://127.0.0.1:8765/"
