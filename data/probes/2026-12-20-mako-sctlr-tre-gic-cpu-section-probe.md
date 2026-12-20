# 2026-12-20 mako SCTLR-TRE and GIC-CPU-page section-map probe

Ticket: T-MAKO-0001 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Source
- File: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 36640 bytes, sha256 4118f7db50e106323a19f784569945e2597b50618723dce27b2557cc5336c2f5, blake3 64d50cfd34eedc1d2629f3d550ff6489b24fc23653fd0ba3f2b5db656b8d31de.
- Header: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.h, 7765 bytes, sha256 0b79bd33f5154f9a1d47e1b56f587923ff6ea4bbf517512300f819d09bc18848, blake3 036505ad29ebe049ea3dcbf3b5a319a57f4d556ce853e934a5645f00893d41e1.
- Also changed on Debian: osfmk/arm/pmap.c, 142266 bytes, blake3 ab20c565c28843d697260ec74ec9b65934257b19c33d52ff18d9308d636ab0d1, adds pmap_map_device_section_attr; osfmk/arm/pmap.h, 11717 bytes, blake3 8c3f2c3f04008c5835529fa237fa37b53bb54069167e52c731ba12d18f4d471d, adds its prototype. sources/ is gitignored; kernel and image are tracked evidence.
- Order of the probe: UART control read first (C4 and E8/D6), SCTLR C0 and TRE bit 28 C1, PRRR C5 and NMRR C6, existing kernel GIC CPU page offset 0 via mako_gic_cpu_base (F9/DA), then one 1 MB section map for timer PA 0x02000000 at VA 0xF0000000 (C2 old L1, CA descriptor, CB VA) and timer offset 0x08 through it at section VA + 0xA008 (EA/DC), then B=1 timer offset 0x0B byte (EF/D1), mapped 4 KB timer offset 0x08 word (EE/D0), timer offset 0 (E9/D5), GIC distributor (EC/D7), GCC (ED/D8) last.
- Run 60 keeps the run 59 single 4 KB timer map with B=1 PTE 0x0200A016. The section helper checks the L1 slot is empty and would write descriptor 0x02000406 (PA 0x02000000, TEX=0 C=0 B=1, AP=PRW, domain 0, S=0) with TLB flush. It was not reached in this boot.

## Cost
- One boot, 75 s capture, 300 s probe timeout, about 20 s watchdog after shim start. Cost stated before boot.

## Build on Debian 192.168.0.15
- First make attempt failed in the board file because struct pmap was incomplete. The section helper moved to osfmk/arm/pmap.c and the board file calls it through an extern prototype.
- Second make exited and rebuilt the kernel: mach_kernel.sys 9659232 bytes, sha256 85ff88d530ffc7b71fca425df81b452bf04e73e28bbe96ebe41863adb7c7848a. Pulled to build/kernelcache.mako, blake3 fb8ce0eccfa1988f7c05c1148449ab8f2bcb7e8f25c0ae782950107ab93fa177.
- Boot image: tools/build_boot_image.py with shim/mako_boot.S produced build/mako-boot-test.img, 9963520 bytes, sha256 f4ee73236e75a3280f5431f8d5f5d03aab1816e78eb6ce45df84affa1e8b8c2b, blake3 f438937a6e431206d4ae5142da149e38e18a63673e202bb21994ac9e20fb18ed.
- Receipt: artifacts/receipts/boot-image.json, blake3 5460e0c0d1cd956e2fc369285676a02759ea8744add76c8818e56edbb14c2204.

## Capture route
- Phone: Android, serial 01acf2a84f107762, adb state device, mako, Android 9, msm8960.
- Capture: debian-fleex webcam 192.168.0.38 at 720p 30 fps H.264 MP4 faststart from MJPEG. Door verified the capture before boot.
- File: artifacts/obs/run60.mp4, 38134895 bytes, 75.0 s, sha256 bcaabc196dd5f451f2dcde566e2eba03560f88e35af4ae63123df8f64b0bbf3c, blake3 26250e2dfb19871fe6f0700abd40fd70715dfebbbc6e6a3e815a2d6b6c45f092.
- Preboot: artifacts/obs/run60-preboot.json, blake3 506fa8ce8969eee53464056050f2cbd5d0ec350f396c5fa1f394c179f03b5c6b.

## Run 60 capture and marker sequence
- Shim baseline E0-E7 and enable: F1 0x0000158F, F2 0x0022B2E7, F3 0x000078D2, F4 0x0072924A, F5 1, F6 1, F7 0x01000101.
- UART control: C4 0x00000000 at 34.40-34.47 s; E8 0xFFFFFFFF at 34.87-34.93 s; D6 0x00000000 at 35.37-35.43 s. UART returned zero.
- SCTLR: C0 0x00C55879 at 35.83-35.90 s; TRE bit 28 C1 0x00000000. TRE is clear.
- PRRR C5 0x00000000 at 36.43-36.83 s; NMRR C6 0x00000000 at 36.90-37.33 s.
- Run 59 single timer map: C8 attr 4, C9 VA 0xC00F5000, D3/A3 PTE 0x0200A016, A4 VA 0xC00F5000. UART PTE A0 0x16340012, GIC PTE A1 0x02000012, GCC PTE A2 0x00900012.
- Existing kernel GIC CPU page offset 0: F9 0xFFFFFFFF from 40.97 transition and held from 42.13 s to dark at 45.93 s. DA never appeared: the GIC CPU page read through mako_gic_cpu_base hung.
- Not reached: section map C2/CA/CB, section timer read EA/DC, B=1 timer byte EF/D1, mapped timer offset 0x08 word EE/D0, timer offset 0 E9/D5, GIC distributor EC/D7, GCC ED/D8.
- Text-only frame scan every frame 34.2-43.0 s over ssh confirmed C4, E8, D6 0x00000000, C0 0x00C55879, C1 0, C5 0, C6 0, F9 0xFFFFFFFF from 42.13 s. No local image read, no frames or sheets.
- Android returned; probe final ok true, bootOk true, backOk true.
- Reading: SCTLR TRE bit 28 is clear, so PRRR is not used and the page TEX/C/B bits are read directly. PRRR zero is therefore not collapsing the maps in this boot; the remap-collapse explanation from run 59 is ruled out. The existing kernel GIC CPU page through mako_gic_cpu_base also hangs, so the hang is not limited to the timer page. The 1 MB section path was not tested because the GIC CPU read came first and hung.

## Prose and lifestream
- prose-fundamentals tools holds only the gate and rule files, with no writer script. Rules applied and gate run.
- Lifestream refused --as juno as roster-row-absent. Recorded as the door answer and not retried.

## Gate
Gate: door script tools/gate.py with T-MAKO-0001, exit 0, 12 checks, 0 refusals, result pass. Gate stdout: data/run60/gate60-stdout.txt, digest blake3:0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268. Gate receipt: artifacts/receipts/gate-run.json, blake3 blake3:13f4cd4d5a3d33de8f4bfc84ebb55ba429ac9a99014070afec169813ffd4f29e. Tool results: data/run60/tools60-results.json, blake3 blake3:6666ec5c42c44e2016462087e4ec963b9cb69183906b65ca29c7040a6e795a82. port-status exits 3 because boot is blocked; port.py status wrote port-status.json and ipsw-status.json; port.py plan wrote docs/NEXT-STEP.md; landing.py wrote site/index.html and --check passed; gate passed.
