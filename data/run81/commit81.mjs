import { spawnSync } from "node:child_process";
import { sign, TICKET } from "../../tools/door_act.mjs";

const DOOR = "F:/Documents/systems_orchestration_manager/orchestration-devkit/target/release/devkit-example.exe";
const ROOT = "F:/Documents/mako-ios6";
const files = [
  "README.md",
  "artifacts/obs/run81.mp4",
  "artifacts/obs/run81-preboot.json",
  "artifacts/obs/run81-return.json",
  "artifacts/obs/run81-t69.50.jpg",
  "artifacts/obs/run81-t70.40.jpg",
  "artifacts/obs/run81-t71.90.jpg",
  "artifacts/obs/run81-t75.00.jpg",
  "artifacts/obs/run81-t85.60.jpg",
  "artifacts/receipts/boot-image-run81.json",
  "artifacts/receipts/gate-run81.json",
  "artifacts/receipts/ipsw-status.json",
  "artifacts/receipts/port-status.json",
  "build/mako-boot-test.img",
  "data/probes/2026-12-20-mako-run81-phone-dark-run-not-started.md",
  "data/run81/build-run81.log",
  "data/run81/build-run81b.log",
  "data/run81/decode81-output.txt",
  "data/run81/decode81.py",
  "data/run81/lifestream81-actual.json",
  "data/run81/phone-preflight-dark.json",
  "data/run81/phone-preflight.json",
  "data/run81/probe_cells.py",
  "data/run81/run_work81.mjs",
  "data/run81/work81-results.json",
  "data/run81/ledger_and_fix81.mjs",
  "data/run81/commit81.mjs",
  "docs/NEXT-STEP.md",
  "ledger/ledger.jsonl",
  "logs/authority/2026-12-20-run81-temp-path-breach.jsonl",
  "site/index.html",
  "tools/run_probe.mjs"
];
function run(args, max = 64 * 1024 * 1024) {
  const r = spawnSync(DOOR, args, { cwd: ROOT, encoding: "utf8", maxBuffer: max });
  return { status: r.status, stdout: r.stdout || "", stderr: r.stderr || "" };
}
for (const p of files) {
  const r = run(["index-add", "--root", ROOT, "--path", p, "--ticket", TICKET]);
  console.log("add", p, "exit", r.status, r.stdout.slice(0, 120).replace(/\s+/g, " "));
}
const msg = "Record run 81 mapping order quote, clock markers, raw serial fault, temp-path breach and gate";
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
