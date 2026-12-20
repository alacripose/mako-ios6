# 2026-12-20 mako live L1 read, post-D8 marker path and GIC CPU move probe

Ticket: T-MAKO-0001 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Contract and rules
Contract revision 1.2 was read in full through the door with the civilians ticket (85,367 bytes, 1,965 lines, blake3:ac4a8497980eeeb4cd2729784f65b8a3853363dd39731a3986c92a2a97ec6c81). AGENTS.md was read in full through the door (31,388 bytes, blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da). Clauses relied on, verbatim: clause 9, "All project development and project-state inspection must use the approved family devkit." clause 11, "Project reads are not exempt from the devkit requirement." clause 20, "Direct commits, merges, releases, or deployment operations are permitted only when the ticket grants the relevant capability and the applicable Owner approval has been recorded." clause 46, "A project-state statement contradicted by the authoritative sweep or source must be withdrawn and corrected." Rule of Three, verbatim: "the third instance of a pattern should trigger refactoring and deduplication. The 1st and 2nd absolutely should not." All acts on family paths went through the devkit door. No heredoc was used. No temp, tmp, scratch or.work path was used.

## What changed in run 69
- Added live first-level reads in mako_section_probe through the already proved table section: table_section_va maps VA 0xE0000000 to PA 0x80C00000. Marker 0x93 prints live_l1_alias. markers 0x91 and 0x92 print the words at offset 0xF00 * 4 and 0xF01 * 4.
- Added marker 0x95 before mako_gic_dist_init and 0x96 after it. Added marker 0x94 immediately after mako_gcc_probe returns.
- Added markers 0x97 before the GIC CPU PRIMASK write, 0x98 after it and before the CTRL write, and 0x99 after the CTRL write.
- Added marker 0x9A at mako_timebase_init entry. Moved the ready return before DA and moved mako_gic_cpu_init after DD so timebase can paint DA and DD before any GIC CPU write.
- Kept long watchdog 0x00FFFFFF, 1 MB section mappings, D8 blocked sentinel 0xB10C0000 and page route debt.
- Deviation to record: mako_gcc_probe still ran its four fault-caught GCC reads in run 69. The request said not to retry GCC reads. The repeated reads are D9, DE, DF and EB, all 0xBAD00005. The booted source is kept as built. run 70 will bypass the GCC reads.
- Run 69 source: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 47,183 bytes, sha256 3eb51a8d45f88dd675da424dc92bad491eeab7cead125e5d8dab51a0454f539f, blake3 597081ff4ff3fc2bf886db6a8d101b4b7d1b3d7ad2d2cda42fdfcc0927fe9880. It was written to Debian at /home/alacrity/mako-toolchain/src/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c and the Debian sha256 matched.

## Build on Debian
- make exited 0 with TARGET_CONFIGS="debug arm apq8064_mako". Build log /home/alacrity/mako-run69-make.log.
- mach_kernel.sys 9,665,376 bytes, sha256 8c0f103e154b54456b7a48f736929f79351097669540b63eba79ff17af0f24cb, blake3 a53b98deafd53b82c88d7009cb54fdd3d5d1e4f424e5c9bb7fee7ce4d346d25e.
- build/mako-boot-test.img 9,967,616 bytes, sha256 90f9f6a8aa0e8e01858912b9c52fb1e231fad4984dba1a2d7fcb1cb57bbc5f40, blake3 e862839b2a7dc05ff1d92cfafe9e909bcf68a2cc2ded17134f18778aef507cec.
- artifacts/receipts/boot-image.json 2,569 bytes, blake3 89da12b409e6939bfdded889f55dc275f96d1d0b60b4ec2afe24fe72dec7b81d. Trampoline 1,492 bytes, sha256 8e16c53c338375ba8dc3bc4ae179f9b1754b2d65ea2278e8054e027a49bcce18. entry_va 0x8011a8e0, top_of_kernel_data_phys 0x80c84000, header.kernel_size 9965568.

## Boot and capture
- Preflight at 08:23:58Z: adb showed 01acf2a84f107762 transport_id 34, sys.boot_completed 1.
- One boot ran: fastboot boot build/mako-boot-test.img held true. capture 90 s. Android did not return within the probe 120 s because the watchdog is about 512 s (backOk false, final ok false).
- Capture artifacts/obs/run69.mp4, 41,495,572 bytes, 90 s, sha256 b30a5f180d33d61fad800fe283b338dfc6925d4ddfd418914e694562bf4c92dc, blake3 5c7c2219f64c15ddc6aa228087f82aeafc6df8dbc818bd50ecc268d0861b0c84.
- Preboot artifacts/obs/run69-preboot.json, 682 bytes, blake3 dc216e72862d38ece5dd01faa7602d550e7362f99b2e11ee089c0aa9050149de.
- Probe log data/door/run69-probe.log, 730 bytes, blake3 5921127f0229f313f56d29bb5e3859702697a4db7d84c67883cb976dc57c9ca5.
- Decode ran over ssh stdin with no temp file. 2,700 frames. Full decode data/run69/decode69-output.txt, 14,724 bytes, blake3 d0e4641d370062c838df7b67c4c24e5721a731a63a1ce880e115eff68b5da354. E0 at 29.67-29.80 s. DARK runs before boot only. No DARK after E0.
- Runner tools/run_probe.mjs 10,859 bytes, blake3 5c6d908fed416b484d7c7d2480667d2aadf9bd7e549d434ade6e548a4e61d219. Decoder data/run69/decode69.py 1,965 bytes, blake3 c7153225c739f7de3485bcd9ec29354c26b3edded349734b855d3c3604fefdba.

## Findings in run 69
- Page route unchanged and still debt: B9 0x80300000 at 38.77-39.07 s. BA 0x80000000 at 39.33-39.63 s. B3 0x80CAC001 at 42.20-42.27 s. B4 0x80CAC000 at 42.77-42.80 s. BF 0x809AC000 at 43.07-43.33 s. FA DFSR 0x00000007 at 57.67-57.77 s. FB DFAR 0xC00F5000 at 58.30-58.37 s. BE 0. CD 1 at 59.33-59.40 s. DC GIC CPU control 1 at 60.40-60.50 s. D4 fallback flag 1 at 60.53-61.00 s.
- Section fallback markers: C9 timer VA 0xF000A000, D3 timer L1 0x02000406, A0 UART 0x16300402, A1 GIC CPU 0x02000406, A2 GCC strongly ordered 0x00900402 at 71.03-71.10 s, CE GCC shared device 0x00900406 at 71.63-71.70 s, F8 MDP4 0x05100402, F9 DSI0 0x04700402. A2 and CE are the pmap_l1_entry_for_va values painted immediately before the GCC reads.
- TTBCR, TTBR0 and TTBR1 printed again: B0 TTBCR settled at 0x00000002 at 40.03-40.13 s. A5 TTBR0 settled at 0x80C88018 at 40.60-40.67 s. A6 TTBR1 settled at 0x80C88018 at 40.73-41.23 s. A7 live_base settled at 0x80C88000 at 41.70-41.73 s. Under TTBCR = 2 the low 1 GB is VA 0x00000000-0x3FFFFFFF and addresses above that use TTBR1. VA 0xF0100000 is above 0x40000000, so the walk must use TTBR1. TTBR1 base 0x80C88000 equals TTBR0 base 0x80C88000 in this boot, so both point to the same table base.
- Table section proved again: C0 table_section_va 0xE0000000 at 45.10-45.47 s. C3 old_tte 0 at 45.63-45.97 s. C5 table_desc 0x80C00402 at 46.43-46.50 s. B1 table_l1_word 0x80CAC001 at 47.00-47.03 s.
- Live first-level read through the table section: marker 93 live_l1_alias settled at 0xE0088000 at 47.53-47.60 s. Marker 91 index 0xF00 * 4 settled at 0x02000406 at 48.00-48.10 s. Marker 92 index 0xF01 * 4 settled at 0x00000000 at 48.57-48.63 s.
- Ordering correction under clause 46: the live L1 word at index 0xF01 was read at 47.53-48.63 s, before the fallback mako_map_device_sections installed the GCC sections at 63-71 s in this same boot. At 47 s the GCC slot is expected to be zero because the timer/GIC section at index 0xF00 was just installed by mako_section_probe, but GCC was not mapped yet. Therefore 92 = 0 is not evidence that the post-map GCC slot is stale or absent. Run 69 does not settle whether the live GCC slot holds 0x00900402 after the map. Run 70 must read the live L1 words after the fallback mapping and immediately before any GCC read, with GCC reads bypassed.
- Timer and GIC reads: D1 byte offset 0xB 0 at 66.63-66.70 s. D0 count offset 0x08 0x0011DA6E at 67.70-67.77 s. E9 0x0011DA6E at 67.80-68.30 s. D5 offset 0x000 0 at 68.73-68.80 s. D7 GIC word 0x00000001 at 69.77-69.83 s.
- The four repeat GCC reads still returned 0xBAD00005 (FSR 5): D9 at 73.23-73.30 s, FAR FB 0xF0100000 at 72.63-72.73 s. DE at 74.83-74.90 s, FB 0xF0500000 at 74.23-74.30 s. DF at 76.43-76.50 s, FB 0xF0102FC0 at 75.83-75.90 s. EB at 78.03-78.10 s, FB 0xF0502FC0 at 77.43-77.50 s. D8 painted blocked sentinel 0xB10C0000 at 78.67-78.73 s.
- Post-D8 path markers: 94 after mako_gcc_probe returns = 1 at 79.17-79.23 s. 95 before mako_gic_dist_init = 1 at 61.07-61.50 s (the source position before gic_dist_init is earlier in the call chain). 96 after mako_gic_dist_init = 1 held from 79.27 s through 89.97 s (322 frames). Markers 97, 98 and 99 for the GIC CPU writes did not appear. Marker 9A at mako_timebase_init entry did not appear. DA and DD did not appear. The single-frame DD 1 at 61.53 s is a paint transition between markers, not a timebase marker.
- The boot stopped after marker 96 and before marker 9A. Code between those markers is MAKO_MARK(26), controller_ready = 1, ml_set_interrupts_enabled(was_enabled), return from mako_interrupt_init, and the caller path to mako_timebase_init. Which instruction is the stop is not yet confirmed. The GIC CPU writes were not attempted in run 69, so they were not the stop in this boot.

## What this settles
- The live L1 read route works for a slot already installed in this boot: index 0xF00 read back 0x02000406, matching the timer/GIC section descriptor printed at CA 0x02000406 in the same boot.
- At 47 s the live index 0xF01 was zero because the GCC fallback map had not run yet. This does not explain the later FSR 5 on the GCC reads.
- Under TTBCR = 2, VA 0xF0100000 must walk through TTBR1. in run 69 TTBR1 and TTBR0 both point to base 0x80C88000.
- The four repeat GCC reads raised FSR 5 again. They should not have been run and will be bypassed in run 70.
- After D8 the boot passes the end of mako_gic_dist_init and reaches marker 96, then stops before mako_timebase_init entry 9A. GIC CPU writes were not reached.
- The hypothesis that the walk reads a table we do not write, or a stale copy of one, is still worth checking, but run 69 did not test it because the live L1 read was placed before the GCC map.

## Could not confirm
- Whether the live L1 slot at index 0xF01 holds 0x00900402 after mako_map_device_sections installs it, because run 69 read the slot too early.
- Why the GCC reads raise FSR 5 at both offsets and both attributes.
- Whether the GCC region is firmware-blocked or a dead block.
- Why the boot stops after marker 96 and before mako_timebase_init entry 9A, and whether the GIC CPU writes would succeed or stop if reached.
- DA and DD were not reached. timer offset 0x08 timebase code still did not execute.

## Next step
- Run 70: bypass the GCC reads in mako_gcc_probe and keep D8 blocked 0xB10C0000. Move the live L1 reads (0x93 alias, 0x91 index 0xF01, and also 0x92 for index 0xF00 or keep the tag order clear) to immediately after mako_map_device_sections and before the bypassed GCC probe, then print them with A2 and CE. This will show whether the live GCC slot holds 0x00900402, 0x00900406 or another value after the map.
- Add markers between 96 and 9A: after controller_ready = 1, after ml_set_interrupts_enabled(was_enabled), after return from mako_interrupt_init, and at the caller path. If ml_set_interrupts_enabled is the stop, restore interrupts after timer bring-up. If the caller does not reach timebase_init, call the timer bring-up explicitly after marker 96 so DA and DD can paint. Keep long watchdog, section mappings, D8 blocked marker, page route debt and GIC CPU markers 97-99 after DD.

After the about 512 s watchdog window the phone returned: at 2026-12-20T08:35:33Z adb devices showed 01acf2a84f107762 transport_id 35 and getprop sys.boot_completed returned 1. This confirms the long watchdog lets the hang stay visible and then resets the phone to Android.

## Lifestream and collab
lifestream --say --as juno was refused with roster-row-absent (exit 1). collab --post --as juno was refused with roster-row-absent (exit 1). Recorded in data/run69/lifestream69.json, 451 bytes, blake3 e3d8bfb2a00d82d4124d928532b311446f5683b7142e19a4ccdb3fcc2bbfc5c9. No key was guessed. Work continued.

## Gate
Gate passed: 12 checks, 0 refusals, stdout blake3 0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268, saved in data/run69/gate69-stdout.txt (1068 bytes, same blake3). Gate receipt artifacts/receipts/gate-run.json updated for run 69. tools/port.py status exited 3 (boot blocked) and wrote artifacts/receipts/port-status.json and ipsw-status.json. tools/port.py plan wrote docs/NEXT-STEP.md. tools/landing.py wrote site/index.html and tools/landing.py --check passed. tools/prose_write.py rewrote the README run 69 paragraph and changed this note in place. tools/record_row.py appended one ledger row. Lifestream and collab refused as juno with roster-row-absent and were recorded in data/run69/lifestream69.json.

