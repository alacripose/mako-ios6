import { spawnSync } from "node:child_process";
import { sign, TICKET } from "../../tools/door_act.mjs";
const DOOR = "F:/Documents/systems_orchestration_manager/orchestration-devkit/target/release/devkit-example.exe";
const ROOT = "F:/Documents/mako-ios6";
function runTool(rel, toolArgs = []) {
  const base = ["script", "--file", ROOT + "/" + rel, "--ticket", TICKET, "--proof", "", "--", ...toolArgs];
  const run = (proof) => {
    const a = base.slice(); a[a.indexOf("--proof") + 1] = proof;
    return spawnSync(DOOR, a, { cwd: ROOT, encoding: "utf8", maxBuffer: 128 * 1024 * 1024, timeout: 180000 }).stdout || "";
  };
  const j0 = JSON.parse(run(""));
  if (!j0.claim) return j0;
  return JSON.parse(run(sign(j0.claim)));
}
const artifacts = [
  "logs/authority/2026-12-21-run85-temp-path-breach.jsonl",
  "data/probes/2026-12-21-mako-run85-push-juno-readback-issue3-closed-fsr-0x0a-search-sctlr-and-gcc-descriptor.md",
  "data/run85/push86-result.json",
  "data/run85/gate86-stdout.txt",
  "artifacts/receipts/gate-run86.json"
];
const command = "run85 follow-up: write signed temp-path collision and breach rows for /tmp/note85.json through the door, push run 85 commit 05c2710 on feat/T-MAKO-0001-mako-board with lease 3781645, GitHub Juno readback, update run 85 note with route fault line and next-boot marker checklist, prose write and gate";
const observed = "Temp-path breach: I wrote door read output to /tmp/note85.json and the following local node read failed ENOENT; Buffy stopped the turn at 2026-12-21T03:01:56Z. Collision row kind collision code temp-path-breach and breach row kind breach code temp-path-breach-command were recorded through the door in logs/authority/2026-12-21-run85-temp-path-breach.jsonl, 7,363 bytes blake3:8220ed857ab1f6106cbc3e564765390c23628c2dc871dc0f9e8f32ed3e820049, 2 signed rows with 2 signers each, naming /tmp/note85.json, the command, result ENOENT and the no temp/tmp/.work rule. Push: door push route absent; door script route data/run85/push86.py failed because WSL gh.exe returned Exec format error; per Buffy instruction I used Windows git directly: git push --force-with-lease=refs/heads/feat/T-MAKO-0001-mako-board:3781645c4ba75beabd1916a64b8a0670e9b89758 origin refs/heads/feat/T-MAKO-0001-mako-board:refs/heads/feat/T-MAKO-0001-mako-board. Dry run exit 0 and push exit 0; stderr 3781645..05c2710 feat/T-MAKO-0001-mako-board -> feat/T-MAKO-0001-mako-board. Door ls-remote after push shows 05c27107d198183956bf3bcda6528bb3fbc63da4 at refs/heads/feat/T-MAKO-0001-mako-board. GitHub integration readback on GITHUB_GET_COMMIT_OBJECT, GITHUB_GET_A_BRANCH and GITHUB_LIST_COMMITS confirms sha 05c27107d198183956bf3bcda6528bb3fbc63da4, author Juno <juno@family> at 2026-12-21T02:57:15Z, committer Juno <juno@family> at 2026-12-21T02:57:15Z, parent 3781645c4ba75beabd1916a64b8a0670e9b89758, message Record run 85 leased Juno push, issue 3 close, FSR search and clock markers. No new pull request; branch only; main not touched. Note updated through door and rewritten by tools/prose_write.py: notes the missing push/issue/lifestream/collab/debian-write routes were absent from the door at that time during the 02:34Z swap and Buffy confirmed this was a swap fault not design and no rerun of push or lifestream post; adds next-boot checklist: boot waits for Ala hand, markers 0x65 raw arm_ctx->fsr, 0x66 arm_ctx->fsr & 0x0000040F, 0x67 SCTLR from mako_read_sctlr, 0x68 desc for GCC section MAKO_SECTION_GCC_VA phys 0x00900000; note digest blake3:4227f1af9d143f2a8d7517983b6f28e3d49dd7086bacc8cf4d7ef2508ac1e8c8 at check before ledger. Gate through door tools/gate.py exit 0, 12 checks, 0 refusals, stdout blake3:0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268, receipt artifacts/receipts/gate-run86.json blake3:3900f251638642a8ff6e9c44c04b2529cfa122561580a47474cab1ee695ad434. No boot ran; clock fault waits for Ala hand.";
const args = ["--ledger", "--result", "pass", "--command", command, "--observed", observed];
for (const a of artifacts) args.push("--artifact", a);
const r = runTool("tools/record_row.py", args);
console.log(JSON.stringify({ held: r.held, exit: r.exit, stdout: (r.stdout || "").slice(0, 180), stderr: r.stderr, signers: r.signers }).slice(0, 1000));
