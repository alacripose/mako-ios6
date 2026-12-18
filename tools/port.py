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
import plistlib
import struct
import subprocess
import sys
import zipfile

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import device  # noqa: E402
from blake3_pure import blake3  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[1]
RECEIPT = ROOT / "artifacts" / "receipts" / "port-status.json"
LEDGER = ROOT / "ledger" / "ledger.jsonl"
KERNEL_SOURCE = ROOT / "sources" / "xnu"
KERNEL_BUILD = ROOT / "build" / "kernelcache.mako"
SHIM_SOURCE = ROOT / "shim"
SHIM_IMAGE = ROOT / "build" / "shim-mako.img"
IMAGES = ROOT / "images"
NEXT_STEP = ROOT / "docs" / "NEXT-STEP.md"
IPSW_RECEIPT = ROOT / "artifacts" / "receipts" / "ipsw-status.json"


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
        release = facts.get("ro.build.version.release")
        platform = facts.get("ro.board.platform") or "mako"
        version = f"Android {release}" if release else "Android route answered"
        return {"state": "passed", "evidence": ["artifacts/receipts/device-status.json"],
                "detail": f"{report['device']['serial']} · {version} · {platform}"}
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
                          f"({', '.join(boards[:4])}…); no mako kernelcache is built; "
                          "xnu-hd2 is source only and its generated XNU headers are absent; "
                          "Debian 192.168.0.15 has clang-19 and lld-19, but ld64.lld rejects "
                          "-arch armv7 (cctools-port ld64 supplies the 32-bit ARMv7 Mach-O linker)",
                "evidence": [str(tree.relative_to(ROOT))]}
    return {"state": "refused", "code": "kernel-source-absent",
            "detail": "no XNU source is vendored in sources/", "evidence": []}


def jsonable(value):
    if isinstance(value, bytes):
        return value.hex()
    if isinstance(value, dict):
        return {str(key): jsonable(item) for key, item in value.items()}
    if isinstance(value, (list, tuple)):
        return [jsonable(item) for item in value]
    if isinstance(value, (str, int, float, bool)) or value is None:
        return value
    return str(value)


def read_ipsw(image: pathlib.Path) -> dict:
    report = {"schema": "mako.ipsw-status/1", "at": now(),
              "image": str(image.relative_to(ROOT)), "bytes": image.stat().st_size,
              "state": "blocked", "code": "userspace-unmeasured", "detail": ""}
    try:
        with zipfile.ZipFile(image) as archive:
            names = archive.namelist()
            report["zip_entries"] = len(names)
            manifest_name = next((name for name in names if name == "BuildManifest.plist"
                                  or name.endswith("/BuildManifest.plist")), None)
            if manifest_name is None:
                report.update({"state": "refused", "code": "ipsw-buildmanifest-absent",
                               "detail": "the archive has no BuildManifest.plist"})
                return report
            raw = archive.read(manifest_name)
            report["build_manifest"] = {"entry": manifest_name, "bytes": len(raw),
                                        "digest": "blake3:" + blake3(raw).hexdigest()}
            manifest = plistlib.loads(raw)
            report["top_level_keys"] = sorted(str(key) for key in manifest.keys())
            product_version = str(manifest.get("ProductVersion") or "")
            build_version = str(manifest.get("ProductBuildVersion") or "")
            supported = [str(item) for item in (manifest.get("SupportedProductTypes") or [])]
            identities = []
            for row in manifest.get("BuildIdentities") or []:
                info = row.get("Info") or {}
                entries = row.get("Manifest") or {}
                kernel = {}
                for key, value in entries.items():
                    value = value or {}
                    entry_info = value.get("Info") or {}
                    path = str(entry_info.get("Path") or "")
                    if "kernelcache" in str(key).lower() or "kernelcache" in path.lower():
                        kernel[str(key)] = {"path": path, "digest": jsonable(value.get("Digest"))}
                identities.append({
                    "info": {key: jsonable(info.get(key)) for key in
                             ("DeviceClass", "Variant", "RestoreBehavior", "BuildNumber", "BuildTrain",
                              "ApBoardID", "ApChipID", "ProductType", "OSVersion") if key in info},
                    "manifest_keys": sorted(entries.keys()),
                    "kernelcache": kernel,
                })
            report["manifest"] = {"product_version": product_version,
                                  "product_build_version": build_version,
                                  "supported_product_types": supported,
                                  "identities": identities}
            report["kernelcache_entries"] = [name for name in names if "kernelcache" in name.lower()][:10]
            architecture = None
            if report["kernelcache_entries"]:
                kernel_name = report["kernelcache_entries"][0]
                macho_magics = ((b"\xfe\xed\xfa\xce", ">"), (b"\xfe\xed\xfa\xcf", ">"),
                                (b"\xce\xfa\xed\xfe", "<"), (b"\xcf\xfa\xed\xfe", "<"))
                found = None
                with archive.open(kernel_name) as kernel_file:
                    head = kernel_file.read(262144)
                for magic, endian in macho_magics:
                    offset = head.find(magic)
                    if offset >= 0:
                        cputype, cpusubtype = struct.unpack(endian + "II",
                                                            head[offset + 4:offset + 12])
                        arch = ("ARMv7s" if cputype == 12 and cpusubtype == 11 else
                                "ARMv7" if cputype == 12 and cpusubtype in (9, 10, 12) else
                                f"cputype={cputype} cpusubtype={cpusubtype}")
                        found = {"offset": offset, "magic_hex": magic.hex(),
                                 "cputype": cputype, "cpusubtype": cpusubtype, "arch": arch}
                        architecture = arch
                        break
                report["kernelcache_head"] = {"entry": kernel_name,
                                              "magic_hex": head[:4].hex(),
                                              "magic_ascii": head[:4].decode("latin1"),
                                              "prefix_hex": head[:160].hex(),
                                              "mach_header": found,
                                              "arch": architecture or "unparsed"}
            product = supported[0] if len(supported) == 1 else ""
            cpu_map = {
                "iPhone4,1": ("armv7", "Apple A5, 32-bit ARMv7 Cortex-A9 class"),
                "iPhone5,2": ("armv7s", "Apple A6, 32-bit ARMv7s"),
            }
            cpu_isa, cpu_detail = cpu_map.get(product, ("unknown", "unrecognized Apple product"))
            report["cpu_class"] = {"product": product, "isa": cpu_isa, "detail": cpu_detail}
            checks = {
                "ios6": product_version.startswith("6."),
                "armv7_product": cpu_isa == "armv7",
                "single_product": bool(product),
                "build_version": bool(build_version),
                "kernelcache": bool(report["kernelcache_entries"]),
            }
            report["checks"] = checks
            manifest_note = ("BuildManifest has no architecture key; the kernelcache is "
                             "IMG3-wrapped ('3gmI') and its first 256 KiB is not a raw Mach-O header")
            if product == "iPhone4,1":
                report["architecture_note"] = (
                    manifest_note + "; iPhone4,1 is Apple A5, 32-bit ARMv7 Cortex-A9 class, "
                    "matching mako's ARMv7-A Krait CPU class")
            elif product == "iPhone5,2":
                report["architecture_note"] = (
                    manifest_note + "; iPhone5,2 is Apple A6, 32-bit ARMv7s, the wrong CPU class "
                    "for mako's ARMv7-A Krait")
            else:
                report["architecture_note"] = manifest_note + "; cpu class is not established by the manifest"
            if all(checks.values()):
                report.update({"state": "passed", "code": "userspace-staged",
                               "detail": (f"{image.name}: iOS {product_version} ({build_version}), "
                                          f"product {product}, {cpu_detail}, BuildManifest read "
                                          f"with {len(identities)} identities and "
                                          f"{len(report['kernelcache_entries'])} kernelcache entries; "
                                          "architecture not in manifest")})
            else:
                if not checks["armv7_product"] and product:
                    detail = (f"{product} is {cpu_isa} ({cpu_detail}), not the ARMv7-A CPU class "
                              "of mako (Krait); expected an iPhone4,1 ARMv7 restore image")
                else:
                    failed = [key for key, ok in checks.items() if not ok]
                    detail = f"BuildManifest/IPSW checks failed: {', '.join(failed)}"
                report.update({"state": "refused", "code": "ipsw-not-armv7-ios6", "detail": detail})
    except (OSError, zipfile.BadZipFile, plistlib.InvalidFileException, ValueError) as error:
        report.update({"state": "refused", "code": "ipsw-unreadable", "detail": str(error)})
    return report


def stage_userspace() -> dict:
    images = sorted(IMAGES.glob("*.ipsw")) if IMAGES.is_dir() else []
    if not images:
        return {"state": "refused", "code": "ipsw-absent",
                "detail": "no iOS 6 system image in images/; the owner supplies one",
                "evidence": []}
    image = next((item for item in images if "iPhone4,1" in item.name), images[-1])
    report = read_ipsw(image)
    report["available_images"] = [{"name": item.name, "bytes": item.stat().st_size}
                                 for item in images]
    IPSW_RECEIPT.parent.mkdir(parents=True, exist_ok=True)
    IPSW_RECEIPT.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    return {"state": report["state"], "code": report["code"], "detail": report["detail"],
            "evidence": [str(image.relative_to(ROOT)), str(IPSW_RECEIPT.relative_to(ROOT))]}


def stage_boot() -> dict:
    receipt = ROOT / "artifacts" / "receipts" / "boot.json"
    report = read_json(receipt)
    if report.get("booted"):
        return {"state": "passed", "evidence": [str(receipt.relative_to(ROOT))],
                "detail": report.get("detail", "")}
    if report:
        return {"state": report.get("state", "blocked"),
                "code": report.get("code", "boot-not-reached"),
                "detail": report.get("detail", ""),
                "evidence": [str(receipt.relative_to(ROOT))]}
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
