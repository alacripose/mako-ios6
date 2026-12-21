#!/usr/bin/env python3
"""Sync the two edited mako source files to the Debian build host over ssh tee.

Run through the devkit script route under T-MAKO-0001. The currently rebuilt door binary
does not carry the `debian-write` subcommand, so this keeps the source sync as a signed
script-route act and leaves the build, boot-image and pull commands on door `debian-run`.
"""
from __future__ import annotations

import hashlib
import json
import pathlib
import subprocess

ROOT = pathlib.Path("/mnt/f/Documents/mako-ios6")
HOST_FILE = pathlib.Path("/mnt/f/Documents/popit-shell/runlogs/toast/debian-host.txt")
KEY = "/root/m0/id_ed25519"
REMOTE_ROOT = "/home/alacrity/mako-toolchain/src/xnu-hd2/xnu"
PAIRS = [
    ("sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c", REMOTE_ROOT + "/pexpert/arm/pe_apq8064_mako.c"),
    ("sources/xnu-hd2/xnu/osfmk/arm/trap.c", REMOTE_ROOT + "/osfmk/arm/trap.c"),
]

host = HOST_FILE.read_text(encoding="utf-8").strip()
if not host or not all(ch.isdigit() or ch == "." for ch in host):
    raise SystemExit("debian-host-unreadable: " + repr(host))
SSH = ["/usr/bin/ssh", "-i", KEY, "-o", "BatchMode=yes", "-o", "StrictHostKeyChecking=accept-new", "-o", "ConnectTimeout=10", f"root@{host}"]
out = {"schema": "mako.run85-source-sync/1", "host": host, "key": KEY, "files": []}
for rel, remote in PAIRS:
    data = (ROOT / rel).read_bytes()
    local_sha = hashlib.sha256(data).hexdigest()
    proc = subprocess.run(SSH + ["/usr/bin/tee", remote], input=data, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, timeout=60)
    if proc.returncode != 0:
        raise SystemExit("ssh tee failed for " + remote + ": " + proc.stderr.decode("utf-8", "replace")[:400])
    check = subprocess.run(SSH + ["/usr/bin/sha256sum", remote], stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=60)
    if check.returncode != 0:
        raise SystemExit("remote sha256 failed for " + remote + ": " + check.stderr.decode("utf-8", "replace")[:400])
    remote_sha = check.stdout.decode("utf-8", "replace").strip().split()[0]
    if remote_sha != local_sha:
        raise SystemExit("sha256 mismatch for " + rel)
    out["files"].append({"path": rel, "remote": remote, "bytes": len(data), "sha256": local_sha, "remote_sha256": remote_sha})
print(json.dumps(out, indent=2))
