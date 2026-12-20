"""Run the family prose rewrite path from prose-fundamentals on one project file.

    python tools/prose_write.py data/probes/<note>.md

The family rule set stays in prose-fundamentals. This wrapper imports that gate module and
calls its rewrite path, then writes only when the substitutions change the text.
"""
from __future__ import annotations

import base64
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
FAMILY = (pathlib.Path("/mnt/f/Documents/prose-fundamentals/tools") if pathlib.Path("/mnt/f").exists() else pathlib.Path("F:/Documents/prose-fundamentals/tools"))


def main(argv: list[str] | None = None) -> int:
    args = list(sys.argv[1:] if argv is None else argv)
    if len(args) == 2 and args[0] == "--string":
        sys.path.insert(0, str(FAMILY))
        import family_prose_gate  # noqa: PLC0415
        text = base64.b64decode(args[1]).decode("utf-8")
        result = family_prose_gate.rewrite(text)
        print(json.dumps({"held": True, "changed": result["changed"], "text": result["after"]}))
        return 0
    if len(args) != 1:
        print(json.dumps({"held": False, "refusal": "prose-write-usage: one file path or --string"}))
        return 2
    target = (ROOT / args[0]).resolve()
    if ROOT not in target.parents:
        print(json.dumps({"held": False, "refusal": "prose-write-outside-repository"}))
        return 2
    sys.path.insert(0, str(FAMILY))
    import family_prose_gate  # noqa: PLC0415
    with target.open("r", encoding="utf-8", newline="") as handle:
        before = handle.read()
    result = family_prose_gate.rewrite(before)
    if result["changed"]:
        with target.open("w", encoding="utf-8", newline="") as handle:
            handle.write(result["after"])
    print(json.dumps({"held": True, "path": args[0], "changed": result["changed"],
                      "before_bytes": len(before.encode("utf-8")),
                      "after_bytes": len(result["after"].encode("utf-8"))}))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
