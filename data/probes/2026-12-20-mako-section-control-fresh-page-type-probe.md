# 2026-12-20 mako section control and fresh page memory type probe

Ticket: T-MAKO-0001 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Contract and rules
Contract revision 1.2 was read through the door (85,367 bytes, blake3:ac4a8497980eeeb4cd2729784f65b8a3853363dd39731a3986c92a2a97ec6c81). AGENTS.md was read in full (31,388 bytes, blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da). Clauses relied on, verbatim: clause 9, "All project development and project-state inspection must use the approved family devkit.". clause 11, "Project reads are not exempt from the devkit requirement.". clause 20, "Direct commits, merges, releases, or deployment operations are permitted only when the ticket grants the relevant capability and the applicable Owner approval has been recorded.". clause 46, "A project-state statement contradicted by the authoritative sweep or source must be withdrawn and corrected." Rule of Three, verbatim: "the third instance of a pattern should trigger refactoring and deduplication. The 1st and 2nd absolutely should not."

## Source and changes
- File: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 39228 bytes, sha256 7350ecf8e25c990329080bdfe8465a9466c09e2fce2fd203b7eb5aea5d0dfa2e, blake3 f222e30609d9b33498696a78ccccf245fd7d1c2af83640031d58f60fb3644d62.
- File: sources/xnu-hd2/xnu/osfmk/arm/trap.c, 39613 bytes, sha256 7e7e4954b4b21e63ba8fcde374007db1f7d6564ab7e550ff6c9a1c46b28958fe, blake3 9ded5b2d9e46e6d2236ab3c1126e59b8c8163d7315bf6fbe516bf4fc1a3fc9de, unchanged from run 63.
- File: sources/xnu-hd2/xnu/osfmk/arm/pmap.c, 143062 bytes, sha256 7a452300377f9ff9d03317e0a5a83883b486c00885a4d8ca5709c99ee9cc8bac, blake3 82e39395b28bafcf0d951da4f63317d1b33289715ee57be55d7e897b40a111a7, unchanged from run 63.
- File: sources/xnu-hd2/xnu/osfmk/arm/pmap.h, 11859 bytes, sha256 de065d31555d505b7b828cdd9502911958efe6ccd8883ce1a65d8901cbf4b129, blake3 a381f8cc12e6a3da94752c80332d6007c3e059b7f8244206b272b2bd9ffdb0c4, unchanged from run 63.
- shim/mako_boot.S, 10634 bytes, sha256 d54ff5fd98cfa4cad5bd4c4eb40cd519dfb679466b59edce75dea0370819aa54, blake3 9cc5e6747fef14491e8e09bcf3542929fb2071a4c37b49d9db051efde1591428, unchanged. watchdog 40 s stays 0x00140000 at 0x0208a000.
- Run 64 order in mako_section_probe: map PA 0x02000000 as 1 MB section at VA 0xF0000000 with C2/CA/CB. re-read section word at VA 0xF0002000 as the control with EA pending and DC result. Then map a fresh 4 KB page at PA 0x02002000 with shared device TEX=0 C=0 B=1 using pmap_map_device_attr(..., 0x4), and print D9 VA, DB L1, DD L2 descriptor. pre-map a second fresh 4 KB page at PA 0x02002000 with strongly ordered TEX=0 C=0 B=0 using pmap_map_device_attr(..., 0x0), and print CE VA, CF L1, C5 L2 descriptor. Read the B=1 page first with F8 pending and FC result. then read the B=0 page with D4 pending and D2 result. Both fresh page reads use the existing mako_fault_read32 catch. FA is DFSR and FB is DFAR.
- Why both pages were mapped before the first read: a bus hang cannot execute later map code. Pre-mapping preserves both descriptors for comparison even if the first read stalls. The read order still puts the B=1 page before the B=0 page. In this boot both reads aborted and the catch resumed execution, so both read results completed.
- Read width and alignment: section control read is 32-bit at VA 0xF0002000, PA 0x02002000, range 0xF0002000-0xF0002003. Fresh B=1 page read is 32-bit at VA C00F5000, PA 0x02002000, range C00F5000-C00F5003. Fresh B=0 page read is 32-bit at VA C00F6000, PA 0x02002000, range C00F6000-C00F6003. No read crosses a 4 KB page.

## Cost and build on Debian 192.168.0.15
- One boot, 90 s capture, 420 s probe timeout, 40 s watchdog after shim start. Cost stated before boot.
- make rebuilt the kernel: mach_kernel.sys 9659868 bytes, sha256 b39939df6670cc8cce615e17fefcaa8dbd3491c33fccadd9816981202af1ebbe, blake3 d708320f7e9f51fd1fcf402bda1e8ba5992126a75e07c7baf36aeb20c1c8d994. make log /home/alacrity/mako-run64-make.log. make exit 0. Local build/kernelcache.mako has the same bytes and blake3.
- Boot image built from the Mach-O kernel at /home/alacrity/mako-toolchain/src/xnu-hd2/xnu/BUILD/obj/DEBUG_ARM_APQ8064_MAKO/mach_kernel.sys with tools/build_boot_image.py and shim/mako_boot.S: build/mako-boot-test.img, 9963520 bytes, sha256 2a380ff0cc8fa031922a9ff0f3984df106acc6e8d0fff1ba0956f2d0d421a330, blake3 03dcfea85b0ddadd1db14d3074be1e2d6320e7e00fdd18c0697d5741e2a168b4. Trampoline 1492 bytes, sha256 b4471ffce2b8a7241078ce050f7106c9528a16d65228649a4f70316ea8c1b6c6.
- Boot image receipt: artifacts/receipts/boot-image.json, blake3 4d3cbf7ead5e0318946695cc5ca92b0fdc0fda6810294b0c64216c5b2797e5a7.

## Capture route
- Phone: Android before boot, serial 01acf2a84f107762, adb state device, product occam, model Nexus_4, device mako, transport_id 29. Phone returned to Android after the boot. adb state device, transport_id 30.
- Capture: debian-fleex webcam 192.168.0.38 at 720p 30 fps H.264 MP4 faststart from MJPEG, 90 s. Door verified preboot growth before fastboot boot.
- File: artifacts/obs/run64.mp4, 47558762 bytes, 90.0 s, sha256 0b3421bfb69e4455312b1b223e44574c664960d53bde02e6639320305deb614e, blake3 bd0f595059ffb7e9281b1bedad7944802cb50d9e632d041d096c20a1e9b7bbe6.
- Preboot: artifacts/obs/run64-preboot.json, blake3 66e6d70e833c669f62337f63a1b5f646e99af4ba7129657981df238d9abd9b85. at 2026-12-20T06:22:35.846Z. Probe log: data/door/run64-probe.log, blake3 d2c0f8a1d353bef88da6f05893bc0db645148874561cdc552a821908320feeb4. Probe final: ok true, bootOk true, backOk true, captureFinished true, pulled 47558762.
- Decoder: data/run64/decode64.py, blake3 07363d956bf801a633b1b8040a6441e432243093268f103ebcd4ade8566d9d77, piped to python3 stdin over ssh 192.168.0.38. No temp file, no local image read, no frames or sheets.

## Run 64 marker sequence
- Shim: E0 0x00000000 at 25.90-26.03 s. E1 0, E3 0x00000003, E4/E5/E6/E7 0. F1 0x0000158F, F2 0x0022B37F, F3 0x000078D3, F4 0x007293BB, F5 1, F6 1, F7 0x01000101.
- UART control: C4 0 at 34.53-34.60 s.
- Section map: C2 old L1 0 at 34.67-35.07 s. CA descriptor 0x02000406 at 35.47-35.53 s. CB VA 0xF0000000 at 35.97-36.00 s.
- Section control read at VA 0xF0002000, PA 0x02002000 offset 0: EA pending 0xFFFFFFFF at 36.40-36.47 s. DC result 0x00000001 at 36.87-36.93 s. Re-read answered 1.
- Fresh B=1 shared device page: D9 VA 0xC00F5000 at 37.37-37.40 s. DB L1 entry 0x80CA8001 at 37.80-37.87 s. DD L2 descriptor 0x02002016 at 38.30-38.33 s. Descriptor 0x02002016 = valid page 0x2, B=1 0x4, AP bit4 0x10, TEX=0 C=0.
- Fresh B=0 strongly ordered page at different VA: CE VA 0xC00F6000 at 38.50-38.60 s. CF L1 entry 0x80CA8001 at 39.20-39.27 s. C5 L2 descriptor 0x02002012 at 39.67-39.70 s. Descriptor 0x02002012 = valid page 0x2, B=0, AP bit4 0x10, TEX=0 C=0, same strongly ordered word as run 63 GIC CPU page.
- B=1 shared device page read: F8 pending 0xFFFFFFFF at 40.13-40.20 s. FA DFSR 0x00000007 at 40.60-40.70 s. FB DFAR 0xC00F5000 at 41.00-41.17 s. FC result 0x00000000 at 41.50-41.63 s. The abort catch fired. the page read aborted and returned 0.
- B=0 strongly ordered page read: D4 pending 0xFFFFFFFF at 42.03-42.10 s. FA DFSR 0x00000007 at 42.53-42.60 s. FB DFAR 0xC00F6000 at 43.03-43.10 s. D2 result 0x00000000 at 43.40-43.53 s. The abort catch fired again. this page read also aborted and returned 0.
- Later diagnostics ran after the caught aborts: timer page C8/C9 VA 0xC00F7000, D3/A3 PTE 0x0200A016. UART A0 0x16340012. GIC A1 0x02000012. GCC A2 0x00900012. GIC S=0 map B6 0xC00F8000. B8 0x80CA8001. B7 0x80CA8001. BB/BC section scan 0x02000406 index 0x0F. EF pending 0xFFFFFFFF at 50.37-50.40 s. No D1 followed.
- Watchdog dark: DARK from 65.87 s through 90.00 s. E0 at 25.90-26.03 s, so dark at 65.87 s is 39.97 s after E0. The 90 s capture contains the dark. The watchdog is the APQ8064 APCS watchdog armed by shim at 0x0208a000 with timeout 0x00140000 (40 s at 32768 Hz), no pet. Android returned.

## Findings
- The section control read at VA 0xF0002000, PA 0x02002000 offset 0 returned 0x00000001 (EA pending, DC result). The section route answered again in the same boot as the page tests.
- The fresh 4 KB B=1 shared device page at VA 0xC00F5000 installed L2 descriptor 0x02002016. Its read aborted: FA DFSR 0x00000007, FB DFAR 0xC00F5000, FC result 0x00000000 after the catch. It did not answer.
- The fresh 4 KB B=0 strongly ordered page at VA 0xC00F6000 installed L2 descriptor 0x02002012. Its read also aborted: FA DFSR 0x00000007, FB DFAR 0xC00F6000, D2 result 0x00000000 after the catch. It did not answer.
- The B bit difference between the two fresh pages did not change the outcome. Both aborted with the same FSR 0x7, each with FAR equal to the faulting page VA. Because the shared device B=1 page did not answer, run 64 does not show that strongly ordered type is the fault.
- The section descriptor 0x02000406 returned 1, while fresh page descriptors 0x02002016 (B=1) and 0x02002012 (B=0) aborted for the same PA 0x02002000. The difference is between the section route and the fresh page route, not between B=1 and B=0.
- Kernel route that produces strongly ordered device pages on this port: the existing GIC CPU page came from ml_io_map with VM_WIMG_IO and PTE 0x02002012. pmap_map_device_attr(..., 0x00000000U) reproduces PTE 0x02002012, and pmap_map_device_attr(..., 0x00000004U) produces PTE 0x02002016. Since the B=1 page aborted, this route is reported as the source of the B=0 page descriptor, not as the confirmed fault.
- The 40 s watchdog dark is now confirmed inside the video: dark from 65.87 s to 90.00 s, 39.97 s after E0 at 25.90-26.03 s. Android returned to adb after the reset.

## Could not confirm
- The shared device B=1 page did not return a value. it raised a data abort and the catch returned 0. No conclusion that B=1 fixes the page route is supported.
- The meaning of DFSR 0x00000007 was not decoded in this run. the note records the raw FSR and FAR values only.
- Run 64 does not prove why the run 63 GIC CPU page read at VA 0xC00F4000 appeared to hang instead of abort. In run 63 the abort catch was active only around the section read, not around the GIC CPU page read. in run 64 the same PTE 0x02002012 on a fresh page aborted and was caught.
- D1 and later markers after EF pending at 50.37-50.40 s were not reached. the screen went dark at 65.87 s.
- No timer value at 0x0200A008 was read in run 64.

## Next step
Run 65 should decode FSR 0x00000007 against the ARMv7 short-descriptor DFSR record and test why fresh page descriptors 0x02002016 and 0x02002012 abort while section descriptor 0x02000406 returns 1. Compare the section AP/XN/shareability bits with the page descriptor bits, and test a fresh page whose descriptor copies the section bits. Keep the 40 s watchdog and the 90 s capture.

## Lifestream and collab
lifestream --as juno and collab --as juno were both refused with roster-row-absent (exit 1). Recorded in data/run64/lifestream64.json, 451 bytes, blake3 e3d8bfb2a00d82d4124d928532b311446f5683b7142e19a4ccdb3fcc2bbfc5c9. No key was guessed. work continued.

## Gate
Gate: door script tools/gate.py with T-MAKO-0001, exit 0, 12 checks, 0 refusals, result pass. Gate stdout: data/run64/gate64-stdout.txt, blake3:0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268. Gate receipt: artifacts/receipts/gate-run.json, blake3:8f43c62fde4f16997024778f61b65407a3736007b65c6a54d639b3d767117911. Tool results: data/run64/tools64-results.json, blake3:af2951cb1ab6cee0f4e6103e9fe0e4accf5f6dd48867bde1d93ddbfe76bfdbbf. port-status exits 3 because boot is blocked. port.py status wrote port-status.json and ipsw-status.json. port.py plan wrote docs/NEXT-STEP.md. landing.py wrote site/index.html and --check passed. prose_write.py changed this note in place and passed the README paragraph. Gate passed.

