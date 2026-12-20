import { spawnSync } from "node:child_process";
import { sign, TICKET } from "../../tools/door_act.mjs";

const DOOR = "F:/Documents/systems_orchestration_manager/orchestration-devkit/target/release/devkit-example.exe";
const ROOT = "F:/Documents/mako-ios6";
const files = [
  "data/probes/2026-12-20-mako-timer-clock-path-and-s0-map-probe.md",
  "artifacts/obs/README.md",
  "artifacts/obs/run48.mp4",
  "artifacts/obs/run48-preboot.json",
  "artifacts/obs/run49.mp4",
  "artifacts/obs/run49-preboot.json",
  "artifacts/receipts/boot-image.json",
  "artifacts/receipts/boot.json",
  "artifacts/receipts/gate-run.json",
  "artifacts/receipts/ipsw-status.json",
  "artifacts/receipts/port-status.json",
  "build/kernelcache.mako",
  "build/mako-boot-test.img",
  "data/door/current.claim",
  "data/door/run48-probe.log",
  "data/door/run49-probe.log",
  "docs/NEXT-STEP.md",
  "ledger/ledger.jsonl",
  "site/index.html",
  "tools/run_probe.mjs",
  "shim/mako_boot.S",
  "data/run48/gcc-msm8960.c",
  "data/run48/clk-rpm.c",
  "data/run48/clk-smd-rpm.c",
  "data/run48/timer-qualcomm.c",
  "data/run48/timer-qcom.c",
  "data/run48/decode48.py",
  "data/run48/decode49.py",
  "data/run48/write_records4849.mjs",
  "data/run48/ledger_rows4849.mjs",
  "data/run48/run_tools4849.mjs",
  "data/run48/gate4849-stdout.txt",
  "data/run48/tools4849-results.json",
  "data/run48/commit4849.mjs"
];
function run(args) {
  const r = spawnSync(DOOR, args, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  return { status: r.status, stdout: r.stdout || "", stderr: r.stderr || "" };
}
for (const p of files) {
  const r = run(["index-add", "--root", ROOT, "--path", p, "--ticket", TICKET]);
  console.log("add", p, "exit", r.status);
}
const msg = "Record runs 48 and 49: timer clock path, shim register fix, and plain S=0 timer map";
let r = run(["commit", "--path", ROOT, "--ticket", TICKET, "--message", msg, "--proof", ""]);
let j0;
try { j0 = JSON.parse(r.stdout); } catch (e) { console.log("COMMIT RAW", r.stdout.slice(0, 800)); process.exit(1); }
if (!j0.claim) { console.log("NO CLAIM", JSON.stringify(j0).slice(0, 300)); process.exit(1); }
r = run(["commit", "--path", ROOT, "--ticket", TICKET, "--message", msg, "--proof", sign(j0.claim)]);
console.log("commit result", r.status, r.stdout.slice(0, 900));
const p = run(["push", "--path", ROOT, "--ticket", TICKET, "--branch", "feat/T-MAKO-0001-mako-board"]);
console.log("push result", p.status, p.stdout.slice(0, 900));
