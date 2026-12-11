@echo off
REM Insider One Interview Copilot: double-click to start on Windows.
cd /d "%~dp0"

REM Running straight from inside the ZIP puts the files in a temporary read-only folder.
echo %~dp0 | find /i ".zip" >nul
if not errorlevel 1 (
  echo.
  echo This file is running from inside the ZIP.
  echo Right-click the ZIP file, choose "Extract All...", then open the extracted folder
  echo and double-click start-windows.bat there.
  pause
  exit /b 1
)

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo Node.js is not installed.
  echo Install the LTS version from https://nodejs.org, restart the computer,
  echo then double-click this file again.
  start "" "https://nodejs.org"
  pause
  exit /b 1
)

for /f "tokens=1 delims=v." %%a in ('node -v') do set NODEMAJOR=%%a
if %NODEMAJOR% LSS 20 (
  echo.
  echo Node.js is too old. Install the LTS version from https://nodejs.org and try again.
  start "" "https://nodejs.org"
  pause
  exit /b 1
)

if not exist ".env.local" (
  echo.
  echo Optional: paste a Gemini API key to enable live AI.
  echo Press Enter to skip: the prepared briefs and offline mode still work.
  set /p KEY="Gemini API key: "
)
if not exist ".env.local" if not "%KEY%"=="" (
  > ".env.local" echo GEMINI_API_KEY="%KEY%"
  echo Saved to .env.local
)

if not exist "node_modules" (
  echo.
  echo First run: installing packages, 1-3 minutes...
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    echo Install failed.
    pause
    exit /b 1
  )
)

echo.
echo Starting the app at http://localhost:3000
echo Keep this window open during the demo. Close it to stop the app.
start "" cmd /c "timeout /t 6 >nul & start http://localhost:3000"
call npm run dev
pause
