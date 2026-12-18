# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9658628 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | gic-dist-ctr-read-hang | The door verified the run 35 capture before boot. The kernel reached marker M28 before the GIC_DIST_CTR read. Marker M29 did not appear, so the read at offset 0x004 hung with MMU on. |

## What has to be supplied

- **boot** — The door verified the run 35 capture before boot. The kernel reached marker M28 before the GIC_DIST_CTR read. Marker M29 did not appear, so the read at offset 0x004 hung with MMU on.

## Next localization probe

- Last marker: M28, horizontal 4 bands starting black on the phone.
- The rotated camera shows two vertical white bars from 45.5 s to 47.5 s.
- M29 did not appear, so the GIC_DIST_CTR read at offset 0x004 hung with MMU on.
- The GIC_DIST_CTR read is at pe_apq8064_mako.c line 157.
- Add markers around a read of GIC_DIST_CTRL at offset 0x000 and around the GIC_DIST_CTR read.
- If the control read completes, the fault is the GIC_DIST_CTR offset.
- If it also hangs, the fault is the distributor mapping, base or read path.
- Verify MAKO_GIC_DIST_BASE against the mako device tree and Android kernel.
- Do not start a new boot run until the probe image is built.
