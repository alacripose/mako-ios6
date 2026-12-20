# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9658832 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | shareable-timer-read-still-hangs | The door verified the run 47 capture before boot. The mapped UART control read gave 0x00000000 (C4). Device type 0x00000400 (C8), fresh VA 0xC00F5000 (C9), live L2 PTE 0x0200A412 (D3: valid, AP=PRW, S=1). Second UART control read 0x00000000 (D1). Then M36 held 38.20-51.10 s and grid D2 did not appear: the mapped timer read at the S=1 mapping hung. Dark at 51.13 s was the watchdog reset about 20 s after the shim start. The device tree record does not explain it: timer@200a000 has no disabled status, uses fixed 32768 Hz sleep_clk, and has no gate or power domain. |

## What has to be supplied

- **boot** — The door verified the run 47 capture before boot. The mapped UART control read gave 0x00000000 (C4). Device type 0x00000400 (C8), fresh VA 0xC00F5000 (C9), live L2 PTE 0x0200A412 (D3: valid, AP=PRW, S=1). Second UART control read 0x00000000 (D1). Then M36 held 38.20-51.10 s and grid D2 did not appear: the mapped timer read at the S=1 mapping hung. Dark at 51.13 s was the watchdog reset about 20 s after the shim start. The device tree record does not explain it: timer@200a000 has no disabled status, uses fixed 32768 Hz sleep_clk, and has no gate or power domain.
