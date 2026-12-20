# 2026-12-20 mako run 79 watchdog reset test, one boot, capture and decode from A5 to abort FA FB

Ticket: T-MAKO-0001 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Contract and rules
Contract revision 1.2 was read in full through the door with the civilians ticket (85,367 bytes, 1,965 lines, blake3:ac4a8497980eeeb4cd2729784f65b8a3853363dd39731a3986c92a2a97ec6c81). AGENTS.md was read through the door (31,388 bytes, blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da). AGENT-language.md was read through the door at C:/Users/ala/Documents/shploingus-clean/AGENT-language.md (2,952 bytes, blake3:40145546d10fb3e130474b88694ace7dc98e7b1e47ed229ee3587efa3b4cfc3a). Clauses relied on, verbatim: clause 9, "All project development and project-state inspection must use the approved family devkit." clause 11, "Project reads are not exempt from the devkit requirement." clause 20, "Direct commits, merges, releases, or deployment operations are permitted only when the ticket grants the relevant capability and the applicable Owner approval has been recorded." clause 46, "A project-state statement contradicted by the authoritative sweep or source must be withdrawn and corrected." Rule of Three, verbatim: "the third instance of a pattern should trigger refactoring and deduplication. The 1st and 2nd absolutely should not." All family reads and writes went through the devkit door. No heredoc was used. No temp, tmp or.work path was used. No Claude Code or Codex was used.

## Correction in the record under clause 46
Correction: the "phone returned after the watchdog" lines in runs 67 to 78 rest on a later adb check, not on an observed reset, and may have been Ala's hand.

The correction from Buffy also records that the run 67 brief asked for the watchdog value 0x00FFFFFF and that the overclaim was repeated in the run 68 brief. Run 67 booted about 07:40 UTC, adb saw no device at 07:46:17, 07:46:34 and 07:46:49, and at 07:49:58 adb showed sys.boot_completed = 1. No reset was observed. A 512 s watchdog from 07:40 is about 07:48:32, so the time fits a watchdog reset and it also fits the hand of Ala. This line corrects the record. It is not a breach and no work is stopped.

## Step 1 phone check
- adb.exe devices -l through the door at 2026-12-20T20:39:45.271Z answered serial 01acf2a84f107762 as device product:occam model:Nexus_4 device:mako transport_id:39. fastboot.exe devices at 20:39:45.369Z returned empty stdout. adb shell getprop sys.boot_completed at 20:39:45.462Z returned 1. The phone was in Android and answered. Record: data/run79/phone-preflight.json (897 bytes, blake3:d0999240abaabf837f68d5618f8de620ad0ec56edd9b8efa553ff8b5b5c6b1b2).

## Step 2 watchdog read
- shim/mako_boot.S was read through the door (10,798 bytes, blake3:52e16d51e2dc41c0708329fd8c04f4b2572103bf1231b4e6ef2980d9c0b261f0, sha256 ed2be1180cfa15e5ea2d841ddd53ad39fd17c0392dee7185852dd3e338139006). Lines 25-31 hold movw r1,#0x0000, movt r1,#0x0032, str r1,[r0,#0x4c] and str r1,[r0,#0x5c], with the comment that run 75 set the 100 s value. The watchdog was already 0x00320000, which is 100 s at 32768 Hz. It was near 100 s, so it was left unchanged and the shim was not rebuilt.

## Step 3 build, one boot and one capture
- Debian 192.168.0.15 was reached and read through the carrier. The make command in /home/alacrity/mako-toolchain/src/xnu-hd2/xnu with TARGET_CONFIGS="debug arm apq8064_mako" exited 0 and reported "Nothing to be done". The rebuilt kernel is 9,666,008 bytes sha256 c28621df868475672affb2427b9059dfcd1dc3a9e094fb498be335a133130e68. The boot image build with tools/build_boot_image.py produced 9,967,616 bytes sha256 0a547d65f5be81ac6efd0f21f157409abcc68ec798ecf163348c7e80d6c75c69. Both digests are identical to run 76, so the local build is unchanged. Receipt: artifacts/receipts/boot-image-run79.json (2,569 bytes, blake3:4073d670f2ad2f987a495ed66e31b38002f2c66054173138421cbdbd89c8142f).
- One fastboot boot of build/mako-boot-test.img ran at 2026-12-20T20:41:04.935Z. Preboot checks are in artifacts/obs/run79-preboot.json (680 bytes, blake3:bf00bd5c5919c15889fde7eb2f4534c23da638ba61a9dd902aa77cdf7b010056). One 90 s capture ran to /home/ala/mako-run79.mp4 on capture host ala@192.168.0.38. The file is 38,294,365 bytes, 90.000 s, 1280x720 at 30 fps, 2,700 frames, sha256 0d558f355e6d7a68d52c6dcdb329070ba9715ea24ff51f62e4bb60c3d6554b6d. The local copy is artifacts/obs/run79.mp4 (blake3:5209e2275acea5f27d790d7430e84f8e720024a9180f756e6c07d239bc6137d7). No other kernel source or probe was changed.

## Step 4 reset test
- UTC of fastboot boot: 2026-12-20T20:41:04.935Z.
- UTC of first adb answer that showed the phone in Android: 2026-12-20T20:43:00.951Z. artifacts/obs/run79-return.json records returned true at that time with serial 01acf2a84f107762 transport_id:40 and boot_completed empty. artifacts/obs/run79-return.json (539 bytes, blake3:fb96c50476fd957576200dd964852601e60138bb1cfe95f7c112467656c88529).
- Gap: 116.016 s. Watchdog value: 100 s. The phone was absent in every 2 s poll (56 polls) until 20:43:00.951Z. Later checks: adb devices answered at 20:43:31.559Z with boot_completed empty in data/run79/return-check.json (896 bytes, blake3:ce2514ab25c6b03920b9178c64bad7e8575748fae25b5f43c752cf35c6ac961f, uptime refused run-script-arg-outside-office), and sys.boot_completed returned 1 at 2026-12-20T20:44:07.926Z.
- Result under the stated test: unknown, a person may have restarted it. The gap is 16.016 s above the 100 s watchdog value, so it does not fit the value within a few seconds. A reset at 100 s followed by about 16 s of Android bring-up would also fit the times, but no reset was observed and a single later adb check cannot separate a watchdog reset from the hand of Ala. The phone did not return on its own in this record.

## Decode from A5 through marker 90
- The decode ran over ssh on ala@192.168.0.38 with the script sent in a base64 pipe to python3, with no temp file on any host. The first run 79 decode used the run 73 screen geometry and the phone had moved, so the 5x8 marker grid was measured from run 79 frames and the sampling was corrected with a per-row top and bottom edge. The corrected decode reads the same settled tags as the source: A5, A9, B8, BC, FA and FB. Frames at 78.0 s and 75.2 s were checked against the corrected grid. Script: data/run79/decode79.py (2,135 bytes, blake3:454f1d605a98399a01eda523699dc5ff1345fa904a1d9fbc329d5f3da5899964). Output: data/run79/decode79-output.txt (15,832 bytes, blake3:23392801d985afa98e1ea6eafc7d1e0bcc7819cab35fb6abee25f935039a41e1). The earlier wrong-geometry output was replaced.
- Earlier in the same capture the section page read was seen as BD 0xFFFFFFFF then FA 0x00000007 and FB 0xC00F5000, and CD 1 at 48.73-48.80 s. That is the page abort already recorded in earlier runs.
- Markers after A5, with paint transients separate from settled values:
 - A5 at 73.97-74.43 s, 15 frames, settled value 0x00000001.
 - A9 at 74.50-74.93 s, 14 frames, value 0x00000001.
 - B8 at 75.00-75.43 s, 14 frames, settled value 0x00000000. The first frames still show the old value 1 while the marker paints.
 - BC at 75.47-76.23 s, 24 frames, settled value 0x000000F7.
 - FA at 76.30-76.87 s, 18 frames, settled value 0x00000005. Its first frames still show the old low byte F7.
 - FB at 76.90-89.97 s, 395 frames, settled value 0xF0240008 held from 77.40 to 89.97 s, 378 frames.
- B7, A6, A7, A8 and marker 90 are absent. The sequence stops at the abort pair FA and FB.
- Source positions: arm_init.c line 213 A5, 219 A9, 220 B8, 221 BC, 222 mako_raw_serial_test, 223 B7, 224 probe 1, 226 kprintf, 228 probe 0, 229 A6, 231 cache_initialize, 233 marker 90. FA and FB are painted only by mako_abort_caught in pe_apq8064_mako.c lines 196-203, called at trap.c line 332 when mako_abort_catch_active is not zero.
- FB value 0xF0240008 equals mako_uart_base 0xF0240000 plus MAKO_UART_SR 0x0008. That address is read in mako_uart_putc at pe_apq8064_mako.c line 258, called from mako_raw_serial_test at line 1060. The settled FA value 5 is the fault status word seen with that far address. mako_map_device_sections at lines 154-187 maps UART section VA 0xF0200000 to PA 0x16300000 and sets mako_uart_base to 0xF0240000, and it runs at line 462 because page_aborted is 1. The record shows the abort happened at the raw serial test first status read. Why mako_abort_catch_active was nonzero at that point is not settled by this run and is not guessed here.

## What this run settles and what it cannot confirm
- Settles: the phone answered before the boot. The watchdog in shim/mako_boot.S was already 0x00320000 and was left unchanged. The Debian rebuild produced the same kernel and boot image digests as run 76. One boot and one 90 s capture ran. The decode reaches A5, A9, B8 with value 0, BC with value 0xF7, then abort FA with value 5 and FB with value 0xF0240008 held to 89.97 s. B7, A6, A7, A8 and marker 90 were not reached. The return gap is 116.016 s against a 100 s watchdog, so the stated test answer is unknown, a person may have restarted it. The runs 67 to 78 return overclaim is corrected above.
- Could not confirm: whether the return came from the watchdog reset or from the hand of Ala. Why mako_abort_catch_active was nonzero during mako_raw_serial_test. Whether kprintf or cache_initialize runs after the abort. The GCC read was not attempted and waits for the next run at the offsets that the Linux mako clock driver uses, not 0x000 or 0x2FC0.
- No new probe was added and the kernel was not changed. Rule of Three was kept, so the second shim instance and the repeated marker pattern were not refactored.

## Lifestream and collab
lifestream --say --as juno was refused with roster-row-absent (exit 1). collab --post --as juno was refused with roster-row-absent (exit 1). Recorded in data/run79/lifestream79.json (1,683 bytes, blake3:8446b8f6b87ee21dc00da90fae1d34b48c74def03013b89a6382dc39e635b363). No key was guessed and work continued.

## Gate
Gate ran through the door after the note, README, port and landing steps. The ledger row was appended after the gate. Gate stdout is saved in data/run79/gate79-stdout.txt and the gate receipt in artifacts/receipts/gate-run79.json.

