# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9666008 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | post-a5-pre-cache-kprintf-unproven | Run 73: A3 early sanity at 35.90-36.03 s; 8C 76.87-77.27 s; 8D 77.30-77.77 s; 8E 77.87-78.23 s; A4 after MAKO_MARK(13) arm_init.c:197 78.33-78.70 s; A5 after PE_parse_boot_argn(-no-cache) arm_init.c:213 78.73-89.97 s (338 frames) last marker; A6 kprintf arm_init.c:220, A7 cache.s:183, A8 cache.s:213, 90 arm_init.c:224 absent. Source cache.s:183 EnterARM(cache_initialize) has no cache ops table and mako board has no platform cache hook. Stop between A5 and A6 before cache_initialize. GIC E4 RPR 0xF0, E5 HPPIR 0x11, E6 0xFFFFFFFF, E7 1 then 97/98/99; 9F/9C; D8=0xB10C0000 with no faulting GCC read; page debt FA FSR 7 FB FAR 0xC00F5000. |

## What has to be supplied

- **boot** — Run 73: A3 early sanity at 35.90-36.03 s; 8C 76.87-77.27 s; 8D 77.30-77.77 s; 8E 77.87-78.23 s; A4 after MAKO_MARK(13) arm_init.c:197 78.33-78.70 s; A5 after PE_parse_boot_argn(-no-cache) arm_init.c:213 78.73-89.97 s (338 frames) last marker; A6 kprintf arm_init.c:220, A7 cache.s:183, A8 cache.s:213, 90 arm_init.c:224 absent. Source cache.s:183 EnterARM(cache_initialize) has no cache ops table and mako board has no platform cache hook. Stop between A5 and A6 before cache_initialize. GIC E4 RPR 0xF0, E5 HPPIR 0x11, E6 0xFFFFFFFF, E7 1 then 97/98/99; 9F/9C; D8=0xB10C0000 with no faulting GCC read; page debt FA FSR 7 FB FAR 0xC00F5000.

Run 87 (2026-12-21, T-MAKO-0003) added docs/BOOT-PACKET.md for Ala: steps to boot build/mako-boot-test.img (sha256 50c5f08522f2686cc9623834c14f2d296a10d84c4ce97657d1251dbcd02cc57c) with fastboot boot, and markers 0x65, 0x66, 0x67 and 0x68 with what each proves. The last boot stop stays after FB 0xF0240008 in mako_raw_serial_test. The next read waits for the device: markers 0x65 to 0x68. Full note: data/probes/2026-12-21-mako-run87-boot-packet-and-next-blocker.md. No source change.
