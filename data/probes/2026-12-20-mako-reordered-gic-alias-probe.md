# 2026-12-20 mako reordered GIC probe and timer uncached alias (run 53)

Ticket: T-MAKO-0002 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Rule carried into this run
- The known-good UART control read goes first, then the unknown reads. State the cost before the boot.
- No temp, tmp or .work path anywhere; every file stays in the project folder through the door.
- Decoder piped to python3 stdin over ssh on capture host 192.168.0.38; no temp file; no local image read; no frames or sheets.
- Same maps and PTEs as run 52, reordered reads, plus one second map of the timer page with a different memory type. Shim unchanged from run 50.

## Cost stated before the single boot
- One boot of the phone with the run 53 image, a 75 s capture on the capture host, a 300 s probe timeout, and a watchdog reset about 20 s after the shim starts. The probe should return the phone to Android.

## Source and build
- Kernel source: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 35350 bytes, sha256 f2e498a95d2a41def41c7bdba17e88958fcc4fb353dc624ea2af2cb47c83ae1b, blake3 c538396f7d3ae0d3720a7950385e53b09b541ada00516beeaa303a9a4ae36544. Run 53 keeps the run 52 maps and PTEs (UART, GIC distributor, GCC, timer) and adds a second map of the same timer page with memory type TEX=1, C=0, B=0, S=0, AP kept (attr 0x00000040, Normal uncached). A5 paints the alias PTE, A6 the alias VA. Read order: UART offset 0 (D6), GIC distributor offset 0 (D7), timer offset 0 (D5), timer offset 0x08 plain (D4), timer offset 0x08 alias (D9), GCC offset 0 (D8) last. A grid is painted after each read. Shim is the same as run 50.
- Kernel build on Debian 192.168.0.15 through door debian-write and debian-run: make exited 0. mach_kernel.sys 9658832 bytes, sha256 1f25f359d0f2bfea49edbb77f4e3d04f1702d78348b5c9e8506438356bd75e99, blake3 78e3cc7cd0f18925c495d5ac0d4ae4a1169bed185669fb2e2b4dc41ee967af29. build/kernelcache.mako matches.
- Boot image build/mako-boot-test.img: 9963520 bytes, sha256 e294e43cb086c8e738c42d1f65c1687b65b2dd39af9a5eaea13fa0f305e05608, blake3 feb0d48f6532f4c08826cc3dc68883d41b88a6a125865b4b985536860e5885e8. Receipt artifacts/receipts/boot-image.json blake3 d3905158829965255390c6b790d052d59f9d6056bdcfeb8295a4c024db27cae0.

## Run 53 capture
- File artifacts/obs/run53.mp4: 42558090 bytes, 75.000000 s, 2250 frames, sha256 ef9c3045f6ea7045c737a1ff20a232d5851216a5ec30aae05c556bf44ebe176a, blake3 dc9de33b1f7e8dc400c1c4ef725499af2a16be94c99977975c06d5f0be7f959f.
- Preboot receipt artifacts/obs/run53-preboot.json blake3 40f1b44f4624f8d78de1b93ee54fddd57f7b0c96a5cffed64d86c29d31d2e6a8.
- Probe log data/door/run53-probe.log; run_probe final ok true, bootOk true, backOk true, captureFinished true; Android returned as mako serial 01acf2a84f107762.
- Decoder data/run53/decode53.py piped to python3 stdin over ssh on capture host 192.168.0.38; 180 degree rotation applied; no temp file, no local image read, no frames or sheets. A second text-only frame sampling at 0.25 s steps over the same ssh pipe read frames from 39.30 s to 48.40 s because the main decoder threshold skipped the final D6 grid (some cells fell in its mid brightness band).

## Decoded grids (clean runs)
Shim before kernel (same enables as run 50):
- E0 GPT_COUNT 0x00000000, E1 GPT_ENABLE 0x00000000, E3 DGT_CLK_CTL 0x00000003, E4 DGT_ENABLE 0x00000000, E5 DGT_COUNT 0x00000000, E6 GPT_COUNT 0x00000000, E7 DGT_COUNT 0x00000000.
- F1 GPT_COUNT 0x00001594, F2 DGT_COUNT 0x0022BAA9, F3 GPT_COUNT 0x000078E2, F4 DGT_COUNT 0x0072A324, F5 GPT_ENABLE 0x00000001, F6 DGT_ENABLE 0x00000001, F7 SPSS_TIMER_STATUS 0x01000101.
- GPT delta 25422 counts = 0.7758 s at 32768 Hz; DGT delta 5236859 counts = 0.7758 s at 6.75 MHz. Both clocks still run.
Kernel grids after the maps (MMU on), in run order:
- C4 0x00000000 at 35.87-35.97 s: first mapped UART control read.
- C8 0x00000000 at 36.03-36.47 s: map attr TEX=0 C=0 B=0 S=0 AP kept.
- C9 0xC00F5000: plain timer VA.
- D3 0x0200A012 at 37.43-37.47 s: plain timer PTE.
- A0 0x16340012 at 37.83-38.00 s: UART PTE.
- A1 0x02000012 at 38.27-38.50 s: GIC distributor PTE.
- A2 0x00900012 at 38.73-39.00 s: GCC PTE.
- A5 0x0200A052 at 39.43-39.50 s: alias timer PTE, TEX=1 bit set (0x40), same physical page 0x0200A000, AP kept.
- A6 0xC00FB000 at 39.97-40.00 s: alias timer VA from the second pmap_map_device_attr call.
- UART offset 0 read D6: transitions at 40.07-40.30 s; frame sampling at 0.25 s steps shows D6 0x00000000 from 40.57 s through 47.07 s, then dark at 47.30 s.
- GIC distributor offset 0 read D7 did not appear. The screen stayed on D6 0x00000000 until dark, so the GIC distributor offset 0 read hung.
- Timer offset 0 (D5), plain timer offset 0x08 (D4), alias timer offset 0x08 (D9) and GCC offset 0 (D8) were not reached because the GIC read hung first.

## What run 53 proved
- UART offset 0 through the mapped page answers again: D6 = 0x00000000, with UART PTE 0x16340012.
- GIC distributor offset 0 through the mapped page hangs: D7 never appeared and the last grid D6 held from 40.57 s to dark at 47.30 s. GIC PTE is 0x02000012, same low bits 0x012 as UART.
- The second map of the timer page with TEX=1, C=0, B=0, S=0 worked at map and PTE level: live alias PTE A5 = 0x0200A052 (plain timer PTE was 0x0200A012) at fresh VA A6 = 0xC00FB000, same physical page 0x0200A000.
- The maps and PTEs match run 52 side by side: UART 0x16340012, GIC distributor 0x02000012, GCC 0x00900012, timer 0x0200A012, alias timer 0x0200A052.
- So with the same PTE low bits 0x012, UART answers, while GCC in run 52 and GIC in run 53 hang. The hang follows the page, not the order: the first mapped page after UART among GCC and GIC hangs either way.

## Not checked
- Timer offset 0 (D5), plain timer offset 0x08 (D4), uncached alias timer offset 0x08 (D9), and GCC offset 0 (D8) data reads; all were queued after the hanging GIC read.
- The plain-versus-alias read comparison on the same timer page; the alias was mapped and its PTE read back, but neither timer read ran.
- Whether the timer page answers through the uncached alias.
- The meaning of SPSS_TIMER_STATUS bit 24.

## Gate result
- tools/gate.py ran through the door after the records were written. It reported 12 checks and 0 refusals.
- Gate stdout digest blake3:0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268; saved in data/run53/gate53-stdout.txt.
- Gate receipt artifacts/receipts/gate-run.json updated for run 53; port status came from tools/port.py status (exit 3 expected, boot blocked) and docs/NEXT-STEP.md and site/index.html were regenerated.

## Next step
- Run 54 with the same maps and PTEs, reorder so both known-hanging pages (GIC distributor and GCC) come after the unmeasured timer reads: UART offset 0 (D6), timer offset 0 (D5), plain timer offset 0x08 (D4), uncached alias timer offset 0x08 (D9), GIC distributor offset 0 (D7), GCC offset 0 (D8) last. That measures both timer offsets and compares plain and alias on the same page before the known hangs.
