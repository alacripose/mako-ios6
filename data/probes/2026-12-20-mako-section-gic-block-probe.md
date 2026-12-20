# 2026-12-20 mako section GIC distributor and CPU read probe

Ticket: T-MAKO-0001 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Contract and rules
Contract revision 1.2 was read through the door (85,367 bytes, blake3:ac4a8497980eeeb4cd2729784f65b8a3853363dd39731a3986c92a2a97ec6c81). AGENTS.md was read in full (31,388 bytes, blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da). Clauses relied on, verbatim: clause 9, "All project development and project-state inspection must use the approved family devkit.". clause 11, "Project reads are not exempt from the devkit requirement.". clause 20, "Direct commits, merges, releases, or deployment operations are permitted only when the ticket grants the relevant capability and the applicable Owner approval has been recorded.". clause 46, "A project-state statement contradicted by the authoritative sweep or source must be withdrawn and corrected." Rule of Three, verbatim: "the third instance of a pattern should trigger refactoring and deduplication. The 1st and 2nd absolutely should not."

## Source and changes
- File: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 38275 bytes, sha256 7ef9139c75354a67e449a2f15b2bf583b7e1d4358ebc44d3eabe8bf0ca375623, blake3 dfd4c9f9c44dc09e0a5b80ca98e04a7df74248d394bc9770c4b69766ac4b4bd4.
- File: sources/xnu-hd2/xnu/osfmk/arm/trap.c, 39613 bytes, sha256 7e7e4954b4b21e63ba8fcde374007db1f7d6564ab7e550ff6c9a1c46b28958fe, blake3 9ded5b2d9e46e6d2236ab3c1126e59b8c8163d7315bf6fbe516bf4fc1a3fc9de.
- Header unchanged. pmap.c and pmap.h unchanged from run 62. shim/mako_boot.S unchanged from run 62, 10634 bytes, sha256 d54ff5fd98cfa4cad5bd4c4eb40cd519dfb679466b59edce75dea0370819aa54, blake3 9cc5e6747fef14491e8e09bcf3542929fb2071a4c37b49d9db051efde1591428.
- Run 63 order in mako_section_probe: map PA 0x02000000 as 1 MB section at VA 0xF0000000, print C2 old L1, CA descriptor, CB VA. then distributor control read at PA 0x02000000 offset 0 through VA 0xF0000000 with A9 pending and AA result. then GIC CPU offset 0 through the same section at VA 0xF0002000 with EA pending and DC result using the abort catch. then GIC CPU page B9 VA, BA L1, BD PTE, F9 pending, DA page-based read. The timer offset 0x08 read was removed from the run 63 front. the run 62 value is compared below.
- Data abort hook: mako_fault_read32 sets mako_abort_catch_active and mako_abort_resume_pc to the label after one ldr. In sleh_abort, when a kernel data abort occurs with the catch active, it clears the catch, calls mako_abort_caught to paint FA as DFSR and FB as DFAR, sets arm_ctx->pc to the resume label, and returns. The hook is under BOARD_CONFIG_APQ8064_MAKO and did not fire in this boot.
- Read width and alignment: distributor section read is 32-bit at VA 0xF0000000, PA 0x02000000, range 0xF0000000-0xF0000003, inside one 4 KB page. GIC CPU section read is 32-bit at VA 0xF0002000, PA 0x02002000, range 0xF0002000-0xF0002003. Page-based GIC CPU read is 32-bit at VA 0xC00F4000, PA 0x02002000, range 0x02002000-0x02002003. No read crosses a 4 KB page.

## Cost and build on Debian 192.168.0.15
- One boot, 75 s capture, 300 s probe timeout, 40 s watchdog after shim start. Cost stated before boot.
- make rebuilt the kernel: mach_kernel.sys 9659868 bytes, sha256 b2774bddaf9183173c07e83fa7b19b568d3a69a82f497abe9d24a3fad6d1e821, blake3 fed0bb41f002ce7cd589e3aaa9236bae312d55282cf44a8796c9476556e7499f. make log /home/alacrity/mako-run63-make.log. make exit 0. Local build/kernelcache.mako has the same bytes and blake3.
- Boot image built from the Mach-O kernel at /home/alacrity/mako-toolchain/src/xnu-hd2/xnu/BUILD/obj/DEBUG_ARM_APQ8064_MAKO/mach_kernel.sys with tools/build_boot_image.py and shim/mako_boot.S: build/mako-boot-test.img, 9963520 bytes, sha256 35b7c0775c5d25e627a0d6a0698c7a215ef5267936ca54a5f31179ba4767100f, blake3 10d3b679155cc3f0da6ab032632cb7acdfde04bd9452861a1ad123a39b3302f5. Trampoline 1492 bytes, sha256 b4471ffce2b8a7241078ce050f7106c9528a16d65228649a4f70316ea8c1b6c6.
- Boot image receipt: artifacts/receipts/boot-image.json, blake3 f39d00d74bc295e93f6e7d33e13cb627af17b91c374e6936fa7cc0c975d8219d.

## Capture route
- Phone: Android before boot, serial 01acf2a84f107762, adb state device, product occam, model Nexus_4, device mako, transport_id 28. Phone returned to Android after the boot. adb state device, transport_id 29.
- Capture: debian-fleex webcam 192.168.0.38 at 720p 30 fps H.264 MP4 faststart from MJPEG. Door verified preboot growth before fastboot boot.
- File: artifacts/obs/run63.mp4, 37917002 bytes, 75.0 s, sha256 aaf78f31632b49173d221aab4abc2e2bb34f96f25450e8a1639d8a56324b0dec, blake3 5db9a90437d787ad4643ca5e71721ed8d14aac5bbbadbc251f959f16370cd2d2.
- Preboot: artifacts/obs/run63-preboot.json, blake3 f9379e8c12b0a4e649ddd915bcc7d542e31bae3b917b432cb2adffa5be5d3fb3. at 2026-12-20T06:07:48.637Z. Probe log: data/door/run63-probe.log, blake3 19bcf0687e5227299f0408d22ad324936efdb308ec288a735f38219656f6d1f7. Probe final: ok true, bootOk true, backOk true, captureFinished true, pulled 37917002.
- Decoder: data/run63/decode63.py, blake3 6e8f8e849485536ce886d425451dbe184781abb3c12aebd4dbfd729533ac8be2, piped to python3 stdin over ssh 192.168.0.38. No temp file, no local image read, no frames or sheets.

## Run 63 marker sequence
- Shim: E0 0x00000000 at 37.07-37.20 s. E3 0x00000003. F1 0x00001593, F2 0x0022BB39, F3 0x000078E1, F4 0x0072A3CA, F5 0x00000001, F6 0x00000001, F7 0x01000101.
- UART control: C4 0x00000000 at 45.73-45.87 s.
- Section map: C2 old L1 entry 0x00000000 at 45.97-46.37 s. CA descriptor 0x02000406 at 46.80-46.90 s. CB section VA 0xF0000000 at 47.37-47.40 s.
- GIC distributor control through section: A9 pending 0xFFFFFFFF at 47.83-47.90 s. AA result 0x00000001 at 48.37-48.40 s. Read at VA 0xF0000000, PA 0x02000000 offset 0, returned 1.
- GIC CPU offset 0 through section: EA pending 0xFFFFFFFF at 48.83-48.93 s. DC result 0x00000001 at 49.37-49.43 s. Read at VA 0xF0002000, PA 0x02002000 offset 0, returned 1. No data abort fired: FA and FB never appeared.
- GIC CPU page from ml_io_map: B9 VA 0xC00F4000 at 49.90-49.93 s. BA L1 entry 0x80CA8001 at 50.37-50.47 s. BD PTE 0x02002012 at 50.90-50.93 s.
- GIC CPU page read: F9 pending 0xFFFFFFFF from 51.40 s through 74.97 s (708 frames), the end of the capture. DA never appeared. The capture ended at 75.00 s. the 40 s watchdog deadline from E0 at 37.07 s was 77.07 s, so the dark was after the capture window and is not in the video.

## Linux msm timer record and 0x0200A008
- data/run48/timer-qcom.c, 6172 bytes, blake3 c3f19176c4352f70788e0f1dbd3774f685b1db3b1260d92cb694e24cbfe97970, defines TIMER_MATCH_VAL 0x0, TIMER_COUNT_VAL 0x4, TIMER_ENABLE 0x8, TIMER_CLEAR 0xC, DGT_CLK_CTL 0x10, and sets event_base = base + 0x4. Its event timer count is therefore base + 0x8, which for base 0x0200A000 is 0x0200A008.
- data/run48/timer-qualcomm.c, 13300 bytes, blake3 84f11143d6db1db929376d7966ab16f5d6e85e2de717a32981a62889bcd90bee, defines GPT_COUNT_VAL 0x08 directly.
- Run 62 read at PA 0x0200A008 offset 0 returned 0x0004765C = 292,444 decimal. At 32768 Hz this is 8.9249 s. The shim enabled the timer before F0 at 29.43 s in run 62 and the kernel read at 38.87 s, a gap of 9.44 s. the count is consistent with a 32-bit counter running at 32768 Hz, and not with a static control value. The Linux records support calling the 0x0200A008 word a GPT count value. this note names no other register meaning for it.
- Run 63 did not repeat the 0x0200A008 read. it used the run 62 value above.

## Sanitized files and receipts
- Painted data only: tags A9, AA, EA, DC, FA, FB, B9, BA, BD, F9, DA each paint a 32-bit value across four frames. no data is moved off the phone and no image file is read. Every value is written into a 64-byte frame as ASCII hex.
- Source files: pe_apq8064_mako.c and trap.c are recorded above. Header, pmap.c, pmap.h and shim/mako_boot.S are unchanged from run 62.
- Kernel: build/kernelcache.mako, 9659868 bytes, blake3 fed0bb41f002ce7cd589e3aaa9236bae312d55282cf44a8796c9476556e7499f. Boot image: build/mako-boot-test.img, 9963520 bytes, blake3 10d3b679155cc3f0da6ab032632cb7acdfde04bd9452861a1ad123a39b3302f5.
- Run 62 halted because the GIC CPU page read hung. run 63 answered the distributor control and the GIC CPU offset 0 through the section, and showed no abort on the section read.

## Findings
- The 1 MB section at VA 0xF0000000 mapped PA 0x02000000 with descriptor 0x02000406 (C2 old L1 entry 0x00000000, CA, CB 0xF0000000).
- The GIC distributor control at PA 0x02000000 offset 0 read 0x00000001 through VA 0xF0000000 (A9 pending, AA result).
- The GIC CPU interface offset 0 at PA 0x02002000 read 0x00000001 through VA 0xF0002000 (EA pending, DC result). The data abort catch did not fire. FA and FB are absent. The bus did not refuse the section read.
- The page-based GIC CPU read at VA 0xC00F4000, PA 0x02002000 still hung: B9 0xC00F4000, BA 0x80CA8001, BD 0x02002012, F9 pending from 51.40 s to 74.97 s, DA absent. The page entry and the section both reach PA 0x02002000, but only the section returns the word.
- Both GIC distributor control and GIC CPU offset 0 answer 1 through the section. The GIC block is not dead and the section mapping is not refused. the hang is tied to the page-table route to the same physical word.

## Could not confirm
- The dark from the 40 s watchdog was not captured: run 63 shim E0 was at 37.07 s, the deadline was 77.07 s, and the capture ended at 75.00 s. The earlier shim markers and the Android return confirm the boot ran and returned.
- No abort was raised on the GIC CPU section read, so FA and FB have no values in this boot. the hook was installed but untested by a real abort.
- The 0x0200A008 timer count was not re-read in run 63. the comparison uses the run 62 value 0x0004765C.
- The page-based GIC CPU read did not complete, so DA has no value.

## Next step
Run 64 should isolate the page-table route: map PA 0x02002000 through a fresh 4 KB pmap page and read it with the same attributes as the section, and if it hangs, compare a fresh page with the section word at 0xF0002000 after the page attempt. Keep the 40 s watchdog and paint B9/BA/BD before the read.

## Lifestream and collab
lifestream --as juno and collab --as juno were both refused with roster-row-absent (exit 1). Recorded in data/run63/lifestream63.json, 451 bytes, blake3 e3d8bfb2a00d82d4124d928532b311446f5683b7142e19a4ccdb3fcc2bbfc5c9. No key was guessed. work continued.

## Gate
Gate: door script tools/gate.py with T-MAKO-0001, exit 0, 12 checks, 0 refusals, result pass. Gate stdout: data/run63/gate63-stdout.txt, blake3:0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268. Gate receipt: artifacts/receipts/gate-run.json, blake3:7ed957daca4af09ed6cd0865d3a7da848fe812735c85fb43c43e32bd4140a93a. Tool results: data/run63/tools63-results.json, blake3:c5e99c243d1ab07e84f1e86928599f9cb7641f778027b181f0f8a982a3429c53. port-status exits 3 because boot is blocked. port.py status wrote port-status.json and ipsw-status.json. port.py plan wrote docs/NEXT-STEP.md. landing.py wrote site/index.html and --check passed. prose_write.py changed this note in place and rewrote the README paragraph. Gate passed.

