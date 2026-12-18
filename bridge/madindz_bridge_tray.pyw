"""MADINDZ Bridge — silent background launcher (no CMD window).
Double-click: tray icon appears next to the clock; right-click it
to open the site / copy the pairing code / stop the bridge.
Falls back to the normal console bridge if pystray is missing.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from madindz_bridge import main_tray
main_tray()
