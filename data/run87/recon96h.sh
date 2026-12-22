#!/bin/bash
TC=/home/alacrity/mako-toolchain
D=$TC/src/xnu-hd2/xnu
echo "=== TOP_TOOLCHAIN ==="
ls -la "$TC" | head -40
echo "=== SCRIPTS ==="
find "$TC" -maxdepth 3 -type f \( -name "*.sh" -o -name "env.sh" -o -name "*.md" -o -name "*.txt" \) 2>/dev/null | grep -v "/src/xnu-hd2/xnu/" | head -40
echo "=== GREP_FUSE_LD ==="
grep -rnE "fuse-ld|ld64|arm-apple-darwin11-ld|XCRUN" "$TC/bin" "$TC/prefix/bin" 2>/dev/null | head -30
echo "=== LDFLAGS_DEF ==="
sed -n '465,560p' "$D/makedefs/MakeInc.def"
echo "=== PREV_BUILD_CMDS ==="
ls -t "$TC"/*.log 2>/dev/null | head -8
grep -nE "LD mach_kernel|ld64|arm-apple-darwin11-ld|clang-armv7|fuse-ld|unknown|Error" "$TC/xnu-make-run38b.log" 2>/dev/null | tail -25
echo "=== LINK_LINE_DRYRUN ==="
export CC=$TC/bin/clang-armv7 CXX=$TC/bin/clang++-armv7 HOST_CC=$TC/bin/hostcc LD=$TC/prefix/bin/arm-apple-darwin11-ld STRIP=$TC/prefix/bin/arm-apple-darwin11-strip NM=$TC/prefix/bin/arm-apple-darwin11-nm AR=$TC/prefix/bin/arm-apple-darwin11-ar RANLIB=$TC/prefix/bin/arm-apple-darwin11-ranlib LIBTOOL=$TC/prefix/bin/arm-apple-darwin11-libtool LIPO=$TC/prefix/bin/arm-apple-darwin11-lipo OTOOL=$TC/prefix/bin/arm-apple-darwin11-otool MIG=$TC/prefix/bin/mig MIGCOM=$TC/prefix/libexec/migcom MIGCC=$TC/bin/clang-armv7 UNIFDEF=/usr/bin/unifdef HOST_FLEX=/usr/bin/flex HOST_BISON=/usr/bin/bison HOST_GM4=/usr/bin/m4 XCRUN=$TC/bin/xcrun
make -C "$D" TARGET_CONFIGS="debug arm apq8064_mako" DEFAULT_TARGET=build XCRUN="$TC/bin/xcrun" -n > "$D/run87tools/dry96h.log" 2>&1; echo dry_rc=$?
grep -nE "mach_kernel.sys|filelist|clang-armv7|arm-apple-darwin11-ld" "$D/run87tools/dry96h.log" | tail -12 | cut -c1-1200
rm -f "$D/run87tools/dry96h.log"
