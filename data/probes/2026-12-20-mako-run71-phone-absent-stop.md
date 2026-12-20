# 2026-12-20 mako run 71 phone absent preflight stop

Ticket: T-MAKO-0001 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Contract and rules
Contract revision 1.2 was read through the door with the civilians ticket (85,367 bytes, 1,965 lines, blake3:ac4a8497980eeeb4cd2729784f65b8a3853363dd39731a3986c92a2a97ec6c81). AGENTS.md was read through the door (31,388 bytes, blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da). Clauses relied on, verbatim: clause 9, "All project development and project-state inspection must use the approved family devkit." clause 11, "Project reads are not exempt from the devkit requirement." clause 46, "A project-state statement contradicted by the authoritative sweep or source must be withdrawn and corrected." Rule of Three, verbatim: "the third instance of a pattern should trigger refactoring and deduplication. The 1st and 2nd absolutely should not." All family reads and writes went through the devkit door. No heredoc was used. No temp, tmp, scratch or.work path was used.

## Phone first
- Debian USB check at 2026-12-20T09:02Z: lsusb showed only root hubs and a Realtek Bluetooth adapter. No phone was present. /dev/bus/usb had no phone node. /usr/bin/adb devices -l on Debian showed no device. fastboot is not installed on Debian.
- Windows side adb.exe devices -l at 09:01:43Z, 09:04:24Z and 09:04:56Z showed no device. fastboot.exe devices at 09:04:24Z and 09:04:56Z showed no device.
- The requested long power press of about 10 seconds was not done. No devkit, Debian or Windows control surface reaches the physical power button of this phone. No reset was simulated or claimed.
- Because the phone is not seen, run 71 stopped at order 1. No source edit was made, no kernel was built, no boot image was built, no fastboot boot ran, and no capture ran.

## What this settles
- The phone is absent from the Debian USB bus and from Windows adb and fastboot after the run 70 boot.
- Run 71 steps 2 to 5 cannot be tested without a visible phone. The planned live L1 re-read before one GCC read, the marker beyond 9C, and the GIC pending priority and handler order before unmask remain unbuilt.

## Next step
- A human must press and hold the phone power button for about 10 seconds, or confirm the battery and cable. Then start run 71 again from order 1 and check Debian USB, adb and fastboot once each.
