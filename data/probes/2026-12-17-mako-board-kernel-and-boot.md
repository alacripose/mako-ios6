# 2026-12-17 mako board, kernel build, userspace manifest and phone check

Ticket: T-MAKO-0001. Family-path writes in this work went through the devkit door.

## Board files

The APQ8064 values were checked against the public Linux mainline APQ8064 / Nexus 4 mako device
tree and bindings, and the mainline `msm_serial` and Qualcomm timer code, before they were written.

- `sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.h`: 3,773 bytes, blake3:ac389af7521450ada12d7451520d9812bce23bbe3e9e1b37faa2014b2aa79077
- `sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c`: 12,187 bytes, blake3:12fa61ea00899a20cce0d453d3a0cfcc20f9c592f1ec4952a71c9dece355c250
- `sources/xnu-hd2/xnu/pexpert/conf/files.arm`: 927 bytes, blake3:07a74ed4320d7a16d27459453364ed10d789d8934c91db7079a4525b460699d1
- `sources/xnu-hd2/xnu/osfmk/arm/PlatformConfigs.h`: 3,095 bytes, blake3:dfc0a6a302b6e2f7d126bcedd0eda4481c0a46f2bea128e1c2df95e98b296292

The board now carries the verified 2 GiB RAM at `0x80000000` (ramoops reserved at `0x88d00000`),
GIC `0x02000000` / `0x02002000`, KPSS timer `0x0200a000` at 27 MHz with `cpu-offset` `0x80000`,
GPT0 and CPU0 DGT0 at 6.75 MHz, gsbi4 UART `0x16340000` at 115200n8, and SDCC1 `0x12400000` with
BAM `0x12402000`. The MDP4/DSI0 and panel resolution are recorded, while panel timings and the
touch bus/IRQ remain named refusals.

## Kernel build receipt

`tools/build_kernel.py` ran through the door and wrote `artifacts/receipts/kernel-build.json`.
The receipt reports all board markers true.

- `build/kernelcache.mako`: absent, 0 bytes, state blocked.
- Refusal: `kernel-toolchain-absent` — no `clang`, `arm-linux-gnueabihf-gcc`, `arm-none-eabi-gcc`, `ld.lld` or `xcodebuild` on the host; the xnu-hd2 tree is source only and needs generated XNU headers.
- `ram-map`: evidence-present.
- `timer-gic`: evidence-present.
- `uart-console`: evidence-present.
- `mdp-panel`: refused, `mdp-panel-timings-absent`.
- `touch`: refused, `mako-touch-bus-irq-absent`.
- `sdcc`: evidence-present.

## Userspace image read

The `images/` list read through the door now shows `iPhone4,1_6.1.3_10B329_Restore.ipsw`
(965,016,471 bytes). `tools/port.py status` read it and wrote `artifacts/receipts/ipsw-status.json`.

- `BuildManifest.plist`: 21,216 bytes, blake3:16d723fb7c169991c4c91699fca98d950cb63c979543050256c8c01647ab31e2
- `ProductVersion`: `6.1.3`
- `ProductBuildVersion`: `10B329`
- `SupportedProductTypes`: `["iPhone4,1"]`
- Two identities, both `DeviceClass` `n94ap`: Customer Erase Install and Customer Upgrade Install.
- `kernelcache.release.n94` is present and IMG3-wrapped (`3gmI`); its first 256 KiB is not a raw Mach-O header.
- The manifest does not carry an architecture key. iPhone4,1 is Apple A5, 32-bit ARMv7 Cortex-A9 class, which matches mako's ARMv7-A Krait CPU class; it is not a mako-native kernel.
- The earlier iPhone5,2 6.1.4 image was Apple A6 armv7s, the wrong CPU class for mako. `tools/port.py` refuses that product with `ipsw-not-armv7-ios6` and selects iPhone4,1 when present.

## Live phone check and recovery

Ala restarted the phone after the earlier shim boot left it on a frozen boot screen. This pass did
not run `fastboot boot`, `fastboot reboot`, or a keyevent.

The door `device --page https://example.com --name adb-mako` route returned `held: true`, serial
`01acf2a84f107762`, 13,054 bytes, digest
blake3:b865ae3877ade31e988b1a2da21f201feed189ad29ca184a5ff1dc70a00d09bc. The accessibility text
showed the Android app update dialog for Opera Mini, so the phone is on Android and usable. The
fresh receipt is `artifacts/receipts/device-status.json`.

Before any future `fastboot boot`, `fastboot reboot`, or keyevent, a working way back to Android
must be proven first. The phone must not be left frozen for Ala to recover.
