# 2026-12-20 mako B=1 timer map and offset 0x08 order probe (run 55)

Ticket: T-MAKO-0002 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Rules and cost
- Known-good UART control read first. State cost before boot. No temp, tmp or .work path. All writes through the door. Decoder piped over ssh with no temp file.
- Cost: one boot with run 55 image, 75 s capture, 300 s probe timeout, watchdog reset about 20 s after shim start.

## Source and build
- Source sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c: 36362 bytes, sha256 e0a03ac38046df1dd3655edcfc867c5506251abd9a495abd33d42d990958bfb3, blake3 ded3581a6a7099ef9382fadcc91e9fbbacc1e5129baf1d9a36b5e6ed41922145.
- Maps: plain timer attr 0, GIC distributor, GCC, UART; second timer map TEX=1 C=0 B=0 S=0 AP kept (attr 0x00000040); third timer map TEX=0 C=0 B=1 AP kept (attr 0x00000004). All three timer maps use physical page 0x0200A000. Shim unchanged from run 50.
- Pending labels before reads: E8 UART offset 0, EA plain timer 0x08, EB alias timer 0x08, EE B=1 timer 0x08, E9 timer offset 0, EC GIC dist 0, ED GCC 0. Results after reads: D6, D4, D9, D0, D5, D7, D8 in that order.
- Debian build via door: make exit 0. mach_kernel.sys 9658832 bytes, sha256 5a45821abd7ce8ade25c5c0bdad39c63e35e4052f358af7ea644bb99c8d2f812, blake3 fb2496a850f21e80e1983045cb0e01da72b07ef4b5f9b3beae12d468ed363fbc.
- Image build/mako-boot-test.img: 9963520 bytes, sha256 647fa2aab11d77058f0c16e956af8482779bd4fb0b0884242c2057a945478272, blake3 d9a473b876a72ac960813c6f1979c0d88bb9cfa66f7ddf958763965fd4bf2dff. Receipt boot-image.json blake3 7f26f71b97c0a80d09e0ffd91cabc4193a3512e7c530e9962ebc65fde4363e6e.

## Capture
- artifacts/obs/run55.mp4: 41186033 bytes, 75.000000 s, 2250 frames, sha256 f679200c08c36ace7f5f93eba3e2de78bc79e6cef9c4f28c33592572407b050f, blake3 39424ae8a6f6578f5ebcc5ed372ad9a1ccfe4c2e78939d8a7b5cbddd19b6ce14.
- Preboot artifacts/obs/run55-preboot.json blake3 d632efac370d746381e9f8053afbc1ae20062b6ddbca552405472abf7df246e8.
- Probe log data/door/run55-probe.log; final ok true, bootOk true, backOk true; Android returned as mako 01acf2a84f107762.
- Decoder data/run55/decode55.py piped over ssh. Second text-only frame sampling at 0.25 s steps read 39.30-46.60 s.

## Decoded grids
- Shim: E0 0, E1 0, E3 0x00000003, E4 0, E5 0, E6 0, E7 0. F0 0x01000001 at 27.90-27.97 s; F1 0x0000158E, F2 0x0022B2F4, F3 0x000078D2, F4 0x00729301, F5 1, F6 1, F7 0x01000101.
- Clocks: GPT delta 25412 counts = 0.7755 s; DGT delta 5234701 counts = 0.7755 s. Both run.
- Kernel: C4 0x00000000, C8 0x00000000, C9 0xC00F5000, D3 0x0200A012 (plain timer PTE), A0 0x16340012, A1 0x02000012, A2 0x00900012, A5 0x0200A052 (alias PTE), A6 0xC00FB000 (alias VA), A3 0x0200A016 (B=1 PTE), A4 0xC00FC000 (B=1 VA).
- E8 0xFFFFFFFF at 39.57 s, then D6 0x00000000 at 40.07 s: UART offset 0 read returned zero.
- EA 0xFFFFFFFF from 40.57 s to 45.80 s, dark at 46.30 s; D4 never appeared: plain timer offset 0x08 read hung.
- Alias timer 0x08 (EB/D9), B=1 timer 0x08 (EE/D0), timer offset 0 (E9/D5), GIC (EC/D7) and GCC (ED/D8) not reached.

## What run 55 proved
- Pending labels work again: E8 named UART before D6 arrived; EA held to dark and named plain timer offset 0x08 as the hung read.
- UART mapped page answers: D6 0x00000000 with PTE 0x16340012.
- Plain timer offset 0x08 hangs: PTE 0x0200A012, same low bits 0x012 as UART.
- New B=1 timer map exists: PTE A3 0x0200A016 at VA 0xC00FC000, same page 0x0200A000, AP kept. Alias map remains PTE 0x0200A052 at VA 0xC00FB000.
- Across runs 52-55, with PTE low bits 0x012, UART answers and the first read among GCC, GIC, timer 0 and plain timer 0x08 hangs. The hang follows page and offset, not read order.

## Page-type question: support and open parts
- Records support: with MMU off the shim read the timer; with MMU on mapped UART answers and mapped timer hangs. Low PTE bits 0x012 alone do not explain the difference.
- Run 55 built two more timer mappings on the same page: alias PTE 0x0200A052 and B=1 PTE 0x0200A016. PTE readbacks prove the maps exist.
- Neither map was read because plain timer 0x08 hung first. So prefetch, page setup as a whole, or another MMU-on path stays open. These records do not separate those causes.

## Not checked
- Data reads for alias timer 0x08, B=1 timer 0x08, timer offset 0, GIC and GCC. Any plain-versus-alias or plain-versus-B=1 read comparison. Meaning of SPSS_TIMER_STATUS bit 24.

## Gate result
- tools/gate.py ran through the door after the records were written. It reported 12 checks and 0 refusals.
- Gate stdout digest blake3:0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268; saved in data/run55/gate55-stdout.txt.
- Gate receipt artifacts/receipts/gate-run.json updated for run 55; port status came from tools/port.py status (exit 3 expected, boot blocked) and docs/NEXT-STEP.md and site/index.html were regenerated.

## Next step
- Run 56 with same maps and pending labels, reorder: UART offset 0 (D6), alias timer 0x08 (D9), B=1 timer 0x08 (D0), plain timer 0x08 (D4), timer offset 0 (D5), GIC (D7), GCC (D8) last. That tests whether an alternative memory type answers on the same timer page.
