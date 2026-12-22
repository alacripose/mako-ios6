#!/bin/bash
B=/home/alacrity/mako-toolchain/src/xnu-hd2/xnu/tools/xnu-build/build.sh
OLDL=/home/alacrity/mako-toolchain/src/xnu-hd2/xnu/BUILD/xnu-build-old-broken.log
echo '=== OLD_BROKEN_START ==='
echo '=== CLEAN_ENV_CHECK ==='
env -i PATH=/usr/bin:/bin HOME=/root /bin/bash -c 'for v in CC CXX LD STRIP NM AR RANLIB LIBTOOL LIPO OTOOL MIG MIGCOM UNIFDEF HOST_CC HOST_FLEX HOST_BISON HOST_GM4 XCRUN; do t=${!v-}; echo "$v=${t:-<unset>}"; done'
FL=/home/alacrity/mako-toolchain/src/xnu-hd2/xnu/BUILD/obj/DEBUG_ARM_APQ8064_MAKO/pexpert/DEBUG/pexpert.filelist
stat -c '%n %s %y' "$FL" 2>&1
touch "$FL"
stat -c '%n %s %y' "$FL" 2>&1
echo '=== WRAPPER_RUN ==='
env -i PATH=/usr/bin:/bin HOME=/root /bin/bash "$B" --no-env --log "$OLDL"
rc=$?
echo "WRAPPER_EXIT=$rc"
sha256sum /home/alacrity/mako-toolchain/src/xnu-hd2/xnu/BUILD/obj/DEBUG_ARM_APQ8064_MAKO/mach_kernel.sys 2>&1
stat -c '%n %s %y' /home/alacrity/mako-toolchain/src/xnu-hd2/xnu/BUILD/obj/DEBUG_ARM_APQ8064_MAKO/mach_kernel.sys 2>&1
exit 0
