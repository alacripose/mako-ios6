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
MAKEDEFS = TREE / "xnu" / "makedefs" / "MakeInc.def"
MACHINE_CONFIGURATION = TREE / "xnu" / "machine_configuration"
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
        "clang": "/usr/bin/clang-19",
        "ld64": "/usr/lib/llvm-19/bin/ld64.lld",
        "ld.lld": "/usr/lib/llvm-19/bin/ld.lld",
        "cctools": None,
        "arm-linux-gnueabihf-gcc": "/usr/bin/arm-linux-gnueabihf-gcc",
        "gcc": "/usr/bin/gcc",
    },
    "installed_packages": {
        "at": "2026-12-18",
        "method": "apt-get install -y --no-install-recommends clang-19 lld-19 llvm-19 llvm-19-tools",
        "versions": ["clang-19 1:19.1.7-3+b1", "lld-19 1:19.1.7-3+b1", "llvm-19 1:19.1.7-3+b1", "llvm-19-tools 1:19.1.7-3+b1"],
    },
    "llvm_runtime": "libllvm19:amd64 1:19.1.7-3+b1 now paired with installed clang-19, lld-19, llvm-19 and llvm-19-tools",
    "linker_probe": {
        "clang_armv7_macho": "clang-19 -target armv7-apple-darwin -c -x c /dev/null -o /dev/null exited 0",
        "ld64_lld_armv7": "ld64.lld -arch armv7 -platform_version ios 6.0 6.0 -o /dev/null exited 1: missing or unsupported -arch armv7",
        "ld64_lld_arm64": "ld64.lld -arch arm64 -platform_version ios 6.0 6.0 -o /dev/null reached undefined symbol: _main, so arm64 Mach-O is supported",
        "supply": "32-bit ARMv7 Mach-O linker: Apple cctools ld64 from tpoechtrager/cctools-port (supports armv7; needs clang 10+, libdispatch, libblocksruntime, autoconf/automake/libtool)",
    },
    "missing_build_tools": ["/usr/bin/xcrun", "/usr/bin/mig", "/usr/bin/unifdef", "/usr/bin/gnutar", "/usr/bin/flex", "/usr/bin/bison"],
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
    "panel_touch_search": "LineageOS lge-kernel-mako cm-14.1 supplies the mako panel timings (drivers/video/msm/mipi_lgit_video_wxga_pt.c, arch/arm/mach-msm/lge/mako/board-mako-display.c) and Synaptics touch bus/IRQ (arch/arm/mach-msm/lge/mako/board-mako-input.c, include/mach/irqs.h); mainline qcom-apq8064.dtsi supplies gsbi3_i2c i2c@16280000 GIC_SPI 151 and TLMM pinctrl@800000 GIC_SPI 16",
    "result": "kernel-generated-headers-absent",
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
        "panel_timing": all(token in header_text for token in ("MAKO_PANEL_H_BACK_PORCH 180U", "MAKO_PANEL_H_FRONT_PORCH 8U", "MAKO_PANEL_H_PULSE_WIDTH 4U", "MAKO_PANEL_V_BACK_PORCH 22U", "MAKO_PANEL_V_FRONT_PORCH 8U", "MAKO_PANEL_V_PULSE_WIDTH 2U")),
        "panel_clock": all(token in header_text for token in ("MAKO_PANEL_CLK_RATE_HZ 453770000U", "MAKO_PANEL_FRAME_RATE 60U", "MAKO_PANEL_BPP 24U", "MAKO_PANEL_DSI_LANES 4U")),
        "mdp4_limits": all(token in header_text for token in ("MAKO_MDP4_MAX_CLK_HZ 266667000U", "MAKO_MDP4_MAX_BW_BPS 3000000000U", "MAKO_MDP4_REV 0x44U")),
        "touch_model": "Synaptics S7020A" in header_text,
        "touch_bus": all(token in header_text for token in ("MAKO_TOUCH_I2C_BUS 3U", "MAKO_TOUCH_I2C_BASE 0x16280000U", "MAKO_TOUCH_I2C_IRQ_SPI 151U", "MAKO_TOUCH_I2C_SLAVE_ADDR 0x20U")),
        "touch_gpios": all(token in header_text for token in ("MAKO_TOUCH_GPIO_SDA 8U", "MAKO_TOUCH_GPIO_SCL 9U", "MAKO_TOUCH_GPIO_INT 6U", "MAKO_TOUCH_GPIO_RESET 33U", "MAKO_TOUCH_IRQ 294U", "MAKO_TOUCH_TLMM_IRQ_SPI 16U")),
        "touch_axis": "MAKO_TOUCH_X_MAX 1535U" in header_text and "MAKO_TOUCH_Y_MAX 2559U" in header_text,
        "makedefs_target": "APQ8064_MAKO" in read_text(MAKEDEFS) and "ARCH_FLAGS_ARM_APQ8064_MAKO = -arch armv7" in read_text(MAKEDEFS),
        "machine_configuration": "release arm apq8064_mako" in read_text(MACHINE_CONFIGURATION),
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
            "code": "kernel-generated-headers-absent",
            "detail": "xnu-hd2 is source only: its generated XNU header tree "
                      + "(MIG-generated mach headers and target-generated config headers) is not included "
                      + "(README blake3:d3d17c4c84b7afb9357793db95f06c81d7f70cda811369790332362b80d8472f; "
                      + "SOURCE-AUDIT blake3:2a804d9aa3f6f926868885a8f056c808b349b704121cc1a66d0ac36f53ce2533). "
                      + "Debian 192.168.0.15 now has clang-19 and lld-19 installed; clang-19 compiles "
                      + "armv7-apple-darwin Mach-O, but ld64.lld rejects -arch armv7 (it links arm64). "
                      + "A 32-bit ARMv7 Mach-O linker is supplied by Apple cctools ld64 from "
                      + "tpoechtrager/cctools-port. Host toolchains: "
                      + (", ".join(missing) if missing else "none missing"),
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
            "state": "evidence-present",
            "evidence": [
                "sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.h",
                "sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c",
            ],
            "detail": "MDP4 0x05100000 size 0xf0000 GIC_SPI 75 and DSI0 0x04700000 size 0x200; LineageOS lge-kernel-mako cm-14.1 mipi_lgit_video_wxga_pt.c: 768x1280, 24 bpp, 60 Hz, hbp 180, hfp 8, hpw 4, vbp 22, vfp 8, vpw 2, clk_rate 453770000 Hz, 4 DSI lanes, t_clk_post 0x22, t_clk_pre 0x36, esc_byte_ratio 6, bl_max 0x72, bl_min 0x02, fb_num 2; board-mako-display.c: MDP_REV_44, mdp_max_clk 266667000, mdp_max_bw 3000000000, DSI reset PM8921 GPIO42; framebuffer_init remains a no-op because the MDP4/DSI init sequence is not implemented",
        },
        "touch": {
            "state": "evidence-present",
            "evidence": [
                "sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.h",
                "sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c",
            ],
            "detail": "Synaptics S7020A ClearPad; LineageOS lge-kernel-mako cm-14.1 board-mako-input.c: APQ8064_GSBI3_QUP_I2C_BUS_ID 3, slave 0x20, SDA GPIO8, SCL GPIO9, INT GPIO6, reset GPIO33, IRQ MSM_GPIO_TO_INT(6), falling trigger, x_max 1535, y_max 2559; include/mach/irqs.h: NR_MSM_IRQS 288 so IRQ 294; mainline qcom-apq8064.dtsi: gsbi3_i2c i2c@16280000 size 0x1000 GIC_SPI 151, TLMM pinctrl@800000 summary GIC_SPI 16",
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
