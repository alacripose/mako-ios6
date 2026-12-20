# 2026-12-20 mako alias timer offset 0x08 order probe (run 56)

Ticket: T-MAKO-0002 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Rules and cost
- Known-good UART control read first. State cost before boot. No temp, tmp or .work path. All writes through the door. Decoder piped over ssh with no temp file.
- Cost: one boot with run 56 image, 75 s capture, 300 s probe timeout, watchdog reset about 20 s after shim start.

## Source and build
- Source sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c: 36187 bytes, sha256 d19e921447bdf73abe0142fd5d6bc255f6d9aef6170376ac535f26f1338a41fc, blake3 503ef19de516616d7e0c711befbbd3ac33b6c2498abdbe398e8c2433490054b2.
- Same maps and PTEs as run 55: plain timer attr 0, alias timer TEX=1 C=0 B=0 S=0 AP kept (attr 0x00000040), B=1 timer TEX=0 C=0 B=1 AP kept (attr 0x00000004), GIC distributor, GCC, UART. All three timer maps use physical page 0x0200A000. Shim unchanged from run 50.
- Pending labels before reads: E8 UART offset 0, EB alias timer 0x08, EE B=1 timer 0x08, EA plain timer 0x08, E9 timer offset 0, EC GIC dist 0, ED GCC 0. Results after reads: D6, D9, D0, D4, D5, D7, D8 in that order.
- Debian build via door: make exit 0. mach_kernel.sys 9658832 bytes, sha256 9a4adb4f684de2c54673555406c852f424876735ecbef37de7080dac6c6175b6, blake3 d0f9398c6d142641bfbcf80eaee96f1dd0b8cf6384aa88578f6114923862ffcb.
- Image build/mako-boot-test.img: 9963520 bytes, sha256 bddfad44b8ae028d08dcfe74b2a692ff7da9cdee5cf340167331546efe77b2d6, blake3 bd4c96ffa29bbd040d5bd6242ccf640a45f9a3ee9b75218f1b14d92f6f8b34af. Receipt boot-image.json blake3 58ddb679cc1705e3ed8dc65c79fce54303c11fdc3ada619b0b1a6f4a8446bf94.

## Capture
- artifacts/obs/run56.mp4: 37219279 bytes, 75.000000 s, 2250 frames, sha256 a2bb72b09fa916894add0bcef740b253e643fdf41177759188eb276cdbe72baf, blake3 eb06be7a0b31562380db29a895f6211fcb180920801e740711ab2b98fdc1d7cc.
- Preboot artifacts/obs/run56-preboot.json blake3 b8bd2250699ef7c049dda4cec96d8718e23780922e72e3d5542fb95ede31aa64.
- Probe log data/door/run56-probe.log; final ok true, bootOk true, backOk true; Android returned as mako 01acf2a84f107762.
- Decoder data/run56/decode56.py piped over ssh. Second text-only frame sampling at 0.25 s steps read 44.50-51.80 s.

## Decoded grids
- Shim: E0 0, E1 0, E3 0x00000003, E4 0, E5 0, E6 0, E7 0. F0 0x01000001 at 33.27-33.33 s; F1 0x00001593, F2 0x0022BB3C, F3 0x000078E2, F4 0x0072A383, F5 1, F6 1, F7 0x01000101.
- Clocks: GPT delta 25423 counts = 0.7758 s; DGT delta 5236807 counts = 0.7758 s. Both run.
- Kernel: C4 0x00000000, C8 0x00000000, C9 0xC00F5000, D3 0x0200A012 (plain timer PTE), A0 0x16340012, A1 0x02000012, A2 0x00900012, A5 0x0200A052 (alias PTE), A6 0xC00FB000 (alias VA), A3 0x0200A016 (B=1 PTE), A4 0xC00FC000 (B=1 VA).
- E8 0xFFFFFFFF at 45.00 s, then D6 0x00000000 at 45.50 s: UART offset 0 read returned zero.
- EB 0xFFFFFFFF from 46.00 s to 51.27 s, dark at 51.50 s; D9 never appeared: alias timer offset 0x08 read hung.
- B=1 timer 0x08 (EE/D0), plain timer 0x08 (EA/D4), timer offset 0 (E9/D5), GIC (EC/D7) and GCC (ED/D8) not reached.

## What run 56 proved
- Pending labels work: E8 named UART before D6 arrived; EB held to dark and named alias timer offset 0x08 as the hung read.
- UART mapped page answers: D6 0x00000000 with PTE 0x16340012.
- Alias timer offset 0x08 through the TEX=1 map hangs: PTE A5 0x0200A052 at VA 0xC00FB000, same page 0x0200A000. The read did not return.
- So the tested alternative memory type on the timer page still hangs. The B=1 map is built with PTE A3 0x0200A016 at VA 0xC00FC000, but its read did not run.
- Across runs 52-56, UART answers while mapped timer, GCC and GIC pages hang. Low PTE bits 0x012 alone do not explain it.

## Page-type question: support and open parts
- Run 56 adds one data point: TEX=1 Normal uncached alias on the timer page hangs at offset 0x08.
- The B=1 map was not read. Prefetch, page setup as a whole, or another MMU-on path stays open. These records do not separate those causes.

## Not checked
- B=1 timer offset 0x08 (D0), plain timer offset 0x08 (D4), timer offset 0 (D5), GIC (D7), GCC (D8). Comparing plain, alias and B=1 on the same page. Meaning of SPSS_TIMER_STATUS bit 24.

## Prose tools and lifestream
- prose-fundamentals tools holds only the gate and rule files, no writer script. I applied its rules and ran the gate through the door.
- Lifestream refused --as juno as roster-row-absent. That is the door own answer, recorded here and not retried.

## Gate result
- tools/gate.py ran through the door after the records were written. It reported 12 checks and 0 refusals.
- Gate stdout digest blake3:0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268; saved in data/run56/gate56-stdout.txt.
- Gate receipt artifacts/receipts/gate-run.json updated for run 56; port status came from tools/port.py status (exit 3 expected, boot blocked) and docs/NEXT-STEP.md and site/index.html were regenerated.

## Next step
- Run 57 with same maps and pending labels, reorder so the B=1 timer read comes first after UART: UART offset 0 (D6), B=1 timer offset 0x08 (D0), plain timer offset 0x08 (D4), timer offset 0 (D5), GIC (D7), GCC (D8) last. That tests the B=1 map before any known hang.
