#!/usr/bin/env python3
"""Compatibility wrapper: single source builder is build_index.py."""
import os, subprocess, sys
sys.exit(subprocess.call([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), "build_index.py")]))
