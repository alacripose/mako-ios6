#!/bin/bash
# build96.sh: run xnu make and refuse to stay silent on missing-tool failures.
LOG="$1"; shift
XNU=/home/alacrity/mako-toolchain/src/xnu-hd2/xnu
make -C "$XNU" "$@" >"$LOG" 2>&1
rc=$?
echo "make_exit=$rc"
bad127=$(grep -nE 'Error 127' "$LOG" | head -20)
badnf=$(grep -nE ': not found|command not found|: No such file or directory' "$LOG" | head -20)
if [ -n "$bad127" ] || [ -n "$badnf" ]; then
  echo "BUILD96_LOUD_FAIL: missing-tool/failure lines found in $LOG:"
  if [ -n "$bad127" ]; then echo "-- Error 127:"; printf '%s\n' "$bad127"; fi
  if [ -n "$badnf" ]; then echo "-- not found / missing file:"; printf '%s\n' "$badnf"; fi
  exit 97
fi
if [ "$rc" -ne 0 ]; then
  echo "BUILD96_FAIL: make exited $rc (see $LOG)"
  exit "$rc"
fi
echo "BUILD96_OK: no Error 127 / not found lines; make exit 0"
exit 0
