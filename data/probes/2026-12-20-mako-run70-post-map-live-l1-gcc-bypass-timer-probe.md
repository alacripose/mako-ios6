# 2026-12-20 mako run 70 post-map live L1, GCC bypass and timer paint probe

Ticket: T-MAKO-0001 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Contract and rules
Contract revision 1.2 was read in full through the door with the civilians ticket (85,367 bytes, 1,965 lines, blake3:ac4a8497980eeeb4cd2729784f65b8a3853363dd39731a3986c92a2a97ec6c81). AGENTS.md was read in full through the door (31,388 bytes, blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da). Clauses relied on, verbatim: clause 9, "All project development and project-state inspection must use the approved family devkit." clause 11, "Project reads are not exempt from the devkit requirement." clause 20, "Direct commits, merges, releases, or deployment operations are permitted only when the ticket grants the relevant capability and the applicable Owner approval has been recorded." clause 46, "A project-state statement contradicted by the authoritative sweep or source must be withdrawn and corrected." Rule of Three, verbatim: "the third instance of a pattern should trigger refactoring and deduplication. The 1st and 2nd absolutely should not." All acts on family paths went through the devkit door. No heredoc was used. No temp, tmp, scratch or.work path was used.

## What changed in run 70
- Moved the live L1 word reads to immediately after mako_map_device_sections() and mako_section_devices = 1U in mako_section_probe. The 0xE0000000 table alias is still computed in the table-section block. Markers 0x93, 0x91 and 0x92 now print after the map.
- Replaced the mako_gcc_probe body with a bypass: pending marker 0xED, pmap descriptors 0xA2 and 0xCE, and blocked sentinel 0xD8 = 0xB10C0000. No mako_fault_read32 call remains in the probe.
- In mako_interrupt_init after marker 96: set mako_controller_ready = 1U, paint 0x9B, call mako_timebase_init() explicitly, paint 0x9F after the call returns, call ml_set_interrupts_enabled(was_enabled), and paint 0x9C.
- In mako_timebase_init: kept entry marker 0x9A, added 0x9E before the nested mako_interrupt_init call and 0x9D after it returns on the caller path. Kept DA, timer PA 0x0200A000 offset 0x08, DD, and mako_gic_cpu_init with markers 97, 98 and 99 after DD.
- Added a forward declaration static void mako_timebase_init(void). before mako_interrupt_init.
- Kept the long watchdog 0x00FFFFFF, 1 MB section mappings, D8 blocked marker, page route debt and GIC CPU markers after DD.
- Run 70 source: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 46,455 bytes, sha256 80779ed9c79f5928b19d7314d070888b0b58a2388691a68b305538d4fb7a20a3, blake3 fd5ce509ac140cc5cf5fd7896b8c57cf6152e149c91e98f658333d9fd08ad1d6. It was written to Debian at /home/alacrity/mako-toolchain/src/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c and the Debian blake3 matched.

## Build on Debian
- make exited 0 with TARGET_CONFIGS="debug arm apq8064_mako". Build log /home/alacrity/mako-run70-make.log.
- mach_kernel.sys 9,665,376 bytes, sha256 ef6d027b0d50cc9e0690340a0133aedf8196c5fb925ff71ea4dca979347dc76d, blake3 a78dfc84a84383931243acd96df6cd4fdd47eb2e142753d2196a5432f6ef2025.
- build/mako-boot-test.img 9,967,616 bytes, sha256 385c2991ec512c6bff8824f0d5fdefb0a388bcc2c826c5ee30e31edb8ed8cc44, blake3 55147fe850bea2113367c2734938a9c2f5623fe56446d8f04435e86e143a14fd.
- artifacts/receipts/boot-image.json 2,569 bytes, blake3 d9e5d45f4fecf1dc3683f487fb9c4320bdec5f219d8fc29585786d6799cd29cb. Trampoline 1,492 bytes, sha256 8e16c53c338375ba8dc3bc4ae179f9b1754b2d65ea2278e8054e027a49bcce18. entry_va 0x8011a8e0, top_of_kernel_data_phys 0x80c84000, header.kernel_size 9965568.

## Boot and capture
- One boot ran: fastboot boot build/mako-boot-test.img held true. Capture 90 s. Android did not return within the probe 120 s because the watchdog is about 512 s (backOk false, final ok false).
- Capture artifacts/obs/run70.mp4, 41,040,752 bytes, 90 s, sha256 665a513d360aad18ea4356311aed4b1b5d77994ce3f7086035f995ce3b4c9e96, blake3 142aa6be3e8808a30bbbf67ca136a6167b68b72dc739c03337ece9e09bbc911c.
- Preboot artifacts/obs/run70-preboot.json, 682 bytes, blake3 4215ba5f099337c10297740a466939d704cb8189fbd3a22593668e0fd0dadd5a.
- Probe log data/door/run70-probe.log, 4,502 bytes, blake3 f74dd1a23fee5a1d0dc26f62e6b667e0c8ac3f0267394a6df0f87bf320b79599.
- Decode ran over ssh stdin with no temp file. 2,700 frames. Full decode data/run70/decode70-output.txt, 13,520 bytes, blake3 179e2ea60e779a6da872f178e7a9d59345cb88ff3ddb51b046892b71c1f7fcc6.
- Runner tools/run_probe.mjs 10,859 bytes, blake3 316bd491ec2ca0fd1a0cf7aafe1b454fe116d357a5a7fc43f232f26022cde4e1. Decoder data/run70/decode70.py 1,965 bytes, blake3 57a085beb32d8ed0bf95a9b148150909af6b6d75989fc1a831aa92edaf2e04ee.

## Findings in run 70
- Page route debt unchanged: B9 0x80300000 at 39.63-39.93 s. BA 0x80000000 at 40.20-40.50 s. B3 0x80CAC001 at 43.00-43.07 s. B4 0x80CAC000 at 43.53-43.57 s. BF 0x809AC000 at 43.87-44.10 s. FA DFSR 0x00000007 at 56.70-56.80 s. FB DFAR 0xC00F5000 at 57.33-57.40 s. CD 1 at 58.37-58.43 s. DC GIC CPU control 1 at 59.40-59.47 s.
- Translation registers: B0 TTBCR settled at 0x00000002 at 40.90-40.97 s. A5 TTBR0 settled at 0x80C88018 at 41.47-41.50 s. A6 TTBR1 settled at 0x80C88018 at 41.57-42.03 s. A7 live_base settled at 0x80C88000 at 42.50-42.53 s.
- Table section proved again: C0 table_section_va 0xE0000000 at 45.83-46.20 s. C3 old_tte 0 at 46.37-46.77 s. C5 table_desc 0x80C00402 at 47.20-47.27 s. B1 table_l1_word 0x80CAC001 at 47.73-47.80 s. B2 table_l2_old 0 at 48.27-48.33 s.
- Live first-level read after mako_map_device_sections: marker 93 live_l1_alias settled at 0xE0088000 at 59.83-60.03 s. Marker 91 index 0xF00 * 4 settled at 0x02000406 at 60.43-60.53 s. Marker 92 index 0xF01 * 4 settled at 0x00900402 at 60.77-61.03 s. Marker D4 fallback flag 1 followed at 61.53-61.57 s.
- The live GCC slot at index 0xF01 holds 0x00900402 after the map. This equals the 0x00900402 strongly ordered GCC descriptor painted by A2 at 71.30-71.37 s. CE painted 0x00900406 for the shared device section at 71.83-71.93 s. The slot is populated. the read-before-map ordering error in run 69 is corrected by this observation.
- Section markers: C9 timer VA 0xF000A000 at 62.53-62.57 s. D3 timer L1 0x02000406 at 63.00-63.07 s. A0 UART 0x16300402 at 63.53-63.60 s. A1 GIC CPU 0x02000406 at 64.03-64.10 s. F8 MDP4 0x05100402 at 65.57-65.60 s. F9 DSI0 0x04700402 at 65.87-66.13 s.
- Timer and GIC reads: D1 byte offset 0xB 0 at 67.10-67.17 s. D0 count offset 0x08 0x00119E12 at 68.13-68.20 s. E9 0x00119E12 at 68.23-68.70 s. D5 offset 0x000 0 at 68.77-69.20 s. D7 GIC word 0x00000001 at 70.17-70.23 s.
- GCC reads bypassed: markers D9, DE, DF and EB did not appear. ED pending 0xFFFFFFFF at 70.73-70.80 s. A2 0x00900402 at 71.30-71.37 s. CE 0x00900406 at 71.83-71.93 s. D8 blocked sentinel 0xB10C0000 at 72.43-72.50 s. Marker 94 after mako_gcc_probe returned = 1 at 72.93-73.00 s.
- Post-96 path: 96 = 1 at 73.03-73.50 s. 9B after controller_ready = 1 at 73.57-74.03 s. 9A at explicit mako_timebase_init entry at 74.07-74.60 s. DA timer base 0xF000A000 at 75.17-75.23 s. DD ready 1 at 75.77-75.83 s.
- Markers after DD: 97 before GIC CPU PRIMASK write at 75.90-76.40 s. 98 after PRIMASK before CTRL at 76.47-76.97 s. 99 after CTRL write at 77.00-77.50 s. 9F after explicit mako_timebase_init returned at 77.57-78.03 s. 9C after ml_set_interrupts_enabled(was_enabled) at 78.07-89.97 s, held for 358 frames. The single-frame 9F at 73.53 s is a paint transition between 96 and 9B, not the settled marker. The single-frame DD 1 at 62.10 s is a paint transition before DA, not the timebase marker.
- Markers 9E and 9D did not appear because mako_controller_ready was already 1 when the explicit mako_timebase_init call ran, so the nested caller path was not entered. This boot used the explicit call path after 96.

## What this settles
- After mako_map_device_sections installs the GCC sections, live L1 index 0xF01 reads 0x00900402. The writer places the GCC descriptor in the live table. the zero in run 69 came from reading before the map.
- The GCC reads are bypassed. D8 stays 0xB10C0000 and no GCC Data Abort marker appeared.
- Timer bring-up ran explicitly after 96 and painted DA and DD on the marker grid from timer PA 0x0200A000 offset 0x08.
- The GIC CPU writes returned after DD: markers 97, 98 and 99 all appeared in order.
- ml_set_interrupts_enabled(was_enabled) returned in this boot: marker 9C followed it and held to 89.97 s. The run 69 stop between 96 and 9A was avoided by calling mako_timebase_init before that restore.

## Could not confirm
- Why the GCC reads raised FSR 5 even though the live GCC slot is 0x00900402. whether the GCC region is firmware-blocked or a dead block.
- The exact instruction that stopped run 69 between 96 and 9A. run 70 shows the explicit call and the later restore both returned, but the caller path from XNU was not entered because controller_ready was already set.
- Whether the boot continues past marker 9C to SpringBoard. the 90 s capture ends with 9C held and the phone return after the watchdog window is recorded below.
- The goal of DA and DD on the screen was reached on the marker grid. visual screen content was not inspected.

## Next step
- Run 71: keep the GCC bypass and D8 blocked, keep the explicit timebase bring-up path that painted DA and DD, and add a marker on the XNU path beyond marker 9C so the next stop can be located. Record whether the caller path ever enters mako_timebase_init with controller_ready still 0.

## Phone return
At 2026-12-20T08:58:33Z adb devices showed no phone. fastboot devices also showed no phone at 08:56:27Z. The phone did not return to Android within the observation window after the 90 s capture, although run 69 returned after the about 512 s watchdog window. Checks at 08:46:10Z, 08:47:13Z, 08:47:52Z, 08:49:53Z, 08:50:06Z, 08:52:00Z, 08:53:21Z, 08:54:50Z, 08:56:17Z and 08:58:33Z all showed no adb device. We did not press power or reset the phone. Phone return after run 70 is not confirmed.

## Lifestream and collab
lifestream --say --as juno was refused with roster-row-absent (exit 1). collab --post --as juno was refused with roster-row-absent (exit 1). Recorded in data/run70/lifestream70.json, 451 bytes, blake3 e3d8bfb2a00d82d4124d928532b311446f5683b7142e19a4ccdb3fcc2bbfc5c9. No key was guessed. Work continued.

## Gate
Gate passed: 12 checks, 0 refusals, stdout blake3 0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268, saved in data/run70/gate70-stdout.txt (1,068 bytes, same blake3). Gate receipt artifacts/receipts/gate-run.json updated for run 70. tools/port.py status exited 3 (boot blocked) and wrote artifacts/receipts/port-status.json and ipsw-status.json. tools/port.py plan wrote docs/NEXT-STEP.md. tools/landing.py wrote site/index.html and tools/landing.py --check passed. tools/prose_write.py rewrote the README run 70 paragraph and changed this note in place. tools/record_row.py appended one ledger row. Lifestream and collab refused as juno with roster-row-absent and were recorded in data/run70/lifestream70.json.
