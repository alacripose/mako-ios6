# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9659868 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | watchdog-after-gic-cpu-page-read | Run 63: UART control C4 0, section map C2 old L1 0, CA 0x02000406 at 46.80-46.90 s, CB VA 0xF0000000 at 47.37-47.40 s. GIC distributor control offset 0 through section A9 pending at 47.83-47.90 s, AA 0x00000001 at 48.37-48.40 s. GIC CPU offset 0 through section EA pending at 48.83-48.93 s, DC 0x00000001 at 49.37-49.43 s; no data abort fired, FA/FB absent. GIC CPU page B9 VA 0xC00F4000, BA L1 0x80CA8001, BD PTE 0x02002012. F9 pending at 51.40 s held to capture end 74.97 s, DA absent. Shim E0 at 37.07 s, 40 s watchdog deadline 77.07 s after 75.00 s capture, so dark not captured; Android returned. Run63 added the distributor control read, the abort catch around the section CPU read, and the Linux timer offset comparison. Page-based GIC CPU read hung. |

## What has to be supplied

- **boot** — Run 63: UART control C4 0, section map C2 old L1 0, CA 0x02000406 at 46.80-46.90 s, CB VA 0xF0000000 at 47.37-47.40 s. GIC distributor control offset 0 through section A9 pending at 47.83-47.90 s, AA 0x00000001 at 48.37-48.40 s. GIC CPU offset 0 through section EA pending at 48.83-48.93 s, DC 0x00000001 at 49.37-49.43 s; no data abort fired, FA/FB absent. GIC CPU page B9 VA 0xC00F4000, BA L1 0x80CA8001, BD PTE 0x02002012. F9 pending at 51.40 s held to capture end 74.97 s, DA absent. Shim E0 at 37.07 s, 40 s watchdog deadline 77.07 s after 75.00 s capture, so dark not captured; Android returned. Run63 added the distributor control read, the abort catch around the section CPU read, and the Linux timer offset comparison. Page-based GIC CPU read hung.
