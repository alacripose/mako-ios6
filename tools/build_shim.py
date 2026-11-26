"""Build the mako shim into a boot image the bootloader will accept.

The ARMv7 cross compiler is not on this Windows host, so the assembly is built on the family's
Debian box over the same bridge the other projects use, and the object comes back as base64.
The image's own header is written from **this phone's boot partition**, read with adb, so the
page size, load address and tag address are measurements rather than constants copied from
another device.

    python tools/build_shim.py            # build, write build/shim-mako.img, write the receipt
    python tools/build_shim.py --check    # say what would be read, build nothing

A missing bridge, bridge host, cross compiler or boot header is a named refusal; nothing here
falls back to a guessed address.
"""
from __future__ import annotations

import argparse
import base64
import hashlib
import json
import pathlib
import struct
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
SHIM = ROOT / "shim"
IMAGE = ROOT / "build" / "shim-mako.img"
BOOT_HEAD = ROOT / "artifacts" / "boot" / "boot-head.bin"
RECEIPT = ROOT / "artifacts" / "receipts" / "shim-build.json"
BRIDGE = ROOT.parent / "mc3-client13" / "tools" / "bridge.py"
CC = "arm-linux-gnueabihf-gcc"
OBJCOPY = "arm-linux-gnueabihf-objcopy"
SCRATCH = "/tmp/mako-shim"


def digest(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def header_facts() -> dict:
    if not BOOT_HEAD.is_file():
        raise SystemExit("shim-pull-the-phone-first: artifacts/boot/boot-head.bin is absent; "
                         "read it from /dev/block/mmcblk0p6 with adb")
    raw = BOOT_HEAD.read_bytes()
    magic, kernel_size, kernel_addr, _, _, _, _, tags, page = struct.unpack("<8sIIIIIIII", raw[:40])
    if magic != b"ANDROID!":
        raise SystemExit(f"shim-boot-header: the phone's boot partition head is {magic!r}")
    cmdline = raw[64:576].split(b"\0")[0].decode("ascii", "replace")
    return {"magic": magic.decode("ascii"), "page": page, "kernel_addr": kernel_addr,
            "tags_addr": tags, "cmdline": cmdline, "kernel_size_on_phone": kernel_size,
            "digest": digest(raw)}


def bridge(command: str, timeout: int = 180) -> str:
    if not BRIDGE.is_file():
        raise SystemExit(f"shim-bridge-absent: {BRIDGE} is not present")
    run = subprocess.run([sys.executable, str(BRIDGE), "run", "--", command],
                         capture_output=True, text=True, timeout=timeout,
                         cwd=str(BRIDGE.parents[1]))
    text = (run.stdout or "") + (run.stderr or "")
    if run.returncode != 0:
        raise SystemExit(f"shim-build-on-box: {text.strip()[-400:]}")
    return text


def build() -> dict:
    source = (SHIM / "start.S").read_bytes()
    script = (SHIM / "link.ld").read_bytes()
    facts = header_facts()
    steps = (
        f"mkdir -p {SCRATCH}",
        f"printf %s '{base64.b64encode(source).decode()}' | base64 -d > {SCRATCH}/start.S",
        f"printf %s '{base64.b64encode(script).decode()}' | base64 -d > {SCRATCH}/link.ld",
        # The distro toolchain defaults to the hard float ABI; this shim uses no floating point,
        # so it is built soft float for the Krait core and needs no FPU state from the bootloader.
        f"cd {SCRATCH} && {CC} -march=armv7-a -marm -mfloat-abi=soft -ffreestanding -nostdlib "
        f"-c start.S -o start.o",
        f"cd {SCRATCH} && {CC} -march=armv7-a -marm -mfloat-abi=soft -nostdlib "
        f"-T link.ld start.o -o shim.elf",
        f"cd {SCRATCH} && {OBJCOPY} -O binary shim.elf shim.bin",
        # One marker line carries the object back; the toolchain line beside it is the provenance.
        f"cd {SCRATCH} && printf 'SHIMB64=%s\\n' \"$(base64 -w0 shim.bin)\" && {CC} --version | head -1",
    )
    answer = bridge(" && ".join(steps))
    encoded = next((line.split("=", 1)[1] for line in answer.splitlines()
                    if line.startswith("SHIMB64=")), "")
    toolchain = next((line for line in answer.splitlines()
                      if "arm-linux-gnueabihf" in line and "SHIMB64" not in line), "")
    payload = base64.b64decode(encoded) if encoded else b""
    if not payload:
        raise SystemExit("shim-build-on-box: the box returned no object"
                         + (f" ({toolchain})" if toolchain else ""))
    return {"kernel": payload, "facts": facts, "toolchain": toolchain or "unreported"}


def wrap(kernel: bytes, facts: dict) -> bytes:
    page = facts["page"]
    header = bytearray(64)
    header[0:8] = b"ANDROID!"
    struct.pack_into("<I", header, 8, len(kernel))
    struct.pack_into("<I", header, 12, facts["kernel_addr"])
    struct.pack_into("<I", header, 16, 0)                 # ramdisk size
    struct.pack_into("<I", header, 20, facts["ramdisk_addr"] if "ramdisk_addr" in facts else 0)
    struct.pack_into("<I", header, 24, 0)                 # second size
    struct.pack_into("<I", header, 28, facts.get("second_addr", 0))
    struct.pack_into("<I", header, 32, facts["tags_addr"])
    struct.pack_into("<I", header, 36, page)
    name = b"mako-shim"
    header[48:48 + len(name)] = name
    cmdline = facts["cmdline"].encode("ascii", "replace")[:511]
    Header = bytearray(page)
    Header[0:64] = header
    Header[64:64 + len(cmdline)] = cmdline
    padded = kernel + b"\0" * (-len(kernel) % page)
    return bytes(Header) + padded


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="build_shim", description=__doc__.splitlines()[0])
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args(argv)
    facts = header_facts()
    if args.check:
        print(json.dumps({"facts": facts, "bridge": str(BRIDGE), "cross": CC},
                         indent=2, ensure_ascii=False))
        return 0
    built = build()
    image = wrap(built["kernel"], facts)
    IMAGE.parent.mkdir(parents=True, exist_ok=True)
    IMAGE.write_bytes(image)
    receipt = {
        "schema": "mako.shim-build/1",
        "source": {"start.S": digest((SHIM / "start.S").read_bytes()),
                   "link.ld": digest((SHIM / "link.ld").read_bytes())},
        "toolchain": built["toolchain"],
        "kernel_bytes": len(built["kernel"]),
        "kernel_digest": digest(built["kernel"]),
        "image_bytes": len(image),
        "image_digest": digest(image),
        "header": facts,
        "image": str(IMAGE.relative_to(ROOT)),
    }
    RECEIPT.parent.mkdir(parents=True, exist_ok=True)
    RECEIPT.write_text(json.dumps(receipt, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(json.dumps(receipt, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
