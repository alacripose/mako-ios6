# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9658628 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | gic-dist-ctrl-read-hang | The door verified the run 37 capture before boot. The kernel showed marker M36 before the UART status read and marker M37 after it. Marker M34 held before the GIC_DIST_CTRL read at offset 0x000. Marker M35 did not appear, so the control read still hangs with MMU on. The UART status read completed, so the fault is the GIC distributor mapping or its read path. |

## What has to be supplied

- **boot** — The door verified the run 37 capture before boot. The kernel showed marker M36 before the UART status read and marker M37 after it. Marker M34 held before the GIC_DIST_CTRL read at offset 0x000. Marker M35 did not appear, so the control read still hangs with MMU on. The UART status read completed, so the fault is the GIC distributor mapping or its read path.
