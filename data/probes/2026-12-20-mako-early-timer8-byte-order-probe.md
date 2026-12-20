# 2026-12-20 mako early mapped timer 0x08 and byte-read order probe

Ticket: T-MAKO-0001 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Source
- File: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 37735 bytes, sha256 21366d948103a1c7decd8d6dcb3921e126545169d709d4f6d20d0c3cd4e47db1, blake3 86f9e52a6834c58fdb799519301ad19cbbb06c49c0a1b7b48f92a75bde666477.
- Header: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.h, 7765 bytes, sha256 0b79bd33f5154f9a1d47e1b56f587923ff6ea4bbf517512300f819d09bc18848, blake3 036505ad29ebe049ea3dcbf3b5a319a57f4d556ce853e934a5645f00893d41e1.
- New early probe: mako_early_probe runs in mako_interrupt_init before mako_gic_dist_init. It does UART control read first (C4 and E8/D6), maps the plain timer page (C8/C9/D3), then reads timer offset 0x08 straight after the map (pending FC, result DB). This is before mako_gic_dist_init and before any GIC, GCC, alias or B=1 map or init.
- Later reads in mako_gic_dist_init reuse the same timer VA and PTE from mako_early_probe. Order: B=1 timer offset 0x0B byte (EF/D1), existing kernel GIC CPU page offset 0 via mako_gic_cpu_base (F9/DA), B=1 timer offset 0x08 word (EE/D0), alias timer offset 0x08 word (EB/D9), plain timer offset 0x08 word (EA/D4), plain timer offset 0x0B byte (F8/D2), timer offset 0 (E9/D5), GIC distributor offset 0 (EC/D7), GCC offset 0 (ED/D8) last.
- Same maps and PTEs as run 57; UART control read first; pending label before each read; byte helper mako_read8 kept from run 57; sources/ is gitignored; kernel and image are tracked evidence.

## Base check
- UART mapped at mako_uart_base (ml_io_map 0x16340000, PTE A0 0x16340012). Plain timer VA 0xC00F5000 has PTE D3 0x0200A012. Alias timer VA 0xC00FB000 has PTE A5 0x0200A052. B=1 timer VA 0xC00FC000 has PTE A3 0x0200A016. GIC distributor PTE A1 0x02000012. GCC PTE A2 0x00900012.
- Existing mapped pages checked in run 57: kernel maps UART, GIC distributor and GIC CPU through ml_io_map before this probe; timer, DGT, MDP4 and DSI0 later. UART is not the only mapped device page.

## Cost
- One boot, 75 s capture, 300 s probe timeout, about 20 s watchdog after shim start. Cost stated before boot.

## Build on Debian 192.168.0.15
- Tree: /home/alacrity/mako-toolchain/src/xnu-hd2/xnu. make exited 0 on the first try.
- mach_kernel.sys: 9659152 bytes, sha256 fa2fdc88331effea85161efbec61502a47b4c469bff3789d9a19b1ec8b5de3e1. Pulled to build/kernelcache.mako, blake3 a6703806861917c003fdc70ee6586a3c5157815c1ac6acf2c53adf4a2841b65c.
- Boot image: tools/build_boot_image.py with shim/mako_boot.S produced build/mako-boot-test.img, 9963520 bytes, sha256 fbd59bdda54fb4d3f8e04eb3d8c1d7c21063db89e744ac2832f84d46f14f7253, blake3 f72d6896286f1039e2f7d993d8b0c903b2883bf2401741cb60c243f0bb758150.
- Receipt: artifacts/receipts/boot-image.json, blake3 879bcd2a073ba3a102a1e30b7cd8dcbca44f98e548b12088e64f8126b442478a.

## Capture route
- Phone: Android, serial 01acf2a84f107762, adb state device, mako, Android 9, msm8960.
- Capture: debian-fleex webcam 192.168.0.38 at 720p 30 fps H.264 MP4 faststart from MJPEG. Door verified the capture before boot.
- File: artifacts/obs/run58.mp4, 39942179 bytes, 75.0 s, sha256 38456135c05d44184ce71415cc0e713579c825be1428e964b64820a96f50ece3, blake3 87e329cceafd810b54228b90904e6df9d753a0d325982dbacab6711143e4af0a.
- Preboot: artifacts/obs/run58-preboot.json, blake3 c16252e2fdb14d24d48c3cb95ca2cad17f1212c2894a8ab1ad0a622682985ab1.

## Run 58 capture and marker sequence
- Shim baseline E0-E7 and enable: F1 0x00001594, F2 0x0022BB18, F3 0x000078E2, F4 0x0072A393, F5 1, F6 1, F7 0x01000101.
- Early probe: C4 0x00000000 at 35.60-35.70 s; E8 0xFFFFFFFF at 36.13 s; D6 0x00000000 at 36.60-36.70 s (UART control read returned zero). C8 attr 0, C9 timer VA 0xC00F5000, D3 plain timer PTE 0x0200A012.
- Straight after the timer map: FC 0xFFFFFFFF from 38.53 s, held to dark at 47.13 s. DB never appeared: the early mapped timer read at offset 0x08 hung before mako_gic_dist_init.
- Not reached: B=1 timer byte 0x0B EF/D1, existing kernel GIC CPU page F9/DA, B=1 timer word 0x08 EE/D0, alias timer word 0x08 EB/D9, plain timer word 0x08 EA/D4, plain timer byte 0x0B F8/D2, timer offset 0 E9/D5, GIC distributor EC/D7, GCC ED/D8.
- Main decoder showed clean grids poorly; text-only frame scan every frame 35.2-38.8 s over ssh showed C4, E8, D6 0x00000000 at 36.60-36.70 s, C8/C9/D3, then FC from 38.53 s. No local image read, no frames or sheets.
- Android returned; probe final ok true, bootOk true, backOk true.
- Reading: the early mapped read at offset 0x08 hangs right after the map, so the cause is not later kernel device setup. The same offset answered in the shim with the MMU off. These records do not separate translation from the first mapped timer access, and do not prove a prefetch or speculative access.

## Prose and lifestream
- prose-fundamentals tools holds only the gate and rule files, with no writer script. Rules applied and gate run.
- Lifestream refused --as juno as roster-row-absent. Recorded as the door answer and not retried.

## Gate
- tools/gate.py ran through the door after the records were written. It reported 12 checks and 0 refusals.
- Gate stdout digest blake3:0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268; saved in data/run58/gate58-stdout.txt.
- Gate receipt artifacts/receipts/gate-run.json updated for run 58; port status came from tools/port.py status (exit 3 expected, boot blocked) and docs/NEXT-STEP.md and site/index.html were regenerated.
