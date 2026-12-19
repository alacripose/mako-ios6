# 2026-12-19 mako GIC VA and attributes probe

Ticket: T-MAKO-0002 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Source
- File: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 32441 bytes, sha256 10b0dc66c5491c6739701abe21166975b6ef37b1e83a41a515d0a7b12ac9febc, blake3 1c1b6de48b0c48f10410ee5c24d275961ff1e3e7045a54641894d7fdccd84fec.
- Before M34 the kernel paints six 5x8 bit grids. Row 0 of each grid is the tag byte. Rows 1 to 4 are bits 31 to 0. A white cell is 1.
- Tag 0xA0: mako_gic_dist_base. Tag 0xA1: the L1 entry from pmap_tte(kernel_pmap, VA). Tag 0xA2: the L2 entry at index (VA>>12)&0xFF when the L1 entry is a coarse table.
- Tags 0xA3, 0xA4 and 0xA5: the same three values for the UART base.
- The L1 and L2 read uses pmap_tte and the gPhysBase and gVirtBase globals. It does not use struct pmap, which is not visible in pexpert.
- M34 still sits before the GIC_DIST_CTRL read at offset 0x000, and M35 still sits after it.
- sources/ is gitignored. The kernel and boot image are the tracked build evidence.

## Build on Debian 192.168.0.15
- Tree: /home/alacrity/mako-toolchain/src/xnu-hd2/xnu.
- Command: make -j8 TARGET_CONFIGS with debug arm apq8064_mako, plus the existing toolchain variables and LD=/home/alacrity/mako-toolchain/bin/ld64-driver.
- make exited 0.
- mach_kernel.sys: 9658912 bytes, sha256 7a36739fd032e8b32ac318af3582f1fe1d52dc39af07a5352522ad1030cf4915. Pulled to build/kernelcache.mako, blake3 abd289ad3ca64e117e8b906746a815f019efc5a941c60bb724e181272519fc3f.
- Boot image: tools/build_boot_image.py with shim/mako_boot.S produced build/mako-boot-test.img, 9963520 bytes, sha256 e5cef02491cdf9a5bbae309d5fb55dac256d3e4599853e44eae702aaac3e75b5, blake3 05b3642a3d044e1aa4ca28c2fcf25f4b55d180d1d6876b80dbeb01b2f0de0ce2.
- Receipt: artifacts/receipts/boot-image.json, blake3 82157b65f3484139ef647c1bf22442558029672c12056858e0a2769d8c0f98ce.

## Capture route
- Phone: Android, serial 01acf2a84f107762, adb state device, mako, Android 9, msm8960.
- Capture: debian-fleex webcam 192.168.0.38 at 720p 30 fps H.264 MP4 faststart from MJPEG.
- The door verified the capture before boot.

## Run 38 capture and marker sequence
- File: artifacts/obs/run38.mp4, 43325595 bytes, 75.0 s, sha256 aa869b2baf35c130015235704f3b0734d29a9302addfea12b9581b19de36248a, blake3 ad49dcf302eabc6e70243dde84b98e7a3863983326907cd697fee362eb1f2390.
- Preboot receipt: artifacts/obs/run38-preboot.json, blake3 4da2f855876294a6ac51c80ed35743d08cafab890ec6efb9b19e2d993dd2e960.
- Run 38 frames were checked by text-only pixel sampling through door debian-run on the capture host 192.168.0.38. No local image read was used. No frames or contact sheets were saved in this run.
- M0 solid white appeared at 27.75 s. M20 centre cross completed near 30.8 s. M21 diagonal split completed near 31.5 s.
- The camera showed the screen rotated 180 degrees from the run37 note: phone row 0 is at camera right and phone column 0 is at camera bottom. The decode was checked on the M20 centre cross and the M21 diagonal split.
- The six grids were sampled at 30 fps. Each grid was read at the last stable frame before the next grid started:
  - Tag 0xA0 at 32.0 s: value 0xc00f3000. That is mako_gic_dist_base at the read.
  - Tag 0xA1 at 32.6 s: value 0x80ca8001. That is the L1 entry from pmap_tte(kernel_pmap, 0xc00f3000). It is a coarse table at physical 0x80ca8000.
  - Tag 0xA2 at 33.2 s: value 0x02000012. That is the L2 entry at index 0xF3 of that table. The physical address bits are 0x02000, so the map target is 0x02000000, the GIC distributor base.
  - Tag 0xA3 at 33.85 s: value 0xc0001000. That is the UART base VA.
  - Tag 0xA4 at 34.5 s: value 0x80ca8001. That is the L1 entry for 0xc0001000, the same coarse table.
  - Tag 0xA5 at 35.1 s: value 0x16340012. That is the L2 entry at index 0x01 of that table. The map target is 0x16340000, the UART base.
- Attribute bits in 0x02000012 and 0x16340012: bits 1..0 = 10 small page; bit 2 B = 0; bit 3 C = 0; bits 8..6 TEX = 000; bits 5..4 AP = 01; bit 9 APX = 0; bit 10 S = 0; bit 11 nG = 0. Both entries have the same attributes: strongly ordered, privileged read-write, global.
- M34 held from 35.5 s to 47.5 s. The rotated camera showed two vertical white bars, white at both screen edges.
- M35 never appeared, so the GIC_DIST_CTRL read at offset 0x000 hung with MMU on.
- The screen went dark near 48.0 s. Android returned and adb listed serial 01acf2a84f107762 in state device.

## What run 38 shows
- At the read, mako_gic_dist_base held 0xc00f3000.
- pmap_tte(kernel_pmap, 0xc00f3000) returned 0x80ca8001. The L2 entry at index 0xF3 was 0x02000012. The translation is present and points to physical 0x02000000.
- The GIC PTE and the UART PTE have the same attribute bits. The UART read at 0xc0001000 offset 0x0008 returned in run37. The shared pmap path gave the same PTE shape for both mappings.
- The VA and the attributes do not look wrong. The read still hung while the translation is present. The next suspect is the GIC side: clock, power or reset state at the read, or the S=0 shareability of the mapping.

## Not checked
- The GIC clock, power and reset register state at the read.
- Whether S=0 shareability or strongly ordered memory changes the GIC read on this SoC.

## Gate result
- tools/gate.py ran through the door. It reported 12 checks and 0 refusals.
- The gate stdout digest is blake3:0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268.
- The gate receipt is artifacts/receipts/gate-run.json, blake3 9fe0133da0b1318dd64a73899cd79989b14fbb1630a908f8cc66e04368afc07f.

## Next step
- Check the GIC clock, power and reset state at the read.
- Test the effect of S=1 shareability on the GIC mapping.
- Do not start a new boot run until the next probe image is built.
