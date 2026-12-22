@echo off
rem Double-click this file on Windows to start LearnLoop in your web browser.
title LearnLoop
cd /d "%~dp0site"
set PORT=8765
echo Starting LearnLoop...
echo Your browser should open at http://localhost:%PORT%
echo.
echo Keep this window open while you use LearnLoop.
echo To stop it, close this window.
echo.
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:%PORT%"
where python >nul 2>nul
if %errorlevel%==0 (
  python -m http.server %PORT%
  goto :end
)
where py >nul 2>nul
if %errorlevel%==0 (
  py -m http.server %PORT%
  goto :end
)
echo Python was not found on this computer.
echo Install it for free from https://www.python.org/downloads/
echo Tick "Add Python to PATH" during setup, then double-click this file again.
pause
:end
