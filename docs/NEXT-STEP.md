# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | blocked | kernel-not-built | xnu: ARMv7 sources with 14 board files (pe_apq8060.c, pe_apq8064_mako.c, pe_bcm2835.c, pe_bcm2836.c…); no mako kernelcache is built; xnu-hd2 is source only and its generated XNU headers are absent; Debian 192.168.0.15 has clang-19 and lld-19, but ld64.lld rejects -arch armv7 (cctools-port ld64 supplies the 32-bit ARMv7 Mach-O linker) |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | pending | boot-not-attempted | a boot needs the shim, the kernel and a system image first |

## What has to be supplied

- **kernel** — xnu: ARMv7 sources with 14 board files (pe_apq8060.c, pe_apq8064_mako.c, pe_bcm2835.c, pe_bcm2836.c…); no mako kernelcache is built; xnu-hd2 is source only and its generated XNU headers are absent; Debian 192.168.0.15 has clang-19 and lld-19, but ld64.lld rejects -arch armv7 (cctools-port ld64 supplies the 32-bit ARMv7 Mach-O linker)
- **boot** — a boot needs the shim, the kernel and a system image first

## Exact missing pieces in plain words

- Generated XNU headers: xnu-hd2 is source only; its MIG-generated mach headers and target-generated config headers are absent. A full matching XNU tree with mig from Apple cctools supplies them.
- ARMv7 Mach-O linker: Debian 192.168.0.15 has clang-19 and lld-19; clang-19 compiles armv7-apple-darwin Mach-O, but ld64.lld rejects -arch armv7. Apple cctools ld64 from tpoechtrager/cctools-port supplies the 32-bit ARMv7 Mach-O linker.
- Panel timings and touch bus/IRQ: recorded in sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.h from LineageOS lge-kernel-mako cm-14.1; framebuffer_init is still a no-op until the MDP4/DSI init sequence is written.
