import json, subprocess
out = {}
for label, argv in [
    ("gh", ["/mnt/c/Program Files/GitHub CLI/gh.exe", "--version"]),
    ("node", ["/mnt/c/Users/ala/AppData/Local/hermes/node/node.exe", "--version"]),
    ("bun", ["/mnt/c/Users/ala/AppData/Local/Programs/@codebufffreebuff-desktop/resources/bun/bun.exe", "--version"]),
]:
    try:
        p = subprocess.run(argv, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=20)
        out[label] = {"exit": p.returncode, "stdout": p.stdout.decode("utf-8", "replace")[:200], "stderr": p.stderr.decode("utf-8", "replace")[:200]}
    except Exception as e:
        out[label] = {"error": type(e).__name__ + ": " + str(e)}
print(json.dumps(out, indent=2))
