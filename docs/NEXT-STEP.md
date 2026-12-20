# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9659868 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | watchdog-after-fresh-page-abort-probe | Run 64: section map C2 old L1 0, CA 0x02000406 at 35.47-35.53 s, CB VA 0xF0000000 at 35.97-36.00 s. Section control at VA 0xF0002000, PA 0x02002000 offset 0 EA pending at 36.40-36.47 s, DC 0x00000001 at 36.87-36.93 s. Fresh B=1 page D9 VA 0xC00F5000, DB L1 0x80CA8001, DD L2 descriptor 0x02002016; read F8 pending at 40.13-40.20 s, FA DFSR 0x00000007 at 40.60-40.70 s, FB FAR 0xC00F5000 at 41.00-41.17 s, FC 0x00000000 at 41.50-41.63 s. Fresh B=0 page CE VA 0xC00F6000, CF L1 0x80CA8001, C5 PTE 0x02002012; read D4 pending at 42.03-42.10 s, FA DFSR 0x00000007 at 42.53-42.60 s, FB FAR 0xC00F6000 at 43.03-43.10 s, D2 0x00000000 at 43.40-43.53 s. Both fresh pages abort; section answers 1; B=1 memory type did not answer. Dark 65.87-90.00 s, 39.97 s after E0 at 25.90 s, inside 90 s capture. Android returned. |

## What has to be supplied

- **boot** — Run 64: section map C2 old L1 0, CA 0x02000406 at 35.47-35.53 s, CB VA 0xF0000000 at 35.97-36.00 s. Section control at VA 0xF0002000, PA 0x02002000 offset 0 EA pending at 36.40-36.47 s, DC 0x00000001 at 36.87-36.93 s. Fresh B=1 page D9 VA 0xC00F5000, DB L1 0x80CA8001, DD L2 descriptor 0x02002016; read F8 pending at 40.13-40.20 s, FA DFSR 0x00000007 at 40.60-40.70 s, FB FAR 0xC00F5000 at 41.00-41.17 s, FC 0x00000000 at 41.50-41.63 s. Fresh B=0 page CE VA 0xC00F6000, CF L1 0x80CA8001, C5 PTE 0x02002012; read D4 pending at 42.03-42.10 s, FA DFSR 0x00000007 at 42.53-42.60 s, FB FAR 0xC00F6000 at 43.03-43.10 s, D2 0x00000000 at 43.40-43.53 s. Both fresh pages abort; section answers 1; B=1 memory type did not answer. Dark 65.87-90.00 s, 39.97 s after E0 at 25.90 s, inside 90 s capture. Android returned.
