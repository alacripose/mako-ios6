import { spawnSync } from "node:child_process";
import { sign, TICKET } from "../../tools/door_act.mjs";
const DOOR = "F:/Documents/systems_orchestration_manager/orchestration-devkit/target/release/devkit-example.exe";
const ROOT = "F:/Documents/mako-ios6";
function runTool(rel, toolArgs = []) {
  const base = ["script", "--file", ROOT + "/" + rel, "--ticket", TICKET, "--proof", "", "--", ...toolArgs];
  const run = (proof) => {
    const a = base.slice(); a[a.indexOf("--proof") + 1] = proof;
    return spawnSync(DOOR, a, { cwd: ROOT, encoding: "utf8", maxBuffer: 128 * 1024 * 1024, timeout: 120000 }).stdout || "";
  };
  const j0 = JSON.parse(run(""));
  if (!j0.claim) return j0;
  return JSON.parse(run(sign(j0.claim)));
}
const body = [
  "Pushed with a lease and read back from GitHub.",
  "",
  "Lease expected remote tip: ddae092fe4c4b1db820979254c84abcff7a69bd4.",
  "Remote tip after push: 3781645c4ba75beabd1916a64b8a0670e9b89758.",
  "Branch: feat/T-MAKO-0001-mako-board.",
  "",
  "GitHub readback of the rewritten commits:",
  "- 3781645c4ba75beabd1916a64b8a0670e9b89758 — author Juno <juno@family>; committer Juno <juno@family> — Record run 84 Marlowe poll, run 83 capture decode and Juno commit identity",
  "- c9eb99e15e55df661efef289314bc88c29e2ebd4 — author Juno <juno@family>; committer Juno <juno@family> — Record run 82 Leo device route, direct DFSR and both L1 table probe, phone dark no boot",
  "- 4f58843bb11c5881797904a72b84b31aceb38bc0 — author Juno <juno@family>; committer Juno <juno@family> — Record run 81 mapping order quote, clock markers, raw serial fault, temp-path breach and gate",
  "",
  "Every rewritten commit now on the remote branch is authored and committed as Juno <juno@family>. Earlier commits before ec08078 stay as they were. Closing this issue."
].join("\n");
const b64 = Buffer.from(body, "utf8").toString("base64");
const r = runTool("tools/prose_write.py", ["--string", b64]);
if (!r.held || !r.stdout) { console.error(JSON.stringify(r).slice(0, 1000)); process.exit(1); }
const parsed = JSON.parse(r.stdout);
console.log(JSON.stringify({ held: r.held, changed: parsed.changed, text: parsed.text }, null, 2));
