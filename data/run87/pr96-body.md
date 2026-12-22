# T-MAKO-0006 for Buffy

| Branch | `feat/T-MAKO-0006-tool-vars-and-fail-loud` from main `bb688246921173103ee944a0236cf5bf21c15f56` |
|---|---|

## Answer: why c, nostdlib and S, and why make exits 0

The Linux branch pins `XCRUN` to `/usr/bin/xcrun`. Debian has no such file. Every tool call returns empty.

| Tool line | Quoted line |
|---|---|
| `MakeInc.cmd:230` | `export CC := $(shell $(XCRUN) -sdk $(SDKROOT) -find clang)` |
| `MakeInc.cmd:233` | `export CXX := $(shell $(XCRUN) -sdk $(SDKROOT) -find clang++)` |
| `MakeInc.cmd:240` | `export LD := $(shell $(XCRUN) -sdk $(SDKROOT) -find ld)` |
| `MakeInc.cmd:246` | `export STRIP := $(shell $(XCRUN) -sdk $(SDKROOT) -find strip)` |
| `MakeInc.cmd:268` | `export MIG := $(shell $(XCRUN) -sdk $(SDKROOT) -find mig)` |
| `MakeInc.cmd:302` | `export HOST_CC := $(shell $(XCRUN) -sdk $(HOST_SDKROOT) -find clang)` |
| `MakeInc.def:250` | `KCC  := $(CC)` |
| `MakeInc.def:251` | `KC++ := $(CXX)` |
| `MakeInc.def:466` | `LD	= $(KC++) -nostdlib` |
| `MakeInc.rule:524` | `C_RULE_1A=$(_v)${KCC} -c ${filter-out ${$@_CFLAGS_RM}, ${CFLAGS} ${CWARNFLAGS}} -MD ${$@_CFLAGS_ADD} ${$@_CWARNFLAGS_ADD} ${INCFLAGS} ${$@_INCFLAGS}` |
| `MakeInc.rule:623` | `$(_v)$(STRIP) $(STRIP_FLAGS) $(TARGET)/mach_kernel.sys -o $(TARGET)/mach_kernel` |

With the tool word empty, make takes the next option hyphen as its ignore-errors prefix. It then runs the rest as the command: `c`, `nostdlib`, `S`. That same prefix ignores the recipe error, so make exits 0 and writes nothing.

## Tools injected and proven in the same call

All tools come from `/home/alacrity/mako-toolchain` and `/usr`.

| Variable | Value | Debian `--version` answer |
|---|---|---|
| `CC` | `/home/alacrity/mako-toolchain/bin/clang-armv7` | `Debian clang version 19.1.7 (3+b1)`, target `armv7-apple-darwin`, rc 0 |
| `CXX` | `/home/alacrity/mako-toolchain/bin/clang++-armv7` | `Debian clang version 19.1.7 (3+b1)`, target `armv7-apple-darwin`, rc 0 |
| `LD` | `/home/alacrity/mako-toolchain/bin/ld64-driver` | clang version line, rc 0 |
| `STRIP` | `/home/alacrity/mako-toolchain/prefix/bin/arm-apple-darwin11-strip` | `unrecognized option: --version`, rc 1 |
| `NM` | `/home/alacrity/mako-toolchain/prefix/bin/arm-apple-darwin11-nm` | `invalid argument --`, rc 1 |
| `AR` | `/home/alacrity/mako-toolchain/prefix/bin/arm-apple-darwin11-ar` | usage text, rc 1 |
| `RANLIB` | `/home/alacrity/mako-toolchain/prefix/bin/arm-apple-darwin11-ranlib` | `unknown option character`, rc 1 |
| `LIBTOOL` | `/home/alacrity/mako-toolchain/prefix/bin/arm-apple-darwin11-libtool` | `unknown option character`, rc 1 |
| `LIPO` | `/home/alacrity/mako-toolchain/prefix/bin/arm-apple-darwin11-lipo` | `unknown flag: --version`, rc 1 |
| `OTOOL` | `/home/alacrity/mako-toolchain/prefix/bin/arm-apple-darwin11-otool` | `otool(1): Apple Inc. version cctools-1035.1.102`, rc 0 |
| `MIG` | `/home/alacrity/mako-toolchain/prefix/bin/mig` | empty output, rc 0 |
| `MIGCOM` | `/home/alacrity/mako-toolchain/prefix/libexec/migcom` | `unknown/unsupported flag: '--version'`, rc 1 |
| `UNIFDEF` | `/usr/bin/unifdef` | `invalid option -- '-'`, rc 2 |
| `HOST_CC` | `/home/alacrity/mako-toolchain/bin/hostcc` | `Debian clang version 19.1.7 (3+b1)`, target `x86_64-pc-linux-gnu`, rc 0 |
| `HOST_FLEX` | `/usr/bin/flex` | `flex 2.6.4`, rc 0 |
| `HOST_BISON` | `/usr/bin/bison` | `bison (GNU Bison) 3.8.2`, rc 0 |
| `HOST_GM4` | `/usr/bin/m4` | `m4 (GNU M4) 1.4.19`, rc 0 |
| `XCRUN` | `/home/alacrity/mako-toolchain/bin/xcrun` | `/bin/true` from shim fallback, rc 0 |

`command -v gm4` returns rc 1 and empty on Debian, so `HOST_GM4` uses present `m4`. Every value passed `command -v` with rc 0 in the same call as the build.

## xcrun shim and overrides

We use the existing shim `/home/alacrity/mako-toolchain/bin/xcrun` and pass it as `XCRUN` on the make command line. It answers `-find` for the clang, cctools, bootstrap and host tools it holds.

It falls back to `/bin/true` for other names. This choice needs no `/usr/bin` write.

The Linux branch overwrites an environment `XCRUN` value with `/usr/bin/xcrun`. A make command-line value wins over `:=`. `MakeInc.def` also overwrites an environment `LD` value with `LD = $(KC++) -nostdlib`.

The bare cctools linker as `LD` made clang call GNU ld and fail with `unrecognised emulation mode: llvm`. We pass `LD=/home/alacrity/mako-toolchain/bin/ld64-driver` on the make command line instead. The driver drops `-Wl,-pie` and `-pie`.

## Fail-loud proof

`data/run87/build96.sh` scans make output for missing-command lines. It prints `BUILD96_LOUD_FAIL` and exits 97.

| Old broken proof item | Fact |
|---|---|
| Patterns | `Error 127`, `: not found`, `command not found`, `: No such file or directory` |
| Output | `make_exit=0`, `BUILD96_LOUD_FAIL`, `WRAPPER_EXIT=97` |
| Error line | `8162:make[3]: *** [.../config/Makefile:100: .../BSDKernel.symbolset] Error 127` |
| Log | `data/run87/build96-old-broken.log`, 719696 bytes, `blake3:6143854186a625ef03080b982b1ecfe4ccdf3da6cab756ead3af755f5adb7e16` |

## Real build result

`TARGET_CONFIGS="debug arm apq8064_mako"`, `DEFAULT_TARGET=build`, all tools in env, `XCRUN` and `LD` on the make command line. Wrapper: `make_exit=0`, `BUILD96_OK`, `real_wrapper_rc=0`.

| Result item | Fact |
|---|---|
| Log | `data/run87/build96.log`, 536480 bytes, `blake3:6139711f5b1d34e49db310c9749636334ee42db835838d971dc52e8f52b56ae3` |
| `mach_kernel.sys` | 9671080 bytes, sha256 `5cb01f9ea80713ced74190759da81d40d9e9581772d352ea3be517729dca9fca`, Mach-O armv7 executable, flags `NOUNDEFS` |
| `pe_apq8064_mako.o` | 63620 bytes, sha256 `8edae09e7f66195765f4f69130117a38ea291d4caa8a158d61b8c30c6afea5e5`, Mach-O armv7 object |

Hashes stayed the same after the old broken run. No boot ran. No step touched the boot image.

## Other facts

| Item | Fact |
|---|---|
| Lifestream | Server started through door at `192.168.0.2:8842`, handback posted as juno. Held true, signed by 2 distinct keys, `message_digest` `blake3:ed947df39ff5cde7dcb107ddfe76a387d1d9474ecae653d12596cafc1b4242a5`. Server stopped. |
| Refusals | One `debian-arg-refused` over the 4096 byte arg cap. One `debian-write-failed` on absent directory and one `debian-transport-failed` WSL memory error. All resolved through the door. |
| Prose gate | Pass, 0 findings on ticket and this body, log `data/run87/prose-gate96.log` |
| Ticket | `tickets/T-MAKO-0006.md` |
| Evidence | `logs/evidence/2026-12-22-run96-T-MAKO-0006.jsonl` |
| Limit | No boot, no boot image change |
