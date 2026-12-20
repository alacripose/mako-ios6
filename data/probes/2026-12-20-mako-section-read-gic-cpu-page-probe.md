# 2026-12-20 mako section read and GIC CPU page probe

Ticket: T-MAKO-0001 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Contract and rules
Contract revision 1.2 was read through the door (85,367 bytes, blake3:ac4a8497980eeeb4cd2729784f65b8a3853363dd39731a3986c92a2a97ec6c81). AGENTS.md was read in full (31,388 bytes, blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da). Clauses relied on, verbatim: clause 9, "All project development and project-state inspection must use the approved family devkit.". clause 11, "Project reads are not exempt from the devkit requirement.". clause 20, "Direct commits, merges, releases, or deployment operations are permitted only when the ticket grants the relevant capability and the applicable Owner approval has been recorded.". clause 46, "A project-state statement contradicted by the authoritative sweep or source must be withdrawn and corrected." Rule of Three, verbatim: "the third instance of a pattern should trigger refactoring and deduplication. The 1st and 2nd absolutely should not."

## Source and changes
- File: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 36966 bytes, sha256 6ce1e718d933d37f1d46e31db986c8f04667d43fca692981bc189d75bbf569f7, blake3 a5667f3d0e00b1750614b2e41204187d29914960e8f27bb2b9f6a6564fab2ef7.
- Header unchanged: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.h, 7765 bytes, sha256 0b79bd33f5154f9a1d47e1b56f587923ff6ea4bbf517512300f819d09bc18848.
- Also on Debian, unchanged from run 61: osfmk/arm/pmap.c, 143062 bytes, sha256 7a452300377f9ff9d03317e0a5a83883b486c00885a4d8ca5709c99ee9cc8bac, blake3 82e39395b28bafcf0d951da4f63317d1b33289715ee57be55d7e897b40a111a7. osfmk/arm/pmap.h, 11859 bytes, sha256 de065d31555d505b7b828cdd9502911958efe6ccd8883ce1a65d8901cbf4b129, blake3 a381f8cc12e6a3da94752c80332d6007c3e059b7f8244206b272b2bd9ffdb0c4.
- Fixed the run 61 section-call bug: the section helper now receives phys 0x02000000U, which is 1 MB aligned, instead of MAKO_TIMER_BASE 0x0200A000. The old argument was not 1 MB aligned, so the helper would return 0 and the code would panic.
- Lean order: mako_early_probe does only M20, M21, UART init, M34, one UART control read, M35 and grid C4. mako_section_probe runs immediately after it: one 1 MB section map for PA 0x02000000 at VA 0xF0000000 with TEX=0 C=0 B=1, grids C2 old L1, CA descriptor, CB VA. pending EA then one 32-bit read at section VA + 0xA008, then DC result. then GIC CPU VA B9 from mako_gic_cpu_base (ml_io_map), L1 BA, PTE BD, pending F9, 32-bit read at GIC CPU page offset 0, then DA. All later diagnostics moved to mako_gic_dist_init and were not reached.
- Read widths and alignment: section offset read is 32-bit at VA 0xF000A008, PA 0x0200A008, range 0xF000A008-0xF000A00B, inside 4 KB page 0xF000A000-0xF000AFFF. GIC CPU page read is 32-bit at VA 0xC00F4000 + 0, PA 0x02002000, range 0x02002000-0x02002003, inside one 4 KB page. UART control read is 32-bit at VA of PA 0x16340000 + 0, inside one 4 KB page. L1 and PTE reads are 32-bit aligned. No read crosses a 4 KB page.

## Watchdog named
The reset about 20 s after the shim in run 61 was the APQ8064 APCS watchdog at 0x0208a000, armed by shim/mako_boot.S, not the PMIC and not my kernel code. The shim writes 0 to RST 0x38, 1 to EN 0x40, the timeout to BARK 0x4c and BITE 0x5c, then 1 to EN, and does not pet it afterward. The old timeout 0x000a0000 is 655360 ticks at 32768 Hz, 20.0 s. Run 62 changed the timeout to 0x00140000, 1310720 ticks, 40.0 s. Observed: shim E0 at 27.63 s and dark at 67.63 s, 40.00 s later. The watchdog is confirmed as the reset source on the long timeout, so the hold-off fix worked.

## Cost and build on Debian 192.168.0.15
- One boot, 75 s capture, 300 s probe timeout, 40 s watchdog after shim start. Cost stated before boot.
- shim/mako_boot.S, 10634 bytes, sha256 d54ff5fd98cfa4cad5bd4c4eb40cd519dfb679466b59edce75dea0370819aa54, blake3 9cc5e6747fef14491e8e09bcf3542929fb2071a4c37b49d9db051efde1591428.
- make rebuilt the kernel: mach_kernel.sys 9659460 bytes, sha256 211fd2b55e18e856ea6487da87696f1e8b35f10c59df1bc4a77a3c14d7af2cd5, blake3 48f0c7fb01fe8d6f1a2e758a90295ae82630a6d76d58821bd3b55544401a2791. make log /home/alacrity/mako-run62-make.log, MAKE_EXIT=0. Local build/kernelcache.mako has the same bytes and blake3.
- Boot image built directly from the Mach-O kernel at /home/alacrity/mako-toolchain/src/xnu-hd2/xnu/BUILD/obj/DEBUG_ARM_APQ8064_MAKO/mach_kernel.sys with tools/build_boot_image.py and shim/mako_boot.S: build/mako-boot-test.img, 9963520 bytes, sha256 a0153ab2bdf3d7d97eb62db75e2fce0c330490c1dbaeaa0122c7f6dc0a835801, blake3 f89eb7a84e9c4354041a07de7788600bfa465c1e04524010b307ce81c38e66f3. Trampoline 1492 bytes, sha256 b4471ffce2b8a7241078ce050f7106c9528a16d65228649a4f70316ea8c1b6c6.
- Boot image receipt: artifacts/receipts/boot-image.json, blake3 bef44b9e0bb4a219373cb275134b8ea416ae1ef099f27b88a169fe3464f37a10.

## Capture route
- Phone: Android before boot, serial 01acf2a84f107762, adb state device, product occam, model Nexus_4, device mako. Phone returned to Android after the boot. adb state device, transport_id 28.
- Capture: debian-fleex webcam 192.168.0.38 at 720p 30 fps H.264 MP4 faststart from MJPEG. Door verified preboot growth before fastboot boot.
- File: artifacts/obs/run62.mp4, 32075402 bytes, 75.0 s, sha256 565d26a00de31c2c54ae1c4b300c82d80dc1a607ef91fde18ecaeb43650e1da0, blake3 1f02867225440ef5be4a327125a617ca6d70c3634859ee2cccd34508c954e069.
- Preboot: artifacts/obs/run62-preboot.json, blake3 bc6072bd0f355722f37d4ac7cfd281d4a7e43378cc65d3f0bdcac72dfbe00d4e. Probe log: data/door/run62-probe.log, blake3 a339a799b849a8f047a13f360c8b2d63275cf309dfb54a509a0c6ef0ea49689c. Probe final: ok true, bootOk true, backOk true, captureFinished true, pulled 32075402.

## Run 62 marker sequence
- Shim clocks and state: F1 0x0000158E, F2 0x0022B2D8, F3 0x000078D2, F4 0x007292FD, F5 0x00000001, F6 0x00000001, F7 0x01000101. E0 0x00000000 at 27.63-27.77 s. E3 0x00000003, E2 0x01000000.
- UART control: C4 0x00000000 at 36.30-36.37 s.
- Section map: C2 old L1 entry 0x00000000 at 36.47-36.87 s. CA section descriptor 0x02000406 at 37.30-37.40 s. CB section VA 0xF0000000 at 37.83-37.87 s. Descriptor 0x02000406 is PA 0x02000000 as a 1 MB section with TEX=0 C=0 B=1, domain 0, S=0.
- Section timer offset 0x08 read: EA pending 0xFFFFFFFF at 38.33-38.40 s. DC result 0x0004765C at 38.87-38.93 s, stable for 3 frames. The read completed through the section at VA 0xF000A008 and returned 0x0004765C. The camera made some white cells dimmer than the old threshold, so the main decoder skipped DC and B9. a frame scan with threshold 55/65 decoded them and the decoder was corrected to the same threshold.
- GIC CPU page from ml_io_map: B9 VA 0xC00F4000 at 39.37-39.43 s. BA L1 entry 0x80CA8001 at 39.87-39.93 s. BD PTE 0x02002012 at 40.40-40.43 s. BA 0x80CA8001 is a table descriptor to L2 PA 0x80CA8000. BD 0x02002012 has valid 0x2, AP 0x10, TEX=0 C=0 B=0, so it is Strongly-ordered, the same type as the GIC distributor PTE 0x02000012.
- GIC CPU page read: F9 pending 0xFFFFFFFF at 40.77-40.83 s and held until dark at 67.63 s. DA never appeared. The read at mako_gic_cpu_base + 0, VA 0xC00F4000, PA 0x02002000, hung. Dark at 67.63 s was 40.00 s after shim E0 at 27.63 s, so the APQ8064 watchdog fired.
- Not reached: DA, B=1 timer byte EF/D1, mapped timer word EE/D0, timer offset 0 E9/D5, GIC distributor EC/D7, GCC ED/D8.

## Reading
The 1 MB section path works: the descriptor 0x02000406 was installed, the section VA was 0xF0000000, and the offset 0x08 read at VA 0xF000A008 returned 0x0004765C before the watchdog. The GIC CPU page entry is now closed: its L1 entry is the same table descriptor 0x80CA8001 as the distributor and timer entries, and its own PTE is 0x02002012, Strongly-ordered, not cacheable and not Normal. The hang still occurs on the read at 0x02002000, so the page entry and memory type are not the cause. The section read proves that some device reads at 0x02000000 region succeed with MMU on while the GIC CPU page read hangs.

## Could not confirm
DA and all later markers were not reached. The cause of the hang on the GIC CPU page read at PA 0x02002000 remains open. The section read returned 0x0004765C. this note does not assign a timer register semantic beyond the requested offset 0x08.

## Next step
Run 63: use the proven 1 MB section at VA 0xF0000000 to read PA 0x02002000 offset 0 at VA 0xF0002000 with EA/DC markers, after printing the section descriptor and before any page-based GIC CPU read. Compare it with the working section read at VA 0xF000A008. That separates the page-based GIC CPU mapping from a hang in the GIC CPU block itself.

## Prose, lifestream and gate
- prose-fundamentals tools holds family_prose_gate.py and family_prose_gate.rewrite. tools/prose_write.py calls that rewrite path. I applied it to this note and the README paragraph and ran the project gate.
- Lifestream --say and collab --post refused --as juno as roster-row-absent, exit 1, route lifestream and collab. Recorded in data/run62/lifestream62.json, blake3 e3d8bfb2a00d82d4124d928532b311446f5683b7142e19a4ccdb3fcc2bbfc5c9. Not retried and no key was guessed.
- Gate: door script tools/gate.py with T-MAKO-0001, exit 0, 12 checks, 0 refusals, result pass. Gate stdout: data/run62/gate62-stdout.txt, digest blake3:0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268. Gate receipt: artifacts/receipts/gate-run.json, digest blake3:84df7152101ca472c78131da5dfcec9ea03b2067113a7d59ccefbcbc473f2c77. Tool results: data/run62/tools62-results.json, blake3:9089c4e06efeb27c4aeda685f70e77790959106b73993a1e187eb76f36fb2f6f. port-status exits 3 because boot is blocked. port.py status wrote port-status.json and ipsw-status.json. port.py plan wrote docs/NEXT-STEP.md. landing.py wrote site/index.html and --check passed. gate passed.

