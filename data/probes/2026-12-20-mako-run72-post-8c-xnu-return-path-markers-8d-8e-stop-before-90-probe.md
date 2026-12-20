# 2026-12-20 mako run 72 post-8C XNU return-path markers 8D, 8E and stop before 90 probe

Ticket: T-MAKO-0001 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Contract and rules
Contract revision 1.2 was read in full through the door with the civilians ticket (85,367 bytes, 1,965 lines, blake3:ac4a8497980eeeb4cd2729784f65b8a3853363dd39731a3986c92a2a97ec6c81). AGENTS.md was read through the door (31,388 bytes, blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da). AGENT-language.md was read through the door (2,952 bytes, blake3:40145546d10fb3e130474b88694ace7dc98e7b1e47ed229ee3587efa3b4cfc3a). Ticket T-MAKO-0001 was read through the door before editing (11,895 bytes, blake3:29e6f920ecded64bc2070c5794fa16d2a8756f0d121d042f55df7f3be56895bc). Clauses relied on, verbatim: clause 9, "All project development and project-state inspection must use the approved family devkit." clause 11, "Project reads are not exempt from the devkit requirement." clause 20, "Direct commits, merges, releases, or deployment operations are permitted only when the ticket grants the relevant capability and the applicable Owner approval has been recorded." clause 46, "A project-state statement contradicted by the authoritative sweep or source must be withdrawn and corrected." Rule of Three, verbatim: "the third instance of a pattern should trigger refactoring and deduplication. The 1st and 2nd absolutely should not." All acts on family paths went through the devkit door. No heredoc was used. No temp, tmp, scratch or.work path was used.

## Phone first
- Before any edit or boot, Windows adb saw the phone in Android: serial 01acf2a84f107762, product occam, model Nexus_4, device mako, transport_id 37. Windows fastboot showed no device before boot. Debian adb and lsusb showed no phone.
- The runner repeated the adb preflight: adb device 01acf2a84f107762 was live in Android before capture. Fastboot wait then saw serial 01acf2a84f107762 fastboot before fastboot boot.

## What changed in run 72
- pe_armsupport.c:58 paints 8C with mako_xnu_marker(0x8CU) immediately after gPESocDispatch.interrupt_init() at line 57 returns, before MAKO_MARK(22) at line 59. Marker 8C from run 71 is kept.
- pe_init.c:187 paints 8D with mako_xnu_marker(0x8DU) immediately after pe_arm_init_interrupts(NULL) at line 186 returns inside PE_init_platform.
- arm_init.c:194 paints 8E with mako_xnu_marker(0x8EU) immediately after PE_init_platform(TRUE, (void *) args) at line 192 returns inside BOARD_CONFIG_APQ8064_MAKO, before MAKO_MARK(13) at line 195.
- arm_init.c:214 paints 90 with mako_xnu_marker(0x90U) immediately after cache_initialize() at line 212 returns inside the else branch, before MAKO_MARK(14) at line 215.
- Deduplication by Rule of Three: the single-use wrapper mako_xnu_marker_after_interrupt_init() became one helper void mako_xnu_marker(uint32_t tag) in pe_apq8064_mako.c:1040, declared in pe_apq8064_mako.h:159. Each marker point calls that helper.
- Removed the run 71 faulting GCC read from mako_gcc_probe (pe_apq8064_mako.c:474) and removed the now-unused live L1 alias. No mako_fault_read32 call remains. D8=0xB10C0000 at line 480 and the GCC bypass stay.
- Kept the long 0x00FFFFFF watchdog, section mappings, page route debt and GIC order markers.

## Source and build digests
- pe_apq8064_mako.c 47,344 bytes, sha256 6c666e8a18ab1f982df0f7ffd2118d6fb6eed6b9549c63f182dfe1f802737bfe, blake3 4d2d6d4ba33adc0269e6e5a96cdac6b984c0b6b4f8cd20cfc0aad8979d2a6ded.
- pe_apq8064_mako.h 7,867 bytes, sha256 4b8e515840d4a0d08c98b48847cdc64baf932eb5c8b59ee2317af8554c013716, blake3 8a5b203bda0c1456687a98a09417e2874033f1b1d69320b3d477addc5f0ca864.
- pe_armsupport.c 4,071 bytes, sha256 736e5a2ea06be768e13f9dd896c4d00b30daeefd1409a34eb53e32fad260f4ac, blake3 24a80fa40ff5f098a92025ead3e7d77fb22345e57a603a3c701ca20697b6fba1.
- pe_init.c 8,644 bytes, sha256 f95894d0356b02855d2883a60b3a99790675f0cd60fdfe20bcfaa0ba80c543c3, blake3 25435dd2bc653a8cfacc65f8121a81bf1cdaf60cbbe84ee4ff37fa34f45a8cc0.
- arm_init.c 8,576 bytes, sha256 143c49fc2c42cbafd586f80d919f6392b3dd47ff6777b581da4824c007414430, blake3 d91e8c9e7104b8c1d662fcee68cf6a089bab57107fd01f50130157c90849b603.
- All five files were written to Debian under /home/alacrity/mako-toolchain/src/xnu-hd2/xnu/ and Debian sha256 matched the local files before build.
- make exited 0 with TARGET_CONFIGS="debug arm apq8064_mako" on Debian host 192.168.0.15. Build log /home/alacrity/mako-run72-make.log. CC and LD mach_kernel.sys succeeded.
- mach_kernel.sys 9,665,472 bytes, sha256 b92e21096b42190ff122566ed4b7a909a14bc85679eca8d573875941f18a688d, blake3 42f3e72d1d2cac9399ee38973c959a780cd1fc6e9a58456a28faac38a3b9c588.
- build/mako-boot-test.img 9,967,616 bytes, sha256 335faf3b52ff9f1d9996e7d91590cef47afeb5c39eeb42f72703905d20aebc5b, blake3 44a48fd78163211f78bbb122b5b5804bd76c62bdbcb66388b4b9e438f98d0fee.
- artifacts/receipts/boot-image.json 2,569 bytes, blake3 2456f5b636579d4170e56b7b9121e144ffebb696c20537ba88d43e37bf1e1100.

## Boot and capture
- One boot ran: fastboot boot build/mako-boot-test.img held true. Capture duration 90 s. Android did not return within the probe 120 s because the watchdog is about 512 s (backOk false, final ok false).
- Capture artifacts/obs/run72.mp4, 41,485,749 bytes, 1280x720, 30 fps, H.264, 90.0 s, sha256 01d5b197da1e6afd512416923ebcc6af21bf912043157a02a0132fa338492746, blake3 c0deb6db5465a15e916cdda2d3fd6ed68f08443f2c0c5491f798dc1082eae183.
- Preboot artifacts/obs/run72-preboot.json, 682 bytes, blake3 5ab7b69e9a8c9f748322763f89df54fcf29597b56089df92325137965b939cb2. Capture grew before reboot and before fastboot boot.
- Decode ran over ssh stdin with no temp file. 2,700 frames. Full decode data/run72/decode72-output.txt, 14,361 bytes, blake3 1102fb38a3aa4e9b18c65dc74da1a45a5cff7de8103a62cdded6a0cff7a24e24.
- Runner tools/run_probe.mjs 10,859 bytes, blake3 7de1d0ad0a35269a52063e4a050d326fb8a7d2b38bf019f7649b233239686c25. Decoder data/run72/decode72.py 1,965 bytes, blake3 f7fc82d4ac33b54bb531ec44d57cfc3acdbb806e9965a0cc151a3a12c2cb9482. Runner mako project writes and Debian calls used T-MAKO-0001. the adb and fastboot program calls kept the run 71 T-MAKO-0003 program route.

## Findings in run 72
- Page route debt unchanged: FA DFSR 0x00000007 at 54.60-54.70 s and FB DFAR 0xC00F5000 at 55.17-55.20 s. Page descriptor C7 0x02002016 and readback BB/D6 0x02002016 held at 52.17-52.70 s.
- GCC path: the faulting GCC read from run 71 did not run again. D8 painted 0xB10C0000 at 68.63-68.70 s and stayed blocked. No FA/FB GCC fault pair appears at the GCC stage.
- GIC order before unmask: E4 RPR 0x000000F0 at 72.20-72.27 s, E5 HPPIR 0x00000011 at 72.73-72.80 s, E6 0xFFFFFFFF at 73.27-73.37 s, E7 1 at 73.83-73.90 s, then 97 at 73.97-74.43 s, 98 at 74.53-74.97 s, 99 at 75.03-75.50 s. 9F then 9C at 76.07-76.47 s.
- Marker 8C on pe_armsupport.c:58 settled 1 at 76.50-76.90 s (13 frames). Marker 8D on pe_init.c:187 settled 1 at 76.97-77.40 s (14 frames). Marker 8E on arm_init.c:194 settled 1 at 77.50-89.97 s (375 frames) and was the last marker.
- Tag 8F appeared for 2 frames at 77.43-77.47 s between 8D and 8E. The source paints no 8F marker. it is read here as a transient mixed tag frame while the same grid changes between 8D and 8E, unconfirmed.
- Marker 90 on arm_init.c:214 did not appear. 9E and 9D did not appear.

## What run 72 settles
- The XNU path continues past the run 71 last marker 8C. It returns from gPESocDispatch.interrupt_init to pe_armsupport.c:58 and paints 8C, returns from pe_arm_init_interrupts to pe_init.c:187 and paints 8D, and returns from PE_init_platform to arm_init.c:194 and paints 8E.
- The path stops after arm_init.c:194/195 and before arm_init.c:214. That stretch contains MAKO_MARK(13) at line 195, PE_parse_boot_argn("-no-cache",...) at line 208, kprintf at line 211 and cache_initialize() at line 212. The path did not reach the return from cache_initialize where marker 90 is painted.

## Could not confirm
- The exact instruction where the XNU path stops between arm_init.c line 195 and line 214, and whether it stalls before or inside cache_initialize().
- The cause of the 2-frame 8F tag between 8D and 8E. it is treated as a transition artifact.
- Whether the boot continues to SpringBoard. The 90 s capture ends with 8E held.
- Whether the phone returns to Android after the about 512 s watchdog window. After capture, the probe adb loop saw no adb device. A fresh check after the watchdog window is needed.

## Laptop power (separate evidence, not boot evidence)
- Separate receipt artifacts/receipts/debian-fleex-stay-awake-run72.json, 9,364 bytes, blake3 26d34e93495d27bc63930151d8daf5d3fc75d64b07126a8c454be395382991b1. Reached debian-fleex at 192.168.0.38 through door debian-run and ssh as ala.
- Before and after: sleep, suspend, hibernate and hybrid-sleep targets enabled masked x4 and active inactive x4. logind IdleAction s "ignore", IdleActionUSec t 1800000000, HandleLidSwitch, HandleLidSwitchExternalPower and HandleLidSwitchDocked all s "ignore". lxqt enableIdlenessWatcher=false, idlenessACAction=-1, lidClosedAcAction=-1, lidClosedAction=-1. xset prefer blanking: no, timeout 0, cycle 0, DPMS is Disabled. wifi powersave disable.
- User-level settings were re-applied through tools/stay_awake.mjs and the lxqt-powermanagement process restarted to pid 18703. The nmcli modify call returned Insufficient privileges, and the profile still read disable before and after. Root targets and the logind drop-in stayed as installed on 2026-12-18 and were read back masked or ignore.

## Lifestream and collab
lifestream --say --as juno was refused with roster-row-absent (exit 1). collab --post --as juno was refused with roster-row-absent (exit 1). Recorded in data/run72/lifestream72.json, 451 bytes, blake3 e3d8bfb2a00d82d4124d928532b311446f5683b7142e19a4ccdb3fcc2bbfc5c9. No key was guessed. Work continued.

## Gate
Gate passed: 12 checks, 0 refusals, stdout blake3 0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268, saved in data/run72/gate72-stdout.txt (1068 bytes, same blake3). Gate receipt artifacts/receipts/gate-run.json updated for run 72. tools/port.py status exited 3 (boot blocked) and wrote artifacts/receipts/port-status.json and ipsw-status.json. tools/port.py plan wrote docs/NEXT-STEP.md. tools/landing.py wrote site/index.html and tools/landing.py --check passed. tools/prose_write.py rewrote the README run 72 paragraph and changed this note in place. tools/record_row.py appended one ledger row. Lifestream and collab refused as juno with roster-row-absent and were recorded in data/run72/lifestream72.json. The initial Android-state phone check overwrote artifacts/receipts/fastboot-status.json with a refusal; after the phone did not answer after capture, the committed bootloader receipt was restored through door remove and door restore. No fresh fastboot read was possible.
