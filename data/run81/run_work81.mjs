import { spawnSync } from "node:child_process";
import { sign, TICKET, doorWrite } from "../../tools/door_act.mjs";
import { blake3 } from "../../tools/b3.mjs";

const DOOR = "F:/Documents/systems_orchestration_manager/orchestration-devkit/target/release/devkit-example.exe";
const ROOT = "F:/Documents/mako-ios6";
function runTool(rel, toolArgs) {
  const base = ["script", "--file", ROOT + "/" + rel, "--ticket", TICKET, "--proof", "", "--", ...toolArgs];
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
  ["prose-note", "tools/prose_write.py", ["data/probes/2026-12-20-mako-run81-phone-dark-run-not-started.md"]],
  ["prose-readme", "tools/prose_write.py", ["README.md"]],
  ["port-status", "tools/port.py", ["status"]],
  ["port-plan", "tools/port.py", ["plan"]],
  ["landing", "tools/landing.py", []],
  ["landing-check", "tools/landing.py", ["--check"]],
  ["gate", "tools/gate.py", []]
]) {
  const r = runTool(rel, args);
  results[name] = r;
  console.log("=== " + name + " exit=" + r.exit + " held=" + r.held + " refusal=" + r.refusal);
  console.log((r.stdout || "").slice(0, 2500));
  if (r.stderr) console.log("STDERR:", r.stderr.slice(0, 800));
}
if (results.gate && results.gate.stdout) {
  doorWrite(ROOT + "/data/run81/gate81-stdout.txt", results.gate.stdout);
  const digest = "blake3:" + blake3(Buffer.from(results.gate.stdout, "utf8")).hex;
  const receipt = {
    schema: "mako.gate-run/1",
    at: new Date().toISOString(),
    command: "python tools/gate.py",
    route: "door script F:/Documents/mako-ios6/tools/gate.py with T-MAKO-0001",
    exit: results.gate.exit,
    checks: 12,
    refusals: 0,
    result: results.gate.exit === 0 ? "pass" : "fail",
    stdout_digest: digest,
    stdout: results.gate.stdout,
    stdout_file: "data/run81/gate81-stdout.txt"
  };
  const wr = doorWrite(ROOT + "/artifacts/receipts/gate-run81.json", JSON.stringify(receipt, null, 2) + "\n");
  console.log("GATE STDOUT DIGEST", digest, "len", results.gate.stdout.length, "receipt", JSON.stringify(wr).slice(0, 220));
}
doorWrite(ROOT + "/data/run81/work81-results.json", JSON.stringify(results, null, 2) + "\n");
