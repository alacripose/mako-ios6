import { spawnSync } from "node:child_process";
import { sign, TICKET, doorWrite } from "../../tools/door_act.mjs";
const DOOR = "F:/Documents/systems_orchestration_manager/orchestration-devkit/target/release/devkit-example.exe";
const ROOT = "F:/Documents/mako-ios6";
function runTool(rel, toolArgs = []) {
  const base = ["script", "--file", ROOT + "/" + rel, "--ticket", TICKET, "--proof", "", "--", ...toolArgs];
  const run = (proof) => {
    const a = base.slice(); a[a.indexOf("--proof") + 1] = proof;
    return spawnSync(DOOR, a, { cwd: ROOT, encoding: "utf8", maxBuffer: 128 * 1024 * 1024 }).stdout || "";
  };
  let j0;
  try { j0 = JSON.parse(run("")); } catch (e) { return { raw: "bad json" }; }
  if (!j0.claim) return j0;
  const out = run(sign(j0.claim));
  try { return JSON.parse(out); } catch (e) { return { raw: out.slice(0, 4000) }; }
}
const r = runTool("tools/rewrite_juno_commits.py", []);
const outText = r.stdout || "";
let parsed = null;
try { parsed = JSON.parse(outText); } catch (e) {}
const wr = doorWrite(ROOT + "/data/run84/rewrite-result.json", (parsed ? JSON.stringify(parsed, null, 2) : outText) + "\n");
console.log("exit", r.exit, "held", r.held, "refusal", r.refusal, "write", JSON.stringify({ held: wr.held, digest: wr.digest }));
console.log(outText.slice(0, 5000));
if (r.stderr) console.log("STDERR", r.stderr.slice(0, 1200));
