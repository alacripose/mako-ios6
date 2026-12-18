# 2026-12-18 mako unique-marker GIC probe

Ticket: T-MAKO-0002 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Source
- File: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 28444 bytes, blake3 7ede3bcef78b6bc9a0e641473a682493fb5df4a66ccc6ca2d15dbcaa5c6bc284.
- The GIC path uses unique markers. M17 sits before ml_set_interrupts_enabled. M18 sits after it. M23 sits after the distributor map. M24 sits after the CPU map. M19 sits after the map check. M20 sits at distributor init start. M21 sits before the control read. M28 sits before the GIC_DIST_CTR read. M29 sits after that read. M30 sits at distributor init end. M26 sits after distributor init. M31 sits at CPU init start. M32 sits after the CPU_PRIMASK write. M33 sits after the CPU_CTRL write. M27 sits after CPU init. M25 sits at the end.
- pexpert/arm/common/pe_armsupport.c keeps markers M15, M16 and M22 unchanged.
- Marker patterns M28 to M33 are distinct from M0 to M27. M28 is horizontal 4 bands starting black. M29 is vertical 4 bands starting black. M30 is a 4x4 checkerboard starting black. M31 is an inverse 8x8 checker. M32 is horizontal 8 bands starting black. M33 is vertical 8 bands starting black.
- sources/ is gitignored. The kernel and boot image are the tracked build evidence.

## Build on Debian 192.168.0.15
- Tree: /home/alacrity/mako-toolchain/src/xnu-hd2/xnu.
- Command: make -j8 TARGET_CONFIGS=debug arm apq8064_mako XCRUN=/home/alacrity/mako-toolchain/bin/xcrun LD=/home/alacrity/mako-toolchain/bin/ld64-driver
- The first link attempt without the LD override failed in clang++-19 with: /usr/bin/ld: unrecognised emulation mode: llvm. The build with LD=/home/alacrity/mako-toolchain/bin/ld64-driver exited 0.
- mach_kernel.sys: 9658628 bytes, sha256 39f3e091e0a6f05df2616ca89ad1ede73d7b70061d7770b1e0bfb22d4e778b24. Pulled to build/kernelcache.mako, blake3 94cee7f2d4eb31ffeadb8147b878933d3f6a4f62ce2ecf2c59468eacbcd5cfa2.
- Boot image: tools/build_boot_image.py with shim/mako_boot.S produced build/mako-boot-test.img, 9963520 bytes, sha256 10232637c998fc231b83e3f5cbfe5458a152aa086d02d71c01f3a3656a0c4bf1, blake3 397039c420d8db206f61edc6dd630fd5021180493cf01a63290510b529484e4c.
- Layout: kernel_addr 0x80300000, kernel_phys 0x80301000, bootargs_phys 0x80c7f000, entry_phys 0x8041a8e0, top_of_kernel_data_phys 0x80c80000, mem_size 0x08000000.
- Receipt: artifacts/receipts/boot-image.json.

## Capture route
- Phone: Android, serial 01acf2a84f107762, adb state device, mako, Android 9, msm8960.
- The accepted fallback capture is the debian-fleex webcam at 720p 30 fps H.264 MP4 faststart from MJPEG input.
- The phone camera rule remains MP4 720p 60 fps H.264 faststart.
- The debian-fleex stay-awake receipts are artifacts/receipts/debian-fleex-stay-awake.json and artifacts/receipts/debian-fleex-stay-awake-root.json.

## Run 35 capture and marker sequence
- The door verified the capture before boot. The file is artifacts/obs/run35.mp4, 42546253 bytes, 75.0 s, sha256 86f8404460ad74dcf520dd59f54e52b6a6127645d332894bc271aa47b03fc202, blake3 3254ac18980fd9a913c25939c51288a0b3be2ec6b6924c43e5fb8663a0473240.
- The preboot receipt is artifacts/obs/run35-preboot.json. It shows the capture growing before reboot and before fastboot boot, with ffmpeg running.
- The contact sheets are artifacts/obs/run35-sheet-22-36.jpg and artifacts/obs/run35-sheet-36-48.jpg. The frames sit under artifacts/obs/run35-t*.jpg.
- The camera view is rotated. Phone portrait top is camera left. Phone bottom is camera right. Phone left is camera bottom. Phone right is camera top.
- From 22 s to 27 s the phone showed an Android game. At 28 s the screen went solid white for M0.
- From 29 s to 35 s the early markers appeared. From 36 s to 43 s the quadrant and pattern markers appeared.
- At 44 s the screen showed the M20 cross. At 45 s it showed the M21 diagonal split.
- From 45.5 s to 47.5 s the screen showed two vertical white bars in the camera. This is M28, horizontal 4 bands starting black on the phone.
- M29 never appeared. The screen went dark after 47.5 s and Android returned at 50 s.
- The last marker held was M28. The next marker M29 did not appear.
- The GIC_DIST_CTR read is at pe_apq8064_mako.c line 157, offset 0x004. The kernel hung at that read with MMU on.
- The phone returned to Android. adb serial 01acf2a84f107762 is in state device.

## Gate result
- tools/gate.py ran through the door. It reported 12 checks and 0 refusals.
- The gate stdout digest is blake3:0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268.
- The gate receipt is artifacts/receipts/gate-run.json.

## Next step
- Add markers around a read of GIC_DIST_CTRL at offset 0x000 and around the GIC_DIST_CTR read.
- If the control read completes, the fault is the GIC_DIST_CTR offset.
- If it also hangs, the fault is the distributor mapping, base or read path.
- Verify MAKO_GIC_DIST_BASE against the mako device tree and Android kernel.
- Do not start a new boot run until the probe image is built.
