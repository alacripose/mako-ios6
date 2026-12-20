# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9659152 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | early-mapped-timer8-read-hang-before-device-init | Run 58 kept the run 57 maps and PTEs. New mako_early_probe ran in mako_interrupt_init before mako_gic_dist_init: UART control read first (C4 and E8/D6), then plain timer map C8/C9/D3, then early mapped timer offset 0x08 word read (FC/DB) before any GIC, GCC, alias or B=1 map. E8 0xFFFFFFFF at 36.13 s, D6 0x00000000 at 36.60-36.70 s. FC 0xFFFFFFFF from 38.53 s held to dark at 47.13 s; DB never appeared, so the early mapped timer offset 0x08 read hung. Later reads not reached: B=1 timer byte 0x0B (EF/D1), existing kernel GIC CPU page 0 (F9/DA), B=1 timer word 0x08 (EE/D0), alias timer word 0x08 (EB/D9), plain timer word 0x08 (EA/D4), plain timer byte 0x0B (F8/D2), timer offset 0 (E9/D5), GIC distributor (EC/D7), GCC (ED/D8). Reading: cause is not later kernel device setup; records do not separate translation from first mapped timer access and do not prove prefetch or speculation. Android returned. |

## What has to be supplied

- **boot** — Run 58 kept the run 57 maps and PTEs. New mako_early_probe ran in mako_interrupt_init before mako_gic_dist_init: UART control read first (C4 and E8/D6), then plain timer map C8/C9/D3, then early mapped timer offset 0x08 word read (FC/DB) before any GIC, GCC, alias or B=1 map. E8 0xFFFFFFFF at 36.13 s, D6 0x00000000 at 36.60-36.70 s. FC 0xFFFFFFFF from 38.53 s held to dark at 47.13 s; DB never appeared, so the early mapped timer offset 0x08 read hung. Later reads not reached: B=1 timer byte 0x0B (EF/D1), existing kernel GIC CPU page 0 (F9/DA), B=1 timer word 0x08 (EE/D0), alias timer word 0x08 (EB/D9), plain timer word 0x08 (EA/D4), plain timer byte 0x0B (F8/D2), timer offset 0 (E9/D5), GIC distributor (EC/D7), GCC (ED/D8). Reading: cause is not later kernel device setup; records do not separate translation from first mapped timer access and do not prove prefetch or speculation. Android returned.
