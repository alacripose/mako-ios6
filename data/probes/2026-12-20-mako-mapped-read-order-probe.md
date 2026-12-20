# 2026-12-20 mako mapped read order probe (run 52)

Ticket: T-MAKO-0002 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Rule carried into this run
- The known-good UART control read goes first, then the unknown reads. State the cost before each boot.
- No temp, tmp or .work path anywhere; every file stays in the project folder through the door.
- Decoder piped to python3 stdin over ssh on capture host 192.168.0.38; no temp file; no local image read; no frames or sheets.
- Same maps and PTEs as run 51; the only change is the read order. Shim unchanged from run 50.

## Cost stated before the single boot
- One boot of the phone with the run 52 image, a 75 s capture on the capture host, a 300 s probe timeout, and a watchdog reset about 20 s after the shim starts. The probe should return the phone to Android.

## Source and build
- Kernel source: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 34614 bytes, sha256 533097ec43e64f5c9d0d8c4883e425adef647ff9eb73746cb2a73aa693d24e4f, blake3 5f543db113f876d9de1e553d121e8b9a8fb392e8fc16e3fc175eb9c26a0489a6. Run 52 reorders the mapped reads after D6 UART: GCC offset 0 (D8), GIC distributor offset 0 (D7), timer offset 0 (D5), timer GPT_COUNT offset 0x08 (D4) last. A grid is painted after each read. Maps, PTEs and shim are the same as run 51.
- Kernel build on Debian 192.168.0.15 through door debian-write and debian-run: make exited 0. mach_kernel.sys 9658832 bytes, sha256 edc12869bc3e936c77af8dc918f1f4a2c9c47605baf758e11a7184b87a1397cc, blake3 230f741308c769f60d5931e8cb90639e186a9c1f9415b1ffa27a80049d744d56. build/kernelcache.mako matches.
- Boot image build/mako-boot-test.img: 9963520 bytes, sha256 bbcbaa3d5f24bfda62a40914b3733610e4f8943fd57ec2e1c358c18b16868dee, blake3 25e5eb424956f7ad6ffb5bedcf1ec1235c68d225622ed6dcce4a65856b90632d. Receipt artifacts/receipts/boot-image.json blake3 b214e7ff4d799ca2342302a1192dbccd409d39aeb05c331ecb2557078546e1bb.

## Run 52 capture
- File artifacts/obs/run52.mp4: 43353187 bytes, 75.000000 s, 2250 frames, sha256 216e6a7a1e7c8dba72ad1eb5d3ad202a558e0d969b216ff300aa6aea9a576d85, blake3 2779fc3ca54eb99bce9e027af016f3d4fc63d2ca104f9443cbb669101737de27.
- Preboot receipt artifacts/obs/run52-preboot.json blake3 f31cfddbe82645c2123c77ea6a08a46bb62d9c8c9730dbe53cab5e9966d3ded1.
- Probe log data/door/run52-probe.log; run_probe final ok true, bootOk true, backOk true, captureFinished true; Android returned as mako serial 01acf2a84f107762.
- Decoder data/run52/decode52.py piped to python3 stdin over ssh on capture host 192.168.0.38; 180 degree rotation applied; no temp file, no local image read, no frames or sheets. A second text-only frame sampling over the same ssh pipe read frames at 0.50 s steps around 40-48.6 s because the main decoder threshold skipped the final D6 grid (some tag cells fell in its mid brightness band).

## Decoded grids (clean runs)
Shim before kernel (same enables as run 50):
- E0 GPT_COUNT 0x00000000, E1 GPT_ENABLE 0x00000000, E2 SPSS_TIMER_STATUS 0x01000000, E3 DGT_CLK_CTL 0x00000003, E4 DGT_ENABLE 0x00000000, E5 DGT_COUNT 0x00000000, E6 GPT_COUNT 0x00000000, E7 DGT_COUNT 0x00000000.
- F0 SPSS_TIMER_STATUS 0x01000001 at 30.30-30.40 s (raw; bit0 set, bit8 clear at that instant); F1 GPT_COUNT 0x00001594, F2 DGT_COUNT 0x0022BB97, F3 GPT_COUNT 0x000078E2, F4 DGT_COUNT 0x0072A418, F5 GPT_ENABLE 0x00000001, F6 DGT_ENABLE 0x00000001, F7 SPSS_TIMER_STATUS 0x01000101.
- GPT delta 25422 counts = 0.7758 s at 32768 Hz; DGT delta 5236865 counts = 0.7758 s at 6.75 MHz. Both clocks still run.
Kernel grids after the maps (MMU on), in run order:
- C4 0x00000000 at 36.77-36.87 s: first mapped UART control read.
- C8 0x00000000 at 36.97-37.37 s: map attr TEX=0 C=0 B=0 S=0 AP kept.
- C9 0xC00F5000 at 37.67-37.83 s: timer VA.
- D3 0x0200A012 at 38.23-38.30 s: timer PTE.
- A0 0x16340012 at 38.63-38.77 s: UART PTE.
- A1 0x02000012 at 39.03-39.23 s: GIC distributor PTE.
- A2 0x00900012 at 39.47-39.70 s: GCC PTE.
- UART offset 0 read D6: transitions at 39.77-40.10 s; frame sampling at 0.50 s steps shows D6 0x00000000 from 40.50 s through 48.00 s, then dark at 48.43-48.50 s.
- GCC offset 0 read D8 did not appear. The screen stayed on D6 0x00000000 until dark, so the GCC offset 0 read hung.
- GIC distributor offset 0 (D7), timer offset 0 (D5) and timer GPT_COUNT offset 0x08 (D4) were not reached because the GCC read hung first.

## What run 52 proved
- UART offset 0 through the mapped page answers: D6 = 0x00000000, with UART PTE 0x16340012.
- GCC offset 0 through the mapped page hangs: D8 never appeared and the last grid D6 held from 40.50 s to dark at 48.43 s. GCC PTE is 0x00900012, same low bits 0x012 as UART.
- The maps and PTEs match run 51 side by side: UART 0x16340012, GIC distributor 0x02000012, GCC 0x00900012, timer 0x0200A012, all low bits 0x012.
- So with the same PTE low bits, one mapped page answers (UART) and another hangs (GCC), and the timer page also hangs. The attributes do not separate them.

## Not checked
- GIC distributor offset 0 (D7), timer offset 0 (D5) and timer GPT_COUNT offset 0x08 (D4) data reads; all were queued after the hanging GCC read.
- The difference between timer offset 0x08 and timer offset 0; not reached in this run.
- Why the mapped GCC and timer pages hang while mapped UART answers with the same PTE low bits.
- The meaning of SPSS_TIMER_STATUS bit 24.

## Gate result
- tools/gate.py ran through the door after the records were written. It reported 12 checks and 0 refusals.
- Gate stdout digest blake3:0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268; saved in data/run52/gate52-stdout.txt.
- Gate receipt artifacts/receipts/gate-run.json updated for run 52; port status came from tools/port.py status (exit 3 expected, boot blocked) and docs/NEXT-STEP.md and site/index.html were regenerated.

## Next step
- Run 53 with the same maps and PTEs, reorder again so the unmeasured reads come before the known-hanging GCC read: UART offset 0, GIC distributor offset 0 (D7), timer offset 0 (D5), timer offset 0x08 (D4), GCC offset 0 last. That measures GIC and both timer offsets and keeps GCC as the final known hang.
