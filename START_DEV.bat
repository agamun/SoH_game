@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
 echo Node.js 18 or later is required.
 pause
 exit /b 1
)
echo Open http://localhost:5173/ in your browser.
node server.mjs
pause
