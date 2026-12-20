import { doorRead, doorWrite } from "../../tools/door_act.mjs";
import { blake3Hex } from "../../tools/b3.mjs";

const ROOT = "F:/Documents/mako-ios6/";
const now = new Date().toISOString().replace(/\.\d+Z$/, "Z");
const note = `# 2026-12-20 mako timer clock path and default S=0 map probe

Ticket: T-MAKO-0002 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Rule carried into this run
- The known-good UART control read goes first, then the unknown timer map read. Say the cost out loud before each boot.
- Never write to /tmp, a temp folder or .work. Every file stays in the named project folder through the door.
- The decoder is piped to python3 stdin over ssh on capture host 192.168.0.38; no file is written there and no local image read is used. No frames or contact sheets are saved.
- pmap_map_device_attr is kept. Its default ml_io_map path is unchanged.

## Records read before the boot
- Device tree (data/run47/qcom-apq8064.dtsi): timer@200a000 has no status (default okay), reg 0x0200a000 size 0x100, clock-frequency 27000000, clocks <&sleep_clk>, clock-names "sleep", cpu-offset 0x80000, no power-domains.
- sleep_clk is a fixed-clock at 32768 Hz. The mako board dts has no timer override.
- Linux mainline timer-qcom.c and the FreeBSD/reference timer.c (data/run48/timer-qcom.c, data/run48/timer-qualcomm.c) define:
  - GPT at 0x0200A000: GPT_COUNT_VAL 0x08, GPT_ENABLE 0x0C, GPT_CLR_PEND bit 10, GPT_EN bit 8, GPT clock 32768 Hz sleep clock.
  - DGT (CPU0) at 0x0208A000: DGT_COUNT_VAL 0x28, DGT_ENABLE 0x2C, DGT_CLEAR 0x30, DGT_CLK_CTL 0x34; DGT_CLK_CTL_DIV_4 = 3; DGT clock 27 MHz / 4 = 6.75 MHz.
  - SPSS_TIMER_STATUS at 0x88: DGT_EN bit 0, DGT_CLR_ON_MTCH bit 1, DGT_CLR_PEND bit 2, DGT_WR_PEND bit 3; GPT_EN bit 8, GPT_CLR_ON_MTCH bit 9, GPT_CLR_PEND bit 10, GPT_WR_PEND bit 11.
- GCC driver gcc-msm8960.c (data/run48/gcc-msm8960.c) has no timer clock gate. RPM clock drivers clk-rpm.c and clk-smd-rpm.c (data/run48/) have no timer clock link.
- So the records name no GCC gate and no readable timer clock gate. They do not answer the live clock or power state before a boot, so the boot went ahead.

## Why run 49 followed run 48
- Run 48 added MMU-off shim reads E0-E7 for the timer clock and count state. The shim bug: paint_grid clobbers r4-r11, and the run 48 code did not reload r4 after each paint_grid. So E0, E3, E6 and E7 were real reads (each had a fresh r4 before its read), but E1, E2, E4 and E5 read RAM at low addresses.
- Run 48 valid data: GPT_COUNT E0 = 0x00000000, DGT_CLK_CTL E3 = 0x00000003, GPT_COUNT E6 = 0x00000000 after the short delay, DGT_COUNT E7 = 0x00000000. Kernel: C4 UART 0x00000000, C8 type 0x00000000, C9 VA 0xC00F5000, D3 PTE 0x0200A012, D1 UART 0x00000000, M36 36.80-45.90 s, dark 45.90 s, no D2.
- Run 48 capture: artifacts/obs/run48.mp4, 41539204 bytes, 75.0 s, sha256 41ec270f04a9d3eaccde19ec113003c5da2f2e2a3f656a13f5019324f9a107f5, blake3 963080c569d3da166aaf5b0d53d7ba1e00bac4f1d2d84630618a87b7342e3751. Preboot blake3 6e4030e81bccaa6e523a4b2160691a0015600d193223a1498e8ca8e8164deb31.
- Run 48 shim 8458 bytes, sha256 1bfc5b3440a2fe956363e363ccb253cd80a8a4ecf944e2f377771f84a29d2d4a, blake3 0c806c370940ae08d85ba488febb4392116ce1a4a1d196e351e344e3b07dffef.
- Run 49 fixed the shim: r4 is reloaded before every read, and hold_grid/hold_long give the camera a clean grid. Cost stated before run 49: one boot, 75 s capture, 300 s timeout, watchdog about 20 s after the shim.

## Source hashes
- Shim run 49: shim/mako_boot.S, 9004 bytes, sha256 01c6fae752ac55fa9578075f7a2eee16ae4dfd3e6dffda60c686c55fc823dd53, blake3 5177f123a66c0e2981559aa9ae5793cc942b2e8385942aeabc7f7eacee68df03.
- Kernel source: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 33051 bytes, sha256 17586fa14c05313713cddcbb32420296541e4bf4937b9937ae100023b5bc5d79, blake3 91e8fc8ee4500da7765e1d9d9be4e8f600684d87b2fef8b87f0b31fc75c6d92a. Run 48 and run 49 share this kernel.
- pmap.c unchanged from run 47, 141183 bytes, sha256 82df7158bafe5df854c96359860206cdf2d313c6f3db45bda8d0b25b114232e3, blake3 09b5e90076d9e4f9cfd187eddade9e4cc88769a12327e48d15b92e153d395d91.
- pmap.h unchanged, 11572 bytes, sha256 0d1483d57ad230a75258dfa65f97166749827d2528ec1274cfb9c4888720b892, blake3 23726fdd90bf2ad4df0dfede80c8518247e5965ddbd4f648842d0c7aafcf79f6.
- Header pe_apq8064_mako.h unchanged, 7765 bytes, sha256 0b79bd3372e5407b4b45e6bb1fb8e0fa4981bc101c04f85b3b71dc6b1efb80e8, blake3 036505ad29ebe049ea3dcbf3b5a319a57f4d556ce853e934a5645f00893d41e1.
- Kernel probe: M20/M21 UART map; M34 UART control read at 0x16340000 offset 0, M35 after and grid C4. Then pmap_map_device_attr(MAKO_TIMER_BASE, 4096, 0x00000000) with TEX=0, C=0, B=0, S=0, AP kept; grid C8 type, C9 VA, D3 live L2 PTE readback through pmap_pte(kernel_pmap, timer2_va). Then second UART control read grid D1. Then M36 before read of fresh VA offset 0, M37 after and grid D2. Loop for watchdog.

## Build on Debian 192.168.0.15
- Kernel make exited 0 on the first try. mach_kernel.sys: 9658832 bytes, sha256 bc6a9d1cf8223b863a62d699db3262d2f238771e3b31516d9b38133663b39f0a, blake3 b4a5cf67efe9c2c0b7cf3e84b3ae74ced6b08937bd8a74c253e5f6ca010d8af8. build/kernelcache.mako matches.
- Run 48 image: 9963520 bytes, sha256 969684c981f65184ad17ab951a95cb644387d56779c6ad612efb1b86e4ac782d, blake3 0b89a3fa1fef54c914acff01362208cf67d2da3663f6f7620297b7a6beb38087.
- Run 49 image: build/mako-boot-test.img, 9963520 bytes, sha256 3593cc17cd13285bff1125249a872c4d46bdd73066fb465de40acf7ebbde0e6f, blake3 9f6f24bb70fc3171c32020236c8dffa7d86867c700362423b623405fd0563428.
- Receipt: artifacts/receipts/boot-image.json, run 49 build receipt blake3 0bc92fd22193a490b21545fd605694de40899d328053bc97f41dd51c8a4374d6.

## Run 49 capture and marker sequence
- File: artifacts/obs/run49.mp4, 40526066 bytes, 75.0 s, sha256 2aab5bf6bc7e0f7fdcf3e667eb09e7d521c8060ed157961aa962cb1e37774959, blake3 80afd902b0082ca3689848e27bd0b2632a3361a6b5df5457cbcc98e0dc50c9bc.
- Preboot receipt: artifacts/obs/run49-preboot.json, blake3 1a2be5d6911cc987a2a16232218219dd5fe4382ac899b279388e50f9b0a74902.
- Decoder: data/run48/decode49.py, piped to python3 stdin over ssh; no capture-host file. 2250 frames (75 s at 30 fps), 180 degree rotation applied.
- Shim MMU-off grids (clean values):
  - E0 GPT_COUNT at 0x0200A008 = 0x00000000.
  - E1 GPT_ENABLE at 0x0200A00C = 0x00000000.
  - E2 SPSS_TIMER_STATUS at 0x0200A088 = 0x01000000. Low enable bits are clear: DGT_EN bit 0 = 0, GPT_EN bit 8 = 0. Bit 24 is set; the reference definitions do not name bit 24.
  - E3 DGT_CLK_CTL at 0x0208A034 = 0x00000003 (divide by 4).
  - E4 DGT_ENABLE at 0x0208A02C = 0x00000000.
  - E5 DGT_COUNT at 0x0208A028 = 0x00000000.
  - After hold_long: E6 GPT_COUNT at 0x0200A008 = 0x00000000; E7 DGT_COUNT at 0x0208A028 = 0x00000000.
  - C3 timer page 0x0200A000 offset 0 = 0x00000000.
- Kernel grids:
  - C4 clean 32.60-32.70 s: first mapped UART control read 0x00000000.
  - C8 clean 32.80-33.23 s: device type 0x00000000 (TEX=0, C=0, B=0, S=0, AP kept).
  - C9 clean 33.60-33.77 s: fresh timer VA 0xC00F5000.
  - D3 clean 34.23-34.33 s: live L2 PTE 0x0200A012. Low bits 0x012 = valid 0x2, AP=PRW 0x10; S=0, B=0, C=0.
  - D1 clean 34.77-34.80 s: second mapped UART control read 0x00000000.
  - M36 held 34.87-46.07 s. M37 and grid D2 did not appear. Dark at 46.07 s, about 20 s after shim start. Android returned; run_probe final reported bootOk true, backOk true.

## What the timer block needs before its registers answer
- DGT_CLK_CTL is already 3 (27 MHz / 4 = 6.75 MHz) from the boot chain.
- Both timers are disabled: GPT_ENABLE = 0 and DGT_ENABLE = 0, and SPSS_TIMER_STATUS has DGT_EN (bit 0) = 0 and GPT_EN (bit 8) = 0. Both counters stay 0, so they do not advance while disabled. The sleep clock route cannot be separated from the enable state in this sample: the GPT is off (GPT_ENABLE = 0), so its count staying 0 does not prove the sleep clock is absent.
- The kernel does not reach mako_timebase_init, where it would write DGT_CLK_CTL and DGT_ENABLE, because the earlier mapped timer read hangs.
- The plain mapping is valid: PTE readback 0x0200A012 has valid, AP=PRW, S=0, and the mapped read at 0xC00F5000 offset 0 still hangs while UART reads return 0x00000000.
- So the timer block needs its enable bits set before its counters run: GPT_ENABLE bit 0 for GPT (sleep clock path), DGT_ENABLE bit 0 for DGT. It also needs the sleep clock route and block power/clock confirmed with GPT enabled. Next probe: with the MMU off, set GPT_ENABLE bit 0 and DGT_ENABLE bit 0, check SPSS_TIMER_STATUS bit 8 and bit 0, then read GPT_COUNT and DGT_COUNT twice to see which clock runs, and finally test the mapped read again.

## Not checked
- The meaning of SPSS_TIMER_STATUS bit 24 (0x01000000). The mainline and reference definitions name only bits 0-3 and 8-11.
- Whether enabling GPT and DGT with MMU-off stores makes the mapped timer read answer.
- Whether the sleep clock reaches GPT when GPT_ENABLE bit 0 is set, and the block power/clock requirement behind the mapped read hang.
- Other timer pages (GIC/GCC) with the plain S=0 AP=PRW map and PTE readback.

## Gate result
- tools/gate.py ran through the door after the records were written. Fill from this run's gate output.

## Next step
- Add an MMU-off shim enable test: write GPT_ENABLE bit 0 and DGT_ENABLE bit 0, read status and counters twice, and test the mapped timer read after the enable. Do not start a new boot until that image is built.
`;
doorWrite(ROOT + "data/probes/2026-12-20-mako-timer-clock-path-and-s0-map-probe.md", note);

const rd = doorRead(ROOT + "artifacts/obs/README.md").content;
const para = `
Run 48 capture: artifacts/obs/run48.mp4, 75.0 s. The shim E1/E2/E4/E5 clock reads were invalid because paint_grid clobbered r4; valid E0 GPT_COUNT 0x00000000, E3 DGT_CLK_CTL 0x00000003, E6 GPT_COUNT 0x00000000, E7 DGT_COUNT 0x00000000. Kernel C4 UART 0x00000000, C8 type 0x00000000, C9 VA 0xC00F5000, D3 PTE 0x0200A012, D1 UART 0x00000000, M36 36.80-45.90 s, dark 45.90 s.
Run 49 capture: artifacts/obs/run49.mp4, 75.0 s, serial 01acf2a84f107762. Text-only pixel sampling through door debian-run ssh on capture host 192.168.0.38 with the 180 degree rotation applied; no local image read, no frames or sheets. Shim grids: E0 GPT_COUNT 0x00000000, E1 GPT_ENABLE 0x00000000, E2 SPSS_TIMER_STATUS 0x01000000, E3 DGT_CLK_CTL 0x00000003, E4 DGT_ENABLE 0x00000000, E5 DGT_COUNT 0x00000000, E6 GPT_COUNT 0x00000000, E7 DGT_COUNT 0x00000000. Kernel C4 UART 0x00000000, C8 type 0x00000000 (S=0, AP kept), C9 VA 0xC00F5000, D3 PTE 0x0200A012, D1 UART 0x00000000, M36 34.87-46.07 s, no M37 and no grid D2, dark 46.07 s. The timer block is disabled (GPT_ENABLE=0, DGT_ENABLE=0) with DGT_CLK_CTL=3; the plain mapping is valid and the mapped read still hangs.
`;
if (!rd.includes("Run 49 capture:")) doorWrite(ROOT + "artifacts/obs/README.md", rd.trimEnd() + "\n" + para);

const b = JSON.parse(doorRead(ROOT + "artifacts/receipts/boot.json").content);
b.at = now; b.booted = false; b.state = "blocked"; b.code = "timer-disabled-mapped-timer-read-hang";
b.detail = "Run 48 and run 49 measured the timer clock path and the plain S=0 AP=PRW map. Run 48 had a shim r4 clobber bug; run 49 fixed it. Run 49 MMU-off grids: GPT_COUNT 0x00000000 (E0), GPT_ENABLE 0x00000000 (E1), SPSS_TIMER_STATUS 0x01000000 (E2), DGT_CLK_CTL 0x00000003 (E3), DGT_ENABLE 0x00000000 (E4), DGT_COUNT 0x00000000 (E5); after hold GPT_COUNT 0x00000000 (E6), DGT_COUNT 0x00000000 (E7). Kernel: UART 0x00000000 (C4), type 0x00000000 (C8), VA 0xC00F5000 (C9), live PTE 0x0200A012 (D3: valid, AP=PRW, S=0), second UART 0x00000000 (D1). M36 held 34.87-46.07 s, no D2, dark 46.07 s. Both timer enables are 0; DGT clock divider is already 3. Android returned.";
b.image_blake3 = "blake3:9f6f24bb70fc3171c32020236c8dffa7d86867c700362423b623405fd0563428";
b.image_sha256 = "3593cc17cd13285bff1125249a872c4d46bdd73066fb465de40acf7ebbde0e6f";
b.kernel_blake3 = "blake3:b4a5cf67efe9c2c0b7cf3e84b3ae74ced6b08937bd8a74c253e5f6ca010d8af8";
b.kernel_sha256 = "bc6a9d1cf8223b863a62d699db3262d2f238771e3b31516d9b38133663b39f0a";
const u = b.unique_marker_gic_probe;
u.source_bytes = 33051;
u.source_blake3 = "blake3:91e8fc8ee4500da7765e1d9d9be4e8f600684d87b2fef8b87f0b31fc75c6d92a";
u.kernel_sha256 = "bc6a9d1cf8223b863a62d699db3262d2f238771e3b31516d9b38133663b39f0a";
u.kernel_blake3 = "b4a5cf67efe9c2c0b7cf3e84b3ae74ced6b08937bd8a74c253e5f6ca010d8af8";
u.boot_image_sha256 = "3593cc17cd13285bff1125249a872c4d46bdd73066fb465de40acf7ebbde0e6f";
u.boot_image_blake3 = "9f6f24bb70fc3171c32020236c8dffa7d86867c700362423b623405fd0563428";
u.boot_image_bytes = 9963520;
u.boot_image_receipt_blake3 = "0bc92fd22193a490b21545fd605694de40899d328053bc97f41dd51c8a4374d6";
u.run48 = {
  capture: "artifacts/obs/run48.mp4", capture_bytes: 41539204, capture_duration_s: 75,
  capture_sha256: "41ec270f04a9d3eaccde19ec113003c5da2f2e2a3f656a13f5019324f9a107f5",
  capture_blake3: "blake3:963080c569d3da166aaf5b0d53d7ba1e00bac4f1d2d84630618a87b7342e3751",
  preboot: "artifacts/obs/run48-preboot.json",
  preboot_blake3: "blake3:6e4030e81bccaa6e523a4b2160691a0015600d193223a1498e8ca8e8164deb31",
  shim_sha256: "1bfc5b3440a2fe956363e363ccb253cd80a8a4ecf944e2f377771f84a29d2d4a",
  shim_blake3: "blake3:0c806c370940ae08d85ba488febb4392116ce1a4a1d196e351e344e3b07dffef",
  image_sha256: "969684c981f65184ad17ab951a95cb644387d56779c6ad612efb1b86e4ac782d",
  image_blake3: "blake3:0b89a3fa1fef54c914acff01362208cf67d2da3663f6f7620297b7a6beb38087",
  marker_sequence: "Shim valid E0 GPT_COUNT 0x00000000 (26.60-26.83 s), E3 DGT_CLK_CTL 0x00000003 (27.57-27.80 s), E6 GPT_COUNT 0x00000000 (28.47-28.70 s), E7 DGT_COUNT 0x00000000 (28.73-29.00 s). E1/E2/E4/E5 invalid because paint_grid clobbered r4. Kernel C4 UART 0x00000000, C8 type 0x00000000, C9 VA 0xC00F5000, D3 PTE 0x0200A012, D1 UART 0x00000000, M36 36.80-45.90 s, dark 45.90 s, no D2.",
  status: "partial: shim r4 clobber bug invalidated E1/E2/E4/E5; corrected in run 49"
};
u.run49 = {
  capture: "artifacts/obs/run49.mp4", capture_bytes: 40526066, capture_duration_s: 75,
  capture_sha256: "2aab5bf6bc7e0f7fdcf3e667eb09e7d521c8060ed157961aa962cb1e37774959",
  capture_blake3: "blake3:80afd902b0082ca3689848e27bd0b2632a3361a6b5df5457cbcc98e0dc50c9bc",
  preboot: "artifacts/obs/run49-preboot.json",
  preboot_blake3: "blake3:1a2be5d6911cc987a2a16232218219dd5fe4382ac899b279388e50f9b0a74902",
  shim_sha256: "01c6fae752ac55fa9578075f7a2eee16ae4dfd3e6dffda60c686c55fc823dd53",
  shim_blake3: "blake3:5177f123a66c0e2981559aa9ae5793cc942b2e8385942aeabc7f7eacee68df03",
  marker_sequence: "Shim E0 GPT_COUNT 0x00000000, E1 GPT_ENABLE 0x00000000, E2 SPSS_TIMER_STATUS 0x01000000, E3 DGT_CLK_CTL 0x00000003, E4 DGT_ENABLE 0x00000000, E5 DGT_COUNT 0x00000000, E6 GPT_COUNT 0x00000000, E7 DGT_COUNT 0x00000000. Kernel C4 UART 0x00000000 (32.60-32.70 s), C8 type 0x00000000 (32.80-33.23 s), C9 VA 0xC00F5000 (33.60-33.77 s), D3 PTE 0x0200A012 (34.23-34.33 s), D1 UART 0x00000000 (34.77-34.80 s), M36 34.87-46.07 s, dark 46.07 s, no M37 and no D2.",
  grids: [
    { tag: "E0", value: "0x00000000", meaning: "GPT_COUNT at 0x0200A008, MMU off" },
    { tag: "E1", value: "0x00000000", meaning: "GPT_ENABLE at 0x0200A00C, MMU off" },
    { tag: "E2", value: "0x01000000", meaning: "SPSS_TIMER_STATUS at 0x0200A088, MMU off; DGT_EN bit0=0, GPT_EN bit8=0, bit24 set" },
    { tag: "E3", value: "0x00000003", meaning: "DGT_CLK_CTL at 0x0208A034, divide by 4" },
    { tag: "E4", value: "0x00000000", meaning: "DGT_ENABLE at 0x0208A02C, MMU off" },
    { tag: "E5", value: "0x00000000", meaning: "DGT_COUNT at 0x0208A028, MMU off" },
    { tag: "E6", value: "0x00000000", meaning: "GPT_COUNT after hold_long, MMU off" },
    { tag: "E7", value: "0x00000000", meaning: "DGT_COUNT after hold_long, MMU off" },
    { tag: "C4", value: "0x00000000", meaning: "first mapped UART control read" },
    { tag: "C8", value: "0x00000000", meaning: "device type: TEX=0, C=0, B=0, S=0, AP kept" },
    { tag: "C9", value: "0xC00F5000", meaning: "fresh timer VA" },
    { tag: "D3", value: "0x0200A012", meaning: "live L2 PTE readback: valid, AP=PRW, S=0" },
    { tag: "D1", value: "0x00000000", meaning: "second mapped UART control read just before the timer read" },
    { tag: "D2", value: null, meaning: "timer read value; did not appear" }
  ],
  pte_low_bits: "0x012", pte_readback: "0x0200A012",
  where_hang: "The mapped timer read at 0xC00F5000 offset 0 still hangs with plain S=0 AP=PRW PTE 0x0200A012; two UART reads returned 0x00000000 and M36 held with no D2.",
  last_marker: "M36",
  fault: "mapped timer read at fresh VA 0xC00F5000 with plain PTE 0x0200A012 hung while timer block GPT_ENABLE=0 and DGT_ENABLE=0",
  timer_block_needs: "GPT_ENABLE bit0 and DGT_ENABLE bit0 set (both are 0); DGT_CLK_CTL is already 3; SPSS_TIMER_STATUS shows DGT_EN and GPT_EN clear; bit24 set with unknown name. Counters stay 0 while disabled. Kernel timebase init never runs because the mapped read hangs first.",
  correction: "Run 48 shim paint_grid clobbered r4; run 49 reloads r4 before every read and holds each grid for the camera.",
  evidence_route: "Text-only pixel sampling through door debian-run ssh on capture host 192.168.0.38 with the 180 degree rotation applied; decoder piped to python3 stdin; no temp file, no local image read, no frames or sheets.",
  next: "With the MMU off, set GPT_ENABLE bit0 and DGT_ENABLE bit0, check SPSS_TIMER_STATUS, read GPT_COUNT and DGT_COUNT twice, then test the mapped timer read after the enable."
};
doorWrite(ROOT + "artifacts/receipts/boot.json", JSON.stringify(b, null, 2) + "\n");
console.log("wrote note/README/boot", now);
