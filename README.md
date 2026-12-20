# mako-ios6

iOS 6 on the attached LG Nexus 4 (`mako`, 32-bit ARMv7), and the Popit window that shows the port
as it goes. The phone belongs to the owner. the bootloader is unlocked and measured, and no stage
claims more than its receipt shows.

## State

| Stage | State | Code / evidence |
|---|---|---|
| device | passed | the door `adb-mako` route answered serial `01acf2a84f107762` with an Android page. facts `mako`, Android 9, msm8960 (`artifacts/receipts/device-status.json`) |
| bootloader | passed | `mako 8GB`, `MAKOZ30f`, `unlocked: yes` (`artifacts/receipts/fastboot-status.json`) |
| shim | passed | `build/shim-mako.img`, 4096 bytes |
| kernel | blocked | `kernel-not-built` (xnu-hd2 ARMv7 sources with 14 board files, including `pe_apq8064_mako.c`. `artifacts/receipts/kernel-build.json` records `kernel-generated-headers-absent`. Debian 192.168.0.15 has clang-19 and lld-19, clang-19 compiles armv7-apple-darwin, ld64.lld rejects `-arch armv7` and cctools-port ld64 supplies the armv7 Mach-O linker) |
| userspace | passed | `userspace-staged` (`images/iPhone4,1_6.1.3_10B329_Restore.ipsw`: iOS 6.1.3 build 10B329, product iPhone4,1, Apple A5 32-bit ARMv7 Cortex-A9 class, BuildManifest read. `artifacts/receipts/ipsw-status.json`) |
| boot | pending | `boot-not-attempted` (needs a mako kernelcache first. no boot attempted this pass) |

`python tools/port.py status` rewrites `artifacts/receipts/port-status.json`. `site/index.html` is
generated from it by `python tools/landing.py`.

Run 63 (2026-12-20) mapped PA 0x02000000 as a 1 MB section at VA 0xF0000000 with descriptor 0x02000406. The GIC distributor control at PA 0x02000000 offset 0 read 0x00000001 through VA 0xF0000000 (A9/AA at 47.83-48.40 s), and GIC CPU offset 0 at PA 0x02002000 read 0x00000001 through VA 0xF0002000 (EA/DC at 48.83-49.43 s) with no data abort (FA/FB absent). The page-based GIC CPU read at PA 0x02002000 still hung (B9 0xC00F4000, BA 0x80CA8001, BD 0x02002012, F9 pending 51.40-74.97 s, DA absent). the section route answered while the page route did not. The run 62 timer value 0x0004765C at PA 0x0200A008 matches the Linux timer record GPT count offset and is consistent with a 32-bit counter at 32768 Hz. Full note: data/probes/2026-12-20-mako-section-gic-block-probe.md.

Run 64 (2026-12-20) re-read the section control at VA 0xF0002000 as 0x00000001. A fresh 4 KB B=1 shared device page at VA 0xC00F5000 installed L2 descriptor 0x02002016 and aborted with FSR 0x00000007 and FAR 0xC00F5000. A fresh 4 KB B=0 strongly ordered page at VA 0xC00F6000 installed L2 descriptor 0x02002012 and aborted with FSR 0x00000007 and FAR 0xC00F6000. Both fresh pages abort, so the B=1 memory type did not answer and strongly ordered is not shown as the fault. The 40 s watchdog dark at 65.87 s is inside the 90 s capture. Full note: data/probes/2026-12-20-mako-section-control-fresh-page-type-probe.md.

Run 65 (2026-12-20) read the live translation table base registers: TTBCR 0x00000002, TTBR0 0x80C88018 and TTBR1 0x80C88018, so the live L1 table base is 0x80C88000. The live L1 word for VA 0xC00F5000 was 0x80CAC001, giving live L2 table base 0x80CAC000 and old live L2 word 0. It wrote page descriptor 0x02002016 and read it back from the live L2 table as 0x02002016, then ran DSB, TLBIALL and ISB in that order. The page read still aborted with FSR 0x00000007 and FAR 0xC00F5000. The section control at VA 0xF0002000 returned 0x00000001. The 40 s watchdog dark at 66.57 s is inside the 90 s capture. Full note: data/probes/2026-12-20-mako-live-ttbr-live-l1-l2-probe.md.

Run 66 (2026-12-20) printed gPhysBase 0x80300000 and gVirtBase 0x80000000, read the live L2 slot through a 1 MB table section at VA 0xE0000000 to PA 0x80C00000, and read the working section L1 slot through the same section as 0x02000406. TTBCR 0x00000002, TTBR0 0x80C88018 and TTBR1 0x80C88018 selected live base 0x80C88000. page index 0xC00, section index 0xF00, page L2 index 0xF5 and offset 0x3D4 were printed. The page descriptor 0x02002016 read back as 0x02002016 through both the linear alias and the independent section. After DCCMVAC, DSB, TLBIALL and ISB, VA 0xC00F5000 still aborted with FSR 0x00000007 and FAR 0xC00F5000. The page route is recorded as open debt with the second-level 4 KB page walk as the named open cause. The section fallback then mapped the device regions and read the timer byte 0 and timer word 0x00128358 through the section. the 40 s watchdog went dark at 70.03 s before the later markers. Full note: data/probes/2026-12-20-mako-section-cache-clean-and-section-fallback-probe.md.

Run 67 (2026-12-20) raised the shim watchdog to 0x00FFFFFF, about 512 s, so a slow read can no longer erase a marker. MDP4 and DSI0 sections installed with marker evidence F8 0x05100402 and F9 0x04700402, and the fallback marker path was shortened. Timer byte D1 0, timer count D0 0x0010A5AE, E9 last held 0x0010A5AE, and timer word at offset 0x000 returned 0. GIC word at offset 0x000 returned 1. ED pending stayed on screen from 67.43 to 89.97 s with no D8 and no dark, so the GCC read at offset 0x000 hung. The page route stays recorded debt. Full note: data/probes/2026-12-20-mako-long-watchdog-mdp4-dsi0-and-gcc-read-probe.md.

Run 68 (2026-12-20) mapped GCC a second time at VA 0xF0500000 with shared device descriptor 0x00900406 and printed both GCC descriptors A2 0x00900402 and CE 0x00900406 before four fault-caught reads. GCC offsets 0x000 and 0x2FC0 at both attributes all raised Data Abort FSR 5 (0xBAD00005), and D8 marked the region blocked with 0xB10C0000 at 77.33 s. Timer offset 0x08 returned 0x00128B1E and GIC returned 1. Timebase entry DA and ready DD were not reached. the boot stopped after D8 before timebase entry. The page route stays recorded debt. Full note: data/probes/2026-12-20-mako-gcc-two-offset-two-attribute-probe.md.

Run 69 (2026-12-20) read the live L1 through the 0xE0000000 table section. At 47-48 s the alias was 0xE0088000, index 0xF00 read 0x02000406 and index 0xF01 read 0, but this was before the GCC fallback map, so the GCC slot after mapping is still unknown. TTBCR 2, TTBR0 and TTBR1 0x80C88018 show VA 0xF0100000 must walk through TTBR1 at base 0x80C88000. Marker 94 followed mako_gcc_probe, marker 96 followed mako_gic_dist_init and held to 89.97 s. 97-99 and timebase entry 9A, DA and DD were not reached. The four GCC reads ran again and still returned FSR 5, against the request to skip them. Full note: data/probes/2026-12-20-mako-live-l1-post-d8-gic-move-probe.md.

Run 70 (2026-12-20) moved the live L1 read after `mako_map_device_sections`. The alias was `0xE0088000`, index `0xF00` read `0x02000406` and index `0xF01` read `0x00900402`, matching the GCC strongly ordered descriptor `A2 0x00900402`. the writer populated the slot and the run 69 zero came from reading before the map. The GCC reads were bypassed, `D8` stayed `0xB10C0000`, and markers `9B`, `9A`, `DA 0xF000A000`, `DD 1`, `97`, `98`, `99`, `9F` and `9C` all appeared. `9C` held from 78.07 to 89.97 s. `9E` and `9D` were not reached. The page route stays debt. Full note: data/probes/2026-12-20-mako-run70-post-map-live-l1-gcc-bypass-timer-probe.md.

Run 71 (2026-12-20) started with the phone back in Android after Buffy restarted it. Live L1 index 0xF01 read 0x00900402 immediately before one fault-caught GCC read, and that read at VA 0xF0100000 offset 0x000 raised FSR 5 (0xFA 0x00000005, 0xFB 0xF0100000). E2 read value 0 and E3 abort flag 1 followed, and D8 stayed 0xB10C0000. Before unmask, GIC CPU RPR read 0xF0 (E4) and HPPIR read 0x11 (E5). the ICENABLER writes painted E6 0xFFFFFFFF. the handler pointer was set and painted E7 1. then 97, 98 and 99 appeared, followed by 9F and 9C. 9C held from 74.93 to 75.33 s. Marker 8C on the XNU path after pe_arm_init_interrupts returned from gPESocDispatch.interrupt_init settled at 75.40 s and held to 89.97 s as the last marker. The page route stays debt. Full note: data/probes/2026-12-20-mako-run71-live-l1-before-one-gcc-read-post-9c-marker-and-gic-unmask-order-probe.md.

Run 72 (2026-12-20) kept markers 8C and the GIC order, section mappings, page route debt, long watchdog and GCC bypass D8=0xB10C0000, and removed the faulting GCC read. The XNU return path painted 8C at pe_armsupport.c:58 at 76.50-76.90 s, 8D at pe_init.c:187 at 76.97-77.40 s, and 8E at arm_init.c:194 at 77.50-89.97 s as the last marker. A two-frame 8F tag at 77.43-77.47 s is treated as a transition artifact. Marker 90 at arm_init.c:214 after cache_initialize() did not appear, so the stop lies between arm_init.c:195 and line 214. GIC order before unmask was E4 RPR 0xF0, E5 HPPIR 0x11, E6 0xFFFFFFFF, E7 1, then 97, 98, 99. 9F and 9C followed. Page debt stayed FA FSR 7 and FB FAR 0xC00F5000. The page route stays debt. Full note: data/probes/2026-12-20-mako-run72-post-8c-xnu-return-path-markers-8d-8e-stop-before-90-probe.md.

Run 73 (2026-12-20) started with the phone back in Android after Ala restarted it by hand. Sanity marker A3 painted at arm_init.c:87 at 35.90-36.03 s, so the marker layer painted and read back from the capture. Markers 8C at 76.87-77.27 s, 8D at 77.30-77.77 s, 8E at 77.87-78.23 s, A4 after MAKO_MARK(13) at arm_init.c:197 at 78.33-78.70 s, and A5 after PE_parse_boot_argn("-no-cache") returned at arm_init.c:211 at 78.73-89.97 s appeared. A5 held for 338 frames as the last marker. A6 at arm_init.c:220 after the cache kprintf, A7 at cache_initialize entry in cache.s:183, A8 after the L2 enable block in cache.s:213, and 90 after cache_initialize returned were absent. The cache source read through the door shows no cache ops table and no platform cache hook: EnterARM(cache_initialize) at cache.s:183 is assembly CP15 cache control code, and the mako board has no cache hook. The path stopped after A5 and before A6, before cache_initialize. The exact kprintf branch and instruction were not measured. GIC order before unmask was E4 RPR 0xF0, E5 HPPIR 0x11, E6 0xFFFFFFFF, E7 1, then 97, 98, 99, 9F and 9C. D8 stayed 0xB10C0000 with no faulting GCC read. Page debt stayed FA FSR 7 and FB FAR 0xC00F5000. The page route stays debt. Full note: data/probes/2026-12-20-mako-run73-cache-initialize-entry-and-stop-after-a5-probe.md.

Run 74 (2026-12-20) prepared a kprintf split and built the image, then stopped before boot because the phone did not answer. The source read through the door shows that ARM pe_kprintf.c declares and initializes kprintf_lock at lines 54 and 81, but kprintf at lines 111-131 calls _doprnt with no simple_lock take or spin. PE_init_platform(TRUE) resets PE_kputc to gPESocDispatch.uart_putc at pe_init.c:154 after PE_init_kprintf(FALSE), and mako_uart_putc at pe_apq8064_mako.c:257-264 waits up to 1,000,000 spins for TX_READY or TX_EMPTY. Run 74 added guarded markers A9 before the target kprintf, B8 for the kprintf lock word low byte (expected 0), a raw 40-character mako_uart_putc write with IRQ and FIQ masked, B7 after that raw test, and probe-gated kprintf markers B6 at entry, CF after va_start before _doprnt, and E0 after _doprnt returns before va_end. No marker after lock acquisition was added because no lock is taken. The kernel and image built on Debian 192.168.0.15: mach_kernel.sys 9,665,892 bytes sha256 91add39b4ef63c1b5170c424582cd642bb81ea51562f16e728462642c16f6847 and build/mako-boot-test.img 9,967,616 bytes sha256 7b000d24ac3ad9f7e18d850c96811f712f0150202a057682b0e8f067e8c9a808. The image cmdline has no -no-cache. The committed bootloader receipt artifacts/receipts/fastboot-status.json was untouched. new receipts boot-image-run74.json and prepared-not-booted-run74.json use new names. Phone preflight at 11:23:46.752Z, 11:23:56.944Z and 11:24:12.136Z showed adb List of devices attached with no device line and empty fastboot devices, so fastboot boot was not run and no capture or marker readback exists. Full note: data/probes/2026-12-20-mako-run74-kprintf-lock-and-raw-uart-split-prepared-not-booted.md.

Run 75 (2026-12-20) built the self-return watchdog and target pointer marker, then stopped before boot because the phone did not answer. The shim watchdog in shim/mako_boot.S changed from 0x00FFFFFF to 0x00320000, which is 100 s at 32768 Hz, just past the 90 s capture, so the hardware should reset the phone after the capture instead of holding it dark. Run 73 markers held to 89.97 s and no earlier boot showed the shorter window losing the capture, so the shorter window is used. The runner tools/run_probe.mjs now waits up to 300 s for Android to return on its own and writes artifacts/obs/run75-return.json with the device output and time. Source reading shows that ARM pe_kprintf.c has no simple_lock take in kprintf and that PE_init_platform(TRUE) at pe_init.c:154 sets PE_kputc to mako_uart_putc with its bounded 1,000,000 spin UART wait. Run 75 added mako_kprintf_target_byte() in pe_kprintf.c and marker BC in arm_init.c after B8, so the target pointer low byte can be read from the field beside A9, B8, raw 40-character UART test, B7, B6, CF and E0. Kernel mach_kernel.sys 9,666,008 bytes sha256 5258808aa206f4711fbe608052c595a19971f385d4190e5130d716e0105af75b and image build/mako-boot-test.img 9,967,616 bytes sha256 b5b12ac6049e125fc509e3b744945bc3b88376c79a56b8e28454c23d125b26f3 built on Debian 192.168.0.15. The trampoline sha256 e900138704a3345fb41e74277ae4081d3d3383165c99ca2af2852ea9ff48c2fa changed with the 100 s watchdog, and the cmdline has no -no-cache. Phone preflight at 11:32:42.167Z, 11:37:37.107Z, 11:37:47.302Z and 11:38:02.490Z showed adb List of devices attached with no device line and empty fastboot devices, so fastboot boot was not run and no capture or marker readback exists. The committed bootloader receipt artifacts/receipts/fastboot-status.json was untouched. new receipts boot-image-run75.json and prepared-not-booted-run75.json use new names. Full note: data/probes/2026-12-20-mako-run75-100s-watchdog-target-pointer-and-return-route-prepared-not-booted.md.

Run 76 (2026-12-20) audited the UART transmit path in source without a boot. mako_uart_putc in pe_apq8064_mako.c wrote MAKO_UART_TF directly with no NO_CHARS_FOR_TX step and no command-register TX_READY clear. its wait read SR offset 0x08 bits 2 and 3 (masks 0x0004 and 0x0008) with a 1,000,000 spin bound and never read ISR. mako_uart_init only mapped 0x16340000 and relied on the bootloader for 115200n8. the GSBI4 transmit clock and TX enable are in GCC, which gave FSR 5 on every fault-caught read in run 68. The run 66 record has no UART SR read: its UART offset 0x000 read (C4) was 0x00000000, and its offset 0x08 word was timer D0 0x00128358 (bit 2 = 0, bit 3 = 1). The section mapping at VA 0xF0200000 to PA 0x16300000 (descriptor A0 0x16300402) puts PA 0x16340000 at VA 0xF0240000. Run 76 added MAKO_UART_CR 0x0010U, MAKO_UART_NCF_TX 0x0040U and MAKO_UART_CR_CLEAR_TX_READY 0x00000300U, and mako_uart_putc now writes count 1 to NCF_TX, clears TX_READY in CR and then writes TF. Every run 75 marker and rule is unchanged. Built on Debian 192.168.0.15: mach_kernel.sys 9,666,008 bytes sha256 c28621df868475672affb2427b9059dfcd1dc3a9e094fb498be335a133130e68 and build/mako-boot-test.img 9,967,616 bytes sha256 0a547d65f5be81ac6efd0f21f157409abcc68ec798ecf163348c7e80d6c75c69, cmdline has no -no-cache. The committed bootloader receipt artifacts/receipts/fastboot-status.json was untouched. New receipt boot-image-run76.json uses a new name. The fix is unproven until a boot. Full note: data/probes/2026-12-20-mako-run76-uart-putc-source-audit-missing-no-chars-for-tx-and-minimal-fix.md.

Run 77 (2026-12-20) checked the phone and mapped the post-A5 XNU path in source. adb.exe devices -l and fastboot.exe devices were empty at 12:53:35Z and 12:53:36Z, so no boot ran. The sweep read arm_init.c lines 193-296, cache.s, vfp.s and the direct callees in PE_init_platform and machine_startup. All ten gPESocDispatch fields exist (board lines 1278-1287). cache_initialize at osfmk/arm/armv/cache.s:183-241 has no cache hook and enables I and D caches at lines 220-225 without a D-cache invalidate. init_vfp at vfp.s:43-57 sets CPACR but not FPEXC.EN. mako_gcc_probe paints D8 0xB10C0000 with no GCC read. The Apple xnu-2050.48.11 tree in sources is x86-only, so no Apple ARM line exists. No source fix was applied in run 77 and the run 76 kernel and image stay ready. Debian 192.168.0.15 was reached and read. Full note: data/probes/2026-12-20-mako-run77-post-a5-source-sweep-and-phone-absent-prepared-record.md.

Run 78 (2026-12-20) proved whether VFP or Advanced SIMD is used between marker A5 and marker 90 in source without a boot. adb.exe devices -l and fastboot.exe devices were empty at 13:00:39Z and 13:06:50Z, so no boot ran. The path arm_init.c:213-233 has no float or double code. CFLAGS_ARM at makedefs/MakeInc.def:378-380 includes -msoft-float and clang on Debian compiles float add to bl ___addsf3 and double mul to bl ___muldf3. llvm-objdump-19 on arm_init.o, cache.o, printf.o, pe_kprintf.o and pe_apq8064_mako.o shows 0 VFP or Advanced SIMD instructions. init_vfp at vfp.s:43-57 writes CPACR 0xf00000 to CP15 c1 c0 2 but is called at arm_init.c:272 after marker 90 and writes no FPEXC. No FPEXC.EN write exists before marker 90. Step 4 was not triggered, so no code changed and the run 76 kernel and image stay ready. Debian 192.168.0.15 was reached and read. Full note: data/probes/2026-12-20-mako-run78-vfp-proof-no-change-and-phone-absent-prepared-record.md.

Run 79 (2026-12-20) ran one boot and one 90 s capture after the phone answered adb at 20:39:45Z. shim/mako_boot.S already held watchdog 0x00320000, 100 s at 32768 Hz, so it was left unchanged. The Debian rebuild produced the same kernel and boot image digests as run 76. fastboot boot ran at 20:41:04.935Z, the first adb answer came at 20:43:00.951Z with a gap of 116.016 s against the 100 s watchdog, so the stated test answer is unknown, a person may have restarted it. The corrected decode reads A5 at 73.97 s, A9 at 74.50 s, B8 value 0, BC value 0xF7, then abort FA value 5 and FB value 0xF0240008 held to 89.97 s. B7, A6, A7, A8 and marker 90 were not reached. The note corrects the runs 67 to 78 return overclaim under clause 46. Full note: data/probes/2026-12-20-mako-run79-watchdog-reset-test-one-boot-capture-and-abort-decode.md.

Run 80 (2026-12-20) ran after the phone answered adb at 21:24:18Z. One kernel file changed, the Debian rebuild exited 0, and the rebuilt image is sha256 be3f78e4647462527d08b7602fd8926ee2b06b6eed8a845e23aa4edee9234bd3. A first fastboot boot at 21:25:36Z used the stale pre-run80 local image and was discarded. The rebuilt image booted at 21:31:02Z and one 90 s capture was decoded. Marker 70 reads L1 slot 0xF02 descriptor 0x16300402 after mako_map_device_sections, and the two source functions do not rewrite or clear that slot. The GCC offsets 0x2c60, 0x2c64 and 0x2ca0 all fault with full FSR word 0x00000005 and FAR equal VA at 0xF0102C60, 0xF0102C64 and 0xF0102CA0. Markers 71, 72, 73 and the late A5 to BC sequence were not reached because the capture ends at 9C at 89.97 s. The phone did not return to adb by 21:39:04Z and fastboot was empty, so no reset was observed and the reset answer is unknown. Full note: data/probes/2026-12-20-mako-run80-uart-section-l1-descriptor-and-gcc-clock-reads.md.

Run 81 (2026-12-20) started dark at 21:48Z, then the phone answered adb at 21:58:27Z after Ala restarted it by hand. One kernel change set changed pmap_map_device_section_attr to write the section descriptor, call clean_dcache_region on that word, run DSB and ISB, then call arm_tlb_flushID_SE for that virtual address, and added pmap_l1_table_base. Markers 60 to 64 read TTBCR 0x00000004, TTBR0 0x80C88018, TTBR1 0x80C88018, DACR 0x00000002 and L1 table base 0x80988000. The Debian rebuild built kernel mach_kernel.sys sha256 d06cf9817a23492ed2eb84bdc792a524d06dde4855cf2659d6de74e0fff9b86b and build/mako-boot-test.img sha256 38cee702e3bd81d8d890276f0872485251ce660153ede34353c241a5838eeb5f. One fastboot boot at 22:04:10Z and one 90 s capture were decoded. GCC offsets 0x2c60, 0x2c64 and 0x2ca0 all read result 0 with full FSR 0x0000000A and FAR equal to VA at 0xF0102C60, 0xF0102C64 and 0xF0102CA0. raw serial markers 71, 72 and 73 were reached with full FSR 0x0000000A and FAR/VA 0xF0240018. The phone had not returned by 22:08:51Z with fastboot empty, and the reset answer is unknown. Build logs /tmp/build-run81.log and /tmp/build-run81b.log were written to Debian temp paths during the build. both were copied through the door to data/run81/ and signed collision and breach rows are in logs/authority/2026-12-20-run81-temp-path-breach.jsonl. Full note: data/probes/2026-12-20-mako-run81-phone-dark-run-not-started.md./n/nRun 82 (2026-12-20) prepared one kernel change set in pe_apq8064_mako.c for the direct CP15 DFSR marker 0xE0, both L1 table reads 0xE1 0xE2 0xE3 0xE8, DACR 0xEB, domain bits 0xF1 and 0xF2, conditional fix marker 0xF4, and the three GCC clock reads. The HD2 Leo route uses ml_io_map to io_map with VM_WIMG_IO and locore identity sections, not pmap_map_device_section_attr. The civilians ticket string T-MAREN-0004@civilians was found in the door tickets register row of T-MAREN-0004.md and the contract read with it matched blake3:ac4a8497980eeeb4cd2729784f65b8a3853363dd39731a3986c92a2a97ec6c81. The Debian carrier answered. One rebuild exited 0 and built kernel mach_kernel.sys sha256 7356195ed7494ac0a71fd02474bea42ef4aec6b5fd18c5bb7ddf141b092a94bb and build/mako-boot-test.img sha256 537365894f318f934735b240a8f1a173b4a377071ff2f5c5a0c3ebcafb3ed3fc. the local image digest matched before any fastboot step. The phone stayed dark: adb devices had no device line and fastboot devices was empty from 23:14:10Z through 23:24:45Z. No fastboot boot, 90 s capture or decode ran, so no run 82 marker value was observed. Build log: data/run82/build-run82.log. Full note: data/probes/2026-12-20-mako-run82-l1-dfsr-clock-probe.md.

## Kernel board and sub-items

The mako board lives in `sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c` and `.h`, is listed in
`sources/xnu-hd2/xnu/pexpert/conf/files.arm`, and selects the Cortex-A9 / Qualcomm A9 path in
`sources/xnu-hd2/xnu/osfmk/arm/PlatformConfigs.h`. `tools/build_kernel.py` writes
`artifacts/receipts/kernel-build.json`. all board markers are present.

Values were checked against the public Linux mainline APQ8064 / Nexus 4 mako device tree, its
bindings, and the mainline `msm_serial` and Qualcomm timer code before use.

| Sub-item | State | Evidence or refusal |
|---|---|---|
| RAM map | evidence-present | `memory@80000000` reg `<0x80000000 0x80000000>` = one 2 GiB range. ramoops reserved at `0x88d00000` is noted in the board |
| timer/GIC | evidence-present | GIC `qcom,msm-qgic2` at `0x02000000` and `0x02002000` (size `0x1000` each). KPSS timer `0x0200a000` size `0x100`, `clock-frequency` 27 MHz, `cpu-offset` `0x80000`. GPT0 `0x0200a004` at 32768 Hz PPI2/IRQ 18, CPU0 DGT0 `0x0208a024` at 27 MHz / 4 = 6.75 MHz PPI3/IRQ 19. board uses DGT0 for timebase and compare |
| UART console | evidence-present | `gsbi4_serial` `serial@16340000` size `0x100`, GIC_SPI 152, `stdout-path = "serial2:115200n8"`. mainline UARTDM TX FIFO offset `0x70`, status `0x08`. board maps `0x16340000` and writes the bootloader-configured 115200n8 line |
| MDP panel | evidence-present | MDP4 `0x05100000` size `0xf0000` GIC_SPI 75, DSI0 `0x04700000` size `0x200`. LineageOS `lge-kernel-mako` cm-14.1 `mipi_lgit_video_wxga_pt.c` and `board-mako-display.c`: 768x1280, 24 bpp, 60 Hz, hbp 180, hfp 8, hpw 4, vbp 22, vfp 8, vpw 2, clk_rate 453770000 Hz, 4 DSI lanes, t_clk_post 0x22, t_clk_pre 0x36, esc_byte_ratio 6, bl_max 0x72, bl_min 0x02, fb_num 2, MDP_REV_44, mdp_max_clk 266667000, mdp_max_bw 3000000000, DSI reset PM8921 GPIO42. `framebuffer_init` remains a no-op because the MDP4/DSI init sequence is not implemented |
| touch | evidence-present | Synaptics S7020A ClearPad. LineageOS `lge-kernel-mako` cm-14.1 `board-mako-input.c` and `include/mach/irqs.h`: GSBI3 QUP I2C bus 3 at `0x16280000` size `0x1000` GIC_SPI 151, slave `0x20`, SDA GPIO8, SCL GPIO9, INT GPIO6, reset GPIO33, IRQ `MSM_GPIO_TO_INT(6)` = 294 (`NR_MSM_IRQS` 288 + 6), falling trigger, x_max 1535, y_max 2559. mainline `qcom-apq8064.dtsi` TLMM `0x00800000` size `0x1000` GIC_SPI 16 |
| SDCC | evidence-present | SDCC1 `mmc@12400000` size `0x2000`, GIC_SPI 104. BAM `0x12402000`, GIC_SPI 98. mako dts keeps `&sdcc1 status = "okay"`. board records the constants, with no clock or card-detect driver yet |

`build/kernelcache.mako` is not built. The door Debian route reached host
`192.168.0.15` (`/etc/hostname` = `cua-driver`, 11 bytes,
blake3:856e243f04196b711b820f185af958392194bcf1311d8e0d2245a296a56efad3. `/etc/os-release` =
Debian GNU/Linux 13 (trixie), 286 bytes,
blake3:d23b2bc9b14f1e18b5fa208ae2a145dfc7e09bacd1edb9063e6a6277eadc36d9). The early search showed no clang, ld64, ld.lld or cctools and only GNU ld ELF/PE emulations. This pass installed `clang-19`, `lld-19`, `llvm-19` and `llvm-19-tools` 1:19.1.7-3+b1 with `apt-get install -y --no-install-recommends`. `clang-19 -target armv7-apple-darwin -c -x c /dev/null` exits 0 and emits ARMv7 Mach-O. `ld64.lld --version` is Debian LLD 19.1.7, but `ld64.lld -arch armv7` refuses `missing or unsupported -arch armv7`. `-arch arm64` reaches `undefined symbol: _main`, so lld links arm64 Mach-O only. Debian apt has no cctools or ld64 package. the armv7 Mach-O linker is Apple cctools `ld64` from `tpoechtrager/cctools-port` (Linux x86_64, needs clang 10+, libdispatch/libblocksruntime, autoconf/automake/libtool). Debian's backup
`sources/xnu-hd2` is source only: `README.md` (1,512 bytes,
blake3:d3d17c4c84b7afb9357793db95f06c81d7f70cda811369790332362b80d8472f) says building
"requires an external Darwin/Mach-O ARM toolchain, generated XNU headers, and the matching
target configuration", and `SOURCE-AUDIT.md` (12,402 bytes,
blake3:2a804d9aa3f6f926868885a8f056c808b349b704121cc1a66d0ac36f53ce2533) says the generated
header tree is not included in the source archive. A content search on Debian for `LH467`,
`S7020`, `Synaptics`, `MDP4`, `mdp-panel` and `touch.*irq` found only HD2, QSD8250 and APQ8060
sources and the earlier MDP panel timings and touch bus/IRQ refusals no longer stand. both are now evidence-present with the values in the board. The receipt names this `kernel-generated-headers-absent` and records the Debian clang-19/lld-19 findings. Exact paths and command answers are in `data/probes/2026-12-18-mako-toolchain-panel-touch-recovery.md` (earlier pass in `data/probes/2026-12-17-mako-board-kernel-and-boot.md`).'s own probe note, so the MDP panel timings and touch bus/IRQ refusals
stand. The receipt names this `kernel-toolchain-absent` and records the Debian check. Exact paths
and command answers are in `data/probes/2026-12-17-mako-board-kernel-and-boot.md`.

## Userspace image

`images/` holds `iPhone4,1_6.1.3_10B329_Restore.ipsw`, 965,016,471 bytes. Its
`BuildManifest.plist` was read through the door: `ProductVersion` is `6.1.3`,
`ProductBuildVersion` is `10B329`, `SupportedProductTypes` is `["iPhone4,1"]`, both identities use
`DeviceClass` `n94ap` with Customer Erase and Customer Upgrade variants, and the archive carries
`kernelcache.release.n94` plus the restore OS and ramdisk entries. The kernelcache is IMG3-wrapped
(`3gmI`), and its first 256 KiB is not a raw Mach-O header. the manifest has no architecture key.
iPhone4,1 is the Apple A5, 32-bit ARMv7 Cortex-A9 class product, so its CPU class matches mako's
ARMv7-A Krait. it is not a native mako kernel. The earlier iPhone5,2 image is Apple A6 armv7s,
which is the wrong CPU class for mako. `tools/port.py` refuses that product as
`ipsw-not-armv7-ios6` and selects an iPhone4,1 image when present. Details are in
`artifacts/receipts/ipsw-status.json`.

## Phone recovery

The earlier `fastboot boot` of the 4096-byte shim entered a frozen boot screen and Ala restarted
the phone with a long press. This pass proved the recovery route on the real phone attached to
the Windows machine: `adb reboot bootloader` reached fastboot, `fastboot devices` answered
`01acf2a84f107762 fastboot`, `fastboot getvar all` answered `version-bootloader MAKOZ30f`,
`variant mako 8GB`, `unlocked yes`, `secure-boot yes`, `product mako` and the partition sizes,
and `fastboot reboot` returned the phone to Android 9 with `sys.boot_completed=1`. The door
`device` route and `tools/device.py status` now read the Windows adb server over the WSL gateway
and record serial `01acf2a84f107762`, model `Nexus 4`, codename `mako`. A safe boot test is:
recovery route confirmed first, then `fastboot boot` a built kernel or boot image, watch the
screen and USB for a timeout, and recover with `fastboot reboot` or `adb reboot`. No
`fastboot boot` was run this pass because no mako kernel exists. the phone is left on Android.

## The app

A window whose base is the settings app package signed delivery. The mutations are `script`,
`links` and `body`. the mutation record is digested inside the payload. the payload is signed with
the settings publisher key and served over TLS by `tools/serve_app.py` on
`https://127.0.0.1:5212`. Every file is digest-checked before it is sent.

```
python tools/build_package.py
python tools/serve_app.py --port 5212
python tools/gate.py
```

## Where the work is going

The kernel side has a verified APQ8064 board covering RAM, GIC, timer, UART, SDCC, MDP4 panel
timings and Synaptics touch bus/IRQ. The next kernel artifact is `build/kernelcache.mako` built
from that board. The exact missing pieces are the generated XNU header tree (absent from the
source-only xnu-hd2 archive. supplied by generating MIG and target headers from a full XNU tree
with the matching configuration) and an ARMv7 Mach-O linker (Debian clang-19 compiles armv7
Mach-O. cctools-port `ld64` supplies the linker that ld64.lld 19 cannot). The userspace stage has
read the iPhone4,1 6.1.3 restore manifest. No boot is claimed until a mako kernel exists. the
recovery route is proven. The evidence for the source base is in
`data/probes/2026-11-25-kernel-source-evidence.md`.

## Reading

- `AGENTS.md`, the project rules.
- `docs/STARTUP-BASELINE.md`, the pipeline this project was started with, and the family projects
 each part came from.
- `data/probes/`, one file per measurement.
- `logs/authority/`, dated instructions and what was measured against them.
- `logs/dialogue/`, the spoken working sessions, transcribed.
- `ledger/ledger.jsonl`, every refused stage and every command that changed the phone.
