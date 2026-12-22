# env.sh: tool and tree values for the Debian APQ8064 XNU build.
# Source this file from build.sh. Do not patch MakeInc.
TC=/home/alacrity/mako-toolchain
XNU=$TC/src/xnu-hd2/xnu
export XNU
export XNU_TARGET_CONFIGS="debug arm apq8064_mako"
export XNU_DEFAULT_TARGET=build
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
