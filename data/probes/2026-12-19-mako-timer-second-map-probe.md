# 2026-12-19 mako second timer map probe

Ticket: T-MAKO-0002 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Rule carried into this run
- The known-good control read goes first, then one unknown read. Say the cost out loud before the boot.
- Cost said before run 44: if the UART control read hangs, the timer maps never run. If the fresh-VA read hangs, grids C4, C5 and C6 stay on screen, so the UART value and both VAs are still read.

## Source
- File: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 31709 bytes, sha256 f548645e4a906fd08de62521e11089c252f0aed502628894bc9337ab195441ba, blake3 343ad5792092f2edddf2047f4c12cc6bb3f05e840e278362be04b817162dc731. This is the only source change.
- Header: unchanged, 7765 bytes, blake3 036505ad29ebe049ea3dcbf3b5a319a57f4d556ce853e934a5645f00893d41e1.
- Shim: unchanged from run 43, 7362 bytes, sha256 2a5b1e5bcf8905a17a97a69caf601d1941dcc9987c4f3d8aa0e6ec13df69d4a2, blake3 7cc47fa492dee223b5388a0028d4679b8fca2e8a9ff33a516d4d8b365f8e956f.
- Kernel probe order: M20, M21, UART map. M34 sits before the UART page read at 0x16340000 offset 0x000, M35 after it and grid C4 shows the word. Then the kernel timer map mako_timer_base = ml_io_map(MAKO_TIMER_BASE, 4096) and grid C5 shows it. Then a fresh ml_io_map(MAKO_TIMER_BASE, 4096) and grid C6 shows the new VA. M36 sits before the read of the fresh VA at offset 0x000, M37 after it and grid C7 shows the word. Then loop and let the watchdog reset the phone.
- No mapping attributes were changed.
- sources/ is gitignored. The kernel and boot image are the tracked build evidence.

## Build on Debian 192.168.0.15
- Tree: /home/alacrity/mako-toolchain/src/xnu-hd2/xnu and /home/alacrity/mako-toolchain/mako-ios6.
- Command: make -j8 TARGET_CONFIGS with debug arm apq8064_mako, plus the existing toolchain variables and LD=/home/alacrity/mako-toolchain/bin/ld64-driver.
- make exited 0 on the first try.
- mach_kernel.sys: 9658728 bytes, sha256 bfcfe3ea59b5e232a5333b3b53c09f21ada1343c76f4db24ce6dfe47e4848f22. Pulled to build/kernelcache.mako, blake3 ba0d95c9a7cc9e94262d2d807528932a91e7311a59a27bbd30fa82e3b11d3fee.
- Boot image: tools/build_boot_image.py with shim/mako_boot.S produced build/mako-boot-test.img, 9963520 bytes, sha256 cdf02bb3311a234e8d27cebdaa7a50c9183a813e9f21cef3926b71c192fc61a2, blake3 de622c21f76d1b00ae3fd817054e22a8e140b76e2658a2bdf780556a3ebffc22.
- Receipt: artifacts/receipts/boot-image.json, blake3 631e6820bb66a44d3898d550b9088be61fd3e0541c3fbc0ba8d6565c0c601144.

## Capture route
- Phone: Android, serial 01acf2a84f107762, adb state device, mako, Android 9, msm8960.
- Capture: debian-fleex webcam 192.168.0.38 at 720p 30 fps H.264 MP4 faststart from MJPEG.
- The door verified the capture before boot.

## Run 44 capture and marker sequence
- File: artifacts/obs/run44.mp4, 39501046 bytes, 75.0 s, sha256 20134ac6ee58a88317b44828bf4d6fe6701ed68c362115c9c61521827957a183, blake3 4b5b55324e3609860a76a2009498ab7d8dae1baaa5565dceb9d4b06979ef02df.
- Preboot receipt: artifacts/obs/run44-preboot.json, blake3 f1650657af115f52ce34a18adfe1fa6998f6b128fe04dfd96287611d7e55d636.
- Run 44 frames were checked by text-only pixel sampling through door debian-run on the capture host 192.168.0.38, with the 180 degree rotation applied: phone row 0 is camera row rd4 and phone column 0 is camera column kd7. No local image read was used. No frames or contact sheets were saved.
- Shim grids appeared again: C3 clean at 26.60 s to 27.23 s with value 0x00000000.
- Kernel M0, M20 and M21 painted from 27.3 s to 33.4 s with tearing between markers.
- Grid C4 clean from 31.67 s to 31.90 s: tag C4, value 0x00000000. This is the mapped UART read at 0x16340000 offset 0x000.
- Grid C5 clean from 32.23 s to 32.50 s: tag C5, value 0xC00F5000. This is mako_timer_base from the kernel timer map.
- Grid C6 clean from 32.90 s to 33.10 s: tag C6, value 0xC00F6000. This is the VA from the fresh ml_io_map call.
- M36 held from 33.53 s to 46.50 s: vertical 3 bands starting white. M37 and grid C7 did not appear.
- The screen went dark at 46.50 s. Android returned and adb listed serial 01acf2a84f107762 in state device.

## What run 44 shows
- The mapped UART read worked: grid C4 showed 0x00000000 from 31.67 s to 31.90 s.
- The kernel timer map gave mako_timer_base 0xC00F5000 (grid C5, 32.23-32.50 s). A fresh ml_io_map call gave a different VA, 0xC00F6000 (grid C6, 32.90-33.10 s).
- The read at the fresh VA 0xC00F6000 hung: M36 held from 33.53 s to 46.50 s, M37 and grid C7 did not appear.
- So the hang is not one bad PTE. Any mapped read of the timer page hangs, at either VA, while the mapped UART page answers and the MMU-off physical read of the timer page answers (run 43). Attributes or ordering are back on the table.

## Not checked
- Which mapping attribute causes the hang (cacheability, shareability, domain or ordering).
- Whether the distributor, GIC CPU interface and GCC pages behave the same with a fresh mapping.
- The S=1 shareable mapping.

## Gate result
- tools/gate.py ran through the door. It reported 12 checks and 0 refusals.
- The gate stdout digest is blake3:0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268.
- The gate receipt is artifacts/receipts/gate-run.json, blake3 84d934f05e2b3fdcf69e1bc4dc7713854b1847733e9a7bc1a7c9f1ed6d2a0d97.

## Next step
- Inspect the mapping attributes and ordering for the timer, GIC and GCC pages against the UART page.
- Do not start a new boot run until the next probe image is built.
