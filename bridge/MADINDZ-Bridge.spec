# PyInstaller one-file EXE — build on Windows (see build_exe.bat / GH Actions)
# Core bridge is stdlib-only: no fastapi/websockets needed.
from PyInstaller.utils.hooks import collect_submodules
hidden = []
for mod in ("pystray", "PIL", "pyautogui"):
    try:
        hidden += collect_submodules(mod)
    except Exception:
        pass
a = Analysis(["madindz_bridge_tray.pyw"], pathex=["."], binaries=[],
             datas=[("README.md", ".")], hiddenimports=hidden,
             excludes=["playwright", "fastapi", "uvicorn", "websockets"])
pyz = PYZ(a.pure)
exe = EXE(pyz, a.scripts, a.binaries, a.datas, [], name="MADINDZ-Bridge",
          console=False, onefile=True, upx=False)
