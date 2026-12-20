# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9658832 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | mapped-timer0-read-hang-same-pte-attrs | Run 54 kept the same maps and PTEs and painted a pending label before each read (E8 UART offset 0, E9 timer offset 0, EA plain timer offset 0x08, EB alias timer offset 0x08, EC GIC, ED GCC; value 0xFFFFFFFF). PTEs: UART 0x16340012 (A0), GIC 0x02000012 (A1), GCC 0x00900012 (A2), plain timer 0x0200A012 (D3), alias timer 0x0200A052 (A5) at VA 0xC00FB000 (A6). E8 0xFFFFFFFF at 42.07 s, D6 0x00000000 at 42.57 s. E9 0xFFFFFFFF held 43.07-48.80 s, dark 49.07 s, D5 never appeared: timer offset 0 hung. Plain timer offset 0x08 (EA/D4), alias timer offset 0x08 (EB/D9), GIC (EC/D7) and GCC (ED/D8) were not reached. Shim clocks ran again: F1 0x0000158F, F2 0x0022B335, F3 0x000078D4, F4 0x007293F9, F5 1, F6 1, F7 0x01000101. Android returned. |

## What has to be supplied

- **boot** — Run 54 kept the same maps and PTEs and painted a pending label before each read (E8 UART offset 0, E9 timer offset 0, EA plain timer offset 0x08, EB alias timer offset 0x08, EC GIC, ED GCC; value 0xFFFFFFFF). PTEs: UART 0x16340012 (A0), GIC 0x02000012 (A1), GCC 0x00900012 (A2), plain timer 0x0200A012 (D3), alias timer 0x0200A052 (A5) at VA 0xC00FB000 (A6). E8 0xFFFFFFFF at 42.07 s, D6 0x00000000 at 42.57 s. E9 0xFFFFFFFF held 43.07-48.80 s, dark 49.07 s, D5 never appeared: timer offset 0 hung. Plain timer offset 0x08 (EA/D4), alias timer offset 0x08 (EB/D9), GIC (EC/D7) and GCC (ED/D8) were not reached. Shim clocks ran again: F1 0x0000158F, F2 0x0022B335, F3 0x000078D4, F4 0x007293F9, F5 1, F6 1, F7 0x01000101. Android returned.
