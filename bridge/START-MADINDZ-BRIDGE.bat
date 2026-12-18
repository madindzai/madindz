@echo off
rem MADINDZ Bridge launcher - double-click this file. ASCII only on purpose:
rem cmd.exe breaks on Arabic bytes inside .bat files (codepage), Arabic
rem messages live in the Python console + README instead.
cd /d "%~dp0"
title MADINDZ Bridge
color 0B
echo ============================================================
echo   MADINDZ - Local Bridge (Windows)
echo   1) This window starts the bridge
echo   2) The site opens in your browser
echo   3) Paste the 6-digit code in the site, press Connect
echo ============================================================
echo.

rem --- find a REAL Python (py launcher first, Store stub excluded) ---
set "PY="
py -3 -c "import sys;print(sys.executable)" >nul 2>&1 && set "PY=py -3"
if not defined PY python -c "import sys;print(sys.executable)" >nul 2>&1 && set "PY=python"
if not defined PY goto :nopython
%PY% --version
echo.

rem --- extras only if missing (screenshot/click/type), bridge works without ---
%PY% -c "import PIL, pyautogui, pystray" >nul 2>&1
if errorlevel 1 (
  echo Installing extras once ^(Pillow + pyautogui + pystray^), please wait...
  %PY% -m pip install --quiet --disable-pip-version-check Pillow pyautogui pystray
  if errorlevel 1 echo [WARN] Extras not installed: screenshot/click may fail. Check internet, run again.
  echo.
)

rem --- run in background tray if possible (no CMD to close by accident) ---
%PY% -c "import pystray, PIL" >nul 2>&1
if not errorlevel 1 (
  echo Bridge runs in background: MDZ icon next to the clock.
  echo Right-click it to open the site, copy the code, or stop.
  if "%PY%"=="py -3" (set "PYW=pyw -3") else (set "PYW=pythonw")
  start "" %PYW% madindz_bridge_tray.pyw
  timeout /t 2 >nul
  exit /b
)
rem --- fallback: console window (stays open on any error) ---
%PY% bridge_server.py
echo.
echo Bridge stopped. Read any error above, then press a key to close.
pause >nul
exit /b

:nopython
echo [ERROR] Python is not installed on this PC.
echo.
echo   1) The Python download page opens now.
echo   2) Install Python and TICK "Add python.exe to PATH".
echo   3) Double-click START-MADINDZ-BRIDGE.bat again.
echo.
start "" https://www.python.org/downloads/windows/
pause
exit /b 1
