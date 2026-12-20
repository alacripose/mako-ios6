# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | refused | bootloader-not-in-fastboot | no fastboot device; boot the phone to the bootloader |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9665472 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | post-8e-path-unproven | Run 72: 8C after interrupt_init returned (pe_armsupport.c:58) 76.50-76.90 s, 8D after pe_arm_init_interrupts returned (pe_init.c:187) 76.97-77.40 s, 8E after PE_init_platform returned (arm_init.c:194) 77.50-89.97 s and last marker; 90 after cache_initialize returned (arm_init.c:214) absent; GIC E4 RPR 0xF0, E5 HPPIR 0x11, E6 0xFFFFFFFF, E7 1 then 97/98/99; 9F then 9C 76.07-76.47 s; GCC fault read removed and D8=0xB10C0000; page debt DFSR 7 DFAR 0xC00F5000. |

## What has to be supplied

- **bootloader** — no fastboot device; boot the phone to the bootloader
- **boot** — Run 72: 8C after interrupt_init returned (pe_armsupport.c:58) 76.50-76.90 s, 8D after pe_arm_init_interrupts returned (pe_init.c:187) 76.97-77.40 s, 8E after PE_init_platform returned (arm_init.c:194) 77.50-89.97 s and last marker; 90 after cache_initialize returned (arm_init.c:214) absent; GIC E4 RPR 0xF0, E5 HPPIR 0x11, E6 0xFFFFFFFF, E7 1 then 97/98/99; 9F then 9C 76.07-76.47 s; GCC fault read removed and D8=0xB10C0000; page debt DFSR 7 DFAR 0xC00F5000.
