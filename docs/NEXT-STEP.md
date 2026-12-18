# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9654440 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | boot-watchdog-reset | final marker boot captured at 60 fps from the OBS virtual camera (Ala iPhone camera view): fastboot boot OKAY; camera frames: M0 all white at 2.267 s; M1 left half white (phone top) at 4.317 s; M2 right half white (phone bottom) at 5.100 s for 8 clean frames (0.133 s); M3 bottom half white (phone left) at 5.683 s; M4 top half white (phone right) at 6.250 s, held 959 frames (15.983 s) until the 20 s APCS watchdog reset at 22.233 s; adb mako online 40 s after boot and sys.boot_completed=1 78 s after boot; M4 is the arm_vm_init exit marker, so the kernel got through the early MMU fix, arm_init and arm_vm_init; the next code after M4 is the return from arm_vm_init then kernel_early_bootstrap() at arm_init.c:181, with no further marker before reset; XNU did not reach SpringBoard |

## What has to be supplied

- **boot** — final marker boot captured at 60 fps from the OBS virtual camera (Ala iPhone camera view): fastboot boot OKAY; camera frames: M0 all white at 2.267 s; M1 left half white (phone top) at 4.317 s; M2 right half white (phone bottom) at 5.100 s for 8 clean frames (0.133 s); M3 bottom half white (phone left) at 5.683 s; M4 top half white (phone right) at 6.250 s, held 959 frames (15.983 s) until the 20 s APCS watchdog reset at 22.233 s; adb mako online 40 s after boot and sys.boot_completed=1 78 s after boot; M4 is the arm_vm_init exit marker, so the kernel got through the early MMU fix, arm_init and arm_vm_init; the next code after M4 is the return from arm_vm_init then kernel_early_bootstrap() at arm_init.c:181, with no further marker before reset; XNU did not reach SpringBoard
