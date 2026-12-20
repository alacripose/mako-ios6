# 2026-12-20 mako GCC two-offset two-attribute read probe and timer-offset-08 timebase path

Ticket: T-MAKO-0001 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Contract and rules
Contract revision 1.2 was read in full through the door with the civilians ticket (85,367 bytes, 1,965 lines, blake3:ac4a8497980eeeb4cd2729784f65b8a3853363dd39731a3986c92a2a97ec6c81). AGENTS.md was read in full through the door (31,388 bytes, blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da). Clauses relied on, verbatim: clause 9, "All project development and project-state inspection must use the approved family devkit." clause 11, "Project reads are not exempt from the devkit requirement." clause 20, "Direct commits, merges, releases, or deployment operations are permitted only when the ticket grants the relevant capability and the applicable Owner approval has been recorded." clause 46, "A project-state statement contradicted by the authoritative sweep or source must be withdrawn and corrected." Rule of Three, verbatim: "the third instance of a pattern should trigger refactoring and deduplication. The 1st and 2nd absolutely should not."

## Source and changes
- File: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 46215 bytes, sha256 f76f185de7c6680b29858babe706d27db765ebb42fe73f95271f00bf55e38d43, blake3 c056ae1ce6a0c9213b0100d3762428befc4f8ccb16bf459129eab1e91b96231c. The same bytes were synced to Debian 192.168.0.15 at /home/alacrity/mako-toolchain/src/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c and the sha256 matched.
- Run 68 adds MAKO_SECTION_GCC2_VA 0xF0500000 mapped to PA 0x00900000 with texcb 0x00000004, which pmap_map_device_section_attr turns into section descriptor 0x00900406 (shared device). GCC remains at VA 0xF0100000 with texcb 0, descriptor 0x00900402 (strongly ordered). Both L1 entries are checked in the section fallback and both descriptors are painted with markers A2 and CE before any GCC read.
- mako_abort_caught now stores mako_abort_last_fsr and mako_abort_last_far. The GCC read probe wraps four reads in mako_fault_read32: offset 0x000 through 0x00900402 (D9), offset 0x000 through 0x00900406 (DE), offset 0x2FC0 through 0x00900402 (DF), and offset 0x2FC0 through 0x00900406 (EB). A caught Data Abort paints 0xBAD00000 OR (FSR and 0xFFF). If every one of the four reads is caught, D8 is painted 0xB10C0000 as the blocked region marker. otherwise D8 carries the first returning value. The old plain GCC read is removed.
- mako_timebase_init now uses the already answering 32-bit counter at PA 0x0200A000 offset 0x08 through VA 0xF000A008. It samples before and after, requires the count to change, sets mako_timebase_ready, uses MAKO_GPT_HZ 32768 for timebase and decrementer, and does not arm DGT0 in this function so the GPT path can reach DD. mako_sample_counter_locked now also reads the timer at offset 0x08. DA is painted at timebase entry and DD after ready.
- shim/mako_boot.S, 10729 bytes, sha256 6779620b0a3fb9d5d34af9d2d62f1aace772f3abf5defc37188c41cf82c9b7fb, blake3 951c1543a126eb3f6eed101d0b176a93191c99924edc880ce1cfc2f00bf15500, unchanged from run 67: watchdog stays 0x00FFFFFF (about 512 s).
- The 1 MB section mappings stay in place. The 4 KB page route is unchanged from run 67 and stays recorded debt.
- Record correction under clause 46: in the run 67 decode, timer offset 0x08 (D0) returned 0x0010A5AE, E9 held 0x0010A5AE, and timer offset 0x000 (D5) returned 0. The offset 0x08 counter is a working 32-bit counter in run 68 (D0 0x00128B1E) and is used for timebase init as directed.

## Build on Debian 192.168.0.15
- One boot, 90 s capture, watchdog 0x00FFFFFF (about 512 s). Build passed: mach_kernel.sys 9665376 bytes, sha256 a0a525dcc6e5020f6678ab0ce0fc78e803a21d854854598c4fe66f61f5d8f7cb, blake3 e9c1c4e7f038e4e9fd56e109e7ed1e75ae6ddf5076f5c63e0bcc3c72c1c3c122. make log /home/alacrity/mako-run68-make.log. Local build/kernelcache.mako pulled with the same blake3.
- Boot image built with tools/build_boot_image.py and shim/mako_boot.S: build/mako-boot-test.img, 9967616 bytes, sha256 49d2901063c9d14bfdbebb44fca89ea9ede2412519552ca86ffb3b77347a83ec, blake3 cb8043b1a4944e627f6062a4542a4b7b42eaa42f832a7f163c22b543dfff278b. Receipt artifacts/receipts/boot-image.json, 2569 bytes, blake3 01ad2e0934f771b09a8eb1861ab6239eca92c9d615c99172d7ea774bbdbbd319. Trampoline 1492 bytes, sha256 8e16c53c338375ba8dc3bc4ae179f9b1754b2d65ea2278e8054e027a49bcce18. Header entry_va 0x8011a8e0, top_of_kernel_data_phys 0x80c84000, kernel_size 9965568.
- Runner tools/run_probe.mjs, 10859 bytes, sha256 8dc6486592bb5b50bfc0e94df4d9c4007cc21c561231aaa387e660ca92bdf040, blake3 6b29d54a2b2fd43fb444098ed8a0d140c723f1e69030950a4bfb7caf1803e414. decoder data/run68/decode68.py, 1965 bytes, sha256 6b5e89c56231304404ee70e811aa2746f2968fbefdd629228e934790b84344cc, blake3 dec1024fbb7594193803c6fe44da99d9025b5ab42e14f246c920a0ccd2227ad6.

## Boot, capture and decode
- Preflight adb showed 01acf2a84f107762 transport_id 33. fastboot boot build/mako-boot-test.img returned held true. the probe final result was ok false, bootOk true, backOk false, captureFinished true, pulled 41192761 bytes. Android did not return within the probe 120 s wait because the watchdog is about 512 s. After the 512 s watchdog window the phone returned: at 2026-12-20T08:14:02Z adb devices showed 01acf2a84f107762 transport_id 34 and getprop sys.boot_completed returned 1. This confirms the long watchdog lets the hang stay visible and then resets the phone to Android.
- Capture artifacts/obs/run68.mp4, 41192761 bytes, 90.0 s, sha256 3ec93e1bf2f8fe0de6ecf4b9d2e888fea7e9acc19ad4496e3d4216b76f479d3c, blake3 75c6dc20f47af16de7b64328861a3989843d48d7e3aefcd6f3395a61acf6f1a1. Preboot artifacts/obs/run68-preboot.json, 682 bytes, blake3 bc16043250104389293e410c51cdf93d6da91559aead51b358c5b1d731bbc75d. Probe log data/door/run68-probe.log, 859 bytes, blake3 30042c997acd889c5d435eaada77b2cc5d59c34a2545a4bc4cf78ca542fbda15.
- Decode ran over ssh stdin with no temp file on the capture host. 2700 frames. Full decode saved in data/run68/decode68-output.txt, 13783 bytes, blake3 4e2d22992b8db24bf76c723f0a13f77044bf8e2c644bb907e12c13cb806db63b. E0 at 27.00-27.13 s. C4 0, FD 0. No DARK appears after E0.

## Findings in run 68
- Page route unchanged and still debt: B9 0x80300000, BA 0x80000000, B3 0x80CAC001, B4 0x80CAC000, BF 0x809AC000. BD pending, FA DFSR 0x00000007 at 56.43-56.53 s, FB DFAR 0xC00F5000 at 57.00-57.10 s, BE 0, CD 1. DC GIC CPU control 1 at 59.50-59.63 s. D4 fallback flag 1 at 59.67-60.20 s.
- Section fallback markers: C9 timer VA 0xF000A000 at 60.67-60.73 s. D3 timer L1 0x02000406 at 61.17-61.23 s. A0 UART 0x16300402 at 61.70-61.77 s. A1 GIC CPU 0x02000406 at 62.20-62.27 s. A2 GCC strongly ordered 0x00900402 at 62.73-62.77 s. CE GCC shared device 0x00900406 at 63.23-63.30 s. F8 MDP4 0x05100402 at 63.77-63.80 s. F9 DSI0 0x04700402 at 64.07-64.33 s.
- Both GCC descriptors were painted again immediately before the first GCC read: A2 0x00900402 at 69.67-69.77 s and CE 0x00900406 at 69.83-70.37 s. ED pending 0xFFFFFFFF was on screen at 69.03-69.13 s before the probe descriptors.
- Timer reads through the section: D1 byte offset 0xB 0 at 65.30-65.37 s. D0 count offset 0x08 0x00128B1E at 66.37-66.43 s. E9 last held 0x00128B1E at 66.47-66.93 s. D5 word offset 0x000 0 at 67.43-67.47 s. GIC read D7 word offset 0x000 1 at 68.43-68.50 s.
- GCC reads through the abort catch: all four were refused with a Data Abort and painted 0xBAD00005 (FSR 5):
 - offset 0x000 through 0x00900402: D9 0xBAD00005 at 71.90-71.97 s. FA 0x00000005, FB 0xF0100000 at 71.30-71.40 s.
 - offset 0x000 through 0x00900406: DE 0xBAD00005 at 73.50-73.57 s. FB 0xF0500000 at 72.90-72.97 s.
 - offset 0x2FC0 through 0x00900402: DF 0xBAD00005 at 75.10-75.17 s. FB 0xF0102FC0 at 74.50-74.57 s.
 - offset 0x2FC0 through 0x00900406: EB 0xBAD00005 at 76.70-76.77 s. FB 0xF0502FC0 at 76.10-76.17 s.
- D8 painted the blocked sentinel 0xB10C0000 from 77.33 s through 89.97 s. There was no DA and no sustained DD. the single-frame DD 1 at 60.23 s is a paint transition between D4 and C9, not a timebase marker. Timebase entry DA and ready DD were not reached.

## What this settles
- The GCC region does not hang silently in run 68 when the read is wrapped in the Data Abort catch: every tested read raises a caught Data Abort with FSR 5 (section translation fault) at both offsets and both attributes. The faulting addresses are F0100000, F0500000, F0102FC0 and F0502FC0.
- Offsets 0x000 and 0x2FC0 behave the same, and attributes 0x00900402 and 0x00900406 behave the same. This does not separate a dead block from a blocked access. it shows a consistent refusal at the section translation stage. Without another route, I cannot tell a firmware block from a dead block.
- The GCC region was marked blocked with D8 0xB10C0000 and no further GCC reads were made this run.
- The timer at offset 0x08 still answers as a 32-bit counter (D0 0x00128B1E). The boot still stops after D8 and before timebase entry DA. DA and DD are absent.

## Could not confirm
- Why the GCC section reads raise FSR 5 (section translation fault) at both tested VAs even though A2 and CE printed valid L1 section descriptors 0x00900402 and 0x00900406. The timer, GIC and UART sections work through the same mapping path.
- Whether the GCC region is blocked by firmware access control or is a dead block. Without a route I do not have, I cannot separate the two.
- Why the boot stops after D8 and before timebase entry DA. The next code after D8 is the return from mako_gcc_probe, then mako_gic_cpu_init writes to the GIC CPU interface. no marker settles that step.
- Timebase entry DA and ready DD were not reached. The new GPT timebase code was not executed.

## Next step
- Run 69 should instrument the path after D8 before timebase entry: add markers immediately after mako_gcc_probe returns, before and after each GIC CPU interface write, and at the point where PE would call timebase_init. Keep the long watchdog, the 1 MB section mappings, the D8 blocked marker, and the page route as recorded debt. Do not retry GCC reads this run. If the GIC CPU writes are the stop, move or guard them so timebase init from timer offset 0x08 can run and DA and DD can paint.

## Lifestream and collab
lifestream --as juno and collab --as juno were both refused with roster-row-absent (exit 1). Recorded in data/run68/lifestream68.json, 451 bytes, blake3 e3d8bfb2a00d82d4124d928532b311446f5683b7142e19a4ccdb3fcc2bbfc5c9. No key was guessed. Work continued.

## Gate
Gate passed: 12 checks, 0 refusals, stdout blake3 0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268, saved in data/run68/gate68-stdout.txt (1068 bytes, same blake3). Gate receipt artifacts/receipts/gate-run.json updated for run 68. Port status came from tools/port.py status (exit 3 expected, boot blocked) and wrote artifacts/receipts/port-status.json and artifacts/receipts/ipsw-status.json. tools/port.py plan wrote docs/NEXT-STEP.md. tools/landing.py wrote site/index.html and tools/landing.py --check passed. tools/prose_write.py changed the note in place and passed the README paragraph. Lifestream and collab refused --as juno as roster-row-absent and were recorded in data/run68/lifestream68.json.


