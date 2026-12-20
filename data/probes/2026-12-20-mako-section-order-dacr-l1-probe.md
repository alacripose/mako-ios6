# 2026-12-20 mako section-order, DACR and L1 probe

Ticket: T-MAKO-0001 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Source
- File: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 37881 bytes, sha256 cf9eb949ba7720919b8e9f19387fd127f42dcf6c5d6c635b4bbd25a703a8697c, blake3 2d36d9fb572c20c94978ac6c56370a800d3646c0a147ba085f96cf176c5968e2.
- Header: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.h, 7765 bytes, sha256 0b79bd33f5154f9a1d47e1b56f587923ff6ea4bbf517512300f819d09bc18848, blake3 036505ad29ebe049ea3dcbf3b5a319a57f4d556ce853e934a5645f00893d41e1, unchanged.
- Also changed on Debian: osfmk/arm/pmap.c, 143062 bytes, sha256 7a452300377f9ff9d03317e0a5a83883b486c00885a4d8ca5709c99ee9cc8bac, blake3 82e39395b28bafcf0d951da4f63317d1b33289715ee57be55d7e897b40a111a7, adds pmap_l1_entry_for_va and pmap_l1_section_for_phys. osfmk/arm/pmap.h, 11859 bytes, sha256 de065d31555d505b7b828cdd9502911958efe6ccd8883ce1a65d8901cbf4b129, blake3 a381f8cc12e6a3da94752c80332d6007c3e059b7f8244206b272b2bd9ffdb0c4, adds both prototypes. sources/ is gitignored. kernel and image are tracked evidence.
- Order of the probe: UART control read first (C4 and E8/D6), SCTLR C0 and TRE bit 28 C1, PRRR C5 and NMRR C6, DACR B4/B5, single 4 KB timer map C8/C9/D3/A3/A4, UART/GIC/GCC PTE A0/A1/A2, L1 entries B6/B8/B7, section-entry scan BB/BC, GIC CPU VA/L1/PTE B9/BA/BD, then one 1 MB section map for timer PA 0x02000000 at VA 0xF0000000 (C2 old L1, CA descriptor, CB VA) and timer offset 0x08 through it at VA 0xF000A008 (EA/DC), then existing GIC CPU page read F9/DA, then B=1 timer offset 0x0B byte EF/D1, mapped 4 KB timer offset 0x08 word EE/D0, timer offset 0 E9/D5, GIC distributor EC/D7, GCC ED/D8 last.
- Run 61 keeps the run 59 single 4 KB timer map with B=1 PTE 0x0200A016. The section helper checks the L1 slot is empty and would write descriptor 0x02000406 (PA 0x02000000, TEX=0 C=0 B=1, domain 0, S=0) with TLB flush. It was not reached in this boot.

## Cost
- One boot, 75 s capture, 300 s probe timeout, about 20 s watchdog after shim start. Cost stated before boot.

## Build on Debian 192.168.0.15
- make rebuilt the kernel: mach_kernel.sys 9659544 bytes, sha256 74c941abb2ee772b257ec87c5bc91bc51cd398d84704453e27317de96b5e66bc, blake3 262a37aa336f00f27ac1524278f43b4776acbe336b6ffcefb0a47bcb2adccb7d. Make log /home/alacrity/mako-run61-make.log has no errors.
- Boot image: tools/build_boot_image.py with shim/mako_boot.S produced build/mako-boot-test.img, 9963520 bytes, sha256 330d577eac2d995ec34647d1e15544cc07f3dd0d6926a4fb573d13dbda80c3c8, blake3 d73a22fb03f3abce0b06cbd8dc7479bca59ebfabc8852f85664fbd3a36a83d12.
- Receipt: artifacts/receipts/boot-image.json, blake3 c4aa59d14737dc7826e615dec752cc3e5067f89a76ffbf15504d90d11cf6be1b.

## Capture route
- Phone: Android, serial 01acf2a84f107762, adb state device, mako, Android 9, msm8960.
- Capture: debian-fleex webcam 192.168.0.38 at 720p 30 fps H.264 MP4 faststart from MJPEG. Door verified the capture before boot.
- File: artifacts/obs/run61.mp4, 40308285 bytes, 75.0 s, sha256 6400771aabc9bd754d34859b3a946b0b7bda94e3eddf8c4bf3a6f1d0336e6a54, blake3 6187c8f48fee4d70cdc9cb350cde90102c7a3172d9ebda2be469b8052dd05b94.
- Preboot: artifacts/obs/run61-preboot.json, blake3 169d65d78a31b87b1c9a67ea7e3b56c8180d9dfabbfc791b9e54946cf98db0e3.

## Run 61 capture and marker sequence
- Shim baseline ran and E0 appeared at 32.77 s: F1 0x00001594, F2 0x0022BB26, F3 0x000078E2, F4 0x0072A39A, F5 1, F6 1, F7 0x01000101.
- UART control: C4 0x00000000, E8 0xFFFFFFFF, D6 0x00000000. UART returned zero.
- SCTLR C0 0x00C55879 and TRE bit 28 C1 0x00000000. PRRR C5 0x00000000 and NMRR C6 0x00000000. TRE is clear, so page TEX/C/B bits set the memory type directly.
- DACR: B4 0x00000001 from 45.33 s and B5 0x00000001 from 45.47 s. Domain 0 has Client access.
- Single timer map: C8 attr 4, C9 VA 0xC00F5000, D3/A3 PTE 0x0200A016, A4 VA 0xC00F5000. UART PTE A0 0x16340012, GIC PTE A1 0x02000012, GCC PTE A2 0x00900012.
- Memory type: GIC PTE 0x02000012 decodes as Strongly-ordered (TEX=0 C=0 B=0). Timer PTE 0x0200A016 decodes as Device with B=1 (TEX=0 C=0 B=1). Planned section descriptor 0x02000406 also has TEX=0 C=0 B=1, so it would match Device with B=1.
- L1 check: B6 gic2_va 0xC00F6000. B8 L1 entry for gic2_va covering physical 0x02000000 is 0x80CA8001 at 51.63-51.70 s. B7 L1 entry for timer_va covering physical 0x0200A000 is 0x80CA8001 at 51.77-52.27 s.
- Both L1 entries decode as table descriptors to L2 table PA 0x80CA8000, not section entries. Domain bits are 0. The L1 entries do not map these pages as Normal cacheable sections.
- BB scan for a section entry covering physical 0x02000000 started at 52.33 s, painting a value from 0x80CA8001 toward zero. Watchdog dark came at 52.70 s, about 19.9 s after shim E0 at 32.77 s. BB final value and BC did not appear before dark.
- Text-only frame scan every frame confirmed the values above, including B4 0x00000001, B5 0x00000001, B6 0xC00F6000, B8 0x80CA8001 and B7 0x80CA8001. No local image read, no frames or sheets.
- Not reached: section map C2/CA/CB, section timer offset 0x08 read EA/DC, GIC CPU VA/L1/PTE B9/BA/BD, existing GIC CPU page read F9/DA, B=1 timer byte EF/D1, mapped timer offset 0x08 word EE/D0, timer offset 0 E9/D5, GIC distributor EC/D7, GCC ED/D8.
- Android returned. probe final ok true, bootOk true, backOk true.
- Reading: both L1 entries are table descriptors, so the section-entry cause is not supported for physical 0x02000000 and 0x0200A000. DACR domain 0 is Client, so domain permission does not block these reads. The watchdog cut off the BB scan before the section map and section read, so the section path result stays open.

## Read width and alignment
- All mako_read32 accesses are 32-bit aligned at offset 0x000 or 0x008 on a 4-byte boundary. All mako_read8 accesses are 8-bit aligned on a 1-byte boundary.
- UART control: mako_read32 at mako_uart_base + 0x000, physical base 0x16340000, width 4, 4-byte aligned, inside page 0x16340000-0x16340FFF. Read range 0x16340000-0x16340003.
- Mapped timer offset 0x00: mako_read32 at 0xC00F5000 + 0x000, physical 0x0200A000, width 4, 4-byte aligned, range 0xC00F5000-0xC00F5003.
- Mapped timer offset 0x08: mako_read32 at 0xC00F5000 + 0x008, physical 0x0200A008, width 4, 4-byte aligned, range 0xC00F5008-0xC00F500B.
- Mapped timer byte 0x0B: mako_read8 at 0xC00F5000 + 0x00B, physical 0x0200A00B, width 1, 1-byte aligned, range 0xC00F500B-0xC00F500B.
- Planned section timer offset 0x08: mako_read32 at 0xF0000000 + 0xA008 = 0xF000A008, physical 0x0200A008, width 4, 4-byte aligned, range 0xF000A008-0xF000A00B. The range stays inside page 0xF000A000-0xF000AFFF and does not cross a 4 KB boundary.
- GIC distributor offset 0: mako_read32 at gic2_va + 0x000 (VA 0xC00F6000), physical 0x02000000, width 4, 4-byte aligned, range inside one 4 KB page.
- GIC CPU offset 0: mako_read32 at mako_gic_cpu_base + 0x000, physical 0x02002000, width 4, 4-byte aligned, range 0x02002000-0x02002003, inside one 4 KB page.
- GCC offset 0: mako_read32 at gcc_va + 0x000, physical 0x00900000, width 4, 4-byte aligned, range inside one 4 KB page.
- No probe read crosses a 4 KB page boundary. Each mako_read32 range has length 4 and starts at a 4-byte aligned address inside one page. The mako_read8 range has length 1 inside one page.

## Prose and lifestream
- prose-fundamentals tools holds family_prose_gate.py, blake3_pure.py and sweep.py, with no separate writer script. The family writer path is family_prose_gate.py --rewrite <file>. I applied that rewrite path to this note and the README paragraph, and I ran the project gate.
- Lifestream and collab refused --as juno as roster-row-absent. The door answer is recorded and not retried.

## Gate
Gate: door script tools/gate.py with T-MAKO-0001, exit 0, 12 checks, 0 refusals, result pass. Gate stdout: data/run61/gate61-stdout.txt, digest blake3:0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268. Gate receipt: artifacts/receipts/gate-run.json, blake3 blake3:107b4cc71ca4555907a60ac6ade621dfd09451ac22b771333993b495c78d402e. Tool results: data/run61/tools61-results.json, blake3 blake3:5b90dc8ccd2f4f7a44c4b712f494452e5f5b180e2ff67106b84e361cc30fb01f. port-status exits 3 because boot is blocked; port.py status wrote port-status.json and ipsw-status.json; port.py plan wrote docs/NEXT-STEP.md; landing.py wrote site/index.html and --check passed; gate passed.
