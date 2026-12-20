# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9665376 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | post-d8-stop-before-timebase-entry | Run 69: long watchdog 0x00FFFFFF kept; page route debt DFSR 7 DFAR 0xC00F5000; table section VA 0xE0000000 -> PA 0x80C00000; live L1 alias 0xE0088000; index 0xF00 = 0x02000406 and index 0xF01 = 0 at 47-48 s before fallback GCC mapping; TTBCR 2, TTBR0/TTBR1 0x80C88018; four repeat GCC reads all 0xBAD00005; D8 0xB10C0000; marker 94 after probe; marker 96 after gic_dist_init held 79.27-89.97 s; 97-99, 9A, DA and DD not reached. |

## What has to be supplied

- **boot** — Run 69: long watchdog 0x00FFFFFF kept; page route debt DFSR 7 DFAR 0xC00F5000; table section VA 0xE0000000 -> PA 0x80C00000; live L1 alias 0xE0088000; index 0xF00 = 0x02000406 and index 0xF01 = 0 at 47-48 s before fallback GCC mapping; TTBCR 2, TTBR0/TTBR1 0x80C88018; four repeat GCC reads all 0xBAD00005; D8 0xB10C0000; marker 94 after probe; marker 96 after gic_dist_init held 79.27-89.97 s; 97-99, 9A, DA and DD not reached.
