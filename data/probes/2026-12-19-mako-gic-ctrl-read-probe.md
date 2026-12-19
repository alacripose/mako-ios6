# 2026-12-19 mako GIC control-read probe

Ticket: T-MAKO-0002 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Source
- File: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 29302 bytes, sha256 f6d7ac8a8f1aff5af30186dad4bc04eb1c3e0dc554bdf993450908ff30b41e69, blake3 6fc5bf104863de484eadca61a12fde8785c557f277f4263392e37a6b9997fc80.
- M34 sits before the GIC_DIST_CTRL read at offset 0x000 on line 158.
- M35 sits after that read.
- M28 and M29 stay around the GIC_DIST_CTR read at offset 0x004 on line 162.
- Marker patterns M34 to M37 are new. They are horizontal 3 bands starting white, horizontal 3 bands starting black, vertical 3 bands starting white and vertical 3 bands starting black.
- sources/ is gitignored. The kernel and boot image are the tracked build evidence.

## Base check
- MAKO_GIC_DIST_BASE is 0x02000000 and MAKO_GIC_CPU_BASE is 0x02002000.
- The Linux mainline arch/arm/boot/dts/qcom/qcom-apq8064.dtsi has intc: interrupt-controller@2000000 with compatible qcom,msm-qgic2.
- Its reg entries are <0x02000000 0x1000> and <0x02002000 0x1000>.
- URL: https://github.com/torvalds/linux/blob/master/arch/arm/boot/dts/qcom/qcom-apq8064.dtsi
- The base matches the mako device tree. The base is not the fault by this check.

## Build on Debian 192.168.0.15
- Tree: /home/alacrity/mako-toolchain/src/xnu-hd2/xnu.
- The edited board file was written to the tree with door debian-write. Its before digest was blake3:7ede3bcef78b6bc9a0e641473a682493fb5df4a66ccc6ca2d15dbcaa5c6bc284. Its after digest was blake3:6fc5bf104863de484eadca61a12fde8785c557f277f4263392e37a6b9997fc80.
- Command: make -j8 TARGET_CONFIGS="debug arm apq8064_mako" with the existing toolchain variables and LD=/home/alacrity/mako-toolchain/bin/ld64-driver.
- make exited 0.
- mach_kernel.sys: 9658628 bytes, sha256 b732c118a9ae4c6ce571db110f39adef410471dcf347d785b9b69c47ea56218c. Pulled to build/kernelcache.mako, blake3 ceb75664c025dae6e8a316d2ac08916d1f1f10f3814adbd116362f45047f9965.
- Boot image: tools/build_boot_image.py with shim/mako_boot.S produced build/mako-boot-test.img, 9963520 bytes, sha256 1aa38d557146c65c3f15377e7e5f4958d4f8fb45c633107765817f17be623b41, blake3 db3dc5684e22eaa7fb80a1467a0410eb9feeb54a70c23fce508af5084fe17f9d.
- Receipt: artifacts/receipts/boot-image.json, blake3 f6258a2e77c96c5a9926927f1c3a33795f02fb670e251c4b88330de31caae391.

## Capture route
- Phone: Android, serial 01acf2a84f107762, adb state device, mako, Android 9, msm8960.
- The accepted fallback capture is the debian-fleex webcam at 720p 30 fps H.264 MP4 faststart from MJPEG input.
- The phone camera rule remains MP4 720p 60 fps H.264 faststart.
- The run probe script retries an empty ssh answer in the capture check. A transient empty answer aborted the first attempt before boot.

## Run 36 capture and marker sequence
- The door verified the capture before boot. The file is artifacts/obs/run36.mp4, 44225953 bytes, 75.0 s, sha256 8b5046140349422794be8aee02b2d163c2020e7de52ee4560530ffb337047301, blake3 2bc63254e1cef60e6bab74828fc1db64ff26ad0743075ff021a5aaae2f1ffcc4.
- The preboot receipt is artifacts/obs/run36-preboot.json, blake3 bd5a331925f727c33108167aa4695e9ce956489eb1d2ce19b035997cfd551d1a.
- The phone started in Android. The kernel showed M0 solid white at 38.0 s.
- M20 centre cross appeared at 54.75 s. M21 diagonal split appeared at 55.25 s.
- M34 appeared at 56.0 s and held to 57.25 s. The rotated camera showed two vertical white bars.
- A column brightness profile at 56.5 s found white 288 to 502, black 503 to 700 and white 701 to 892. The solid white M0 frame at 38.0 s put the screen span near 288 to 892.
- The last frame has three bands of about one third each, with white at both screen edges. So the last marker is M34, not M28. Run 35 M28 showed four bands across the screen span.
- M35 never appeared. The screen went dark after 57.5 s. Android returned and adb listed serial 01acf2a84f107762 in state device.
- The GIC_DIST_CTRL read at offset 0x000 hung with MMU on. The GIC_DIST_CTR offset is not the fault. The fault is the distributor mapping, base or read path.

## Gate result
- tools/gate.py ran through the door. It reported 12 checks and 0 refusals.
- The gate stdout digest is blake3:0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268.
- The gate receipt is artifacts/receipts/gate-run.json, blake3 6c3be663bbd807b4f7c0477200c944957e7f564d9d3e6cc9d9def652afe4c640.

## Next step
- Read a known-good mapped device register such as the UART status register between markers.
- Compare the GIC distributor mapping with the UART mapping in the ARM pmap and ml_io_map code.
- Check what VA and memory attributes mako_gic_dist_base holds at the read.
- Do not start a new boot run until the probe image is built.
