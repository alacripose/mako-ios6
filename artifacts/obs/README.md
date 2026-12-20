# OBS virtual camera evidence

Capture source: foreground ffmpeg from Ala iPhone camera through the OBS virtual camera. The camera view is rotated: phone portrait top is camera left. phone bottom is camera right. phone left is camera bottom. phone right is camera top.

Final boot run 7 is a 60 fps capture (16.7 ms per frame): `run7.mp4`. Marker frames kept as evidence:

- `final-M0-white.jpg` - M0 solid white.
- `final-M1-top-white.jpg` - M1 phone top half white (camera left half white).
- `final-M2-bottom-white.jpg` - M2 phone bottom half white (camera right half white), 8 clean frames at 60 fps.
- `final-M3-left-white.jpg` - M3 phone left half white (camera bottom half white).
- `final-M4-right-white-held.jpg` - M4 phone right half white (camera top half white), held from 6.250 s to 22.233 s until the watchdog reset.

Additional 60 fps captures from the same OBS virtual camera method (full mp4 files kept, frames extracted from each mp4. nothing trimmed): run20.mp4 final diagonal marker. run21.mp4 final M16 at the flush probe. run22.mp4 final M16 at the GIC CPU read. run23-run31.mp4 diagnostic experiments with final M16 or black when the screen was off (run24). run33.mp4 is only 5.5 s of usable video because the iPhone camera battery died, and run34.mp4 is black for the same reason. Use run20-run22 for the GIC read block evidence.

Run 35 is the unique-marker GIC probe capture: run35.mp4, 42,546,253 bytes, 75 s, full footage with no trimming.
The preboot receipt is run35-preboot.json.
The contact sheets are run35-sheet-22-36.jpg and run35-sheet-36-48.jpg.
The kept frames are run35-t30.5.jpg through run35-t50.0.jpg.
The last marker held was M28, two vertical white bars in the rotated camera.
M29 did not appear, so the GIC_DIST_CTR read at offset 0x004 hung with MMU on.

Run 36 is the GIC control-read probe capture: run36.mp4, 44,225,953 bytes, 75 s, full footage with no trimming.
The preboot receipt is run36-preboot.json.
The contact sheets are run36-sheet-38-58.jpg, run36-sheet-50-60.jpg and run36-sheet-535-585.jpg.
The kept frames are run36-t38.0.jpg and run36-t56.5.jpg.
M34 held from 56.0 s to 57.25 s. M35 did not appear, so the GIC_DIST_CTRL read at offset 0x000 hung with MMU on.

Run 37 is the UART status-read probe capture: run37.mp4, 41,335,372 bytes, 75 s, full footage with no trimming.
The preboot receipt is run37-preboot.json.
The contact sheets are run37-sheet-34-70.jpg, run37-sheet-46-50.jpg, run37-sheet-50-62.jpg, run37-sheet-54-58.jpg, run37-sheet-58-62.jpg, run37-sheet-62-66.jpg and run37-sheet-66-70.jpg.
The kept frames are run37-t54.5.jpg through run37-t58.0.jpg and run37-g64.5.jpg through run37-g67.25.jpg.
M36 appeared around 65.25 s and M37 around 66.0 s, so the UART status read completed. M34 held from 66.25 s to 66.75 s. M35 did not appear, so the GIC_DIST_CTRL read at offset 0x000 still hung with MMU on.
Run 37 frames were checked by text-only pixel sampling through door debian-run on the capture host. no local image read.

Run 38 is the GIC VA and attributes probe capture: run38.mp4, 43,325,595 bytes, 75 s, full footage with no trimming.
The preboot receipt is run38-preboot.json.
No contact sheets or kept frames were saved for run 38.
M0 appeared at 27.75 s. M20 centre cross completed near 30.8 s. M21 diagonal split completed near 31.5 s.
Six 5x8 bit grids with tags 0xA0-0xA5 appeared from 31.5 s to 35.15 s. They gave mako_gic_dist_base 0xc00f3000, L1 0x80ca8001, GIC L2 PTE 0x02000012, UART VA 0xc0001000, UART L1 0x80ca8001 and UART L2 PTE 0x16340012.
M34 held from 35.5 s to 47.5 s. M35 did not appear, so the GIC_DIST_CTRL read at offset 0x000 hung with MMU on.
Run 38 frames were checked by text-only pixel sampling through door debian-run on the capture host. no local image read.

Run 39 is the GICD_TYPER-read and GCC clock-reset probe capture: run39.mp4, 43,224,160 bytes, 75 s, full footage with no trimming.
The preboot receipt is run39-preboot.json.
No contact sheets or kept frames were saved for run 39.
M0 appeared at 33.3 s. M20 centre cross completed near 36.4 s. M21 diagonal split appeared near 36.6 s.
M34 held from 37.4 s to 53.27 s. M35 did not appear, so the GICD_TYPER read at offset 0x004 hung with MMU on.
The GCC clock and reset reads after M35 were not reached.
Run 39 frames were checked by text-only pixel sampling through door debian-run on the capture host. no local image read.

Run 40 is the GCC-first and GIC CPU interface probe capture: run40.mp4, 35,724,634 bytes, 75 s, full footage with no trimming.
The preboot receipt is run40-preboot.json.
No contact sheets or kept frames were saved for run 40.
M0 appeared at 28.0 s. M20 centre cross completed near 31.2 s. M21 diagonal split appeared near 31.6 s.
M36 held from 32.2 s to 48.0 s. No grid appeared, so the first GCC read at 0x00900000 + 0x2FC0 hung with MMU on.
The GIC CPU interface read at 0x02002000 and the GICD_TYPER read at 0x004 were not reached.
Run 40 frames were checked by text-only pixel sampling through door debian-run on the capture host. no local image read.

Run 41 is the GIC CPU interface first, timer control second, distributor third probe capture: run41.mp4, 42,954,835 bytes, 75 s, full footage with no trimming.
The preboot receipt is run41-preboot.json.
No contact sheets or kept frames were saved for run 41.
M0 appeared at 30.00 s. M20 centre cross was visible near 33.0 s. M21 diagonal split appeared near 33.5 s.
M34 held from 33.90 s to 50.00 s. No grid appeared, so the GIC CPU interface first word read at 0x02002000 + 0x000 hung with MMU on.
The timer control read at 0x0200A000 + 0x000 and the distributor read at 0x02000000 + 0x000 were not reached.
Run 41 frames were checked by text-only pixel sampling through door debian-run on the capture host. no local image read.

Run 42 is the timer control first, distributor second probe capture: run42.mp4, 42,026,102 bytes, 75 s, full footage with no trimming.
The preboot receipt is run42-preboot.json.
No contact sheets or kept frames were saved for run 42.
M0 appeared at 37.27 s. M20 centre cross was visible near 40.2 s. M21 diagonal split appeared near 40.7 s.
M36 held from 41.03 s to 57.23 s with no grid. M36 sits before the timer control read at 0x0200A000 + 0x000, so that read hung with MMU on.
The distributor read at 0x02000000 + 0x000 was not reached.
Run 42 frames were checked by text-only pixel sampling through door debian-run on the capture host. no local image read.

Run 43 is the MMU-off shim probe capture: run43.mp4, 39,457,413 bytes, 75 s, full footage with no trimming.
The preboot receipt is run43-preboot.json.
No contact sheets or kept frames were saved for run 43.
The shim read UART 0x16340000 (grid C0), GCC 0x00900000 (C1), GIC distributor 0x02000000 (C2) and timer 0x0200A000 (C3) with the MMU off, and painted each grid at once.
Grid C0 was caught mid-paint at 30.93 s. Grid C3 showed tag C3 and value 0x00000000 from 31.00 s to 31.60 s, so all four reads returned. Grids C1 and C2 fell between sampled frames.
The unchanged kernel then hung at M36 from 34.80 s to 50.97 s.
Run 43 frames were checked by text-only pixel sampling through door debian-run on the capture host. no local image read.

Run 44 is the second timer map probe capture: run44.mp4, 39,501,046 bytes, 75 s, full footage with no trimming.
The preboot receipt is run44-preboot.json.
No contact sheets or kept frames were saved for run 44.
Grid C4 showed the UART mapped read value 0x00000000. Grid C5 showed mako_timer_base 0xC00F5000. Grid C6 showed the fresh ml_io_map timer VA 0xC00F6000.
M36 held from 33.53 s to 46.50 s with no grid C7, so the read at the fresh VA hung with the MMU on.
Run 44 frames were checked by text-only pixel sampling through door debian-run on the capture host, with the 180 degree rotation applied. no local image read.

Run 45 is the timer B=1 device type probe capture: run45.mp4, 41,880,126 bytes, 75 s, full footage with no trimming.
The preboot receipt is run45-preboot.json.
No contact sheets or kept frames were saved for run 45.
Grid C4 showed the UART mapped read value 0x00000000. Grid C8 showed the device type used: TEX=0, C=0, B=1, PTE bits 0x00000004. Grid C9 showed the fresh timer VA 0xC00F5000 from pmap_map_device_attr.
M36 held from 33.07 s to 46.57 s with no grid CA, so the read at the fresh VA with B=1 hung with the MMU on.
Run 45 frames were checked by text-only pixel sampling through door debian-run on the capture host, with the 180 degree rotation applied. no local image read.

Run 46 is the core state before timer read probe capture: run46.mp4, 42,815,928 bytes, 75 s, full footage with no trimming.
The preboot receipt is run46-preboot.json.
No contact sheets or kept frames were saved for run 46.
Grid C4 showed the UART mapped read value 0x00000000. Grids CB, CC, CD, CE, CF and D0 showed SCTLR 0x00C55879, TTBCR 0x00000002, DACR 0x00000001, TTBR0 0x80C84018, TTBR1 0x80C84018 and ACTLR 0x00000000. Grid C8 showed the device type 0x00000004 (TEX=0, C=0, B=1). Grid C9 showed the fresh timer VA 0xC00F5000. Grid D1 showed the second UART mapped read 0x00000000 just before the timer read.
M36 held from 50.17 s to 59.53 s with no grid D2, so the mapped timer read itself hung, not the core stopping before it.
Run 46 frames were checked by text-only pixel sampling through door debian-run on the capture host, with the 180 degree rotation applied. no local image read.

Run 47 capture: artifacts/obs/run47.mp4, 75.0 s, serial 01acf2a84f107762. Text-only pixel sampling through door debian-run ssh on capture host 192.168.0.38 with the 180 degree rotation applied. no local image read, no frames or sheets. Shim grid C3 showed the timer value 0x00000000. Grid C4 showed the first mapped UART control read 0x00000000. Grid C8 showed the S=1 device type 0x00000400. grid C9 showed the fresh timer VA 0xC00F5000. grid D3 showed the live L2 PTE 0x0200A412 (valid 0x2, AP 0x10, S 0x400). Grid D1 showed the second mapped UART control read 0x00000000. M36 held from 38.20 s to 51.10 s with no M37 and no grid D2. the screen went dark at 51.13 s, about 20 s after the shim start. The mapped timer read still hung with S=1 and AP kept.

Run 48 capture: artifacts/obs/run48.mp4, 75.0 s. The shim E1/E2/E4/E5 clock reads were invalid because paint_grid clobbered r4. valid E0 GPT_COUNT 0x00000000, E3 DGT_CLK_CTL 0x00000003, E6 GPT_COUNT 0x00000000, E7 DGT_COUNT 0x00000000. Kernel C4 UART 0x00000000, C8 type 0x00000000, C9 VA 0xC00F5000, D3 PTE 0x0200A012, D1 UART 0x00000000, M36 36.80-45.90 s, dark 45.90 s.
Run 49 capture: artifacts/obs/run49.mp4, 75.0 s, serial 01acf2a84f107762. Text-only pixel sampling through door debian-run ssh on capture host 192.168.0.38 with the 180 degree rotation applied. no local image read, no frames or sheets. Shim grids: E0 GPT_COUNT 0x00000000, E1 GPT_ENABLE 0x00000000, E2 SPSS_TIMER_STATUS 0x01000000, E3 DGT_CLK_CTL 0x00000003, E4 DGT_ENABLE 0x00000000, E5 DGT_COUNT 0x00000000, E6 GPT_COUNT 0x00000000, E7 DGT_COUNT 0x00000000. Kernel C4 UART 0x00000000, C8 type 0x00000000 (S=0, AP kept), C9 VA 0xC00F5000, D3 PTE 0x0200A012, D1 UART 0x00000000, M36 34.87-46.07 s, no M37 and no grid D2, dark 46.07 s. The timer block is disabled (GPT_ENABLE=0, DGT_ENABLE=0) with DGT_CLK_CTL=3. the plain mapping is valid and the mapped read still hangs.

Run 50 capture: artifacts/obs/run50.mp4, 44402092 bytes, 75.0 s, serial 01acf2a84f107762. Text-only pixel sampling through door debian-run ssh on capture host 192.168.0.38 with the 180 degree rotation applied. no local image read, no frames or sheets. Shim baseline E0 GPT_COUNT 0x00000000, E1 GPT_ENABLE 0x00000000, E2 SPSS_TIMER_STATUS 0x01000000 (noisy tag), E3 DGT_CLK_CTL 0x00000003, E4 DGT_ENABLE 0x00000000, E5 DGT_COUNT 0x00000000, E6 GPT_COUNT 0x00000000, E7 DGT_COUNT 0x00000000. After enabling GPT_ENABLE bit 0 and DGT_ENABLE bit 0: F1 GPT_COUNT 0x00001593, F2 DGT_COUNT 0x0022BA91, after hold_long F3 GPT_COUNT 0x000078E1, F4 DGT_COUNT 0x0072A2A9, F5 GPT_ENABLE 0x00000001, F6 DGT_ENABLE 0x00000001, F7 SPSS_TIMER_STATUS 0x01000101. Deltas 25422 GPT counts (0.7758 s at 32768 Hz) and 5240856 DGT counts (0.7764 s at 6.75 MHz) over the same interval. Kernel C4 UART 0x00000000, C8 type 0x00000000, C9 VA 0xC00F5000, D3 PTE 0x0200A012, D1 UART 0x00000000, M36 to dark 47.90 s, no M37 and no D2. Both clocks run. the mapped timer read still hangs.

Run 51 capture: artifacts/obs/run51.mp4, 43230924 bytes, 75.0 s, serial 01acf2a84f107762. Text-only pixel sampling through door debian-run ssh on capture host 192.168.0.38 with the 180 degree rotation applied. no local image read, no frames or sheets. Shim unchanged from run 50: E0-E7 baseline and F1 0x00001594, F2 0x0022BB87, F3 0x000078E3, F4 0x0072A46D, F5 0x00000001, F6 0x00000001, F7 0x01000101. both clocks run again (GPT delta 25423 counts, DGT delta 5236966 counts, both about 0.776 s). Kernel PTE side by side: UART 0x16340012 (A0), GIC distributor 0x02000012 (A1), GCC 0x00900012 (A2), timer 0x0200A012 (D3), all low bits 0x012. Mapped UART read D6 0x00000000 at 38.40-38.43 s. Marker M36 to dark at 46.70 s. D4 timer offset 0x08 did not appear. D8, D7 and D5 were not reached. The mapped timer read at offset 0x08 hung with the same PTE low bits as the working UART page.

Run 52 capture: artifacts/obs/run52.mp4, 43353187 bytes, 75.0 s, serial 01acf2a84f107762. Text-only pixel sampling through door debian-run ssh on capture host 192.168.0.38 with the 180 degree rotation applied. no local image read, no frames or sheets. Same maps and PTEs as run 51, reordered reads: D3 timer PTE 0x0200A012, A0 UART PTE 0x16340012, A1 GIC PTE 0x02000012, A2 GCC PTE 0x00900012. UART offset 0 read D6 0x00000000 held from 40.50 s to 48.00 s (frame sampling), then dark at 48.43 s. GCC offset 0 read D8 did not appear, so GCC hung first. GIC distributor offset 0 (D7), timer offset 0 (D5) and timer offset 0x08 (D4) were not reached. Shim clocks still ran: F1 0x00001594, F2 0x0022BB97, F3 0x000078E2, F4 0x0072A418, F5 1, F6 1, F7 0x01000101.

Run 53 capture: artifacts/obs/run53.mp4, 42558090 bytes, 75.0 s, serial 01acf2a84f107762. Text-only pixel sampling through door debian-run ssh on capture host 192.168.0.38 with the 180 degree rotation applied. no local image read, no frames or sheets. Same maps and PTEs as run 52, reordered reads, plus a second map of the timer page with TEX=1, C=0, B=0, S=0, AP kept (attr 0x00000040, Normal uncached). PTEs: timer 0x0200A012 (D3), UART 0x16340012 (A0), GIC 0x02000012 (A1), GCC 0x00900012 (A2), alias timer 0x0200A052 (A5) at VA 0xC00FB000 (A6). UART offset 0 read D6 0x00000000 held from 40.57 s to 47.07 s (frame sampling), dark at 47.30 s. GIC distributor offset 0 read D7 did not appear, so GIC hung first. timer offset 0 (D5), plain timer offset 0x08 (D4), alias timer offset 0x08 (D9) and GCC offset 0 (D8) were not reached. Shim clocks ran again: F1 0x00001594, F2 0x0022BAA9, F3 0x000078E2, F4 0x0072A324, F5 1, F6 1, F7 0x01000101.

Run 54 capture: artifacts/obs/run54.mp4, 40505138 bytes, 75.0 s, serial 01acf2a84f107762. Text-only pixel sampling through door debian-run ssh on capture host 192.168.0.38 with the 180 degree rotation applied. no local image read, no frames or sheets. Same maps and PTEs as run 53. pending label painted before each read (E8..ED with value 0xFFFFFFFF) and result grid after each read that returns. PTEs: plain timer 0x0200A012 (D3), UART 0x16340012 (A0), GIC 0x02000012 (A1), GCC 0x00900012 (A2), alias timer 0x0200A052 (A5) at VA 0xC00FB000 (A6). E8 0xFFFFFFFF at 42.07 s (pending UART offset 0), then D6 0x00000000 at 42.57 s. E9 0xFFFFFFFF from 43.07 s to 48.80 s (pending timer offset 0), dark at 49.07 s, D5 never appeared: timer offset 0 hung. Plain timer offset 0x08 (EA/D4), alias timer offset 0x08 (EB/D9), GIC distributor (EC/D7) and GCC (ED/D8) were not reached. Shim clocks ran again: F1 0x0000158F, F2 0x0022B335, F3 0x000078D4, F4 0x007293F9, F5 1, F6 1, F7 0x01000101.

Run 55 capture: artifacts/obs/run55.mp4, 41186033 bytes, 75.0 s, serial 01acf2a84f107762. Text-only pixel sampling through door debian-run ssh on capture host 192.168.0.38. no local image read, no frames or sheets. Same maps and PTEs as run 54 plus a third timer map with TEX=0 C=0 B=1 AP kept (attr 0x00000004, PTE A3 0x0200A016 at VA A4 0xC00FC000, same page 0x0200A000). PTEs: plain timer 0x0200A012 (D3), UART 0x16340012 (A0), GIC 0x02000012 (A1), GCC 0x00900012 (A2), alias timer 0x0200A052 (A5) at VA 0xC00FB000 (A6), B=1 timer 0x0200A016 (A3) at VA 0xC00FC000 (A4). E8 0xFFFFFFFF at 39.57 s, then D6 0x00000000 at 40.07 s. EA 0xFFFFFFFF held 40.57-45.80 s (pending plain timer 0x08), dark 46.30 s, D4 absent: plain timer offset 0x08 hung. Alias (EB/D9), B=1 (EE/D0), timer offset 0 (E9/D5), GIC (EC/D7) and GCC (ED/D8) not reached. Shim clocks ran: F1 0x0000158E, F2 0x0022B2F4, F3 0x000078D2, F4 0x00729301, F5 1, F6 1, F7 0x01000101.

Run 56 capture: artifacts/obs/run56.mp4, 37219279 bytes, 75.0 s, serial 01acf2a84f107762. Text-only pixel sampling through door debian-run ssh on capture host 192.168.0.38. no local image read, no frames or sheets. Same maps and PTEs as run 55. pending labels before reads. PTEs: plain timer 0x0200A012 (D3), UART 0x16340012 (A0), GIC 0x02000012 (A1), GCC 0x00900012 (A2), alias timer 0x0200A052 (A5) at VA 0xC00FB000 (A6), B=1 timer 0x0200A016 (A3) at VA 0xC00FC000 (A4). E8 0xFFFFFFFF at 45.00 s, D6 0x00000000 at 45.50 s. EB 0xFFFFFFFF held 46.00-51.27 s (pending alias timer 0x08), dark 51.50 s, D9 absent: alias timer offset 0x08 hung. B=1 timer 0x08 (EE/D0), plain timer 0x08 (EA/D4), timer 0 (E9/D5), GIC (EC/D7) and GCC (ED/D8) not reached. Shim clocks ran: F1 0x00001593, F2 0x0022BB3C, F3 0x000078E2, F4 0x0072A383, F5 1, F6 1, F7 0x01000101.

Run 57 capture: artifacts/obs/run57.mp4, 41900489 bytes, 75.0 s, serial 01acf2a84f107762. Text-only decoding and frame sampling through door ssh on capture host 192.168.0.38. no temp file, no local image read, no frames or sheets. Same maps and PTEs as run 56. pending labels before reads. byte helper added. Order: UART offset 0 (E8/D6), B=1 timer offset 0x08 word (EE/D0), B=1 timer offset 0x0B byte (EF/D1), plain timer offset 0x08 word (EA/D4), plain timer byte offset 0x0B (F8/D2), timer offset 0 (E9/D5), GIC distributor (EC/D7), existing kernel GIC CPU page (F9/DA), GCC last (ED/D8). E8 0xFFFFFFFF at 45.50 s, D6 0x00000000 at 46.00-46.10 s. EE 0xFFFFFFFF held 46.50-51.20 s (pending B=1 timer 0x08 word), dark 51.20 s, D0 absent: B=1 timer offset 0x08 word read hung. Byte reads EF/D1 and F8/D2, plain timer word EA/D4, timer 0 E9/D5, GIC EC/D7, existing GIC CPU F9/DA and GCC ED/D8 not reached. Kernel already maps UART, GIC distributor and GIC CPU through ml_io_map before this probe. UART is not the only mapped device page. Shim clocks ran: F1 0x00001594, F2 0x0022BB62, F3 0x000078E2, F4 0x0072A3CA, F5 1, F6 1, F7 0x01000101.

Run 58 capture: artifacts/obs/run58.mp4, 39942179 bytes, 75.0 s, serial 01acf2a84f107762. Text-only decoding and frame sampling through door ssh on host 192.168.0.38. no temp file, no local image read, no frames or sheets. Same maps and PTEs as run 57. new early probe mako_early_probe runs in mako_interrupt_init before mako_gic_dist_init. UART control read first (C4 and E8/D6), then plain timer map (C8/C9/D3), then early mapped timer offset 0x08 word read (FC/DB). C4 0x00000000 at 35.60-35.70 s, E8 0xFFFFFFFF at 36.13 s, D6 0x00000000 at 36.60-36.70 s, C8 0, C9 0xC00F5000, D3 0x0200A012. FC 0xFFFFFFFF held 38.53-47.13 s, dark 47.13 s, DB absent: the early mapped timer read at offset 0x08 hung right after the map and before any device init. Later reads B=1 byte EF/D1, existing GIC CPU F9/DA, B=1 word EE/D0, alias word EB/D9, plain timer word EA/D4, plain timer byte F8/D2, timer 0 E9/D5, GIC EC/D7 and GCC ED/D8 not reached. Reading: cause is not later kernel device setup. translation versus first mapped timer access stays open, and prefetch or speculation is not proven. Shim clocks ran: F1 0x00001594, F2 0x0022BB18, F3 0x000078E2, F4 0x0072A393, F5 1, F6 1, F7 0x01000101.

Run 59 capture: artifacts/obs/run59.mp4, 38157806 bytes, 75.0 s, serial 01acf2a84f107762. Text-only decoding and frame sampling through door ssh on host 192.168.0.38. no temp file, no local image read, no frames or sheets. UART control read first: C4 0, E8 0xFFFFFFFF, D6 0x00000000 at 36.57-36.60 s. PRRR C5 0x00000000 and NMRR C6 0x00000000 read before any timer map. Timer page mapped once only with TEX=0 C=0 B=1: C8 attr 4, C9 VA 0xC00F5000, D3/A3 PTE 0x0200A016, A4 VA 0xC00F5000. no plain or alias timer map. EF 0xFFFFFFFF held 42.40-46.83 s, dark 46.83 s, D1 absent: B=1 timer offset 0x0B byte read hung on the single map. Existing GIC CPU F9/DA, mapped timer word EE/D0, timer 0 E9/D5, GIC EC/D7 and GCC ED/D8 not reached. Reading: same-boot aliasing is not required for the hang. PRRR and NMRR are zero so TEX/C/B bits do not select distinct memory types on this boot. Shim clocks ran: F1 0x00001594, F2 0x0022BB7F, F3 0x000078E2, F4 0x0072A3A2, F5 1, F6 1, F7 0x01000101.

Run 60 capture: artifacts/obs/run60.mp4, 38134895 bytes, 75.0 s, serial 01acf2a84f107762. Text-only decoding and frame sampling through door ssh on host 192.168.0.38. no temp file, no local image read, no frames or sheets. UART control read first: C4 0x00000000 at 34.40-34.47 s, E8 0xFFFFFFFF at 34.87-34.93 s, D6 0x00000000 at 35.37-35.43 s. SCTLR C0 0x00C55879 at 35.83-35.90 s and TRE bit 28 C1 0 at 36.33-36.37 s: TRE clear, so PRRR is not used and page bits are read directly. PRRR C5 0x00000000 at 36.43-36.83 s and NMRR C6 0x00000000 at 36.90-37.33 s. Run 59 single 4 KB timer map stayed: C8 attr 4, C9 VA 0xC00F5000, D3/A3 PTE 0x0200A016, A4 VA 0xC00F5000. UART PTE A0 0x16340012, GIC PTE A1 0x02000012, GCC PTE A2 0x00900012. Existing kernel GIC CPU page offset 0: F9 0xFFFFFFFF held 42.13-45.93 s, dark 45.93 s, DA never appeared, so the GIC CPU page read through mako_gic_cpu_base hung. Not reached: 1 MB section map C2/CA/CB, section timer offset 0x08 read EA/DC, B=1 timer byte EF/D1, mapped timer offset 0x08 word EE/D0, timer 0 E9/D5, GIC distributor EC/D7, GCC ED/D8. Reading: PRRR zero does not collapse maps because TRE is clear. the hang is not limited to the timer page. Shim clocks ran: F1 0x0000158F, F2 0x0022B2E7, F3 0x000078D2, F4 0x0072924A, F5 1, F6 1, F7 0x01000101.

Run 61 capture: artifacts/obs/run61.mp4, 40308285 bytes, 75.0 s, serial 01acf2a84f107762. Text-only decoding and frame sampling through door ssh on host 192.168.0.38. No temp file, no local image read, no frames or sheets. Order: UART control read first (C4/E8/D6), SCTLR C0/C1, PRRR C5/NMRR C6, DACR B4/B5, single timer map C8/C9/D3/A3/A4, UART/GIC/GCC PTE A0/A1/A2, L1 entries B6/B8/B7, section-entry scan BB/BC, GIC CPU VA/L1/PTE B9/BA/BD, then 1 MB section map C2/CA/CB, section timer offset 0x08 read EA/DC, existing GIC CPU page read F9/DA, B=1 timer byte EF/D1, mapped timer offset 0x08 word EE/D0, timer 0 E9/D5, GIC EC/D7, GCC ED/D8. C4 0, E8 0xFFFFFFFF, D6 0x00000000, C0 SCTLR 0x00C55879, C1 TRE 0, C5 PRRR 0, C6 NMRR 0. DACR B4 0x00000001 from 45.33 s, B5 0x00000001 from 45.47 s: domain 0 Client. Run 59 single timer map C8 4, C9 0xC00F5000, D3/A3 0x0200A016, A4 0xC00F5000. UART A0 0x16340012, GIC A1 0x02000012, GCC A2 0x00900012. B6 gic2_va 0xC00F6000. B8 L1 entry for gic2_va covering physical 0x02000000 is 0x80CA8001 at 51.63-51.70 s. B7 L1 entry for timer_va covering physical 0x0200A000 is 0x80CA8001 at 51.77-52.27 s. Both are table descriptors to L2 table PA 0x80CA8000, not Normal cacheable sections. The BB scan for a section entry started at 52.33 s, painting a value from 0x80CA8001 toward zero. Watchdog dark came at 52.70 s, about 19.9 s after shim E0 at 32.77 s. BB final value and BC did not appear. Not reached: section map C2/CA/CB, section read EA/DC, GIC CPU B9/BA/BD and F9/DA, B=1 byte EF/D1, mapped word EE/D0, timer 0 E9/D5, GIC EC/D7, GCC ED/D8. Reading: both L1 entries are table descriptors, so the section-entry cause is not supported for those pages. DACR domain 0 is Client. The watchdog cut off the section path, so section map and section read remain open. Shim clocks ran: F1 0x00001594, F2 0x0022BB26, F3 0x000078E2, F4 0x0072A39A, F5 1, F6 1, F7 0x01000101.

Run 62 capture: artifacts/obs/run62.mp4, 32075402 bytes, 75.0 s, serial 01acf2a84f107762. Text-only decoding and frame sampling through door ssh on host 192.168.0.38. No temp file, no local image read, no frames or sheets. Lean order: UART control C4, then 1 MB section map C2/CA/CB, offset 0x08 read EA/DC, then GIC CPU page B9/BA/BD and F9/DA. later diagnostics moved behind the section probe. C4 0x00000000 at 36.30-36.37 s. Section map: C2 old L1 0x00000000, CA descriptor 0x02000406, CB VA 0xF0000000. EA pending at 38.33-38.40 s. DC result 0x0004765C at 38.87-38.93 s: the offset 0x08 read through section VA 0xF000A008 completed. GIC CPU page from ml_io_map: B9 VA 0xC00F4000, BA L1 0x80CA8001, BD PTE 0x02002012 (Strongly-ordered, TEX=0 C=0 B=0). F9 pending 0xFFFFFFFF at 40.77-40.83 s and held until dark at 67.63 s. DA never appeared. Watchdog named: shim/mako_boot.S arms the APQ8064 APCS watchdog at 0x0208a000. timeout changed from 0x000a0000 (20 s) to 0x00140000 (40 s at 32768 Hz). Dark at 67.63 s was 40.00 s after shim E0 at 27.63 s, so the APQ8064 watchdog fired and the hold-off fix worked. The GIC CPU page read at PA 0x02002000 still hung. Not reached: DA, EF/D1, EE/D0, E9/D5, EC/D7, ED/D8. Shim clocks: F1 0x0000158E, F2 0x0022B2D8, F3 0x000078D2, F4 0x007292FD, F5 1, F6 1, F7 0x01000101.
