# 2026-12-20 mako mapped timer offset probe (run 51)

Ticket: T-MAKO-0002 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Rule carried into this run
- The known-good UART control read goes first, then the unknown timer map read. State the cost before each boot.
- No temp, tmp or .work path anywhere; every file stays in the project folder through the door.
- Decoder piped to python3 stdin over ssh on capture host 192.168.0.38; no temp file; no local image read; no frames or sheets.
- Shim unchanged from run 50 (both timer enable bits stay set before the kernel jump). Kernel probe changed for run 51.

## Cost stated before the single boot
- One boot of the phone with the run 51 image, a 75 s capture on the capture host, a 300 s probe timeout, and a watchdog reset about 20 s after the shim starts. The probe should return the phone to Android.

## Source and build
- Kernel source: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 34519 bytes, sha256 21b3eaf397591cc4bb90fa10bf66bc45ae8a8efe8b6a8ecf5f50c403446d11e9, blake3 8dcb9626cf84ef80519f4afceb313322db78cd3f287e1a200759e6707c9fb6ef. Run 51 adds pmap_map_device_attr for GIC distributor 0x02000000 and GCC 0x00900000 with the same plain S=0 AP=PRW attr, PTE readback for UART, GIC and GCC (plus existing timer PTE D3), then mapped reads: UART offset 0 (D6), timer GPT_COUNT offset 0x08 (D4), GCC offset 0 (D8), GIC offset 0 (D7), timer offset 0 (D5). A grid is painted after each read so the last grid shows where a hang stops.
- Shim: shim/mako_boot.S unchanged from run 50, 10634 bytes, sha256 d48de1af71bc24408427fc4ba1f4f0d9b8d3640a9e976d98420928233b0b76ae, blake3 999a4760a7f6bd9a082b1ed376d51aeb7325577ebcca62cc51bc0b1a9c5d8ad1.
- Kernel build on Debian 192.168.0.15 through door debian-write and debian-run: make exited 0. mach_kernel.sys 9658832 bytes, sha256 e1ea25cd2e49244294ca15d78d506c6694a98ed6fa59984c0b4a786de2c41d42, blake3 9766e1eba1cbcb649771b2d22adcefceb47c640927ae05ed2aea376e3689d005. build/kernelcache.mako matches.
- Boot image build/mako-boot-test.img: 9963520 bytes, sha256 838fcea2f89d3040aa0c176d10118762655b7a047950a7f2146b1e497e5a3a03, blake3 5cc645c77e6a53434c84f7d38f3b926db2800e530863cff0e1dac2a886e1750c. Receipt artifacts/receipts/boot-image.json blake3 5c1f0f7eff8b168e110496a11dad79709bae8a92831087a8cc2753b6bae700e1.

## Run 51 capture
- File artifacts/obs/run51.mp4: 43230924 bytes, 75.000000 s, 2250 frames, sha256 39c74909fe5fb733a3c6f8494f492ba1c2c38bdd35c7f62bd4a185fa9ba6a60b, blake3 c1023e0fbdbe9c9752ca00bdf29fd9d57464478333f3b3f0068cfc3d3c343b4b.
- Preboot receipt artifacts/obs/run51-preboot.json blake3 3d05d39d5262bd79692bdd8d763ee7bcc35261250c1f3437aa7049b9539ecf60.
- Probe log data/door/run51-probe.log; run_probe final ok true, bootOk true, backOk true, captureFinished true; Android returned as mako serial 01acf2a84f107762.
- Decoder data/run51/decode51.py piped to python3 stdin over ssh on capture host 192.168.0.38; 180 degree rotation applied; no temp file, no local image read, no frames or sheets.

## Decoded grids (clean runs)
Shim before kernel (both timer enables set as in run 50):
- E0 GPT_COUNT 0x00000000, E1 GPT_ENABLE 0x00000000, E2 SPSS_TIMER_STATUS 0x01000000, E3 DGT_CLK_CTL 0x00000003, E4 DGT_ENABLE 0x00000000, E5 DGT_COUNT 0x00000000, E6 GPT_COUNT 0x00000000, E7 DGT_COUNT 0x00000000.
- F0 SPSS_TIMER_STATUS 0x01000001 at 28.53-28.63 s (raw; bit0 set, bit8 clear at that instant); F1 GPT_COUNT 0x00001594, F2 DGT_COUNT 0x0022BB87, F3 GPT_COUNT 0x000078E3, F4 DGT_COUNT 0x0072A46D, F5 GPT_ENABLE 0x00000001, F6 DGT_ENABLE 0x00000001, F7 SPSS_TIMER_STATUS 0x01000101.
- GPT delta 25423 counts = 0.7759 s at 32768 Hz; DGT delta 5236966 counts = 0.7758 s at 6.75 MHz. Both clocks still run.
Kernel grids after the maps (MMU on):
- C4 0x00000000 at 35.07-35.17 s: first mapped UART control read.
- C8 0x00000000 at 35.23-35.63 s: timer map attr TEX=0 C=0 B=0 S=0 AP kept.
- C9 0xC00F5000 at 35.93-36.10 s: timer VA.
- D3 0x0200A012 at 36.50-36.57 s: timer PTE.
- A0 0x16340012 at 36.90-37.03 s: UART PTE.
- A1 0x02000012 at 37.30-37.50 s: GIC distributor PTE.
- A2 0x00900012 at 37.73-37.97 s: GCC PTE.
- D6 0x00000000 at 38.40-38.43 s: mapped UART offset 0 read.
- After D6 the marker M36 held to dark at 46.70 s. Grid D4 (timer GPT_COUNT at offset 0x08) did not appear. Grids D8 (GCC offset 0), D7 (GIC offset 0) and D5 (timer offset 0) were not reached because the timer read at offset 0x08 hung first.

## PTE side by side
- UART 0x16340000: PTE 0x16340012, low 12 bits 0x012 (valid 0x2, AP=PRW 0x10, S=0, B=0, C=0, TEX=0).
- GIC distributor 0x02000000: PTE 0x02000012, low 12 bits 0x012 (valid, AP=PRW, S=0).
- GCC 0x00900000: PTE 0x00900012, low 12 bits 0x012 (valid, AP=PRW, S=0).
- Timer 0x0200A000: PTE 0x0200A012, low 12 bits 0x012 (valid, AP=PRW, S=0).
- All four PTEs have the same low attribute bits; the page-table attributes are identical across the working UART page and the hanging timer page.

## What run 51 proved
- The mapped UART page answers: D6 = 0x00000000 at its PTE 0x16340012.
- The mapped timer page at offset 0x08 also hangs. The read at timer2_va + 0x08 was issued after UART D6 and before any later read; M36 held to dark 46.70 s with no D4. So the hang is not limited to offset 0.
- The PTE readback shows no attribute difference: UART, GIC distributor, GCC and timer all carry low bits 0x012. A page-table attribute difference does not explain the hang.
- The GIC distributor and GCC mapped pages were mapped the same plain way; their PTEs were read, but their data reads (D7 and D8) and timer offset 0 (D5) were not reached.

## Not checked
- Data reads from the mapped GIC distributor offset 0 (D7), GCC offset 0 (D8), and timer offset 0 (D5); all were queued after the hanging timer offset 0x08 read.
- Any difference between timer offset 0x08 and timer offset 0; offset 0x08 hung first, so the difference was not measured.
- Why the mapped timer page hangs while the mapped UART page answers with the same PTE low bits.
- The meaning of SPSS_TIMER_STATUS bit 24.

## Gate result
- tools/gate.py ran through the door after the records were written. It reported 12 checks and 0 refusals.
- Gate stdout digest blake3:0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268; saved in data/run51/gate51-stdout.txt.
- Gate receipt artifacts/receipts/gate-run.json updated for run 51; port status came from tools/port.py status (exit 3 expected, boot blocked) and docs/NEXT-STEP.md and site/index.html were regenerated.

## Next step
- Run 52 with the same maps and PTEs, but reorder the reads so the comparison pages come before the risky timer reads: UART offset 0, GCC offset 0, GIC distributor offset 0, then timer offset 0, then timer offset 0x08 last. That gives the comparison reads before any timer hang stops the probe.
