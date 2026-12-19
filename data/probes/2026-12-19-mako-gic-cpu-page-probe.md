# 2026-12-19 mako GIC CPU interface read hang probe

Ticket: T-MAKO-0002 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Source
- File: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 31663 bytes, sha256 16f397641a664685516c26e034d09ab37773739326796ec5cc457b761395781e, blake3 e309641483dad5ca571905d2a005be5e5b20734697089a32998b1d99dd469366.
- Header: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.h, 7765 bytes, sha256 0b79bd33f5154f9a1d47e1b56f587923ff6ea4bbf517512300f819d09bc18848, blake3 036505ad29ebe049ea3dcbf3b5a319a57f4d556ce853e934a5645f00893d41e1.
- Order of the probe: M20, M21, UART map. M34 sits before the GIC CPU interface read at 0x02002000 offset 0x000, M35 sits after it and grid 0xB4 would show the word. Then the timer page at 0x0200A000 offset 0x000: M36 before, M37 after, grid 0xB5 for the word. Then the distributor page at 0x02000000 offset 0x000: M38 before, M39 after, grid 0xB6 for the word. Then loop and let the watchdog reset the phone.
- New marker modes: 38 horizontal 8 bands starting white, 39 horizontal 8 bands starting black. The whitelist allows modes 20, 21, 34 to 39.
- The GCC reads are not in this boot.
- sources/ is gitignored. The kernel and boot image are the tracked build evidence.

## Build on Debian 192.168.0.15
- Tree: /home/alacrity/mako-toolchain/src/xnu-hd2/xnu.
- Command: make -j8 TARGET_CONFIGS with debug arm apq8064_mako, plus the existing toolchain variables and LD=/home/alacrity/mako-toolchain/bin/ld64-driver.
- make exited 0 on the first try.
- mach_kernel.sys: 9658728 bytes, sha256 1636f7d0b9b570af63a62d22e17b1dd491837241ad5a69bab218df573c10f179. Pulled to build/kernelcache.mako, blake3 2719986366b1a2048dde567081e55c612ee029bcdac7bd18d2b37236bce88cca.
- Boot image: tools/build_boot_image.py with shim/mako_boot.S produced build/mako-boot-test.img, 9963520 bytes, sha256 ab3a0d5f5e5def239800e122cf68e32b31bd9c74a5ca655382a74b490f9cf70e, blake3 a891bdde364080a9fd07fa6f826e58bb4e4614a4ae5344c0d7e3df267cff19d6.
- Receipt: artifacts/receipts/boot-image.json, blake3 d34cd72ee2af6394e4a85ec1f66c8deb14c304c0ab409215dbc18565504318de.

## Capture route
- Phone: Android, serial 01acf2a84f107762, adb state device, mako, Android 9, msm8960.
- Capture: debian-fleex webcam 192.168.0.38 at 720p 30 fps H.264 MP4 faststart from MJPEG.
- The door verified the capture before boot.

## Run 41 capture and marker sequence
- File: artifacts/obs/run41.mp4, 42954835 bytes, 75.0 s, sha256 de937855a458ef2bbf434282c65b6d22218698e0030b0c5d5af6e0ba3bf01608, blake3 452db18085c25b5742a13668f52bbb229093242c28670ed5c88d9e9e2405d3c8.
- Preboot receipt: artifacts/obs/run41-preboot.json, blake3 cace8d082a50a4a3c95619fdaa707f7b206a8037d9c3dd574c258af964f748f1.
- Run 41 frames were checked by text-only pixel sampling through door debian-run on the capture host 192.168.0.38. No local image read was used. No frames or contact sheets were saved.
- M0 solid white held from 30.00 s to 31.47 s. M20 centre cross painted from 31.5 s to 32.8 s and was visible near 33.0 s. M21 diagonal split painted from 33.3 s to 33.9 s.
- M34 held from 33.90 s to 50.00 s with pattern 11111111 / 11111111 / 00000000 / 00000111 / 11111111. At 40.0 s and 49.3 s the rows read about 99 to 125 (white), 1 (black), and 4 to 83 (the band edge across row rd3). This is M34, horizontal 3 bands starting white.
- The screen went dark at 50.00 s. Android returned and adb listed serial 01acf2a84f107762 in state device.
- No grid 0xB4 appeared. M35, grid 0xB4, M36 and M38 were not reached.

## What run 41 shows
- M34 sits before the GIC CPU interface read at 0x02002000 offset 0x000, and grid 0xB4 would have followed that read. M34 held for about 16.1 s and no grid appeared, so the CPU interface first word read hung with MMU on.
- Run 38 showed mako_gic_dist_base held 0xc00f3000 and the read at 0x02000000 offset 0x000 hung. Run 39 showed the distributor read at offset 0x004 hangs. Run 41 now shows the CPU interface page at 0x02002000 hangs on its first word. Both GIC 4K pages hang while the UART page at 0x16340000 answers.
- The timer control read at 0x0200A000 was not made. The CPU interface read hung first, so run 41 does not show whether the timer page answers.
- The distributor read was not repeated in this boot.

## Not checked
- The timer page at 0x0200A000 offset 0x000.
- The distributor page at 0x02000000 offset 0x000 in this boot.
- The APQ8064 power-domain and clock state of the GIC pages.
- The S=1 shareable mapping.

## Gate result
- tools/gate.py ran through the door. It reported 12 checks and 0 refusals.
- The gate stdout digest is blake3:0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268.
- The gate receipt is artifacts/receipts/gate-run.json, blake3 26ad519cce403ec6872a95c5f666a071419ef957b657e151f85eb5f8d96f227f.

## Next step
- Both GIC pages hang. Read the timer control page at 0x0200A000 first, then the distributor at 0x02000000, so the timer answer is not lost behind a hang.
- Do not start a new boot run until the next probe image is built.
