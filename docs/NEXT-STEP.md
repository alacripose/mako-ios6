# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9658832 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | timer-enabled-mapped-timer-read-still-hangs | Run 50 enabled GPT_ENABLE bit 0 and DGT_ENABLE bit 0 with the MMU off, then read status and counters twice. F1 GPT_COUNT 0x00001593, F2 DGT_COUNT 0x0022BA91, F3 GPT_COUNT 0x000078E1, F4 DGT_COUNT 0x0072A2A9, F5 GPT_ENABLE 0x00000001, F6 DGT_ENABLE 0x00000001, F7 SPSS_TIMER_STATUS 0x01000101. GPT delta 25422 counts is 0.7758 s at 32768 Hz; DGT delta 5240856 counts is 0.7764 s at 6.75 MHz. Both clocks run and the sleep clock route is present. Kernel C4 UART 0x00000000, C8 type 0x00000000, C9 VA 0xC00F5000, D3 PTE 0x0200A012, D1 UART 0x00000000, M36 to dark 47.90 s, no D2. The mapped timer read still hangs after enable. Android returned. |

## What has to be supplied

- **boot** — Run 50 enabled GPT_ENABLE bit 0 and DGT_ENABLE bit 0 with the MMU off, then read status and counters twice. F1 GPT_COUNT 0x00001593, F2 DGT_COUNT 0x0022BA91, F3 GPT_COUNT 0x000078E1, F4 DGT_COUNT 0x0072A2A9, F5 GPT_ENABLE 0x00000001, F6 DGT_ENABLE 0x00000001, F7 SPSS_TIMER_STATUS 0x01000101. GPT delta 25422 counts is 0.7758 s at 32768 Hz; DGT delta 5240856 counts is 0.7764 s at 6.75 MHz. Both clocks run and the sleep clock route is present. Kernel C4 UART 0x00000000, C8 type 0x00000000, C9 VA 0xC00F5000, D3 PTE 0x0200A012, D1 UART 0x00000000, M36 to dark 47.90 s, no D2. The mapped timer read still hangs after enable. Android returned.
