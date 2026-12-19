# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9658628 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | gic-dist-ctrl-read-hang | The door verified the run 36 capture before boot. The kernel reached marker M34 before the GIC_DIST_CTRL read at offset 0x000. Marker M35 did not appear, so the control read hung with MMU on. |

## What has to be supplied

- **boot** — The door verified the run 36 capture before boot. The kernel reached marker M34 before the GIC_DIST_CTRL read at offset 0x000. Marker M35 did not appear, so the control read hung with MMU on.

## Next localization probe

- Last marker: M34, horizontal 3 bands starting white on the phone.
- The rotated camera shows two vertical white bars from 56.0 s to 57.25 s. White touches both screen edges, and each band is one third of the screen.
- M35 did not appear, so the GIC_DIST_CTRL read at offset 0x000 hung with MMU on.
- The GIC_DIST_CTRL read is at pe_apq8064_mako.c line 158.
- The GIC_DIST_CTR offset is not the fault.
- MAKO_GIC_DIST_BASE 0x02000000 matches the Linux mainline qcom-apq8064.dtsi intc node. Its reg entries are <0x02000000 0x1000> and <0x02002000 0x1000>.
- Read a known-good mapped device register such as the UART status register between markers.
- Compare the GIC distributor mapping with the UART mapping in the ARM pmap and ml_io_map code.
- Check what VA and memory attributes mako_gic_dist_base holds at the read.
- Do not start a new boot run until the probe image is built.
