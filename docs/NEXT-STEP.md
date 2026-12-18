# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9658628 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | mako-gic-read-block | next fault localized after M4: markers M13-M21 paint and the second UART map/read succeeds; the next GIC distributor/CPU register read with the kernel MMU on does not return and the last marker (M16) holds until the 20 s APCS watchdog reset. Last usable captures are run20-run22 (60 fps from OBS virtual camera, Ala iPhone camera view). Runs 23-31 ruled out NS-bit, TRE, shared-device PTE and L1 section experiments; marker M15/M16/M22 are also used in pexpert/arm/common/pe_armsupport.c, so collision is recorded in the probe note. Run33 was cut off at 5.5 s and run34 was black because the iPhone camera battery died. The final cleanup image was built through Debian but not booted because the camera is dead; camera must charge before the next 60 fps capture. XNU did not reach SpringBoard. |

## What has to be supplied

- **boot** — next fault localized after M4: markers M13-M21 paint and the second UART map/read succeeds; the next GIC distributor/CPU register read with the kernel MMU on does not return and the last marker (M16) holds until the 20 s APCS watchdog reset. Last usable captures are run20-run22 (60 fps from OBS virtual camera, Ala iPhone camera view). Runs 23-31 ruled out NS-bit, TRE, shared-device PTE and L1 section experiments; marker M15/M16/M22 are also used in pexpert/arm/common/pe_armsupport.c, so collision is recorded in the probe note. Run33 was cut off at 5.5 s and run34 was black because the iPhone camera battery died. The final cleanup image was built through Debian but not booted because the camera is dead; camera must charge before the next 60 fps capture. XNU did not reach SpringBoard.
