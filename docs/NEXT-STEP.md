# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9659400 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | core-state-timer-read-hang | The door verified the run 46 capture before boot. The mapped UART control read gave 0x00000000 (grid C4). Core registers: SCTLR 0x00C55879 (CB), TTBCR 0x00000002 (CC), DACR 0x00000001 (CD), TTBR0 0x80C84018 (CE), TTBR1 0x80C84018 (CF), ACTLR 0x00000000 (D0). Device type 0x00000004 (C8), fresh VA 0xC00F5000 (C9), second UART control read 0x00000000 (D1). Then M36 held 50.17-59.53 s and grid D2 did not appear: the mapped timer read itself hung, not a core stop before it. Dark at 59.57 s was the watchdog reset. |

## What has to be supplied

- **boot** — The door verified the run 46 capture before boot. The mapped UART control read gave 0x00000000 (grid C4). Core registers: SCTLR 0x00C55879 (CB), TTBCR 0x00000002 (CC), DACR 0x00000001 (CD), TTBR0 0x80C84018 (CE), TTBR1 0x80C84018 (CF), ACTLR 0x00000000 (D0). Device type 0x00000004 (C8), fresh VA 0xC00F5000 (C9), second UART control read 0x00000000 (D1). Then M36 held 50.17-59.53 s and grid D2 did not appear: the mapped timer read itself hung, not a core stop before it. Dark at 59.57 s was the watchdog reset.
