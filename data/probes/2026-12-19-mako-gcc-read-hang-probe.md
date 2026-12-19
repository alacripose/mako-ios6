# 2026-12-19 mako GCC read hang probe

Ticket: T-MAKO-0002 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Source
- File: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 32424 bytes, sha256 36a948f47247877c5add192d52de8ddcc4dc509af97e8b6a580a163a84188b2b, blake3 861e09eda30ede40108b7e468fd4cfeaeca78a1a97d9ea322223f81b1186836b.
- Header: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.h, 7765 bytes, sha256 0b79bd33f5154f9a1d47e1b56f587923ff6ea4bbf517512300f819d09bc18848, blake3 036505ad29ebe049ea3dcbf3b5a319a57f4d556ce853e934a5645f00893d41e1.
- Order of the probe: M20, M21, UART map, map GCC at 0x00900000 size 16 KiB, M36, then the eleven GCC fabric clock and reset reads with grids 0xA7 to 0xB1. Then M37, the GIC CPU interface read at 0x02002000 offset 0x000 with grid 0xB2, then M34, the GICD_TYPER read at GIC base + 0x004, M35 and grid 0xB3. Then loop and let the watchdog reset the phone.
- The GCC reads planned before the boot: 0x2FC0 AFAB/SFAB halt state A; 0x2FC4 AFAB/SFAB halt state B; 0x2FCC CFPB halt state A; 0x2FD0 CFPB halt state B; 0x2FD4 CFPB halt state C; 0x2FD8 SFPB misc halt state; 0x3080 SC0_U branch enable vote; 0x2680 SFAB_CFPB_M_RESET; 0x26C0 SFAB_CFPB_S_RESET; 0x2780 SFAB_SFPB_M_RESET; 0x27A0 SFAB_SFPB_S_RESET. Bit 7 is the reset bit in the mainline reset map.
- sources/ is gitignored. The kernel and boot image are the tracked build evidence.

## Research on the GCC gate and reset
- The mako vendor kernel file arch/arm/mach-msm/clock-8960.c has no clock named for the GIC. Its fabric clocks afab_clk, sfab_clk, cfpb_clk and sfpb_clk are RPM clocks (DEFINE_CLK_RPM with APPS_FABRIC, SYSTEM_FABRIC, CFPB and SFPB), not GCC registers.
- The mainline drivers/clk/qcom/gcc-msm8960.c clock and reset tables have no GIC-named clock or reset either.
- So no dedicated GCC GIC gate or reset register was found. The probe targets the closest GCC registers on the distributor access path instead: the fabric halt-state registers, the SC0_U branch enable vote register and the SFAB_CFPB and SFAB_SFPB bridge reset registers.

## Build on Debian 192.168.0.15
- Tree: /home/alacrity/mako-toolchain/src/xnu-hd2/xnu.
- Command: make -j8 TARGET_CONFIGS with debug arm apq8064_mako, plus the existing toolchain variables and LD=/home/alacrity/mako-toolchain/bin/ld64-driver.
- The first build failed with an unterminated comment in the new header block. The comment close was added, the source was uploaded again and make exited 0.
- mach_kernel.sys: 9658728 bytes, sha256 641ed1de2e1fbb97ed42e657dfa932ce007bc4e5e802db6c852ef8c95009787b. Pulled to build/kernelcache.mako, blake3 2dade8547c995b507a03bb858ece6b0d2a4f7bcbf4f0cd87224d4f8b0c6d93c2.
- Boot image: tools/build_boot_image.py with shim/mako_boot.S produced build/mako-boot-test.img, 9963520 bytes, sha256 899c06d7b8807753740ea38785a4348e973fe290ad2433374fc709510ac00960, blake3 248b37fa0413198c73ff795c51d89cc3d4d059f3fa012242b9aca2dca6467abb.
- Receipt: artifacts/receipts/boot-image.json, blake3 10aa900c8f28ee9d4aaba41906b71ffa6cea1712b41d2f84b9ee7214879f0867.

## Capture route
- Phone: Android, serial 01acf2a84f107762, adb state device, mako, Android 9, msm8960.
- Capture: debian-fleex webcam 192.168.0.38 at 720p 30 fps H.264 MP4 faststart from MJPEG.
- The door verified the capture before boot.

## Run 40 capture and marker sequence
- File: artifacts/obs/run40.mp4, 35724634 bytes, 75.0 s, sha256 71d7ecf16840b5666c09236a89d53ccb7fd39eeda8cd59fba923336bef3b59fd, blake3 8c153ed30836c17ad2e5f9abcbefb68d9314063179d09a65753da97a22b5450e.
- Preboot receipt: artifacts/obs/run40-preboot.json, blake3 5da31ece646cbc4ba3271496a351e88cadc870a289a6fc6b55574335db3b0fbf.
- Run 40 frames were checked by text-only pixel sampling through door debian-run on the capture host 192.168.0.38. No local image read was used. No frames or contact sheets were saved.
- M0 solid white appeared at 28.0 s. M20 centre cross was complete near 31.2 s. M21 diagonal split painting ran from 31.5 s to 31.9 s and was visible near 31.6 s.
- M36 painted from 31.9 s and was complete at 32.2 s. It held from 32.2 s to 48.0 s. The screen went dark at 48.1 s. Android returned and adb listed serial 01acf2a84f107762 in state device.
- M36 is vertical 3 bands starting white. In the rotated camera the middle two cell columns read 1 and 1 (black) and the other cells read about 59 to 135 (white) at 36.0 s and again at 47.9 s.
- No grid 0xA7 appeared. M37, M34, M35 and grid 0xB2 were not reached.

## What run 40 shows
- M36 sits before the first GCC read at 0x00900000 + 0x2FC0, and grid 0xA7 would have followed that read. M36 held for about 15.8 s and no grid appeared, so the first GCC read at 0x00902FC0 hung with MMU on.
- Run 39 showed the GIC distributor page at 0x02000000 hangs on offset 0x000 and offset 0x004. Run 40 shows the GCC page at 0x00900000 hangs on offset 0x2FC0 too. The UART page at 0x16340000 answers.
- The GIC CPU interface page at 0x02002000 was not read. The GCC read hung first, so run 40 does not tell whether the CPU interface page answers or hangs.
- The GCC clock and reset state was not measured because the first GCC read never returned.

## Not checked
- The GIC CPU interface page at 0x02002000 offset 0x000.
- The remaining ten GCC registers.
- The APQ8064 power-domain and clock state of the GCC and GIC pages.
- The S=1 shareable mapping. It was not built and not booted.

## Gate result
- tools/gate.py ran through the door. It reported 12 checks and 0 refusals.
- The gate stdout digest is blake3:0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268.
- The gate receipt is artifacts/receipts/gate-run.json, blake3 83229719fa455073262732e3e22be0ef09e87fe8e638f6d8302cceecbacc96dc.

## Next step
- Both the GIC distributor page at 0x02000000 and the GCC page at 0x00900000 hang while the UART page at 0x16340000 answers. Compare the CPU interface page at 0x02002000 and check what the working UART access has that the other two lack.
- Do not start a new boot run until the next probe image is built.
