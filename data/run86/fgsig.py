import sys, json, inspect
sys.path.insert(0, "/mnt/f/Documents/prose-fundamentals/tools")
import family_prose_gate as g
out = {}
for n in ["check_text", "document_findings", "scan_file", "rewrite"]:
    f = getattr(g, n)
    out[n] = str(inspect.signature(f))
print(json.dumps(out, indent=2))
