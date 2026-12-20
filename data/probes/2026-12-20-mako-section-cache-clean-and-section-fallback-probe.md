# 2026-12-20 mako section independent read, cache clean and section fallback probe

Ticket: T-MAKO-0001 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Contract and rules
Contract revision 1.2 was read through the door (85,367 bytes, blake3:ac4a8497980eeeb4cd2729784f65b8a3853363dd39731a3986c92a2a97ec6c81). AGENTS.md was read in full (31,388 bytes, blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da). Clauses relied on, verbatim: clause 9, "All project development and project-state inspection must use the approved family devkit." clause 11, "Project reads are not exempt from the devkit requirement." clause 20, "Direct commits, merges, releases, or deployment operations are permitted only when the ticket grants the relevant capability and the applicable Owner approval has been recorded." clause 46, "A project-state statement contradicted by the authoritative sweep or source must be withdrawn and corrected." Rule of Three, verbatim: "the third instance of a pattern should trigger refactoring and deduplication. The 1st and 2nd absolutely should not."

## Source and changes
- File: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 44981 bytes, sha256 248131d06e403a85b2b42032912da162172a530c7d6dbd873c90d2f52e5855f2, blake3 d374a5bc5c5ce7d1daa77fceb6915a9d4cc0edd614cbb2d885f9f697a0903dd4. The same bytes were synced to Debian /home/alacrity/mako-toolchain/src/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c and the sha256 matched.
- File: sources/xnu-hd2/xnu/osfmk/arm/trap.c, 39613 bytes, sha256 7e7e4954b4b21e63ba8fcde374007db1f7d6564ab7e550ff6c9a1c46b28958fe, blake3 9ded5b2d9e46e6d2236ab3c1126e59b8c8163d7315bf6fbe516bf4fc1a3fc9de, unchanged from run 65.
- File: sources/xnu-hd2/xnu/osfmk/arm/pmap.c, 143062 bytes, sha256 7a452300377f9ff9d03317e0a5a83883b486c00885a4d8ca5709c99ee9cc8bac, blake3 82e39395b28bafcf0d951da4f63317d1b33289715ee57be55d7e897b40a111a7, unchanged from run 65.
- File: sources/xnu-hd2/xnu/osfmk/arm/pmap.h, 11859 bytes, sha256 de065d31555d505b7b828cdd9502911958efe6ccd8883ce1a65d8901cbf4b129, blake3 a381f8cc12e6a3da94752c80332d6007c3e059b7f8244206b272b2bd9ffdb0c4, unchanged from run 65.
- shim/mako_boot.S, 10634 bytes, sha256 d54ff5fd98cfa4cad5bd4c4eb40cd519dfb679466b59edce75dea0370819aa54, blake3 9cc5e6747fef14491e8e09bcf3542929fb2071a4c37b49d9db051efde1591428, unchanged. Watchdog 40 s stays 0x00140000 at 0x0208a000.
- Run 66 adds MAKO_SECTION_L2_VA 0xE0000000, MAKO_SECTION_GIC_VA 0xF0000000, GCC 0xF0100000, UART 0xF0200000, MDP4 0xF0300000 and DSI0 0xF0400000. It prints gPhysBase B9, gVirtBase BA and mako_phys_to_virt(live_l2_phys) BF. It maps a 1 MB section at VA 0xE0000000 to PA 0x80C00000 (C5 0x80C00402), reads the L2 slot through that section (B2) before the write and again after the write (D6).
- Run 66 prints TTBCR B0/A8, TTBR0 A5/A9 and TTBR1 A6/AA, and prints the page L1 index AB 0xC00, the working section L1 index AC 0xF00 and the page L2 index AD 0xF5 and offset AE 0x3D4. DB reads the working section L1 slot through the same table section and returns 0x02000406, the same value as the section check CA. This proves the index arithmetic on the working section.
- Run 66 writes page descriptor 0x02002016 (C7), reads it back through the linear alias BB 0x02002016 and through the independent section D6 0x02002016. It then computes the slot linear address C6 0x809AC3D4, runs MCP p15, 0, r0, c7, c10, 1 (DCCMVAC), then DSB, TLBIALL and ISB, then marks BD pending and reads VA 0xC00F5000.
- The page still faulted. FA reads DFSR 0x00000007 and FB reads DFAR 0xC00F5000, BE reads 0, CD reads 1 (page_aborted). The working section control is unchanged: EA pending, DC reads 0x00000001 at VA 0xF0002000.
- Fallback: after the page abort, the code maps the device regions with 1 MB sections and sets mako_section_devices (D4 1): GIC and timer at VA 0xF0000000 to PA 0x02000000 (descriptor 0x02000406), UART at VA 0xF0200000 to PA 0x16300000 (A0 0x16300402), and GCC at VA 0xF0100000 to PA 0x00900000 (A2 0x00900402). MDP4 and DSI0 sections are also mapped in the code. The diagnostic for(..) hold in mako_gic_dist_init was removed so boot continues from the section mapping.

## Read width and alignment
- L1 reads and writes are 32-bit at the live L1 table addresses. L2 slot accesses are 32-bit at live L2 base plus 0x3D4, and at section VA 0xE00AC3D4. Page and control reads are 32-bit at VA 0xC00F5000 and VA 0xF0002000. No read crosses a 4 KB page.

## Cost and build on Debian 192.168.0.15
- One boot, 90 s capture, 40 s watchdog after shim start. Cost carried into this run: one boot and one dark inside the 90 s capture.
- Make passed: mach_kernel.sys 9665092 bytes, sha256 615d4ee95b469a687692890a60e0c63850726db9fe0ef0827e239b6c09c36d32, blake3 cad360ca26305286a2111a5b0b305eb81135874e86968c56706236c3d1d9d862. make log /home/alacrity/mako-run66-make.log. Local build/kernelcache.mako pulled with the same bytes and blake3.
- Boot image built from the Mach-O kernel with tools/build_boot_image.py and shim/mako_boot.S: build/mako-boot-test.img, 9967616 bytes, sha256 5cce6d600459c486734f1ed3ccd0e61c50837392a5cf878a954149bed472edd1, blake3 ab8c5d319f8b049824f2f4fee820895af3c073617df863700667710353f28983. Receipt artifacts/receipts/boot-image.json, 2569 bytes, blake3 b95d5c3f78aa4e758974ea01751cce6bb6585f5887ae29b646d9f86d7ae9e950. Header entry_va 0x8011a8e0, top_of_kernel_data_phys 0x80c84000, kernel_size 9965568.
- Runner tools/run_probe.mjs, 10859 bytes, blake3 dd72c6a9a03cf83dcafafd28da0e64c92cc93d966e04a939eb09badd008370f8. decoder data/run66/decode66.py, 1965 bytes, blake3 8122cbafc262c8a782d43f0a03416a607c752407a61d41938c420d0bca96347e.

## Boot, capture and decode
- Preflight adb transport_id 31. fastboot boot build/mako-boot-test.img returned OKAY. the probe final result was ok true, bootOk true, backOk true, captureFinished true, pulled 51110857 bytes. Android returned as adb transport_id 32.
- Capture artifacts/obs/run66.mp4, 51110857 bytes, 90.0 s, sha256 dfa49104f15ccdd9fff9e2d7780450553301d428eafc3aa41bb96b5ae8c59868, blake3 d60aad3ecab09e2b1241dafec3bc34003592d9aa743a206edb735b778757671e. Preboot artifacts/obs/run66-preboot.json, 682 bytes, blake3 7567fa0dbd2f66a0c23ffac1523ac1abc37752b27a6c03512fcb084b3c9baad1.
- Decode ran over ssh stdin with no temp file on Debian 192.168.0.38. 2700 frames. E0 at 30.07-30.17 s. F0 0x01000001, F1 0x00001595, F2 0x0022BBD5, F3 0x000078E3, F4 0x0072A4C3, F5 1, F6 1, F7 0x01000101. C4 0, FD 0. DARK 70.03-90.00 s, 40.00 s after E0 at 30.07 s.

## Findings in run 66
- B9 gPhysBase 0x80300000. BA gVirtBase 0x80000000. B0/A8 TTBCR 0x00000002. A5/A9 TTBR0 0x80C88018. A6/AA TTBR1 0x80C88018. A7 live base 0x80C88000. B3 live L1 0x80CAC001. B4 live L2 base 0x80CAC000. BF live L2 alias 0x809AC000.
- Table section: C0 VA 0xE0000000, C3 old entry 0, C5 descriptor 0x80C00402. B1 live L1 readback through the table section 0x80CAC001, matching B3. B2 old L2 slot through the table section 0, matching B5 0.
- Working section control: C2 old entry 0, CA descriptor 0x02000406, CB VA 0xF0000000. AB page L1 index 0xC00, AC working section L1 index 0xF00, AD page L2 index 0xF5, AE page L2 offset 0x3D4. DB working section slot through the table section 0x02000406, matching CA.
- Page route: C1 0, C7 0x02002016, BB alias readback 0x02002016, D6 independent section readback 0x02002016, C6 slot linear address 0x809AC3D4. After DCCMVAC, DSB, TLBIALL and ISB, BD pending 0xFFFFFFFF, FA DFSR 0x00000007, FB DFAR 0xC00F5000, BE 0, CD 1. The page route is still an open fault. its named open cause is the second-level 4 KB page walk with descriptor 0x02002016, where the table content and index are proven and DCCMVAC did not clear the fault. The section descriptor 0x02000406 works.
- Section fallback: EA pending, DC control 0x00000001, D4 fallback flag 1, C8 0x00000004, C9 timer VA 0xF000A000, D3 timer L1 descriptor 0x02000406, A3 0x02000406, A4 0xF000A000. A0 UART section descriptor 0x16300402. A1 GIC CPU section descriptor 0x02000406. A2 GCC section descriptor 0x00900402. B6 GIC VA 0xF0000000. B8 gic L1 0x02000406. B7 timer L1 0x02000406.

- Boot continued from the section mapping through D1 timer byte at offset 0xB (0 at 68.27-68.33 s) and D0 timer word at offset 0x08 (0x00128358 at 69.37-69.47 s). E9 pending appeared at 69.93-69.97 s. DARK began at 70.03 s. D5, D7, D8 and the later GCC/timebase markers did not appear before the 40 s watchdog. The evidence does not show whether the next read hung or the watchdog simply fired before the next marker was drawn.

## What this settles
- The independent section read of the live L2 slot returned the same value as the linear alias both before and after the write. The table-mismatch suspicion is cleared for the page route.
- The working section L1 slot read through the same table section matches CA 0x02000406, so the first-level index arithmetic used for the page (0xC00) is proven by the same rule that works for the section.
- DCCMVAC on the linear slot address did not change the page result. Cache coherency is weakened as the sole cause but not ruled out completely.
- The section fallback worked for the timer reads and moved boot past the old 4 KB timer page fault. The port still ends at the 40 s watchdog before the next GIC/timebase markers, so the boot stage stays blocked.

## Could not confirm
- Did not confirm whether the next timer offset 0x000 read succeeded. E9 pending is the last visible marker before DARK.
- Did not reach D5, D7, D8, GCC or timebase init markers inside the 40 s watchdog.
- Did not determine the exact cause of the page translation fault DFSR 7. The remaining suspects are the page descriptor attributes/type for the 4 KB walk and walker or TLB behavior. DCCMVAC did not clear it.
- Did not capture marker evidence for the MDP4 and DSI0 section descriptors.

## Next step
- Run 67 should keep the 1 MB section device mappings and the 40 s watchdog and 90 s capture, and shorten the marker path after the section fallback so boot reaches D5, D7, D8, GCC and timebase init before the watchdog. Keep the page route as recorded debt with the named open cause above. do not spend another boot on it until the section boot path moves past the current watchdog point.

## Lifestream and collab
lifestream --as juno and collab --as juno were both refused with roster-row-absent (exit 1). Recorded in data/run66/lifestream66.json, 451 bytes, blake3 e3d8bfb2a00d82d4124d928532b311446f5683b7142e19a4ccdb3fcc2bbfc5c9. No key was guessed. work continued.

## Gate
port.py status exited 3 because boot is blocked. it wrote artifacts/receipts/port-status.json and artifacts/receipts/ipsw-status.json. port.py plan wrote docs/NEXT-STEP.md. landing.py wrote site/index.html and landing.py --check passed. prose_write.py changed this note in place and passed the README paragraph. Gate passed: 12 checks, 0 refusals, stdout blake3 0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268. Gate receipt: artifacts/receipts/gate-run.json.


