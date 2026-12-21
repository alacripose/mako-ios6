#!/usr/bin/env python3
"""Run the Node lifestream client on the Windows side inside the devkit script route.

The door script route runs this Python on WSL Debian; the family TLS lifestream at 192.168.0.2:8842
is reachable from the Windows side, so the wrapper calls the installed Windows node.exe through
WSL interop. The script route still carries the ticket and dual-signed proof over this file.
"""
from __future__ import annotations

import subprocess
import sys

NODE = "/mnt/c/Users/ala/AppData/Local/hermes/node/node.exe"
SCRIPT = "F:/Documents/mako-ios6/data/run85/lifestream_post.mjs"
proc = subprocess.run([NODE, SCRIPT, *sys.argv[1:]], stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=90)
sys.stdout.buffer.write(proc.stdout)
sys.stderr.buffer.write(proc.stderr)
raise SystemExit(proc.returncode)
