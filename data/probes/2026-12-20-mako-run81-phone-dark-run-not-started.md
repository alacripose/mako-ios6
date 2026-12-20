# 2026-12-20 mako run 81 phone preflight dark, run did not start

Ticket: T-MAKO-0001 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Contract and rules
Development contract revision 1.2 descriptor quoted: F:/Documents/civilians/contracts/development_contract.md, 85,367 bytes, 1,965 lines, blake3:ac4a8497980eeeb4cd2729784f65b8a3853363dd39731a3986c92a2a97ec6c81. The contract was read in full through the door with the civilians ticket in run 80. At the start of run 81 a new door read with T-MAKO-0001 was refused: ticket-does-not-name-the-project, the file is under civilians and the ticket names mako-ios6. AGENTS.md was read in full through the door in run 81 (31,388 bytes, blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da). Clauses relied on, verbatim: clause 9, "All project development and project-state inspection must use the approved family devkit." clause 11, "Project reads are not exempt from the devkit requirement." clause 20, "Direct commits, merges, releases, or deployment operations are permitted only when the ticket grants the relevant capability and the applicable Owner approval has been recorded." clause 46, "A project-state statement contradicted by the authoritative sweep or source must be withdrawn and corrected." Rule of Three, verbatim: "the third instance of a pattern should trigger refactoring and deduplication. The 1st and 2nd absolutely should not." All family reads and writes went through the devkit door. No heredoc was used. No temp, tmp or.work path was used.

## Step 1 phone check
- adb.exe devices -l through the door at 2026-12-20T21:48:20.071Z answered held true and exit 0 with stdout "List of devices attached" and no device line. fastboot.exe devices at 21:48:20.511Z answered held true and exit 0 with empty stdout. adb shell getprop sys.boot_completed at 21:48:20.712Z was refused with run-failed and exit 1, stderr "adb.exe: no devices/emulators found".
- A second preflight recorded in data/run81/phone-preflight.json at 2026-12-20T21:48:41.803Z had the same result: adb no device, fastboot empty, getprop refused run-failed. Record: data/run81/phone-preflight.json (851 bytes, blake3:7a36b1c83fd6a2a162f1834a62318e9676eb51d9276fa7b0e5d70fc6a530a69c).
- The phone is dark and not in Android or fastboot. Ala has to bring it back by hand. Per step 1 the run did not start and the work stops here. No boot, capture, decode or reset test was attempted.

## Steps 2 to 7 not run
- The pmap source quote for cache clean, DSB, ISB and TLB invalidate was not gathered for run 81 because the phone check failed first and the run stopped.
- The xnu table write visibility routine was not selected or used. The map path was not changed. The kernel was not changed. No Debian rebuild ran. No boot image was copied or verified for a boot. No fastboot boot ran. No 90 s capture ran. No decode ran. No TTBCR, TTBR0, TTBR1 or DACR read was attempted. No clock read or raw serial read ran. The run 80 kernel and image remain the latest build and are not claimed as run 81 results.
- What run 81 settles: the phone did not answer adb or fastboot at 21:48Z, so no run 81 probe could run. What it cannot confirm: anything about the mapping walk, the cache, barriers, TTBR selection, DACR, the GCC offsets or the raw serial read. All of those stay open.

## SSDF practice in the record
- No code change and no executable test ran in run 81. The preflight record and this note serve NIST SP 800-218 SSDF practice RV.1 (identify and confirm vulnerabilities on an ongoing basis) by recording absence instead of claiming a test, and PS.2 (software release integrity verification) by keeping the evidence path and digest with the run record.
- Rule of Three was kept. No new code pattern was added and no refactoring was done.

## Lifestream and collab
lifestream --say --as juno was refused with roster-row-absent (exit 1). collab --post --as juno was refused with roster-row-absent (exit 1). Recorded in data/run81/lifestream81.json (1,599 bytes, blake3:6bde7b4fc48dbdf75fd5119e41b5fdd646f8057f42f71c2adf26f30ac3ad5674). No key was guessed and work continued to the record only.

## Gate
Gate runs through the door after the note and README update. The ledger row is appended after the gate. Gate stdout is saved in data/run81/gate81-stdout.txt and the gate receipt in artifacts/receipts/gate-run81.json.
