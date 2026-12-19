# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9658728 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | gcc-read-hang | The door verified the run 40 capture before boot. The kernel showed M0, M20, M21 and then M36. M36 sits before the first GCC read at 0x00900000 + 0x2FC0. M36 held from 32.2 s to 48.0 s and no grid appeared, so the first GCC read hung with MMU on. The GIC CPU interface read and the GICD_TYPER read were not reached. |

## What has to be supplied

- **boot** — The door verified the run 40 capture before boot. The kernel showed M0, M20, M21 and then M36. M36 sits before the first GCC read at 0x00900000 + 0x2FC0. M36 held from 32.2 s to 48.0 s and no grid appeared, so the first GCC read hung with MMU on. The GIC CPU interface read and the GICD_TYPER read were not reached.
