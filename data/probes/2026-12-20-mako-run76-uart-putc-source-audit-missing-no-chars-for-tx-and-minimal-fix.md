# 2026-12-20 mako run 76 UART putc source audit, missing NO_CHARS_FOR_TX step and minimal fix

Ticket: T-MAKO-0001 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Contract and rules
Contract revision 1.2 was read in full through the door with the civilians ticket (85,367 bytes, 1,965 lines, blake3:ac4a8497980eeeb4cd2729784f65b8a3853363dd39731a3986c92a2a97ec6c81). AGENTS.md was read through the door (31,388 bytes, blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da). AGENT-language.md was read through the door (2,952 bytes, blake3:40145546d10fb3e130474b88694ace7dc98e7b1e47ed229ee3587efa3b4cfc3a). Ticket T-MAKO-0001 was read through the door (11,895 bytes, blake3:29e6f920ecded64bc2070c5794fa16d2a8756f0d121d042f55df7f3be56895bc). Clauses relied on, verbatim: clause 9, "All project development and project-state inspection must use the approved family devkit." clause 11, "Project reads are not exempt from the devkit requirement." clause 20, "Direct commits, merges, releases, or deployment operations are permitted only when the ticket grants the relevant capability and the applicable Owner approval has been recorded." clause 46, "A project-state statement contradicted by the authoritative sweep or source must be withdrawn and corrected." Rule of Three, verbatim: "the third instance of a pattern should trigger refactoring and deduplication. The 1st and 2nd absolutely should not." All family reads and writes went through the devkit door. No heredoc was used. No temp, tmp or.work path was used. No Claude Code or Codex was used.

## Phone and scope
- Buffy relayed that the phone is still dark and this run needs no hardware. Ala words reported: "Okay I restarted the phone".
- This run did no adb or fastboot preflight and no boot. It is a source audit and a Debian rebuild. No capture, no marker readback and no Android return time exist for run 76.

## Step 1, UART audit through the door
Files read through the door before the edit:
- sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c, 49,038 bytes, blake3:a7c0d78ea068c53bf92452acbe9a32b57537507dfd34ef14ed668c5dc2888ead
- sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.h, 8,299 bytes, blake3:f20989d1502740b89394312f0780b5b2ddff42f2f955da1e152e11c2fc899385

1. NO_CHARS_FOR_TX before TF:
Before the fix, mako_uart_putc did not write NO_CHARS_FOR_TX. Its transmit line was pe_apq8064_mako.c line 263, verbatim: `mako_write32(mako_uart_base, MAKO_UART_TF, (uint32_t)(unsigned char)c).`. The header at lines 44-47 defined only `MAKO_UART_SR 0x0008U`, `MAKO_UART_SR_TX_READY 0x0004U`, `MAKO_UART_SR_TX_EMPTY 0x0008U`, `MAKO_UART_TF 0x0070U`. It had no NO_CHARS_FOR_TX register and no command register.
After the fix, lines 263-265 write `MAKO_UART_NCF_TX` with `1U`, write `MAKO_UART_CR` with `MAKO_UART_CR_CLEAR_TX_READY`, then write TF. Header lines 48-50 define `MAKO_UART_CR 0x0010U`, `MAKO_UART_NCF_TX 0x0040U`, `MAKO_UART_CR_CLEAR_TX_READY 0x00000300U`.

2. Wait register:
Lines 257-262 before and after the fix read `mako_read32(mako_uart_base, MAKO_UART_SR)` and test `(MAKO_UART_SR_TX_READY | MAKO_UART_SR_TX_EMPTY)` in `for (spins = 0U. spins < 1000000U. spins++)`. Header lines 44-46 give SR offset 0x0008U, bit 2 mask 0x0004U and bit 3 mask 0x0008U. The code does not read ISR at offset 0x14 and does not wait on an ISR flag. The loop is bounded at 1,000,000 reads, so it is not an endless loop by code. If SR never shows bit 2 or bit 3 it still does 1,000,000 device reads per character before it writes TF. That can take a long time, and it is not measured on hardware.
3. Clear TX_READY in the command register:
Before the fix, no. The putc and the header had no command register write. After the fix, line 264 writes 0x00000300U to CR offset 0x0010U. The same value is uart_dm.h GCMD_RES_TX_RDY_INT `(3 << 8)` in lk2nd, UART_DM_CLEAR_TX_READY `0x300` in FreeBSD uart_dev_msm.h, and `mov r12, #0x300` to UARTDM_CR in the MSM debug-macro.S. Public driver references read on 2026-12-20: lk2nd uart_dm.c and include/uart_dm.h, FreeBSD sys/dev/uart/uart_dev_msm.c and uart_dev_msm.h, coreboot src/soc/qualcomm/ipq806x/uart.c, and the MSM debug-macro.S. Those are public code references, not family reads.

4. One character per TF word and count:
Line 265 writes `(uint32_t)(unsigned char)c`, one character in the low byte of one 32-bit word to TF offset 0x0070U. Before the fix there was no count write, so the count step was absent. After the fix the NCF_TX count is 1 for one character in one TF word, so the count matches.

5. UART clock and TX enable against GCC:
mako_uart_init at lines 269-280 (before the fix lines 267-278) only calls `ml_io_map(MAKO_UART_BASE, MAKO_IO_BYTES)` and returns. Its comment at lines 278-279 says: "GSBI4 UARTDM is already configured by the bootloader at 115200n8. this maps 0x16340000 and preserves the live divisor/line settings." It does not write GCC, GSBI, GPIO, CSR, MR1/MR2 or CR TX_ENABLE. The transmit clock and TX enable come from the GCC/GSBI hardware, and the board does not verify or set them. The GCC section on this board gave FSR 5 on every fault-caught read in run 68 (GCC offsets 0x000 and 0x2FC0 at VA 0xF0100000 and VA 0xF0500000, D8 stayed 0xB10C0000), and the run 72 to 75 rule keeps that faulting GCC read bypassed. If the bootloader left the GSBI4 transmit clock gated, SR may never show TXRDY. The audit cannot measure the live SR value without a boot.

Also note: shim/mako_boot.S print loop lines 195-213 shows the same older sequence: after `movw/movt r4, 0x1634`, line 205 reads `[r4, #0x08]`, line 206 tests `#0x04`, line 212 writes `str r6, [r4, #0x70]` with no NCF_TX and no CR clear. That is the second instance of this pattern. Rule of Three says first and second do not trigger refactoring. The shim was left unchanged in this run.

## Run 66 recorded reads and SR facts
The run 66 note is data/probes/2026-12-20-mako-section-cache-clean-and-section-fallback-probe.md (11,033 bytes, blake3:a863226bfe5a4bf286146e1da35cc07eaa421287b590ab01f5c2576d6173732e). Its decode line reads: "E0 at 30.07-30.17 s.... C4 0, FD 0." In the board code line 332 reads UART offset 0x000 into C4. the run 66 value was 0x00000000. Run 66 has no UART SR offset 0x08 read. The only offset 0x08 word recorded in run 66 is the timer word D0 0x00128358 at 69.37-69.47 s. For that value bit 2 is 0 and bit 3 is 1 (0x00128358 >> 2 & 1 = 0. >> 3 & 1 = 1. low byte 0x58 = 01011000). For the run 66 UART read at offset 0x000, value 0x00000000, bit 2 and bit 3 are both 0. Earlier run 37 read UART SR at offset 0x08 and completed (M36 before, M37 after, data/probes/2026-12-19-mako-uart-status-read-probe.md, 5,092 bytes, blake3:713e29b64925e0c62f5ab1844f5ed2ed70dbb3496e3ec5c089c1f3e170118ece), but that run painted no value for it. No SR value is guessed here.
## Step 2 verdict and Step 3 minimal fix
Finding: mako_uart_putc had a missing NO_CHARS_FOR_TX step and no clear of TX_READY in the command register. This is a source defect against the Qualcomm UART DM transmit sequence and the working lk2nd, FreeBSD and coreboot drivers. The wait itself is on SR bits 2 and 3, not on an ISR flag, and is bounded at 1,000,000 spins. The transmit clock and TX enable are not configured by the board and depend on the bootloader and GCC, which cannot be read on this board (FSR 5).
Minimal fix applied in source: header lines 48-50 add CR 0x0010U, NCF_TX 0x0040U and CR clear TX_READY 0x00000300U. pe_apq8064_mako.c lines 263-265 write NCF_TX = 1, CR = 0x300 and then TF = character. The wait and the 1,000,000 bound are unchanged. Every marker, GIC order, section mapping, D8 bypass, page debt FA/FB and the 100 s shim watchdog from run 75 are unchanged.
This fix is unproven until a boot shows SR showing space and the character leaving TF, and until a capture shows A6 after the kprintf or the same stop remains.
Source after edit: pe_apq8064_mako.c 49,173 bytes, sha256 2a6c89aa89175e2ad41f42f4bdc39e09672352ebbd3f06b1ed6bc0a5ca017e18, blake3:60f7ff7c0040132956e6d6091c0d3297512a14fc78a167cdb21e665f9c0385c8. pe_apq8064_mako.h 8,412 bytes, sha256 a44c49af9937c0206c4bb1d26a968399fad849c1811c117656e3a66d29c75d22, blake3:8159e6efbd84e92ecba833c7cb25343becb35dc5cdd2c10a7764d558b8651cd6.

## Step 4 section mapping and offset sanity check
- MAKO_SECTION_UART_VA is 0xF0200000 (board line 36). mako_map_device_sections line 160 maps that 1 MB section to PA `MAKO_UART_BASE & 0xFFF00000U` = 0x16300000. Run 66 read descriptor A0 0x16300402 for that section.
- PA 0x16340000 falls at offset 0x40000 inside that 1 MB section. Line 183 sets `mako_uart_base = MAKO_SECTION_UART_VA + (MAKO_UART_BASE & 0x000FFFFFU)` = 0xF0200000 + 0x40000 = 0xF0240000. The offsets SR 0x08, CR 0x10, NCF_TX 0x40 and TF 0x70 all stay inside the 0x100-byte UART window and inside the 1 MB section.
- Offsets proved by read on this board: UART offset 0x000 read returned 0 in runs 56, 57 and 66. UART SR offset 0x08 completed in run 37 without a painted value. timer offset 0x08 returned 0x00128358 in run 66. No claim here is checked against an unread SR value.

## Step 5 Debian build
- Debian host 192.168.0.15 was reached through the carrier. `/usr/bin/uname -a` returned "Linux cua-driver 6.12.115+deb13.1-amd64 #1 SMP PREEMPT_DYNAMIC Debian 6.12.115-2 (2026-11-01) x86_64 GNU/Linux".
- Two files were written to Debian through debian-write and matched local sha256: pe_apq8064_mako.h a44c49af9937c0206c4bb1d26a968399fad849c1811c117656e3a66d29c75d22 and pe_apq8064_mako.c 2a6c89aa89175e2ad41f42f4bdc39e09672352ebbd3f06b1ed6bc0a5ca017e18.
- Build command on Debian: `cd /home/alacrity/mako-toolchain/src/xnu-hd2/xnu && /usr/bin/make -j8 TARGET_CONFIGS="debug arm apq8064_mako" XCRUN=/home/alacrity/mako-toolchain/bin/xcrun LD=/home/alacrity/mako-toolchain/bin/ld64-driver > /home/alacrity/mako-run76-make.log 2>&1`. MAKE_EXIT=0. Build log /home/alacrity/mako-run76-make.log.
- mach_kernel.sys 9,666,008 bytes, sha256 c28621df868475672affb2427b9059dfcd1dc3a9e094fb498be335a133130e68, blake3:ff6c4c790ad5f32d00dc1f800a5051653b461b7676f96a767410ecc12f05f7b9. Pulled to build/kernelcache.mako with same bytes and blake3. Run 75 kernel sha256 was 5258808aa206f4711fbe608052c595a19971f385d4190e5130d716e0105af75b, so the kernel changed.
- Boot image built with tools/build_boot_image.py on Debian with the explicit kernel path, shim/mako_boot.S and --out build/mako-boot-test.img. BUILD_EXIT=0. Remote shim/mako_boot.S sha256 ed2be1180cfa15e5ea2d841ddd53ad39fd17c0392dee7185852dd3e338139006, unchanged from run 75. tools/build_boot_image.py sha256 f0c3328f8ac05c6f6dad34ec885ff0f786f46d82e33c1ae51008da4b165841ee.
- build/mako-boot-test.img 9,967,616 bytes, sha256 0a547d65f5be81ac6efd0f21f157409abcc68ec798ecf163348c7e80d6c75c69, blake3:cbd31c995f709e854b013aea4bac0ee5d9903405f5da826f8085f78cad0836d5. New receipt artifacts/receipts/boot-image-run76.json, 2,569 bytes, sha256 bb1315704e883c441d36142bdc65b4cbfd9fe85940dd2e5d462fb1fb52d34961, blake3:4073d670f2ad2f987a495ed66e31b38002f2c66054173138421cbdbd89c8142f.
- Receipt header cmdline is "console=ttyHSL0,115200,n8 androidboot.hardware=mako lpj=67677 user_debug=31 vmalloc=340M buildvariant=userdebug". It has no -no-cache. Trampoline sha256 is e900138704a3345fb41e74277ae4081d3d3383165c99ca2af2852ea9ff48c2fa, same as run 75 because the shim is unchanged.
- The committed bootloader receipt artifacts/receipts/fastboot-status.json was not touched, 580 bytes, blake3:89fe3bacad79e8cfc6588d7873603485ac5779d6d533eeb794c3eb1fd3353a51.
## What this run settles
- Source: the pre-fix mako_uart_putc wrote TF directly with no NO_CHARS_FOR_TX step and no command-register TX_READY clear. The wait read SR bits 2 and 3 with a 1,000,000 spin bound, did not read ISR, and the init only mapped the UART. The fix adds NCF_TX = 1 and CR = 0x300 before TF.
- Build: the fixed kernel and the boot image built on Debian 192.168.0.15, the kernel sha256 changed from run 75, and the image cmdline has no -no-cache.

## Could not confirm
- Whether the fixed putc transmits on the phone and whether SR shows TXRDY or TXEMPTY during kprintf.
- Whether the GSBI4 UART transmit clock or TX enable is gated by GCC on this boot.
- Whether the A5 to A6 stop changes, whether the target kprintf returns, or whether the Android return time and marker readback occur.
- The runtime values of markers A9, B8, BC, the raw 40-character test, B7, B6, CF, E0 and A6. None was measured because no boot ran.
- A UART SR offset 0x08 value in run 66. The run 66 record has no such read. the offset 0x08 word in run 66 was timer word 0x00128358.

## Lifestream and collab
lifestream --say --as juno was refused with roster-row-absent (exit 1, at 2026-12-20T12:33:55.072Z). collab --post --as juno was refused with roster-row-absent (exit 1, same time). Recorded in data/run76/lifestream76.json, 487 bytes, blake3:a7b47d8b4a00aeb41612be49fdc2e7ffc65f0d934f4394b10a36ef27df139e74. No key was guessed. Work continued.

## Gate
Gate ran through the door after the note, README, port and landing steps. The ledger row was appended after the gate. Result: 12 checks, 0 refusals, exit 0. Gate stdout is saved in data/run76/gate76-stdout.txt and the new receipt is artifacts/receipts/gate-run76.json. The note digest and the final gate values are reported in the run reply.

