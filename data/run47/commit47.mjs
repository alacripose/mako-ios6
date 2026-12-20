import { spawnSync } from "node:child_process";
import { sign, TICKET } from "../../tools/door_act.mjs";

const DOOR = "F:/Documents/systems_orchestration_manager/orchestration-devkit/target/release/devkit-example.exe";
const ROOT = "F:/Documents/mako-ios6";
const files = [
  "logs/authority/2026-12-20-run47-temp-path-breach.jsonl",
  "data/probes/2026-12-20-mako-s1-shareable-timer-read-probe.md",
  "artifacts/obs/README.md",
  "artifacts/obs/run47.mp4",
  "artifacts/obs/run47-preboot.json",
  "artifacts/receipts/boot-image.json",
  "artifacts/receipts/boot.json",
  "artifacts/receipts/gate-run.json",
  "artifacts/receipts/ipsw-status.json",
  "artifacts/receipts/port-status.json",
  "build/kernelcache.mako",
  "build/mako-boot-test.img",
  "data/door/current.claim",
  "data/door/run47-probe.log",
  "docs/NEXT-STEP.md",
  "ledger/ledger.jsonl",
  "site/index.html",
  "tools/run_probe.mjs",
  "data/run47/qcom-apq8064.dtsi",
  "data/run47/qcom-apq8064-lg-nexus4-mako.dts",
  "data/run47/timer-qcom.c",
  "data/run47/decode47.py",
  "data/run47/write_records47.mjs",
  "data/run47/ledger_row47.mjs",
  "data/run47/run_tools47.mjs",
  "data/run47/gate47-stdout.txt",
  "data/run47/tools47-results.json",
  "data/run47/commit47.mjs"
];
function run(args, max = 64 * 1024 * 1024) {
  const r = spawnSync(DOOR, args, { cwd: ROOT, encoding: "utf8", maxBuffer: max });
  return { status: r.status, stdout: r.stdout || "", stderr: r.stderr || "" };
}
for (const p of files) {
  const r = run(["index-add", "--root", ROOT, "--path", p, "--ticket", TICKET]);
  console.log("add", p, "exit", r.status, r.stdout.slice(0, 140).replace(/\s+/g, " "));
}
const msg = "Record run 47: temp-path collision and breach, device tree record, and S=1 timer read hang";
let r = run(["commit", "--path", ROOT, "--ticket", TICKET, "--message", msg, "--proof", ""]);
let j0;
try { j0 = JSON.parse(r.stdout); } catch (e) { console.log("COMMIT RAW", r.stdout.slice(0, 1000), r.stderr.slice(0, 300)); process.exit(1); }
console.log("commit first", JSON.stringify(j0).slice(0, 300));
if (!j0.claim) { console.log("no claim"); process.exit(1); }
const proof = sign(j0.claim);
r = run(["commit", "--path", ROOT, "--ticket", TICKET, "--message", msg, "--proof", proof]);
console.log("commit result", r.status, r.stdout.slice(0, 1500));
const p = run(["push", "--path", ROOT, "--ticket", TICKET, "--branch", "feat/T-MAKO-0001-mako-board"]);
console.log("push result", p.status, p.stdout.slice(0, 1500));
