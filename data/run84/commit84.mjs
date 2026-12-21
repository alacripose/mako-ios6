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
const allowed = new Set(["README.md", "artifacts/receipts/ipsw-status.json", "artifacts/receipts/port-status.json", "build/mako-boot-test.img", "ledger/ledger.jsonl", "site/index.html"]);
const files = [];
for (const f of mFiles) if (allowed.has(f)) files.push(f);
for (const f of uFiles) {
  if (f === "data/door/current.claim") continue;
  if (f.startsWith("artifacts/obs/run83-") || f.startsWith("artifacts/receipts/boot-image-run83") || f === "artifacts/receipts/gate-run84.json" || f === "data/probes/2026-12-21-mako-run84-marlowe-poll-run83-decode-and-juno-identity.md" || f.startsWith("data/run83/") || f.startsWith("data/run84/") || f === "tools/rewrite_juno_commits.py") files.push(f);
}
files.sort();
console.log("FILES", files.length, JSON.stringify(files));
const msg = "Record run 84 Marlowe poll, run 83 capture decode and Juno commit identity";
const base = ["commit", "--path", ROOT, "--ticket", TICKET, "--message", msg, "--name", "Juno", "--email", "juno@family"];
for (const f of files) base.push("--stage", f);
let r = run([...base, "--proof", ""]);
let j0;
try { j0 = JSON.parse(r.stdout); } catch (e) { console.log("COMMIT RAW", r.stdout.slice(0, 1200), r.stderr.slice(0, 400)); process.exit(1); }
console.log("FIRST", JSON.stringify(j0).slice(0, 600));
if (!j0.claim) process.exit(1);
r = run([...base, "--proof", sign(j0.claim)]);
console.log("COMMIT", r.status, r.stdout.slice(0, 2500));
let out;
try { out = JSON.parse(r.stdout); } catch (e) { out = { raw: r.stdout.slice(0, 2000) }; }
const show = run(["run", "--ticket", TICKET, "--program", "git.exe", "--", "-C", ROOT, "show", "-s", "--date=raw", "--format=%H%n%T%n%P%n%an <%ae> %ad%n%cn <%ce> %cd%n%s", "HEAD"]);
out.verify = JSON.parse(show.stdout || "{}").stdout || "";
out.files = files;
const wr = doorWrite(ROOT + "/data/run84/commit84-result.json", JSON.stringify(out, null, 2) + "\n");
console.log("WRITE", wr.held, wr.digest);
