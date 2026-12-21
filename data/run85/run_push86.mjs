import { spawnSync } from "node:child_process";
import { sign, TICKET, doorWrite } from "../../tools/door_act.mjs";
const DOOR = "F:/Documents/systems_orchestration_manager/orchestration-devkit/target/release/devkit-example.exe";
const ROOT = "F:/Documents/mako-ios6";
function door(args) {
  const r = spawnSync(DOOR, args, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, timeout: 180000 });
  return { status: r.status, stdout: r.stdout || "", stderr: r.stderr || "" };
}
const base = ["script", "--file", ROOT + "/data/run85/push86.py", "--ticket", TICKET, "--proof", ""];
let r = door(base);
let j0 = JSON.parse(r.stdout);
if (!j0.claim) { console.log(JSON.stringify(j0)); process.exit(1); }
r = door(["script", "--file", ROOT + "/data/run85/push86.py", "--ticket", TICKET, "--proof", sign(j0.claim)]);
const out = JSON.parse(r.stdout);
const w = doorWrite(ROOT + "/data/run85/push86-result.json", JSON.stringify(out, null, 2) + "\n");
console.log(JSON.stringify({ held: out.held, script_digest: out.script_digest, result: out.stdout, stderr: out.stderr, write_digest: w.digest }).slice(0, 1800));
process.exit(out.held ? 0 : 1);
