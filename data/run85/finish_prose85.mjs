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
  let j0;
  try { j0 = JSON.parse(run("")); } catch (e) { return { raw: "bad json" }; }
  if (!j0.claim) return j0;
  const out = run(sign(j0.claim));
  try { return JSON.parse(out); } catch (e) { return { raw: out.slice(0, 4000) }; }
}
const note = "data/probes/2026-12-21-mako-run85-push-juno-readback-issue3-closed-fsr-0x0a-search-sctlr-and-gcc-descriptor.md";
const r1 = runTool("tools/prose_write.py", [note]);
console.log("PROSE NOTE", JSON.stringify({ held: r1.held, exit: r1.exit, stdout: (r1.stdout || "").slice(0, 1000), stderr: (r1.stderr || "").slice(0, 500) }));
const r2 = spawnSync(process.execPath, [ROOT + "/data/run85/update_readme85.mjs"], { cwd: ROOT, encoding: "utf8", timeout: 60000 });
console.log("README", r2.status, (r2.stdout || "").slice(0, 500), (r2.stderr || "").slice(0, 500));
const r3 = runTool("tools/prose_write.py", ["README.md"]);
console.log("PROSE README", JSON.stringify({ held: r3.held, exit: r3.exit, stdout: (r3.stdout || "").slice(0, 1000), stderr: (r3.stderr || "").slice(0, 500) }));
