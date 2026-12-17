# mako-ios6

iOS 6 on the attached LG Nexus 4 (`mako`, 32-bit ARMv7), and the Popit window that shows the port
as it goes. The phone belongs to the owner; the bootloader is unlocked and measured, and no stage
claims more than its receipt shows.

## State

| Stage | State | Code / evidence |
|---|---|---|
| device | passed | the door `adb-mako` route answered serial `01acf2a84f107762` with an Android page; facts `mako`, Android 9, msm8960 (`artifacts/receipts/device-status.json`) |
| bootloader | passed | `mako 8GB`, `MAKOZ30f`, `unlocked: yes` (`artifacts/receipts/fastboot-status.json`) |
| shim | passed | `build/shim-mako.img`, 4096 bytes |
| kernel | blocked | `kernel-not-built` (xnu-hd2 ARMv7 sources with 14 board files, including `pe_apq8064_mako.c`; `artifacts/receipts/kernel-build.json` records `kernel-toolchain-absent` from the host and Debian 192.168.0.15) |
| userspace | passed | `userspace-staged` (`images/iPhone4,1_6.1.3_10B329_Restore.ipsw`: iOS 6.1.3 build 10B329, product iPhone4,1, Apple A5 32-bit ARMv7 Cortex-A9 class, BuildManifest read; `artifacts/receipts/ipsw-status.json`) |
| boot | pending | `boot-not-attempted` (needs a mako kernelcache first; no boot attempted this pass) |

`python tools/port.py status` rewrites `artifacts/receipts/port-status.json`; `site/index.html` is
generated from it by `python tools/landing.py`.

## Kernel board and sub-items

The mako board lives in `sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c` and `.h`, is listed in
`sources/xnu-hd2/xnu/pexpert/conf/files.arm`, and selects the Cortex-A9 / Qualcomm A9 path in
`sources/xnu-hd2/xnu/osfmk/arm/PlatformConfigs.h`. `tools/build_kernel.py` writes
`artifacts/receipts/kernel-build.json`; all board markers are present.

Values were checked against the public Linux mainline APQ8064 / Nexus 4 mako device tree, its
bindings, and the mainline `msm_serial` and Qualcomm timer code before use.

| Sub-item | State | Evidence or refusal |
|---|---|---|
| RAM map | evidence-present | `memory@80000000` reg `<0x80000000 0x80000000>` = one 2 GiB range; ramoops reserved at `0x88d00000` is noted in the board |
| timer/GIC | evidence-present | GIC `qcom,msm-qgic2` at `0x02000000` and `0x02002000` (size `0x1000` each); KPSS timer `0x0200a000` size `0x100`, `clock-frequency` 27 MHz, `cpu-offset` `0x80000`; GPT0 `0x0200a004` at 32768 Hz PPI2/IRQ 18, CPU0 DGT0 `0x0208a024` at 27 MHz / 4 = 6.75 MHz PPI3/IRQ 19; board uses DGT0 for timebase and compare |
| UART console | evidence-present | `gsbi4_serial` `serial@16340000` size `0x100`, GIC_SPI 152, `stdout-path = "serial2:115200n8"`; mainline UARTDM TX FIFO offset `0x70`, status `0x08`; board maps `0x16340000` and writes the bootloader-configured 115200n8 line |
| MDP panel | refused | `mdp-panel-timings-absent`: MDP4 `0x05100000` size `0xf0000`, GIC_SPI 75 and DSI0 `0x04700000` size `0x200` are present; the panel is the LG LH467WX1 768x1280 (1280x768 WXGA IPS) 4.7-inch unit; panel init registers and timing sequence are absent, so `framebuffer_init` is a named no-op; Debian 192.168.0.15 search found no mako panel timings |
| touch | refused | `mako-touch-bus-irq-absent`: the controller is the Synaptics S7020A ClearPad; the I2C controller base, slave address and GPIO IRQ number are absent; Debian 192.168.0.15 search found no mako touch bus/IRQ values |
| SDCC | evidence-present | SDCC1 `mmc@12400000` size `0x2000`, GIC_SPI 104; BAM `0x12402000`, GIC_SPI 98; mako dts keeps `&sdcc1 status = "okay"`; board records the constants, with no clock or card-detect driver yet |

`build/kernelcache.mako` is not built. The host has no `clang`, `arm-linux-gnueabihf-gcc`,
`arm-none-eabi-gcc`, `ld.lld` or `xcodebuild`. The door Debian routes reached host
`192.168.0.15` (`/etc/hostname` = `cua-driver`, 11 bytes,
blake3:856e243f04196b711b820f185af958392194bcf1311d8e0d2245a296a56efad3; `/etc/os-release` =
Debian GNU/Linux 13 (trixie), 286 bytes,
blake3:d23b2bc9b14f1e18b5fa208ae2a145dfc7e09bacd1edb9063e6a6277eadc36d9). A search of
`/usr`, `/usr/local`, `/opt`, `/srv`, `/root`, `/home/alacrity` and `/mnt/f` found no `clang`,
`ld64`, `ld.lld` or `cctools`. `dpkg-query` shows `gcc-arm-linux-gnueabihf` (target
`arm-linux-gnueabihf`, Linux ELF) and the `libllvm19` runtime; GNU `ld -V` offers only
`elf_x86_64`, `elf32_x86_64`, `elf_i386`, `elf_iamcu`, `i386pep` and `i386pe`. Debian's backup
`sources/xnu-hd2` is source only: `README.md` (1,512 bytes,
blake3:d3d17c4c84b7afb9357793db95f06c81d7f70cda811369790332362b80d8472f) says building
"requires an external Darwin/Mach-O ARM toolchain, generated XNU headers, and the matching
target configuration", and `SOURCE-AUDIT.md` (12,402 bytes,
blake3:2a804d9aa3f6f926868885a8f056c808b349b704121cc1a66d0ac36f53ce2533) says the generated
header tree is not included in the source archive. A content search on Debian for `LH467`,
`S7020`, `Synaptics`, `MDP4`, `mdp-panel` and `touch.*irq` found only HD2, QSD8250 and APQ8060
sources and this repo's own probe note, so the MDP panel timings and touch bus/IRQ refusals
stand. The receipt names this `kernel-toolchain-absent` and records the Debian check. Exact paths
and command answers are in `data/probes/2026-12-17-mako-board-kernel-and-boot.md`.

## Userspace image

`images/` holds `iPhone4,1_6.1.3_10B329_Restore.ipsw`, 965,016,471 bytes. Its
`BuildManifest.plist` was read through the door: `ProductVersion` is `6.1.3`,
`ProductBuildVersion` is `10B329`, `SupportedProductTypes` is `["iPhone4,1"]`, both identities use
`DeviceClass` `n94ap` with Customer Erase and Customer Upgrade variants, and the archive carries
`kernelcache.release.n94` plus the restore OS and ramdisk entries. The kernelcache is IMG3-wrapped
(`3gmI`), and its first 256 KiB is not a raw Mach-O header; the manifest has no architecture key.
iPhone4,1 is the Apple A5, 32-bit ARMv7 Cortex-A9 class product, so its CPU class matches mako's
ARMv7-A Krait; it is not a native mako kernel. The earlier iPhone5,2 image is Apple A6 armv7s,
which is the wrong CPU class for mako; `tools/port.py` refuses that product as
`ipsw-not-armv7-ios6` and selects an iPhone4,1 image when present. Details are in
`artifacts/receipts/ipsw-status.json`.

## Phone recovery

The earlier `fastboot boot` of the 4096-byte shim entered a frozen boot screen and Ala restarted
the phone with a long press. This pass did not run `fastboot boot`, `fastboot reboot` or a
keyevent. The phone was confirmed back on Android through the door `device` route: serial
`01acf2a84f107762` answered and the accessibility tree showed the Android app dialog. Before any
future boot or keyevent, a way back to Android must be proven first; no boot test will leave the
phone frozen.

## The app

A window whose base is the settings app package signed delivery. The mutations are `script`,
`links` and `body`; the mutation record is digested inside the payload; the payload is signed with
the settings publisher key and served over TLS by `tools/serve_app.py` on
`https://127.0.0.1:5212`. Every file is digest-checked before it is sent.

```
python tools/build_package.py
python tools/serve_app.py --port 5212
python tools/gate.py
```

## Where the work is going

The kernel side has a verified APQ8064 board covering RAM, GIC, timer, UART and SDCC constants,
with named refusals for panel timings and touch bus/IRQ. The next kernel artifact is
`build/kernelcache.mako` built from that board; it needs a Darwin/Mach-O ARM toolchain and
generated XNU headers, which are absent on the host and on Debian 192.168.0.15. The userspace
stage has read the iPhone4,1 6.1.3 restore manifest. No boot is claimed until a mako kernel exists
and a recovery route is proven. The evidence for the source base is in
`data/probes/2026-11-25-kernel-source-evidence.md`.

## Reading

- `AGENTS.md` — the project rules.
- `docs/STARTUP-BASELINE.md` — the pipeline this project was started with, and the family projects
  each part came from.
- `data/probes/` — one file per measurement.
- `logs/authority/` — dated instructions and what was measured against them.
- `logs/dialogue/` — the spoken working sessions, transcribed.
- `ledger/ledger.jsonl` — every refused stage and every command that changed the phone.
