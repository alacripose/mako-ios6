# T-MAKO-0005 for Buffy

Branch from main `2665a624`.

## Run F, correct-config trace

One door run on Debian with `TARGET_CONFIGS="debug arm apq8064_mako"`, `DEFAULT_TARGET=build` and `--trace`. Make exit 0.

| Item | Fact |
|---|---|
| Trace log | `data/run87/build95-trace.log`, 962398 bytes, `blake3:ed16bd867a12b0fdccf1660841ea280a16ef31e1d2b6526a7b2993fa9c318e31` |
| Path log | `data/run87/build95-paths.log`, 2934 bytes |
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

## Other facts

| Item | Fact |
|---|---|
| Make env | `MAKEFLAGS`, `MFLAGS` and `MAKELEVEL` empty. GNU Make 4.4.1. Dry-run ruled out. |
| Diagnostic log | `data/run87/build92-diagnostic.log` |
| Office window | `F:/Documents/systems_orchestration_manager/tickets/T-MAKO-0005.md` carries the clause 17 table |
| Office fault row | `tickets/T-MAKO-0004.md` now carries the agents-stale fact with both AGENTS digests |
| Door constant | `data/run87/door87.mjs` has `T-MAKO-0004` |
| Prose gate on ticket | pass, 0 findings, 112 strings read |
| Prose gate on this body | pass, 0 findings, 70 strings read |
| Limit | Kernel not rebuilt. No boot ran. Boot image stays at `50c5f085...`. |
