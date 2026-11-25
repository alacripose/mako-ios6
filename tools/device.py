"""adb and fastboot, with a refusal for every way the phone can be missing.

The workbench may not say "device" without a serial. Every read here returns the serial, the
model and the state that adb reports, and raises `Refused` with a code when adb sees nothing.
The codes are what the app and the gate read:

    device-not-enumerated   adb saw no device at all (no USB connection, or no ADB interface)
    device-unauthorized     the phone is attached and has not accepted this host's key
    device-offline          adb lists the serial but cannot talk to it
    device-unknown-model    the device answers, and it is not mako
    adb-absent              platform-tools is not in host/platform-tools

    python tools/device.py status
    python tools/device.py facts
    python tools/device.py shell "getprop ro.product.device"
"""
from __future__ import annotations

import argparse
import json
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
ADB = ROOT / "host" / "platform-tools" / "adb.exe"
FASTBOOT = ROOT / "host" / "platform-tools" / "fastboot.exe"
MODEL = "mako"
RECEIPT = ROOT / "artifacts" / "receipts" / "device-status.json"


class Refused(Exception):
    def __init__(self, code: str, detail: str) -> None:
        super().__init__(f"{code}: {detail}")
        self.code = code
        self.detail = detail

    def as_dict(self) -> dict:
        return {"code": self.code, "detail": self.detail}


def _run(tool: pathlib.Path, args: list[str], timeout: float = 20.0) -> subprocess.CompletedProcess:
    if not tool.is_file():
        raise Refused("adb-absent", f"{tool} is not installed; run tools/fetch_tools.py")
    return subprocess.run([str(tool), *args], capture_output=True, text=True,
                          timeout=timeout, errors="replace")


def devices() -> list[dict]:
    """Every serial adb lists, with its state, as adb prints it."""
    done = _run(ADB, ["devices", "-l"])
    rows = []
    for line in done.stdout.splitlines()[1:]:
        line = line.strip()
        if not line:
            continue
        head, _, rest = line.partition(" ")
        tokens = rest.split()
        # `adb devices -l` prints `serial   device product:occam model:Nexus_4 device:mako`.
        # The first token is the transport state; `device:` is the codename a port targets.
        state = tokens[0] if tokens else ""
        fields = {}
        for token in tokens[1:]:
            key, _, value = token.partition(":")
            if key and value:
                fields[key] = value
        rows.append({"serial": head, "state": state, "codename": fields.get("device", ""),
                     "model": fields.get("model", ""), "product": fields.get("product", ""),
                     "transport_id": fields.get("transport_id", "")})
    return rows


def attached(require_model: bool = True) -> dict:
    """The one attached mako, or a refusal that names why it is not here."""
    rows = devices()
    if not rows:
        raise Refused("device-not-enumerated",
                      "adb lists no device: check the cable is a data cable, USB debugging is "
                      "on, and the phone accepted this host's key")
    state = rows[0]["state"]
    if "unauthorized" in state:
        raise Refused("device-unauthorized",
                      f"{rows[0]['serial']}: accept the USB debugging prompt on the phone")
    if "offline" in state:
        raise Refused("device-offline", f"{rows[0]['serial']}: {state}")
    row = rows[0]
    if require_model:
        # adb prints the marketing name (`model:Nexus_4`) beside the codename (`device:mako`).
        # The codename is what a port names: two phones can share a display name, and the
        # model string is the ROM's to change.
        codename = row.get("codename") or ""
        if codename != MODEL:
            raise Refused("device-unknown-model",
                          f"adb reports codename {codename or 'none'} ({row.get('model') or 'no model'}), "
                          f"this workbench ports {MODEL}")
        if row.get("model") and row["model"].lower() != MODEL:
            row["model_note"] = (f"the ROM calls this {row['model']}; the codename is "
                                 f"{codename}")
    return row


def facts(serial: str) -> dict:
    """The properties the stage table reads, from the device rather than from a document."""
    keys = ("ro.product.device", "ro.product.model", "ro.build.version.release",
            "ro.build.version.sdk", "ro.board.platform", "ro.bootloader", "ro.serialno",
            "ro.debuggable", "ro.secure")
    done = _run(ADB, ["-s", serial, "shell", "getprop"])
    props = {}
    for line in done.stdout.splitlines():
        line = line.strip()
        if not line.startswith("[") or "]: [" not in line:
            continue
        key, _, value = line[1:].partition("]: [")
        props[key] = value[:-1] if value.endswith("]") else value
    return {key: props.get(key, "") for key in keys}


FASTBOOT_RECEIPT = ROOT / "artifacts" / "receipts" / "fastboot-status.json"


def fastboot_state() -> dict:
    """The bootloader, read back rather than assumed."""
    done = _run(FASTBOOT, ["devices"], timeout=15.0)
    attached_rows = [line.split("\t") for line in done.stdout.splitlines() if line.strip()]
    return {"devices": [{"serial": row[0], "mode": row[1] if len(row) > 1 else ""}
                        for row in attached_rows]}


def fastboot_vars() -> dict:
    """`fastboot getvar all`, parsed.

    Every value here came from the bootloader in this call; a missing key stays missing.
    """
    done = _run(FASTBOOT, ["getvar", "all"], timeout=30.0)
    values = {}
    for line in (done.stdout + done.stderr).splitlines():
        line = line.strip()
        if not line.startswith("(bootloader)"):
            continue
        key, _, value = line[len("(bootloader)"):].strip().partition(":")
        if key.strip():
            values[key.strip()] = value.strip()
    return values


def fastboot_status() -> dict:
    """Write what the bootloader says, so the stage table reads a receipt and not a memory."""
    report = {"schema": "mako.fastboot-status/1", "devices": [], "vars": {}, "at": None}
    try:
        report["devices"] = fastboot_state()["devices"]
        if report["devices"]:
            report["vars"] = fastboot_vars()
    except Refused as error:
        report["refusal"] = error.as_dict()
    if not report["devices"]:
        report.setdefault("refusal", {"code": "bootloader-not-in-fastboot",
                                      "detail": "no fastboot device answered"})
    report["at"] = __import__("datetime").datetime.now(
        __import__("datetime").timezone.utc).replace(microsecond=0).isoformat()
    FASTBOOT_RECEIPT.parent.mkdir(parents=True, exist_ok=True)
    FASTBOOT_RECEIPT.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    return report


def status() -> dict:
    report = {"schema": "mako.device-status/1", "model": MODEL,
              "adb": str(ADB), "devices": [], "device": None, "facts": {}, "fastboot": {}}
    try:
        report["devices"] = devices()
        row = attached()
        report["device"] = row
        report["facts"] = facts(row["serial"])
    except Refused as error:
        report["refusal"] = error.as_dict()
    try:
        report["fastboot"] = fastboot_state()
    except Refused as error:
        report["fastboot_refusal"] = error.as_dict()
    RECEIPT.parent.mkdir(parents=True, exist_ok=True)
    RECEIPT.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    return report


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="device", description=__doc__.splitlines()[0])
    parser.add_argument("command", choices=["status", "facts", "devices", "shell", "fastboot"])
    parser.add_argument("argument", nargs="?")
    args = parser.parse_args(argv)
    try:
        if args.command == "status":
            report = status()
            print(json.dumps(report, indent=2))
            return 0 if report.get("device") else 3
        if args.command == "devices":
            print(json.dumps(devices(), indent=2))
            return 0
        if args.command == "facts":
            print(json.dumps(facts(attached()["serial"]), indent=2))
            return 0
        if args.command == "shell":
            done = _run(ADB, ["-s", attached()["serial"], "shell", args.argument or "true"], 60.0)
            print(done.stdout)
            return done.returncode
        if args.command == "fastboot":
            report = fastboot_status()
            print(json.dumps(report, indent=2))
            return 0 if report.get("devices") else 2
    except Refused as error:
        print(json.dumps(error.as_dict(), indent=2))
        return 2
    return 2


if __name__ == "__main__":
    sys.exit(main())
