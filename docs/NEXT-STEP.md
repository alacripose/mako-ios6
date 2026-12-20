# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9665376 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | post-9c-path-unproven | Run 70: long watchdog 0x00FFFFFF kept; page route debt DFSR 7 DFAR 0xC00F5000; post-map live L1 index 0xF01 = 0x00900402 and 0xF00 = 0x02000406; TTBCR 2, TTBR0/TTBR1 0x80C88018; GCC reads bypassed, D8 0xB10C0000; markers 9B,9A,DA,DD,97,98,99,9F,9C appeared; 9C held 78.07-89.97 s; 9E/9D not reached; no GCC Data Abort. |

## What has to be supplied

- **boot** — Run 70: long watchdog 0x00FFFFFF kept; page route debt DFSR 7 DFAR 0xC00F5000; post-map live L1 index 0xF01 = 0x00900402 and 0xF00 = 0x02000406; TTBCR 2, TTBR0/TTBR1 0x80C88018; GCC reads bypassed, D8 0xB10C0000; markers 9B,9A,DA,DD,97,98,99,9F,9C appeared; 9C held 78.07-89.97 s; 9E/9D not reached; no GCC Data Abort.
