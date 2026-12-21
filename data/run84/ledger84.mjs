import { spawnSync } from "node:child_process";
import { sign, TICKET } from "../../tools/door_act.mjs";
const DOOR = "F:/Documents/systems_orchestration_manager/orchestration-devkit/target/release/devkit-example.exe";
const ROOT = "F:/Documents/mako-ios6";
function runTool(rel, toolArgs) {
  const base = ["script", "--file", ROOT + "/" + rel, "--ticket", TICKET, "--proof", "", "--", ...toolArgs];
  const run = (proof) => {
    const a = base.slice(); a[a.indexOf("--proof") + 1] = proof;
    return spawnSync(DOOR, a, { cwd: ROOT, encoding: "utf8", maxBuffer: 128 * 1024 * 1024 }).stdout || "";
  };
  const j0 = JSON.parse(run(""));
  if (!j0.claim) return j0;
  return JSON.parse(run(sign(j0.claim)));
}
const artifacts = [
  "data/probes/2026-12-21-mako-run84-marlowe-poll-run83-decode-and-juno-identity.md",
  "data/run84/marlowe-poll-result.json",
  "data/run84/marlowe-poll-console.txt",
  "data/run84/rewrite-result.json",
  "data/run84/sanity84.json",
  "data/run84/metadata84.json",
  "data/run84/work84-results.json",
  "data/run84/gate84-stdout.txt",
  "data/run83/decode83_final.py",
  "data/run83/decode_final_output.txt",
  "data/run83/decode_seg_43_57.txt",
  "data/run83/decode_seg_49_60.txt",
  "data/run83/decode_seg_58_72.txt",
  "data/run83/lifestream-juno-response.txt",
  "data/run83/collab-juno-response.txt",
  "artifacts/obs/run83-return.json",
  "artifacts/receipts/boot-image-run83.json",
  "artifacts/receipts/gate-run84.json",
  "tools/rewrite_juno_commits.py",
  "build/mako-boot-test.img",
  "site/index.html"
];
const observed = "Run 84 did three jobs with no new boot and no rebuild. Marlowe: polled both door-readable transcripts every 5 seconds for 92 seconds from 2026-12-21T00:38:52.839Z to 2026-12-21T00:40:25.228Z; no reply observed between those times. Request row kept logs/authority/2026-12-21-juno-marlowe-request-sent.jsonl 2232 bytes blake3 a319cc0686b9238be7d127167563542a1be908a3979dc9698f0053148ee626fa. Workspace transcript stayed 33 lines 42269 bytes blake3 12724c97463b61a911bd37294bd3c5ebe365f1d591867a62108debf99245c301 and orchestration-devkit/workspace.transcript.jsonl stayed 46 lines 35893 bytes blake3 6111311f6425d2eb3503134e050a8b58f72521de9df22a4e2f71195c3254fc16. Lifestream held true message_digest blake3:3a91d6c8140a0fda4999fa22a6079fa976784b8a55ee53510c0e34ff48849e5f reply_frame_digest blake3:e9629e0e9d30cdfdc72a64f3640ab35faf41c873c53a79d9b7d8a5cfc2d43c89 frame_verified signed by 2 distinct keys; collab held true message_digest blake3:9c3f1205209147e76c15a0942682f1305e7d976cbdbb7148404f6347fa52a50e. Run 83 decode: capture host check at 2026-12-21T00:43:04.695Z gave /home/ala/mako-run83.mp4 37088794 bytes duration 90.000000 s sha256 2a52ed7b5537e6b6f98cac746a3a9b829714e9cfcee0e8d19d9294e5f8265fcc; run 83 return receipt shows phone back on adb at 2026-12-20T23:40:10.662Z. Grid corrected to 5 columns by 8 rows; tag rightmost, value bytes MSB to LSB, top row bit 7, painter writes tag then value bands. No requested stable cell refused as glare; transition frames discarded; static reflection at video x69-104 y108-112 overlaps left column lower edge and was avoided by center sampling. ml_io_map(MAKO_GCC_BASE 0x00900000, MAKO_GCC_SIZE 0x4000) returned 0xC00F5000; marker 0x81 phase = 1 so kernel_map == VM_MAP_NULL early branch ran through pmap_map_bd using virt_begin (not virtual_space_start); late branch allocates from io submap and did not run. Leo reads at 0x2c60 0x2c64 0x2ca0: value 0, FSR full word 0x00000007, FAR 0xC00F7C60 0xC00F7C64 0xC00F7CA0. Section control reads at 0xF0102C60 0xF0102C64 0xF0102CA0: value 0, FSR full word 0x00000005, FAR equal VA 0xF0102C60 0xF0102C64 0xF0102CA0. Markers: 0x80 0xC00F5000; 0x81 1; 0x8B 0; 0xE0 direct CP15 DFSR 7 on each Leo fault and 5 on each section fault; 0xE1 0x16300402; 0xE2 0x16300402; 0xE3 0x00900402; 0xE8 0x00900402; 0xEB 1; 0xF1 0; 0xF2 0; 0xF4 2. Supporting TTBCR 2 TTBR0 0x80C88018 TTBR1 0x80C88018 DACR 1 L1 base 0x80988000. Commit identity: door main.rs lines 2084-2085 default name Buffy and email buffy@family; gate.rs run_git exports author/committer name and email from those values; .git/config has no user.name or user.email. GitHub issue alacripose/mako-ios6#3 open with Ala words verbatim your civilians are still recording themselves as buffy and Ala words setting github accounts en masse is stupid but commits should be named properly. Rewrite on branch feat/T-MAKO-0001-mako-board only: 7a49fd44 to 4f58843bb11c5881797904a72b84b31aceb38bc0 and ddae092 to c9eb99e15e55df661efef289314bc88c29e2ebd4, both Juno <juno@family>, trees 768aa117ffc71e913ea0f16a20297d5be18dbbae and 3bd0edbe3aba2307dd33e9858133f7999e5f53af kept, messages and timestamps kept, parent chain ec080786 to 4f58843 to c9eb99e, master 061f09224a207f0727ac0763e6c6a89c73c6c25f untouched, no main branch, no push. Gate 12 checks 0 refusals exit 0 stdout blake3 0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268; receipt blake3 2cf55a2a7815efaf7464c72271ba6e49930d56dccd6c11b200a7d81ba355ab61. Contract T-MAREN-0004@civilians 85367 bytes blake3 ac4a8497980eeeb4cd2729784f65b8a3853363dd39731a3986c92a2a97ec6c81; AGENTS 31388 bytes blake3 2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da. Rule of Three kept; mako_apply_ml_io_route first instance, no refactor.";
const args = ["--ledger", "--result", "pass",
  "--command", "run84 bounded Marlowe transcript poll, run83 capture-only corrected decode of io_map early branch and Leo versus section reads, commit identity source finding, local branch rewrite of run 81 and 82 to Juno, note prose README gate ledger and Juno-identity commit",
  "--observed", observed];
for (const a of artifacts) args.push("--artifact", a);
const r = runTool("tools/record_row.py", args);
console.log(JSON.stringify(r).slice(0, 1200));
