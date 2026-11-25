"""The port stage table: what has to be true, what proves it, and what stops it.

A stage is not a mood. Each row names the artifact or device answer that proves it, the path
where that proof is read, and the refusal code used when the proof is absent. `status` reads
the proofs; a stage that has none is `refused` with a code, not `pending`.

The chain is the one the working iOS-on-Android projects use (HackiOS, ios-sweet, Scion): a
shim or UEFI loader starts Apple's XNU from the phone's own bootloader, XNU's drivers are the
port, and the user space is an iOS system image the owner supplies. For mako the generation is
iOS 6, so the kernel is the 32-bit ARMv7 XNU of that release (`xnu-2107.2.33`).

    python tools/port.py status
    python tools/port.py plan
    python tools/port.py status --record      # append a ledger row per refusal
"""
from __future__ import annotations

import argparse
import datetime
import json
import pathlib
import subprocess
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import device  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[1]
RECEIPT = ROOT / "artifacts" / "receipts" / "port-status.json"
LEDGER = ROOT / "ledger" / "ledger.jsonl"
KERNEL_SOURCE = ROOT / "sources" / "xnu"
KERNEL_BUILD = ROOT / "build" / "kernelcache.mako"
SHIM_SOURCE = ROOT / "shim"
SHIM_IMAGE = ROOT / "build" / "shim-mako.img"
IMAGES = ROOT / "images"
NEXT_STEP = ROOT / "docs" / "NEXT-STEP.md"


def now() -> str:
    return datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0).isoformat()


def newest(pattern: str) -> pathlib.Path | None:
    found = sorted(IMAGES.glob(pattern)) if IMAGES.is_dir() else []
    return found[-1] if found else None


def read_json(path: pathlib.Path) -> dict:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def stage_device() -> dict:
    report = read_json(ROOT / "artifacts" / "receipts" / "device-status.json")
    if not report:
        return {"state": "refused", "code": "device-not-measured",
                "detail": "run tools/device.py status", "evidence": []}
    if report.get("device"):
        facts = report.get("facts") or {}
        return {"state": "passed", "evidence": ["artifacts/receipts/device-status.json"],
                "detail": f"{report['device']['serial']} · Android {facts.get('ro.build.version.release', '?')} "
                          f"· {facts.get('ro.board.platform', '?')}"}
    refusal = report.get("refusal") or {}
    return {"state": "refused", "code": refusal.get("code", "device-not-enumerated"),
            "detail": refusal.get("detail", ""), "evidence": ["artifacts/receipts/device-status.json"]}


def stage_bootloader() -> dict:
    """The bootloader answers fastboot, and the record says whether it is unlocked."""
    report = read_json(ROOT / "artifacts" / "receipts" / "fastboot-status.json")
    rows = report.get("devices") or []
    if not rows:
        return {"state": "refused", "code": "bootloader-not-in-fastboot",
                "detail": "no fastboot device; boot the phone to the bootloader",
                "evidence": ["artifacts/receipts/fastboot-status.json"]}
    values = report.get("vars") or {}
    if values.get("unlocked") != "yes":
        return {"state": "refused", "code": "bootloader-locked",
                "detail": f"fastboot says unlocked={values.get('unlocked') or 'unknown'} on "
                          f"{rows[0].get('serial')}",
                "evidence": ["artifacts/receipts/fastboot-status.json"]}
    return {"state": "passed", "evidence": ["artifacts/receipts/fastboot-status.json"],
            "detail": f"{values.get('product') or 'mako'} · {values.get('variant') or 'mako'} · "
                      f"bootloader {values.get('version-bootloader') or '?'} · unlocked"}


def stage_shim() -> dict:
    if SHIM_IMAGE.is_file():
        return {"state": "passed", "evidence": [str(SHIM_IMAGE.relative_to(ROOT))],
                "detail": f"{SHIM_IMAGE.stat().st_size} bytes"}
    if SHIM_SOURCE.is_dir() and any(SHIM_SOURCE.iterdir()):
        return {"state": "blocked", "code": "shim-not-built",
                "detail": "shim sources are present and no image is built",
                "evidence": ["shim/"]}
    return {"state": "refused", "code": "shim-source-absent",
            "detail": "no loader source: an ARMv7 image that builds an Apple device tree for "
                      "mako and jumps into XNU", "evidence": []}


def stage_kernel() -> dict:
    """Is there an XNU this phone can run? The tree answers, not a document.

    Apple published no iOS ARM kernel source for the iOS 6 generation: the tarballs of that
    release (xnu-2050.x) carry osfmk/i386 and osfmk/x86_64 and no osfmk/arm. The projects that
    boot iOS on Android phones use xnu-8796 or newer, whose osfmk/arm64 needs a 64-bit CPU;
    mako is 32-bit ARMv7.
    """
    if KERNEL_BUILD.is_file():
        return {"state": "passed", "evidence": [str(KERNEL_BUILD.relative_to(ROOT))],
                "detail": f"{KERNEL_BUILD.stat().st_size} bytes"}
    sources = ROOT / "sources"
    # The ARMv7 tree that exists is a fork (HTC-Leo-Revival-Project/xnu, the HD2 port). Its
    # osfmk/arm is the part Apple never published for this generation, so the search is for the
    # arm directory rather than for Apple's tag name.
    trees = []
    if sources.is_dir():
        for candidate in sorted(sources.glob("**/osfmk")):
            if candidate.is_dir() and candidate.parent not in trees:
                trees.append(candidate.parent)
    for tree in trees:
        arm = (tree / "osfmk" / "arm").is_dir()
        arm64 = (tree / "osfmk" / "arm64").is_dir()
        x86 = (tree / "osfmk" / "i386").is_dir()
        if x86 and not (arm or arm64):
            return {"state": "refused", "code": "kernel-source-x86-only",
                    "detail": f"{tree.name}: osfmk carries i386 and x86_64 only; Apple published no "
                              "iOS ARM kernel source for this generation",
                    "evidence": [str(tree.relative_to(ROOT))]}
        if arm64 and not arm:
            return {"state": "refused", "code": "kernel-source-arm64-only",
                    "detail": f"{tree.name}: arm64 only, and mako is 32-bit ARMv7",
                    "evidence": [str(tree.relative_to(ROOT))]}
        boards = sorted(p.name for p in (tree / "pexpert" / "arm").glob("pe_*.c"))
        return {"state": "blocked", "code": "kernel-not-built",
                "detail": f"{tree.name}: ARMv7 sources with {len(boards)} board files "
                          f"({', '.join(boards[:4])}…); no mako kernelcache is built",
                "evidence": [str(tree.relative_to(ROOT))]}
    return {"state": "refused", "code": "kernel-source-absent",
            "detail": "no XNU source is vendored in sources/", "evidence": []}


def stage_userspace() -> dict:
    image = newest("*.ipsw")
    if image is None:
        return {"state": "refused", "code": "ipsw-absent",
                "detail": "no iOS 6 system image in images/; the owner supplies one",
                "evidence": []}
    return {"state": "blocked", "code": "userspace-unmeasured",
            "detail": f"{image.name} is present; its BuildManifest has not been read for an "
                      "ARMv7 iOS 6 device", "evidence": [str(image.relative_to(ROOT))]}


def stage_boot() -> dict:
    receipt = ROOT / "artifacts" / "receipts" / "boot.json"
    report = read_json(receipt)
    if report.get("booted"):
        return {"state": "passed", "evidence": [str(receipt.relative_to(ROOT))],
                "detail": report.get("detail", "")}
    return {"state": "pending", "code": "boot-not-attempted",
            "detail": "a boot needs the shim, the kernel and a system image first",
            "evidence": []}


STAGES = (
    ("device", "the phone answers adb as mako", stage_device),
    ("bootloader", "the bootloader is unlocked and reachable", stage_bootloader),
    ("shim", "an ARMv7 loader starts XNU on mako", stage_shim),
    ("kernel", "XNU 2107 (iOS 6) builds for mako", stage_kernel),
    ("userspace", "an iOS 6 system image is staged and read", stage_userspace),
    ("boot", "the chain reaches SpringBoard", stage_boot),
)


def status() -> dict:
    rows = []
    for key, title, read in STAGES:
        row = {"stage": key, "title": title}
        row.update(read())
        rows.append(row)
    report = {"schema": "mako.port-status/1", "at": now(), "device": device.MODEL,
              "stages": rows,
              "next": next(row["stage"] for row in rows if row["state"] != "passed")}
    RECEIPT.parent.mkdir(parents=True, exist_ok=True)
    RECEIPT.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    return report


def record(report: dict) -> int:
    """One ledger row per stage that is refused, with the file that shows it."""
    LEDGER.parent.mkdir(parents=True, exist_ok=True)
    written = 0
    with LEDGER.open("a", encoding="utf-8", newline="\n") as handle:
        for row in report["stages"]:
            if row["state"] != "refused":
                continue
            handle.write(json.dumps({
                "at": now(), "command": f"python tools/port.py status [{row['stage']}]",
                "result": "fail", "observed": f"{row['code']}: {row.get('detail', '')}",
                "artifacts": ["artifacts/receipts/port-status.json"] + row.get("evidence", [])},
                sort_keys=True) + "\n")
            written += 1
    return written


def plan(report: dict) -> str:
    lines = ["# The next step", "",
             f"Written by `python tools/port.py plan` from `port-status.json`.", "",
             "| stage | state | code | what proves it |", "|---|---|---|---|"]
    for row in report["stages"]:
        lines.append(f"| {row['stage']} | {row['state']} | {row.get('code', '')} | "
                     f"{row.get('detail', '')} |")
    lines += ["", "## What has to be supplied", ""]
    for row in report["stages"]:
        if row["state"] == "passed":
            continue
        lines.append(f"- **{row['stage']}** — {row.get('detail') or row.get('code')}")
    lines.append("")
    text = "\n".join(lines)
    NEXT_STEP.parent.mkdir(parents=True, exist_ok=True)
    NEXT_STEP.write_text(text, encoding="utf-8")
    return text


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="port", description=__doc__.splitlines()[0])
    parser.add_argument("command", choices=["status", "plan"])
    parser.add_argument("--record", action="store_true")
    args = parser.parse_args(argv)
    report = status()
    if args.command == "plan":
        print(plan(report))
        return 0
    print(json.dumps(report, indent=2))
    if args.record:
        print(f"recorded {record(report)} refusal row(s) in ledger/ledger.jsonl")
    return 0 if all(row["state"] == "passed" for row in report["stages"]) else 3


if __name__ == "__main__":
    sys.exit(main())
