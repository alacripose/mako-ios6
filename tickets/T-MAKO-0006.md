# T-MAKO-0006: Debian APQ8064 build tool variables and fail-loud wrapper

Status: open. Opened December 21 by Juno (she/her).

| Branch | feat/T-MAKO-0006-tool-vars-and-fail-loud, cut from main at `bb688246921173103ee944a0236cf5bf21c15f56` |
|---|---|

| Clause 17 item | Value |
|---|---|
| Authorized roots | `F:/Documents/mako-ios6` `F:/Documents/systems_orchestration_manager/tickets` |
| Permitted tools | `write` `read` `devkit-example` `git` `script` `debian-run` `debian-read` `debian-write` `run` |
| Evidence | `data/run87/recon96b.log` `data/run87/build96.log` `data/run87/build96-old-broken.log` `logs/evidence/2026-12-22-run96-T-MAKO-0006.jsonl` `tickets/T-MAKO-0006.md` |

## Run 96, tool choice lines

| Item | Value |
|---|---|
| Tree on Debian | `/home/alacrity/mako-toolchain/src/xnu-hd2/xnu` |
| Host | `192.168.0.15` |

| File and line | Quoted line |
|---|---|
| `MakeInc.cmd:207` | `export XCRUN := /usr/bin/xcrun` |
| `MakeInc.cmd:213` | `export SDKROOT_RESOLVED := $(shell $(XCRUN) --show-sdk-path)` |
| `MakeInc.cmd:230` | `export CC := $(shell $(XCRUN) -sdk $(SDKROOT) -find clang)` |
| `MakeInc.cmd:233` | `export CXX := $(shell $(XCRUN) -sdk $(SDKROOT) -find clang++)` |
| `MakeInc.cmd:240` | `export LD := $(shell $(XCRUN) -sdk $(SDKROOT) -find ld)` |
| `MakeInc.cmd:243` | `export AS := $(shell $(XCRUN) -sdk $(SDKROOT) -find as)` |
| `MakeInc.cmd:246` | `export STRIP := $(shell $(XCRUN) -sdk $(SDKROOT) -find strip)` |
| `MakeInc.cmd:249` | `export LIPO := $(shell $(XCRUN) -sdk $(SDKROOT) -find lipo)` |
| `MakeInc.cmd:252` | `export LIBTOOL := $(shell $(XCRUN) -sdk $(SDKROOT) -find libtool)` |
| `MakeInc.cmd:255` | `export NM := $(shell $(XCRUN) -sdk $(SDKROOT) -find nm)` |
| `MakeInc.cmd:268` | `export MIG := $(shell $(XCRUN) -sdk $(SDKROOT) -find mig)` |
| `MakeInc.cmd:274` | `export UNIFDEF := $(shell $(XCRUN) -sdk $(SDKROOT) -find unifdef)` |
| `MakeInc.cmd:292` | `SEG_HACK := $(shell $(XCRUN) -sdk $(SDKROOT) -find setsegname)` |
| `MakeInc.cmd:293` | `KEXT_CREATE_SYMBOL_SET := $(shell $(XCRUN) -sdk $(SDKROOT) -find kextsymboltool)` |
| `MakeInc.cmd:302` | `export HOST_CC := $(shell $(XCRUN) -sdk $(HOST_SDKROOT) -find clang)` |
| `MakeInc.cmd:305` | `export HOST_FLEX := $(shell $(XCRUN) -sdk $(HOST_SDKROOT) -find flex)` |
| `MakeInc.cmd:308` | `export HOST_BISON := $(shell $(XCRUN) -sdk $(HOST_SDKROOT) -find bison)` |
| `MakeInc.def:250` | `KCC  := $(CC)` |
| `MakeInc.def:251` | `KC++ := $(CXX)` |
| `MakeInc.def:466` | `LD	= $(KC++) -nostdlib` |
| `MakeInc.def:473` | `-nostdlib \` inside `export LDFLAGS_KERNEL_GEN` |
| `MakeInc.rule:524` | `C_RULE_1A=$(_v)${KCC} -c ${filter-out ${$@_CFLAGS_RM}, ${CFLAGS} ${CWARNFLAGS}} -MD ${$@_CFLAGS_ADD} ${$@_CWARNFLAGS_ADD} ${INCFLAGS} ${$@_INCFLAGS}` |
| `MakeInc.rule:623` | `$(_v)$(STRIP) $(STRIP_FLAGS) $(TARGET)/mach_kernel.sys -o $(TARGET)/mach_kernel` |

`MakeInc.cmd` has no line for `AR`, `RANLIB`, `MIGCOM` or `HOST_GM4`. `make -qp` shows `CC`, `CXX`, `KCC`, `KC++` and `STRIP` empty.

It also shows `MIG`, `LIPO`, `LIBTOOL`, `NM`, `UNIFDEF`, `HOST_CC`, `HOST_FLEX` and `HOST_BISON` empty. It lists `LD = $(KC++) -nostdlib` and `AR = ar`.

Debian answers `No such file or directory` for `/usr/bin/xcrun`. The local host has no `/usr/bin/xcrun` file either.

## Why the words lost their first letters

The `MakeInc.cmd` Linux branch pins `XCRUN` to missing `/usr/bin/xcrun`. Every `-find` call returns empty. With `CC` and `CXX` empty, `KCC`, `KC++` and `LD` carry no tool word.

Make takes the next option hyphen as its ignore-errors prefix and runs the rest. The commands become `c` from `-c`, `nostdlib` from `-nostdlib` and `S` from `-S`. That prefix also makes make ignore the recipe error, so make exits 0 and writes nothing.

Run F trace lines appear in `data/run87/build95-trace.log`.

| Step | Command text | Trace result |
|---|---|---|
| Compile | `c -nostdinc...` | `make[6]: c: No such file or directory`, `Error 127 (ignored)` |
| Link | `nostdlib -nostdlib...` | `/bin/sh: 1: nostdlib: not found`, `Error 127 (ignored)` |
| Strip | `S.../mach_kernel.sys -o.../mach_kernel` | `make[2]: S: No such file or directory`, `Error 127 (ignored)` |

## Injected tools and proof

One door run wrote `run87tools/real96.sh` to Debian. That script exports every tool in the same call as the build. It also runs `command -v` and `--version` for each value.

Log: `data/run87/build96.log`.

| Variable | Value | command -v | Debian `--version` answer |
|---|---|---|---|
| `CC` | `/home/alacrity/mako-toolchain/bin/clang-armv7` | `/home/alacrity/mako-toolchain/bin/clang-armv7` | `Debian clang version 19.1.7 (3+b1)`, target `armv7-apple-darwin`, rc 0 |
| `CXX` | `/home/alacrity/mako-toolchain/bin/clang++-armv7` | same | `Debian clang version 19.1.7 (3+b1)`, target `armv7-apple-darwin`, rc 0 |
| `LD` | `/home/alacrity/mako-toolchain/bin/ld64-driver` | same | clang version line, rc 0. It runs `/usr/bin/clang-19 -target armv7-apple-darwin --ld-path=/home/alacrity/mako-toolchain/prefix/bin/arm-apple-darwin11-ld` |
| `STRIP` | `/home/alacrity/mako-toolchain/prefix/bin/arm-apple-darwin11-strip` | same | `unrecognized option: --version` and usage, rc 1 |
| `NM` | `/home/alacrity/mako-toolchain/prefix/bin/arm-apple-darwin11-nm` | same | `invalid argument --` and usage, rc 1 |
| `AR` | `/home/alacrity/mako-toolchain/prefix/bin/arm-apple-darwin11-ar` | same | usage text, rc 1 |
| `RANLIB` | `/home/alacrity/mako-toolchain/prefix/bin/arm-apple-darwin11-ranlib` | same | `unknown option character` and usage, rc 1 |
| `LIBTOOL` | `/home/alacrity/mako-toolchain/prefix/bin/arm-apple-darwin11-libtool` | same | `unknown option character` and usage, rc 1 |
| `LIPO` | `/home/alacrity/mako-toolchain/prefix/bin/arm-apple-darwin11-lipo` | same | `unknown flag: --version`, rc 1 |
| `OTOOL` | `/home/alacrity/mako-toolchain/prefix/bin/arm-apple-darwin11-otool` | same | `otool(1): Apple Inc. version cctools-1035.1.102`, rc 0 |
| `MIG` | `/home/alacrity/mako-toolchain/prefix/bin/mig` | same | empty output, rc 0 |
| `MIGCOM` | `/home/alacrity/mako-toolchain/prefix/libexec/migcom` | same | `unknown/unsupported flag: '--version'`, rc 1 |
| `UNIFDEF` | `/usr/bin/unifdef` | same | `invalid option -- '-'` and usage, rc 2 |
| `HOST_CC` | `/home/alacrity/mako-toolchain/bin/hostcc` | same | `Debian clang version 19.1.7 (3+b1)`, target `x86_64-pc-linux-gnu`, rc 0 |
| `HOST_FLEX` | `/usr/bin/flex` | same | `flex 2.6.4`, rc 0 |
| `HOST_BISON` | `/usr/bin/bison` | same | `bison (GNU Bison) 3.8.2`, rc 0 |
| `HOST_GM4` | `/usr/bin/m4` | `/usr/bin/m4` | `m4 (GNU M4) 1.4.19`, rc 0 |
| `XCRUN` | `/home/alacrity/mako-toolchain/bin/xcrun` | same | `/bin/true` from shim fallback, rc 0 |

`command -v gm4` returns rc 1 and empty on Debian, so `HOST_GM4` uses present `/usr/bin/m4`. `MIGCC` is also exported as `/home/alacrity/mako-toolchain/bin/clang-armv7` because the `mig` script needs a C compiler.

## xcrun shim and command-line overrides

We chose the existing toolchain shim `/home/alacrity/mako-toolchain/bin/xcrun` and set `XCRUN` on the make command line. The shim answers `-find` for the clang, cctools, bootstrap and host tools it holds.

It falls back to `/bin/true` for other names. This choice needs no `/usr/bin` write.

The Linux branch overwrites an environment `XCRUN` value with `/usr/bin/xcrun`. A make command-line value wins over `:=`.

`MakeInc.def` sets `LD = $(KC++) -nostdlib`, so an environment `LD` value also fails. The first real run injected the bare cctools linker as `LD`.

Make ignored that value and ran `clang++-armv7` as linker driver. That driver called `/usr/bin/ld`, which failed with an emulation error.

| Attempt 1 item | Fact |
|---|---|
| Log | `data/run87/build96-attempt1.log`, 540542 bytes, `blake3:50cac36f324fa6af1b52645eb21b9c6b1aae5816eaa8457de3a306edbdd8a9ff` |
| Error | `/usr/bin/ld: unrecognised emulation mode: llvm` |
| Fix | Pass `LD=/home/alacrity/mako-toolchain/bin/ld64-driver` on the make command line |

That driver drops `-Wl,-pie` and `-pie`, as the toolchain intends for old cctools.

## Fail-loud wrapper

`data/run87/build96.sh` runs make into a log and scans for missing-command lines. It prints `BUILD96_LOUD_FAIL` with matching lines and exits 97. The usual ld warning lacks a colon before `not found`, so it does not match.

The wrapper ran the old broken command with no tool injection. Make exited 0 and the wrapper exited 97.

| Old broken proof item | Fact |
|---|---|
| Patterns | `Error 127`, `: not found`, `command not found`, `: No such file or directory` |
| Command | `run87tools/old96run.sh` with `TARGET_CONFIGS="debug arm apq8064_mako"` and `DEFAULT_TARGET=build` |
| Output | `make_exit=0`, `BUILD96_LOUD_FAIL`, `WRAPPER_EXIT=97` |
| Error line | `8162:make[3]: *** [.../config/Makefile:100: .../BSDKernel.symbolset] Error 127` |
| Log | `data/run87/build96-old-broken.log`, 719696 bytes, `blake3:6143854186a625ef03080b982b1ecfe4ccdf3da6cab756ead3af755f5adb7e16` |
| Proof output | `data/run87/build96-old-proof.txt` |

## Real build result

The final door run passed all tools in the environment. It passed `XCRUN` and `LD` on the make command line. The wrapper printed `make_exit=0`, `BUILD96_OK` and `real_wrapper_rc=0`.

| Result item | Fact |
|---|---|
| Log | `data/run87/build96.log`, 536480 bytes, `blake3:6139711f5b1d34e49db310c9749636334ee42db835838d971dc52e8f52b56ae3` |
| Build lines | `4596:LD mach_kernel.sys`, `4597:ld: warning: directory not found for option '-F/System/Library/Frameworks/'`, `4599:STRIP mach_kernel` |

| Output | Fact |
|---|---|
| `BUILD/obj/DEBUG_ARM_APQ8064_MAKO/mach_kernel.sys` | 9671080 bytes, sha256 `5cb01f9ea80713ced74190759da81d40d9e9581772d352ea3be517729dca9fca`, mtime 2026-12-21 17:54:08 -0700, Mach-O armv7 executable flags `NOUNDEFS` |
| `BUILD/obj/DEBUG_ARM_APQ8064_MAKO/pexpert/DEBUG/pe_apq8064_mako.o` | 63620 bytes, sha256 `8edae09e7f66195765f4f69130117a38ea291d4caa8a158d61b8c30c6afea5e5`, mtime 2026-12-21 17:51:01 -0700, Mach-O armv7 object flags `SUBSECTIONS_VIA_SYMBOLS` |
| `BUILD/obj/DEBUG_ARM_APQ8064_MAKO/mach_kernel` | 7882660 bytes, mtime 2026-12-21 17:54:08 -0700 |

Hashes stayed the same after the old broken run. No boot ran and no step touched the boot image.

## Lifestream

The stream server started through the door binary from the office root. The server log records the TLS desk listener.

| Lifestream item | Fact |
|---|---|
| Start | `DESK_TLS=1 DESK_TLS_ADDR=192.168.0.2 DESK_TLS_PORT=8842`, `stream 8741` |
| Server log | `data/run87/stream96.log`, 413 bytes, `blake3:cffc47c8d28a5ee5edc800cc6fdc4ed647e2f1422413080027112226882c598b` |
| Post | `door lifestream --say --as juno --ticket T-MAKO-0006@mako-ios6`, held true, member `juno` |
| Frame | `frame_verified 5f05e8a488bfd36fbea1d9852b1ed1aa802974a4e8b569ba302baa0c46e1691e signed by 2 distinct keys` |
| Digest | `message_digest blake3:ed947df39ff5cde7dcb107ddfe76a387d1d9474ecae653d12596cafc1b4242a5` |
| Handback text | `data/run87/handback96.md`, `blake3:c5351c3a45e4a6349be97152d480eb02932ba6594d0c3aa3994e3dbf578a1de6` |
| Stop | Server stopped after the post |

The handback posted through the door. The server stopped after the post. No refusal occurred after the server started.

## Refusals in this run

| Code | Detail | Resolution |
|---|---|---|
| `debian-arg-refused` | Door `debian-run` argument cap is 4096 bytes. The combined tool proof script was longer. | Wrote scripts with door `debian-write` and ran short paths. |
| `debian-write-failed` | `tee exited Some(1) for /home/alacrity/mako-toolchain/src/xnu-hd2/xnu/run87tools/proof96.sh` because `run87tools` did not exist. | `mkdir -p` through door `debian-run`. |
| `debian-transport-failed` | `wsl.exe: Not enough memory resources are available to process this command. (os error 8)` on one call. | Retried the same call and it held. |

## Limits

No boot ran. The boot image stays untouched. The kernel and object are new Mach-O armv7 files on Debian.

| Limit item | Fact |
|---|---|
| Boot image sha256 | `50c5f08522f2686cc9623834c14f2d296a10d84c4ce97657d1251dbcd02cc57c` |
| Run F trace | `data/run87/build95-trace.log` keeps the first capture of `c`, `nostdlib` and `S` with `Error 127 (ignored)` |
| Old-broken log state | Later state with most objects current, make exit 0 and wrapper exit 97 |
