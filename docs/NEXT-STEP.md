# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9658832 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | mapped-timer8-read-hang-same-pte-attrs | Run 55 kept the same maps and PTEs with pending labels and added a third timer map with TEX=0 C=0 B=1 AP kept (attr 0x00000004, PTE 0x0200A016 at VA 0xC00FC000, page 0x0200A000). PTEs: UART 0x16340012 (A0), GIC 0x02000012 (A1), GCC 0x00900012 (A2), plain timer 0x0200A012 (D3), alias timer 0x0200A052 (A5) at VA 0xC00FB000 (A6), B=1 timer 0x0200A016 (A3) at VA 0xC00FC000 (A4). E8 0xFFFFFFFF at 39.57 s, D6 0x00000000 at 40.07 s. EA 0xFFFFFFFF held 40.57-45.80 s, dark 46.30 s, D4 never appeared: plain timer offset 0x08 hung. Alias (EB/D9), B=1 (EE/D0), timer 0 (E9/D5), GIC (EC/D7) and GCC (ED/D8) not reached. Shim clocks ran: F1 0x0000158E, F2 0x0022B2F4, F3 0x000078D2, F4 0x00729301, F5 1, F6 1, F7 0x01000101. Android returned. |

## What has to be supplied

- **boot** — Run 55 kept the same maps and PTEs with pending labels and added a third timer map with TEX=0 C=0 B=1 AP kept (attr 0x00000004, PTE 0x0200A016 at VA 0xC00FC000, page 0x0200A000). PTEs: UART 0x16340012 (A0), GIC 0x02000012 (A1), GCC 0x00900012 (A2), plain timer 0x0200A012 (D3), alias timer 0x0200A052 (A5) at VA 0xC00FB000 (A6), B=1 timer 0x0200A016 (A3) at VA 0xC00FC000 (A4). E8 0xFFFFFFFF at 39.57 s, D6 0x00000000 at 40.07 s. EA 0xFFFFFFFF held 40.57-45.80 s, dark 46.30 s, D4 never appeared: plain timer offset 0x08 hung. Alias (EB/D9), B=1 (EE/D0), timer 0 (E9/D5), GIC (EC/D7) and GCC (ED/D8) not reached. Shim clocks ran: F1 0x0000158E, F2 0x0022B2F4, F3 0x000078D2, F4 0x00729301, F5 1, F6 1, F7 0x01000101. Android returned.
