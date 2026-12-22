#!/bin/bash
D=/home/alacrity/mako-toolchain/src/xnu-hd2/xnu
B=$D/BUILD/obj/DEBUG_ARM_APQ8064_MAKO
echo "=== DATE ==="
date -u
echo "=== LS_KERNEL ==="
ls -la --time-style=full-iso "$B/mach_kernel.sys" "$B/mach_kernel" "$B/pexpert/DEBUG/pe_apq8064_mako.o" "$B/pexpert/DEBUG/pe_apq8064_mako.c" 2>&1
echo "=== SHA256 ==="
sha256sum "$B/mach_kernel.sys" "$B/pexpert/DEBUG/pe_apq8064_mako.o" 2>&1
echo "=== FILE ==="
file "$B/mach_kernel.sys" "$B/pexpert/DEBUG/pe_apq8064_mako.o" 2>&1
echo "=== LOG_LINES ==="
wc -l "$D/run87tools/build96.log" "$D/run87tools/old-broken.log"
echo "=== LOG_GREP_KEY ==="
grep -nE "pe_apq8064_mako|LD mach_kernel.sys|STRIP mach_kernel|^make_exit|BUILD96_" "$D/run87tools/build96.log" | tail -20
echo "=== LOG_ERROR_SCAN ==="
grep -cE "Error 127|: not found|: No such file or directory" "$D/run87tools/build96.log"
echo "=== LOG_TAIL ==="
tail -20 "$D/run87tools/build96.log"
echo "=== OLD_ERROR_LINES ==="
grep -nE "^c -nostdinc|^nostdlib |^S  |Error 127" "$D/run87tools/old-broken.log" | head -12
grep -c "Error 127" "$D/run87tools/old-broken.log"
