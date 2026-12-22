#!/bin/bash
# build.sh: standard Debian APQ8064 build entry for the XNU tree.
# Plain run: sources env.sh beside this file, runs make, and fails loudly on missing-tool lines.
# --no-env: regression mode for the old broken run; it skips env.sh and passes no tool values.
# --log PATH: write the make output and wrapper summary to PATH.
HERE=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
USE_ENV=1
LOG=""
while [ "$#" -gt 0 ]; do
  case "$1" in
    --no-env) USE_ENV=0; shift ;;
    --log)
      if [ "$#" -lt 2 ]; then echo "BUILD97_USAGE: --log needs a path"; exit 98; fi
      LOG="$2"; shift 2 ;;
    *) echo "BUILD97_USAGE: unknown argument $1"; exit 98 ;;
  esac
done
if [ "$USE_ENV" -eq 1 ]; then
  if [ ! -f "$HERE/env.sh" ]; then echo "BUILD97_SETUP: missing $HERE/env.sh"; exit 98; fi
  . "$HERE/env.sh"
fi
XNU="${XNU:-/home/alacrity/mako-toolchain/src/xnu-hd2/xnu}"
TARGET_CONFIGS="${XNU_TARGET_CONFIGS:-debug arm apq8064_mako}"
DEFAULT_TARGET="${XNU_DEFAULT_TARGET:-build}"
if [ -z "$LOG" ]; then LOG="$XNU/BUILD/xnu-build.log"; fi
if ! mkdir -p "$(dirname "$LOG")"; then echo "BUILD97_SETUP: cannot create log directory"; exit 98; fi
say() { printf '%s\n' "$*" | tee -a "$LOG"; }
MAKE_ARGS=(-C "$XNU" "TARGET_CONFIGS=$TARGET_CONFIGS" "DEFAULT_TARGET=$DEFAULT_TARGET")
if [ "$USE_ENV" -eq 1 ]; then
  MAKE_ARGS+=("XCRUN=$XCRUN" "LD=$LD")
fi
make "${MAKE_ARGS[@]}" >"$LOG" 2>&1
rc=$?
bad127=$(grep -nE 'Error 127' "$LOG" | head -20 || true)
badnf=$(grep -nE ': not found|command not found|: No such file or directory' "$LOG" | head -20 || true)
say "make_exit=$rc"
if [ -n "$bad127" ] || [ -n "$badnf" ]; then
  say "BUILD97_LOUD_FAIL: missing-tool/failure lines found in $LOG:"
  if [ -n "$bad127" ]; then say "-- Error 127:"; printf '%s\n' "$bad127" | tee -a "$LOG"; fi
  if [ -n "$badnf" ]; then say "-- not found / missing file:"; printf '%s\n' "$badnf" | tee -a "$LOG"; fi
  say "wrapper_exit=97"
  exit 97
fi
if [ "$rc" -ne 0 ]; then
  say "BUILD97_FAIL: make exited $rc (see $LOG)"
  say "wrapper_exit=$rc"
  exit "$rc"
fi
say "BUILD97_OK: no Error 127 / not found lines; make exit 0"
say "wrapper_exit=0"
exit 0
