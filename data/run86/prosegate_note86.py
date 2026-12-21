import sys, json, pathlib, traceback
sys.path.insert(0, "/mnt/f/Documents/prose-fundamentals/tools")
import family_prose_gate as g
try:
    r = g.scan_file(pathlib.Path("/mnt/f/Documents/mako-ios6/data/probes/2026-12-21-mako-run86-bootargs-from-retrora1n.md"))
    print(json.dumps(r, indent=2, default=str))
except Exception:
    print(traceback.format_exc())
