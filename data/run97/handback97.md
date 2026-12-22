# T-MAKO-0007 handback

The Debian build now stands on its own through the checked-in env script and wrapper. A plain clean-environment run built a new kernel with wrapper exit 0.

The old broken run logged the missing compiler, linker and strip commands with wrapper exit 97. Kernel inspection shows an ARMv7 executable with the expected text base and entry thread state. No boot ran and the boot image stayed untouched.
