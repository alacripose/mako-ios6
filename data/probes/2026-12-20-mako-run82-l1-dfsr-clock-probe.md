# 2026-12-20 mako run 82 L1 DFSR and DACR probe, phone dark run not started

Ticket: T-MAKO-0001 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Contract and rules
Development contract revision 1.2 descriptor quoted: F:/Documents/civilians/contracts/development_contract.md, 85,367 bytes, 1,965 lines, blake3:ac4a8497980eeeb4cd2729784f65b8a3853363dd39731a3986c92a2a97ec6c81. The contract was read in full through the devkit door with the civilians ticket T-MAREN-0004@civilians. the door returned 85,367 bytes and blake3:ac4a8497980eeeb4cd2729784f65b8a3853363dd39731a3986c92a2a97ec6c81.

The civilians ticket string was found through the door tickets register, not guessed. The register row is in F:/Documents/systems_orchestration_manager/tickets/T-MAREN-0004.md, read through the door (92,185 bytes, blake3:3c39909029916e95208d6e7986c45f07ff5cb8aa05fefce9674a55c52ab004ed). The row reads: "development contract revision 1.2 through door `T-MAREN-0004@civilians` (85367 bytes, digest matches `blake3:ac4a8497980eeeb4cd2729784f65b8a3853363dd39731a3986c92a2a97ec6c81`)". The exact string for the next direct contract read is T-MAREN-0004@civilians.

Project AGENTS.md was read in full through the door (31,388 bytes, blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da). Clauses relied on from the contract, verbatim: clause 9, "All project development and project-state inspection must use the approved family devkit." clause 11, "Project reads are not exempt from the devkit requirement." clause 20, "Direct commits, merges, releases, or deployment operations are permitted only when the ticket grants the relevant capability and the applicable Owner approval has been recorded." clause 46, "A project-state statement contradicted by the authoritative sweep or source must be withdrawn and corrected." Contract section 18 was read at lines 382 to 408 and opens: "The Agent must not silently narrow the authorized task." Rule of Three from AGENTS.md, verbatim: "the third instance of a pattern should trigger refactoring and deduplication. The 1st and 2nd absolutely should not." All family reads and writes went through the devkit door. No heredoc was used. No temp, tmp or.work path was used. No Claude Code or Codex was used.

## Step 1 HD2 Leo device route
The HD2 HTC Leo port does not use `pmap_map_device_section_attr` or `pmap_map_device_attr`. A search of `sources/xnu-hd2/xnu/pexpert/arm/*.c` finds those two functions only in `pe_apq8064_mako.c`. Leo maps device registers with `ml_io_map` and reads and writes them as direct volatile pointers.

- `sources/xnu-hd2/xnu/pexpert/arm/pe_qsd8250_leo.c:64-67`:
 `static unsigned int leo_read(unsigned int offset) { return *(volatile unsigned int *)(leo_mdp + offset). }`
 `static void leo_write(unsigned int offset, unsigned int value) { *(volatile unsigned int *)(leo_mdp + offset) = value. }`
- `pe_qsd8250_leo.c:758-761` sets `leo_fb_physical=args->Video.v_baseAddr.`, points `leo_pixels` at that physical address after the locore identity maps, and sets `leo_mdp=IOS7LAB_LEO_MDP_PHYSICAL.`.
- `pe_qsd8250_leo.c:803-805` in `PE_init_SocSupport_stub`:
 `/* Standard ml_io_map passes VM_WIMG_IO. physical DMA and CPU VA distinct. */`
 `fb=ml_io_map(leo_fb_physical,768000).`
 `leo_mdp=ml_io_map(IOS7LAB_LEO_MDP_PHYSICAL,IOS7LAB_LEO_MDP_MAP_BYTES).`
- `sources/xnu-hd2/xnu/pexpert/pexpert/arm/leo_handoff.h:13-16`:
 `#define IOS7LAB_LEO_MDP_PHYSICAL 0xaa200000U`
 `#define IOS7LAB_LEO_MDP_MAP_BYTES 0x00100000U`
 `#define IOS7LAB_LEO_EARLY_FB_LOW 0x03800000U`
 `#define IOS7LAB_LEO_EARLY_FB_HIGH 0x03b00000U`
- `sources/xnu-hd2/xnu/pexpert/arm/leo_qsd8250_timer.c:14-16` uses `#define VIC_PA 0xac000000U`, `#define CSR_PA 0xac100000U` and `#define IO_BYTES 4096U`. At lines 77-78 `Leo_interrupt_init` calls `vic=ml_io_map(VIC_PA,IO_BYTES). csr=ml_io_map(CSR_PA,IO_BYTES).` and the timer uses `read_reg` and `write_reg` volatile pointer accesses at lines 50-57.
- `sources/xnu-hd2/xnu/osfmk/arm/machine_routines.c:97-99`: `ml_io_map(vm_offset_t phys_addr, vm_size_t size)` returns `io_map(phys_addr, size, VM_WIMG_IO).`.
- `sources/xnu-hd2/xnu/osfmk/arm/locore.s:152-166` gives early identity section maps before the MMU is on. It sets attrs `0x402` (section descriptor, AP RW, C/B/TEX 0) and maps the framebuffer range from physical `0x03800000` for three 1 MB sections, then one section at physical `0xaa200000` for MDP. The comment reads: "Entry-only device identity maps: validated SMI aperture and MDP. Type=section/AP=RW. C/B/TEX=0."
- Leo also maps bounded RAM through `ml_io_map` at `pe_qsd8250_leo.c:336` in `leo_memory_map_copy`. The route is `ml_io_map` to `io_map(..., VM_WIMG_IO)`, plus the early locore identity sections. It does not add custom L1 section descriptors through `pmap_map_device_section_attr`.

## Step 2 exact trap expression and direct DFSR marker
`sources/xnu-hd2/xnu/osfmk/arm/trap.c:310-312` sets `dfsr = arm_ctx->fsr.` and `dfar = arm_ctx->far.` when `reason == SLEH_ABORT_TYPE_DATA_ABORT`. Lines 329-335 then run:
```
#if BOARD_CONFIG_APQ8064_MAKO
 if (reason == SLEH_ABORT_TYPE_DATA_ABORT && mako_abort_catch_active!= 0U) {
 mako_abort_catch_active = 0U.
 mako_abort_caught(dfsr, dfar).
 arm_ctx->pc = mako_abort_resume_pc.
 return.
 }
#endif
```
There is no masking between the `arm_ctx->fsr` assignment and the call to `mako_abort_caught(dfsr, dfar)`. The only path is the direct copy in `sleh_abort`.

The one kernel change set adds a direct CP15 DFSR read inside `mako_abort_caught` in `pe_apq8064_mako.c`:
`__asm__ volatile("mrc p15, 0, %0, c5, c0, 0": "=r"(direct_dfsr):: "memory").`
It paints `direct_dfsr` as marker 0xE0 beside existing marker 0xFA (passed `fsr`) and 0xFB (passed `far`). This boot did not run because the phone was dark, so the direct value was not observed. The source is ready to say whether the direct read also returns 0x0A or differs from the passed value on the next boot.

## Steps 3 and 4 both L1 tables, DACR and domain bits
The same kernel change set adds these markers before the clock reads in `mako_gcc_probe`:
- 0x60 TTBCR, 0x61 TTBR0, 0x62 TTBR1, 0x63 DACR and 0x64 `pmap_l1_table_base` remain as in run 81.
- 0xEB records DACR read at the moment of the L1 table reads.
- 0xE1 records L1 slot index 0xF02 for VA 0xF0240008 from the table at the TTBR0 base. 0xE2 records the same slot from the table at the TTBR1 base.
- 0xE3 records L1 slot index 0xF01 for VA 0xF0102C60 from the table at the TTBR0 base. 0xE8 records the same slot from the table at the TTBR1 base.
- 0xF1 records domain bits [8:5] of the active descriptor for 0xF0240008 and 0xF2 records domain bits [8:5] of the active descriptor for 0xF0102C60. The active table follows TTBCR.N: with N nonzero and a nonzero top nibble, the VA walks TTBR1. otherwise it walks TTBR0.
- The base helper masks TTBR1 with `0xFFFFC000` and TTBR0 with the TTBCR.N alignment mask when N is nonzero. Run 81 values TTBCR 0x4, TTBR0 0x80C88018 and TTBR1 0x80C88018 give base 0x80C88000 for both tables, so both reads point at the same physical L1 table through the linear alias.

## Step 5 conditional fix and clock readings
The change set applies a fix only for a clear cause detected before the clock reads. Marker 0xF4 records a fix bitmask: bit 0 when a valid L1 slot in one table was copied into an empty slot in the other table, and bit 1 when a descriptor domain field was not client in DACR and DACR was changed to client for that domain. If either bit sets, the code cleans the modified slot, runs DSB, invalidates the TLB and runs ISB. It then reads GCC offsets 0x2c60 (`MSS_SLP_RESET`), 0x2c64 (`MSS_RESET`) and 0x2ca0 (`TSSC_RESET`) at VA 0xF0102C60, 0xF0102C64 and 0xF0102CA0 with value, full FSR and FAR each as markers 0x74 to 0x7F. If neither step 2 nor step 3 gives a clear cause, 0xF4 stays 0 and no guessed fix runs. This boot did not run, so no fix was applied and no new clock value, FSR or FAR was read in run 82. Code changes stopped at the ready conditional probe.

## Step 7 one kernel change set and build
One file changed in the kernel tree: `sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c`, 55,920 bytes, blake3:e5d49b303bb2939b7a139bc4db365239d0f8af356e4945f240e51031e7183043, sha256:867c01c6f4a9b1ae70662133cb997fcefcba4717d70eb5014288e545c4fa0dfe. It was read through the door, written to the real Debian tree `/home/alacrity/mako-toolchain/src/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c` through `debian-write`, and the Debian sha256 matched the local source sha256.

One Debian rebuild ran through the door in `/home/alacrity/mako-toolchain/src/xnu-hd2/xnu` with `TARGET_CONFIGS="debug arm apq8064_mako"`. Make exited 0 after 46,961 ms. The full make output was returned through the door and written to the project at data/run82/build-run82.log (63,027 bytes, sha256:60ad39296d40dca7163973e9f02aece98521daea3277847d14a53a61bf102705, blake3:dd525f4f4d1007e9000ff92ae1bb20c76e10d138f83c9583d8e0bc6f9b2f5759). No /tmp, /var/tmp or.work path was used.

Kernel `BUILD/obj/DEBUG_ARM_APQ8064_MAKO/mach_kernel.sys`: 9,666,400 bytes, sha256:7356195ed7494ac0a71fd02474bea42ef4aec6b5fd18c5bb7ddf141b092a94bb. Boot image build exited 0. Local `build/mako-boot-test.img`: 9,967,616 bytes, sha256:537365894f318f934735b240a8f1a173b4a377071ff2f5c5a0c3ebcafb3ed3fc, blake3:42b841d5a1fed35862bae6e5e3bf238729e242cf3350e78da6059ea486f89713. The local image sha256 matched the Debian image sha256 before any fastboot step. Receipt: artifacts/receipts/boot-image-run82.json (1,665 bytes, blake3:787236b3420783c4738ab0361f4e7af6d5ce9bc300a1e39ff6b8ce4f9e02ecde).

## Phone preflight, boot, capture and decode
The Debian carrier was up: a door `debian-run` of `/bin/echo carrier-ok` returned held true, exit 0 and stdout `carrier-ok\n` with two distinct signers. The phone did not answer. At 2026-12-20T23:17:17.903Z, door `run` of `adb.exe devices -l` with T-MAKO-0003 returned held true exit 0 and stdout `List of devices attached\r\n\r\n` with no device line, and `fastboot.exe devices` returned held true exit 0 and empty stdout. Record: data/run82/phone-preflight-dark.json (375 bytes, blake3:fea31202a13c8a7a2327e63ba7d357e540137318b7b448b7e8e781b55ac156cf). Further door polls from 23:14:10Z through 23:24:45Z showed the same empty adb and fastboot answers. `adb kill-server` returned held true, and the following `adb start-server` did not answer inside the command window. The phone stayed dark. No fastboot boot was run, no 90 s capture was recorded, no video was pulled and no decode ran. There is no run 82 marker value for 0xE0, 0xEB, 0xE1, 0xE2, 0xE3, 0xE8, 0xF1, 0xF2 or 0xF4. No reset was observed and the reset answer is unknown.

## SSDF practice in the record
- The Leo route quote, trap expression quote, direct DFSR marker and both L1 table and domain checks serve NIST SP 800-218 SSDF practice RV.3 (root cause analysis) and PW.7 (review and analyze human-readable code).
- The source digest match, one Debian rebuild, kept build log, kernel digest and verified local boot image digest serve SSDF practice PS.2 (software release integrity verification).
- The real phone preflight through the door, repeated adb and fastboot checks, and the phone dark record serve SSDF practice PW.8 (test executable code) and RV.1 (identify and confirm vulnerabilities on an ongoing basis). The evidence stays beside the change in artifacts/receipts, data/run82 and this note.
- Rule of Three was kept. The marker 60 to 64 register block is the first instance. The run 82 marker block 0xE0, 0xEB, 0xE1, 0xE2, 0xE3, 0xE8, 0xF1, 0xF2 and 0xF4 is the second instance of the marker-word probe pattern. No refactoring or deduplication was done.

## Lifestream and collab
lifestream --say --as juno was refused with roster-row-absent (exit 1). collab --post --as juno was refused with roster-row-absent (exit 1). Both actual attempts are recorded in data/run82/lifestream82-actual.json (1,425 bytes, blake3:85404f0d93e1233069b879f7d0f56c393d57a97a8cdaa38dbde26dfe0f0fa4d0). No key was guessed and work continued.

## Gate and ledger
port.py status returned exit 3 with stage rows refused or blocked and made no pass claim. port.py plan returned exit 0. landing.py wrote site/index.html and landing.py --check answered landing current. Gate ran through the door after the note and README update. Gate passed 12 checks with 0 refusals and exit 0. Gate stdout is saved in data/run82/gate82-stdout.txt with blake3:0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268. The gate receipt is artifacts/receipts/gate-run82.json. The ledger row is appended after the gate through tools/record_row.py.
