@echo off
REM Double-click this file to start Name That Tune (Windows).
cd /d "%~dp0"
set PYTHONUTF8=1
where python >nul 2>nul || (echo Python 3 is needed. Install it from python.org, then double-click this file again. & pause & exit /b)
start "" /b powershell -NoProfile -Command "for($i=0;$i -lt 60;$i++){try{Invoke-WebRequest -UseBasicParsing http://localhost:8080/ -TimeoutSec 1 | Out-Null; break}catch{Start-Sleep 1}}; Start-Process http://localhost:8080/host"
python server.py
pause
