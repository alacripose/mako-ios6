# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9659460 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | watchdog-after-gic-cpu-page-read | Run 62: lean UART control C4 0 at 36.30-36.37 s; section map C2 old L1 0, CA descriptor 0x02000406 at 37.30-37.40 s, CB VA 0xF0000000; section offset 0x08 read EA pending then DC 0x0004765C at 38.87-38.93 s; GIC CPU B9 VA 0xC00F4000, BA L1 0x80CA8001, BD PTE 0x02002012 Strongly-ordered; F9 pending at 40.77-40.83 s and held until dark at 67.63 s; DA absent. Dark 67.63 s was 40.00 s after shim E0 at 27.63 s: APQ8064 APCS watchdog armed by shim at 0x0208a000 with timeout changed from 0x000a0000 (20 s) to 0x00140000 (40 s), no pet. GIC CPU page read hung. Not reached: EF/D1, EE/D0, E9/D5, EC/D7, ED/D8. |

## What has to be supplied

- **boot** — Run 62: lean UART control C4 0 at 36.30-36.37 s; section map C2 old L1 0, CA descriptor 0x02000406 at 37.30-37.40 s, CB VA 0xF0000000; section offset 0x08 read EA pending then DC 0x0004765C at 38.87-38.93 s; GIC CPU B9 VA 0xC00F4000, BA L1 0x80CA8001, BD PTE 0x02002012 Strongly-ordered; F9 pending at 40.77-40.83 s and held until dark at 67.63 s; DA absent. Dark 67.63 s was 40.00 s after shim E0 at 27.63 s: APQ8064 APCS watchdog armed by shim at 0x0208a000 with timeout changed from 0x000a0000 (20 s) to 0x00140000 (40 s), no pet. GIC CPU page read hung. Not reached: EF/D1, EE/D0, E9/D5, EC/D7, ED/D8.
