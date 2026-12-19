# 2026-12-19 mako MMU-off shim read probe

Ticket: T-MAKO-0002 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Rule carried into this run
- The known-good control read goes first, then one unknown read. Say the cost out loud before the boot.
- Cost said before run 43: if the UART read hangs in the shim, the screen stays white M0 and no page is tested. If a later read hangs, the reads after it are not reached, and the previous grid stays on screen.
- Order set for run 43: UART, GCC, GIC distributor, timer. This is the split test: mapped MMU-on read versus physical MMU-off read.

## Source
- Shim: shim/mako_boot.S, 7362 bytes, sha256 2a5b1e5bcf8905a17a97a69caf601d1941dcc9987c4f3d8aa0e6ec13df69d4a2, blake3 7cc47fa492dee223b5388a0028d4679b8fca2e8a9ff33a516d4d8b365f8e956f. This is the only source change.
- Kernel: unchanged from run 42. sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c stays 31426 bytes, sha256 7c246d116df7eaba4c0a0eea5488cdde58783a8b9b646172b8c70d952e519920, blake3 023569b585afca5223e940addd3d10d993e821a0f6e63619980f392b6b57d704. The kernel was not rebuilt.
- Shim probe: after the watchdog, the framebuffer control block, the white M0 paint and the MDP4 DMA_P table, the shim reads the first word of each page with the MMU off and calls paint_grid right after each read. The reads are UART 0x16340000 grid C0, GCC 0x00900000 grid C1, GIC distributor 0x02000000 grid C2, timer 0x0200A000 grid C3. Then it prints the UART line and jumps to XNU __start physical.
- paint_grid draws a 5x8 bit grid on the 0x82000000 buffer with stride 0x900 and height 1280. Row 0 is the tag byte, rows 1 to 4 are value bits 31 to 0. White is 1, black is 0. Same cell layout as the kernel mako_marker_word grid.
- sources/ is gitignored. The kernel and boot image are the tracked build evidence.

## Build on Debian 192.168.0.15
- Tree: /home/alacrity/mako-toolchain/mako-ios6 and /home/alacrity/mako-toolchain/src/xnu-hd2/xnu.
- make was not run. The kernel digest was checked and matches run 42.
- mach_kernel.sys: 9658728 bytes, sha256 53cdeca29d510a97f93274c52462281c2c57280b1b77ca252e98e4c237124f7e, blake3 9d031a1941d7ca7a5c472f0c1622ddd0fd473ce3c32f63b33bcc63d275a4a8df.
- Boot image: tools/build_boot_image.py with shim/mako_boot.S assembled the new shim and the same kernel into build/mako-boot-test.img, 9963520 bytes, sha256 ebae639e6da83b4326b98a404c8c1c80def93f84ec76689704f5e4a4e00ada2e, blake3 2cde19afbc9c0bd5e2772f66cb2339bdcef507b5cbaa8725513e10d8e048ff00.
- Receipt: artifacts/receipts/boot-image.json, blake3 f7a3aa5dc8a03c47d268965a4cbb503c12012cd7ea51d97f660bdfa139a979b8.

## Capture route
- Phone: Android, serial 01acf2a84f107762, adb state device, mako, Android 9, msm8960.
- Capture: debian-fleex webcam 192.168.0.38 at 720p 30 fps H.264 MP4 faststart from MJPEG.
- The door verified the capture before boot.

## Run 43 capture and marker sequence
- File: artifacts/obs/run43.mp4, 39457413 bytes, 75.0 s, sha256 37aac51910fe6c8628c4885776f81edeffdc5f49117b18eb29bb12295a5f4fed, blake3 bc203a080c0c8a71f2aecd8546aa419374fd5e84fa41c8ec920f8d97be7cf5b1.
- Preboot receipt: artifacts/obs/run43-preboot.json, blake3 6598c43bb337caff7825c66d3a3e7638cdcb04466c37e5faa02ca4d9762cd821.
- Run 43 frames were checked by text-only pixel sampling through door debian-run on the capture host 192.168.0.38. No local image read was used. No frames or contact sheets were saved.
- Grid decode note: the earlier grid notes assumed the camera rows ran top to bottom. The M21 partial frames show the camera view is rotated 180 degrees from the phone: phone row 0 is camera row rd4 and phone column 0 is camera column kd7. With that rotation the shim grids decode cleanly.
- Frame 30.93 s: mid-paint of grid C0 (UART). Phone row 0 was the C0 tag 11000000; the rows below were still the old white M0 paint.
- Frames 30.97 s to 31.60 s: the shim painted grids C1 and C2 between sampled frames, then grid C3. From 31.00 s to 31.60 s the screen showed tag C3 (11000011) in phone row 0 and 00000000 in rows 1 to 4. That is the timer first word, value 0x00000000. White cells read about 162 to 193, black cells read 1 to 2.
- 31.63 s to 34.8 s: the unchanged kernel painted M0, M20 and M21 with tearing between markers.
- M36 held from 34.80 s to 50.97 s: vertical 3 bands starting white. The screen went dark at 50.97 s and Android returned. adb listed serial 01acf2a84f107762 in state device.

## What run 43 shows
- With the MMU off in the shim, all four first-word reads returned: UART 0x16340000, GCC 0x00900000, GIC distributor 0x02000000 and timer 0x0200A000. No read hung. The timer read returned 0x00000000 (grid C3 clean for 0.60 s).
- The unchanged kernel then hung at its timer read at 0x0200A000 offset 0x000 with the MMU on: M36 held from 34.80 s to 50.97 s.
- Same page, same offset, same offset 0 read: physical MMU-off returns 0x00000000, mapped MMU-on hangs. So the pages are up and powered; the fault is the mapped read path.
- The UART, GCC and distributor values in the shim were painted for less than one sampled frame each and were not decoded. Their reads returned because grid C0 was painted after the UART read and grid C3 was painted after the GCC, distributor and timer reads.

## Not checked
- The UART, GCC and GIC distributor first-word values with the MMU off.
- Which mapping attribute causes the hang (cacheability, shareability, domain, or ordering).
- The S=1 shareable mapping.

## Gate result
- tools/gate.py ran through the door. It reported 12 checks and 0 refusals.
- The gate stdout digest is blake3:0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268.
- The gate receipt is artifacts/receipts/gate-run.json, blake3 35ec718533241d3ac4c4551fb6813e6d1075eaacd7707f53c5ca869ec6847aa5.

## Next step
- Inspect the pmap mapping and attributes for ml_io_map device pages and compare with the UART mapping, which answers with the MMU on.
- Do not start a new boot run until the next probe image is built.
