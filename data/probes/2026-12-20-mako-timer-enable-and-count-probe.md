# 2026-12-20 mako timer enable and count probe (run 50)

Ticket: T-MAKO-0002 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Rule carried into this run
- The known-good UART control read goes first, then the unknown timer map read. State the cost before each boot.
- No temp, tmp or .work path anywhere; every file stays in the project folder through the door.
- Decoder piped to python3 stdin over ssh on capture host 192.168.0.38; no temp file; no local image read; no frames or sheets.
- pmap_map_device_attr and the kernel source are unchanged from run 49.

## Cost stated before the single boot
- One boot of the phone with the run 50 image, a 75 s capture on the capture host, a 300 s probe timeout, and a watchdog reset about 20 s after the shim starts. The probe should return the phone to Android.

## Source and build
- Shim: shim/mako_boot.S, 10634 bytes, sha256 d48de1af71bc24408427fc4ba1f4f0d9b8d3640a9e976d98420928233b0b76ae, blake3 999a4760a7f6bd9a082b1ed376d51aeb7325577ebcca62cc51bc0b1a9c5d8ad1. Run 50 adds MMU-off writes GPT_ENABLE at 0x0200A00C bit 0 and DGT_ENABLE at 0x0208A02C bit 0 (read-modify-write, dsb sy), then reads F0 SPSS_TIMER_STATUS 0x0200A088, F1 GPT_COUNT 0x0200A008, F2 DGT_COUNT 0x0208A028, hold_long, F3 GPT_COUNT, F4 DGT_COUNT, F5 GPT_ENABLE, F6 DGT_ENABLE, F7 SPSS_TIMER_STATUS. r4 is reloaded before every access.
- Kernel: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c unchanged from run 49, 33051 bytes, sha256 17586fa14c05313713cddcbb32420296541e4bf4937b9937ae100023b5bc5d79, blake3 91e8fc8ee4500da7765e1d9d9be4e8f600684d87b2fef8b87f0b31fc75c6d92a.
- Kernel binary mach_kernel.sys: 9658832 bytes, sha256 bc6a9d1cf8223b863a62d699db3262d2f238771e3b31516d9b38133663b39f0a, blake3 b4a5cf67efe9c2c0b7cf3e84b3ae74ced6b08937bd8a74c253e5f6ca010d8af8.
- Build on Debian 192.168.0.15 through door debian-write and debian-run: shim copied byte-identical (blake3 999a4760a7f6bd9a082b1ed376d51aeb7325577ebcca62cc51bc0b1a9c5d8ad1), build_boot_image.py exit 0.
- Image build/mako-boot-test.img: 9963520 bytes, sha256 7e760467ae81025c797f728230bfd80ab228c9971663599609aa03baf4965a5b, blake3 bf626724ffcd2dbc7f2ff90b5112a06cb6dedece79a6c16df726b4fd0468f84f. Receipt artifacts/receipts/boot-image.json blake3 685ec3f92248ca9655922b77079bb556236cbc11e022e23d1a46072cf84e8353.

## Run 50 capture
- File artifacts/obs/run50.mp4: 44402092 bytes, 75.000000 s, 2250 frames, sha256 28bf6b06dc4b07f4ef38a2bbfc96b1e89a88d1d7dda43bbf7d72a1fc1909c95e, blake3 2196ae6e00239baac0db4407d64cffcf421bc4788a0637fc719864fa31259d66.
- Preboot receipt artifacts/obs/run50-preboot.json blake3 8703ebcf16ac90e1cec84cf5e41f0a5b15908ff663c5732d85726c115c9fc80c.
- Probe log data/door/run50-probe.log; run_probe final ok true, bootOk true, backOk true, captureFinished true; Android returned as mako serial 01acf2a84f107762.
- Decoder data/run50/decode50.py piped to python3 stdin over ssh on capture host 192.168.0.38; 180 degree rotation applied; no temp file, no local image read, no frames or sheets.

## Decoded grids (clean runs)
Baseline before the enable stores:
- E0 GPT_COUNT 0x00000000 at 27.90-28.03 s.
- E1 GPT_ENABLE 0x00000000 at 28.07-28.23 s.
- E2 SPSS_TIMER_STATUS 0x01000000 showed with a noisy tag as E3 val 01000000 at 28.27-28.43 s; E3 DGT_CLK_CTL 0x00000003 was clean at 28.47-28.57 s.
- E4 DGT_ENABLE 0x00000000 at 28.63-28.73 s.
- E5 DGT_COUNT 0x00000000 at 28.77-29.33 s.
- E6 GPT_COUNT 0x00000000 at 29.40-29.50 s; E7 DGT_COUNT 0x00000000 at 29.57-29.67 s.
After the enable stores:
- F1 GPT_COUNT 0x00001593 at 29.93-30.03 s.
- F2 DGT_COUNT 0x0022BA91 at 30.10-30.60 s.
- F3 GPT_COUNT 0x000078E1 at 30.70-30.80 s.
- F4 DGT_COUNT 0x0072A2A9 at 30.87-30.97 s.
- F5 GPT_ENABLE 0x00000001 at 31.03-31.13 s.
- F6 DGT_ENABLE 0x00000001 at 31.17-31.30 s.
- F7 SPSS_TIMER_STATUS 0x01000101 at 31.33-31.47 s.
- F0 SPSS_TIMER_STATUS after enable did not decode as a clean grid (gap 29.67-29.93 s). The F5 and F6 readbacks and F7 confirm both enable bits.
- C3 timer page 0x0200A000 offset 0 = 0x00000000 at 31.53-32.13 s.
Kernel grids:
- C4 0x00000000 at 36.20-36.30 s: first mapped UART control read.
- C8 0x00000000 at 36.40-36.83 s: device type TEX=0 C=0 B=0 S=0 AP kept.
- C9 0xC00F5000 at 37.17-37.37 s: fresh timer VA.
- D3 0x0200A012 at 37.80-37.90 s: live L2 PTE valid, AP=PRW, S=0.
- D1 0x00000000 at 38.37-38.40 s: second mapped UART control read.
- After D1 the marker M36 held until dark at 47.90 s; no M37 and no grid D2. The mapped read at 0xC00F5000 offset 0 still hung after both timers were enabled.

## What run 50 proved
- Setting GPT_ENABLE bit 0 and DGT_ENABLE bit 0 made both counters run.
- GPT_COUNT went from 0x00001593 (5523) to 0x000078E1 (30945): delta 25422 counts. At the 32768 Hz sleep clock from the device tree, 25422 counts is 0.7758 s.
- DGT_COUNT went from 0x0022BA91 (2275985) to 0x0072A2A9 (7516841): delta 5240856 counts. At 27 MHz / 4 = 6.75 MHz from DGT_CLK_CTL=3, 5240856 counts is 0.7764 s.
- Both deltas cover the same hold_long interval, within 0.0006 s. This confirms the sleep clock route to GPT at 32768 Hz and the 27 MHz / 4 DGT clock at 6.75 MHz.
- SPSS_TIMER_STATUS readback 0x01000101 has DGT_EN bit 0 = 1, GPT_EN bit 8 = 1, and bit 24 = 1; bit 24 still has no name in the records.
- The enable did NOT fix the mapped timer read hang. The plain S=0 AP=PRW map still has live PTE 0x0200A012; the mapped read at 0xC00F5000 offset 0 still hung while mapped UART reads returned 0x00000000 before and after.
- So the timer block needs both enable bits for its counters to run, and the sleep clock route is present. The remaining fault is on the mapped read path with the MMU on, not in the timer enable or the clock.

## Not checked
- The meaning of SPSS_TIMER_STATUS bit 24 (0x01000000).
- Why the mapped timer read at offset 0 hangs while the MMU-off read at 0x0200A000 offset 0 returns 0x00000000.
- Timer register reads after the enable with the MMU on (the kernel reads offset 0 only).
- Other timer pages (GIC/GCC) with the plain S=0 AP=PRW map and PTE readback.

## Gate result
- tools/gate.py ran through the door after the records were written. It reported 12 checks and 0 refusals.
- Gate stdout digest blake3:0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268; saved in data/run50/gate50-stdout.txt.
- Gate receipt artifacts/receipts/gate-run.json updated for run 50; port status came from tools/port.py status (exit 3 expected, boot blocked) and docs/NEXT-STEP.md and site/index.html were regenerated.

## Next step
- Probe why the mapped timer read hangs with MMU on while MMU-off reads at the same offset return 0. Read GPT_COUNT at offset 0x08 after the kernel map, and compare the mapped timer read with the mapped UART read and with mapped GIC/GCC reads.
