import pathlib
root = pathlib.Path("/mnt/f/Documents/mako-ios6/sources/xnu-hd2/xnu")
print("=== README ===")
print((root / "README").read_text(errors="replace"))
print("=== Makefile ===")
print((root / "Makefile").read_text(errors="replace")[:4000])
print("=== xnu-build ===")
p = root / "xnu-build"
print(list(p.iterdir()) if p.exists() else "absent")
