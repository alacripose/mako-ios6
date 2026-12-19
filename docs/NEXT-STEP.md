# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9658728 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | gicc-page-read-hang | The door verified the run 41 capture before boot. The kernel showed M0, M20 and M21 and then M34. M34 sits before the GIC CPU interface read at 0x02002000 offset 0x000. M34 held from 33.90 s to 50.00 s and no grid appeared, so the CPU interface first word read hung with MMU on. The timer control read at 0x0200A000 and the distributor read at 0x02000000 were not reached. |

## What has to be supplied

- **boot** — The door verified the run 41 capture before boot. The kernel showed M0, M20 and M21 and then M34. M34 sits before the GIC CPU interface read at 0x02002000 offset 0x000. M34 held from 33.90 s to 50.00 s and no grid appeared, so the CPU interface first word read hung with MMU on. The timer control read at 0x0200A000 and the distributor read at 0x02000000 were not reached.
