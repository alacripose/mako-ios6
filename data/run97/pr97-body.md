# T-MAKO-0007: Standalone Debian build and kernel shape check

| Item | Value |
|---|---|
| Ticket | `tickets/T-MAKO-0007.md` |

The Debian APQ8064 build now has a checked-in `env.sh` and wrapper at `tools/xnu-build/`. The wrapper sources `env.sh` and passes `XCRUN` and `LD` to make.

It fails loudly with exit 97 on missing-tool lines. `MakeInc` is not patched, and `/usr/bin` on Debian stays untouched.

| File | Bytes | sha256 |
|---|---|---|
| `tools/xnu-build/env.sh` | 1012 | `8af22d33499190880293c1c23f97963ce8fff880a7b5149d41de1c8b98859268` |
| `tools/xnu-build/build.sh` | 2129 | `6208598dec5b139fbc9b38256afffee8216bea9c5d809dad48868997373f2029` |

| Wrapper exit | Meaning |
|---|---|
| 0 | Make exit 0 and no missing-tool lines |
| 97 | Log has `Error 127`, `: not found`, `command not found` or `: No such file or directory` |
| 98 | Wrapper usage or setup error |
| Other | Make exit code, with no missing-tool line |

## Plain wrapper build

The clean environment check printed all tool variables as `<unset>`. The wrapper ran with no arguments and no tool variables. Tool proof ran in the same door call.

| Item | Fact |
|---|---|
| Log | `data/run97/build97.log`, 539841 bytes, `blake3:cc73ae6dd63d8081c08533fb2db27aabd90f024caefc7eda73f0517578a15fb3` |
| Proof | `data/run97/build97-proof.txt`, 5857 bytes, `blake3:0df8cde6aa5f63f92e03d365ea9cc45719b7163fc98148d27c090a13d1b8fbe1` |
| Wrapper | `make_exit=0`, `BUILD97_OK: no Error 127 / not found lines; make exit 0`, `wrapper_exit=0`, `WRAPPER_EXIT=0` |
| Build lines | `4581:CC pe_apq8064_mako.o`, `4601:LD mach_kernel.sys`, `4604:STRIP mach_kernel` |

## Changed-input rebuild

`pe_apq8064_mako.o` was absent before the rebuild, and I touched `pexpert/arm/pe_apq8064_mako.c` through the door.

| Output | Old | New |
|---|---|---|
| `mach_kernel.sys` sha256 | `5cb01f9ea80713ced74190759da81d40d9e9581772d352ea3be517729dca9fca` | `0510978ee98002152576980447e0ef50af40f7f1c4c25e37703b34537986e9d6` |
| `mach_kernel.sys` bytes | 9671080 | 9671080 |
| `mach_kernel.sys` mtime | `2026-12-21 17:54:08.830639149 -0700` | `2026-12-21 18:33:40.610675604 -0700` |

| Object | Fact |
|---|---|
| `pe_apq8064_mako.o` | 63620 bytes, sha256 `8edae09e7f66195765f4f69130117a38ea291d4caa8a158d61b8c30c6afea5e5` |
| `mach_kernel` | 7882660 bytes, sha256 `8d713c7f4bd41c6127e759c5403e84089da7843f8b9f3ba9b8791e850a1bc89b` |

## Old-broken capture

The capture used `build.sh --no-env --log .../BUILD/xnu-build-old-broken.log` in a clean shell. All tool variables were `<unset>`, and `pe_apq8064_mako.o` was absent. I touched `pexpert/DEBUG/pexpert.filelist` so make reached the link target.

| Item | Fact |
|---|---|
| Wrapper | `make_exit=0`, `BUILD97_LOUD_FAIL`, `wrapper_exit=97`, `WRAPPER_EXIT=97` |
| Log | `data/run97/build97-old-broken.log`, 725166 bytes, `blake3:e7c835fee482ff1ee4e3664f7a8b3a65e07e26b67a06b8f2f5385f43c6784c56` |
| Proof | `data/run97/build97-old-broken-proof.txt`, 3349 bytes, `blake3:96c9fc4b85fc2232be6312000db8e1b64132c426e9175223661741eec4f0bfb5` |
| Error 127 lines | `6457`, `8149`, `8184`, `8188`, `8220` |

```
6456:make[6]: c: No such file or directory
6457:make[6]: [Makefile:284: pe_apq8064_mako.o] Error 127 (ignored)
8182:LD mach_kernel.sys
8183:/bin/sh: 1: nostdlib: not found
8184:make[2]: [/home/alacrity/mako-toolchain/src/xnu-hd2/xnu/makedefs/MakeInc.rule:607: /home/alacrity/mako-toolchain/src/xnu-hd2/xnu/BUILD/obj//DEBUG_ARM_APQ8064_MAKO/./mach_kernel] Error 127 (ignored)
8186:STRIP mach_kernel
8187:make[2]: S: No such file or directory
8188:make[2]: [/home/alacrity/mako-toolchain/src/xnu-hd2/xnu/makedefs/MakeInc.rule:611: /home/alacrity/mako-toolchain/src/xnu-hd2/xnu/BUILD/obj//DEBUG_ARM_APQ8064_MAKO/./mach_kernel] Error 127 (ignored)
```

## Kernel shape

`otool -hv` and `otool -l` ran through the door on Debian. Full segment and section tables are in the ticket.

| Item | Fact |
|---|---|
| hv log | `data/run97/otool97-hv.log`, 264 bytes, `blake3:8539394fdee332e597d87f83fd85518ae1f4495717ab41f21c8e442d70066053` |
| l log | `data/run97/otool97-l.log`, 7100 bytes, `blake3:d3b53745aba4fa7a2d75f12a26282ad23f72b44688600aa8abdb27a04bbd71d4` |
| Header | `MH_MAGIC`, `ARM`, `V7`, `EXECUTE`, 13 commands, 2108 command bytes, `NOUNDEFS` |
| Segments | `__TEXT` base `0x80001000` and `__LINKEDIT` last. Full segment table in the ticket. |
| `__TEXT` sections | `__text`, `__cstring`, `initcode`, `__const`, `__constructor` |
| `__DATA` sections | `__nl_symbol_ptr`, `__mod_init_func`, `__const`, `__data`, `__sysctl_set`, `__common`, `__bss` |
| Entry | `LC_UNIXTHREAD`, flavor `ARM_THREAD_STATE`, count `ARM_THREAD_STATE_COUNT`, `pc 0x8011a8e0` |
| Platform command | `LC_VERSION_MIN_IPHONEOS` version 5.0, sdk 5.0. No `LC_BUILD_VERSION` or `LC_PLATFORM` |

The load addresses fit this board's kernel region. The `__TEXT` start `0x80001000` equals `LINK_BASE` in `tools/build_boot_image.py` line 4. The highest mapped end `0x80982000` sits inside the RAM range at `0x80000000` in `README.md` line 71.

## Checks and limits

| Check | Result |
|---|---|
| Prose gate | 0 findings for ticket, PR body, handback and AGENTS |
| Rule of Three | No third pattern instance, no refactor |
| Boot | No boot ran |
| Boot image | `build/mako-boot-test.img` was not written |
| Refusal | One transient `drift-door-changed` during the gate script call. Retried and held. |
