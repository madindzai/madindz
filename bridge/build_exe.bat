@echo off
rem Build MADINDZ-Bridge.exe (one file) on Windows. Needs Python 3.11+ x64.
cd /d %~dp0
py -3 -m pip install --upgrade pyinstaller pystray Pillow pyautogui || exit /b 1
py -3 -m PyInstaller --clean --noconfirm MADINDZ-Bridge.spec || exit /b 1
echo Done: dist\MADINDZ-Bridge.exe
