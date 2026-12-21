import { spawnSync } from "node:child_process";
import { sign, TICKET, doorWrite, doorRead } from "../../tools/door_act.mjs";
import { blake3Hex } from "../../tools/b3.mjs";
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
const note = "data/probes/2026-12-21-mako-run85-push-juno-readback-issue3-closed-fsr-0x0a-search-sctlr-and-gcc-descriptor.md";
const p = runTool("tools/prose_write.py", [note]);
console.log("PROSE", JSON.stringify({ held: p.held, exit: p.exit, refusal: p.refusal, stdout: (p.stdout || "").slice(0, 800), stderr: (p.stderr || "").slice(0, 500) }));
const g = runTool("tools/gate.py", []);
console.log("GATE", JSON.stringify({ held: g.held, exit: g.exit, refusal: g.refusal, stdout: g.stdout || "", stderr: (g.stderr || "").slice(0, 500) }));
if (g.held !== undefined || g.stdout) {
  doorWrite(ROOT + "/data/run85/gate86-stdout.txt", g.stdout || "");
  const digest = "blake3:" + blake3Hex(Buffer.from((g.stdout || "").replace(/\r\n/g, "\n"), "utf8"));
  const lines = (g.stdout || "").trim().split(/\r?\n/);
  const summary = lines[lines.length - 1] || "";
  const m = summary.match(/(\d+) checks, (\d+) refusals/);
  const receipt = {
    schema: "mako.gate-run/1",
    at: new Date().toISOString(),
    command: "python tools/gate.py",
    route: "door script F:/Documents/mako-ios6/tools/gate.py with T-MAKO-0001",
    exit: g.exit,
    checks: m ? Number(m[1]) : null,
    refusals: m ? Number(m[2]) : null,
    result: g.exit === 0 ? "pass" : "fail",
    stdout_digest: digest,
    stdout: g.stdout || "",
    stdout_file: "data/run85/gate86-stdout.txt"
  };
  const wr = doorWrite(ROOT + "/artifacts/receipts/gate-run86.json", JSON.stringify(receipt, null, 2) + "\n");
  console.log("GATE_RECEIPT", JSON.stringify({ digest, checks: receipt.checks, refusals: receipt.refusals, wr: wr.digest }));
}
const nr = doorRead(ROOT + "/" + note);
console.log("NOTE", JSON.stringify({ held: nr.held, digest: nr.digest, bytes: nr.bytes }));
