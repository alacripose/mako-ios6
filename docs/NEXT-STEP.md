# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9665092 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | watchdog-after-section-fallback-timer-read | Run 66: gPhysBase 0x80300000, gVirtBase 0x80000000, live L2 alias BF 0x809AC000. Table section 0xE0000000 to PA 0x80C00000 gave B1 0x80CAC001 and B2 0; after the page write D6 read 0x02002016 through that section. TTBCR 0x00000002, TTBR0/TTBR1 0x80C88018, live base 0x80C88000; page L1 index 0xC00, section L1 index 0xF00, page L2 index 0xF5, offset 0x3D4; DB working section slot 0x02000406 matched CA. Page descriptor 0x02002016, C6 0x809AC3D4, DCCMVAC then DSB/TLBIALL/ISB; BD pending, FA DFSR 0x00000007, FB DFAR 0xC00F5000, BE 0, CD 1. Section control DC 0x00000001. Fallback D4 1 mapped sections; D1 timer byte 0, D0 timer word 0x00128358; E9 pending then dark 70.03-90.00 s, 40.00 s after E0 at 30.07 s. Android returned as transport_id 32. |

## What has to be supplied

- **boot** — Run 66: gPhysBase 0x80300000, gVirtBase 0x80000000, live L2 alias BF 0x809AC000. Table section 0xE0000000 to PA 0x80C00000 gave B1 0x80CAC001 and B2 0; after the page write D6 read 0x02002016 through that section. TTBCR 0x00000002, TTBR0/TTBR1 0x80C88018, live base 0x80C88000; page L1 index 0xC00, section L1 index 0xF00, page L2 index 0xF5, offset 0x3D4; DB working section slot 0x02000406 matched CA. Page descriptor 0x02002016, C6 0x809AC3D4, DCCMVAC then DSB/TLBIALL/ISB; BD pending, FA DFSR 0x00000007, FB DFAR 0xC00F5000, BE 0, CD 1. Section control DC 0x00000001. Fallback D4 1 mapped sections; D1 timer byte 0, D0 timer word 0x00128358; E9 pending then dark 70.03-90.00 s, 40.00 s after E0 at 30.07 s. Android returned as transport_id 32.
