# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9658728 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | fresh-timer-va-read-hang | The door verified the run 44 capture before boot. In the kernel with the MMU on, grid C4 showed the UART page first word 0x00000000, so the mapped path worked. Grid C5 showed the kernel timer VA 0xC00F5000. Grid C6 showed the fresh ml_io_map VA 0xC00F6000. The read of the fresh VA at 0x0200A000 offset 0x000 hung: M36 held from 33.53 s to 46.50 s and grid C7 did not appear. |

## What has to be supplied

- **boot** — The door verified the run 44 capture before boot. In the kernel with the MMU on, grid C4 showed the UART page first word 0x00000000, so the mapped path worked. Grid C5 showed the kernel timer VA 0xC00F5000. Grid C6 showed the fresh ml_io_map VA 0xC00F6000. The read of the fresh VA at 0x0200A000 offset 0x000 hung: M36 held from 33.53 s to 46.50 s and grid C7 did not appear.
