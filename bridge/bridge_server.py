#!/usr/bin/env python3
"""MADINDZ local bridge server — official entrypoint.

Listens ONLY on ws://127.0.0.1:8765 and accepts WebSocket/PNA requests
ONLY from Origin https://madindz.eu.org (exact match, enforced in
madindz_bridge.handle before the upgrade; any other/missing Origin = 403).
The 6-digit pairing code remains a second factor before any action.

Run:  python bridge_server.py     (or START-MADINDZ-BRIDGE.bat)
Core implementation lives in madindz_bridge.py (kept for the tray
launcher / PyInstaller spec compatibility).
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from madindz_bridge import ALLOWED_ORIGIN, HOST, PORT, main  # noqa: E402,F401

if __name__ == "__main__":
    main()
