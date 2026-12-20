# 2026-12-20 mako B=1 timer 8-word and byte-read order probe

Ticket: T-MAKO-0001 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Source
- File: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 36796 bytes, sha256 349e01f6b614a0e22b20a618206e16e367a25af49eb3389e2c1daa25ec48e2bf, blake3 3ca63b0226daffe68c8eb8c8cd3f88c9167dd1718b268ad7faba33250edc2953.
- Header: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.h, 7765 bytes, sha256 0b79bd33f5154f9a1d47e1b56f587923ff6ea4bbf517512300f819d09bc18848, blake3 036505ad29ebe049ea3dcbf3b5a319a57f4d556ce853e934a5645f00893d41e1.
- Order of the probe: UART offset 0 (E8/D6), B=1 timer offset 0x08 word (EE/D0), B=1 timer offset 0x0B byte (EF/D1), plain timer offset 0x08 word (EA/D4), plain timer offset 0x0B byte (F8/D2), timer offset 0 (E9/D5), GIC distributor offset 0 (EC/D7), existing kernel GIC CPU page offset 0 (F9/DA), GCC offset 0 (ED/D8) last.
- A new helper mako_read8 does a volatile byte read. The two byte reads run after their word reads on the same timer page offset 0x0B.
- Existing mapped device pages: the kernel calls ml_io_map for UART, GIC distributor and GIC CPU before this probe, and for timer, DGT, MDP4 and DSI0 later. UART is not the only mapped device page. Run 57 reads the existing GIC CPU page at offset 0 through mako_gic_cpu_base, which mako_interrupt_init maps with ml_io_map.
- Same maps, PTEs and pending-label shape as run 56. sources/ is gitignored; the kernel and image are tracked evidence.

## Base check
- UART is mapped at mako_uart_base (ml_io_map 0x16340000, PTE A0 0x16340012). Plain timer VA 0xC00F5000 has PTE D3 0x0200A012. Alias timer VA 0xC00FB000 has PTE A5 0x0200A052. B=1 timer VA 0xC00FC000 has PTE A3 0x0200A016. GIC distributor has PTE A1 0x02000012. GCC has PTE A2 0x00900012.

## Cost
- One boot, 75 s capture, 300 s probe timeout, about 20 s watchdog after shim start. Cost stated before boot.

## Build on Debian 192.168.0.15
- Tree: /home/alacrity/mako-toolchain/src/xnu-hd2/xnu. make exited 0 on the first try.
- mach_kernel.sys: 9658920 bytes, sha256 3ca6e0dd50409a70d6870047f2edfecee821f0d6b716c1c1dc23e4a2e1c20bd4. Pulled to build/kernelcache.mako, blake3 0bcc5be3818980b6c3f06c3ed32c865edf31adb37b64e75d2bc231e8c7415dc9.
- Boot image: tools/build_boot_image.py with shim/mako_boot.S produced build/mako-boot-test.img, 9963520 bytes, sha256 fbb4b4ab32613624cffa8d6bf127e5d0bdeec5af910246fa9dde8a7688c0c912, blake3 e39ae127f3a0a3e7378c9f96922f80ad5546679064b8c0deddffb0d3db28d142.
- Receipt: artifacts/receipts/boot-image.json, blake3 5b3552e1cd001ecce09fc75f3b4c4a8935242a949a0b6e028dedfb44123b747e.

## Capture route
- Phone: Android, serial 01acf2a84f107762, adb state device, mako, Android 9, msm8960.
- Capture: debian-fleex webcam 192.168.0.38 at 720p 30 fps H.264 MP4 faststart from MJPEG. The door verified the capture before boot.
- File: artifacts/obs/run57.mp4, 41900489 bytes, 75.0 s, sha256 ba15649677d10e99ef5da364280b758b06dcb13df87d5122500a06545b266f71, blake3 72d0c6b4435677112e249104d8ff303f2958713a468b7f406aeed93998b3e8f1.
- Preboot: artifacts/obs/run57-preboot.json, blake3 1d0a6e9a890727cc5d710efb8f4b642e8d0b6eb7728de9bd1233c4de67638167.

## Run 57 capture and marker sequence
- Shim baseline E0-E7 and enable: F1 0x00001594, F2 0x0022BB62, F3 0x000078E2, F4 0x0072A3CA, F5 1, F6 1, F7 0x01000101.
- Kernel maps: C4 0, C8 0, C9 timer VA 0xC00F5000, D3 0x0200A012, A0 0x16340012, A1 0x02000012, A2 0x00900012, A5 0x0200A052, A6 0xC00FB000, A3 0x0200A016, A4 0xC00FC000.
- Reads: E8 0xFFFFFFFF at 45.50 s, then D6 0x00000000 at 46.00-46.10 s. UART offset 0 returned zero. EE 0xFFFFFFFF at 46.50 s held to dark at 51.20 s; D0 never appeared: B=1 timer offset 0x08 word read hung.
- Byte reads EF/D1 (B=1 timer offset 0x0B), plain timer word EA/D4, plain timer byte F8/D2 (offset 0x0B), timer offset 0 E9/D5, GIC distributor EC/D7, existing kernel GIC CPU page F9/DA and GCC ED/D8 were not reached.
- Main decoder skipped the clean E8 and D6 grids. A text-only frame scan over ssh at every frame from 45.2 to 46.7 s showed E8, D6 0x00000000 at 46.00-46.10 s, then EE from 46.50 s. No local image read, no frames or sheets.
- Android returned; probe final ok true, bootOk true, backOk true.

## Prose and lifestream
- prose-fundamentals tools holds only the gate and rule files, with no writer script. Rules applied and gate run.
- Lifestream refused --as juno as roster-row-absent. Recorded as the door answer and not retried.

## Gate
- tools/gate.py ran through the door after the records were written. It reported 12 checks and 0 refusals.
- Gate stdout digest blake3:0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268; saved in data/run57/gate57-stdout.txt.
- Gate receipt artifacts/receipts/gate-run.json updated for run 57; port status came from tools/port.py status (exit 3 expected, boot blocked) and docs/NEXT-STEP.md and site/index.html were regenerated.
