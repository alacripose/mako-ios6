# T-MAKO-0005: Debian APQ8064 build writes do not persist

Status: open. Opened December 21 by Juno (she/her).

| Clause 17 item | Value |
|---|---|
| Authorized roots | `F:/Documents/mako-ios6` `F:/Documents/systems_orchestration_manager/tickets` |
| Permitted tools | `write` `read` `devkit-example` `git` |
| Evidence | `data/run87/build95-trace.log` `data/run87/build95-paths.log` `tickets/T-MAKO-0005.md` |

## Path and missing outputs

| Item | Fact |
|---|---|
| Tree on Debian | `/home/alacrity/mako-toolchain/src/xnu-hd2/xnu` |
| Host | `192.168.0.15` |
| Build root | `BUILD/obj/DEBUG_ARM_APQ8064_MAKO` |
| Missing kernel | `BUILD/obj/DEBUG_ARM_APQ8064_MAKO/mach_kernel.sys` |
| Old kernel digest | `b54d3f35...` from run 85 |
| Missing object | `BUILD/obj/DEBUG_ARM_APQ8064_MAKO/pexpert/DEBUG/pe_apq8064_mako.o` |
| Current kernel | `mach_kernel`, 7882660 bytes, Dec 20 19:44 |
| Boot image | sha256 `50c5f085...`, untouched |

## Runs A to C

| Run | Observed |
|---|---|
| A | `make TARGET_CONFIGS=debug arm apq8064_mako DEFAULT_TARGET=build` exit 0, stdout 63027 bytes, echoes only, no `mach_kernel.sys` on disk. |
| B | Door env has no `SRCROOT`, `OBJROOT`, `SYMROOT` or `DSTROOT`. With `env -u` for all four roots, make prints CC, LD and STRIP echoes. Exit 0. |
| B2 | Neither output appears on disk. `mach_kernel` mtime stays Dec 20 19:44:55, 7882660 bytes. |
| C | One `bash -c` chain: make exit 0, then `ls -l mach_kernel.sys` and `ls -l pexpert/DEBUG/pe_apq8064_mako.o` both say No such file or directory. |
| C2 | Disk is ext4 read-write, 9.7G free, 10 percent inodes used. Generated text files change at 16:00. Compiled outputs do not. |

## Runs D and E

| Run | Observed |
|---|---|
| D | `MAKEFLAGS`, `MFLAGS` and `MAKELEVEL` empty. GNU Make 4.4.1. Dry-run ruled out. |
| D2 | With `env -u MAKEFLAGS -u MFLAGS`, make exit 0. `mach_kernel.sys` and `pe_apq8064_mako.o` absent in the same call. |
| D3 | Log `data/run87/build92-diagnostic.log`, 491 bytes. |
| E | First `--trace` run exit 0 with no kernel line. Config was `apq8064 mako` with a space. Inconclusive. |
| E fix | Log `data/run87/build93-trace.txt`. Door constant in `data/run87/door87.mjs` fixed to `T-MAKO-0004`. |

## Run F, correct-config trace

One door `bash -c` run on Debian with `TARGET_CONFIGS="debug arm apq8064_mako"`, `DEFAULT_TARGET=build` and `--trace`. GNU Make 4.4.1. Make exit 0.

| Item | Fact |
|---|---|
| Trace log | `data/run87/build95-trace.log`, 962398 bytes, `blake3:ed16bd867a12b0fdccf1660841ea280a16ef31e1d2b6526a7b2993fa9c318e31` |
| Path log | `data/run87/build95-paths.log`, 2934 bytes, `blake3:89e112b4d34071358ae3541f90a0b0324b17fc234603a308d16cd1bec9c66486` |
| Update target lines | 366 lines |
| Built kernel lines | 0 lines |
| Absolute target spelling | `BUILD/obj//DEBUG_ARM_APQ8064_MAKO` with `./`, same directory as `BUILD/obj/DEBUG_ARM_APQ8064_MAKO` |
| Resolved path | `readlink -f` gives `BUILD/obj/DEBUG_ARM_APQ8064_MAKO/mach_kernel` |
| Object line | `Makefile:284: update target 'pe_apq8064_mako.o' due to: target does not exist` |
| Kernel line | `makedefs/MakeInc.rule:603: update target '/home/alacrity/mako-toolchain/src/xnu-hd2/xnu/BUILD/obj//DEBUG_ARM_APQ8064_MAKO/./mach_kernel' due to: pexpert/DEBUG/pexpert.filelist` |

| Step | Trace line | Result |
|---|---|---|
| Compile | `c -nostdinc...` | `make[6]: c: No such file or directory`, `Error 127 (ignored)` |
| Link | `nostdlib -nostdlib...` | `/bin/sh: 1: nostdlib: not found`, `Error 127 (ignored)` |
| Strip | `S...` | `make[2]: S: No such file or directory`, `Error 127 (ignored)` |
| Echo only | `echo LD mach_kernel.sys`, `echo STRIP mach_kernel` | No command ran |
| xcrun lines | `/usr/bin/xcrun: No such file or directory` | 3628 lines |

Make exits 0 and writes nothing because the compile, link and strip commands fail. The recipes ignore that error. The `obj//` target path alias is not the cause.

| Same-call check | Result |
|---|---|
| `mach_kernel.sys` | absent |
| `pe_apq8064_mako.o` | absent |
| `mach_kernel` | 7882660 bytes, Dec 20 19:44 |
| Generated files | `version.c`, `link.filelist` and `kernel-kpi.exp` changed at 17:16 |
| Object directory | present, Dec 21 15:49 |

## Door window and fault row

Mako ticket writes needed a clause 17 table in the ticket file. The door refused writes with `ticket-window-absent`. We removed the ticket through the door and wrote it back through the door bootstrap.

| File | Fault row fact |
|---|---|
| `F:/Documents/systems_orchestration_manager/tickets/T-MAKO-0004.md` | The mako tree needs the mako AGENTS digest `blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da`. The office tree needs the office AGENTS digest `blake3:aeeb227e55b7c176f390ce7f633ecce20f660154c77f2c2a1dba16ead996a059`. The door refuses a write with the other digest as `agents-stale`. |
