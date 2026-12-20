import { spawnSync } from "node:child_process";
import { sign, TICKET } from "../../tools/door_act.mjs";

const DOOR = "F:/Documents/systems_orchestration_manager/orchestration-devkit/target/release/devkit-example.exe";
const ROOT = "F:/Documents/mako-ios6";
const files = [
  "README.md",
  "artifacts/receipts/boot-image-run82.json",
  "artifacts/receipts/gate-run82.json",
  "artifacts/receipts/ipsw-status.json",
  "artifacts/receipts/port-status.json",
  "build/mako-boot-test.img",
  "data/probes/2026-12-20-mako-run82-l1-dfsr-clock-probe.md",
  "data/run82/build-run82.log",
  "data/run82/commit82.mjs",
  "data/run82/decode82.py",
  "data/run82/gate82-stdout.txt",
  "data/run82/ledger82.mjs",
  "data/run82/lifestream82-actual.json",
  "data/run82/phone-preflight-dark.json",
  "data/run82/probe_cells82.py",
  "data/run82/run_build82.mjs",
  "data/run82/run_probe82.mjs",
  "data/run82/run_work82.mjs",
  "data/run82/work82-results.json",
  "docs/NEXT-STEP.md",
  "ledger/ledger.jsonl",
  "site/index.html"
];
function run(args, max = 64 * 1024 * 1024) {
  const r = spawnSync(DOOR, args, { cwd: ROOT, encoding: "utf8", maxBuffer: max });
  return { status: r.status, stdout: r.stdout || "", stderr: r.stderr || "" };
}
for (const p of files) {
  const r = run(["index-add", "--root", ROOT, "--path", p, "--ticket", TICKET]);
  console.log("add", p, "exit", r.status, r.stdout.slice(0, 120).replace(/\s+/g, " "));
}
const msg = "Record run 82 Leo device route, direct DFSR and both L1 table probe, phone dark no boot";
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
