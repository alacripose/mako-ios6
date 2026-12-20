# 2026-12-20 mako live TTBR and live L1/L2 page descriptor probe

Ticket: T-MAKO-0001 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Contract and rules
Contract revision 1.2 was read through the door (85,367 bytes, blake3:ac4a8497980eeeb4cd2729784f65b8a3853363dd39731a3986c92a2a97ec6c81). AGENTS.md was read in full (31,388 bytes, blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da). Clauses relied on, verbatim: clause 9, "All project development and project-state inspection must use the approved family devkit.". clause 11, "Project reads are not exempt from the devkit requirement.". clause 20, "Direct commits, merges, releases, or deployment operations are permitted only when the ticket grants the relevant capability and the applicable Owner approval has been recorded.". clause 46, "A project-state statement contradicted by the authoritative sweep or source must be withdrawn and corrected.". Rule of Three, verbatim: "the third instance of a pattern should trigger refactoring and deduplication. The 1st and 2nd absolutely should not."

## Source and changes
- File: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 40699 bytes, sha256 6adcf0a097b04194575035fecf27a6916dd83ed55f5fdeb7ea541c5426f527c5, blake3 90b33521f63c25ba6f45f1436bd0313ae6b564889bcd1b554bf5d84a2200529c.
- File: sources/xnu-hd2/xnu/osfmk/arm/trap.c, 39613 bytes, sha256 7e7e4954b4b21e63ba8fcde374007db1f7d6564ab7e550ff6c9a1c46b28958fe, blake3 9ded5b2d9e46e6d2236ab3c1126e59b8c8163d7315bf6fbe516bf4fc1a3fc9de, unchanged from run 64.
- File: sources/xnu-hd2/xnu/osfmk/arm/pmap.c, 143062 bytes, sha256 7a452300377f9ff9d03317e0a5a83883b486c00885a4d8ca5709c99ee9cc8bac, blake3 82e39395b28bafcf0d951da4f63317d1b33289715ee57be55d7e897b40a111a7, unchanged from run 64.
- File: sources/xnu-hd2/xnu/osfmk/arm/pmap.h, 11859 bytes, sha256 de065d31555d505b7b828cdd9502911958efe6ccd8883ce1a65d8901cbf4b129, blake3 a381f8cc12e6a3da94752c80332d6007c3e059b7f8244206b272b2bd9ffdb0c4, unchanged from run 64.
- shim/mako_boot.S, 10634 bytes, sha256 d54ff5fd98cfa4cad5bd4c4eb40cd519dfb679466b59edce75dea0370819aa54, blake3 9cc5e6747fef14491e8e09bcf3542929fb2071a4c37b49d9db051efde1591428, unchanged. Watchdog 40 s stays 0x00140000 at 0x0208a000.
- Run 65 order in mako_section_probe: read TTBCR (B0), TTBR0 (A5), TTBR1 (A6), select live base (A7) from TTBCR.N and VA 0xC00F5000. Read live L1 word at live base plus tte_offset(0xC00F5000) (B3), derive live L2 table base (B4), read old live L2 word (B5). If old nonzero: C1=1, invalid entry, DSB, TLBIALL, ISB, then new entry. If old zero: C1=0, then new entry. Write page descriptor 0x02002016 (C7), read it back from the live L2 table and print it (BB). Run DSB, TLBIALL, ISB in that order, mark pending (BD), then read VA 0xC00F5000 with mako_fault_read32 and print BE. FA is DFSR and FB is DFAR from the existing catch. Then map the 1 MB section at VA 0xF0000000 to PA 0x02000000 with C2/CA/CB, mark EA pending, and read control at VA 0xF0002000 with DC.
- Live table access helper: arm/pmap.h keeps struct pmap and the phys_to_virt/offset macros under MACH_KERNEL_PRIVATE in pexpert. Run 65 added local mako_phys_to_virt using extern gPhysBase and gVirtBase, mako_tte_offset and mako_pte_offset with the same masks as pmap.h. The first make failed on incomplete struct pmap and undeclared helpers. the local accessors fixed it. No pmap.c or pmap.h change.
- Read width and alignment: live L1 read is 32-bit at live base plus 0x3000. Live L2 slot is 32-bit at live L2 base plus 0x3D4. Page read is 32-bit at VA 0xC00F5000, PA 0x02002000, range 0xC00F5000-0xC00F5003. Section control read is 32-bit at VA 0xF0002000, PA 0x02002000, range 0xF0002000-0xF0002003. No read crosses a 4 KB page.

## Cost and build on Debian 192.168.0.15
- One boot, 90 s capture, 40 s watchdog after shim start. Cost carried into this run: one boot and one dark inside the 90 s capture.
- First make attempt failed at pexpert compile: incomplete definition of struct pmap and undeclared phys_to_virt, tte_offset, pte_offset, pmap_map_device_attr, pmap_pte. Fix: local accessors and extern declarations. no source stand-in used.
- Second make rebuilt the kernel: mach_kernel.sys 9664728 bytes, sha256 88b7144c0fd3b10858aee7ea3b24d5a996c920f66567b1eeb1c456ee6645347e, blake3 5266e0733a5581479afd97c63c82f6afcba777d2a1ca5261fbabbabcffff0d20. make log /home/alacrity/mako-run65-make.log. Local build/kernelcache.mako has the same bytes and blake3.
- Boot image built from the Mach-O kernel at /home/alacrity/mako-toolchain/src/xnu-hd2/xnu/BUILD/obj/DEBUG_ARM_APQ8064_MAKO/mach_kernel.sys with tools/build_boot_image.py and shim/mako_boot.S: build/mako-boot-test.img, 9967616 bytes, sha256 bdedce2a5638d80cfd5ec50db89f4956103b84408d869a37e465da4084c8b67b, blake3 7cfdade1de4fcc1634fcc5eaf5238487ca25a53096e1b14f045ed8b9ae206d68. Trampoline 1492 bytes, sha256 346cb28ab6c875443866ad91e825a508f4d72d5fbd77dff7e3622fb7008c4c4e.
- Boot image receipt: artifacts/receipts/boot-image.json, 2569 bytes, blake3 33ee8425e81105e9cbee2ef14c3ab90310e94d0d7aa31d258b22f7c94043b23e.

## Capture route
- Phone: Android before boot, serial 01acf2a84f107762, adb state device, product occam, model Nexus_4, device mako, transport_id 30. Phone returned to Android after the boot: adb state device, transport_id 31.
- Capture: debian-fleex webcam 192.168.0.38 at 720p 30 fps H.264 MP4 faststart from MJPEG. Door verified the capture was running and growing before reboot and before fastboot boot.
- File: artifacts/obs/run65.mp4, 43098187 bytes, 90.0 s, sha256 f5bc435d799b85c40b852ff792477913988e6691616244b8fffe074e00a7968b, blake3 caf3f77af082182ee5cefe9f3ae758188a5fdbcce21a6c283e735a8901ed59bb.
- Preboot receipt: artifacts/obs/run65-preboot.json, 682 bytes, blake3 f09a80af9b7947475d9c47323fe5867500eab3cd4015b758051a3cafb0327523.
- Probe runner: tools/run_probe.mjs, 10859 bytes, blake3 820ad1f4c2f70cae376cd2de834a545a06847a94426cfbc7301fad6f907d1772. Probe final: ok true, bootOk true, backOk true, captureFinished true, pulled 43098187.
- Decoder: data/run65/decode65.py, 1965 bytes, blake3 d2e56dd3d49521017a5462bddde8ebf497643d8e692353f5dc8a6cdbd3fabb62, piped to python3 stdin over ssh 192.168.0.38. No temp file, no local image read, no frames or sheets.
## Run 65 marker sequence
- Shim: E0 0x00000000 at 26.57-26.67 s. E1 0, E3 0x00000003, E4/E5/E6/E7 0. F1 0x00001594, F2 0x0022BB02, F3 0x000078E2, F4 0x0072A391, F5 1, F6 1, F7 0x01000101.
- UART control: C4 0 at 35.23-35.37 s.
- Live translation base registers: B0 TTBCR 0x00000002 at 35.83-35.90 s. A5 TTBR0 0x80C88018 at 36.40-36.47 s. A6 TTBR1 0x80C88018 at 36.53-37.00 s. A7 selected live table base 0x80C88000 at 37.50-37.57 s. VA 0xC00F5000 is above the TTBCR.N=2 split, so the selected base is TTBR1 masked with 0xFFFFC000.
- Live table walk: B3 live L1 word 0x80CAC001 at 38.03-38.10 s. B4 live L2 table base 0x80CAC000 at 38.60-38.67 s. B5 old live L2 word 0x00000000 at 39.03-39.17 s. C1 replacement flag 0 at 39.27-39.73 s, so the break-before-make branch was not taken.
- Page descriptor write and readback: C7 written page descriptor 0x02002016 at 40.20-40.27 s. BB readback from the live L2 table 0x02002016 at 40.37-40.83 s.
- Page read after DSB, TLBIALL, ISB: BD pending 0xFFFFFFFF at 41.30-41.37 s. FA DFSR 0x00000007 at 41.80-41.90 s. FB DFAR 0xC00F5000 at 42.33-42.37 s. BE result 0x00000000 at 42.77-42.90 s. The abort catch fired and the page read returned 0.
- Section control: C2 old L1 0 at 43.00-43.47 s. CA descriptor 0x02000406 at 43.93-44.00 s. CB VA 0xF0000000 at 44.50-44.53 s. EA pending 0xFFFFFFFF at 45.03-45.10 s. DC result 0x00000001 at 45.60-45.70 s.
- Later diagnostics ran after the section control. Timer page C9 VA 0xC00F5000 at 46.60-46.67 s and D3 PTE 0x0200A016 at 47.10-47.17 s. EF pending 0xFFFFFFFF at 52.67-66.50 s.
- Watchdog dark: DARK from 66.57 s through 90.00 s. E0 at 26.57-26.67 s, so dark at 66.57 s is 40.00 s after E0 start 26.57 s. The 90 s capture contains the dark. Android returned.

## Findings
- TTBCR is 0x00000002. TTBR0 is 0x80C88018 and TTBR1 is 0x80C88018. Masking low 14 bits gives the same live L1 table base 0x80C88000. VA 0xC00F5000 is in the TTBR1 range under TTBCR.N=2, and both TTBRs point at the same table.
- The live L1 word for VA 0xC00F5000, read from live base 0x80C88000 plus offset 0x3000, is 0x80CAC001. That is a valid L1 page table descriptor (low two bits 0x1) with L2 table base 0x80CAC000. Run 64 printed L1 0x80CA8001 from pmap_l1_entry_for_va on the run 64 build. run 65 is a new kernel and image with a different L2 table address, so the two values differ by 0x4000.
- The live L2 slot for VA 0xC00F5000 was 0x00000000 before the write. The page descriptor 0x02002016 was written to live L2 base 0x80CAC000 plus offset 0x3D4, and the readback from that same live slot printed 0x02002016. The break-before-make branch was not needed because old live L2 word was 0.
- After the write, the code ran DSB, TLBIALL, ISB in that order and only then read VA 0xC00F5000. The read still aborted with DFSR 0x00000007 and DFAR 0xC00F5000, result 0. The section control at VA 0xF0002000 returned 0x00000001 in the same boot.
- Run 65 does not support the suspicion that pmap wrote one table and the live walk used another: the selected table came from live TTBR1, and the descriptor was read back from that table. The walk still reported a second-level translation fault. This run does not identify the cause. Remaining untested suspects are whether the walker read the same physical L2 slot that the linear alias read back, and whether the table write needs a data cache clean to point of coherency before DSB and TLBIALL.
- The B bit memory type question stays separate: this run wrote only the B=1 descriptor 0x02002016 and it aborted. The section route and the page route differ in descriptor level. this run did not test the B=0 page.

## Could not confirm
- Did not read the live L2 slot through an independent 1 MB section mapping of the L2 table physical page. the readback came through the same linear alias that did the write.
- Did not print gPhysBase or gVirtBase values. the alias was compiled from the externs and matched the live L1 value observed at offset 0x3000, but the raw base values were not painted.
- Did not run DCCMVAC or any data cache clean to point of coherency before DSB. the ordered sequence was DSB, TLBIALL, ISB as ordered.
- Did not determine why the walker sees a second-level translation fault for 0x02002016 when the live table readback shows it.
- Did not re-test the section word beyond DC 0x00000001. no timer value was re-read.

## Next step
- Run 66 should test the remaining gap directly. Print gPhysBase, gVirtBase and mako_phys_to_virt(live_l2_phys). Map one 1 MB section to the L2 table physical region (for example PA 0x80C00000 at a free section VA) and read the live L2 slot at offset 0xAC3D4 through that section mapping, so the physical table content is checked by a second route. Before the page read, clean the table cache line to point of coherency with MCP p15, 0, r0, c7, c10, 1 (DCCMVAC), then DSB, TLBIALL, ISB, then read VA 0xC00F5000. Keep the section control read at VA 0xF0002000 as the control. Keep the 40 s watchdog and the 90 s capture.

## Lifestream and collab
lifestream --as juno and collab --as juno were both refused with roster-row-absent (exit 1). Recorded in data/run65/lifestream65.json, 451 bytes, blake3 e3d8bfb2a00d82d4124d928532b311446f5683b7142e19a4ccdb3fcc2bbfc5c9. No key was guessed. work continued.

## Gate
port.py status exited 3 because boot is blocked. it wrote artifacts/receipts/port-status.json and artifacts/receipts/ipsw-status.json. port.py plan wrote docs/NEXT-STEP.md. landing.py wrote site/index.html and landing.py --check passed. prose_write.py changed this note in place and passed the README paragraph. Gate passed: 12 checks, 0 refusals, stdout blake3 0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268. Gate receipt: artifacts/receipts/gate-run.json.


