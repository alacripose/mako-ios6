# 2026-12-21 mako run 84: Marlowe poll, run 83 capture decode and Juno commit identity

Ticket: T-MAKO-0001 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6

## Contract and rules
The development contract revision 1.2 was read through the devkit door with the civilians ticket T-MAREN-0004@civilians. The door returned 85,367 bytes and blake3:ac4a8497980eeeb4cd2729784f65b8a3853363dd39731a3986c92a2a97ec6c81. The project AGENTS.md was read in full through the door, 31,388 bytes, blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da. Contract section 18 at lines 382 to 408 opens: "The Agent must not silently narrow the authorized task." Rule of Three from AGENTS.md, verbatim: "the third instance of a pattern should trigger refactoring and deduplication. The 1st and 2nd absolutely should not." No /tmp, /var/tmp or.work path was used in run 84. All family reads and writes went through the devkit door. No heredoc was used.

## Job 1: Marlowe request and bounded poll
The request already sent in run 83 remains on record. The signed request row is F:/Documents/systems_orchestration_manager/logs/authority/2026-12-21-juno-marlowe-request-sent.jsonl, 2,232 bytes, blake3:a319cc0686b9238be7d127167563542a1be908a3979dc9698f0053148ee626fa. The request text was: "Juno asks Marlowe: please report all changes made to the Debian machine and its copies of the family projects. Ala asked me to connect to the lifestream and ask you directly." Both transcript rows are in workspace.transcript.jsonl at at_ms 1797812285538 (to marlowe, digest blake3:3a91d6c8140a0fda4999fa22a6079fa976784b8a55ee53510c0e34ff48849e5f) and at_ms 1797812286866 (to everyone, digest blake3:9c3f1205209147e76c15a0942682f1305e7d976cbdbb7148404f6347fa52a50e).

The stream calls returned as follows:
- Lifestream direct message to marlowe over TLS 192.168.0.2:8842 held true, message_digest blake3:3a91d6c8140a0fda4999fa22a6079fa976784b8a55ee53510c0e34ff48849e5f, reply_frame_digest blake3:e9629e0e9d30cdfdc72a64f3640ab35faf41c873c53a79d9b7d8a5cfc2d43c89, frame_verified 9abe8f53decae905df23773b39e926e4e7f09ee0c77b3adf0cbb2a792e84b7 signed by 2 distinct keys. Saved at data/run83/lifestream-juno-response.txt, 1,523 bytes, blake3:d53dd581cd85f002bff4d8f4c27e16d0abcf55e673c8d5493386fcaf96df91a6.
- Collab post to everyone held true, message_digest blake3:9c3f1205209147e76c15a0942682f1305e7d976cbdbb7148404f6347fa52a50e, reply_frame_digest blake3:5999fdfe3e4e09fcf93e4863e1cf632469b204c68e41a70ce4f39348f5dad543, frame_verified 200bae9d4ad05424961df1cf2e159853be3475f986c56494c204b2f2431d43bf signed by 2 distinct keys. Saved at data/run83/collab-juno-response.txt, 1,512 bytes, blake3:3da2abc3a9a90c8ecb32cca0b13575950697976e557c706f1b787f2f6001f948.

Run 84 polled both door-readable transcripts every 5 seconds for 92 seconds, from 2026-12-21T00:38:52.839Z to 2026-12-21T00:40:25.228Z. Result: no reply observed between 2026-12-21T00:38:52.839Z and 2026-12-21T00:40:25.228Z. Throughout the window the orchestration-devkit/workspace.transcript.jsonl stayed at 46 lines, 35,893 bytes, blake3:6111311f6425d2eb3503134e050a8b58f72521de9df22a4e2f71195c3254fc16, and workspace.transcript.jsonl stayed at 33 lines, 42,269 bytes, blake3:12724c97463b61a911bd37294bd3c5ebe365f1d591867a62108debf99245c301. No row from Marlowe appeared. The request row is kept. Poll result: data/run84/marlowe-poll-result.json, 12,174 bytes, blake3:491e5aa176f8ba783cc14da35f610bf52a42a37fbfe5733a85fd74139dc93907. console log data/run84/marlowe-poll-console.txt, 9,099 bytes, blake3:a33577c7952f18c81b350d910e0dc80e73f29e15be877f93beb9537b1c75f436.

## Job 2: run 83 capture decoded without a new boot or rebuild
No fastboot boot ran in run 84 and no kernel rebuild ran in run 84. The run 83 image is the image that booted. Capture host check at 2026-12-21T00:43:04.695Z through the Debian carrier: /home/ala/mako-run83.mp4 is 37,088,794 bytes, duration 90.000000 s, sha256 2a52ed7b5537e6b6f98cac746a3a9b829714e9cfcee0e8d19d9294e5f8265fcc. Record: data/run84/sanity84.json, 1,805 bytes, blake3:893430cb9331f38ce7073022a84f9f1770ea02d081b46391ed1a427028910f51. The run 83 phone return receipt is artifacts/obs/run83-return.json, 8,850 bytes, blake3:37e60f28a58e73dfe4c13685a3a05b2e761d55769dffa2848038251854e8c73c. it records adb device 01acf2a84f107762 returned at 2026-12-20T23:40:10.662Z. The boot image receipt is artifacts/receipts/boot-image-run83.json, 1,665 bytes, blake3:064f5150859fa41f07971df95c5299d2b4ea29901be1d2e924fd97e56bde8fb4.

The first decode attempts read the grid transposed. The corrected calibration reads the video grid as 5 columns across x and 8 rows down y. The rightmost column is the tag. the other four columns are the value bytes from MSB to LSB. the top row is bit 7 and the bottom row is bit 0. `mako_marker_word` paints the tag band first and the value bands after it, so a complete value is often visible in the value columns while the next marker's tag is already showing. The decoder was fitted to the screen grid corners and checked on stable frames. Transition frames contain partial cells by construction and were not used as values. No requested stable marker cell was refused as glare. A static reflection near video pixels x 69 to 104 and y 108 to 112 at 320x180 overlaps the lower edge of the leftmost grid column. each cell was sampled at its fitted center above that edge and no value was taken from the reflection. Decoder: data/run83/decode83_final.py, 1,772 bytes, blake3:d22a164618d8cebf9a7b827f96f0037f5fbd95950d8aa50e0475ba707afe6224. Full scan: data/run83/decode_final_output.txt, 5,304 bytes, blake3:cd8331c43fd546133499b6eb68e4997a35fbdb7c6b3873a0fae2017156a8949c. Segment scans: data/run83/decode_seg_43_57.txt (2,962 bytes, blake3:4e28abe0dab5c2989a47b28aa9d8b8098a728da2e9c8796ea11b9dabb32419e7), data/run83/decode_seg_49_60.txt (4,070 bytes, blake3:430e305a2248e57fce07431f44843a78d30582098a88eb8bc35b8d182c6d73a8), data/run83/decode_seg_58_72.txt (4,812 bytes, blake3:dee17847d8a9716c5298cadc3db22fe525663c444085a291bd58895ab7487add).

### io_map route and branch
`MAKO_GCC_BASE` is 0x00900000 and `MAKO_GCC_SIZE` is 0x4000 in pe_apq8064_mako.h lines 72 and 73. `ml_io_map` in machine_routines.c line 97 to 99 returns `io_map(phys_addr, size, VM_WIMG_IO)`. `io_map` in pmap.c line 1989 to 2007 has two branches:
- Early branch, line 1993: `if (kernel_map == VM_MAP_NULL) {`. Line 1997: `start = virt_begin.`, line 1998: `virt_begin += round_page(size).`, line 2000 calls `pmap_map_bd(start, phys_addr, phys_addr + round_page(size), VM_PROT_READ | VM_PROT_WRITE, flags).`.
- Late branch, lines 2002 to 2003: `(void) kmem_alloc_pageable(kernel_map, &start, round_page(size)).` and `(void) pmap_map(start, phys_addr, phys_addr + round_page(size), VM_PROT_READ | VM_PROT_WRITE, flags).`.

The tree uses `virt_begin` in the early branch, not `virtual_space_start`. `virt_begin` is set in `pmap_bootstrap` at pmap.c line 2756 from `*__first_avail`. `virtual_space_start` is a separate variable in osfmk/vm/vm_resident.c. The run 83 call returned gcc_leo_va = 0xC00F5000 and phase marker 0x81 = 0x00000001, so `kernel_map == VM_MAP_NULL` was true and the call took the early branch through `pmap_map_bd`. The late branch did not run. The two branches can fail differently: the early branch hands out `virt_begin` and installs an L2 linear range through `pmap_map_bd`, while the late branch allocates from the kernel io submap and maps through `pmap_map`.

### Leo route and section control reads side by side
The Leo route mapped MAKO_GCC_BASE 0x00900000 size 0x4000 with `ml_io_map` and received VA 0xC00F5000. Each Leo read used `mako_fault_read32(gcc_leo_va, offset)`. The section route read `MAKO_SECTION_GCC_VA` 0xF0100000 plus the same offset. All FSR values below are full words. Values are the returned read values.

| Offset | Leo VA | Leo value | Leo FSR | Leo FAR | Section VA | Section value | Section FSR | Section FAR |
|---|---|---|---|---|---|---|---|---|
| 0x2c60 | 0xC00F7C60 | 0x00000000 | 0x00000007 | 0xC00F7C60 | 0xF0102C60 | 0x00000000 | 0x00000005 | 0xF0102C60 |
| 0x2c64 | 0xC00F7C64 | 0x00000000 | 0x00000007 | 0xC00F7C64 | 0xF0102C64 | 0x00000000 | 0x00000005 | 0xF0102C64 |
| 0x2ca0 | 0xC00F7CA0 | 0x00000000 | 0x00000007 | 0xC00F7CA0 | 0xF0102CA0 | 0x00000000 | 0x00000005 | 0xF0102CA0 |

The Leo route therefore did not return zero because of a clean read. It faulted on all three offsets with FSR 0x00000007 and FAR equal to the attempted Leo VA. The section route faulted on all three offsets with FSR 0x00000005 and FAR equal to the attempted section VA. Marker 0x8B is 0x00000000: the conditional route fix did not apply because `leo_faults` was nonzero. The source condition at pe_apq8064_mako.c line 728 is `if (leo_faults == 0U && section_faults!= 0U)`.

### Markers added in run 82 and 83, now read out
| Marker | Meaning | Decoded value |
|---|---|---|
| 0x80 | `ml_io_map(MAKO_GCC_BASE, MAKO_GCC_SIZE)` return VA | 0xC00F5000 |
| 0x81 | `kernel_map == VM_MAP_NULL? 1: 0` startup phase | 0x00000001 (early branch) |
| 0x8B | Conditional ml route fix applied | 0x00000000 |
| 0xE0 | Direct CP15 DFSR read in abort handler | 0x00000007 on each of the three Leo faults. 0x00000005 on each of the three section control faults |
| 0xE1 | L1 slot 0xF02 from TTBR0 table | 0x16300402 |
| 0xE2 | L1 slot 0xF02 from TTBR1 table | 0x16300402 |
| 0xE3 | L1 slot 0xF01 from TTBR0 table | 0x00900402 |
| 0xE8 | L1 slot 0xF01 from TTBR1 table | 0x00900402 |
| 0xEB | DACR at the L1 table read | 0x00000001 |
| 0xF1 | Domain bits [8:5] of active 0xF02 descriptor | 0x00000000 |
| 0xF2 | Domain bits [8:5] of active 0xF01 descriptor | 0x00000000 |
| 0xF4 | Conditional fix bitmask | 0x00000002 (DACR domain field change. no L1 copy bit) |

Supporting register markers decoded in the same probe: TTBCR 0x60 = 0x00000002, TTBR0 0x61 = 0x80C88018, TTBR1 0x62 = 0x80C88018, DACR 0x63 = 0x00000001, L1 table base 0x64 = 0x80988000. The active descriptor for 0xF0240008 walks TTBR1 because TTBCR.N = 2 and the top bits of 0xF0240008 are nonzero. the active descriptor for 0xF0102C60 also walks TTBR1. Both active descriptors have domain bits 0, DACR domain 0 field is 1, and fix_kind records bit 1 (value 2) for the DACR change. No L1 slot was copied because both tables hold the same descriptor in each slot.

## Job 3: commit identity finding, issue and branch rewrite
The commit route source in the door tree was read at F:/Documents/systems_orchestration_manager/lives/tamsin/door-routes-tree/orchestration-devkit/src/main.rs lines 2084 and 2085. The exact default lines are:
```
let mut name = String::from("Buffy").
let mut email = String::from("buffy@family").
```
The commit route passes those values to `gate::commit`. In gate.rs, `run_git` sets `GIT_AUTHOR_NAME`, `GIT_AUTHOR_EMAIL`, `GIT_COMMITTER_NAME` and `GIT_COMMITTER_EMAIL` from the passed `name` and `email`, and runs `git commit -m <message>` with those variables. The repository.git/config was read through the door (blake3:43fe04b59056801755b8e4bf00c3b2df127e5e9d22d0a144ef00977820ea7d3c). it contains core and remote sections and no user.name or user.email. The `Buffy <buffy@family>` identity therefore came from the door commit route default, not from git config. Passing `--name Juno --email juno@family` selects the civilian identity. the Juno roster row is in orchestration-devkit/roster.json (digest blake3:932a47c6784028f404429b87dcbf35ea8dbfd2024b8c85de2adcdc544977268e) and the name row is logs/authority/2026-12-21-juno-name-row.jsonl (1,575 bytes, blake3:8e8fa13579a21bb38b0c158d2d5e7e59fdf836b3c13a50c0e66944d3f00bd823).

GitHub issue alacripose/mako-ios6#3, "Commits record the committer as Buffy instead of the civilian who did the work", is open, created 2026-12-20T23:56:23Z, with 0 comments. It records Ala words verbatim: "your civilians are still recording themselves as buffy". Ala also said verbatim: "Setting up actual github accounts en masse for civilians seems incredibly stupid but we should still name the commits properly". The issue shows before: `ddae092` (run 82) and `7a49fd44` (run 81) had author and committer `Buffy <buffy@family>` with no GitHub account linked. earlier commits had `alacripose <221770740+alacripose@users.noreply.github.com>`. After this run, local branch `feat/T-MAKO-0001-mako-board` carries `Juno <juno@family>` for both rewritten commits. The issue remains open in GitHub for Ala to close after review.

The rewrite was done on 2026-12-21 with project tool tools/rewrite_juno_commits.py through the devkit script route under T-MAKO-0001. It created new commit objects that keep every tree, message and timestamp and replace only author and committer identity, then updated `refs/heads/feat/T-MAKO-0001-mako-board` only. Branch `master` was not touched and no `main` branch exists in this repository. No push was done. `refs/remotes/origin/feat/T-MAKO-0001-mako-board` still points at the old run 82 commit until a later authorized push.

| Run | Old commit | New commit | Tree kept | Message kept | Identity before | Identity after |
|---|---|---|---|---|---|---|
| 81 | 7a49fd44e75846b51e324cebba578aa0c1d68c95 | 4f58843bb11c5881797904a72b84b31aceb38bc0 | 768aa117ffc71e913ea0f16a20297d5be18dbbae | Record run 81 mapping order quote, clock markers, raw serial fault, temp-path breach and gate | Buffy <buffy@family> 1797806584 -0700 | Juno <juno@family> 1797806584 -0700 |
| 82 | ddae092fe4c4b1db820979254c84abcff7a69bd4 | c9eb99e15e55df661efef289314bc88c29e2ebd4 | 3bd0edbe3aba2307dd33e9858133f7999e5f53af | Record run 82 Leo device route, direct DFSR and both L1 table probe, phone dark no boot | Buffy <buffy@family> 1797809318 -0700 | Juno <juno@family> 1797809318 -0700 |

Parent chain is ec08078654f70b5964d89276667d1cecf714ac6e -> 4f58843bb11c5881797904a72b84b31aceb38bc0 -> c9eb99e15e55df661efef289314bc88c29e2ebd4. Both new commits were read back through the door with author and committer `Juno <juno@family>` and the original timestamps. Reference before: branch tip ddae092, origin tracking ddae092, master 061f09224a207f0727ac0763e6c6a89c73c6c25f. Reference after: branch tip c9eb99e, origin tracking unchanged ddae092, master unchanged 061f0922. Record: data/run84/rewrite-result.json, 2,416 bytes, blake3:07d1a90aa052db5e71b1ae56313681689cb186fdea77aacad243320fee1ea133. Run 84's own commit also uses `--name Juno --email juno@family` through the door commit route.

## SSDF practice in the record
- The door source quote for the commit identity default, the git config read, the io_map branch comparison and the decoded fault status words serve NIST SP 800-218 SSDF practice RV.3 (root cause analysis) and PW.7 (review and analyze human-readable code).
- The verified capture sha256 and size, the checked run 83 image and phone return receipts, and the verified rewritten trees and messages serve SSDF practice PS.2 (software release integrity verification) and RV.1 (identify and confirm vulnerabilities on an ongoing basis).
- The bounded Marlowe poll and saved transcript digests, the stream response records, the issue #3 before and after table and the local-only branch rewrite record preserve evidence beside the change under SSDF practice PW.8 (test executable code) and RV.2 (assess, prioritize and remediate).
- Rule of Three was kept. The mapping-route change `mako_apply_ml_io_route` is the first instance. no refactor or deduplication was done around it.

## Gate and ledger
port.py status and plan, landing.py and landing.py --check are run through the door after the note and README update, and the gate is run through the door with tools/gate.py. Gate stdout is saved at data/run84/gate84-stdout.txt and the gate receipt at artifacts/receipts/gate-run84.json. The ledger row is appended after the gate through tools/record_row.py. The run 84 commit is made through the door commit route on branch feat/T-MAKO-0001-mako-board with author and committer Juno <juno@family>.
