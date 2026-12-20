# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9665576 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | post-8c-path-unproven | Run 71: phone back in Android after Buffy restart; live L1 index 0xF01 = 0x00900402 immediately before one fault-caught GCC read; that read at VA 0xF0100000 offset 0x000 raised FSR 5 with FAR 0xF0100000; E2 value 0, E3 abort 1, D8 0xB10C0000; GIC RPR 0xF0 (E4), HPPIR 0x11 (E5), ICENABLER disable E6 0xFFFFFFFF, handler E7 1 before 97/98/99; 9F then 9C 74.93-75.33 s; 8C on XNU path after interrupt_init returned held 75.40-89.97 s as last marker; page debt DFSR 7 DFAR 0xC00F5000. |

## What has to be supplied

- **boot** — Run 71: phone back in Android after Buffy restart; live L1 index 0xF01 = 0x00900402 immediately before one fault-caught GCC read; that read at VA 0xF0100000 offset 0x000 raised FSR 5 with FAR 0xF0100000; E2 value 0, E3 abort 1, D8 0xB10C0000; GIC RPR 0xF0 (E4), HPPIR 0x11 (E5), ICENABLER disable E6 0xFFFFFFFF, handler E7 1 before 97/98/99; 9F then 9C 74.93-75.33 s; 8C on XNU path after interrupt_init returned held 75.40-89.97 s as last marker; page debt DFSR 7 DFAR 0xC00F5000.
