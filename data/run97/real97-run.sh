#!/bin/bash
D=/home/alacrity/mako-toolchain/src/xnu-hd2/xnu
B=$D/tools/xnu-build/build.sh
E=$D/tools/xnu-build/env.sh
echo '=== REAL_BUILD_START ==='
echo '=== CLEAN_ENV_CHECK ==='
env -i PATH=/usr/bin:/bin HOME=/root /bin/bash -c 'for v in CC CXX LD STRIP NM AR RANLIB LIBTOOL LIPO OTOOL MIG MIGCOM UNIFDEF HOST_CC HOST_FLEX HOST_BISON HOST_GM4 XCRUN; do t=${!v-}; echo "$v=${t:-<unset>}"; done'
echo '=== WRAPPER_RUN_PLAIN ==='
env -i PATH=/usr/bin:/bin HOME=/root /bin/bash "$B"
rc=$?
echo "WRAPPER_EXIT=$rc"
echo '=== TOOL_ENV_PROOF ==='
. "$E"
for v in CC CXX LD STRIP NM AR RANLIB LIBTOOL LIPO OTOOL MIG MIGCOM UNIFDEF HOST_CC HOST_FLEX HOST_BISON HOST_GM4 XCRUN; do
  p=${!v}
  echo "--- $v=$p"
  command -v "$p"
  echo "cv_rc=$?"
  "$p" --version 2>&1 | head -2
  echo "ver_rc=${PIPESTATUS[0]}"
done
echo '=== OUTPUT_STAT ==='
OBJ=$(find "$D" -name pe_apq8064_mako.o | head -1)
echo "OBJ=$OBJ"
sha256sum "$D/BUILD/obj/DEBUG_ARM_APQ8064_MAKO/mach_kernel.sys" "$D/BUILD/obj/DEBUG_ARM_APQ8064_MAKO/mach_kernel" "$OBJ" 2>&1
stat -c '%n %s %y' "$D/BUILD/obj/DEBUG_ARM_APQ8064_MAKO/mach_kernel.sys" "$D/BUILD/obj/DEBUG_ARM_APQ8064_MAKO/mach_kernel" "$OBJ" 2>&1
file "$D/BUILD/obj/DEBUG_ARM_APQ8064_MAKO/mach_kernel.sys" "$OBJ" 2>&1
exit 0
