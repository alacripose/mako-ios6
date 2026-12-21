import { spawnSync } from "node:child_process";
import { sign, TICKET } from "../../tools/door_act.mjs";
const DOOR = "F:/Documents/systems_orchestration_manager/orchestration-devkit/target/release/devkit-example.exe";
const ROOT = "F:/Documents/mako-ios6";
const rel = process.argv[2];
const extra = process.argv.slice(3);
const base = ["script", "--file", ROOT + "/" + rel, "--ticket", TICKET, "--proof", "", "--", ...extra];
const run = (proof) => {
  const a = base.slice(); a[a.indexOf("--proof") + 1] = proof;
  return spawnSync(DOOR, a, { cwd: ROOT, encoding: "utf8", maxBuffer: 128 * 1024 * 1024 }).stdout || "";
};
let j0;
try { j0 = JSON.parse(run("")); } catch (e) { console.log("bad json"); process.exit(1); }
if (!j0.claim) { console.log(JSON.stringify(j0, null, 2)); process.exit(1); }
const out = run(sign(j0.claim));
try {
  const j = JSON.parse(out);
  console.log("exit", j.exit, "held", j.held, "refusal", j.refusal);
  if (j.stdout) console.log(j.stdout);
  if (j.stderr) console.error("STDERR:", j.stderr.slice(0, 2000));
} catch (e) { console.log(out.slice(0, 4000)); }
