import json, subprocess
def g(*a):
    p = subprocess.run(["git", "-C", "/mnt/f/Documents/mako-ios6"] + list(a), stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    return {"rc": p.returncode, "out": p.stdout.strip(), "err": p.stderr.strip()}
o = {}
o["before"] = g("rev-parse", "--abbrev-ref", "HEAD")
o["checkout"] = g("checkout", "-b", "feat/T-MAKO-0003-mako-boot-packet", "origin/main")
o["head"] = g("rev-parse", "HEAD", "origin/main")
o["branch"] = g("rev-parse", "--abbrev-ref", "HEAD")
print(json.dumps(o))
