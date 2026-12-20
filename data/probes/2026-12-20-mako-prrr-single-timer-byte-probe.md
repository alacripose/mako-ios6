# 2026-12-20 mako PRRR single-timer-map byte-read probe

Ticket: T-MAKO-0001 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Source
- File: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 35662 bytes, sha256 300c3ab108a030e7e8201882787b62a70661c15649ce586b98d1ad369630be8e, blake3 4966e8a0041162ccdb6c3898305e43654474bc65e0d9736ca14e6ec10cb72c56.
- Header: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.h, 7765 bytes, sha256 0b79bd33f5154f9a1d47e1b56f587923ff6ea4bbf517512300f819d09bc18848, blake3 036505ad29ebe049ea3dcbf3b5a319a57f4d556ce853e934a5645f00893d41e1.
- Order of the probe: UART control read first (C4 and E8/D6), then PRRR and NMRR reads with mrc p15, 0, r0, c10, c2, 0 and mrc p15, 0, r0, c10, c2, 1 (C5/C6), then map the timer page once only with TEX=0 C=0 B=1. Read order after the map: B=1 timer offset 0x0B byte (EF/D1), existing kernel GIC CPU page offset 0 via mako_gic_cpu_base (F9/DA), mapped timer offset 0x08 word (EE/D0), timer offset 0 (E9/D5), GIC distributor offset 0 (EC/D7), GCC offset 0 (ED/D8) last.
- Run 59 removes the plain and alias timer maps. No physical page has two memory types in this boot. The single timer map uses B=1 attr 0x00000004. GIC distributor and GCC keep the plain S=0 AP=PRW map. mako_early_probe now reads UART, PRRR and NMRR only; it no longer maps the timer.
- Same pending-label shape, byte helper mako_read8, UART control read first. sources/ is gitignored; kernel and image are tracked evidence.

## Cost
- One boot, 75 s capture, 300 s probe timeout, about 20 s watchdog after shim start. Cost stated before boot.

## Build on Debian 192.168.0.15
- Tree: /home/alacrity/mako-toolchain/src/xnu-hd2/xnu. make exited 0 on the first try.
- mach_kernel.sys: 9659016 bytes, sha256 9fa32492de338ad5103c8ea35462e96d0278ce216cb8ba26190ae4f3e1390904. Pulled to build/kernelcache.mako, blake3 8b62573a57af128d5d9196f636ef52785ffb259269ed0728879cd8a6a7c5a7d5.
- Boot image: tools/build_boot_image.py with shim/mako_boot.S produced build/mako-boot-test.img, 9963520 bytes, sha256 44e0276296d290d5fbadc105e0e73fafbf653fbec05bd21b596525a95888b1bc, blake3 e439a561e1773ce2f5101d037921fc6336ded1211acb9b3378862bde3a7c95b8.
- Receipt: artifacts/receipts/boot-image.json, blake3 a9e7292b0811ddd9d4df2af9c810fac75cbf062789078efafb0a3ca3354b6ca5.

## Capture route
- Phone: Android, serial 01acf2a84f107762, adb state device, mako, Android 9, msm8960.
- Capture: debian-fleex webcam 192.168.0.38 at 720p 30 fps H.264 MP4 faststart from MJPEG. Door verified the capture before boot.
- File: artifacts/obs/run59.mp4, 38157806 bytes, 75.0 s, sha256 fbb3b4fb4ebfb553b95af398d9989c2c744085b4846a95c071c8bf457593c1e0, blake3 a660d7d07b16e94729c396e4447d200467852c75dcf32457b0c980caa37019f6.
- Preboot: artifacts/obs/run59-preboot.json, blake3 2616c3e3b2909da87367d7b9efe7295a8ca16f9508f90f06accb4934cf3a940b.

## Run 59 capture and marker sequence
- Shim baseline E0-E7 and enable: F1 0x00001594, F2 0x0022BB7F, F3 0x000078E2, F4 0x0072A3A2, F5 1, F6 1, F7 0x01000101.
- UART control: C4 0x00000000 at 35.03-35.33 s; E8 0xFFFFFFFF at 35.90-36.00 s; D6 0x00000000 at 36.57-36.60 s. UART returned zero.
- Remap registers: PRRR C5 0x00000000 at 36.70-37.23 s; NMRR C6 0x00000000 at 37.33-37.83 s.
- Single timer map: C8 attr 0x00000004, C9 VA 0xC00F5000, D3 PTE 0x0200A016, A3 PTE 0x0200A016, A4 VA 0xC00F5000. No plain or alias timer map exists in this boot.
- B=1 timer offset 0x0B byte: EF 0xFFFFFFFF from 40.97 s transition and held from 42.40 s to dark at 46.83 s. D1 never appeared: the byte read at offset 0x0B hung on the single timer map.
- Not reached: existing kernel GIC CPU page F9/DA, mapped timer offset 0x08 word EE/D0, timer offset 0 E9/D5, GIC distributor EC/D7, GCC ED/D8.
- Text-only frame scan every frame 34.8-43.2 s over ssh confirmed C4, E8, D6 0x00000000 at 36.57-36.60 s, C5 0, C6 0, C8 4, C9 0xC00F5000, D3/A3 0x0200A016, A4 0xC00F5000, EF 0xFFFFFFFF from 42.40 s. No local image read, no frames or sheets.
- Android returned; probe final ok true, bootOk true, backOk true.
- Reading: a single timer map with B=1 attributes still hangs on a byte read at offset 0x0B. Same-boot aliasing with different memory types is not required for the hang. PRRR and NMRR both read 0x00000000, so the remap fields are all zero and the descriptor TEX, C and B bits do not select distinct memory types on this boot. That is consistent with all three earlier memory-type tests hanging the same way. It does not by itself prove the exact memory type selected.

## Prose and lifestream
- prose-fundamentals tools holds only the gate and rule files, with no writer script. Rules applied and gate run.
- Lifestream refused --as juno as roster-row-absent. Recorded as the door answer and not retried.

## Gate
- tools/gate.py ran through the door after the records were written. It reported 12 checks and 0 refusals.
- Gate stdout digest blake3:0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268; saved in data/run59/gate59-stdout.txt.
- Gate receipt artifacts/receipts/gate-run.json updated for run 59; port status came from tools/port.py status (exit 3 expected, boot blocked) and docs/NEXT-STEP.md and site/index.html were regenerated.
