# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9658832 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | mapped-timer-offset-hang-same-pte-attrs | Run 51 mapped GIC distributor and GCC with the same plain S=0 AP=PRW attr and read PTEs side by side: UART 0x16340012 (A0), GIC 0x02000012 (A1), GCC 0x00900012 (A2), timer 0x0200A012 (D3); all low 12 bits 0x012. Mapped UART read D6 0x00000000. Mapped timer GPT_COUNT at offset 0x08 hung: M36 held to dark 46.70 s, no D4. GCC (D8), GIC (D7) and timer offset 0 (D5) reads were not reached. Shim clocks still ran: F1 0x00001594, F2 0x0022BB87, F3 0x000078E3, F4 0x0072A46D, F5 1, F6 1, F7 0x01000101. Android returned. |

## What has to be supplied

- **boot** — Run 51 mapped GIC distributor and GCC with the same plain S=0 AP=PRW attr and read PTEs side by side: UART 0x16340012 (A0), GIC 0x02000012 (A1), GCC 0x00900012 (A2), timer 0x0200A012 (D3); all low 12 bits 0x012. Mapped UART read D6 0x00000000. Mapped timer GPT_COUNT at offset 0x08 hung: M36 held to dark 46.70 s, no D4. GCC (D8), GIC (D7) and timer offset 0 (D5) reads were not reached. Shim clocks still ran: F1 0x00001594, F2 0x0022BB87, F3 0x000078E3, F4 0x0072A46D, F5 1, F6 1, F7 0x01000101. Android returned.
