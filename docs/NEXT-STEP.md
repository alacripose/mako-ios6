# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9659016 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | single-timer-map-b1-byte0b-hang-prrr-zero | Run 59 kept UART control read first (C4 and E8/D6), then read PRRR (C5 0x00000000) and NMRR (C6 0x00000000) before any timer map. The timer page was mapped once only with TEX=0 C=0 B=1: C8 attr 4, C9 VA 0xC00F5000, D3/A3 PTE 0x0200A016, A4 VA 0xC00F5000. No plain or alias timer map existed. E8 0xFFFFFFFF at 35.90-36.00 s, D6 0x00000000 at 36.57-36.60 s. EF 0xFFFFFFFF held 42.40-46.83 s, dark 46.83 s, D1 never appeared: B=1 timer offset 0x0B byte read hung on the single map. Not reached: existing kernel GIC CPU page F9/DA, mapped timer offset 0x08 word EE/D0, timer offset 0 E9/D5, GIC distributor EC/D7, GCC ED/D8. Reading: aliasing is not required for the hang; PRRR and NMRR are zero so the descriptor TEX/C/B bits do not select distinct memory types on this boot. Android returned. |

## What has to be supplied

- **boot** — Run 59 kept UART control read first (C4 and E8/D6), then read PRRR (C5 0x00000000) and NMRR (C6 0x00000000) before any timer map. The timer page was mapped once only with TEX=0 C=0 B=1: C8 attr 4, C9 VA 0xC00F5000, D3/A3 PTE 0x0200A016, A4 VA 0xC00F5000. No plain or alias timer map existed. E8 0xFFFFFFFF at 35.90-36.00 s, D6 0x00000000 at 36.57-36.60 s. EF 0xFFFFFFFF held 42.40-46.83 s, dark 46.83 s, D1 never appeared: B=1 timer offset 0x0B byte read hung on the single map. Not reached: existing kernel GIC CPU page F9/DA, mapped timer offset 0x08 word EE/D0, timer offset 0 E9/D5, GIC distributor EC/D7, GCC ED/D8. Reading: aliasing is not required for the hang; PRRR and NMRR are zero so the descriptor TEX/C/B bits do not select distinct memory types on this boot. Android returned.
