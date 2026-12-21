import sys, json, pathlib
sys.path.insert(0, "/mnt/f/Documents/prose-fundamentals/tools")
import family_prose_gate as g
r = g.scan_file(pathlib.Path("/mnt/f/Documents/mako-ios6/data/probes/2026-12-21-mako-run86-bootargs-from-retrora1n.md"))
kinds = {}
for item in r:
    k = item[1].split(" ")[0]
    kinds[k] = kinds.get(k, 0) + 1
print(json.dumps({"findings": len(r), "kinds": kinds}))
