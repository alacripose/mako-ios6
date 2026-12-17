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
| kernel | blocked | `kernel-not-built` (xnu-hd2 ARMv7 sources with 14 board files, including `pe_apq8064_mako.c`; `artifacts/receipts/kernel-build.json` records `kernel-toolchain-absent`) |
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
| MDP panel | refused | `mdp-panel-timings-absent`: MDP4 `0x05100000` size `0xf0000`, GIC_SPI 75 and DSI0 `0x04700000` size `0x200` are present; the panel is the LG LH467WX1 768x1280 (1280x768 WXGA IPS) 4.7-inch unit; panel init registers and timing sequence are absent, so `framebuffer_init` is a named no-op |
| touch | refused | `mako-touch-bus-irq-absent`: the controller is the Synaptics S7020A ClearPad; the I2C controller base, slave address and GPIO IRQ number are absent |
| SDCC | evidence-present | SDCC1 `mmc@12400000` size `0x2000`, GIC_SPI 104; BAM `0x12402000`, GIC_SPI 98; mako dts keeps `&sdcc1 status = "okay"`; board records the constants, with no clock or card-detect driver yet |

`build/kernelcache.mako` is not built. The host has no `clang`, `arm-linux-gnueabihf-gcc`,
`arm-none-eabi-gcc`, `ld.lld` or `xcodebuild`, and the xnu-hd2 tree is source only and needs an
external Darwin/Mach-O ARM toolchain plus generated XNU headers; the receipt names this
`kernel-toolchain-absent`.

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
generated XNU headers on the host. The userspace stage has read the iPhone4,1 6.1.3 restore
manifest. No boot is claimed until a mako kernel exists and a recovery route is proven. The
evidence for the source base is in `data/probes/2026-11-25-kernel-source-evidence.md`.

## Reading

- `AGENTS.md` — the project rules.
- `docs/STARTUP-BASELINE.md` — the pipeline this project was started with, and the family projects
  each part came from.
- `data/probes/` — one file per measurement.
- `logs/authority/` — dated instructions and what was measured against them.
- `logs/dialogue/` — the spoken working sessions, transcribed.
- `ledger/ledger.jsonl` — every refused stage and every command that changed the phone.
