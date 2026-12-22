import sys, json, pathlib
sys.path.insert(0, "/mnt/f/Documents/prose-fundamentals/tools")
import family_prose_gate as g
out = {}
for name, p in [("ticket", "/mnt/f/Documents/mako-ios6/tickets/T-MAKO-0006.md"), ("pr_body", "/mnt/f/Documents/mako-ios6/data/run87/pr96-body.md")]:
    r = g.scan_file(pathlib.Path(p))
    out[name] = {"findings_count": len(r[0]), "findings": r[0], "copy_strings": r[1], "strings": r[2]}
print(json.dumps(out, indent=2))
