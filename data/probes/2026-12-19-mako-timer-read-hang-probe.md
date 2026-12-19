# 2026-12-19 mako timer control read hang probe

Ticket: T-MAKO-0002 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Rule carried into this run
- The known-good control read goes first, then one unknown read. Say the cost out loud before the boot.
- Cost said before run 42: if the timer read hangs, the distributor read is not reached, and run 42 answers only the timer question.

## Source
- File: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 31426 bytes, sha256 7c246d116df7eaba4c0a0eea5488cdde58783a8b9b646172b8c70d952e519920, blake3 023569b585afca5223e940addd3d10d993e821a0f6e63619980f392b6b57d704.
- Header: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.h, 7765 bytes, sha256 0b79bd33f5154f9a1d47e1b56f587923ff6ea4bbf517512300f819d09bc18848, blake3 036505ad29ebe049ea3dcbf3b5a319a57f4d556ce853e934a5645f00893d41e1.
- Order of the probe: M20, M21, UART map. M36 sits before the timer control read at 0x0200A000 offset 0x000, M37 sits after it and grid 0xB5 would show the first word. M38 sits before the distributor read at 0x02000000 offset 0x000, M39 sits after it and grid 0xB6 would show the first word. Then loop and let the watchdog reset the phone.
- The GCC reads and the GIC CPU interface read are not in this boot.
- sources/ is gitignored. The kernel and boot image are the tracked build evidence.

## Build on Debian 192.168.0.15
- Tree: /home/alacrity/mako-toolchain/src/xnu-hd2/xnu.
- Command: make -j8 TARGET_CONFIGS with debug arm apq8064_mako, plus the existing toolchain variables and LD=/home/alacrity/mako-toolchain/bin/ld64-driver.
- make exited 0 on the first try.
- mach_kernel.sys: 9658728 bytes, sha256 53cdeca29d510a97f93274c52462281c2c57280b1b77ca252e98e4c237124f7e. Pulled to build/kernelcache.mako, blake3 9d031a1941d7ca7a5c472f0c1622ddd0fd473ce3c32f63b33bcc63d275a4a8df.
- Boot image: tools/build_boot_image.py with shim/mako_boot.S produced build/mako-boot-test.img, 9963520 bytes, sha256 e6b95cfaba36158a096fa6e8bf4a97733e68073cf3ac5a663921049da6b47fb4, blake3 bc7e78468684eb059c93786c20779399415a5f1f45effb44812b5f4bbbd08000.
- Receipt: artifacts/receipts/boot-image.json, blake3 1191e764569f433fa80edcfbd918100b1f1b3a0e0054faf797c541d315a7d786.

## Capture route
- Phone: Android, serial 01acf2a84f107762, adb state device, mako, Android 9, msm8960.
- Capture: debian-fleex webcam 192.168.0.38 at 720p 30 fps H.264 MP4 faststart from MJPEG.
- The door verified the capture before boot.

## Run 42 capture and marker sequence
- File: artifacts/obs/run42.mp4, 42026102 bytes, 75.0 s, sha256 c9fe9a9e0f010afb160b5a5de85dd60efdf745143f8bd3b76ea1c950e9210121, blake3 f9160670a69a9292bc64830c45c653667443536b9c8d8157274645e226d5fdbb.
- Preboot receipt: artifacts/obs/run42-preboot.json, blake3 0b4bd1e51e94a96a37a9ca962cc078fddd1bd17b7a8a52884aca2564e5c098ea.
- Run 42 frames were checked by text-only pixel sampling through door debian-run on the capture host 192.168.0.38. No local image read was used. No frames or contact sheets were saved.
- M0 solid white held from 37.27 s to 38.70 s. M20 centre cross painted from 38.77 s to 40.4 s. M21 diagonal split painted from 40.5 s to 41.03 s.
- M36 held from 41.03 s to 57.23 s with pattern 11100111 in all five rows. At 45.0 s and 56.7 s the middle two cell columns read 1 (black) and the other cells read about 70 to 154 (white). This is M36, vertical 3 bands starting white.
- The screen went dark at 57.23 s. Android returned and adb listed serial 01acf2a84f107762 in state device.
- No grid 0xB5 appeared. M37, grid 0xB5, M38 and grid 0xB6 were not reached.

## What run 42 shows
- M36 sits before the timer control read at 0x0200A000 offset 0x000, and grid 0xB5 would have followed that read. M36 held for about 16.2 s and no grid appeared, so the timer page first word read hung with MMU on.
- Run 38 and run 39 showed the GIC distributor page at 0x02000000 hangs. Run 41 showed the GIC CPU interface page at 0x02002000 hangs. Run 40 showed the GCC page at 0x00900000 hangs. Run 42 now shows the timer page at 0x0200A000 hangs too. The UART page at 0x16340000 answers.
- The distributor read was not made. The timer read came first and hung, so run 42 does not repeat the distributor result.

## Not checked
- The distributor page at 0x02000000 offset 0x000 in this boot.
- The APQ8064 power-domain and clock state of the timer, GIC and GCC pages.
- The S=1 shareable mapping.

## Gate result
- tools/gate.py ran through the door. It reported 12 checks and 0 refusals.
- The gate stdout digest is blake3:0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268.
- The gate receipt is artifacts/receipts/gate-run.json, blake3 045caa6fe7af3761e92671faff70fe23bd775e0477b4e6d6e1ceb1b537a1d05b.

## Next step
- Four device pages hang on a first read while the UART page answers. The common path is the mmap or the peripheral region, not one GIC page.
- Do not start a new boot run until the next probe image is built.
