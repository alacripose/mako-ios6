# 2026-12-21 mako run 88 (T-MAKO-0004): boot packet 2 and the mako_raw_serial_test aborts guard

Ticket: T-MAKO-0004 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6. Branch: feat/T-MAKO-0004-boot-packet-2-and-guard, cut from main at a29d23001e9f8734abdb3494a7c2b727f36f2642.

## Authority
- Development contract revision 1.2, 85,367 bytes, 1,965 lines, blake3:ac4a8497980eeeb4cd2729784f65b8a3853363dd39731a3986c92a2a97ec6c81, read through the door with T-MAKO-0004@civilians.
- Project AGENTS.md blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da. Office AGENTS.md blake3:aeeb227e55b7c176f390ce7f633ecce20f660154c77f2c2a1dba16ead996a059.
- Lifestream: posted on 2026-12-21 to 192.168.0.2:8842 over TLS with door lifestream --say --as juno --ticket T-MAKO-0004@mako-ios6. Held true, member juno, frame_verified signed by 2 distinct keys, message_digest blake3:ba25b81d979ff0595235f42b9cb62435ad93d6b454a1685afbab3a08f74c9acb.

## Ticket rename
This work is T-MAKO-0004. Office ticket T-MAKO-0004.md holds it. T-MAKO-0003 keeps its 2026-12-18 door scope task and gains one pointer line. T-MAKO-0004.md carries one pointer line back.

## Packet 2
docs/BOOT-PACKET-2.md, 30 lines, 2,388 bytes, blake3:bf408ac4b0aa9b48dc09c7793b96953fcee64fa5cf76c520863ae2497defaa54, prose_write changed false. It lists the markers 0x71 (pe line 1341), 0x72 (1342), 0x73 (1343), 0xB7 (arm_init.c:222), 0xA6 (arm_init.c:228), 0xA7 (cache.s:186), 0xA8 (cache.s:215), 0x90 (arm_init.c:232) and probe words 0xB6 (pe_kprintf.c:122), 0xCF (128), 0xE0 (133). Image sha256 stays 50c5f08522f2686cc9623834c14f2d296a10d84c4ce97657d1251dbcd02cc57c. Debian image sha256 read back the same.

## Guard in source
pe_apq8064_mako.c before 59,955 bytes blake3:a36ba664437b2d7950ad14b07470a91af8a07372c9b7984fcff913e738180abe. after 60,415 bytes blake3:c475623848c6ac9754d9d4d0bb917829b6faafeb2529bf38214a86be6b05c5f3. mako_raw_serial_test now arms the catch itself: it sets mako_abort_was_caught 0, mako_abort_resume_pc to the local label mako_raw_serial_resume, mako_abort_catch_active 1, does the status read at line 1334, and on resume clears catch_active and reads the flags. trap.c:334 catches the data abort, paints FA and FB, and sets arm_ctx->pc to that local label. Markers 0x71 to 0x73 and 0xB7 follow.

## Debian build: not proven
Debian write of the new file held, grep Run 88 guard on the remote file returned 1. The make command in /home/alacrity/mako-toolchain/src/xnu-hd2/xnu with TARGET_CONFIGS=debug arm apq8064_mako exited 0 but did not recompile pe_apq8064_mako.o and did not relink mach_kernel.sys. the kernel sha256 b54d3f35b1df32c28318fb989430cb84189046411b6563d01e0ec6786608c0d7 is the run 85 kernel. I removed the stale object and mach_kernel.sys before one make attempt and make did not restore them. the Debian object tree needs the correct config invocation before a clean compile can be claimed. No clean compile of the guard is claimed here. No boot ran.

## Checks
tools/gate.py ran through the door script route. receipt artifacts/receipts/gate-run89.json. No project selftest exists in tools/.
