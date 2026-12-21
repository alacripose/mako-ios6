import json, os, pathlib, shutil, subprocess
out = {"os": os.uname().sysname + " " + os.uname().release, "cwd": os.getcwd(), "home": os.environ.get("HOME"), "user": os.environ.get("USER"), "path": os.environ.get("PATH", "")[:1000]}
out["which"] = {name: shutil.which(name) for name in ("git", "gh", "git.exe", "gh.exe", "python3", "node")}
out["bins"] = {p: os.path.exists(p) for p in ("/mnt/c/Program Files/GitHub CLI/gh.exe", "/mnt/c/Program Files/Git/cmd/git.exe", "/mnt/f/Documents/mako-ios6/.git/config")}
out["home_files"] = [str(p) for p in (pathlib.Path(os.environ.get("HOME", "/nonexistent"))).glob(".git*")]
out["env_names"] = sorted(k for k in os.environ if any(s in k.upper() for s in ("GIT", "GH", "TOKEN", "KEY", "PROXY", "SSL")))
for p in ("/mnt/c/Program Files/GitHub CLI/gh.exe", "/mnt/c/Program Files/Git/cmd/git.exe"):
    if os.path.exists(p):
        r = subprocess.run([p, "--version"], stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=30)
        out[p + " version"] = r.stdout.decode("utf-8", "replace").splitlines()[:1]
gh = "/mnt/c/Program Files/GitHub CLI/gh.exe"
if os.path.exists(gh):
    r = subprocess.run([gh, "auth", "status"], stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=30, env={**os.environ, "USERPROFILE": "/mnt/c/Users/ala", "HOME": "/mnt/c/Users/ala"})
    out["gh_status"] = {"exit": r.returncode, "stdout": r.stdout.decode("utf-8", "replace"), "stderr": r.stderr.decode("utf-8", "replace")[:1000]}
print(json.dumps(out, indent=2))
