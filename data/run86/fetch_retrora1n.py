#!/usr/bin/env python3
"""Fetch epf78tv/retrora1n into sources/retrora1n, pinned to one commit, through the door script route."""
from __future__ import annotations

import json
import pathlib
import subprocess
import sys

ROOT = pathlib.Path("/mnt/f/Documents/mako-ios6")
TARGET = ROOT / "sources" / "retrora1n"
URL = "https://github.com/epf78tv/retrora1n.git"
PIN = "16c4b373ed5a9cd04f36d02b76635621896b82d4"


def run(args, cwd=None, timeout=180):
    proc = subprocess.run(args, cwd=cwd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=timeout)
    return {
        "args": args,
        "cwd": str(cwd) if cwd else None,
        "exit": proc.returncode,
        "stdout": proc.stdout.decode("utf-8", "replace"),
        "stderr": proc.stderr.decode("utf-8", "replace"),
    }


def main():
    out = {"schema": "mako.retrora1n-fetch/1", "target": str(TARGET), "url": URL, "pin": PIN}
    TARGET.parent.mkdir(parents=True, exist_ok=True)
    steps = []
    if (TARGET / ".git").is_dir():
        steps.append(run(["git", "-C", str(TARGET), "fetch", "origin", PIN]))
    else:
        steps.append(run(["git", "clone", "--no-checkout", URL, str(TARGET)]))
    steps.append(run(["git", "-C", str(TARGET), "checkout", "--detach", PIN]))
    head = run(["git", "-C", str(TARGET), "rev-parse", "HEAD"])
    origin = run(["git", "-C", str(TARGET), "remote", "get-url", "origin"])
    show = run(["git", "-C", str(TARGET), "show", "-s", "--format=%H%n%ci%n%an <%ae>%n%s", "HEAD"])
    files = run(["git", "-C", str(TARGET), "ls-files"])
    status = run(["git", "-C", str(TARGET), "status", "--porcelain"])
    out["steps"] = steps
    out["head"] = head["stdout"].strip()
    out["origin"] = origin["stdout"].strip()
    out["show"] = show["stdout"].strip()
    out["files_count"] = len([x for x in files["stdout"].splitlines() if x.strip()])
    out["files"] = files["stdout"].splitlines()
    out["clean"] = status["stdout"].strip() == ""
    out["held"] = out["head"] == PIN and out["clean"]
    print(json.dumps(out, indent=2))
    return 0 if out["held"] else 1


if __name__ == "__main__":
    sys.exit(main())
