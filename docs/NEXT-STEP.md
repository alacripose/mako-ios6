# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9665376 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | gcc-section-translation-refused | Run 68: long watchdog 0x00FFFFFF kept. Page route unchanged and still debt: DFSR 7, DFAR 0xC00F5000. GCC mapped at 0xF0100000 with 0x00900402 (A2) and at 0xF0500000 with 0x00900406 (CE); both descriptors printed before four abort-caught reads. GCC offsets 0x000 and 0x2FC0 at both attributes all raised Data Abort FSR 5 (0xBAD00005). D8 marked blocked 0xB10C0000 at 77.33-89.97 s. Timer offset 0x08 D0 0x00128B1E; GIC D7 1. Timebase DA and DD not reached; boot stopped after D8 before timebase entry. |

## What has to be supplied

- **boot** — Run 68: long watchdog 0x00FFFFFF kept. Page route unchanged and still debt: DFSR 7, DFAR 0xC00F5000. GCC mapped at 0xF0100000 with 0x00900402 (A2) and at 0xF0500000 with 0x00900406 (CE); both descriptors printed before four abort-caught reads. GCC offsets 0x000 and 0x2FC0 at both attributes all raised Data Abort FSR 5 (0xBAD00005). D8 marked blocked 0xB10C0000 at 77.33-89.97 s. Timer offset 0x08 D0 0x00128B1E; GIC D7 1. Timebase DA and DD not reached; boot stopped after D8 before timebase entry.
