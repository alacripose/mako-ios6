# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9665092 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | hang-after-gcc-section-read-pending | Run 67: shim watchdog raised to 0x00FFFFFF (about 512 s). Page route unchanged and still debt: DFSR 7, DFAR 0xC00F5000. Fallback sections installed with F8 MDP4 0x05100402 and F9 DSI0 0x04700402. Timer byte D1 0, timer count D0 0x0010A5AE, E9 last held 0x0010A5AE, D5 timer word offset 0x000 0. GIC D7 offset 0x000 1. ED pending 0xFFFFFFFF from 67.43-89.97 s; D8 never appeared and screen stayed lit; GCC offset 0x000 read hangs. D8, timebase DA and timebase DD not reached. |

## What has to be supplied

- **boot** — Run 67: shim watchdog raised to 0x00FFFFFF (about 512 s). Page route unchanged and still debt: DFSR 7, DFAR 0xC00F5000. Fallback sections installed with F8 MDP4 0x05100402 and F9 DSI0 0x04700402. Timer byte D1 0, timer count D0 0x0010A5AE, E9 last held 0x0010A5AE, D5 timer word offset 0x000 0. GIC D7 offset 0x000 1. ED pending 0xFFFFFFFF from 67.43-89.97 s; D8 never appeared and screen stayed lit; GCC offset 0x000 read hangs. D8, timebase DA and timebase DD not reached.
