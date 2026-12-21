import { spawnSync } from "node:child_process";
import { sign, TICKET, doorWrite } from "./door.mjs";
const DOOR = "F:/Documents/systems_orchestration_manager/orchestration-devkit/target/release/devkit-example.exe";
const ROOT = "F:/Documents/mako-ios6";
function run(args, max = 64 * 1024 * 1024) { const r = spawnSync(DOOR, args, { cwd: ROOT, encoding: "utf8", maxBuffer: max }); return { status: r.status, stdout: r.stdout || "", stderr: r.stderr || "" }; }
const untracked = run(["run", "--ticket", TICKET, "--program", "git.exe", "--", "-C", ROOT, "ls-files", "--others", "--exclude-standard"]);
const modified = run(["run", "--ticket", TICKET, "--program", "git.exe", "--", "-C", ROOT, "diff", "--name-only"]);
const uFiles = (JSON.parse(untracked.stdout || "{}").stdout || "").split(/\r?\n/).filter(Boolean);
const mFiles = (JSON.parse(modified.stdout || "{}").stdout || "").split(/\r?\n/).filter(Boolean);
const files = [];
for (const f of mFiles) { if (f === "data/door/current.claim") continue; files.push(f); }
for (const f of uFiles) { if (f.startsWith("data/run86/")) files.push(f); }
files.sort();
console.log("FILES", files.length, JSON.stringify(files.slice(0, 40)));
const msg = "Record T-MAKO-0002 push readback and PR block: origin has no main branch";
const base = ["commit", "--path", ROOT, "--ticket", TICKET, "--message", msg, "--name", "Juno", "--email", "juno@family"];
for (const f of files) base.push("--stage", f);
let r = run([...base, "--proof", ""]);
let j0; try { j0 = JSON.parse(r.stdout); } catch (e) { console.log("RAW", r.stdout.slice(0, 600), r.stderr.slice(0, 300)); process.exit(1); }
if (!j0.claim) { console.log("NO CLAIM", JSON.stringify(j0).slice(0, 400)); process.exit(1); }
r = run([...base, "--proof", sign(j0.claim)]);
let out; try { out = JSON.parse(r.stdout); } catch (e) { out = { raw: r.stdout.slice(0, 1200) }; }
const show = run(["run", "--ticket", TICKET, "--program", "git.exe", "--", "-C", ROOT, "show", "-s", "--date=raw", "--format=%H%n%P%n%an <%ae> %ad%n%cn <%ce>", "HEAD"]);
const verify = JSON.parse(show.stdout || "{}").stdout || "";
const p = door(["push", "--branch", "feat/T-MAKO-0001-mako-board", "--ticket", TICKET, "--path", ROOT]);
console.log(JSON.stringify({ commit_held: out.held, refusal: out.refusal || null, verify, push_held: p.held, push_head: p.head, push_refusal: p.refusal || null, files: files.length }));
const wr = doorWrite(ROOT + "/data/run86/commit88-result.json", JSON.stringify({ out, verify, push: p }, null, 2) + "\n");
console.log("receipt", wr.held, wr.digest, wr.bytes);
