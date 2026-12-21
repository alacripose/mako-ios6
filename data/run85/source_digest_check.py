import pathlib, sys
sys.path.insert(0, "F:/Documents/mako-ios6/tools")
from blake3_pure import blake3

def source_digest(root):
    rows = []
    for path in pathlib.Path(root).iterdir():
        if path.suffix != ".rs":
            continue
        rows.append((path.name, "blake3:" + blake3(path.read_bytes()).hex()))
    rows.sort()
    canonical = "\n".join(f"{name}\x1f{digest}" for name, digest in rows)
    return "blake3:" + blake3(canonical.encode()).hex(), len(rows)

for root in sys.argv[1:]:
    d, n = source_digest(root)
    print(root, n, d)
