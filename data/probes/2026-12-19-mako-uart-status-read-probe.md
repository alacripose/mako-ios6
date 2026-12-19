# 2026-12-19 mako UART status-read probe

Ticket: T-MAKO-0002 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Source
- File: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 29610 bytes, sha256 4faf6713e4bdf87acc742200905fb9b8983e507a41a8df039524aa5d717813ea, blake3 cd72d27a858a52ee186187d7c02a3879e02645439ce8d235f386a6003e10f65e.
- M36 sits before the UART status read, and M37 sits after it. The read is mako_read32(mako_uart_base, MAKO_UART_SR) at offset 0x0008 on base 0x16340000.
- M34 still sits before the GIC_DIST_CTRL read at offset 0x000, and M35 sits after it.
- The M36 and M37 patterns are vertical 3 bands starting white and vertical 3 bands starting black on the phone.
- sources/ is gitignored. The kernel and boot image are the tracked build evidence.

## Code reading: mapping path
- ml_io_map calls io_map(phys, size, VM_WIMG_IO) in osfmk/arm/machine_routines.c.
- With kernel_map set, io_map uses kmem_alloc_pageable and pmap_map. That leads to pmap_enter and the generic pmap_enter_options, because mako is not BOARD_CONFIG_QSD8250_LEO.
- PTE attributes come from pmap_get_cache_attributes(pa). It returns 0 for a non-managed PA, so the mapping is strongly ordered device memory.
- The UART and the GIC distributor both use this path in PE_init_SocSupport and pe_arm_init_interrupts.
- This reading suggests the mapping path is shared. The next check is the VA and attributes that mako_gic_dist_base holds at the read.

## Build on Debian 192.168.0.15
- Tree: /home/alacrity/mako-toolchain/src/xnu-hd2/xnu.
- Command: make -j8 TARGET_CONFIGS with debug arm apq8064_mako, plus the existing toolchain variables and LD=/home/alacrity/mako-toolchain/bin/ld64-driver.
- make exited 0.
- mach_kernel.sys: 9658628 bytes, sha256 155e62622df98387d3de2cab9102eb723e5165e799b6624cc9f83c9e957856e0. Pulled to build/kernelcache.mako, blake3 1c258ecc182e4b955bd09f88b656b3232a3de2002b41aa28bf12eef5c54ee135.
- Boot image: tools/build_boot_image.py with shim/mako_boot.S produced build/mako-boot-test.img, 9963520 bytes, sha256 6e32190844ebc328c75ccdf52cef98af1bda985edceb42132d141819e88df1ed, blake3 df144a4dc1cc3203330c933cbbfe3b44c9fea05ba970fc6d3f323312bdeeb4cf.
- Receipt: artifacts/receipts/boot-image.json, blake3 e027dbe9da8a1faf29c495c90bf9ac39cc36ab7401c10821007da754055d02d0.

## Capture route
- Phone: Android, serial 01acf2a84f107762, adb state device, mako, Android 9, msm8960.
- Capture: debian-fleex webcam 192.168.0.38 at 720p 30 fps H.264 MP4 faststart from MJPEG.
- The door verified the capture before boot.

## Run 37 capture and marker sequence
- File: artifacts/obs/run37.mp4, 41335372 bytes, 75.0 s, sha256 8779b2d171334bda2cafa83c2a7bbdb50719f7704f5c803fb47f8cee8f06f3e3, blake3 688b5f1b4e1d168fee26e9bd82c8f468b3281815f0c9c59fa1db49ca0c1acb73.
- Preboot receipt: artifacts/obs/run37-preboot.json, blake3 3701b8f9371766463946a7a8efb5e2477098edf215eb3eba498b4a5c2c758c75.
- Run 37 frames were checked by text-only pixel sampling through door debian-run on the capture host 192.168.0.38. No local image read was used. This is the accepted path under the owner ruling of 2026-12-19 until the door can serve picture bytes.
- M0 solid white appeared at 47.0 s. M20 centre cross appeared near 63.5 s. M21 diagonal split appeared near 64.25 s.
- M36 appeared around 65.25 s. The rotated camera showed three horizontal bands, white then black then white. That is vertical 3 bands starting white on the phone.
- M37 appeared around 66.0 s. The rotated camera showed one white horizontal band in the middle, with black above and below. That is vertical 3 bands starting black on the phone.
- M34 held from 66.25 s to 66.75 s. The rotated camera showed two vertical white bars, white at both screen edges.
- The screen went dark at 67.0 s. Android returned and adb listed serial 01acf2a84f107762 in state device.
- M36 and M37 both appeared, so the UART status read at offset 0x0008 completed. A known-good mapped device read works.
- M35 never appeared, so the GIC_DIST_CTRL read at offset 0x000 still hung with MMU on.
- The fault is the GIC distributor mapping or its read path.

## Authority record
- logs/authority/2026-12-19-local-read-outside-door.jsonl, blake3 cefb4b6f22526f9b736bdb3a9439b0863b0ceac873c65f51d9412538c82f8277.
- logs/authority/2026-12-19-raw-image-read-outside-door.jsonl, blake3 7c01b56f34333f1ea9c50b1c129ecd0cb9cbf133214d7bbbb582099e92b7e4d9.
- Ticket for a door image-bytes verb: docs/tickets/2026-12-19-door-image-bytes.md.

## Gate result
- tools/gate.py ran through the door. It reported 12 checks and 0 refusals.
- The gate stdout digest is blake3:0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268.
- The gate receipt is artifacts/receipts/gate-run.json, blake3 9fe0133da0b1318dd64a73899cd79989b14fbb1630a908f8cc66e04368afc07f.

## Next step
- Check what VA and memory attributes mako_gic_dist_base holds at the read.
- Compare how the GIC distributor mapping and the UART mapping are built in the ARM pmap.
- Do not start a new boot run until the next probe image is built.
