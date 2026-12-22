#!/bin/bash
echo "=== TOOL_PROOF ==="
TC=/home/alacrity/mako-toolchain
for pair in \
  "CC=$TC/bin/clang-armv7" \
  "CXX=$TC/bin/clang++-armv7" \
  "LD=$TC/prefix/bin/arm-apple-darwin11-ld" \
  "STRIP=$TC/prefix/bin/arm-apple-darwin11-strip" \
  "NM=$TC/prefix/bin/arm-apple-darwin11-nm" \
  "AR=$TC/prefix/bin/arm-apple-darwin11-ar" \
  "RANLIB=$TC/prefix/bin/arm-apple-darwin11-ranlib" \
  "LIBTOOL=$TC/prefix/bin/arm-apple-darwin11-libtool" \
  "LIPO=$TC/prefix/bin/arm-apple-darwin11-lipo" \
  "OTOOL=$TC/prefix/bin/arm-apple-darwin11-otool" \
  "MIG=$TC/prefix/bin/mig" \
  "MIGCOM=$TC/prefix/libexec/migcom" \
  "UNIFDEF=/usr/bin/unifdef" \
  "HOST_CC=/usr/bin/clang-19" \
  "HOST_FLEX=/usr/bin/flex" \
  "HOST_BISON=/usr/bin/bison" \
  "HOST_GM4=/usr/bin/m4" ; do
  name=${pair%%=*}
  path=${pair#*=}
  echo "--- $name=$path"
  command -v "$path"; echo "cv_rc=$?"
  echo "--version =>"
  "$path" --version 2>&1 | head -4
  echo "ver_rc=${PIPESTATUS[0]}"
done
echo "=== XCRUN ==="
command -v "$TC/bin/xcrun"; echo "cv_rc=$?"
"$TC/bin/xcrun" --version 2>&1 | head -5; echo "ver_rc=${PIPESTATUS[0]}"
echo "=== WHICH_GM4_M4 ===="
command -v gm4; echo "gm4_rc=$?"
command -v m4; echo "m4_rc=$?"
echo "=== WRAPPERS ==="
for f in clang-armv7 clang++-armv7 hostcc; do echo "--- $f"; cat "$TC/bin/$f"; done
echo "=== STRIP_RECIPE_RULE_615_665 ==="
D=/home/alacrity/mako-toolchain/src/xnu-hd2/xnu
sed -n '615,665p' "$D/makedefs/MakeInc.rule"
echo "=== STRIP_RECIPE_MAKEDEFS_GREP ==="
grep -rnE "STRIP|\\$\\(strip\\)|strip " "$D/makedefs/" "$D/config/Makefile" "$D/Makefile" 2>/dev/null | grep -v "^Binary" | head -40
echo "=== XCRUN_SCRIPT ==="
cat "$TC/bin/xcrun"
