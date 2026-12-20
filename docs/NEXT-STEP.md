# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9658832 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | timer-disabled-mapped-timer-read-hang | Run 48 and run 49 measured the timer clock path and the plain S=0 AP=PRW map. Run 48 had a shim r4 clobber bug; run 49 fixed it. Run 49 MMU-off grids: GPT_COUNT 0x00000000 (E0), GPT_ENABLE 0x00000000 (E1), SPSS_TIMER_STATUS 0x01000000 (E2), DGT_CLK_CTL 0x00000003 (E3), DGT_ENABLE 0x00000000 (E4), DGT_COUNT 0x00000000 (E5); after hold GPT_COUNT 0x00000000 (E6), DGT_COUNT 0x00000000 (E7). Kernel: UART 0x00000000 (C4), type 0x00000000 (C8), VA 0xC00F5000 (C9), live PTE 0x0200A012 (D3: valid, AP=PRW, S=0), second UART 0x00000000 (D1). M36 held 34.87-46.07 s, no D2, dark 46.07 s. Both timer enables are 0; DGT clock divider is already 3. Android returned. |

## What has to be supplied

- **boot** — Run 48 and run 49 measured the timer clock path and the plain S=0 AP=PRW map. Run 48 had a shim r4 clobber bug; run 49 fixed it. Run 49 MMU-off grids: GPT_COUNT 0x00000000 (E0), GPT_ENABLE 0x00000000 (E1), SPSS_TIMER_STATUS 0x01000000 (E2), DGT_CLK_CTL 0x00000003 (E3), DGT_ENABLE 0x00000000 (E4), DGT_COUNT 0x00000000 (E5); after hold GPT_COUNT 0x00000000 (E6), DGT_COUNT 0x00000000 (E7). Kernel: UART 0x00000000 (C4), type 0x00000000 (C8), VA 0xC00F5000 (C9), live PTE 0x0200A012 (D3: valid, AP=PRW, S=0), second UART 0x00000000 (D1). M36 held 34.87-46.07 s, no D2, dark 46.07 s. Both timer enables are 0; DGT clock divider is already 3. Android returned.
