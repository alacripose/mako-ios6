import json, pathlib, sys
out = {"python": sys.version.split()[0]}
try:
    import ssl
    out["ssl"] = ssl.OPENSSL_VERSION
except Exception as e:
    out["ssl_error"] = str(e)
try:
    import cryptography
    out["cryptography"] = cryptography.__version__
except Exception as e:
    out["cryptography_error"] = str(e)
p = pathlib.Path("/mnt/f/Documents/systems_orchestration_manager/orchestration-devkit/roster.json")
out["roster_exists"] = p.exists()
if p.exists():
    data = json.loads(p.read_text(encoding="utf-8"))
    out["juno"] = [m for m in data.get("members", []) if str(m.get("key", "")).lower() == "juno"]
print(json.dumps(out, indent=2))
