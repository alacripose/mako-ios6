# 2026-12-20 mako run 71 live L1 before one GCC read, post-9C marker and GIC unmask order probe

Ticket: T-MAKO-0001 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Contract and rules
Contract revision 1.2 was read in full through the door with the civilians ticket (85,367 bytes, 1,965 lines, blake3:ac4a8497980eeeb4cd2729784f65b8a3853363dd39731a3986c92a2a97ec6c81). AGENTS.md was read through the door (31,388 bytes, blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da). Clauses relied on, verbatim: clause 9, "All project development and project-state inspection must use the approved family devkit." clause 11, "Project reads are not exempt from the devkit requirement." clause 20, "Direct commits, merges, releases, or deployment operations are permitted only when the ticket grants the relevant capability and the applicable Owner approval has been recorded." clause 46, "A project-state statement contradicted by the authoritative sweep or source must be withdrawn and corrected." Rule of Three, verbatim: "the third instance of a pattern should trigger refactoring and deduplication. The 1st and 2nd absolutely should not." All acts on family paths went through the devkit door. No heredoc was used. No temp, tmp, scratch or.work path was used.

## Phone first
- Buffy restarted the phone before this run. At the start of run 71, the phone was seen in Android on Windows adb: serial 01acf2a84f107762, product occam, model Nexus_4, device mako, transport_id 36. fastboot devices was empty. Debian lsusb still showed no phone and Debian adb showed no device.
- The boot proceeded only after that Android answer.

## What changed in run 71
- Board file sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c: added static mako_live_l1_alias, saved after the live L1 alias is computed through the 0xE0000000 table section. mako_gcc_probe now re-reads live L1 index 0xF01 immediately before one fault-caught GCC read at VA 0xF0100000 offset 0x000, paints E1 live slot, E2 read value, E3 abort flag, then keeps D8 0xB10C0000 blocked. The GCC probe path stays bypassed after that one read.
- Board file: mako_gic_cpu_init now reads GICC_RPR (offset 0x014) and GICC_HPPIR (offset 0x018) at the GIC CPU page mapped through PA 0x02002000, paints E4 and E5, writes 0xFFFFFFFF to 32 distributor ICENABLER registers at 0x180..0x1FC and paints E6, sets gPESocDispatch.handle_interrupt = mako_handle_interrupt and paints E7, then keeps 97 before PRIMASK, 98 after PRIMASK, and 99 after GICC_CTLR unmask.
- Board header added MAKO_GIC_CPU_RPR 0x014U, MAKO_GIC_CPU_HPPIR 0x018U, and void mako_xnu_marker_after_interrupt_init(void). Board file defines that function to paint tag 8C value 1.
- XNU path file sources/xnu-hd2/xnu/pexpert/arm/common/pe_armsupport.c calls mako_xnu_marker_after_interrupt_init() after gPESocDispatch.interrupt_init() returns and before MAKO_MARK(22).
- Kept long watchdog 0x00FFFFFF, explicit mako_timebase_init after 96, 9B/9F/9C, section mappings, page route debt and GIC CPU markers after DD.
- Added forward declaration static void mako_handle_interrupt(void *context). so mako_gic_cpu_init can assign it.

## Source and build digests
- pe_apq8064_mako.c 48,002 bytes, sha256 3d92b3863d1993d449b99beed9a56317c51ab5ce77302f679346c2456561b7f3, blake3 d025f360bc1f8d8ca2299bc26d7a0f2eb489271e9783f3150072c5313bd11b31. pe_apq8064_mako.h 7,880 bytes, sha256 8e6335033694b41a555378b1340dedb996ebc0a2f75d664d84f226215854fa63, blake3 a7b3d6bdece5cf0d3f1d9b113076e2298f5f141bf213b1ad89659d39544cbac6. pe_armsupport.c 4,087 bytes, sha256 222f4f40490df21781042427c2d1af57a1b4ea5542d021a8fd4d17f67f76053b, blake3 bd601f353ba0858b001ae243a5ea7feb09cc53d8c7a26e8e8414ed149d8dd805. All three were written to Debian under /home/alacrity/mako-toolchain/src/xnu-hd2/xnu/pexpert/arm/ (the common file under common/) and the Debian blake3 matched.
- First make used LD=arm-apple-darwin11-ld and failed at link with ld: unknown option: -nostdlib. Second make used LD=/home/alacrity/mako-toolchain/bin/ld64-driver and failed compile because mako_handle_interrupt had no forward declaration. Added the declaration and rebuilt with ld64-driver.
- Final make exited 0 with TARGET_CONFIGS="debug arm apq8064_mako". Build log /home/alacrity/mako-run71-make.log. CC pe_apq8064_mako.o ran and LD mach_kernel.sys succeeded.
- mach_kernel.sys 9,665,576 bytes, sha256 42b641988d17df9d013de847e9baeb4eb14aae704808425d32a4390f1b64ddef, blake3 b1a94b9bd3876689d7f57a47187303988bf082f7f825aef0249293861bb42bb7.
- build/mako-boot-test.img 9,967,616 bytes, sha256 3b9a333a3e581c299438286014b7bd144f53b1b73115474dd79935ba84868d3b, blake3 7f95eebdf25bba27c9bbb7177bbd9313b129e5f51d49b93c2a04444c4659e4d3.
- artifacts/receipts/boot-image.json 2,569 bytes, blake3 4d3a759f83e99f94336822d743a1a9409c0928acfae2c9f4f49a83d09c5eaad1. Trampoline 1,492 bytes, sha256 8e16c53c338375ba8dc3bc4ae179f9b1754b2d65ea2278e8054e027a49bcce18. entry_va 0x8011a8e0, top_of_kernel_data_phys 0x80c84000.

## Boot and capture
- One boot ran: fastboot boot build/mako-boot-test.img held true. Capture 90 s. Android did not return within the probe 120 s because the watchdog is about 512 s (backOk false, final ok false).
- Capture artifacts/obs/run71.mp4, 44,117,114 bytes, 90 s, sha256 b9b7d5a06735852a94b7f92f7f08f1e381f0c8986ceb7ac61f5b7a509c0bb6ce, blake3 b8c3ff242b6ae33763409518856e6f5e21a609b8886ac66ed61aa706eda0a54f.
- Preboot artifacts/obs/run71-preboot.json, 682 bytes, blake3 9d2090a1703a64c24abe5a25a7ece47434251220a42847d3981da3352eb163ef.
- Decode ran over ssh stdin with no temp file. 2,700 frames. Full decode data/run71/decode71-output.txt, 15,140 bytes, blake3 b0a77c1993067cf63391ef14a55fe84feee04ea0ef43012a6e2a9aa12a170c43.
- Runner tools/run_probe.mjs 10,859 bytes, blake3 889efea70426758072bc2ef60010a4c802593402f96ac0181ce87b59efa086a9. Decoder data/run71/decode71.py 1,965 bytes, blake3 0190fd494f78adb5cc2d017d308caff7ba596d2b4ff4db0e4bd5ec80a5b30166.

## Findings in run 71
- Page route debt unchanged: FA DFSR 0x00000007 at 50.87-50.97 s and FB DFAR 0xC00F5000 at 51.40-51.47 s. Page descriptor C7 0x02002016 at 48.43-48.50 s and readback BB/D6 0x02002016 at 48.57-49.47 s. CD 1 at 52.33-52.40 s. DC GIC CPU control 1 at 53.30-53.37 s.
- Translation registers: B0 TTBCR 0x00000002 at 36.57-36.63 s. A5 TTBR0 0x80C88018 at 37.07-37.10 s. A6 TTBR1 0x80C88018 at 37.20-37.60 s. A7 live_base 0x80C88000 at 38.03-38.07 s.
- Table section proved again: C0 table_section_va 0xE0000000 at 41.07-41.37 s. C3 old_tte 0 at 41.53-41.87 s. C5 table_desc 0x80C00402 at 42.27-42.33 s. B1 table_l1_word 0x80CAC001 at 42.77-42.80 s. B2 table_l2_old 0 at 43.23-43.30 s.

- Live first-level read after mako_map_device_sections: 93 live_l1_alias 0xE0088000 at 53.80-53.87 s. 91 index 0xF00 * 4 = 0x02000406 at 54.23-54.30 s. 92 index 0xF01 * 4 = 0x00900402 at 54.73-54.77 s. D4 fallback flag 1 at 55.23-55.27 s.
- Section markers: C9 timer VA 0xF000A000 at 56.13-56.17 s. D3 timer L1 0x02000406 at 56.53-56.60 s. A0 UART 0x16300402 at 57.03-57.07 s. A1 GIC CPU 0x02000406 at 57.43-57.50 s. A2 GCC 0x00900402 at 57.93-57.97 s. CE GCC2 0x00900406 at 58.37-58.40 s. F8 MDP4 0x05100402 at 58.83-58.87 s. F9 DSI0 0x04700402 at 59.07-59.30 s.
- Timer and GIC reads: D1 byte offset 0xB 0 at 60.17-60.20 s. D7 GIC distributor word at PA 0x02000000 offset 0 returns 1 (D7 settled before ED).
- GCC probe: ED pending 0xFFFFFFFF at 63.37-63.43 s. A2 0x00900402 at 63.90-64.00 s. CE 0x00900406 at 64.43-64.50 s. Fresh live L1 index 0xF01 read immediately before the one GCC read settled at 0x00900402 (E1 at 65.00-65.03 s). The one fault-caught GCC read at VA 0xF0100000 offset 0x000 then raised a Data Abort: FA FSR 0x00000005 at 65.50-65.53 s and FB FAR 0xF0100000 at 65.77-66.07 s. E2 read value 0 at 66.30-66.57 s. E3 abort flag 1 at 67.03-67.10 s. D8 blocked sentinel 0xB10C0000 at 67.60-67.63 s. Marker 94 after mako_gcc_probe = 1 at 68.00-68.07 s.

- Post-96 path: 96 = 1 at 68.10-68.53 s. 9B after controller_ready = 1 at 68.60-69.03 s. 9A at explicit mako_timebase_init entry = 1 at 69.10-69.53 s. DA timer base 0xF000A000 at 70.03-70.10 s. DD ready 1 at 70.53-70.60 s.
- GIC order before unmask: E4 GICC_RPR running priority settled 0x000000F0 at 71.10-71.17 s. E5 GICC_HPPIR highest pending settled 0x00000011 at 71.63-71.70 s. E6 distributor disable marker settled 0xFFFFFFFF at 72.17-72.23 s after 32 ICENABLER writes. E7 handler in place marker settled 1 at 72.70-72.77 s. Then 97 = 1 at 72.83-73.30 s before PRIMASK, 98 = 1 at 73.40-73.87 s after PRIMASK, and 99 = 1 at 73.90-74.37 s after GICC_CTLR unmask. E4, E5, E6 and E7 all came before 97, 98 and 99.
- 9F after explicit timebase_init returned = 1 at 74.43-74.90 s. 9C after ml_set_interrupts_enabled returned = 1 at 74.93-75.33 s. 8C on the XNU path after pe_arm_init_interrupts returned from gPESocDispatch.interrupt_init settled 1 at 75.40-89.97 s (438 frames) and was the last marker. 9E and 9D did not appear because mako_controller_ready was already 1.

## What this settles
- The phone returned in Android after Buffy restarted it, and one run 71 boot ran from that state.
- Live L1 index 0xF01 read 0x00900402 immediately before the one GCC read. The one fault-caught GCC read at VA 0xF0100000 offset 0x000 still raised Data Abort FSR 5 with FAR 0xF0100000. GCC bypass stayed after that single read and D8 stayed 0xB10C0000.
- GIC RPR (0xF0) and HPPIR (0x11) were read before unmask. All distributor sources were disabled with ICENABLER writes. The handle_interrupt pointer was set before PRIMASK and GICC_CTLR unmask. The marker order is E4, E5, E6, E7, 97, 98, 99.
- Marker 8C on the XNU path after interrupt_init returned was painted and held to 89.97 s. The run 70 stop at 9C is passed by the marker 8C path.

## Could not confirm
- What stops the XNU path after marker 8C at 75.40-89.97 s.
- Why the GCC read raises FSR 5 even though live L1 index 0xF01 is 0x00900402.
- Whether the boot continues to SpringBoard. The 90 s capture ends with 8C held.
- Whether the phone returns to Android after the about 512 s watchdog window. After the boot, adb devices and fastboot devices showed no device at the check after capture.

## Next step
- Add a marker on the XNU path beyond 8C, after pe_arm_init_interrupts returns, so the next stop after interrupt_init can be located. Keep the 8C marker, GIC order markers, long watchdog, section mappings, page route debt and D8.

## Lifestream and collab
lifestream --say --as juno was refused with roster-row-absent (exit 1). collab --post --as juno was refused with roster-row-absent (exit 1). Recorded in data/run71/lifestream71.json, 346 bytes, blake3 e8226c519bbb0d46bf32f6408ed601c7923ab9cfd6c41787dcc1bbeb593d5eaa. No key was guessed. Work continued.

## Gate
Gate passed: 12 checks, 0 refusals, stdout blake3 0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268, saved in data/run71/gate71-stdout.txt (1,068 bytes, same blake3). Gate receipt artifacts/receipts/gate-run.json updated for run 71. tools/port.py status exited 3 (boot blocked) and wrote artifacts/receipts/port-status.json and ipsw-status.json. tools/port.py plan wrote docs/NEXT-STEP.md. tools/landing.py wrote site/index.html and tools/landing.py --check passed. tools/prose_write.py rewrote the README run 71 paragraph and changed this note in place. tools/record_row.py appended one ledger row. Lifestream and collab refused as juno with roster-row-absent and were recorded in data/run71/lifestream71.json.





