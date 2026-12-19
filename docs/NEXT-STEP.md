# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9658912 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | gic-dist-ctrl-read-hang | The door verified the run 38 capture before boot. The kernel showed six 5x8 bit grids before marker M34. The grids gave these values at the read: mako_gic_dist_base 0xc00f3000; L1 entry from pmap_tte(kernel_pmap, 0xc00f3000) 0x80ca8001; L2 entry at index 0xF3 0x02000012; UART base 0xc0001000; UART L1 entry 0x80ca8001; UART L2 entry at index 0x01 0x16340012. Both L2 entries have the same attribute bits: strongly ordered, privileged read-write, global. Marker M34 held before the GIC_DIST_CTRL read at offset 0x000. Marker M35 did not appear, so the read still hangs with MMU on while the translation is present. |

## What has to be supplied

- **boot** — The door verified the run 38 capture before boot. The kernel showed six 5x8 bit grids before marker M34. The grids gave these values at the read: mako_gic_dist_base 0xc00f3000; L1 entry from pmap_tte(kernel_pmap, 0xc00f3000) 0x80ca8001; L2 entry at index 0xF3 0x02000012; UART base 0xc0001000; UART L1 entry 0x80ca8001; UART L2 entry at index 0x01 0x16340012. Both L2 entries have the same attribute bits: strongly ordered, privileged read-write, global. Marker M34 held before the GIC_DIST_CTRL read at offset 0x000. Marker M35 did not appear, so the read still hangs with MMU on while the translation is present.
