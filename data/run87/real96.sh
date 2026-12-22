#!/bin/bash
TC=/home/alacrity/mako-toolchain
D=$TC/src/xnu-hd2/xnu
export CC=$TC/bin/clang-armv7
export CXX=$TC/bin/clang++-armv7
export HOST_CC=$TC/bin/hostcc
export LD=$TC/bin/ld64-driver
export STRIP=$TC/prefix/bin/arm-apple-darwin11-strip
export NM=$TC/prefix/bin/arm-apple-darwin11-nm
export AR=$TC/prefix/bin/arm-apple-darwin11-ar
export RANLIB=$TC/prefix/bin/arm-apple-darwin11-ranlib
export LIBTOOL=$TC/prefix/bin/arm-apple-darwin11-libtool
export LIPO=$TC/prefix/bin/arm-apple-darwin11-lipo
export OTOOL=$TC/prefix/bin/arm-apple-darwin11-otool
export MIG=$TC/prefix/bin/mig
export MIGCOM=$TC/prefix/libexec/migcom
export MIGCC=$TC/bin/clang-armv7
export UNIFDEF=/usr/bin/unifdef
export HOST_FLEX=/usr/bin/flex
export HOST_BISON=/usr/bin/bison
export HOST_GM4=/usr/bin/m4
export XCRUN=$TC/bin/xcrun
echo "=== TOOL_ENV_PROOF ==="
for v in CC CXX LD STRIP NM AR RANLIB LIBTOOL LIPO OTOOL MIG MIGCOM UNIFDEF HOST_CC HOST_FLEX HOST_BISON HOST_GM4 XCRUN; do
  p=${!v}
  echo "--- $v=$p"
  command -v "$p"; echo "cv_rc=$?"
  "$p" --version 2>&1 | head -2
  echo "ver_rc=${PIPESTATUS[0]}"
done
echo "=== BUILD_START ==="
/bin/bash "$D/run87tools/build96.sh" "$D/run87tools/build96.log" TARGET_CONFIGS="debug arm apq8064_mako" DEFAULT_TARGET=build XCRUN="$TC/bin/xcrun" LD="$TC/bin/ld64-driver"
rc=$?
echo "real_wrapper_rc=$rc"
exit $rc
