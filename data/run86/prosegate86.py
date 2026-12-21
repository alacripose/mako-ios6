import sys, json
sys.path.insert(0, "/mnt/f/Documents/prose-fundamentals/tools")
import family_prose_gate as g
print(json.dumps([n for n in dir(g) if not n.startswith("_")]))
