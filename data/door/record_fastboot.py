import json, pathlib, datetime
root = pathlib.Path(__file__).resolve().parents[2]
dev = []
for line in (root / "data/door/fastboot-devices.out").read_text().splitlines():
    if line.strip():
        parts = line.split("\t")
        dev.append({"serial": parts[0].strip(), "mode": parts[1].strip() if len(parts) > 1 else ""})
vars = {}
for line in (root / "data/door/fastboot-live.out").read_text(errors="replace").splitlines():
    line = line.strip()
    if line.startswith("(bootloader)"):
        k, _, v = line[len("(bootloader)"):].strip().partition(":")
        vars[k.strip()] = v.strip()
report = {"schema": "mako.fastboot-status/1", "devices": dev, "vars": vars, "at": datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0).isoformat()}
(root / "artifacts/receipts/fastboot-status.json").write_text(json.dumps(report, indent=2) + "\n")
print(json.dumps({"devices": dev, "unlocked": vars.get("unlocked"), "bootloader": vars.get("version-bootloader"), "keys": len(vars)}))
