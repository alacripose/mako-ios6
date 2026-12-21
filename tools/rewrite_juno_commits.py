#!/usr/bin/env python3
"""Rewrite only run 81 and run 82 commits on the mako feature branch to Juno identity.

Preserves every tree and message exactly. Does not touch main, HEAD, the index or the worktree.
Run through the devkit script route with T-MAKO-0001.
"""
from __future__ import annotations

import hashlib
import json
import pathlib
import shutil
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
GIT = shutil.which("git") or "/usr/bin/git"
BRANCH = "feat/T-MAKO-0001-mako-board"
OLD1 = "7a49fd44e75846b51e324cebba578aa0c1d68c95"
OLD2 = "ddae092fe4c4b1db820979254c84abcff7a69bd4"
BASE_PARENT = "ec08078654f70b5964d89276667d1cecf714ac6e"
NAME = "Juno"
EMAIL = "juno@family"
TREE1 = "768aa117ffc71e913ea0f16a20297d5be18dbbae"
TREE2 = "3bd0edbe3aba2307dd33e9858133f7999e5f53af"


def git(args: list[str], data: bytes | None = None, check: bool = True) -> subprocess.CompletedProcess:
    proc = subprocess.run([GIT, "-C", str(ROOT), *args], input=data, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if check and proc.returncode != 0:
        raise RuntimeError(f"git {' '.join(args)} failed: {proc.stderr.decode('utf-8', 'replace')}")
    return proc


def parse_raw(raw: bytes) -> tuple[list[bytes], bytes]:
    if b"\n\n" not in raw:
        raise RuntimeError("commit object has no header/body separator")
    head, body = raw.split(b"\n\n", 1)
    return head.split(b"\n"), body


def rewrite(old: str, old_parent: str, new_parent: str, expected_tree: str) -> tuple[str, dict]:
    raw = git(["cat-file", "commit", old]).stdout
    headers, body = parse_raw(raw)
    fields = {}
    for line in headers:
        key = line.split(b" ", 1)[0].decode("ascii", "replace")
        fields.setdefault(key, []).append(line)
    tree = fields["tree"][0].split(b" ", 1)[1].decode("ascii")
    if tree != expected_tree:
        raise RuntimeError(f"tree mismatch for {old}: {tree} != {expected_tree}")
    actual_old_parent = fields["parent"][0].split(b" ", 1)[1].decode("ascii")
    if actual_old_parent != old_parent:
        raise RuntimeError(f"parent mismatch for {old}: {actual_old_parent} != {old_parent}")
    author_old = fields["author"][0].decode("ascii")
    committer_old = fields["committer"][0].decode("ascii")
    author_ts = author_old.rsplit(" ", 2)[1:]
    committer_ts = committer_old.rsplit(" ", 2)[1:]
    new_headers = []
    for line in headers:
        if line.startswith(b"parent "):
            line = f"parent {new_parent}".encode("ascii")
        elif line.startswith(b"author "):
            line = f"author {NAME} <{EMAIL}> " + " ".join(author_ts)
            line = line.encode("ascii")
        elif line.startswith(b"committer "):
            line = f"committer {NAME} <{EMAIL}> " + " ".join(committer_ts)
            line = line.encode("ascii")
        new_headers.append(line)
    new_raw = b"\n".join(new_headers) + b"\n\n" + body
    new_hash = git(["hash-object", "-t", "commit", "-w", "--stdin"], data=new_raw).stdout.decode().strip()
    verify_raw = git(["cat-file", "commit", new_hash]).stdout
    vheaders, vbody = parse_raw(verify_raw)
    vfields = {}
    for line in vheaders:
        vfields.setdefault(line.split(b" ", 1)[0].decode(), []).append(line)
    return new_hash, {
        "old": old,
        "new": new_hash,
        "tree": tree,
        "parent": vfields["parent"][0].split(b" ", 1)[1].decode("ascii"),
        "author_old": author_old,
        "committer_old": committer_old,
        "author_new": vfields["author"][0].decode("ascii"),
        "committer_new": vfields["committer"][0].decode("ascii"),
        "message_old_sha256": hashlib.sha256(parse_raw(raw)[1]).hexdigest(),
        "message_new_sha256": hashlib.sha256(vbody).hexdigest(),
        "message": vbody.decode("utf-8", "replace"),
    }


def main() -> int:
    branch = git(["rev-parse", "--abbrev-ref", "HEAD"]).stdout.decode().strip()
    head = git(["rev-parse", "HEAD"]).stdout.decode().strip()
    if branch != BRANCH:
        raise RuntimeError(f"current branch is {branch}, not {BRANCH}")
    if head != OLD2:
        raise RuntimeError(f"HEAD is {head}, not {OLD2}; refusing to rewrite")
    main_head = git(["rev-parse", "refs/heads/main"], check=False).stdout.decode().strip()
    new1, info1 = rewrite(OLD1, BASE_PARENT, BASE_PARENT, TREE1)
    new2, info2 = rewrite(OLD2, OLD1, new1, TREE2)
    if info1["message_old_sha256"] != info1["message_new_sha256"] or info2["message_old_sha256"] != info2["message_new_sha256"]:
        raise RuntimeError("message digest changed")
    updated = git(["update-ref", f"refs/heads/{BRANCH}", new2, OLD2])
    after_branch = git(["rev-parse", f"refs/heads/{BRANCH}"]).stdout.decode().strip()
    after_head = git(["rev-parse", "HEAD"]).stdout.decode().strip()
    after_main = git(["rev-parse", "refs/heads/main"], check=False).stdout.decode().strip()
    status = git(["status", "--short"]).stdout.decode("utf-8", "replace")
    result = {
        "schema": "mako.commit-rewrite/1",
        "branch": BRANCH,
        "head_before": head,
        "head_after": after_head,
        "branch_tip_after": after_branch,
        "main_before": main_head,
        "main_after": after_main,
        "main_untouched": main_head == after_main,
        "commits": [info1, info2],
        "status_short_after": status,
    }
    print(json.dumps(result, indent=2))
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as exc:
        print(json.dumps({"held": False, "error": str(exc)}, indent=2))
        sys.exit(1)
