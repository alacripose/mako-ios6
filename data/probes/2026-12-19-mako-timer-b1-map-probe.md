# 2026-12-19 mako timer B=1 device type probe

Ticket: T-MAKO-0002 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Rule carried into this run
- The known-good control read goes first, then one unknown read. Say the cost out loud before the boot.
- Cost said before run 45: if the mapped UART control read hangs, the timer map never runs and grids C4, C8, C9 do not appear. If the B=1 read hangs, grids C4 (UART value), C8 (type 0x00000004) and C9 (fresh VA) stay on screen, and the value grid CA does not appear.

## pmap read before the build
- osfmk/arm/machine_routines.c:97-100: ml_io_map calls io_map(phys_addr, size, VM_WIMG_IO).
- osfmk/arm/pmap.c:1987-2003: io_map calls pmap_map or pmap_map_bd. pmap.c:1920-1930: pmap_map passes flags in the 5th slot of pmap_enter (the fault_type slot) and FALSE in the flags slot. pmap.c:2741-2744: pmap_enter forwards to pmap_enter_options (pmap.c:3163).
- pmap.c:3237-3250 and pmap.c:3426-3444: template_pte = pa address bits | L2_SMALL_PAGE | protection bits | pmap_get_cache_attributes(pa). The flags/fault_type values never reach the TEX/C/B bits.
- pmap.c:1202-1226: pmap_get_cache_attributes returns 0 when pmap_initialized is false or pmap_valid_page(pa) is false (all device pages), 0 when pv_h->flags has PMAP_OSPTE_TYPE_NOCACHE, and the WT template otherwise. The timer PA 0x0200A000 is not a managed page, so the mapped device PTE gets TEX=0, C=0, B=0, S=0.
- pmap.c:646-647 defines ARM_L2_C_BIT 0x4 and ARM_L2_B_BIT 0x8, and pmap.h:132-138 gives arm_l2_entry_t fields bufferable bit 2 (0x4) and cacheable bit 3 (0x8), TEX bits 8:6. ARM_L2_B_BIT is never used anywhere in the tree.
- Answer: the pmap cannot express B=1 for a device mapping as it stands. Smallest honest change: add one kernel helper pmap_map_device_attr(phys, size, texcb) in pmap.c with a declaration in pmap.h. It maps through io_map, sets the TEX/C/B field (mask 0x000001FC) directly in the fresh L2 entries, and flushes the local TLB with arm_tlb_flushID. The default ml_io_map device path is unchanged.

## Source
- File: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 31747 bytes, sha256 ec1e73c7f1d7bc9c43545a974af8e684634c51ddec832670f6cb594cfc3ec2d0, blake3 de69b38bb70acba65dbe197bf7c02b4a80570f8af19eb2b6f46fb555ac5f7cfa.
- File: sources/xnu-hd2/xnu/osfmk/arm/pmap.c, sha256 af3ded4740a3cf7c1d33bdbb2268d2f9de091c3558f725208bb517813b701188, blake3 541d4805353ba725e49119c405076d7a1ffbee6ab743902f4f0370892b39034c. Added pmap_map_device_attr at lines 2012-2034.
- File: sources/xnu-hd2/xnu/osfmk/arm/pmap.h, sha256 0d1483d57ad230a75258dfa65f97166749827d2528ec1274cfb9c4888720b892, blake3 23726fdd90bf2ad4df0dfede80c8518247e5965ddbd4f648842d0c7aafcf79f6. Added the declaration at line 280.
- Header pe_apq8064_mako.h: unchanged, 7765 bytes, sha256 0b79bd3372e5407b4b45e6bb1fb8e0fa4981bc101c04f85b3b71dc6b1efb80e8, blake3 036505ad29ebe049ea3dcbf3b5a319a57f4d556ce853e934a5645f00893d41e1.
- Shim: unchanged from run 43, 7362 bytes, sha256 2a5b1e5bcf8905a17a97a69caf601d1941dcc9987c4f3d8aa0e6ec13df69d4a2, blake3 7cc47fa492dee223b5388a0028d4679b8fca2e8a9ff33a516d4d8b365f8e956f.
- Kernel probe order: M20, M21, UART map. M34 before the UART page read at 0x16340000 offset 0x000, M35 after it and grid C4 shows the word. Then pmap_map_device_attr(MAKO_TIMER_BASE, 4096, 0x00000004) with TEX=0, C=0, B=1; grid C8 shows the type 0x00000004 and grid C9 shows the fresh VA. M36 sits before the read of the fresh VA at offset 0x000, M37 after it and grid CA shows the word. Then loop and let the watchdog reset the phone.
- sources/ is gitignored. The kernel and boot image are the tracked build evidence.

## Build on Debian 192.168.0.15
- Tree: /home/alacrity/mako-toolchain/src/xnu-hd2/xnu and /home/alacrity/mako-toolchain/mako-ios6.
- Command: make -j8 TARGET_CONFIGS with debug arm apq8064_mako, plus the existing toolchain variables and LD=/home/alacrity/mako-toolchain/bin/ld64-driver.
- make exited 0 on the first try.
- mach_kernel.sys: 9658832 bytes, sha256 7260dfffc72ab1abe479d7d3cecb75dc2ac12a5ae8e7f04c4c3f971b01a43abe. Pulled to build/kernelcache.mako, blake3 9e0554321ebfd27b0bcb3dabec2719d448d3fdf3e7dc56131634e196c9121113.
- Boot image: tools/build_boot_image.py with shim/mako_boot.S produced build/mako-boot-test.img, 9963520 bytes, sha256 f71452035b9c89e0cd27cf5b24c86236ae22420e8659fad9b84205152e6b5d14, blake3 d6ad49c631a2b2a58262574ba83deaebcbfbfe34a316337f93b0018f72f2fa26.
- Receipt: artifacts/receipts/boot-image.json, blake3 ec3694f064d22cd940ceacfc6c37b273805f2bc6b6d523e60b55c5e649586f78.

## Capture route
- Phone: Android, serial 01acf2a84f107762, adb state device, mako, Android 9, msm8960.
- Capture: debian-fleex webcam 192.168.0.38 at 720p 30 fps H.264 MP4 faststart from MJPEG.
- The door verified the capture before boot.

## Run 45 capture and marker sequence
- File: artifacts/obs/run45.mp4, 41880126 bytes, 75.0 s, sha256 d29144c6e9ecf3ad7011bfd16e067842b1ee8cffcc4cd63b1ea5d6370a3b326a, blake3 99c6c1ed8bca7a6e9089237becaa09ddd4b6da335e782ee8b0d0604cb359f48e.
- Preboot receipt: artifacts/obs/run45-preboot.json, blake3 c02cea82f60fdc67fef7c2c0a4d1bedcf2dc134df69eab02d202372cb648eeca.
- Run 45 frames were checked by text-only pixel sampling through door debian-run on the capture host 192.168.0.38, with the 180 degree rotation applied: phone row 0 is camera row rd4 and phone column 0 is camera column kd7. No local image read was used. No frames or contact sheets were saved.
- Shim grids appeared again: C3 clean at 26.67 s to 27.27 s with value 0x00000000.
- Kernel M20 at 30.37-30.53 s, M21 at 30.80-31.17 s, dark 31.27-31.33 s.
- Grid C4 clean from 31.37 s to 31.53 s: tag C4, value 0x00000000. This is the mapped UART control read at 0x16340000 offset 0x000.
- Grid C8 clean from 32.07 s to 32.17 s: tag C8, value 0x00000004. This is the device type used: TEX=0, C=0, B=1, placed in PTE bits 8:6, 3, 2 as 0x00000004.
- Grid C9 clean from 32.70 s to 32.73 s: tag C9, value 0xC00F5000. This is the fresh VA from pmap_map_device_attr.
- M36 held from 33.07 s to 46.57 s: vertical 3 bands starting white, 406 frames. M37 and grid CA did not appear.
- The screen went dark at 46.60 s. Android returned and adb listed serial 01acf2a84f107762 in state device.

## What run 45 shows
- The mapped UART control read worked: grid C4 showed 0x00000000.
- The pmap helper mapped the timer page with device type TEX=0, C=0, B=1 at a fresh VA 0xC00F5000 (grids C8 and C9).
- The read at that fresh VA hung: M36 held from 33.07 s to 46.57 s, M37 and grid CA did not appear.
- So B=1 does not fix the read. The ordering type is not the cause. The next suspect is what the kernel does to the core before the read.

## Not checked
- Live readback of the L2 entry for the B=1 mapping (no PTE grid was painted in this run; the helper writes the attribute bits and flushes).
- The S=1 shareable mapping and other TEX/C combinations.
- Whether the distributor, GIC CPU interface and GCC pages behave the same with a fresh mapping.
- What the kernel does to the core before the read.

## Gate result
- tools/gate.py ran through the door. It reported 12 checks and 0 refusals.
- The gate stdout digest is blake3:0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268.
- The gate receipt is artifacts/receipts/gate-run.json, blake3 9022e026683a133574744c36f303ff63cfe3cec25f84e2b7e8199d2025e437c6.

## Next step
- The ordering type is not the cause. Inspect what the kernel does to the core before the read.
- Do not start a new boot run until the next probe image is built.
