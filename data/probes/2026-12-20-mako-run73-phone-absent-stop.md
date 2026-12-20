# 2026-12-20 mako run 73 phone absent preflight stop

Ticket: T-MAKO-0001 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Contract and rules
Contract revision 1.2 was read through the door with the civilians ticket (85,367 bytes, 1,965 lines, blake3:ac4a8497980eeeb4cd2729784f65b8a3853363dd39731a3986c92a2a97ec6c81). AGENTS.md was read through the door (31,388 bytes, blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da). AGENT-language.md was read through the door (2,952 bytes, blake3:40145546d10fb3e130474b88694ace7dc98e7b1e47ed229ee3587efa3b4cfc3a). Ticket T-MAKO-0001 was read through the door (11,895 bytes, blake3:29e6f920ecded64bc2070c5794fa16d2a8756f0d121d042f55df7f3be56895bc). Clauses relied on, verbatim: clause 9, "All project development and project-state inspection must use the approved family devkit." clause 11, "Project reads are not exempt from the devkit requirement." clause 46, "A project-state statement contradicted by the authoritative sweep or source must be withdrawn and corrected." Rule of Three, verbatim: "the third instance of a pattern should trigger refactoring and deduplication. The 1st and 2nd absolutely should not." All family reads and writes went through the devkit door. No heredoc was used. No temp, tmp, scratch or.work path was used.

## Phone first at 2026-12-20T10:44:33.272Z
- Windows adb.exe devices -l through the devkit door returned held true, refusal null, stdout "List of devices attached" with no device line.
- Windows fastboot.exe devices through the devkit door returned held true, refusal null, stdout empty.
- The phone is absent from both Windows adb and fastboot. Run 73 stopped at Step 1 before any source edit, sync, build, boot image, boot or capture.
- No marker at arm_init.c:196, after PE_parse_boot_argn at 208, after kprintf at 211, inside cache_initialize entry, or inside cache_initialize after the cache ops table and platform cache hook was added. Run 73 did not read the cache hook source because Step 1 stopped the run first.
- Hints for the planned cache hook check are not a finding for this run because they were not measured this run.

## What this settles
- At 2026-12-20T10:44:33Z the phone is absent from Windows adb and fastboot after run 72.
- Run 73 steps 2 to 7 cannot proceed without a visible phone. No run 73 kernel edit, build, boot, capture, gate change or ledger boot row happened.
- This stop note and data/run73/phone-preflight.json are the run 73 record.

## Next step
- Start run 73 again from Step 1 and check Windows adb and fastboot. If the phone is visible in Android or fastboot, continue with the planned marker split and cache hook reading.

## Lifestream and collab
lifestream --say --as juno was refused with roster-row-absent (exit 1, at 2026-12-20T10:45:16.169Z). collab --post --as juno was refused with roster-row-absent (exit 1). Recorded in data/run73/lifestream73.json, 487 bytes, blake3 68ae431e2642af9eb339115694cc8968cf33ebb78b0993398a5f20cbacd40cfb. No key was guessed. Work stopped at Step 1.
