# 2026-12-20 mako run 73 cache_initialize entry markers, absent cache hook and stop after A5 probe

Ticket: T-MAKO-0001 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Contract and rules
Contract revision 1.2 was read in full through the door with the civilians ticket (85,367 bytes, 1,965 lines, blake3:ac4a8497980eeeb4cd2729784f65b8a3853363dd39731a3986c92a2a97ec6c81). AGENTS.md was read through the door (31,388 bytes, blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da). AGENT-language.md was read through the door (2,952 bytes, blake3:40145546d10fb3e130474b88694ace7dc98e7b1e47ed229ee3587efa3b4cfc3a). Ticket T-MAKO-0001 was read through the door before editing (11,895 bytes, blake3:29e6f920ecded64bc2070c5794fa16d2a8756f0d121d042f55df7f3be56895bc). Clauses relied on, verbatim: clause 9, "All project development and project-state inspection must use the approved family devkit." clause 11, "Project reads are not exempt from the devkit requirement." clause 20, "Direct commits, merges, releases, or deployment operations are permitted only when the ticket grants the relevant capability and the applicable Owner approval has been recorded." clause 46, "A project-state statement contradicted by the authoritative sweep or source must be withdrawn and corrected." Rule of Three, verbatim: "the third instance of a pattern should trigger refactoring and deduplication. The 1st and 2nd absolutely should not." All family reads and writes went through the devkit door. No heredoc was used. No temp, tmp, scratch or.work path was used. No Claude Code or Codex was used.

## Phone first
- Ala restarted the phone by hand. Ala words: "Okay I restarted the phone".
- Before any edit or boot at 2026-12-20T10:48:09.901Z, Windows adb via door saw the phone in Android: serial 01acf2a84f107762, product occam, model Nexus_4, device mako, transport_id 38. Windows fastboot via door showed no device before boot.
- Runner preflight repeated: adb device 01acf2a84f107762 was live in Android before capture. Fastboot wait saw 01acf2a84f107762 fastboot before fastboot boot.
- After capture at 2026-12-20T10:59:47.892Z, adb devices had no device line and fastboot devices was empty. The phone did not return in the probe 120 s after boot. the watchdog is about 512 s.

## What changed in run 73
- arm_init.c:87 paints A3 at arm_init entry after MAKO_MARK(2) at line 86. A3 is the marker-layer sanity marker.
- arm_init.c:197 paints A4 right after MAKO_MARK(13) at line 196.
- arm_init.c:211 sets no_cache_arg = PE_parse_boot_argn("-no-cache", tempbuf, sizeof(tempbuf)). arm_init.c:213 paints A5 right after that call returns, before the if at line 215.
- arm_init.c:218 calls kprintf("cache: initializing i+dcache... "). arm_init.c:220 paints A6 right after it returns, before cache_initialize() at line 222.
- arm_init.c:224 keeps marker 90 after cache_initialize() returns, before MAKO_MARK(14) at line 225.
- cache.s:183 is EnterARM(cache_initialize). cache.s:184-189 adds A7 at its entry with push {lr}, mov r0, #0xA7, bl _mako_xnu_marker, pop {lr}, guarded by BOARD_CONFIG_APQ8064_MAKO. This is the first statement region inside cache_initialize because no C body exists.
- cache.s:213-218 adds A8 after the L2 enable block (mcr p15, 0, r0, c1, c0, 1 at line 210) and before the Enable caching block at line 220. There is no cache ops table or platform cache hook to place it after.
- Kept 8C, 8D, 8E, GIC order E4 to E7 then 97, 98, 99, 9F, 9C, the section mappings, the long 0x00FFFFFF watchdog, the D8 read with no GCC faulting read, and page route debt FA and FB.

## Cache layer finding, Step 3
- Read the mako board file through the door: pe_apq8064_mako.c 47,344 bytes, blake3 4d2d6d4ba33adc0269e6e5a96cdac6b984c0b6b4f8cd20cfc0aad8979d2a6ded, sha256 6c666e8a18ab1f982df0f7ffd2118d6fb6eed6b9549c63f182dfe1f802737bfe. pe_apq8064_mako.h 7,867 bytes, blake3 8a5b203bda0c1456687a98a09417e2874033f1b1d69320b3d477addc5f0ca864. It has no platform cache hook. Lines read include line 44 "extern void arm_tlb_flushID(void).", line 122 "static void mako_tlb_invalidate_all(void)" and its calls at lines 427 and 443. No cache ops table and no cache hook symbol appear in the board file.
- Read the cache source through the door: osfmk/arm/armv/cache.s, 6,084 bytes after edit, blake3 cdd6c96d818b6900c41e01a4444aacede4cb08c151c65dcfbb460c3ad919a26c. before edit 5,808 bytes, blake3 feb566fefbb26ab799748b35ae1aadeacaa16774e3502e9a7fa6cdc530df8d91. Line 183 is "EnterARM(cache_initialize)". Lines 185-228 are assembly CP15 cache control operations. There is no C cache ops table set-up and no call through a platform cache hook. The declaration is osfmk/arm/misc_protos.h:76 "void cache_initialize(void).".
- A door list of osfmk/arm/caches was refused list-failed. the directory is absent. A door scan of 140 directories and 1,348 C, header and assembly files under sources/xnu-hd2/xnu found no cache_ops, platform_cache, cache_table or set_cache cache-layer symbol. The only cache_initialize definition found is cache.s:183.
- Finding: this xnu-hd2 ARM tree has no platform cache hook to be a stub and no hook call that can land on address 0 or unmapped text. The hook is absent, not a stub with a source line that calls it. cache_initialize resolves to assembly at cache.s:183 and executes CP15 cache writes directly. No cache-hook fault type can be read because no hook call exists. This is the finding.

## Source and build digests
- arm_init.c 8,849 bytes, sha256 3aeefa455fb761015cfa0740f11a504407b3b13e5f7eb418fdacdd62a11d778d, blake3 b8534012a0a5c9ed81e719a75a01942dd87674e9f6188832cd87c126735c0e13.
- cache.s 6,084 bytes, sha256 59195b6b4a9faba977edf0282e4ffec709b855b0aeb24e7f02b3ea4f5b721f7e, blake3 cdd6c96d818b6900c41e01a4444aacede4cb08c151c65dcfbb460c3ad919a26c.
- pe_apq8064_mako.c, pe_apq8064_mako.h, pe_armsupport.c and pe_init.c were unchanged from run 72 and were read through the door before boot.
- Both changed files were written to Debian under /home/alacrity/mako-toolchain/src/xnu-hd2/xnu/ and Debian sha256 matched the local files before build.
- make exited 0 with TARGET_CONFIGS="debug arm apq8064_mako" on Debian host 192.168.0.15. Build log /home/alacrity/mako-run73-make.log. CC and LD mach_kernel.sys succeeded.
- mach_kernel.sys 9,665,504 bytes, sha256 5f9a46a55dd41966e8e0fac0fac57a61fd0731d6dda9706dad801070d32bee4b, blake3 508ccc0158f59586a7e487637522035b699978724b0a1f10756187ddbd97a99e.
- build/mako-boot-test.img 9,967,616 bytes, sha256 8189f234c72da64abd689cb7c553e1f42c8fa0acb238f180d6610e5288931b8b, blake3 b4ffb0f92e4177b81bc1b7002563dc8838d292c09a680aacce986692233a5dd3.
- artifacts/receipts/boot-image.json 2,569 bytes, blake3 67601ff8e603fc7dcac1f80ec50f2f24a559751473c119363ff01f341785932f. The first image command used a shell variable that did not expand. It was rebuilt with the explicit kernel path. the image and receipt are from that rebuild.

## Boot and capture
- One boot ran: fastboot boot build/mako-boot-test.img held true. Capture duration 90 s. Android did not return within the probe 120 s (backOk false, final ok false), consistent with the about 512 s watchdog.
- Capture artifacts/obs/run73.mp4, 48,107,830 bytes, 1280x720, 30 fps, H.264, 90.0 s, sha256 0b626fce8282abaf6cc32129e1c59a1c4b8230d87c5ddb936e2fd62f751f4de7, blake3 63f718a3c3c70520b21decef396737ce06c729a6e7095f65e8a7ef45a748cf36.
- Preboot artifacts/obs/run73-preboot.json, 682 bytes, blake3 922533af056dc24270025ca0a2be70214d81e3a98c523139a3fdc87558f6e57b. Capture grew before reboot (524,336 to 1,310,768 bytes) and before fastboot boot (17,563,696 to 18,874,416 bytes). The log tail had two mjpeg "unable to decode APP fields" lines. capture still produced 2,700 frames.
- The committed bootloader receipt artifacts/receipts/fastboot-status.json was kept untouched. New preboot evidence was written under a new file name artifacts/obs/run73-preboot.json.
- Decode ran over ssh stdin with no temp file. Full decode data/run73/decode73-output.txt, 15,058 bytes, blake3 817f6ffce12b86b12755c91a24af20c6a3714eb50c17ad511dd742f5a4d2627a. Runner tools/run_probe.mjs, 10,859 bytes, blake3 02d4bdbaca8340888892b5d2ca79d1bec397b8b3ec62135888a998e72398dc53. Decoder data/run73/decode73.py, 1,965 bytes, blake3 622d1b04f55d7b70e21cbde8b6161057aede5d22bc0c33140d01d45e355afaa5. Runner mako project writes and Debian calls used T-MAKO-0001. adb and fastboot program calls kept the T-MAKO-0003 program route.

## Findings in run 73
- Sanity marker A3 painted value 1 at 35.90-36.03 s early in arm_init, before the stop region. The marker layer paints and reads back from the capture.
- Page route debt unchanged: FA DFSR 0x00000007 at 54.60-54.70 s and FB DFAR 0xC00F5000 at 55.17-55.20 s. Page descriptor C7 0x02002016 and readback BB/D6 0x02002016 held at 52.17-52.70 s.
- GCC path: the faulting GCC read did not run. D8 painted 0xB10C0000 at 68.77-69.00 s and stayed blocked. No FA/FB GCC fault pair appears at the GCC stage.
- GIC order before unmask: E4 RPR 0x000000F0 at 72.50-72.60 s, E5 HPPIR 0x00000011 at 73.07-73.13 s, E6 0xFFFFFFFF at 73.60-73.70 s, E7 1 at 74.17-74.23 s, then 97 at 74.30-74.77 s, 98 at 74.87-75.33 s, 99 at 75.37-75.87 s, 9F at 75.90-76.37 s and 9C at 76.40-76.83 s.
- Markers: 8C at 76.87-77.27 s, 8D at 77.30-77.77 s, 8F single frame at 77.80 s, 8E at 77.87-78.23 s, AE single frame at 78.27 s, A4 at 78.33-78.70 s, A5 at 78.73-89.97 s (338 frames) as the last marker held.
- A6 at arm_init.c:220, A7 at cache.s:183, A8 at cache.s:213 and 90 at arm_init.c:224 did not appear with marker value 1 after A5. Tags A6, A7 and A8 with data values such as 0x80C88018 at 41-48 s are earlier boot grid values, not these marker calls.
- The stop lies after A5 at arm_init.c:213, which follows PE_parse_boot_argn("-no-cache") return, and before A6 at arm_init.c:220, which follows the kprintf at arm_init.c:218. Both if branches call kprintf. The boot cmdline in boot-image.json has no -no-cache, so the expected branch is the else branch kprintf "cache: initializing i+dcache... ". cache_initialize() at line 222 was not reached.

## What run 73 settles
- The XNU path continues from PE_init_platform and MAKO_MARK(13) through A4, then through PE_parse_boot_argn("-no-cache") return at A5. It stops after A5 and before A6 and before cache_initialize entry A7. This narrows the run 72 gap from arm_init.c:195-214 to the kprintf block between line 213 and line 220, before cache_initialize.
- The cache hook question is answered by source: this tree has no cache ops table and no platform cache hook. cache_initialize is assembly at cache.s:183. The planned stub hook case does not apply here.

## Could not confirm
- Which if branch executed, because no branch marker separates them. The boot cmdline has no -no-cache, so else is expected.
- The exact instruction inside kprintf or its callee chain where the path stops.
- Whether cache_initialize (A7, A8) and marker 90 can complete on hardware, because they were not reached.
- Whether the boot continues to SpringBoard. The 90 s capture ends with A5 held.
- Whether the phone returns to Android after the about 512 s watchdog window. After capture at 10:59:47.892Z adb and fastboot showed no device. a fresh check after the watchdog window is needed.
- The cause of the single-frame 8F tag between 8D and 8E and the single-frame AE tag between 8E and A4. No source paints them. they are treated as transition artifacts.
- Any cache-hook fault type, because no cache hook call exists in the source and no faulting read was added.

## Lifestream and collab
lifestream --say --as juno was refused with roster-row-absent (exit 1, at 2026-12-20T11:00:55.822Z). collab --post --as juno was refused with roster-row-absent (exit 1, same time). Recorded in data/run73/lifestream73.json, 487 bytes, blake3 17929b795f8bdb362e7d40bd5c1af6a73a3580e8031558e78dd5b593e6894b28. No key was guessed. Work continued.

## Gate
Gate passed: 12 checks, 0 refusals, stdout blake3 0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268, saved in data/run73/gate73-stdout.txt (1068 bytes, same blake3). Gate receipt artifacts/receipts/gate-run.json updated for run 73. tools/port.py status exited 3 (boot blocked) and wrote artifacts/receipts/port-status.json and ipsw-status.json. tools/port.py plan wrote docs/NEXT-STEP.md. tools/landing.py wrote site/index.html and tools/landing.py --check passed. tools/prose_write.py rewrote the README run 73 paragraph (no change) and changed this note in place. tools/record_row.py appended one ledger row. Lifestream and collab refused as juno with roster-row-absent and were recorded in data/run73/lifestream73.json. The committed bootloader receipt artifacts/receipts/fastboot-status.json was kept untouched.



