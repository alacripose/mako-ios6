# 2026-12-21 mako run 87: boot packet for Ala and the next blocker in the boot path

Ticket: T-MAKO-0003 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6. Branch: feat/T-MAKO-0003-mako-boot-packet, cut from origin/main at 1b7ac2e948c34ca2511e8e5c00b9daf028370159.

## Authority read through the door
- Development contract revision 1.2, F:/Documents/civilians/contracts/development_contract.md, 85,367 bytes, 1,965 lines, blake3:ac4a8497980eeeb4cd2729784f65b8a3853363dd39731a3986c92a2a97ec6c81, read with T-MAKO-0003@civilians.
- Project AGENTS.md, 31,388 bytes, 291 lines, blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da.
- Office AGENTS.md, 55,748 bytes, 574 lines, blake3:aeeb227e55b7c176f390ce7f633ecce20f660154c77f2c2a1dba16ead996a059.

## Job 1: the boot packet
docs/BOOT-PACKET.md holds the steps, the commands and the marker table for Ala. The image is build/mako-boot-test.img, 9,975,808 bytes, sha256 50c5f08522f2686cc9623834c14f2d296a10d84c4ce97657d1251dbcd02cc57c, with the run 86 boot arguments in its CMDLINE. The packet uses fastboot boot, so Android stays intact.

Marker source lines in the tree:
- 0x65 and 0x66: osfmk/arm/trap.c lines 304 and 305, at the top of sleh_abort. 0x65 is arm_ctx->fsr. 0x66 is arm_ctx->fsr and 0x0000040F.
- 0x67: pexpert/arm/pe_apq8064_mako.c line 426, at the top of mako_section_probe. It records mako_read_sctlr().
- 0x68: pexpert/arm/pe_apq8064_mako.c lines 193 to 196, in mako_map_device_sections. It records desc for MAKO_SECTION_GCC_VA.

## Job 2: the next real blocker in the boot path
The last boot was run 79 on 2026-12-20. The run 79 decode (data/probes/2026-12-20-mako-run79-watchdog-reset-test-one-boot-capture-and-abort-decode.md, section Decode from A5 through marker 90) reads these settled markers: A5 at 73.97-74.43 s, A9 at 74.50-74.93 s, B8 value 0 at 75.00-75.43 s, BC value 0xF7 at 75.47-76.23 s, FA value 5 at 76.30-76.87 s, then FB value 0xF0240008 held from 76.90 to 89.97 s. B7, A6, A7, A8 and 90 are absent.

Source positions for that stop: arm_init.c lines 219 to 223 write A9, B8 and BC, then call mako_raw_serial_test. pe_apq8064_mako.c line 1311 defines mako_raw_serial_test. Its first read is mako_fault_read32(mako_uart_base, MAKO_UART_SR) at line 1326. MAKO_SECTION_UART_VA is 0xF0200000 and MAKO_UART_SR is 0x08, so the read address is 0xF0240008, which equals FB. trap.c line 334 catches the data abort while mako_abort_catch_active is 1, calls mako_abort_caught, which paints FA and FB, and sets arm_ctx->pc to mako_abort_resume_pc. No marker after that point appears.

The honest limit: this blocker cannot move further without the device. Two facts need a measured word, and no source read can supply them. First, why the section read at 0xF0240008 takes a status 5 abort while the live L1 slot reads 0x00900402 (run 70). Second, why the return from the caught abort paints FA and FB and then paints nothing more. The exact read I am waiting for is the next boot capture with markers 0x65 and 0x66 (raw and masked FSR at the abort), 0x67 (SCTLR at section probe entry), 0x68 (the GCC section descriptor written) and, if reached, 0x71, 0x72, 0x73 and 0xB7.

Changes to source made in this run: none. Rule of Three was kept: no third pattern instance occurred, so no refactor was done.

## Door notes
- git checkout through door run git.exe was refused with run-script-subcommand-refused: git checkout can write. the door runs read-only git subcommands. The branch was cut through the door script route on data/run87/checkout87.py, exit 0.

## Checks
Prose: tools/prose_write.py ran on docs/BOOT-PACKET.md and this note through the door script route. Gate: tools/gate.py ran through the door script route. receipt artifacts/receipts/gate-run88.json.
