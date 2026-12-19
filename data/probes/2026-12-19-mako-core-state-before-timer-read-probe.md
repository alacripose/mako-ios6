# 2026-12-19 mako core state before timer read probe

Ticket: T-MAKO-0002 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Rule carried into this run
- The known-good control read goes first, then one unknown read. Say the cost out loud before the boot.
- Cost said before run 46: if the mapped UART control read hangs, no grid appears after the shim. If the ACTLR read (c1,c0,1) traps, grids up to TTBR1 stay on screen and the timer map never runs. If the timer read hangs, grids C4, CB, CC, CD, CE, CF, D0, C8, C9 and D1 stay on screen, M36 holds, and value grid D2 does not appear.
- pmap_map_device_attr is kept, as requested. Its default ml_io_map path is unchanged.

## Source read before the build
- locore.s:67-70 reads SCTLR (c1,c0,0) bit 0 to test if the MMU is on. locore.s:82-86 sets DACR (c3,c0,0) to 1. locore.s:88-92 clears TTBCR (c2,c0,2), the TLB and the I-cache. locore.s:173-175 sets SCTLR bit 0 (M=1). locore.s:237-239 clears SCTLR bit 13 (V=0, low vectors). locore.s:258-268 skips the Krait c15,c0,0 write for mako, then sets SCTLR bits 22, 23 and 12, clears bit 1, and writes SCTLR.
- osfmk/arm/machine_routines_asm.s:276-286: set_mmu_ttb and set_mmu_ttb_alt write c2,c0,0 and c2,c0,1 with low bits 0x18; set_mmu_ttbcr writes c2,c0,2.
- osfmk/arm/arm_vm_init.c:417-420 calls set_mmu_ttb(cpu_ttb), set_mmu_ttb_alt(cpu_ttb), set_mmu_ttbcr(2) and flush_mmu_tlb.
- The kernel source has no ACTLR write. Run 46 reads ACTLR (c1,c0,1) anyway, to see what the core holds at the read.

## Source
- File: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 33535 bytes, sha256 efac5ac14cd8fd9d432f2b20453160b00978b7eec0fa2bdfd9b957c4a70b840a, blake3 cec610a5bfd3bf9771db1cf1c13eaa05718d6fb9f85ed60909ed1144955a4f84.
- File: sources/xnu-hd2/xnu/osfmk/arm/pmap.c unchanged from run 45, sha256 af3ded4740a3cf7c1d33bdbb2268d2f9de091c3558f725208bb517813b701188, blake3 541d4805353ba725e49119c405076d7a1ffbee6ab743902f4f0370892b39034c.
- File: sources/xnu-hd2/xnu/osfmk/arm/pmap.h unchanged from run 45, sha256 0d1483d57ad230a75258dfa65f97166749827d2528ec1274cfb9c4888720b892, blake3 23726fdd90bf2ad4df0dfede80c8518247e5965ddbd4f648842d0c7aafcf79f6.
- Header pe_apq8064_mako.h unchanged, 7765 bytes, sha256 0b79bd3372e5407b4b45e6bb1fb8e0fa4981bc101c04f85b3b71dc6b1efb80e8, blake3 036505ad29ebe049ea3dcbf3b5a319a57f4d556ce853e934a5645f00893d41e1.
- Shim unchanged from run 43, 7362 bytes, sha256 2a5b1e5bcf8905a17a97a69c601d1941dcc9987c4f3d8aa0e6ec13df69d4a2, blake3 7cc47fa492dee223b5388a0028d4679b8fca2e8a9ff33a516d4d8b365f8e956f.
- Kernel probe order: M20, M21, UART map. M34 before the UART control read at 0x16340000 offset 0x000, M35 after it and grid C4 shows the word. Then core register reads and grids: CB SCTLR (c1,c0,0), CC TTBCR (c2,c0,2), CD DACR (c3,c0,0), CE TTBR0 (c2,c0,0), CF TTBR1 (c2,c0,1), D0 ACTLR (c1,c0,1). Then pmap_map_device_attr(MAKO_TIMER_BASE, 4096, 0x00000004) with TEX=0, C=0, B=1; grid C8 shows the type and grid C9 shows the fresh VA. Then a second UART control read at the same mapped page, grid D1 shows the word. Then M36 sits before the read of the fresh VA at offset 0x000, M37 after it and grid D2 shows the word. Then loop and let the watchdog reset the phone.
- sources/ is gitignored. The kernel and boot image are the tracked build evidence.

## Build on Debian 192.168.0.15
- Tree: /home/alacrity/mako-toolchain/src/xnu-hd2/xnu and /home/alacrity/mako-toolchain/mako-ios6.
- Command: make -j8 TARGET_CONFIGS with debug arm apq8064_mako, plus the existing toolchain variables and LD=/home/alacrity/mako-toolchain/bin/ld64-driver.
- make exited 0 on the first try.
- mach_kernel.sys: 9659400 bytes, sha256 789543c06f1d30d3e8338f072a57c4f8f441e8d5641afcc163ca100381cfc206. Pulled to build/kernelcache.mako, blake3 9173acefc4f61404fd61abb73a5d5a1baad77e2ccff3438204e20c7bcdf475d4.
- Boot image: tools/build_boot_image.py with shim/mako_boot.S produced build/mako-boot-test.img, 9963520 bytes, sha256 2aa7d9e91a524d67dcabf5f01416f1343879a081920bbb78b88846adf8f9b19a, blake3 0cf1fd37101dac12426e8fcbb0f6c96cfe4c972e67a00e34e47c6cd8cf7103b3.
- Receipt: artifacts/receipts/boot-image.json, blake3 411945485291d15ecbca93e297e05b090ae00d7d25240c984eb2b9be1b8977eb.

## Capture route
- Phone: Android, serial 01acf2a84f107762, adb state device, mako, Android 9, msm8960.
- Capture: debian-fleex webcam 192.168.0.38 at 720p 30 fps H.264 MP4 faststart from MJPEG.
- The door verified the capture before boot.

## Run 46 capture and marker sequence
- File: artifacts/obs/run46.mp4, 42815928 bytes, 75.0 s, sha256 1cffee2c8044c352e81fc72c20a4645f221c2800cd35bc61386ef8936d7f37ee, blake3 1aa95ecca3e384224b751e1c3bbf587412b874acc4184892250942af55588a33.
- Preboot receipt: artifacts/obs/run46-preboot.json, blake3 26ff8fd1d085e442458183f2277bbbf9f3aeac19576eeb185eea738628322f73.
- Run 46 frames were checked by text-only pixel sampling through door debian-run on the capture host 192.168.0.38, with the 180 degree rotation applied: phone row 0 is camera row rd4 and phone column 0 is camera column kd7. No local image read was used. No frames or contact sheets were saved.
- Shim grids appeared again: C3 clean at 39.67 s to 40.23 s with value 0x00000000.
- Kernel M20 and M21 pattern frames ran from 43.5 s to 44.6 s; dark 44.60-44.67 s.
- Grid C4 clean from 44.70 s to 44.83 s: tag C4, value 0x00000000. First mapped UART control read at 0x16340000 offset 0x000.
- Grid CB clean from 45.33 s to 45.40 s: tag CB, value 0x00C55879. SCTLR (c1,c0,0).
- Grid CC clean from 45.90 s to 45.97 s: tag CC, value 0x00000002. TTBCR (c2,c0,2).
- Grid CD clean from 46.47 s to 46.50 s: tag CD, value 0x00000001. DACR (c3,c0,0).
- Grid CE clean from 47.00 s to 47.07 s: tag CE, value 0x80C84018. TTBR0 (c2,c0,0).
- Grid CF clean from 47.10 s to 47.60 s: tag CF, value 0x80C84018. TTBR1 (c2,c0,1).
- Grid D0 clean from 48.10 s to 48.17 s: tag D0, value 0x00000000. ACTLR (c1,c0,1).
- Grid C8 clean from 48.60 s to 48.70 s: tag C8, value 0x00000004. Device type used: TEX=0, C=0, B=1, PTE bits 0x00000004.
- Grid C9 clean from 49.20 s to 49.23 s: tag C9, value 0xC00F5000. Fresh VA from pmap_map_device_attr.
- Grid D1 clean from 49.63 s to 49.80 s: tag D1, value 0x00000000. Second mapped UART control read at 0x16340000 offset 0x000, immediately before the timer read.
- M36 held from 50.17 s to 59.53 s: vertical 3 bands starting white, 282 frames. M37 and grid D2 did not appear.
- The screen went dark at 59.57 s, about 20 s after the shim start (39.5 s). Android returned and adb listed serial 01acf2a84f107762 in state device.

## Where the hang is
- The hang is the mapped timer read itself, not the core stopping before it.
- The evidence: the core executed the UART control read at grid C4 and the second UART control read at grid D1, both returned 0x00000000, and all six core register reads (CB to D0) returned and painted. The core then mapped the timer page with B=1 (C8, C9), read the UART page again with 0x00000000 (D1), painted M36, and did not return from the very next read, the timer page at VA 0xC00F5000 offset 0x000. M37 and grid D2 did not appear. The dark screen at 59.57 s is the watchdog reset about 20 s after the shim start, not an earlier stop.

## Core state at the read
- SCTLR = 0x00C55879: M=1 (MMU on), A=0, V=0 (low vectors), I=1 (I-cache on), bits 22, 23 and 12 set, as locore.s writes.
- TTBCR = 0x00000002: N=2, so TTBR0 covers the low 1 GiB and TTBR1 covers the top 3 GiB. Both TTB registers hold the same table.
- DACR = 0x00000001: domain 0 is client, all other domains are no access.
- TTBR0 = 0x80C84018 and TTBR1 = 0x80C84018: the same L1 table, low bits 0x18 as set_mmu_ttb writes.
- ACTLR = 0x00000000: the ACTLR read (c1,c0,1) returned 0 and did not trap. The kernel source writes no ACTLR.

## What run 46 shows
- The core runs normally up to the timer read. Both mapped UART reads returned 0x00000000. All six core register reads returned.
- The core registers hold the values the kernel set in locore.s and arm_vm_init.c. ACTLR is 0.
- The read at the fresh B=1 timer VA 0xC00F5000 hung. M36 held 50.17-59.53 s; M37 and grid D2 did not appear.
- No core register value or earlier kernel setup in this list explains the hang. The read on the timer page is the stopping point.

## Not checked
- Live readback of the L2 entry for the B=1 mapping (no PTE grid was painted in this run).
- The S=1 shareable mapping and other TEX/C combinations.
- Whether the distributor, GIC CPU interface and GCC pages behave the same with a fresh mapping.
- The exact internal abort or bus state inside the core at the timer read (the capture shows the marker before the read and no marker after it).

## Gate result
- tools/gate.py ran through the door. It reported 12 checks and 0 refusals.
- The gate stdout digest is blake3:0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268.
- The gate receipt is artifacts/receipts/gate-run.json, blake3 5828ff0038727c2220954563fc1ba92f9f031fc09d10991000157695f0d739ab.

## Next step
- The core state is known and the mapped timer read is the stopping point. Inspect why the timer page read does not return while the UART page read does, for example the bus clock or power state of that timer block, or the device tree status of that timer node.
- Do not start a new boot run until the next probe image is built.
