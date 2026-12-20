# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9658832 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | mapped-gcc-read-hang-same-pte-attrs | Run 52 reordered the mapped reads with the same maps and PTEs. PTEs: UART 0x16340012 (A0), GIC 0x02000012 (A1), GCC 0x00900012 (A2), timer 0x0200A012 (D3), all low bits 0x012. UART offset 0 read D6 0x00000000 held from 40.50 s to dark at 48.43 s. GCC offset 0 read D8 did not appear, so GCC hung first. GIC distributor (D7), timer offset 0 (D5) and timer offset 0x08 (D4) were not reached. Shim clocks ran again: F1 0x00001594, F2 0x0022BB97, F3 0x000078E2, F4 0x0072A418, F5 1, F6 1, F7 0x01000101. Android returned. |

## What has to be supplied

- **boot** — Run 52 reordered the mapped reads with the same maps and PTEs. PTEs: UART 0x16340012 (A0), GIC 0x02000012 (A1), GCC 0x00900012 (A2), timer 0x0200A012 (D3), all low bits 0x012. UART offset 0 read D6 0x00000000 held from 40.50 s to dark at 48.43 s. GCC offset 0 read D8 did not appear, so GCC hung first. GIC distributor (D7), timer offset 0 (D5) and timer offset 0x08 (D4) were not reached. Shim clocks ran again: F1 0x00001594, F2 0x0022BB97, F3 0x000078E2, F4 0x0072A418, F5 1, F6 1, F7 0x01000101. Android returned.
