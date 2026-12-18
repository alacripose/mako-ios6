# 2026-12-18 mako kernel build and boot test

## Build
- Host: Debian 192.168.0.15, /home/alacrity/mako-toolchain, via door debian-run/debian-write/debian-run.
- Board edit: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c now calls mako_framebuffer_init() in PE_init_SocSupport_stub after mako_uart_init().
- Rebuilt with make -j8 TARGET_CONFIGS="debug arm apq8064_mako" and the toolchain overrides recorded in xnu-make22.log.
- make_exit=0; mach_kernel.sys is 9,649,888 bytes; sha256 f936d9d22bb6d4902b73f00409ae6b9a5c6ebaef6ed1a7158051dbf870db653d.
- Pulled to build/kernelcache.mako through the door; blake3 d797caec9b125c11acb1d176ad464fe597251bb2f62fcd5f9a3fe08c083cf513.
- Mach-O armv7 executable; base 0x80001000; __TEXT vmsize 0x65d000; __DATA vmsize 0x72000; __KLD 0x2000; __LINKEDIT ends 0x8097c000; __start at 0x8011a8e0.

## Boot image
- Builder: tools/build_boot_image.py runs on Debian, parses Mach-O segments and __start, assembles shim/mako_boot.S with arm-linux-gnueabihf-as/ld/objcopy, and writes an ANDROID! boot image.
- Layout v2: kernel_addr 0x80208000 (first System RAM bank starts 0x80200000); trampoline at 0x80208000; Mach-O image physical base 0x80218000; virtual base 0x80001000; entry physical 0x803318e0; bootargs physical 0x80b93000; topOfKernelData 0x80b94000; memSize 0x08000000; tags_addr 0x80200100; page_size 2048.
- Trampoline arms APCS watchdog at 0x0208a000 (RST 0x38, EN 0x40, BARK 0x4c, BITE 0x5c) with value 0x000a0000 (20 s at 32768 Hz), prints one bounded UARTDM message at 0x16340000, then sets r0=0x80b93000 and jumps to 0x803318e0.
- Image: build/mako-boot-test.img, 10,012,672 bytes, sha256 90bc4ea71ff4f041f9133a3f89fb0a04ce93896addde71b9715706147b501395, blake3 bdd0f1c921b8199e95b7629515bf8969c8cffbaeb3e45e3ffd944c04b4a6733e.
- Receipt: artifacts/receipts/boot-image.json.

## Boot test attempt 1 (failed, frozen)
- The first build of build/mako-boot-test.img with kernel_addr 0x80001000 returned OKAY, then the phone produced no adb or fastboot USB device for over two minutes.
- Fault: 0x80001000 is below the first System RAM bank 0x80200000 reported by /proc/iomem in data/probes/2026-11-26-mako-console-and-memory.md; the trampoline did not run and the watchdog was not armed.
- Recovery: Ala held the power button until the phone restarted; Android reached sys.boot_completed=1.

## Boot test attempt 2 (safe recovery)
- Phone was on Android, serial 01acf2a84f107762, sys.boot_completed=1 before the test.
- adb reboot bootloader; fastboot devices showed 01acf2a84f107762 fastboot after 11 s.
- fastboot boot build/mako-boot-test.img: Sending boot.img (9778 KB) OKAY; Booting OKAY; Finished 0.345 s.
- USB observation: t=1 s adb none and fastboot none; t=36 s adb mako device appeared; t=69 s sys.boot_completed=1.
- The phone returned to Android by itself, consistent with the 20 s watchdog reset. This proves the trampoline ran; it does not prove how far XNU progressed.
- Screen observation: the host could not see or capture the phone screen or UART during the boot test. Report on display content is therefore not available from this host.
- XNU did not reach SpringBoard. MDP4/DSI init is present and now called, but its execution on the phone is not confirmed.

## Final phone state
- adb devices -l: 01acf2a84f107762 device product:occam model:Nexus_4 device:mako.
- sys.boot_completed=1; fastboot devices empty.
- Receipt: artifacts/receipts/boot.json.

## Boot test attempt 3 with Ala watching the screen
- Phone was on Android, serial 01acf2a84f107762, sys.boot_completed=1 before the test.
- Ala answered Ready to the screen-watch question.
- adb reboot bootloader; fastboot devices showed 01acf2a84f107762 fastboot after 13 s.
- fastboot boot build/mako-boot-test.img (the pre-fix image, kernel_addr 0x80208000): Sending boot.img (9778 KB) OKAY [0.310s]; Booting OKAY [0.028s]; Finished. Total time: 0.347s.
- USB observation: adb mako device appeared at t=36 s; sys.boot_completed=1 at t=71 s.
- Ala was watching the screen. Her words, exactly: "it went to fastboot then rebooted". In her description, the screen showed fastboot, then the phone rebooted back to Android. She saw no other text, logo or change on the screen.
- This screen observation is Ala, not a machine capture.
- Ala then said: "I was in the middle of a match when it happened so kernel boot is not deconfirmed I just had to take my attention away at that exact moment". This means her screen report is not a continuous record and does not deconfirm that the kernel ran. It is also not proof that the screen stayed on fastboot without interruption.

## Layout fault found after attempt 3
- The XNU early startup in xnu/osfmk/arm/locore.s maps one 1MB section at a time. It writes the section descriptor from boot_args.physBase, and the section base ignores the low 20 bits. It then jumps to the linked virtual address by adding virtBase and subtracting physBase. This requires physBase and virtBase to have the same low 20 bits and the kernel image to sit at physBase plus the linked offset.
- The pre-fix image had linked base 0x80001000, virtBase 0x80001000 and physBase 0x80218000. XNU mapped VA 0x80001000 to physical 0x80201000, which is 0x17000 below the loaded kernel. The early MMU jump would then fetch the wrong physical instructions before display init.
- The new image fixes the layout: trampoline and header kernel_addr at 0x80300000; kernel physical base at 0x80301000; boot_args virtBase 0x80000000; boot_args physBase 0x80300000; boot_args Version 2; entry physical 0x8041a8e0; bootargs physical 0x80c7c000; topOfKernelData 0x80c80000. This makes the 1MB section map point at the loaded kernel.
- New image: build/mako-boot-test.img, 9,951,232 bytes, sha256 2a170cb79f6c648ba0066033b30cb60fe40ae078833f2df3e2ab07dd5d597310, blake3 8cdba7bf877d4e7af447ede6ccbda3614b33905f4ac068c43db57cf1451319c2. Receipt: artifacts/receipts/boot-image.json.
- The mako LK fastboot code loads the kernel image at header kernel_addr and jumps there; the trampoline arms the 20 s APCS watchdog before jumping to XNU entry.

## Boot test attempt 4 with fixed layout and Ala watching the screen
- Phone was on Android, serial 01acf2a84f107762, sys.boot_completed=1 before the test.
- Ala answered Ready to the screen-watch question.
- adb reboot bootloader; fastboot devices showed 01acf2a84f107762 fastboot after 14 s.
- fastboot boot build/mako-boot-test.img (fixed layout): Sending boot.img (9718 KB) OKAY [0.308s]; Booting OKAY [0.029s]; Finished. Total time: 0.358s.
- USB observation: t=1 s adb none and fastboot none; t=36 s adb mako device appeared; t=69 s sys.boot_completed=1.
- Ala watched the screen. Her words, exactly: "Showed the google logo and bootloader unlocked icon past fastboot, then rebooted to lineage". In her description, the screen left fastboot and showed the Google logo and bootloader unlocked icon, then the phone rebooted to Lineage. She reported no XNU text, no Apple logo and no panel-lit change.
- This screen observation is Ala, not a machine capture.

## What the observations mean
- With the pre-fix image, Ala said "it went to fastboot then rebooted". She then said: "I was in the middle of a match when it happened so kernel boot is not deconfirmed I just had to take my attention away at that exact moment". That earlier view is not a continuous screen record and does not deconfirm that the kernel ran.
- With the fixed layout, the screen left fastboot and showed the Google logo and bootloader unlocked icon, then rebooted to Lineage at about the 20 s watchdog time. This shows that the bootloader exited fastboot and handed control to the boot image; the watchdog reset proves the trampoline at 0x80300000 ran.
- The Google logo is the bootloader boot splash. Ala reported no XNU text, no Apple logo and no panel-lit change. This shows that the XNU display init produced no visible screen change; it does not prove that the code did not run, and it does not name the exact stopping point in XNU.
- The next check that would tell in plain words: capture the UARTDM console at 0x16340000 at 115200 baud during one boot. The trampoline prints "mako xnu boot: watchdog armed; jumping __start" before the jump, and XNU early puts print after that. The first missing line names the stopping point.

## Final marker boot test at 60 fps (run 7)
- Build after removing temporary checkpoints: kernel build/kernelcache.mako 9,654,440 bytes, sha256 ac125b02fc847dc4c584f958aa6286d02c62fae4e05e11d786acd1fd3b889339, blake3 9e5b551cb60952095e2fb190acf166a6523ad892381b543bd925c9b9cf80a57a; boot image build/mako-boot-test.img 9,959,424 bytes, sha256 fa378c015dbefc6836a6c2c87b92936d15a7ca7c23d0b09db809c8c5114f8df0, blake3 c48d0e132aabed3ea7c245e9c3ac80f5acb03aef2a14cc6c046cd06a1a93c4ed; trampoline 784 bytes, sha256 3040916e9405d0d99d71c62c231367556d8b76e6407849dbf9843b9a42f6e541.
- Fixes kept: early MMU identity-map of the executing section after the map loop, jump to virtual start_trampoline, restore TTB entry and TLB invalidate; Cortex-A9 c15 block excluded for BOARD_CONFIG_APQ8064_MAKO; temporary cp3-cp7 checkpoints removed and arm_init marker restored to M2.
- Capture: OBS virtual camera made by Ala iPhone camera, 60 fps, 16.7 ms per frame, 480x270, 27 s, foreground ffmpeg; output artifacts/obs/run7.mp4; frame evidence artifacts/obs/final-M*.jpg. The camera view is rotated: phone portrait top is camera left, phone bottom is camera right, phone left is camera bottom, phone right is camera top.
- fastboot boot OKAY: Sending boot.img (9726 KB) OKAY [0.312s]; Booting OKAY [0.030s]; Finished. Total time: 0.350s.
- 60 fps marker timeline: M0 all white at 2.267 s (101 clean frames); M1 phone top white = camera left white at 4.317 s (22 clean frames); M2 phone bottom white = camera right white at 5.100 s (8 clean frames, 0.133 s); M3 phone left white = camera bottom white at 5.683 s (13 clean frames); M4 phone right white = camera top white at 6.250 s, held 959 frames (15.983 s) until the 20 s APCS watchdog reset at 22.233 s.
- The 60 fps capture caught the brief M2 state that the 15 fps capture blurred. Torn transition rows before 2.267 s and between markers are MDP buffer repaint tears, not extra markers.
- Last marker shown: M4 at arm_vm_init.c:508, just before return. The kernel reached the end of arm_vm_init: early MMU, arm_init and arm_vm_init all ran.
- First fault after M4: the next code is the return from arm_vm_init to arm_init.c:176 and kernel_early_bootstrap() at arm_init.c:181. No later marker appears before the watchdog reset, so the next fault lies in that path; it is not localized further in this test.
- USB after reset: adb mako online 40 s after boot; sys.boot_completed=1 78 s after boot; final adb state=device, sys.boot_completed=1, fastboot empty.


## 2026-12-18 late: GIC read block localization

Controller page move: after the kernel grew, the old marker controller physical page 0x80c7ff00 overlapped the bootargs page. The controller moved to physical 0x882ff000, mapped at kernel VA 0x87fff000 (MAKO_MARKER_VA_DELTA unchanged). Markers returned in run20.

Runs after M4 (60 fps full mp4 in artifacts/obs/, frames extracted from each mp4):
- run20: control block at 0x882ff000; final diagonal split at M21/M22.
- run21: second UART map/read markers M15 then M16; final M16 at the TLB flush probe.
- run22: flush probe removed; GIC CPU read through the managed ML IO map; final M16, so the read does not return.
- run23: NS bit on managed L1 descriptors; final M16.
- run24: black capture because the Android screen was off; no useful frame.
- run25: wake screen; direct L1 section GIC read at 0xD2002000; final M16.
- run26: APCS read 0x0208a040 via section; final M16.
- run27: section map of ctrl RAM with TTBR0 0x020FF000; final M16.
- run28: SCTLR TRE bit cleared and shareable-device PTEs; final M16.
- run29: locore section flags 0x0000040E for ctrl RAM/GIC; final M16.
- run30 build failed; run30c succeeded (kernel sha256 4d858cd6b7254b3b38e99cfb2adcfc0b74a0ea576c88efba2a3b5892610bbff6, image f46b78ddee9a879c07025c05fbaf95b6740b16bd529daf838c0d8bf397aa6f5c).
- run31: L1 readback conditional block; final M16, but M16 also labels pe_armsupport.c M16, so the branch result is ambiguous; pe_armsupport.c calls MAKO_MARK(15), MAKO_MARK(16), MAKO_MARK(22) around gPESocDispatch.interrupt_init().
- run33: else branch marker changed to M19; iPhone camera battery died at 5.5 s, so only M0/M1 were captured.
- run34: iPhone camera battery dead; all frames black.

Localized next fault: after the second UART read (marker M16) the GIC distributor/CPU register read with the kernel MMU on does not return and the last marker holds until the 20 s APCS watchdog reset. A small APCS read at 0x0208a040 also hangs with MMU on, while UART reads return. Candidate fixes tested and ruled out (or not proven): bootargs overlap (fixed by moving the control page), shared-device PTE bits, L1 NS bit, TRE clear, L1 section mapping, and the readback block (ambiguous due to marker collision). The trap address may be the GIC/timer physical range or the IO PTE/TLB path; the next test must use unique markers (not M15/M16/M22) and a camera that is alive.

Marker patterns (distinct from M0-M4): M0 white; M1 top half white; M2 bottom half white; M3 left half white; M4 right half white; M5-M14 distinct portrait quadrant masks; M15 horizontal 4 bands; M16 vertical 4 bands; M17 4x4 checker; M18 border frame; M19 centre box; M20 centre cross; M21 diagonal split; M22 opposite diagonal split; M23 3x3 grid; M24 inverse 3x3; M25 horizontal 8 bands; M26 vertical 8 bands; M27 8x8 checker.

Cleanup: temporary diagnostic probes, the L1 section experiment lines, the TRE clear, the shareable-device PTE tweak and the M1-M12 marker skip were removed. Final cleanup image built through Debian: kernel sha256 ccec509bb84ed9244394779fc642fb36053c8dec85c9f5bc9fe9551cd448b1d7, image sha256 587c1d548dd0df1dcbab813c84369b0a569d5674d7ef2827491f9458dac94f34. It was not booted because the iPhone camera battery died; charge the camera before the next capture.

Ala quotes kept: "yes she's doing fantastic"; "make sure she keeps using the mp4 60fps method for capturing frames since the file size is basically nothing"; "you should be getting frames at at leas 16ms or 60fps your latest kernel launch was much faster than the previous ones"; screen report: "the changes you made in that latest run made the screen act very weird as if it had burn in artifacts or those photo wash effects and it was flickering but now that it's been back in android for a couple minutes its back to nromal"; capture note: "the capture is dark because my iphone I was using for the camera died". Watchdog is 20 s APCS at 0x0208a000; full 60 fps mp4 is kept without trimming and frames are extracted from the mp4.
