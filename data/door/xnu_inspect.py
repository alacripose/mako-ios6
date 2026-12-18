import pathlib, json
root = pathlib.Path("/mnt/f/Documents/mako-ios6/sources/xnu-hd2/xnu")
print("README", (root / "README").read_text(errors="replace")[:1200] if (root / "README").exists() else "absent")
print("gitignore", (root / ".gitignore").read_text(errors="replace") if (root / ".gitignore").exists() else "absent")
for d in ["tools", "SETUP", "makedefs", "config", "buildscripts", "xnu-build", "osfmk/arm", "pexpert/arm"]:
    p = root / d
    print("DIR", d, p.exists(), sorted(x.name for x in p.iterdir())[:40] if p.exists() and p.is_dir() else "")
hits = []
for p in root.rglob("*"):
    n = p.name.lower()
    if any(k in n for k in ["mig", "gen", "machine", "kernelversion", "config.h", "vers.c"]) and p.is_file():
        hits.append(str(p.relative_to(root)))
print("HITS", hits[:120])
for path in ["osfmk/mach/mach_types.h", "osfmk/mach/mach_interface.h", "bsd/sys/param.h", "bsd/machine/param.h", "osfmk/machine/cpu_data.h", "pexpert/arm/pe_apq8064_mako.h", "makedefs/MakeInc.cmd", "makedefs/MakeInc.def", "SETUP/config/config.h", "config/MasterVersion", "libkern/libkern/version.h"]:
    q = root / path
    print("CHECK", path, q.exists(), q.stat().st_size if q.exists() else 0)
