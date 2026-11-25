# Kernel source evidence — what exists for 32-bit ARMv7, and what mako still needs

Date: 2026-11-25. Question: is there a kernel a Nexus 4 (mako, 32-bit ARMv7) can run with iOS 6
user space on top?

## Measured

| Tree | Where it came from | What it contains |
|---|---|---|
| `sources/xnu-xnu-2050.48.11` | `apple-oss-distributions/xnu`, tag `xnu-2050.48.11` | `osfmk/` has `i386`, `x86_64` and no `arm`; `pexpert/` has `i386` only; no `S5L8930`/`S5L8950` string. **x86-only.** |
| `sources/xnu-hd2` | `Garysss123/xnu-hd2`, the HTC HD2 port, based on `HTC-Leo-Revival-Project/xnu` `d5c85d9` | `osfmk/arm` present; `pexpert/arm/` carries 13 board files including `pe_apq8060.c` (Qualcomm APQ8060 / MSM8960 family) and the `QSD8250_LEO` board; IOKit ARM platform drivers under `iokit/Drivers/KernelBuiltIn/ARM/AppleARMPlatform/` |
| `apple-oss-distributions/xnu`, tag `xnu-8796.141.3` | GitHub API listing | `osfmk/arm` and `osfmk/arm64` present — the tree the iOS 16-on-Android projects use; needs a 64-bit CPU |

Two corrections this probe makes to an earlier claim:

1. Apple's published tree of the iOS 6 generation is x86-only, which is why the first reading was
   "no ARM source". That reading was about **Apple's tarballs**, not about the world.
2. A 32-bit ARMv7 XNU **does** exist as a fork with real board support: the HD2 port boots iOS 6.1.6
   and iOS 7.1.2 user space on a QSD8250 with touch and display. The Apple Wiki's statement that
   "the versions contained in iOS are not available" is true of Apple's site, and is what sends a
   reader to the fork instead of to a conclusion.

## What mako still needs

`pexpert/arm` in the HD2 tree has no mako board. A Nexus 4 port needs:

| Piece | HD2 analogue | mako hardware |
|---|---|---|
| board file | `pe_qsd8250_leo.c` | a new `pe_apq8064_mako.c`; `pe_apq8060.c` is the closest existing board, same Qualcomm platform family |
| timer / interrupt | `leo_qsd8250_timer.c` | APQ8064's Krait cores and GIC; `pe_apq8060.c` already drives MSM8960-family timers |
| RAM map | Leo handoff headers | mako's `boot.img` / device tree, read from the phone with `adb root` |
| display | MDP scanout rows | mako's MDP4 panel timings, from the Android kernel's panel driver |
| touch | Type2A path | mako's touch controller (synaptics/atmel per unit) |
| storage | SDCC | mako's eMMC (`/dev/block/by-name` lists 26 partitions) |
| boot chain | HSPL + UEFI (HtcLeoPkg) | `fastboot boot` from the unlocked bootloader, which this project already measured as `unlocked: yes` |

## Consequence for the stage table

`kernel` is **blocked**, not refused: the source base exists and a mako board file does not. The
next artifact is `build/kernelcache.mako`, and the work is a board port, not a hunt for sources.

## Sources

- `https://theapplewiki.com/wiki/Kernel` — "the versions contained in iOS are not available".
- `https://github.com/Garysss123/xnu-hd2` — the ARMv7 tree measured above.
- `https://github.com/HTC-Leo-Revival-Project/HtcLeoPkg` — the UEFI loader the HD2 chain uses.
- `https://www.reddit.com/r/hackintosh/comments/1x5mxi5/` — the owner's evidence that the port is
  real, with the HD2 running iOS 6.1.6.
