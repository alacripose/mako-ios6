# 2026-12-19 mako GICD_TYPER read hang probe

Ticket: T-MAKO-0002 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Source
- File: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 32056 bytes, sha256 7c4cbfc849fd9ef1743921f5392aa6c7aec143bb294bac15f8492489e88fcd41, blake3 88a2e5662bd4190a23402a2045c2054b3a2f7f339019688dfabae18a85ed9189.
- Header: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.h, 7765 bytes, sha256 0b79bd33f5154f9a1d47e1b56f587923ff6ea4bbf517512300f819d09bc18848, blake3 036505ad29ebe049ea3dcbf3b5a319a57f4d556ce853e934a5645f00893d41e1.
- Order of the probe: M20, M21, UART map. M34 sits before the GICD_TYPER read at GIC base + 0x004. M35 sits after it. If M35 appears, grid 0xA6 shows the TYPER value, then the kernel maps GCC at 0x00900000 size 16 KiB, shows M36, and reads the GCC registers with one grid per value (tags 0xA7 to 0xB1). It then loops and lets the watchdog reset the phone.
- The GCC reads planned before the boot: 0x2FC0 AFAB/SFAB halt state A; 0x2FC4 AFAB/SFAB halt state B; 0x2FCC CFPB halt state A; 0x2FD0 CFPB halt state B; 0x2FD4 CFPB halt state C; 0x2FD8 SFPB misc halt state; 0x3080 SC0_U branch enable vote; 0x2680 SFAB_CFPB_M_RESET; 0x26C0 SFAB_CFPB_S_RESET; 0x2780 SFAB_SFPB_M_RESET; 0x27A0 SFAB_SFPB_S_RESET. Bit 7 is the reset bit in the mainline reset map.
- sources/ is gitignored. The kernel and boot image are the tracked build evidence.

## Research on the GCC gate and reset
- The mako vendor kernel file arch/arm/mach-msm/clock-8960.c has no clock named for the GIC. Its fabric clocks afab_clk, sfab_clk, cfpb_clk and sfpb_clk are RPM clocks (DEFINE_CLK_RPM with APPS_FABRIC, SYSTEM_FABRIC, CFPB and SFPB), not GCC registers.
- The mainline drivers/clk/qcom/gcc-msm8960.c clock and reset tables have no GIC-named clock or reset either.
- So no dedicated GCC GIC gate or reset register was found. The probe targets the closest GCC registers on the distributor access path instead: the fabric halt-state registers, the SC0_U branch enable vote register and the SFAB_CFPB and SFAB_SFPB bridge reset registers.

## Build on Debian 192.168.0.15
- Tree: /home/alacrity/mako-toolchain/src/xnu-hd2/xnu.
- Command: make -j8 TARGET_CONFIGS with debug arm apq8064_mako, plus the existing toolchain variables and LD=/home/alacrity/mako-toolchain/bin/ld64-driver.
- make exited 0.
- mach_kernel.sys: 9658728 bytes, sha256 4181caa80257c02f6626f1aa285f05ccc53209888a692b379fb7d139001f481e. Pulled to build/kernelcache.mako, blake3 bba177a40b6000f1321b6aeb808d7e3616a1d210dbf42e1608de480498177abe.
- Boot image: tools/build_boot_image.py with shim/mako_boot.S produced build/mako-boot-test.img, 9963520 bytes, sha256 141e1173208c83751aa62b74c68bf0a70a8210aa3eae1fb3e5abf9d59ed3d3e4, blake3 e44db0bda51a6d6d5f2598fe8e41805e4f1dadd65d6e101618037788cd9901a4.
- Receipt: artifacts/receipts/boot-image.json, blake3 da1e2803f9d6571cc7136a2a4a6a22312dd3074a6f12886ab4d6d083724b7494.

## Capture route
- Phone: Android, serial 01acf2a84f107762, adb state device, mako, Android 9, msm8960.
- Capture: debian-fleex webcam 192.168.0.38 at 720p 30 fps H.264 MP4 faststart from MJPEG.
- The door verified the capture before boot.

## Run 39 capture and marker sequence
- File: artifacts/obs/run39.mp4, 43224160 bytes, 75.0 s, sha256 814f8d16083c7bb8657d186005c183ea1f42af8e2fae9921c5b224a40f29f114, blake3 828f026d61d7e011ecae0fd87a0eef58bc0bf9665b65f19dc00f7accb0f2343d.
- Preboot receipt: artifacts/obs/run39-preboot.json, blake3 72ece237381a8d54b30b0b8409c5f75c71d906347e2be70bb67a32e1b7aa7d6e.
- Run 39 frames were checked by text-only pixel sampling through door debian-run on the capture host 192.168.0.38. No local image read was used. No frames or contact sheets were saved in this run.
- M0 solid white appeared at 33.3 s. The screen paint tears during each marker: M20 centre cross was complete near 36.4 s. M21 diagonal split appeared near 36.6 s.
- M34 held from 37.4 s to 53.27 s. The screen went dark at 53.3 s. Android returned and adb listed serial 01acf2a84f107762 in state device.
- M35 did not appear. No bit grids appeared.

## What run 39 shows
- M34 sits before the GICD_TYPER read at offset 0x004, and M35 sits after it. M34 held for about 15.9 s and M35 was absent, so the GICD_TYPER read at offset 0x004 hung with MMU on.
- Run 38 showed mako_gic_dist_base held 0xc00f3000, the L2 entry at index 0xF3 was 0x02000012 and it points to physical 0x02000000. Run 38 also showed the GIC_DIST_CTRL read at offset 0x000 hung. Now a second register, GICD_TYPER at offset 0x004, hangs too. The translation is present, so the fault is the access path to the GIC distributor page, not one register.
- The GCC clock and reset state at the read was not measured in run 39. The GCC reads sit after M35 and M35 never appeared.

## Not checked
- The GCC fabric clock, branch vote and bridge reset register values at the read. The reads were never reached in this boot.
- The APQ8064 power-domain state of the GIC.
- The S=1 shareable mapping. It was not built and not booted, because the GCC state was not measured and the TYPER read hangs too.

## Gate result
- tools/gate.py ran through the door. It reported 12 checks and 0 refusals.
- The gate stdout digest is blake3:0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268.
- The gate receipt is artifacts/receipts/gate-run.json, blake3 25267a6f83fab318e2a0e7000468accd172d0e68d8e9f6ec841adf8eed0995f9.

## Next step
- Address the access path to the GIC page 0x02000000. The distributor page hangs on two different offsets while the translation is present.
- Read the GCC fabric clock and reset state before the GIC read in the next probe. The GCC page may be reachable even if the GIC page hangs.
- Do not start a new boot run until the next probe image is built.
