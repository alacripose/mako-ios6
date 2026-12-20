# 2026-12-20 mako long watchdog, MDP4/DSI0 section evidence and GCC read probe

Ticket: T-MAKO-0001 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Contract and rules
Contract revision 1.2 was read through the door with the civilians ticket (85,367 bytes, 1,965 lines, blake3:ac4a8497980eeeb4cd2729784f65b8a3853363dd39731a3986c92a2a97ec6c81). AGENTS.md was read in full (31,388 bytes, blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da). Clauses relied on, verbatim: clause 9, "All project development and project-state inspection must use the approved family devkit." clause 11, "Project reads are not exempt from the devkit requirement." clause 20, "Direct commits, merges, releases, or deployment operations are permitted only when the ticket grants the relevant capability and the applicable Owner approval has been recorded." clause 46, "A project-state statement contradicted by the authoritative sweep or source must be withdrawn and corrected." Rule of Three, verbatim: "the third instance of a pattern should trigger refactoring and deduplication. The 1st and 2nd absolutely should not."

## Source and changes
- shim/mako_boot.S, 10729 bytes, sha256 6779620b0a3fb9d5d34af9d2d62f1aace772f3abf5defc37188c41cf82c9b7fb, blake3 951c1543a126eb3f6eed101d0b176a93191c99924edc880ce1cfc2f00bf15500. The APCS watchdog bark and bite now load 0x00FFFFFF instead of 0x00140000. At 32768 Hz that is about 512 s, so a slow read cannot erase a marker.
- File: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 44603 bytes, sha256 d65862a426c3cea8f7b908c0c6febc55a4c9fb2ee272d722155325582c1fcd7e, blake3 06d1787d69c7b991112c718390817e406f15a0d7673b09e7520da97a964d31e2. The same bytes were synced to Debian 192.168.0.15 and the sha256 matched.
- Run 67 keeps the 1 MB section device mappings. It adds marker F8 for the MDP4 section L1 entry and marker F9 for the DSI0 section L1 entry in the fallback branch.
- Run 67 shortens the fallback marker path. It removes duplicate fallback markers C8, A3, A4, B6, B8, B7, BB and BC. It keeps C9 timer VA, D3 timer L1, A0 UART, A1 GIC CPU, A2 GCC, F8 MDP4 and F9 DSI0.
- E9 before the timer offset 0x000 read now paints the last held timer count (timer_count8), not 0xFFFFFFFF. If that read hangs, E9 shows the last count and D5 is absent.
- Run 67 adds marker DA at mako_timebase_init entry with mako_timer_base and marker DD after timebase ready. The 4 KB page route is unchanged from run 66 and stays recorded debt.
- The other tracked kernel files (trap.c, pmap.c, pmap.h) are unchanged from run 66.

## Build on Debian 192.168.0.15
- One boot, 90 s capture, watchdog 0x00FFFFFF (about 512 s). Build passed: mach_kernel.sys 9665092 bytes, sha256 1b50d4738e57015dc7ec1a6bbe53c18446f484fd5f0bfc43702849539063cc84, blake3 9c892c19d941fbe20e9d4c907d97bc4a5e88d9f77d1cbd7e721f48fa3748fd93. make log /home/alacrity/mako-run67-make.log. Local build/kernelcache.mako pulled with the same bytes and blake3.
- Boot image built with tools/build_boot_image.py and shim/mako_boot.S: build/mako-boot-test.img, 9967616 bytes, sha256 e9a0f85e5e77a8814c43f91bb58f6969d318b74d490757730b5a64e4ad09c5e5, blake3 f6e7f061d53e066a2101f5fa0fe37daf5c67cc61d9a5b8f0773a92e9754ac0eb. Receipt artifacts/receipts/boot-image.json, 2569 bytes, blake3 dfef6d332227701addb7cbde5386717b9a132a1cfe7b06dfdb16cc3944d1e9fb. Trampoline 1492 bytes, sha256 8e16c53c338375ba8dc3bc4ae179f9b1754b2d65ea2278e8054e027a49bcce18. Header entry_va 0x8011a8e0, top_of_kernel_data_phys 0x80c84000, kernel_size 9965568.
- Runner tools/run_probe.mjs, 10859 bytes, blake3 c507c25283b2196a7f3cb1f1918e75cf076ada6dd166d15df45282ead4748e15. decoder data/run67/decode67.py, 1965 bytes, blake3 e9bf4c326527c1fb9bac516238ac570ffe0b5778515acbddfd88115ddd23122a.

## Boot, capture and decode
- Preflight adb transport_id 32. fastboot boot build/mako-boot-test.img returned OKAY. the probe final result was ok false, bootOk true, backOk false, captureFinished true, pulled 37469727 bytes. Android did not return within the probe 120 s wait because the watchdog is now about 512 s. After the 512 s watchdog window the phone returned: at 2026-12-20T07:49:58Z adb devices showed 01acf2a84f107762 transport_id 33 and getprop sys.boot_completed returned 1. This confirms the long watchdog keeps the hang visible and then resets the phone to Android.
- Capture artifacts/obs/run67.mp4, 37469727 bytes, 90.0 s, sha256 7a95780576c4a456d7b728e966206c2f86224d034e2927f88f1242fd47daf94d, blake3 621984f46d79ac8252144f6dfce531fdb8d040dadfa3e17b965af58edf754ff0. Preboot artifacts/obs/run67-preboot.json, 682 bytes, blake3 84c0ae3912a07a4aebebeed3761443f3fcee44a11607d26ce36652efb21accbd. Probe log data/door/run67-probe.log, 4502 bytes, blake3 f1a02fa8553a9ee1ba9288bb2d0699ee4a6ec8c4653004c501145c81d18ff519.
- Decode ran over ssh stdin with no temp file on the capture host. 2700 frames. E0 at 29.30-29.43 s. E1 0, E3 3, E4/E5/E6/E7 0. F1 0x00001594, F2 0x0022BB4B, F3 0x000078E2, F4 0x0072A3B2, F5 1, F6 1, F7 0x01000101. C4 0, FD 0. No DARK appears after E0.

## Findings in run 67
- Page route unchanged and still debt: B9 0x80300000, BA 0x80000000, BF 0x809AC000. TTBCR 0x00000002, TTBR0/TTBR1 0x80C88018, live base 0x80C88000. B3 0x80CAC001, B4 0x80CAC000. table section C0 0xE0000000, C5 0x80C00402, B1 0x80CAC001, B2 0. working section CA 0x02000406, CB 0xF0000000, AB 0xC00, AC 0xF00, AD 0xF5, AE 0x3D4, DB 0x02000406. C1 0, C7 0x02002016, BB 0x02002016, D6 0x02002016, C6 0x809AC3D4. BD pending, FA DFSR 0x00000007 at 56.13-56.20 s, FB DFAR 0xC00F5000 at 56.63-56.67 s, BE 0, CD 1. DC 0x00000001, D4 1.
- Section fallback markers: C9 timer VA 0xF000A000 at 59.87-59.90 s. D3 timer L1 0x02000406 at 60.33-60.40 s. A0 UART 0x16300402 at 60.87-60.93 s. A1 GIC CPU 0x02000406 at 61.33-61.43 s. A2 GCC 0x00900402 at 61.87-61.93 s. F8 MDP4 0x05100402 at 62.20-62.43 s. F9 DSI0 0x04700402 at 62.67-62.93 s. The MDP4 and DSI0 sections now have marker evidence.
- Timer reads through the section: EF pending at 63.37-63.43 s. D1 timer byte offset 0xB 0 at 63.90-63.93 s. EE pending at 64.37-64.43 s. D0 timer count offset 0x08 0x0010A5AE at 64.90-64.97 s. E9 last held timer count 0x0010A5AE at 65.00-65.47 s. D5 timer word offset 0x000 0 at 65.93-65.97 s. The timer offset 0x000 read did not hang. it returned 0.
- GIC read: EC pending at 66.40-66.47 s. D7 GIC word offset 0x000 0x00000001 at 66.93-67.00 s.
- GCC read: ED pending 0xFFFFFFFF from 67.43 s to 89.97 s. D8 never appeared. The screen stayed lit. no DARK followed E0 and the 512 s watchdog did not fire inside the 90 s capture. Therefore the GCC word read at offset 0x000 hung. the last marker belongs to GCC offset 0x000 through VA 0xF0100000 with section descriptor 0x00900402.
- D8, timebase entry DA and timebase ready DD did not appear. The boot did not reach timebase init.

## What this settles
- The shim watchdog is no longer a 40 s clock. A hang now stays as the last marker on a lit screen inside the 90 s capture.
- The timer offset 0x000 read succeeded and returned 0. E9 carried the last held count 0x0010A5AE before that read.
- MDP4 and DSI0 sections installed with L1 entries 0x05100402 and 0x04700402.
- The port now stops at the GCC section word read at offset 0x000. The GCC section is installed, but the read after ED pending does not return.

## Could not confirm
- The exact cause of the GCC read hang at VA 0xF0100000 offset 0x000 with section descriptor 0x00900402. The section is installed, but the read does not return.
- D8 GCC word, timebase entry DA and timebase ready DD were not reached. The boot did not reach timebase init.
- The phone had not returned to Android at the probe 120 s wait because the watchdog is about 512 s. the later phone check is recorded above.

## Next step
- Run 68 should focus on the GCC section read hang at offset 0x000. Keep the long watchdog, the 1 MB section mappings and the page route as recorded debt. Test a GCC read at a known offset such as 0x2FC0 or read the GCC section with a different mapping attribute, and record which offset hangs. Do not chase the 4 KB page route until the section path moves past GCC.

## Lifestream and collab
lifestream --as juno and collab --as juno were both refused with roster-row-absent (exit 1). Recorded in data/run67/lifestream67.json, 451 bytes, blake3 e3d8bfb2a00d82d4124d928532b311446f5683b7142e19a4ccdb3fcc2bbfc5c9. No key was guessed. work continued.

## Gate
Gate passed: 12 checks, 0 refusals, stdout blake3 0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268, saved in data/run67/gate67-stdout.txt (1068 bytes, same blake3). Gate receipt artifacts/receipts/gate-run.json updated for run 67. Port status came from tools/port.py status (exit 3 expected, boot blocked) and wrote artifacts/receipts/port-status.json and artifacts/receipts/ipsw-status.json. tools/port.py plan wrote docs/NEXT-STEP.md. tools/landing.py wrote site/index.html and tools/landing.py --check passed. tools/prose_write.py changed this note in place and passed the README paragraph. Lifestream and collab refused --as juno as roster-row-absent and were recorded in data/run67/lifestream67.json.


