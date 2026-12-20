import { spawnSync } from "node:child_process";
import { sign, TICKET, doorRead, doorWrite } from "../../tools/door_act.mjs";

const DOOR = "F:/Documents/systems_orchestration_manager/orchestration-devkit/target/release/devkit-example.exe";
const ROOT = "F:/Documents/mako-ios6";
function runTool(rel, toolArgs) {
  const base = ["script", "--file", "F:/Documents/mako-ios6/" + rel, "--ticket", TICKET, "--proof", "", "--", ...toolArgs];
  const run = (proof) => {
    const a = base.slice();
    a[a.indexOf("--proof") + 1] = proof;
    const r = spawnSync(DOOR, a, { cwd: ROOT, encoding: "utf8", maxBuffer: 128 * 1024 * 1024 });
    return r.stdout || "";
  };
  let j0;
  try { j0 = JSON.parse(run("")); } catch (e) { return { raw: "bad json" }; }
  if (!j0.claim) return j0;
  const out = run(sign(j0.claim));
  try { return JSON.parse(out); } catch (e) { return { raw: out.slice(0, 2000) }; }
}
const results = {};
for (const [name, rel, args] of [
  ["port-status", "tools/port.py", ["status"]],
  ["port-plan", "tools/port.py", ["plan"]],
  ["landing", "tools/landing.py", []],
  ["landing-check", "tools/landing.py", ["--check"]],
  ["gate", "tools/gate.py", []]
]) {
  const r = runTool(rel, args);
  results[name] = r;
  console.log("=== " + name + " exit=" + r.exit + " held=" + r.held + " refusal=" + r.refusal);
  console.log((r.stdout || "").slice(0, 4000));
  if (r.stderr) console.log("STDERR:", r.stderr.slice(0, 800));
}
if (results.gate && results.gate.stdout) {
  doorWrite(ROOT + "/data/run47/gate47-stdout.txt", results.gate.stdout);
  console.log("GATE STDOUT DIGEST", results.gate.stdout_digest, "len", results.gate.stdout.length);
}
doorWrite(ROOT + "/data/run47/tools47-results.json", JSON.stringify(results, null, 2) + "\n");
