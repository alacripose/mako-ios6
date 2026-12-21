#!/usr/bin/env python3
"""Push run 85 commit 05c2710 on feat/T-MAKO-0001-mako-board with an exact lease."""
from __future__ import annotations

import base64
import json
import os
import pathlib
import shutil
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
GIT = shutil.which("git") or "/usr/bin/git"
BRANCH = "feat/T-MAKO-0001-mako-board"
REF = f"refs/heads/{BRANCH}"
REMOTE = "origin"
EXPECTED = "3781645c4ba75beabd1916a64b8a0670e9b89758"
LOCAL_EXPECTED = "05c27107d198183956bf3bcda6528bb3fbc63da4"


def gh_token() -> str:
    gh = shutil.which("gh.exe") or shutil.which("gh")
    if not gh:
        raise RuntimeError("GitHub CLI not found")
    env = os.environ.copy()
    env["HOME"] = env.get("HOME") or "/mnt/c/Users/ala"
    env.setdefault("USERPROFILE", "/mnt/c/Users/ala")
    proc = subprocess.run([gh, "auth", "token"], stdout=subprocess.PIPE, stderr=subprocess.PIPE, env=env, timeout=60)
    if proc.returncode != 0:
        raise RuntimeError("gh auth token failed: " + proc.stderr.decode("utf-8", "replace")[:300])
    token = proc.stdout.decode("utf-8", "replace").strip()
    if not token:
        raise RuntimeError("gh auth token returned empty")
    return token


def git(args: list[str], token: str | None = None) -> dict:
    env = os.environ.copy()
    env["GIT_TERMINAL_PROMPT"] = "0"
    if token:
        auth = base64.b64encode(("x-access-token:" + token).encode()).decode()
        env["GIT_CONFIG_COUNT"] = "1"
        env["GIT_CONFIG_KEY_0"] = "http.https://github.com/.extraheader"
        env["GIT_CONFIG_VALUE_0"] = "AUTHORIZATION: basic " + auth
    proc = subprocess.run([GIT, "-C", str(ROOT), *args], stdout=subprocess.PIPE, stderr=subprocess.PIPE, env=env, timeout=120)
    return {
        "args": args,
        "exit": proc.returncode,
        "stdout": proc.stdout.decode("utf-8", "replace"),
        "stderr": proc.stderr.decode("utf-8", "replace"),
    }


def remote_tip() -> str:
    out = git(["ls-remote", REMOTE, REF])
    if out["exit"] != 0:
        raise RuntimeError(f"ls-remote failed: {out['stderr']}")
    line = out["stdout"].strip().splitlines()[0]
    return line.split()[0]


def main() -> int:
    head = git(["rev-parse", REF])
    branch_before = head["stdout"].strip()
    if branch_before != LOCAL_EXPECTED:
        print(json.dumps({"held": False, "refusal": "local-tip-mismatch", "expected": LOCAL_EXPECTED, "actual": branch_before}, indent=2))
        return 1
    tip_before = remote_tip()
    if tip_before != EXPECTED:
        print(json.dumps({"held": False, "refusal": "remote-tip-mismatch", "expected": EXPECTED, "actual": tip_before}, indent=2))
        return 1
    push = git([
        "push",
        f"--force-with-lease={REF}:{EXPECTED}",
        REMOTE,
        f"{REF}:{REF}",
    ], token=gh_token())
    tip_after = remote_tip()
    result = {
        "schema": "mako.leased-push/1",
        "held": push["exit"] == 0 and tip_after == LOCAL_EXPECTED,
        "branch": BRANCH,
        "remote": REMOTE,
        "expected_remote_tip": EXPECTED,
        "expected_local_tip": LOCAL_EXPECTED,
        "remote_tip_before": tip_before,
        "local_tip": branch_before,
        "lease": f"{REF}:{EXPECTED}",
        "push_exit": push["exit"],
        "push_stdout": push["stdout"],
        "push_stderr": push["stderr"],
        "remote_tip_after": tip_after,
        "ref": REF,
    }
    print(json.dumps(result, indent=2))
    return 0 if result["held"] else 1


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as exc:
        print(json.dumps({"held": False, "error": str(exc)}, indent=2))
        sys.exit(1)
