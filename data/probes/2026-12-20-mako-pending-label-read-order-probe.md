# 2026-12-20 mako pending-label read order probe (run 54)

Ticket: T-MAKO-0002 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Rule carried into this run
- The known-good UART control read goes first, then the unknown reads. State the cost before the boot.
- No temp, tmp or .work path anywhere; every file stays in the project folder through the door.
- Decoder piped to python3 stdin over ssh on capture host 192.168.0.38; no temp file; no local image read; no frames or sheets.
- Same maps and PTEs as run 53. Run 54 changes the probe shape after the third hang: paint a pending label grid before each read (E8..ED with value 0xFFFFFFFF), then the result grid after the read returns. The last pending label names the read that hung. Shim unchanged from run 50.

## Cost stated before the single boot
- One boot of the phone with the run 54 image, a 75 s capture on the capture host, a 300 s probe timeout, and a watchdog reset about 20 s after the shim starts. The probe should return the phone to Android.

## Source and build
- Kernel source: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 35555 bytes, sha256 d8cf9eb5315c2601ae6a3c044d27be230036c16768f98436209123aaed19faf2, blake3 f89582e23c6121d02c03a89906e38285a4cd40e27448cc2d30ece625fae42647. Maps and PTEs are the same as run 53 (plain timer, GIC distributor, GCC, UART, and a second timer map with TEX=1, C=0, B=0, S=0, AP kept, attr 0x00000040). Pending labels: E8 UART offset 0, E9 timer offset 0, EA plain timer offset 0x08, EB alias timer offset 0x08, EC GIC distributor offset 0, ED GCC offset 0; value 0xFFFFFFFF. Result tags: D6, D5, D4, D9, D7, D8; GCC last. Read order: UART offset 0, timer offset 0, plain timer offset 0x08, alias timer offset 0x08, GIC distributor offset 0, GCC offset 0 last. Shim is the same as run 50.
- Kernel build on Debian 192.168.0.15 through door debian-write and debian-run: make exited 0. mach_kernel.sys 9658832 bytes, sha256 a5b4bf2edf0b3fe7b9c631b42cdf1a12775982259c147ea9529370f7c3029443, blake3 96245724fc0a4dbec0334048d63dadaceace80362731ddef44940ac24d716c40. build/kernelcache.mako matches.
- Boot image build/mako-boot-test.img: 9963520 bytes, sha256 e1c188a8554b0696d5776c36c443954fb1d014d321db036370e257ba91821879, blake3 ec80b61d69fdcef124913be3c4b88f6c2029248541a3e3a7b34e804cdc68ff62. Receipt artifacts/receipts/boot-image.json blake3 267b387a22c607c68c371fdd9cf319ec1925e3a845b469fee89c8eb04914f1a4.

## Run 54 capture
- File artifacts/obs/run54.mp4: 40505138 bytes, 75.000000 s, 2250 frames, sha256 4d01704483183a03a7061986c295d3f0c5699a6dca8e5a3dc11d5a30b1208abb, blake3 67ce4f9b7e777992d543c273037aef79b22f06c67d4560cd2c2614e3fed87d50.
- Preboot receipt artifacts/obs/run54-preboot.json blake3 8a8d96112fb69dd0b59b5d24d1a740e150e974bfa3199a8c4d7c5f481ae9515b.
- Probe log data/door/run54-probe.log; run_probe final ok true, bootOk true, backOk true, captureFinished true; Android returned as mako serial 01acf2a84f107762.
- Decoder data/run54/decode54.py piped to python3 stdin over ssh on capture host 192.168.0.38; 180 degree rotation applied; no temp file, no local image read, no frames or sheets. A second text-only frame sampling at 0.25 s steps over the same ssh pipe read frames from 41.30 s to 49.40 s because the main decoder threshold skipped the clean E8 and E9 grids (some cells fell in its mid brightness band).

## Decoded grids (clean runs)
Shim before kernel (same enables as run 50):
- E0 GPT_COUNT 0x00000000, E1 GPT_ENABLE 0x00000000, E3 DGT_CLK_CTL 0x00000003, E4 DGT_ENABLE 0x00000000, E5 DGT_COUNT 0x00000000, E6 GPT_COUNT 0x00000000, E7 DGT_COUNT 0x00000000.
- F1 GPT_COUNT 0x0000158F, F2 DGT_COUNT 0x0022B335, F3 GPT_COUNT 0x000078D4, F4 DGT_COUNT 0x007293F9, F5 GPT_ENABLE 0x00000001, F6 DGT_ENABLE 0x00000001, F7 SPSS_TIMER_STATUS 0x01000101.
- GPT delta 25413 counts = 0.7755 s at 32768 Hz; DGT delta 5234884 counts = 0.7755 s at 6.75 MHz. Both clocks still run.
Kernel grids after the maps (MMU on):
- C4 0x00000000 at 37.53-37.63 s: first mapped UART control read.
- C8 0x00000000 at 37.70-38.13 s: map attr TEX=0 C=0 B=0 S=0 AP kept.
- C9 0xC00F5000: plain timer VA.
- D3 0x0200A012 at 39.07-39.10 s: plain timer PTE.
- A0 0x16340012 at 39.47-39.63 s: UART PTE.
- A1 0x02000012 at 39.87-40.10 s: GIC distributor PTE.
- A2 0x00900012 at 40.33-40.60 s: GCC PTE.
- A5 0x0200A052 at 41.03-41.10 s: alias timer PTE, TEX=1 bit set (0x40), same physical page 0x0200A000, AP kept.
- A6 0xC00FB000 at 41.53-41.60 s: alias timer VA from the second pmap_map_device_attr call.
Reads in run order with pending labels:
- E8 0xFFFFFFFF at 42.07 s (frame sampling): pending label for UART offset 0. Then D6 0x00000000 at 42.57 s: the UART offset 0 read returned 0x00000000.
- E9 0xFFFFFFFF from 43.07 s through 48.80 s (frame sampling): pending label for timer offset 0. Then dark at 49.07 s. D5 never appeared, so the timer offset 0 read hung.
- Plain timer offset 0x08 (EA pending, D4), alias timer offset 0x08 (EB pending, D9), GIC distributor offset 0 (EC pending, D7), and GCC offset 0 (ED pending, D8) were not reached because the timer offset 0 read hung first.

## What run 54 proved
- The pending-label pattern works: E8 0xFFFFFFFF was painted before the UART read and D6 0x00000000 followed it. E9 0xFFFFFFFF was painted before the timer read and held to dark, so the last label names the hung read and the missing result value is the read itself.
- UART offset 0 through the mapped page answers again: D6 = 0x00000000, with UART PTE 0x16340012.
- Timer offset 0 through the mapped page hangs: D5 never appeared and E9 held from 43.07 s to dark at 49.07 s. Timer PTE is 0x0200A012, same low bits 0x012 as UART.
- The maps and PTEs match run 53: UART 0x16340012, GIC distributor 0x02000012, GCC 0x00900012, plain timer 0x0200A012, alias timer 0x0200A052 at VA 0xC00FB000.
- Across runs 52, 53 and 54, with the same PTE low bits 0x012, UART answers and whichever of GCC, GIC or timer is read first among those three hangs. The hang follows the page, not the read order.

## Not checked
- Plain timer offset 0x08 (D4), uncached alias timer offset 0x08 (D9), GIC distributor offset 0 (D7), and GCC offset 0 (D8) data reads; all were queued after the hanging timer offset 0 read.
- The plain-versus-alias read comparison on the same timer page; the alias is mapped with PTE 0x0200A052 at VA 0xC00FB000, but neither timer read at offset 0x08 ran.
- Whether the timer page answers through the uncached alias.
- Why mapped GCC, GIC and timer pages hang while mapped UART answers with the same PTE low bits.
- The meaning of SPSS_TIMER_STATUS bit 24.

## Gate result
- tools/gate.py ran through the door after the records were written. It reported 12 checks and 0 refusals.
- Gate stdout digest blake3:0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268; saved in data/run54/gate54-stdout.txt.
- Gate receipt artifacts/receipts/gate-run.json updated for run 54; port status came from tools/port.py status (exit 3 expected, boot blocked) and docs/NEXT-STEP.md and site/index.html were regenerated.

## Next step
- Run 55 with the same maps and pending-label shape, reorder so the two offset 0x08 timer reads come before the known-hanging timer offset 0 page: UART offset 0 (D6), plain timer offset 0x08 (D4), alias timer offset 0x08 (D9), timer offset 0 (D5), GIC distributor offset 0 (D7), GCC offset 0 (D8) last. That measures both offset 0x08 reads and compares plain and alias on the same page before the known hangs.
