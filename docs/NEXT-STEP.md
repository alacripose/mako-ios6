# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | blocked | kernel-not-built | xnu: ARMv7 sources with 14 board files (pe_apq8060.c, pe_apq8064_mako.c, pe_bcm2835.c, pe_bcm2836.c…); no mako kernelcache is built; Darwin/Mach-O ARM toolchain and generated headers absent on host and Debian 192.168.0.15 |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | pending | boot-not-attempted | a boot needs the shim, the kernel and a system image first |

## What has to be supplied

- **kernel** — xnu: ARMv7 sources with 14 board files (pe_apq8060.c, pe_apq8064_mako.c, pe_bcm2835.c, pe_bcm2836.c…); no mako kernelcache is built; Darwin/Mach-O ARM toolchain and generated headers absent on host and Debian 192.168.0.15
- **boot** — a boot needs the shim, the kernel and a system image first
