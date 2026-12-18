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
- fastboot boot build/mako-boot-test-v1 image with kernel_addr 0x80001000 returned OKAY, then the phone produced no adb or fastboot USB device for over two minutes.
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
