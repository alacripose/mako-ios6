# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9664728 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | watchdog-after-live-table-descriptor-abort-probe | Run 65: TTBCR 0x00000002, TTBR0 0x80C88018, TTBR1 0x80C88018, selected live base 0x80C88000. Live L1 word B3 0x80CAC001, live L2 base B4 0x80CAC000, old live L2 word B5 0. Replacement flag C1 0. Wrote page descriptor C7 0x02002016 and read it back BB 0x02002016 from the live L2 table. Ran DSB, TLBIALL, ISB, then BD pending at 41.30-41.37 s; page read still aborted FA DFSR 0x00000007 at 41.80-41.90 s, FB DFAR 0xC00F5000 at 42.33-42.37 s, BE 0 at 42.77-42.90 s. Section control at VA 0xF0002000 returned DC 0x00000001 at 45.60-45.70 s. Dark 66.57-90.00 s, 40.00 s after E0 at 26.57 s, inside 90 s capture. Android returned. |

## What has to be supplied

- **boot** — Run 65: TTBCR 0x00000002, TTBR0 0x80C88018, TTBR1 0x80C88018, selected live base 0x80C88000. Live L1 word B3 0x80CAC001, live L2 base B4 0x80CAC000, old live L2 word B5 0. Replacement flag C1 0. Wrote page descriptor C7 0x02002016 and read it back BB 0x02002016 from the live L2 table. Ran DSB, TLBIALL, ISB, then BD pending at 41.30-41.37 s; page read still aborted FA DFSR 0x00000007 at 41.80-41.90 s, FB DFAR 0xC00F5000 at 42.33-42.37 s, BE 0 at 42.77-42.90 s. Section control at VA 0xF0002000 returned DC 0x00000001 at 45.60-45.70 s. Dark 66.57-90.00 s, 40.00 s after E0 at 26.57 s, inside 90 s capture. Android returned.
