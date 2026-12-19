# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9658728 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | kernel-timer-read-hang-after-shim-answers | The door verified the run 43 capture before boot. In the shim, with the MMU off, the reads of UART 0x16340000, GCC 0x00900000, GIC distributor 0x02000000 and timer 0x0200A000 all returned. Grid C0 (UART) was caught mid-paint at 30.93 s. Grid C3 (timer) showed tag C3 and value 0x00000000 from 31.00 s to 31.60 s. Grids C1 and C2 each showed for less than one sampled frame and were not decoded. The unchanged kernel then started, showed M20, M21 and M36, and hung at the timer read with MMU on. M36 held from 34.80 s to 50.97 s. |

## What has to be supplied

- **boot** — The door verified the run 43 capture before boot. In the shim, with the MMU off, the reads of UART 0x16340000, GCC 0x00900000, GIC distributor 0x02000000 and timer 0x0200A000 all returned. Grid C0 (UART) was caught mid-paint at 30.93 s. Grid C3 (timer) showed tag C3 and value 0x00000000 from 31.00 s to 31.60 s. Grids C1 and C2 each showed for less than one sampled frame and were not decoded. The unchanged kernel then started, showed M20, M21 and M36, and hung at the timer read with MMU on. M36 held from 34.80 s to 50.97 s.
