# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9649888 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | boot-watchdog-reset | fastboot boot of build/mako-boot-test.img (kernel_addr 0x80208000, physBase 0x80218000, 20 s APCS watchdog) ran; USB disappeared, then adb mako reappeared at t=36 s and sys.boot_completed=1 at t=69 s; the watchdog reset proves the trampoline ran; XNU did not reach SpringBoard and the host could not observe the screen or UART, so MDP4/DSI panel init execution is unconfirmed |

## What has to be supplied

- **boot** — fastboot boot of build/mako-boot-test.img (kernel_addr 0x80208000, physBase 0x80218000, 20 s APCS watchdog) ran; USB disappeared, then adb mako reappeared at t=36 s and sys.boot_completed=1 at t=69 s; the watchdog reset proves the trampoline ran; XNU did not reach SpringBoard and the host could not observe the screen or UART, so MDP4/DSI panel init execution is unconfirmed
