# T-MAKO-0007: Standalone Debian build and kernel shape check

Status: open. Opened December 22 by Juno (she/her).

| Item | Value |
|---|---|
| Branch | `feat/T-MAKO-0007-standalone-build-and-kernel-shape` |
| Base | `main` at `8efc37b9da0a3a93bc21735d0638ed7cab8edc50` |
| Mako ticket string | `T-MAKO-0007 agents=blake3:79205fdc58ba7947087c855208b05d1143aa8fcd01c6dd03a329022376025580@mako-ios6` |
| Office ticket string | `T-MAKO-0007 agents=blake3:aeeb227e55b7c176f390ce7f633ecce20f660154c77f2c2a1dba16ead996a059@mako-ios6` |

| Clause 17 item | Value |
|---|---|
| Authorized roots | `F:/Documents/mako-ios6` `F:/Documents/systems_orchestration_manager/tickets` |
| Permitted tools | `write` `read` `devkit-example` `git` `script` `debian-run` `debian-read` `debian-write` `run` |
| Evidence | `data/run97/` `tickets/T-MAKO-0007.md` |

## Authority read through the door

| Item | Fact |
|---|---|
| Contract | `F:/Documents/civilians/contracts/development_contract.md`, revision 1.2, 85367 bytes, 1965 lines, `blake3:ac4a8497980eeeb4cd2729784f65b8a3853363dd39731a3986c92a2a97ec6c81` |
| Contract ticket | `T-MAKO-0007@civilians` |
| Project AGENTS before edit | 31388 bytes, `blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da` |
| Project AGENTS after edit | 31654 bytes, `blake3:79205fdc58ba7947087c855208b05d1143aa8fcd01c6dd03a329022376025580` |

The contract read held with the digest `blake3:ac4a8497980eeeb4cd2729784f65b8a3853363dd39731a3986c92a2a97ec6c81`. I added the permanent path section after the AGENTS read.

## Permanent build paths

The standard Debian build entry is `tools/xnu-build/build.sh` beside `tools/xnu-build/env.sh` in this repository. The same two files live in the Debian xnu tree at `tools/xnu-build/`.

The wrapper sources `env.sh` and calls `make`. It passes the `XCRUN` and `LD` values from `env.sh` on the make command line.

| File | Repository path | Debian tree path | Bytes | sha256 |
|---|---|---|---|---|
| `env.sh` | `F:/Documents/mako-ios6/tools/xnu-build/env.sh` | `/home/alacrity/mako-toolchain/src/xnu-hd2/xnu/tools/xnu-build/env.sh` | 1012 | `8af22d33499190880293c1c23f97963ce8fff880a7b5149d41de1c8b98859268` |
| `build.sh` | `F:/Documents/mako-ios6/tools/xnu-build/build.sh` | `/home/alacrity/mako-toolchain/src/xnu-hd2/xnu/tools/xnu-build/build.sh` | 2129 | `6208598dec5b139fbc9b38256afffee8216bea9c5d809dad48868997373f2029` |

| BLAKE3 | Digest |
|---|---|
| `tools/xnu-build/env.sh` | `blake3:f600ffbc753e64378730b73ecc0c0abf0fc2d4a8b8e4bd6c46a87749fe7132df` |
| `tools/xnu-build/build.sh` | `blake3:62c341af5086bed9c592f64dee84c07e7ebd3b340a4a542020496e5a83470d63` |

The `/usr/bin` directory on Debian stayed untouched. The wrapper gets `XCRUN` from the existing shim at `/home/alacrity/mako-toolchain/bin/xcrun` in `env.sh`. `MakeInc` is not patched.

| Exit code | Meaning |
|---|---|
| 0 | Make exited 0 and the log has no missing-tool lines |
| 97 | The log has `Error 127`, `: not found`, `command not found` or `: No such file or directory` |
| 98 | Wrapper usage or setup error, such as an unknown argument or a missing `env.sh` |
| Other | Make failed without a missing-tool line, so the wrapper returns the make exit code |

`--no-env` is the regression mode for the old broken run. It skips `env.sh` and passes no tool values.

`--log PATH` selects the log path. A plain run takes no arguments.

## Tool proof and plain wrapper build

The clean environment check printed all 18 tool names as `<unset>`. The wrapper ran through `env -i PATH=/usr/bin:/bin HOME=/root /bin/bash .../tools/xnu-build/build.sh` with no arguments and no tool variables. The tool proof ran in the same door call after the build.

| Item | Fact |
|---|---|
| Wrapper output | `make_exit=0`, `BUILD97_OK: no Error 127 / not found lines; make exit 0`, `wrapper_exit=0` |
| Remote wrapper exit | `WRAPPER_EXIT=0` |
| Build log | `data/run97/build97.log`, 539841 bytes, `blake3:cc73ae6dd63d8081c08533fb2db27aabd90f024caefc7eda73f0517578a15fb3` |
| Proof file | `data/run97/build97-proof.txt`, 5857 bytes, `blake3:0df8cde6aa5f63f92e03d365ea9cc45719b7163fc98148d27c090a13d1b8fbe1` |
| Compile line | `4581:CC pe_apq8064_mako.o` |
| Link lines | `4601:LD mach_kernel.sys`, `4602:ld: warning: directory not found for option '-F/System/Library/Frameworks/'` |
| Strip line | `4604:STRIP mach_kernel` |
| Wrapper lines | `4613:make_exit=0`, `4614:BUILD97_OK: no Error 127 / not found lines; make exit 0`, `4615:wrapper_exit=0` |

| Tool variable | Resolved path | `command -v` | `--version` answer |
|---|---|---|---|
| `CC` | `/home/alacrity/mako-toolchain/bin/clang-armv7` | rc 0 | `Debian clang version 19.1.7 (3+b1)`, `Target: armv7-apple-darwin` |
| `CXX` | `/home/alacrity/mako-toolchain/bin/clang++-armv7` | rc 0 | `Debian clang version 19.1.7 (3+b1)`, `Target: armv7-apple-darwin` |
| `LD` | `/home/alacrity/mako-toolchain/bin/ld64-driver` | rc 0 | `Debian clang version 19.1.7 (3+b1)`, `Target: armv7-apple-darwin` |
| `STRIP` | `/home/alacrity/mako-toolchain/prefix/bin/arm-apple-darwin11-strip` | rc 0 | usage, rc 1 |
| `NM` | `/home/alacrity/mako-toolchain/prefix/bin/arm-apple-darwin11-nm` | rc 0 | usage, rc 1 |
| `AR` | `/home/alacrity/mako-toolchain/prefix/bin/arm-apple-darwin11-ar` | rc 0 | usage, rc 1 |
| `RANLIB` | `/home/alacrity/mako-toolchain/prefix/bin/arm-apple-darwin11-ranlib` | rc 0 | usage, rc 1 |
| `LIBTOOL` | `/home/alacrity/mako-toolchain/prefix/bin/arm-apple-darwin11-libtool` | rc 0 | usage, rc 1 |
| `LIPO` | `/home/alacrity/mako-toolchain/prefix/bin/arm-apple-darwin11-lipo` | rc 0 | unknown flag, rc 1 |
| `OTOOL` | `/home/alacrity/mako-toolchain/prefix/bin/arm-apple-darwin11-otool` | rc 0 | `otool(1): Apple Inc. version cctools-1035.1.102` |
| `MIG` | `/home/alacrity/mako-toolchain/prefix/bin/mig` | rc 0 | empty, rc 0 |
| `MIGCOM` | `/home/alacrity/mako-toolchain/prefix/libexec/migcom` | rc 0 | unknown flag, rc 1 |
| `UNIFDEF` | `/usr/bin/unifdef` | rc 0 | invalid option, rc 2 |
| `HOST_CC` | `/home/alacrity/mako-toolchain/bin/hostcc` | rc 0 | `Debian clang version 19.1.7 (3+b1)`, `Target: x86_64-pc-linux-gnu` |
| `HOST_FLEX` | `/usr/bin/flex` | rc 0 | `flex 2.6.4` |
| `HOST_BISON` | `/usr/bin/bison` | rc 0 | `bison (GNU Bison) 3.8.2` |
| `HOST_GM4` | `/usr/bin/m4` | rc 0 | `m4 (GNU M4) 1.4.19` |
| `XCRUN` | `/home/alacrity/mako-toolchain/bin/xcrun` | rc 0 | `/bin/true`, rc 0 |

## Changed-input rebuild

The precheck found `pe_apq8064_mako.o` absent on Debian, so the missing object was the changed input. I also touched `pexpert/arm/pe_apq8064_mako.c` through the door.

| Source item | Fact |
|---|---|
| Source mtime | `2026-12-21 18:26:01.039722783 -0700` |
| Source sha256 | `f9f19ba99eb5300595dbcb6d5bb2134a79461390d6ea109491f91c45b396d60d` |

| Output | Old | New |
|---|---|---|
| `mach_kernel.sys` sha256 | `5cb01f9ea80713ced74190759da81d40d9e9581772d352ea3be517729dca9fca` | `0510978ee98002152576980447e0ef50af40f7f1c4c25e37703b34537986e9d6` |
| `mach_kernel.sys` bytes | 9671080 | 9671080 |
| `mach_kernel.sys` mtime | `2026-12-21 17:54:08.830639149 -0700` | `2026-12-21 18:33:40.610675604 -0700` |

| Other output | Fact |
|---|---|
| `mach_kernel.sys` path | `/home/alacrity/mako-toolchain/src/xnu-hd2/xnu/BUILD/obj/DEBUG_ARM_APQ8064_MAKO/mach_kernel.sys` |
| New `file` line | `Mach-O armv7 executable, flags:<NOUNDEFS>` |
| `pe_apq8064_mako.o` | 63620 bytes, sha256 `8edae09e7f66195765f4f69130117a38ea291d4caa8a158d61b8c30c6afea5e5`, mtime `2026-12-21 18:33:39.466658302 -0700` |
| `pe_apq8064_mako.o` path | `/home/alacrity/mako-toolchain/src/xnu-hd2/xnu/BUILD/obj/DEBUG_ARM_APQ8064_MAKO/pexpert/DEBUG/pe_apq8064_mako.o` |
| `mach_kernel` | 7882660 bytes, sha256 `8d713c7f4bd41c6127e759c5403e84089da7843f8b9f3ba9b8791e850a1bc89b`, mtime `2026-12-21 18:33:40.654676269 -0700` |

```
mach_kernel.sys: Mach-O armv7 executable, flags:<NOUNDEFS>
pe_apq8064_mako.o: Mach-O armv7 object, flags:<SUBSECTIONS_VIA_SYMBOLS>
```

The new `mach_kernel.sys` sha256 differs from the old one. The object sha256 matches the previous object bytes from Run 96.

## Old-broken capture

The capture used `build.sh --no-env --log .../BUILD/xnu-build-old-broken.log` in a clean shell. All 18 tool variables were `<unset>` before the run. The object `pe_apq8064_mako.o` was absent.

| Filelist touch | Fact |
|---|---|
| Path | `pexpert/DEBUG/pexpert.filelist` |
| mtime before | `2026-12-21 17:51:01.223777979 -0700` |
| mtime after | `2026-12-21 18:31:32.100732023 -0700` |

| Item | Fact |
|---|---|
| Wrapper output | `make_exit=0`, `BUILD97_LOUD_FAIL`, `wrapper_exit=97` |
| Remote wrapper exit | `WRAPPER_EXIT=97` |
| Old-broken log | `data/run97/build97-old-broken.log`, 725166 bytes, `blake3:e7c835fee482ff1ee4e3664f7a8b3a65e07e26b67a06b8f2f5385f43c6784c56` |
| Proof file | `data/run97/build97-old-broken-proof.txt`, 3349 bytes, `blake3:96c9fc4b85fc2232be6312000db8e1b64132c426e9175223661741eec4f0bfb5` |
| Error 127 lines | `6457`, `8149`, `8184`, `8188`, `8220` |
| Kernel after this run | sha256 `5cb01f9e...`, 9671080 bytes, mtime `2026-12-21 17:54:08.830639149 -0700` |

Exact old-broken lines from `data/run97/build97-old-broken.log`:

```
6456:make[6]: c: No such file or directory
6457:make[6]: [Makefile:284: pe_apq8064_mako.o] Error 127 (ignored)
8182:LD mach_kernel.sys
8183:/bin/sh: 1: nostdlib: not found
8184:make[2]: [/home/alacrity/mako-toolchain/src/xnu-hd2/xnu/makedefs/MakeInc.rule:607: /home/alacrity/mako-toolchain/src/xnu-hd2/xnu/BUILD/obj//DEBUG_ARM_APQ8064_MAKO/./mach_kernel] Error 127 (ignored)
8186:STRIP mach_kernel
8187:make[2]: S: No such file or directory
8188:make[2]: [/home/alacrity/mako-toolchain/src/xnu-hd2/xnu/makedefs/MakeInc.rule:611: /home/alacrity/mako-toolchain/src/xnu-hd2/xnu/BUILD/obj//DEBUG_ARM_APQ8064_MAKO/./mach_kernel] Error 127 (ignored)
8220:make[3]: *** [/home/alacrity/mako-toolchain/src/xnu-hd2/xnu//config/Makefile:100: /home/alacrity/mako-toolchain/src/xnu-hd2/xnu/BUILD/obj//DEBUG_ARM_APQ8064_MAKO/BSDKernel.symbolset] Error 127
```

## Kernel shape from otool through door

`otool -hv` ran through the door on Debian.

| hv log | Fact |
|---|---|
| Path | `data/run97/otool97-hv.log` |
| Bytes | 264 |
| BLAKE3 | `blake3:8539394fdee332e597d87f83fd85518ae1f4495717ab41f21c8e442d70066053` |

```
Mach header
      magic  cputype cpusubtype  caps    filetype ncmds sizeofcmds      flags
   MH_MAGIC      ARM         V7  0x00     EXECUTE    13       2108   NOUNDEFS
```

`otool -l` ran through the door on Debian.

| l log | Fact |
|---|---|
| Path | `data/run97/otool97-l.log` |
| Bytes | 7100 |
| BLAKE3 | `blake3:d3b53745aba4fa7a2d75f12a26282ad23f72b44688600aa8abdb27a04bbd71d4` |

| Load command | Segment | `vmaddr` | `vmsize` | `fileoff` | `filesize` | Protections | Sections |
|---|---|---|---|---|---|---|---|
| 0 | `__TEXT` | `0x80001000` | `0x00661000` | 0 | 6688768 | max 5, init 5 | 5 |
| 1 | `__DATA` | `0x80662000` | `0x00072000` | 6688768 | 172032 | max 3, init 3 | 7 |
| 2 | `__KLD` | `0x806d4000` | `0x00002000` | 6864896 | 8192 | max 3, init 3 | 5 |
| 3 | `__LAST` | `0x806d6000` | `0x00000000` | 0 | 0 | max 3, init 3 | 1 |
| 4 | `__PRELINK_TEXT` | `0x806d6000` | `0x00000000` | 6873088 | 0 | max 3, init 3 | 1 |
| 5 | `__PRELINK_STATE` | `0x806d6000` | `0x00000000` | 6873088 | 0 | max 3, init 3 | 2 |
| 6 | `__PRELINK_INFO` | `0x806d6000` | `0x00000000` | 6873088 | 0 | max 3, init 3 | 1 |
| 7 | `__LINKEDIT` | `0x806d6000` | `0x002ac000` | 6873088 | 2797992 | max 1, init 1 | 0 |

| Segment | Section | `addr` | `size` | `offset` |
|---|---|---|---|---|
| `__TEXT` | `__text` | `0x80002000` | `0x005991d0` | 4096 |
| `__TEXT` | `__cstring` | `0x8059b1d0` | `0x000892ad` | 5874128 |
| `__TEXT` | `initcode` | `0x80625000` | `0x0000ab9c` | 6438912 |
| `__TEXT` | `__const` | `0x8062fba0` | `0x00031bb4` | 6482848 |
| `__TEXT` | `__constructor` | `0x80661754` | `0x00000264` | 6686548 |
| `__DATA` | `__nl_symbol_ptr` | `0x80662000` | `0x00001064` | 6688768 |
| `__DATA` | `__mod_init_func` | `0x80663064` | `0x00000004` | 6692964 |
| `__DATA` | `__const` | `0x80664000` | `0x00006464` | 6696960 |
| `__DATA` | `__data` | `0x8066a470` | `0x00020274` | 6722672 |
| `__DATA` | `__sysctl_set` | `0x8068b000` | `0x00000d2c` | 6856704 |
| `__DATA` | `__common` | `0x8068c000` | `0x00025364` | 0 |
| `__DATA` | `__bss` | `0x806b2000` | `0x00021524` | 0 |

| Load command | Key facts |
|---|---|
| 8 `LC_SYMTAB` | `symoff 6903204`, `nsyms 112347`, `stroff 8251368`, `strsize 1419712` |
| 9 `LC_UUID` | `BCA854D4-45FA-3437-A69F-52B48C542709` |
| 10 `LC_VERSION_MIN_IPHONEOS` | `version 5.0`, `sdk 5.0` |
| 11 `LC_UNIXTHREAD` | `cmdsize 84`, `flavor ARM_THREAD_STATE`, `count ARM_THREAD_STATE_COUNT` |
| 11 register dump | `r0` to `r12`, `sp`, `lr` and `cpsr` are 0, `pc 0x8011a8e0` |
| 12 `LC_FUNCTION_STARTS` | `dataoff 6873088`, `datasize 30116` |

The entry point is `pc 0x8011a8e0` from `LC_UNIXTHREAD`. The image has `LC_VERSION_MIN_IPHONEOS` and no `LC_BUILD_VERSION` or `LC_PLATFORM` command. It has no `LC_MAIN` command.

The load addresses fit this board's kernel region. The `__TEXT` start `0x80001000` equals `LINK_BASE` in `tools/build_boot_image.py` line 4.

The highest mapped end `0x80982000` sits inside the RAM range at `0x80000000` in `README.md` line 71. Lines 64 to 74 of `tools/build_boot_image.py` check the first RAM bank and the `0x88800000` limit.

## Evidence and limits

| Item | Path or fact |
|---|---|
| Evidence jsonl | `logs/evidence/2026-12-22-run97-T-MAKO-0007.jsonl` |
| Prose gate | 0 findings for ticket, PR body, handback and AGENTS. Log: `data/run97/prose-gate97.log` |
| Rule of Three | No third pattern instance occurred, so I did no refactor |
| Boot | No boot ran |
| Boot image | `build/mako-boot-test.img` was not written |
| Refusal | `drift-door-changed`: one gate script call reported out of memory reading the door binary. The same call held on retry. |

No boot ran. No command wrote the boot image. The new kernel stays on Debian for inspection.
