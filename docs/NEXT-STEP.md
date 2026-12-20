# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9658920 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | mapped-b1-timer8-read-hang-same-pte-attrs | Run 57 kept the run 56 maps and PTEs with pending labels and read in order UART offset 0 (D6), B=1 timer offset 0x08 word (D0), B=1 timer offset 0x0B byte (D1), plain timer offset 0x08 word (D4), plain timer offset 0x0B byte (D2), timer offset 0 (D5), GIC distributor offset 0 (D7), existing kernel GIC CPU page offset 0 (DA), GCC offset 0 (D8) last. E8 0xFFFFFFFF at 45.50 s, D6 0x00000000 at 46.00-46.10 s. EE 0xFFFFFFFF held 46.50-51.20 s, dark 51.20 s, D0 never appeared: B=1 timer offset 0x08 word read hung. Byte EF/D1, plain timer EA/D4, byte F8/D2, timer 0 E9/D5, GIC EC/D7, existing kernel GIC CPU page F9/DA and GCC ED/D8 not reached. Kernel already maps UART, GIC distributor and GIC CPU through ml_io_map; UART is not the only mapped device page. Android returned. |

## What has to be supplied

- **boot** — Run 57 kept the run 56 maps and PTEs with pending labels and read in order UART offset 0 (D6), B=1 timer offset 0x08 word (D0), B=1 timer offset 0x0B byte (D1), plain timer offset 0x08 word (D4), plain timer offset 0x0B byte (D2), timer offset 0 (D5), GIC distributor offset 0 (D7), existing kernel GIC CPU page offset 0 (DA), GCC offset 0 (D8) last. E8 0xFFFFFFFF at 45.50 s, D6 0x00000000 at 46.00-46.10 s. EE 0xFFFFFFFF held 46.50-51.20 s, dark 51.20 s, D0 never appeared: B=1 timer offset 0x08 word read hung. Byte EF/D1, plain timer EA/D4, byte F8/D2, timer 0 E9/D5, GIC EC/D7, existing kernel GIC CPU page F9/DA and GCC ED/D8 not reached. Kernel already maps UART, GIC distributor and GIC CPU through ml_io_map; UART is not the only mapped device page. Android returned.
