# T-MAKO-0005: Debian APQ8064 build writes do not persist

Status: open. Opened 2026-12-21 by Juno (she/her).

Path: /home/alacrity/mako-toolchain/src/xnu-hd2/xnu on Debian 192.168.0.15, build root BUILD/obj/DEBUG_ARM_APQ8064_MAKO.

## Facts from three door runs

- Run A: `make TARGET_CONFIGS=debug arm apq8064_mako DEFAULT_TARGET=build` exit 0, stdout 63027 bytes, prints `LD mach_kernel.sys`, `STRIP mach_kernel`. No mach_kernel.sys on disk.
- Run B: env inside a door run has no SRCROOT, OBJROOT, SYMROOT or DSTROOT (only PWD=/root, HOME=/root). With `env -u` for all four roots, make prints `CC pe_apq8064_mako.o`, `CC version.o`, `LD mach_kernel.sys`, `STRIP mach_kernel`, exit 0; neither file on disk; mach_kernel mtime stays 2026-12-20 19:44:55, 7882660 bytes.
- Run C: one bash -c chain: make exit 0, then `ls -l mach_kernel.sys` and `ls -l pexpert/DEBUG/pe_apq8064_mako.o` both say No such file or directory in the same call. `df -h /home /`: /dev/mapper/agentvg-root 40G size, 30G used, 9.7G avail, 76%. `df -i /home`: 10% inodes used. `findmnt -T`: ext4 rw,noatime,errors=remount-ro. Not overlay, not full, not read-only.
- Generated text files do change (version.c, link.filelist, kernel-kpi.exp at 16:00) while compiled outputs and the kernel do not.

## Missing paths

- BUILD/obj/DEBUG_ARM_APQ8064_MAKO/mach_kernel.sys (old sha256 b54d3f35..., run 85)
- BUILD/obj/DEBUG_ARM_APQ8064_MAKO/pexpert/DEBUG/pe_apq8064_mako.o (deleted by rm on 2026-12-21)

## Open question

Why does make print CC/LD/STRIP with exit 0 and write nothing, on ext4 with space and inodes free, in the same ssh command that then lists the missing files? Next read: the build rule or wrapper that emits those echo lines, and whether the linker command is real or suppressed. Boot image stays 50c5f085...

## Run D, 2026-12-21 (branch feat/T-MAKO-0005-diagnostic-log)

- Branch: feat/T-MAKO-0005-diagnostic-log (off main 2665a6245c9f6d1c513e7e13f7731b9ea918b3eb).
- Printed in one door bash -c run: MAKEFLAGS=[], MFLAGS=[], MAKELEVEL=[], GNU Make 4.4.1. The dry-run suspect (-n/-t in MAKEFLAGS) is ruled out.
- With `env -u MAKEFLAGS -u MFLAGS make ... DEFAULT_TARGET=build`: EXIT=0, `ls -l mach_kernel.sys` and `ls -l pexpert/DEBUG/pe_apq8064_mako.o` both No such file or directory, sha256sum mach_kernel.sys No such file or directory.
- Full log: data/run87/build92-diagnostic.log (491 bytes). Ticket stays open.

## Run D, 2026-12-21 (branch feat/T-MAKO-0005-diagnostic-log)

- Branch: feat/T-MAKO-0005-diagnostic-log (off main 2665a6245c9f6d1c513e7e13f7731b9ea918b3eb).
- Printed in one door bash -c run: MAKEFLAGS=[], MFLAGS=[], MAKELEVEL=[], GNU Make 4.4.1. The dry-run suspect (-n/-t in MAKEFLAGS) is ruled out.
- With `env -u MAKEFLAGS -u MFLAGS make ... DEFAULT_TARGET=build`: EXIT=0, `ls -l mach_kernel.sys` and `ls -l pexpert/DEBUG/pe_apq8064_mako.o` both No such file or directory, sha256sum mach_kernel.sys No such file or directory.
- Full log: data/run87/build92-diagnostic.log (491 bytes). Ticket stays open.

## Run E, 2026-12-21 (trace)

- One door bash -c run with `--trace`: EXIT=0; no `update target` line for mach_kernel or pe_apq8064, no `built kernel` line; ls shows mach_kernel.sys absent and mach_kernel at Dec 20 19:44, 7882660 bytes. Note: this run spelled the config `apq8064 mako` (space) instead of `apq8064_mako`, so it may have built nothing; the trace is inconclusive and a correct-config trace is still open. Log: data/run87/build93-trace.txt.
- Door constant in data/run87/door87.mjs fixed: TICKET and TICKET_OFFICE now T-MAKO-0004.
