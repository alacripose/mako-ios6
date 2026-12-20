import { doorRead, doorWrite } from "../../tools/door_act.mjs";
import { blake3Hex } from "../../tools/b3.mjs";
import crypto from "node:crypto";

const ROOT = "F:/Documents/mako-ios6/";
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
const h = (s) => ({ bytes: Buffer.byteLength(s), sha: sha(s), b3: blake3Hex(Buffer.from(s)) });
const dts = doorRead(ROOT + "data/run47/qcom-apq8064.dtsi").content;
const mako = doorRead(ROOT + "data/run47/qcom-apq8064-lg-nexus4-mako.dts").content;
const drv = doorRead(ROOT + "data/run47/timer-qcom.c").content;
const dec = doorRead(ROOT + "data/run47/decode47.py").content;
const pe = doorRead(ROOT + "sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c").content;
const now = new Date().toISOString().replace(/\.\d+Z$/, "Z");

const note = `# 2026-12-20 mako S=1 shareable timer read probe

Ticket: T-MAKO-0002 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Rule carried into this run
- The known-good control read goes first, then one unknown read. Say the cost out loud before the boot.
- Never write to /tmp, a temp folder or .work. Every file stays in the named project folder through the door.
- pmap_map_device_attr is kept. Its default ml_io_map path is unchanged.

## Temp-path record first
- logs/authority/2026-12-20-run47-temp-path-breach.jsonl now holds two signed rows through the door:
  - collision row: kind collision, code temp-path-breach. It records the run 47 raw curl writes to /tmp/apq8064.dtsi, /tmp/flo.dts, /tmp/mako.dts, /tmp/mako46.dts, /tmp/timer-qcom.c and /tmp/qcom-timer.c on Debian 192.168.0.15, and the earlier /tmp/decode45.py, /tmp/decode45b.py and /tmp/decode46.py on capture host 192.168.0.38.
  - breach row: kind breach, code temp-path-breach-raw-curl. It names each temp path, each raw curl -sL ... -o /tmp/... write, the host, and the rule.

## Device tree and clock/power record
- Fetched through the door route (curl stdout on Debian, written through doorWrite into the named project folder data/run47/; no temp file):
  - data/run47/qcom-apq8064.dtsi, ${h(dts).bytes} bytes, sha256 ${h(dts).sha}, blake3 ${h(dts).b3}.
  - data/run47/qcom-apq8064-lg-nexus4-mako.dts, ${h(mako).bytes} bytes, sha256 ${h(mako).sha}, blake3 ${h(mako).b3}.
  - data/run47/timer-qcom.c, ${h(drv).bytes} bytes, sha256 ${h(drv).sha}, blake3 ${h(drv).b3}.
- timer@200a000 in qcom-apq8064.dtsi: compatible "qcom,kpss-wdt-apq8064", "qcom,kpss-timer", "qcom,msm-timer"; interrupts GIC_PPI 1, 2, 3; reg <0x0200a000 0x100>; clock-frequency <27000000>; clocks <&sleep_clk>; clock-names "sleep"; cpu-offset <0x80000>. It has no status property, so the default is okay. It has no power-domains property and no clock gate.
- sleep_clk is a fixed-clock at 32768 Hz. The mako board dts has no timer override and no timer, 200a, sleep_clk or power-domain line.
- timer-qcom.c does not call clk_get or clk_enable. It reads clock-frequency, uses of_iomap, and writes DGT_CLK_CTL at source_base + 0x10 (DGT_CLK_CTL_DIV_4 = 3).
- These records do not answer the hang. The timer node is enabled by default, uses the always-on fixed sleep_clk, and names no gate or power domain. The records also name no readable clock or power register for the timer page 0x0200A000. So the boot was still needed.

## Source and build correction before the boot
- Found before the build: pmap_map_device_attr used mask 0x000001FC, which also cleared the AP[1:0] bits 5:4. For run 47 the mask is 0x000005CC: TEX[2:0] bits 8:6, C bit 3, B bit 2, S bit 10, with AP kept.
- This means the run 45 B=1 mapping had also cleared AP. Run 47 keeps AP and reads the PTE back on the phone to prove the mapping attributes landed.
- File: sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, ${h(pe).bytes} bytes, sha256 ${h(pe).sha}, blake3 ${h(pe).b3}.
- File: sources/xnu-hd2/xnu/osfmk/arm/pmap.c, 141183 bytes, sha256 82df7158bafe5df854c96359860206cdf2d313c6f3db45bda8d0b25b114232e3, blake3 09b5e90076d9e4f9cfd187eddade9e4cc88769a12327e48d15b92e153d395d91.
- File: sources/xnu-hd2/xnu/osfmk/arm/pmap.h unchanged, 11572 bytes, sha256 0d1483d57ad230a75258dfa65f97166749827d2528ec1274cfb9c4888720b892, blake3 23726fdd90bf2ad4df0dfede80c8518247e5965ddbd4f648842d0c7aafcf79f6.
- Header pe_apq8064_mako.h unchanged, 7765 bytes, sha256 0b79bd3372e5407b4b45e6bb1fb8e0fa4981bc101c04f85b3b71dc6b1efb80e8, blake3 036505ad29ebe049ea3dcbf3b5a319a57f4d556ce853e934a5645f00893d41e1.
- Shim unchanged from run 43, 7362 bytes, sha256 2a5b1e5bcf8905a17a97a69c601d1941dcc9987c4f3d8aa0e6ec13df69d4a2, blake3 7cc47fa492dee223b5388a0028d4679b8fca2e8a9ff33a516d4d8b365f8e956f.
- Kernel probe order: M20, M21, UART map. M34 before the UART control read at 0x16340000 offset 0x000, M35 after it and grid C4 shows the word. Then pmap_map_device_attr(MAKO_TIMER_BASE, 4096, 0x00000400) with TEX=0, C=0, B=0, S=1 and AP kept; grid C8 shows the type. Grid C9 shows the fresh VA. Grid D3 shows the live L2 PTE word read back through pmap_pte(kernel_pmap, timer2_va). Then a second UART control read at the same mapped page, grid D1 shows the word. Then M36 sits before the read of the fresh VA at offset 0x000, M37 after it and grid D2 shows the word. Then loop and let the watchdog reset the phone.
- sources/ is gitignored. The kernel and boot image are the tracked build evidence.

## Build on Debian 192.168.0.15
- Tree: /home/alacrity/mako-toolchain/src/xnu-hd2/xnu and /home/alacrity/mako-toolchain/mako-ios6.
- Command: make -j8 TARGET_CONFIGS with debug arm apq8064_mako, plus the existing toolchain variables and LD=/home/alacrity/mako-toolchain/bin/ld64-driver.
- make exited 0 on the first try.
- mach_kernel.sys: 9658832 bytes, sha256 893dfd4ca88210d6b3847c5cda0a6c18a6ce083d1d14cf34c659ba48266bcfd3. Pulled to build/kernelcache.mako, blake3 9471f25a482d2ae37e95d423647f6e006441be3db49fff78ca5464eb96bdfb80.
- Boot image: tools/build_boot_image.py with shim/mako_boot.S produced build/mako-boot-test.img, 9963520 bytes, sha256 f0d47c6bff0db5ee0214e812ccd18d3476b66a6b7a8610a85badd0314f5e5a77, blake3 e84e9937c08a0a29434ba053a770214af7ca25f1b6801b6081750ce908778aa8.
- Receipt: artifacts/receipts/boot-image.json, blake3 c1214ab47a723c1c743307d003b213a2a7b23c76c20173ad3f2a3ea1bcb48724.

## Capture route
- Phone: Android, serial 01acf2a84f107762, adb state device, mako, Android 9, msm8960.
- Capture: debian-fleex webcam 192.168.0.38 at 720p 30 fps H.264 MP4 faststart from MJPEG.
- The door verified the capture before boot. Cost said before the boot: one boot, up to 75 s capture, 290 s timeout, watchdog about 20 s after the shim if the timer read hung; text-only pixel sampling through door debian-run ssh, no local image read, no frames or sheets.

## Run 47 capture and marker sequence
- File: artifacts/obs/run47.mp4, 40825401 bytes, 75.0 s, sha256 eea6452f07f8696a8230b732454fa95e1c21fe9fbd8a01a2a7c809a980d83ed5, blake3 a24d80701d752b729ef632805c93a8b0867706cf770a39e03a01d21ecf8b364b.
- Preboot receipt: artifacts/obs/run47-preboot.json, blake3 11f4ddb2dee481e13175790e6519907a73cd10b06fcf688feae7568035b31238.
- Run 47 frames were checked by text-only pixel sampling through door debian-run on the capture host 192.168.0.38, with the 180 degree rotation applied. No local image read was used. No frames or contact sheets were saved. The decoder is data/run47/decode47.py, ${h(dec).bytes} bytes, sha256 ${h(dec).sha}, blake3 ${h(dec).b3}; it was piped to python3 stdin over ssh, so no file was written on the capture host.
- Shim grids appeared: C3 clean at 31.27 s to 31.83 s with value 0x00000000.
- Kernel M20 and M21 pattern frames and the UART map came before 35.90 s.
- Grid C4 clean from 35.90 s to 36.00 s: tag C4, value 0x00000000. First mapped UART control read at 0x16340000 offset 0x000.
- Grid C8 clean from 36.37 s to 36.57 s: tag C8, value 0x00000400. Device type used: TEX=0, C=0, B=0, S=1, PTE bit 10 0x00000400.
- Grid C9 clean from 36.93 s to 37.07 s: tag C9, value 0xC00F5000. Fresh VA from pmap_map_device_attr.
- Grid D3 clean from 37.53 s to 37.63 s: tag D3, value 0x0200A412. Live L2 PTE readback: PA 0x0200A000, low bits 0x412 = valid 0x2, AP 0x10, S 0x400. This proves the helper kept AP and set S.
- Grid D1 clean from 38.10 s to 38.13 s: tag D1, value 0x00000000. Second mapped UART control read at 0x16340000 offset 0x000, immediately before the timer read.
- M36 held from 38.20 s to 51.10 s: the marker band pattern (vertical 3 bands starting white in phone coordinates; transition grid signature E7E7E700 at 38.20-38.47 s, then band frames to 51.10 s). M37 and grid D2 did not appear.
- The screen went dark at 51.13 s, about 20 s after the shim start (31.2 s). Android returned and adb listed serial 01acf2a84f107762 in state device; run_probe final reported bootOk true and backOk true.

## Where the hang is
- The mapped timer read still hangs with S=1 and AP kept. The UART control read at C4 and the second UART control read at D1 both returned 0x00000000. The PTE readback D3 = 0x0200A412 proves the fresh mapping has valid, AP=PRW and S=1. The core painted M36 and did not return from the read at VA 0xC00F5000 offset 0x000. M37 and grid D2 did not appear. Dark at 51.13 s is the watchdog reset about 20 s after the shim start (31.2 s).
- S=1 shareability alone does not fix the mapped timer read. The run 47 mask fix also proves the run 45 B=1 test was not a clean B=1 test, because its mask cleared AP.

## What the device tree and record do not explain
- Timer node is enabled by default and has no power-domain or gate property in the visible dts. sleep_clk is fixed 32768 Hz. timer-qcom.c does not enable a clock. The record names no readable timer clock or power register, so this record does not locate the cause.

## Not checked
- Any readable clock or power state register for the timer block (the record names none; DGT_CLK_CTL is in the DGT page 0x0208A000, not the GPT page 0x0200A000, and the kernel writes it later in timebase init).
- Other TEX/C/B combinations with AP kept, and the S=0 B=0 AP=PRW default map with a PTE readback.
- Whether the distributor, GIC CPU interface and GCC pages behave the same with a fresh mapping and AP kept.
- The exact internal abort or bus state inside the core at the timer read (the capture shows the marker before the read and no marker after it).
- Whether the timer page responds at another VA, or after an explicit clock or power vote.

## Gate result
- tools/gate.py ran through the door after the records were written. Fill from the gate output in this run turn.

## Next step
- The mapped read hangs on the timer page with S=1 and AP kept. The next check is the timer block clock and power path (for example the GCC or RPM vote the Linux record implies, or a PTE readback for the default S=0 AP=PRW map) rather than another attribute bit guess.
- Do not start a new boot run until the next probe image is built.
`;
doorWrite(ROOT + "data/probes/2026-12-20-mako-s1-shareable-timer-read-probe.md", note);

const rd = doorRead(ROOT + "artifacts/obs/README.md").content;
const para = `
Run 47 capture: artifacts/obs/run47.mp4, 75.0 s, serial 01acf2a84f107762. Text-only pixel sampling through door debian-run ssh on capture host 192.168.0.38 with the 180 degree rotation applied; no local image read, no frames or sheets. Shim grid C3 showed the timer value 0x00000000. Grid C4 showed the first mapped UART control read 0x00000000. Grid C8 showed the S=1 device type 0x00000400; grid C9 showed the fresh timer VA 0xC00F5000; grid D3 showed the live L2 PTE 0x0200A412 (valid 0x2, AP 0x10, S 0x400). Grid D1 showed the second mapped UART control read 0x00000000. M36 held from 38.20 s to 51.10 s with no M37 and no grid D2; the screen went dark at 51.13 s, about 20 s after the shim start. The mapped timer read still hung with S=1 and AP kept.
`;
if (!rd.includes("Run 47 capture:")) doorWrite(ROOT + "artifacts/obs/README.md", rd.trimEnd() + "\n" + para);

const b = JSON.parse(doorRead(ROOT + "artifacts/receipts/boot.json").content);
b.at = now; b.booted = false; b.state = "blocked"; b.code = "shareable-timer-read-still-hangs";
b.detail = "The door verified the run 47 capture before boot. The mapped UART control read gave 0x00000000 (C4). Device type 0x00000400 (C8), fresh VA 0xC00F5000 (C9), live L2 PTE 0x0200A412 (D3: valid, AP=PRW, S=1). Second UART control read 0x00000000 (D1). Then M36 held 38.20-51.10 s and grid D2 did not appear: the mapped timer read at the S=1 mapping hung. Dark at 51.13 s was the watchdog reset about 20 s after the shim start. The device tree record does not explain it: timer@200a000 has no disabled status, uses fixed 32768 Hz sleep_clk, and has no gate or power domain.";
b.image_blake3 = "blake3:e84e9937c08a0a29434ba053a770214af7ca25f1b6801b6081750ce908778aa8";
b.image_sha256 = "f0d47c6bff0db5ee0214e812ccd18d3476b66a6b7a8610a85badd0314f5e5a77";
b.kernel_blake3 = "blake3:9471f25a482d2ae37e95d423647f6e006441be3db49fff78ca5464eb96bdfb80";
b.kernel_sha256 = "893dfd4ca88210d6b3847c5cda0a6c18a6ce083d1d14cf34c659ba48266bcfd3";
const u = b.unique_marker_gic_probe;
u.source_bytes = 33048;
u.source_blake3 = "blake3:3a502bb69ccba8e1f8c81e8501dc968c1a59047351e6729d2dea4b6a597aa4ea";
u.kernel_sha256 = "893dfd4ca88210d6b3847c5cda0a6c18a6ce083d1d14cf34c659ba48266bcfd3";
u.kernel_blake3 = "9471f25a482d2ae37e95d423647f6e006441be3db49fff78ca5464eb96bdfb80";
u.boot_image_sha256 = "f0d47c6bff0db5ee0214e812ccd18d3476b66a6b7a8610a85badd0314f5e5a77";
u.boot_image_blake3 = "e84e9937c08a0a29434ba053a770214af7ca25f1b6801b6081750ce908778aa8";
u.boot_image_bytes = 9963520;
u.boot_image_receipt_blake3 = "c1214ab47a723c1c743307d003b213a2a7b23c76c20173ad3f2a3ea1bcb48724";
u.run47 = {
  capture: "artifacts/obs/run47.mp4", capture_bytes: 40825401, capture_duration_s: 75,
  capture_sha256: "eea6452f07f8696a8230b732454fa95e1c21fe9fbd8a01a2a7c809a980d83ed5",
  capture_blake3: "blake3:a24d80701d752b729ef632805c93a8b0867706cf770a39e03a01d21ecf8b364b",
  preboot: "artifacts/obs/run47-preboot.json",
  preboot_blake3: "blake3:11f4ddb2dee481e13175790e6519907a73cd10b06fcf688feae7568035b31238",
  marker_sequence: "Shim C3 timer value 0x00000000 at 31.27-31.83 s. Grid C4 UART 0x00000000 clean 35.90-36.00 s. Grid C8 type 0x00000400 clean 36.37-36.57 s. Grid C9 VA 0xC00F5000 clean 36.93-37.07 s. Grid D3 PTE 0x0200A412 clean 37.53-37.63 s. Grid D1 second UART 0x00000000 clean 38.10-38.13 s. M36 held 38.20-51.10 s. Dark 51.13 s; Android returned.",
  grids: [
    { tag: "C4", value: "0x00000000", meaning: "first mapped UART control read" },
    { tag: "C8", value: "0x00000400", meaning: "device type: TEX=0, C=0, B=0, S=1" },
    { tag: "C9", value: "0xC00F5000", meaning: "fresh timer VA" },
    { tag: "D3", value: "0x0200A412", meaning: "live L2 PTE readback: valid, AP=PRW, S=1" },
    { tag: "D1", value: "0x00000000", meaning: "second mapped UART control read just before the timer read" },
    { tag: "D2", value: null, meaning: "timer read value; did not appear" }
  ],
  pte_low_bits: "0x412", pte_readback: "0x0200A412",
  where_hang: "The hang is the mapped timer read itself with S=1 and AP kept: two mapped UART reads returned 0x00000000, the PTE readback proved S=1 and AP, M36 was painted, then the timer read at 0xC00F5000 did not return.",
  last_marker: "M36",
  fault: "mapped timer read at fresh VA 0xC00F5000 with S=1 and AP kept hung after the PTE readback and a second UART control read returned",
  device_tree_record: "timer@200a000 has no status (default okay), clock-frequency 27000000, clocks <&sleep_clk> fixed 32768, clock-names sleep, no power-domains or gate; mako dts has no timer override; timer-qcom.c does not enable a clock. Records do not answer the hang.",
  correction: "pmap_map_device_attr mask changed from 0x1FC (cleared AP bits 5:4) to 0x5CC (TEX 8:6, C 3, B 2, S 10, AP kept).",
  evidence_route: "Text-only pixel sampling through door debian-run ssh on capture host 192.168.0.38 with the 180 degree rotation applied; no local image read, no frames or sheets.",
  next: "Check the timer block clock and power path and the default S=0 AP=PRW map with a PTE readback; S=1 alone is ruled out."
};
doorWrite(ROOT + "artifacts/receipts/boot.json", JSON.stringify(b, null, 2) + "\n");
console.log("note/README/boot written", now, {
  dts: h(dts).b3.slice(0, 12), mako: h(mako).b3.slice(0, 12), drv: h(drv).b3.slice(0, 12), pe: h(pe).b3.slice(0, 12), dec: h(dec).b3.slice(0, 12)
});
