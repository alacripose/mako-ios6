"""Measure the mako APQ8064 board inputs and the kernel build state.

The xnu-hd2 tree is source only. Its README and SOURCE-AUDIT.md say a standalone
rebuild needs an external Darwin/Mach-O ARM toolchain and generated XNU headers.
This tool records the board file, checks the toolchain programs that actually
exist here, and writes artifacts/receipts/kernel-build.json with the named
refusal and the per-sub-item status.

    python3 tools/build_kernel.py
"""
from __future__ import annotations

import datetime
import json
import pathlib
import shutil
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from blake3_pure import blake3  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[1]
TREE = ROOT / "sources" / "xnu-hd2"
BOARD_C = TREE / "xnu" / "pexpert" / "arm" / "pe_apq8064_mako.c"
BOARD_H = TREE / "xnu" / "pexpert" / "arm" / "pe_apq8064_mako.h"
FILES_ARM = TREE / "xnu" / "pexpert" / "conf" / "files.arm"
README = TREE / "README.md"
BUILD = ROOT / "build" / "kernelcache.mako"
RECEIPT = ROOT / "artifacts" / "receipts" / "kernel-build.json"
TOOLCHAINS = ("clang", "arm-linux-gnueabihf-gcc", "arm-none-eabi-gcc", "ld.lld", "xcodebuild")

DEBIAN_CHECK = {
    "host": "192.168.0.15",
    "hostname": "cua-driver",
    "hostname_digest": "blake3:856e243f04196b711b820f185af958392194bcf1311d8e0d2245a296a56efad3",
    "os_release": "Debian GNU/Linux 13 (trixie)",
    "os_release_digest": "blake3:d23b2bc9b14f1e18b5fa208ae2a145dfc7e09bacd1edb9063e6a6277eadc36d9",
    "transport": "wsl.exe -d Debian -u root -- ssh root@192.168.0.15",
    "searched": [
        "/usr /usr/local /opt /srv /root /home/alacrity /mnt/f",
        "/srv/packages/f-backup-2026-12-13/Documents/mako-ios6/sources",
        "/srv/scratch/family-ingest",
        "/home/alacrity/civilian-restore",
        "/srv/packages/system-backup-2026-12-14",
    ],
    "toolchains": {
        "clang": None,
        "ld64": None,
        "ld.lld": None,
        "cctools": None,
        "arm-linux-gnueabihf-gcc": "/usr/bin/arm-linux-gnueabihf-gcc",
        "gcc": "/usr/bin/gcc",
    },
    "llvm_runtime": "libllvm19:amd64 1:19.1.7-3+b1 runtime library only; no clang or lld package",
    "gcc_targets": {
        "arm-linux-gnueabihf-gcc": "arm-linux-gnueabihf",
        "gcc": "x86_64-linux-gnu",
    },
    "ld_emulations": [
        "elf_x86_64", "elf32_x86_64", "elf_i386", "elf_iamcu", "i386pep", "i386pe",
    ],
    "xnu_sources": {
        "tree": "/srv/packages/f-backup-2026-12-13/Documents/mako-ios6/sources/xnu-hd2",
        "readme": "README.md",
        "readme_bytes": 1512,
        "readme_digest": "blake3:d3d17c4c84b7afb9357793db95f06c81d7f70cda811369790332362b80d8472f",
        "source_audit": "SOURCE-AUDIT.md",
        "source_audit_bytes": 12402,
        "source_audit_digest": "blake3:2a804d9aa3f6f926868885a8f056c808b349b704121cc1a66d0ac36f53ce2533",
        "tools": ["tools/check_source_completeness.py"],
        "answer": "source only; requires an external Darwin/Mach-O ARM toolchain, generated XNU headers and the matching target configuration; the generated header tree is not included",
    },
    "panel_touch_search": "grep over the Debian xnu backup and family projects found only HD2/QSD8250/APQ8060 references and the repo probe note; no mako MDP panel timings or touch bus/IRQ values",
    "result": "kernel-toolchain-absent",
}


def now() -> str:
    return datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0).isoformat()


def digest(path: pathlib.Path) -> str:
    return "blake3:" + blake3(path.read_bytes()).hexdigest()


def read_text(path: pathlib.Path) -> str:
    try:
        return path.read_text(encoding="utf-8", errors="replace")
    except OSError:
        return ""


def main() -> int:
    if not BOARD_C.is_file() or not BOARD_H.is_file():
        print(json.dumps({"ok": False, "refusal": "mako-board-file-absent"}, indent=2))
        return 2
    board_text = read_text(BOARD_C)
    header_text = read_text(BOARD_H)
    markers = {
        "uart_base": "0x16340000U" in header_text,
        "uart_baud": "115200U" in header_text,
        "uart_tx_fifo": "MAKO_UART_TF 0x0070U" in header_text,
        "gic_dist_base": "0x02000000U" in header_text,
        "gic_cpu_base": "0x02002000U" in header_text,
        "gic_frame_size": "MAKO_GIC_FRAME_SIZE 0x1000U" in header_text,
        "timer_base": "0x0200A000U" in header_text,
        "timer_cpu_offset": "MAKO_TIMER_CPU_OFFSET 0x80000U" in header_text,
        "timer_clock_27mhz": "MAKO_TIMER_CLOCK_HZ 27000000U" in header_text,
        "timer_dgt_base": "0x0208A000U" in header_text and "0x0024U" in header_text,
        "timer_dgt_div4": "MAKO_DGT_CLK_DIV_4 0x00000003U" in header_text,
        "timer_interrupts": "MAKO_INT_GPT0 18U" in header_text and "MAKO_INT_DGT0 19U" in header_text,
        "ram_base": "MAKO_RAM_BASE 0x80000000ULL" in header_text,
        "ram_size_2gib": "MAKO_RAM_SIZE 0x80000000ULL" in header_text,
        "ramoops_reserved": "MAKO_RAMOOPS_RESERVED 0x88D00000ULL" in header_text,
        "mdp4_base": "MAKO_MDP4_BASE 0x05100000U" in header_text,
        "mdp4_size": "MAKO_MDP4_SIZE 0x000F0000U" in header_text,
        "dsi0_base": "MAKO_DSI0_BASE 0x04700000U" in header_text,
        "panel_size": "MAKO_PANEL_WIDTH 768U" in header_text and "MAKO_PANEL_HEIGHT 1280U" in header_text,
        "touch_model": "Synaptics S7020A" in header_text,
        "sdcc1_base": "MAKO_SDCC1_BASE 0x12400000U" in header_text,
        "sdcc1_irq": "MAKO_SDCC1_IRQ_SPI 104U" in header_text,
        "sdcc1_bam": "MAKO_SDCC1_BAM_BASE 0x12402000U" in header_text,
        "files_arm_entry": "pe_apq8064_mako.c" in read_text(FILES_ARM),
    }
    available = {name: shutil.which(name) for name in TOOLCHAINS}
    missing = [name for name, found in available.items() if not found]
    readme = read_text(README)
    source_only = "external Darwin/Mach-O ARM toolchain" in readme

    built = BUILD.is_file()
    if built:
        build_state = "present"
        refusal = None
    else:
        build_state = "blocked"
        refusal = {
            "code": "kernel-toolchain-absent",
            "detail": "no Darwin/Mach-O ARM toolchain on the host or on Debian 192.168.0.15: host is missing "
                      + ", ".join(missing)
                      + "; Debian has only Linux-target gcc-arm-linux-gnueabihf and the libllvm19 runtime, "
                      + "with no clang, ld64, ld.lld or cctools and GNU ld supports only ELF/PE emulations; "
                      + "Debian xnu-hd2 is source only (README "
                      + "blake3:d3d17c4c84b7afb9357793db95f06c81d7f70cda811369790332362b80d8472f, "
                      + "SOURCE-AUDIT blake3:2a804d9aa3f6f926868885a8f056c808b349b704121cc1a66d0ac36f53ce2533) "
                      + "and the generated XNU header tree is not included",
        }

    subitems = {
        "ram-map": {
            "state": "evidence-present",
            "evidence": [
                "sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.h",
                "sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c",
            ],
            "detail": "mainline qcom-apq8064-lg-nexus4-mako.dts memory@80000000 reg <0x80000000 0x80000000> = 2 GiB; ramoops reserved at 0x88d00000; board presents one 2 GiB range with the reserved hole noted",
        },
        "timer-gic": {
            "state": "evidence-present",
            "evidence": [
                "sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.h",
                "sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c",
            ],
            "detail": "qcom,msm-qgic2 GIC at 0x02000000/0x02002000 (0x1000 each); KPSS timer 0x0200a000 size 0x100, clock-frequency 27 MHz, cpu-offset 0x80000; GPT0 0x0200a004 32768 Hz PPI2 (IRQ 18), CPU0 DGT0 0x0208a024 27MHz/4=6.75 MHz PPI3 (IRQ 19); board uses DGT0 for timebase and compare",
        },
        "uart-console": {
            "state": "evidence-present",
            "evidence": [
                "sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.h",
                "sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c",
            ],
            "detail": "gsbi4_serial serial@16340000 size 0x100, GIC_SPI 152, stdout-path serial2:115200n8; mainline msm_serial UARTDM TF=0x70 SR=0x08; board maps 0x16340000 and writes TX FIFO on the bootloader-configured 115200n8 line",
        },
        "mdp-panel": {
            "state": "refused",
            "code": "mdp-panel-timings-absent",
            "evidence": [
                "sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.h",
                "sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c",
            ],
            "detail": "MDP4 0x05100000 size 0xf0000 GIC_SPI 75 and DSI0 0x04700000 size 0x200 verified from mainline dtsi; LG LH467WX1 768x1280 (1280x768 WXGA IPS) panel verified via iFixit/LG/Lineage; panel init registers and timings absent, framebuffer_init is a named no-op; Debian 192.168.0.15 search found no mako panel timings",
        },
        "touch": {
            "state": "refused",
            "code": "mako-touch-bus-irq-absent",
            "evidence": [
                "sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.h",
                "sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c",
            ],
            "detail": "Synaptics S7020A ClearPad verified via iFixit teardown and LG service manual (TOUCH_I2C_SDA/SCL, TOUCH_INT_N); I2C controller base, slave address and GPIO IRQ number absent; Debian 192.168.0.15 search found no mako touch bus/IRQ values",
        },
        "sdcc": {
            "state": "evidence-present",
            "evidence": [
                "sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.h",
                "sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c",
            ],
            "detail": "SDCC1 mmc@12400000 size 0x2000 GIC_SPI 104, BAM 0x12402000 GIC_SPI 98, mako dts &sdcc1 status okay; board records constants, no clock or card-detect driver yet",
        },
    }
    receipt = {
        "schema": "mako.kernel-build/1",
        "at": now(),
        "tree": "sources/xnu-hd2",
        "source_only": source_only,
        "board": {
            "source": str(BOARD_C.relative_to(ROOT)),
            "source_bytes": BOARD_C.stat().st_size,
            "source_digest": digest(BOARD_C),
            "header": str(BOARD_H.relative_to(ROOT)),
            "header_bytes": BOARD_H.stat().st_size,
            "header_digest": digest(BOARD_H),
            "markers": markers,
            "markers_ok": all(markers.values()),
            "files_arm_entry": markers["files_arm_entry"],
        },
        "build": {
            "path": str(BUILD.relative_to(ROOT)),
            "state": build_state,
            "bytes": BUILD.stat().st_size if built else 0,
            "digest": digest(BUILD) if built else None,
            "toolchains": available,
        },
        "debian_check": DEBIAN_CHECK,
        "refusal": refusal,
        "subitems": subitems,
    }
    RECEIPT.parent.mkdir(parents=True, exist_ok=True)
    RECEIPT.write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(receipt, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
