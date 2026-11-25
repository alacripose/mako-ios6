# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | refused | device-not-enumerated | adb lists no device: check the cable is a data cable, USB debugging is on, and the phone accepted this host's key |
| bootloader | refused | bootloader-not-in-fastboot | no fastboot device; the phone has to be booted to the bootloader |
| shim | refused | shim-source-absent | no loader source: an ARMv7 image that builds an Apple device tree for mako and jumps into XNU |
| kernel | refused | kernel-source-absent | iOS 6 generation XNU (xnu-2107.2.33, 32-bit ARMv7) is not vendored |
| userspace | refused | ipsw-absent | no iOS 6 system image in images/; the owner supplies one |
| boot | pending | boot-not-attempted | a boot needs the shim, the kernel and a system image first |

## What has to be supplied

- **device** — adb lists no device: check the cable is a data cable, USB debugging is on, and the phone accepted this host's key
- **bootloader** — no fastboot device; the phone has to be booted to the bootloader
- **shim** — no loader source: an ARMv7 image that builds an Apple device tree for mako and jumps into XNU
- **kernel** — iOS 6 generation XNU (xnu-2107.2.33, 32-bit ARMv7) is not vendored
- **userspace** — no iOS 6 system image in images/; the owner supplies one
- **boot** — a boot needs the shim, the kernel and a system image first
