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
- Refusal: `kernel-toolchain-absent` — the host has no `clang`, `arm-linux-gnueabihf-gcc`, `arm-none-eabi-gcc`, `ld.lld` or `xcodebuild`; Debian 192.168.0.15 has no `clang`, `ld64`, `ld.lld` or `cctools`, only Linux-target `gcc-arm-linux-gnueabihf` and the `libllvm19` runtime; Debian xnu-hd2 is source only and lacks generated XNU headers.
- `ram-map`: evidence-present.
- `timer-gic`: evidence-present.
- `uart-console`: evidence-present.
- `mdp-panel`: refused, `mdp-panel-timings-absent`.
- `touch`: refused, `mako-touch-bus-irq-absent`.
- `sdcc`: evidence-present.

## Debian machine check

The door Debian routes reached `192.168.0.15` through
`wsl.exe -d Debian -u root -- ssh root@192.168.0.15`.

- `/etc/hostname`: `cua-driver`, 11 bytes,
  blake3:856e243f04196b711b820f185af958392194bcf1311d8e0d2245a296a56efad3
- `/etc/os-release`: `PRETTY_NAME="Debian GNU/Linux 13 (trixie)"`, 286 bytes,
  blake3:d23b2bc9b14f1e18b5fa208ae2a145dfc7e09bacd1edb9063e6a6277eadc36d9
- `debian-run /usr/bin/find /usr -maxdepth 5 -type f` for `clang*`, `ld64*`, `ld.lld*`,
  `*cctools*` and `*arm-apple-darwin*`: exit 0, empty stdout.
- `debian-run /usr/bin/dpkg-query -l`, filtered for `clang`, `llvm`, `lld`, `darwin`,
  `cctools`, `xnu`, `ios`, `iphone` and `mako`: `gcc-arm-linux-gnueabihf` 4:14.2.0-1 and
  `libllvm19:amd64` 1:19.1.7-3+b1 (runtime library only). No `clang`, `lld` or `cctools` package.
- `arm-linux-gnueabihf-gcc -dumpmachine` answered `arm-linux-gnueabihf`; `gcc -dumpmachine`
  answered `x86_64-linux-gnu`; `ld -V` answered GNU ld 2.44 with emulations `elf_x86_64`,
  `elf32_x86_64`, `elf_i386`, `elf_iamcu`, `i386pep` and `i386pe`. No Mach-O target.
- `ls /usr/lib/llvm-19 ... /usr/bin/clang /usr/bin/ld.lld /usr/bin/ld64 /usr/bin/cctools`:
  exit 2; only `/usr/bin/arm-linux-gnueabihf-gcc -> arm-linux-gnueabihf-gcc-14` and
  `/usr/bin/gcc -> gcc-14` exist. `/usr/local/bin` has only `basement-desk`, `cloudflared`,
  `ollama` and `popit-call`; `/root/kitvenv/bin` has only Python and pip entry points.
- Search of `/home/alacrity/civilian-restore`, `/home/alacrity/cua-devkit`,
  `/home/alacrity/popit-driver`, `/home/alacrity/buffy-duty`, `/srv/popit-shell`,
  `/srv/scratch/family-ingest`, `/srv/scratch/prose-staging/mako-ios6`, `/opt`, `/root/kitvenv`,
  `/usr/local`, `/srv/packages`, `/srv/packages/system-backup-2026-12-14` and `/mnt/f` found no
  `clang`, `ld64`, `ld.lld`, `cctools`, iOS 6 or xnu build kit.
- Debian does hold a backup source tree at
  `/srv/packages/f-backup-2026-12-13/Documents/mako-ios6/sources`: `xnu-2050.48.11.tar.gz`,
  `xnu-hd2`, and `xnu-xnu-2050.48.11`. `xnu-hd2/tools/` contains only
  `check_source_completeness.py` (11,371 bytes); no build kit.
- `xnu-hd2/README.md`: 1,512 bytes,
  blake3:d3d17c4c84b7afb9357793db95f06c81d7f70cda811369790332362b80d8472f. It answers:
  "This is not a standalone build package: building requires an external Darwin/Mach-O ARM
  toolchain, generated XNU headers, and the matching target configuration." It also says:
  "This repository contains source only. Apple userland, root filesystems, caches, firmware, boot
  images, SDKs, toolchain binaries, runtime logs, and card identities are excluded."
- `xnu-hd2/SOURCE-AUDIT.md`: 12,402 bytes,
  blake3:2a804d9aa3f6f926868885a8f056c808b349b704121cc1a66d0ac36f53ce2533. It answers that
  reproducing generated outputs "requires the matching target configuration and Darwin/Mach-O
  ARM toolchain, which are not part of this source export", and that the generated header tree
  "is not included in the source archive".
- `xnu-hd2/xnu/pexpert/arm` has no `*mako*` file; the Debian copy is the 25 November source
  backup before the mako board commit. A content search for `LH467`, `S7020`, `Synaptics`,
  `MDP4`, `mdp-panel` and `touch.*irq` across the Debian backup and family projects returned
  only HD2/QSD8250/APQ8060 sources and this repo's
  `data/probes/2026-11-25-kernel-source-evidence.md` rows naming mako panel timings and touch
  controller as inputs. No mako panel timing register sequence, touch I2C controller base, slave
  address or GPIO IRQ number was found.

The kernel refusal is therefore `kernel-toolchain-absent` after checking both the host and
Debian 192.168.0.15; `build/kernelcache.mako` remains absent. The panel and touch refusals
`mdp-panel-timings-absent` and `mako-touch-bus-irq-absent` stand after the Debian search. No
fastboot or keyevent was run this pass.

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
