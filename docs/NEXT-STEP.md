# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9659232 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | existing-gic-cpu-page-hang-tre-clear | Run 60 read UART control first (C4 0x00000000, E8 0xFFFFFFFF, D6 0x00000000), then SCTLR 0x00C55879 and TRE bit 28 0x00000000, then PRRR 0x00000000 and NMRR 0x00000000. Run 59 single 4 KB timer map remained: C8 attr 4, C9 VA 0xC00F5000, D3/A3 PTE 0x0200A016, A4 VA 0xC00F5000; UART A0 0x16340012, GIC A1 0x02000012, GCC A2 0x00900012. F9 pending existing kernel GIC CPU page offset 0 read held 42.13-45.93 s, dark 45.93 s, DA never appeared: existing kernel GIC CPU page read through mako_gic_cpu_base hung. Not reached: 1 MB section map C2/CA/CB, section timer read EA/DC, B=1 byte EF/D1, mapped timer word EE/D0, timer 0 E9/D5, GIC EC/D7, GCC ED/D8. Reading: SCTLR TRE bit 28 is clear, so PRRR is not used and page bits are read directly; PRRR zero does not collapse maps. Hang is not limited to the timer page. Android returned. |

## What has to be supplied

- **boot** — Run 60 read UART control first (C4 0x00000000, E8 0xFFFFFFFF, D6 0x00000000), then SCTLR 0x00C55879 and TRE bit 28 0x00000000, then PRRR 0x00000000 and NMRR 0x00000000. Run 59 single 4 KB timer map remained: C8 attr 4, C9 VA 0xC00F5000, D3/A3 PTE 0x0200A016, A4 VA 0xC00F5000; UART A0 0x16340012, GIC A1 0x02000012, GCC A2 0x00900012. F9 pending existing kernel GIC CPU page offset 0 read held 42.13-45.93 s, dark 45.93 s, DA never appeared: existing kernel GIC CPU page read through mako_gic_cpu_base hung. Not reached: 1 MB section map C2/CA/CB, section timer read EA/DC, B=1 byte EF/D1, mapped timer word EE/D0, timer 0 E9/D5, GIC EC/D7, GCC ED/D8. Reading: SCTLR TRE bit 28 is clear, so PRRR is not used and page bits are read directly; PRRR zero does not collapse maps. Hang is not limited to the timer page. Android returned.
