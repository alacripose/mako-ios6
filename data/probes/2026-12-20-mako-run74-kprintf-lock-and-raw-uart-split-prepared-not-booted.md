# 2026-12-20 mako run 74 kprintf lock and raw UART split prepared-not-booted

Ticket: T-MAKO-0001 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Contract and rules
Contract revision 1.2 was read in full through the door with the civilians ticket (85,367 bytes, 1,965 lines, blake3:ac4a8497980eeeb4cd2729784f65b8a3853363dd39731a3986c92a2a97ec6c81). AGENTS.md was read through the door (31,388 bytes, blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da). AGENT-language.md was read through the door (2,952 bytes, blake3:40145546d10fb3e130474b88694ace7dc98e7b1e47ed229ee3587efa3b4cfc3a). Ticket T-MAKO-0001 was read through the door before editing (11,895 bytes, blake3:29e6f920ecded64bc2070c5794fa16d2a8756f0d121d042f55df7f3be56895bc). Clauses relied on, verbatim: clause 9, "All project development and project-state inspection must use the approved family devkit." clause 11, "Project reads are not exempt from the devkit requirement." clause 20, "Direct commits, merges, releases, or deployment operations are permitted only when the ticket grants the relevant capability and the applicable Owner approval has been recorded." clause 46, "A project-state statement contradicted by the authoritative sweep or source must be withdrawn and corrected." Rule of Three, verbatim: "the third instance of a pattern should trigger refactoring and deduplication. The 1st and 2nd absolutely should not." All family reads and writes went through the devkit door. No heredoc was used. No temp, tmp, scratch or.work path was used. No Claude Code or Codex was used.

## Phone first
- Ala words: "Okay I restarted the phone".
- The run first checked Windows adb and fastboot through the door at 2026-12-20T11:10:16.964Z. adb.exe devices -l returned held true, refusal null, stdout List of devices attached with no device line. fastboot.exe devices returned held true, refusal null, stdout empty.
- The run then did the whole source edit, Debian sync, kernel build, boot image build and local artifact pull before any boot question. No boot happened in that work.
- Rechecks before any boot, with real gaps of 10 s and 15 s, all through the door: 2026-12-20T11:23:46.752Z, 2026-12-20T11:23:56.944Z and 2026-12-20T11:24:12.136Z. Every adb check returned held true, refusal null, stdout List of devices attached with CR LF and CR LF and no device line. Every fastboot check returned held true, refusal null, stdout empty.
- The phone did not answer. fastboot boot was not run. There is no run 74 boot, no 90 s capture, no preboot growing frame check, no decoded marker and no marker readback from a capture.
- Device output and times are recorded in data/run74/phone-preflight.json (1,399 bytes, blake3:ffe8dfbc49bcef2be3f8117e2b5d3b9360e24f0b6f37be10ad1464dd2843abb2) and in artifacts/receipts/prepared-not-booted-run74.json (1,599 bytes, blake3:ca8863796c4dfe78ba3cce06f77151fed7ca9eb7bacc340e9ebb487bcdf7a2b7).

## Source read before edit, Step 2
All source reads used the door. Sources read: pe_kprintf.c, pe_serial.c, pe_semihost.s, semihost.h, pe_apq8064_mako.c, pe_apq8064_mako.h, pe_init.c, pal.c, arm_init.c, osfmk/arm/lock.h, osfmk/arm/locks.h, osfmk/kern/simple_lock.h and osfmk/console/arm/serial_console.c.
- pe_kprintf.c before edit, 3,595 bytes, blake3:dfe4b47bf4d083292612a93f67cdca14afbf40558f0624d19770374ca78f0798, lines relied on:
 - line 53: "void (*PE_kputc) (char c)."
 - line 54: "decl_simple_lock_data(static, kprintf_lock)"
 - line 81: "simple_lock_init(&kprintf_lock, 0)."
 - lines 95-99: "if (!new_disable_serial_output && (!disable_serial_output || pal_serial_init()))" then "PE_kputc = PE_semihost_write_char." else "PE_kputc = cnputc."
 - lines 111-131: the whole kprintf body. Line 117 has the probe entry marker. Line 120 is "va_start(listp, format).". Line 125 is "_doprnt(format, &listp, PE_kputc, 16).". Line 128 has the post walk marker. Line 130 is "va_end(listp).".
 - Source finding: this ARM kprintf has no simple_lock call, no spin and no unlock anywhere in its body. kprintf_lock is declared and initialized, but the target kprintf never reads or takes it. The web fact that kprintf spins on a simple lock does not match this tree.
- pe_init.c lines relied on:
 - line 145: "pe_initialized = 1."
 - line 148: "PE_init_SocSupport()."
 - line 154: "PE_kputc = gPESocDispatch.uart_putc."
 - lines 158-159 select cnputc only if the kprintf boot arg is present. Lines 162-163 select null_putc only if silence_kprintf is present.
- Order in arm_init.c: line 155 calls PE_init_platform(FALSE, args). Line 160 calls PE_init_kprintf(FALSE). Line 193 calls PE_init_platform(TRUE, args). PE_init_platform(TRUE) at pe_init.c:154 resets PE_kputc to gPESocDispatch.uart_putc after PE_init_kprintf(FALSE). So the target kprintf at the cache message uses the mako UART putc. PE_init_kprintf(FALSE) setting PE_semihost_write_char at line 97 is overwritten before the cache message. The ARM32 PE_semihost_write_char body in pe_semihost.s is inside #if 0 and leaves only "bx lr".
- pe_apq8064_mako.c before edit, 47,344 bytes, blake3:4d2d6d4ba33adc0269e6e5a96cdac6b984c0b6b4f8cd20cfc0aad8979d2a6ded, lines relied on:
 - line 247: "static void mako_uart_putc(int c)"
 - lines 257-262: "for (spins = 0U. spins < 1000000U. spins++) {" with "if (mako_read32(mako_uart_base, MAKO_UART_SR) &" and "(MAKO_UART_SR_TX_READY | MAKO_UART_SR_TX_EMPTY)) {" then "break."
 - line 263: "mako_write32(mako_uart_base, MAKO_UART_TF, (uint32_t)(unsigned char)c)."
 - line 264: "mako_sync()."
 - lines 1258-1259: "gPESocDispatch.uart_getc = mako_uart_getc." and "gPESocDispatch.uart_putc = mako_uart_putc."
 - line 1269: "mako_uart_init()."
- pal.c lines 38-41: "int pal_serial_init(void)" returns 1.
- pe_serial.c lines 33-47: serial_putc checks pe_initialized, panics if gPESocDispatch.uart_putc is NULL, then calls gPESocDispatch.uart_putc(c).
- Lock word type: osfmk/arm/lock.h lines 30-43 define usimple_lock_data_t struct slock. First field is "hw_lock_data_t interlock." when MACH_LDEBUG, and otherwise the struct is "unsigned long lock_data[10].". osfmk/arm/locks.h lines 30-32 define "typedef struct hslock hw_lock_data_t, *hw_lock_t." with "uintptr_t lock_data.". The first 32-bit word of kprintf_lock is the lock word. A volatile unsigned int read of its address is safe and reports the lock value without changing it.

## What changed in run 74
- arm_init.c after edit, 9,135 bytes, sha256 ef715c6a5ca9bc4cdc88aab35e4a2786fed986d9c7e05a0c5435712167ed9df9, blake3:e3ac34c810467f3480b1edcd910ae838fc47ccb8a1132f1cf789aa71ae47a07d. In the else branch before the cache message kprintf: line 219 paints A9. line 220 paints B8 with the low byte of mako_kprintf_lock_word(). line 221 calls mako_raw_serial_test(). line 222 paints B7 after the raw test. line 223 sets mako_kprintf_probe = 1. line 225 calls kprintf("cache: initializing i+dcache... "). line 227 sets mako_kprintf_probe = 0. line 228 keeps A6 right after kprintf returns, before cache_initialize at line 230. A5 remains at line 213 before the if. If no_cache_arg is true, the A9 block is not on that branch.
- pe_kprintf.c after edit, 4,154 bytes, sha256 ebffae3152038e2e5ba699caafe912abc80f7762fdc7822298107264d1e17d9f, blake3:74bca3fad16efcc37faffc66f36ffbf89bb0b0fd3b23c30490948fea3a19e886. Lines 56-64 add the mako guarded probe flag and helper: "int mako_kprintf_probe = 0." and "unsigned int mako_kprintf_lock_word(void)" returning "*(volatile unsigned int *)&kprintf_lock.". Lines 115-129 add probe gated markers: B6 at kprintf entry before va_start. CF after va_start and before _doprnt. E0 after _doprnt returns and before va_end. The markers fire only for the target kprintf because the flag is set only there.
- No marker after lock acquisition was added. kprintf has no lock acquisition in this tree. CF is placed at the format walk start, where a post lock marker would sit, and is named as the format walk start marker, not as a lock result. B8 reports the lock word low byte before the call so a held lock is visible, not guessed.
- pe_apq8064_mako.c after edit, 49,038 bytes, sha256 c9a4abfb09050a771db8d10779def88c33a2600395dace74e1aec603261a9502, blake3:a7c0d78ea068c53bf92452acbe9a32b57537507dfd34ef14ed668c5dc2888ead. Lines 1045-1048 add mako_xnu_marker_value. Lines 1050-1061 add mako_raw_serial_test: save CPSR with mrs, mask IRQ and FIQ with cpsid if, call mako_uart_putc(82) 40 times (82 is ASCII R), restore CPSR with msr cpsr_c. The test uses the direct UART putc with no kprintf and no PE_kputc. The 1,000,000 spin bound per character remains unchanged.
- pe_apq8064_mako.h after edit, 8,253 bytes, sha256 51f11c6e5a02d6ef72fba5080c67219ab36a349a1f12904c4f20c32f0f54ea2d, blake3:b0c70b50981af6b49b8b267106561d00f1bc18b80d195c2fabed8f850278babb. Lines 161-166 declare mako_xnu_marker_value, mako_raw_serial_test, mako_kprintf_lock_word and the extern mako_kprintf_probe under BOARD_CONFIG_APQ8064_MAKO.
- Kept 8C, 8D, 8E, A3, A4, A5, the GIC order E4 to E7 then 97, 98, 99, 9F, 9C, the section mappings, the long 0x00FFFFFF watchdog, D8 with no GCC faulting read, and page route debt FA and FB.

## Source and build digests
- Four changed source files were written through the door and then written to Debian under /home/alacrity/mako-toolchain/src/xnu-hd2/xnu/. Debian sha256 matched the local files for all four before build.
- Debian host 192.168.0.15 was reached through the carrier. /usr/bin/uname -a returned "Linux cua-driver 6.12.115+deb13.1-amd64 #1 SMP PREEMPT_DYNAMIC Debian 6.12.115-2 (2026-11-01) x86_64 GNU/Linux". Four debian-write calls returned held true, refusal null.
- make exited 0 with TARGET_CONFIGS="debug arm apq8064_mako" on Debian host 192.168.0.15. Build log /home/alacrity/mako-run74-make.log. The log shows CC for pe_apq8064_mako.c, pe_kprintf.c and arm_init.c and LD mach_kernel.sys.
- mach_kernel.sys 9,665,892 bytes, sha256 91add39b4ef63c1b5170c424582cd642bb81ea51562f16e728462642c16f6847, blake3 784bd072649bc14ead05236cbe5dabc432f4812071a85f6c8f03808996cf9f04. Run 73 kernel was 9,665,504 bytes, so the run 74 kernel is 388 bytes larger.
- build/mako-boot-test.img 9,967,616 bytes, sha256 7b000d24ac3ad9f7e18d850c96811f712f0150202a057682b0e8f067e8c9a808, blake3 c0bf3ee31540529d0054304bbf2fbc2fee4b628e52eae86dd667207d71a2764b. The image was built with the explicit kernel path and build_boot_image.py exited 0.
- New receipt artifacts/receipts/boot-image-run74.json, 2,569 bytes, blake3 a5448d3373057f4002a83cf52ca7d807888292e61f05a6189e67b2d34e46d2f9. Its cmdline is "console=ttyHSL0,115200,n8 androidboot.hardware=mako lpj=67677 user_debug=31 vmalloc=340M buildvariant=userdebug". It has no -no-cache.
- Runner tools/run_probe.mjs after edit, 10,859 bytes, blake3 2d352fb60d5fbd28d5276da50c981adb0f62ee84a33ea4e9169c7919c8b44209. Decoder data/run74/decode74.py, 1,965 bytes, blake3 e295d6108a708ef96c9010f116874af59782b36f57264704ddc3b0fd8367c937. Both point at run74 paths and were not executed because no boot happened.
- The committed bootloader receipt artifacts/receipts/fastboot-status.json was kept untouched, 580 bytes, blake3 89fe3bacad79e8cfc6588d7873603485ac5779d6d533eeb794c3eb1fd3353a51. New preflight and prepared-not-booted receipts use new file names. The previous artifacts/receipts/boot.json and artifacts/receipts/boot-image.json were not overwritten.

## Findings prepared for boot
- Source finding: ARM pe_kprintf.c declares and initializes kprintf_lock, but the target kprintf takes no lock. The lock spin part of the web fact is absent in this tree. The UART busy wait is present in mako_uart_putc, and PE_init_platform(TRUE) installs mako_uart_putc as PE_kputc at pe_init.c:154 before the target kprintf.
- Prepared order after A5 on the else branch: A9, then B8 lock word low byte (expected 00 because simple_lock_init sets the word to 0), then mako_raw_serial_test writes 40 bytes of ASCII R (82) directly through mako_uart_putc with IRQ and FIQ masked, then B7, then B6 at kprintf entry, then CF after va_start before _doprnt, then E0 after _doprnt returns, then existing A6 after kprintf returns, then cache_initialize at arm_init.c:230.
- Note for decode: A9 is also an early page table data tag in pe_apq8064_mako.c, so a run 74 decode must scope the A9 marker to the time after A5. Tags B6, B7, B8, CF and E0 do not collide with the current board data tags.
- Prepared outcome map, not measured: no B7 after A9 and B8 means the raw 40-character UART write hung and the UART busy loop is the cause. B7 painted and no B6 means the raw test returned and the stop is at kprintf entry or its argument setup. B6 and CF painted but no E0 means the raw test returned and the stop is inside _doprnt or its first PE_kputc calls. E0 painted but no A6 means the stop is after the format walk before kprintf returns. A6 painted means kprintf returned and the stop is at or after cache_initialize. B8 nonzero would show a held lock word low byte before the call.
- None of these marker values was measured because no boot happened. The run 74 image is built and ready for a boot when the phone answers.

## What run 74 settles
- Source: this ARM kprintf does not take kprintf_lock in kprintf. The lock spin in the web fact does not exist here. The target cache kprintf uses mako_uart_putc through PE_kputc after PE_init_platform(TRUE) at arm_init.c:193.
- Source: mako_uart_putc has a bounded busy wait of 1,000,000 spins per character for TX_READY or TX_EMPTY. The raw 40-character test is built to separate that wait from the kprintf format walk.
- Build: the run 74 kernel and boot image built on Debian 192.168.0.15 and the image cmdline has no -no-cache. The committed bootloader receipt was untouched and new receipts use new names.
- Phone: Windows adb and fastboot saw no phone at 11:10:16.964Z and at the three rechecks 11:23:46.752Z, 11:23:56.944Z and 11:24:12.136Z. Run 74 did not boot and produced no capture or marker reading.

## Could not confirm
- Whether the marker layer paints A9, B8, B7, B6, CF or E0 on hardware, and whether A6, cache_initialize, 90 or later path markers appear.
- The runtime value of the kprintf lock word low byte.
- Whether the raw 40-character mako_uart_putc write returns or hangs.
- Whether _doprnt returns and whether kprintf returns.
- Any verified frame count, growing capture, marker readback from a capture, or run 74 mp4 file. None exists because no boot ran.
- Whether the phone has returned to Android after the restart and any watchdog window. The phone stayed absent through the three rechecks.
- The direction of the stop cause between the UART putc path and the kprintf format walk. The split is prepared and built, not measured.

## Lifestream and collab
lifestream --say --as juno was refused with roster-row-absent (exit 1, at 2026-12-20T11:25:27.850Z). collab --post --as juno was refused with roster-row-absent (exit 1, same time). Recorded in data/run74/lifestream74.json, 487 bytes, blake3 1b086e694c3614c9f5b06e4316f0817e7b2cd749f8ae1842afd1d332387bcad6. No key was guessed. Work continued.

## Gate
Gate passed: 12 checks, 0 refusals, stdout blake3 0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268, saved in data/run74/gate74-stdout.txt (1,068 bytes, same blake3). Gate receipt artifacts/receipts/gate-run74.json is a new file (1,471 bytes, blake3 8804af8ed9aa15353ce9aea291a4e4494816f608e73a22ebdcdfb2fcecf6fb99). tools/port.py status exited 3 (boot blocked) and wrote artifacts/receipts/port-status.json and ipsw-status.json. the kernel stage shows passed for 9,665,892 bytes. tools/port.py plan wrote docs/NEXT-STEP.md. tools/landing.py wrote site/index.html and tools/landing.py --check passed. tools/prose_write.py rewrote the README run 74 paragraph and changed this note in place. tools/record_row.py appended one ledger row. Lifestream and collab refused as juno with roster-row-absent and were recorded in data/run74/lifestream74.json. The committed bootloader receipt artifacts/receipts/fastboot-status.json was kept untouched. new receipts boot-image-run74.json, prepared-not-booted-run74.json and gate-run74.json use new names.