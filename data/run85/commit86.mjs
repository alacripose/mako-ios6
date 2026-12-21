import { spawnSync } from "node:child_process";
import { sign, TICKET, doorWrite } from "../../tools/door_act.mjs";
const DOOR = "F:/Documents/systems_orchestration_manager/orchestration-devkit/target/release/devkit-example.exe";
const ROOT = "F:/Documents/mako-ios6";
function run(args, max = 64 * 1024 * 1024) {
  const r = spawnSync(DOOR, args, { cwd: ROOT, encoding: "utf8", maxBuffer: max });
  return { status: r.status, stdout: r.stdout || "", stderr: r.stderr || "" };
}
const untracked = run(["run", "--ticket", TICKET, "--program", "git.exe", "--", "-C", ROOT, "ls-files", "--others", "--exclude-standard"]);
const modified = run(["run", "--ticket", TICKET, "--program", "git.exe", "--", "-C", ROOT, "diff", "--name-only"]);
const uFiles = (JSON.parse(untracked.stdout || "{}").stdout || "").split(/\r?\n/).filter(Boolean);
const mFiles = (JSON.parse(modified.stdout || "{}").stdout || "").split(/\r?\n/).filter(Boolean);
const files = [];
for (const f of mFiles) {
  if (f === "data/door/current.claim") continue;
  if (f === "data/probes/2026-12-21-mako-run85-push-juno-readback-issue3-closed-fsr-0x0a-search-sctlr-and-gcc-descriptor.md" || f === "ledger/ledger.jsonl") files.push(f);
}
for (const f of uFiles) {
  if (f === "data/door/current.claim" || f === "data/run84/commit84-result.json" || f === "data/run85/commit86-result.json") continue;
  if (f.startsWith("data/run85/") || f === "artifacts/receipts/gate-run86.json" || f === "logs/authority/2026-12-21-run85-temp-path-breach.jsonl") files.push(f);
}
files.sort();
console.log("FILES", files.length, JSON.stringify(files));
const msg = "Record run 85 breach rows, follow-up Juno push readback and next-boot checklist";
const base = ["commit", "--path", ROOT, "--ticket", TICKET, "--message", msg, "--name", "Juno", "--email", "juno@family"];
for (const f of files) base.push("--stage", f);
let r = run([...base, "--proof", ""]);
let j0;
try { j0 = JSON.parse(r.stdout); } catch (e) { console.log("RAW", r.stdout.slice(0, 1200), r.stderr.slice(0, 400)); process.exit(1); }
console.log("FIRST", JSON.stringify(j0).slice(0, 400));
if (!j0.claim) process.exit(1);
r = run([...base, "--proof", sign(j0.claim)]);
let out;
try { out = JSON.parse(r.stdout); } catch (e) { out = { raw: r.stdout.slice(0, 2000) }; }
const show = run(["run", "--ticket", TICKET, "--program", "git.exe", "--", "-C", ROOT, "show", "-s", "--date=raw", "--format=%H%n%T%n%P%n%an <%ae> %ad%n%cn <%ce> %cd%n%s", "HEAD"]);
out.verify = JSON.parse(show.stdout || "{}").stdout || "";
out.files = files;
const wr = doorWrite(ROOT + "/data/run85/commit86-result.json", JSON.stringify(out, null, 2) + "\n");
console.log("COMMIT", JSON.stringify({ held: out.held, head: out.head, verify: out.verify, staged: out.staged, signers: out.signers, write: wr.digest }).slice(0, 1600));
