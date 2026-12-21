# 2026-12-21 mako run 86: T-MAKO-0002 retrora1n applicability and XNU boot arguments

Ticket: T-MAKO-0002 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Authority read through the door
The development contract revision 1.2 was read through the door with the suffix T-MAKO-0002@civilians: 85,367 bytes, blake3:ac4a8497980eeeb4cd2729784f65b8a3853363dd39731a3986c92a2a97ec6c81. The project AGENTS.md was read in full through the door: 31,388 bytes, 291 lines, blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da. AGENT-language.md was read through the door in this session.

The contract clauses recorded in the run 85 note apply to this note: clause 39 line 841 ("Every build and test result must identify the source revision and relevant dependency state."), clause 42 line 913 ("For file mutations, record the relevant before-and-after artifact identities."), clause 45 line 970 ("Where a test or build is the relevant evidence source, the Agent must identify the exact run and artifact."), clause 46 line 987 ("A project-state statement contradicted by the authoritative sweep or source must be withdrawn and corrected.").

Door state during this run: the door was rebuilt to the 7,092,736-byte binary (68 verbs, including push, issue, fetch, debian-write) and its source tree in lives/ruan/legacy-naming-round-1 was edited by another lane at 14:05, 14:19 and later. During those edits the door refused reads and writes with drift-source-changed (carried marker blake3:cb42132a, measured blake3:d49503d7. later carried blake3:04a3f240, measured blake3:e5bfe9ae). Each refusal was quoted and the same call was retried until the door held. No route was put around a refusal.

## 1. Retrora1n copy inside the mako project, license and credit
- The repository epf78tv/retrora1n was cloned into sources/retrora1n inside F:/Documents/mako-ios6 through the door script route (data/run86/fetch_retrora1n.py), detached at commit 16c4b373ed5a9cd04f36d02b76635621896b82d4 ("add ipsw paths", 2026-12-21 10:05:56 -0600, author Eduardo), 86 tracked files, clean work tree. Receipt: data/run86/fetch-retrora1n.json.
- sources/retrora1n/LICENSE was read through the door: GNU General Public License, version 2. The README credits the project to epf78tv and states it is forked from KiwiOnGit/Skeuse.
- No GPL code is copied into the mako sources. The single mako change is one CMDLINE string and a trailing comment on the same line in tools/build_boot_image.py line 9. The comment names epf78tv/retrora1n, tools/device.py:43, GPL-2.0 and the credit.

## 2. Applicability note: methods read through the door, with file and line

| Method I read | File and line read through the door | Transfers to mako armv7 | Reason |
|---|---|---|---|
| Kernel boot arguments passed to the kernel command line | tools/device.py:43 `BOOTARGS = "debug=0x14e wdt=-1 amfi_get_out_of_my_way=1 cs_enforcement_disable=1 msgbuf=1048576"`. tools/device.py:501-505 passes BOOTARGS as -e BOOTARGS to turdusra1n | Method yes, values checked one by one | mako already carries a kernel command line in its Android boot image header and in its boot_args block (tools/build_boot_image.py lines 7, 100-108, 112, 122). Each retrora1n value was looked up in this XNU tree before use. |
| Signed 32-bit Mach-O page patch with CodeDirectory slot re-hash | tools/d10_fixes.py:46-76 patch_launchctl: stock bytes check at lines 48-55, CodeDirectory read at lines 56-58, hash_off, ncode, code_limit, hsize, htype and page_shift at lines 59-64, page index and bounds at lines 65-67, patch write at line 69, SHA-1 or SHA-256 over the touched page at lines 70-71, slot write at lines 72-75 | Method shape yes (32-bit mach header), application no in this run | The offset LAUNCHCTL_OFFSET, LAUNCHCTL_STOCK and the patch bytes at lines 48-55 are for the iOS 6.1.4 launchctl build only. No signed armv7 Mach-O is readable on this machine: the IPSW kernelcache.release.n94 is IMG3 with KBAG tags (0x76481c and 0x764868) and no Mach-O magic (probe data/run86/probe-kc4.json), and the rootfs DMG key is not in the IPSW. The method stays on the shelf until the userspace stage. |
| arm64 dyld shared cache word patch with superblob CodeDirectory slot re-hash | tools/d10_fixes.py:139-202 patch_arm64_cache (pinned SHA-256 checks at lines 143-147 and 200-201, word count at line 202) | No | Arm64 shared cache layout and arm64 instructions. mako is 32-bit armv7 on iOS 6.1.3. |
| locationd board string swap to D10 | tools/d10_fixes.py:204-215 patch_locationd_bytes (LOCATIOND_OFFSET, accepts only LOCATIOND_BOARDS, writes the D10 board string with a NUL at line 214) | No | The board value D10 is an arm64 iPhone 7 board. mako has its own board identity. The binary is not readable because the rootfs DMG is encrypted. |
| Stock kernelcache IM4P extract, named patch list, pinned SHA-256 before and after, rebuild IM4P | tools/kernel.py:23-42 extract_stock (BuildManifest path, stock SHA-256 at line 34, IM4P parse at lines 36-42), tools/kernel.py:44-54 build (patched raw SHA-256 at lines 49-50, rebuilt IM4P SHA-256 at lines 52-53), tools/im4p.py:12-16 (LZFSE requires macOS libcompression, raises on non-darwin at lines 15-16) | No, as written | mako builds its own kernel from sources/xnu-hd2. it does not patch a donor kernelcache. The iPhone4,1 kernelcache is IMG3 with KBAG, not IM4P with complzss (probe data/run86/probe-kc4.json: complzss at -1, payload inside KBAG-protected DATA). The pinned-digest principle is already used in mako receipts (kernel_sha256 in the build receipt). |

Other retrora1n files were read through the door in full (build.py, build_flash_image.py, kernel_patch.py, staging.py, ramdisk.py, sources.py, dmgio.py, hfswriter.py, volume_check.py, linux_image.py, firmware.py, hardware.py, image.py, ondevice/macho64_relink.py, ondevice/d10/overlay.py, ondevice/d10/build.sh, compat/build_compat.sh, requirements.txt). They are build or staging code for the arm64 iPhone 7 flow and add no method that applies to mako at the current boot stage.

## 3. Method chosen and applied: boot arguments, adapted to mako XNU
Evidence for the choice: the boot image is the one artifact the port builds and flashes on every probe run, and the XNU source in this tree directly consumes several of the retrora1n arguments. A signed Mach-O patch cannot be built or tested on this machine (see the table). A boot-args change can be built, read back and checked byte-for-byte today.

Old CMDLINE (tools/build_boot_image.py line 9 before the change):
`console=ttyHSL0,115200,n8 androidboot.hardware=mako lpj=67677 user_debug=31 vmalloc=340M buildvariant=userdebug`

New CMDLINE (tools/build_boot_image.py line 9 after the change):
`console=ttyHSL0,115200,n8 androidboot.hardware=mako lpj=67677 user_debug=31 vmalloc=340M buildvariant=userdebug debug=0x14e msgbuf=1048576 keepsyms=1 amfi_get_out_of_my_way=1 cs_enforcement_disable=1`

### What each appended argument does in this tree
- `debug=0x14e` from tools/device.py:43. Parsed at osfmk/arm/model_dep.c:436. Flag bits from osfmk/kern/debug.h:175-183: DB_HALT 0x1, DB_PRT 0x2, DB_NMI 0x4, DB_KPRT 0x8, DB_SLOG 0x20, DB_ARP 0x40, DB_LOG_PI_SCRN 0x100. So 0x14e = 0x100 | 0x40 | 0x20 | 0x8 | 0x4 | 0x2. DB_HALT (0x1) is clear, so halt_in_debugger stays 0 and the Debugger call at model_dep.c:462 is not taken. DB_PRT sets disable_debug_output = FALSE at model_dep.c:441 (the default is TRUE at osfmk/kern/debug.c:96). DB_SLOG sets systemLogDiags = TRUE at model_dep.c:443. DB_LOG_PI_SCRN sets logPanicDataToScreen = TRUE at model_dep.c:445. DB_KPRT keeps serial output enabled before VM init at pexpert/arm/common/pe_kprintf.c:88-90. DB_NMI only matters when a NMI driver calls PE_enter_debugger (pexpert/gen/pe_gen.c:47-51. callers found are AppleNMI.cpp:109 and AppleARMNMI.cpp:91, which are not in the mako build). DB_ARP is read only by KDP ARP code (osfmk/kdp/kdp_udp.c:341).
- `msgbuf=1048576` from tools/device.py:43. Parsed at bsd/kern/bsd_init.c:1187-1188, then log_setsize(msgbuf). It enlarges the kernel message buffer.
- `keepsyms=1` is not from retrora1n. Parsed at osfmk/arm/model_dep.c:287. the comment at lines 160-161 says symbol translation runs only when keepsyms is supplied. It gives symbol names in panic output for the next probes.
- `cs_enforcement_disable=1` from tools/device.py:43. Parsed at osfmk/vm/vm_fault.c:194-197 under #if CONFIG_ENFORCE_SIGNED_CODE and #if!SECURE_KERNEL. CONFIG_ENFORCE_SIGNED_CODE is an option in osfmk/conf/MASTER:256 and bsd/conf/MASTER:435. the literal define SECURE_KERNEL has 0 hits in the tree (door search digest blake3:af1349b9...). With the variable set to 1, the switch-protect write-fault refusal at vm_fault.c:2418-2423 and the taint condition at vm_fault.c:2435-2439 are not taken. This is a kernel-side step toward running unsigned or re-hashed iOS 6 userland binaries on mako.
- `amfi_get_out_of_my_way=1` from tools/device.py:43. Door search of sources/xnu-hd2/xnu gives 0 hits (digest blake3:af1349b9...). It is carried only for the userland AMFI kext. Its effect on iOS 6 armv7 AMFI is not measured here.
- `wdt=-1` from tools/device.py:43 is omitted. Door search gives 3 hits, all mbuf watchdog timestamps (bsd/kern/uipc_mbuf.c:610, 5915, 5970). no boot-arg parser exists in this tree. The mako APCS watchdog is armed by shim/mako_boot.S, not by XNU.
- NyanSatan `amfi=0xff`: not added. No parser exists in this tree and no source was read for it in this run.
- Existing arguments not changed: `-no-cache` (osfmk/arm/arm_init.c:211) and `serial` (osfmk/arm/arm_init.c:242) exist but were not requested and stay out.

## 4. Change made through the door and real-world runs
### Edit
Door replace on F:/Documents/mako-ios6/tools/build_boot_image.py: before blake3:e5f4819f5b9da11d73acfaab5147e8b37233e111eec0cffdf0ed1c715cd5e4c3. after 7,085 bytes blake3:3d30bac015547f3508f57ef3c9b59d807c96ba340cbbf7abbe1dbc7aa42412ac, 131 lines. The change is line 9 only.

### Debian sync and build (door debian-write and debian-run, 192.168.0.15)
- Synced tools/build_boot_image.py to /home/alacrity/mako-toolchain/mako-ios6/tools/build_boot_image.py. Debian sha256: b3c012b96776e2b19d7db61dc2ebda232f1f482fafd5fb7020bb23bb22dda44a.
- Kernel input: /home/alacrity/mako-toolchain/src/xnu-hd2/xnu/BUILD/obj/DEBUG_ARM_APQ8064_MAKO/mach_kernel.sys, 9,671,080 bytes, sha256 b54d3f35b1df32c28318fb989430cb84189046411b6563d01e0ec6786608c0d7 (the run 85 kernel).
- Trampoline source: /home/alacrity/mako-toolchain/mako-ios6/shim/mako_boot.S, sha256 ed2be1180cfa15e5ea2d841ddd53ad39fd17c0392dee7185852dd3e338139006.
- Command: /usr/bin/python3 /home/alacrity/mako-toolchain/mako-ios6/tools/build_boot_image.py --kernel.../mach_kernel.sys --asm.../shim/mako_boot.S --out /home/alacrity/mako-toolchain/mako-ios6/build/mako-boot-test.img. Exit 0, stderr empty.
- Actual build output (JSON, 2,657 bytes, blake3:c3fb2007...), quoted lines: kernel_bytes 9671080. kernel_sha256 b54d3f35b1df32c28318fb989430cb84189046411b6563d01e0ec6786608c0d7. bootargs_phys 0x80c82000. header.cmdline "console=ttyHSL0,115200,n8 androidboot.hardware=mako lpj=67677 user_debug=31 vmalloc=340M buildvariant=userdebug debug=0x14e msgbuf=1048576 keepsyms=1 amfi_get_out_of_my_way=1 cs_enforcement_disable=1". image.path /home/alacrity/mako-toolchain/mako-ios6/build/mako-boot-test.img. image.bytes 9975808. image.sha256 50c5f08522f2686cc9623834c14f2d296a10d84c4ce97657d1251dbcd02cc57c.
- Build receipt: data/run86/boot86-build.json, 4,062 bytes, blake3:8274e8605a582e176423be771bb4136b53b5e3a430e20d0798f3c36ccbba4529.
- The new image was pulled back through the door debian-pull route into build/mako-boot-test.img: 9,975,808 bytes, blake3:27c5fe27393f0ce7d160f2f2ae3a1f6816a6adee1b4ce098a77d3b0f02a5a4c7.

### Readback of the image bytes on the real file (door script data/run86/check_boot_args.py)
Output (exit 0), quoted:
- bytes 9975808. sha256 50c5f08522f2686cc9623834c14f2d296a10d84c4ce97657d1251dbcd02cc57c. header_magic ANDROID!.
- header_cmdline_bytes 199. bootargs_phys 0x80c82000. bootargs_file_offset 0x982800.
- boot_args: version 1, pad 2, virtBase 0x80000000, physBase 0x80300000, memSize 0x8000000, topOfKernelData 0x80c84000.
- boot_args_cmdline_bytes 199. match_header true. match_build_receipt true.
- Arguments seen in the image: console=ttyHSL0,115200,n8 / androidboot.hardware=mako / lpj=67677 / user_debug=31 / vmalloc=340M / buildvariant=userdebug / debug=0x14e / msgbuf=1048576 / keepsyms=1 / amfi_get_out_of_my_way=1 / cs_enforcement_disable=1.
So the kernel command line in the Android header and in the in-memory boot_args block both carry the new arguments, and the file on disk is the image Debian built.

## 5. Not measured, blocked
- No boot ran in this ticket. The phone stays on Android and the boot waits for Ala. Markers 0x65, 0x66, 0x67 and 0x68 built in run 85 are still unread. markers 0x65 and 0x66 depend on the abort path being reached.
- The effect of cs_enforcement_disable=1, debug=0x14e, msgbuf=1048576 and keepsyms=1 on mako is predicted from source lines only, not measured. The next real boot will show the kprintf and panic behavior.
- amfi_get_out_of_my_way=1 has no consumer in this kernel tree. It is a carried expectation, not a verified effect.
- The boot blocker from run 79 (abort FA FSR=0x00000005, FB FAR=0xF0240008, UART status read at VA from the section route) is unchanged by this ticket.

## 6. SSDF and Rule of Three
- Recording the exact source lines, before and after digests of the edited tool, the kernel and image digests and the byte-level readback serves NIST SP 800-218 SSDF practices RV.1, RV.3, PW.7 and PW.8.
- Rule of Three: no third instance of a refactor pattern occurred. One string change and one new checker script were made. no refactor was done.

## 7. Gate, ledger, ticket, commit, push and PR
This note was rewritten by tools/prose_write.py through the door script route and checked with the pinned family prose gate and tools/gate.py. The ledger row is appended through tools/record_row.py. The commit 20eb6e7414410aa20e357d85bb074d4183d9f3ec as Juno <juno@family> and the door push route both succeeded for branch feat/T-MAKO-0001-mako-board under T-MAKO-0002. GitHub GITHUB_GET_A_BRANCH readback shows sha 20eb6e7414410aa20e357d85bb074d4183d9f3ec, author and committer Juno <juno@family>, parent 56841e08931e892f4931851af15d6376dcb5fe64, date 2026-12-21T21:54:41Z. The pull request to main is blocked: GITHUB_CREATE_A_PULL_REQUEST returned HTTP 422 Validation Failed base invalid, GITHUB_LIST_BRANCHES and git ls-remote --heads origin show only feat/T-MAKO-0001-mako-board on origin and no main branch exists. Buffy or Ala must create the base branch or name the base before the PR can open. Evidence: logs/evidence/2026-12-21-run86-T-MAKO-0002.jsonl.
