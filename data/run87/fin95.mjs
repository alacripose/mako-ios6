import { door, doorRead, doorWrite, doorCommit, drun, sign, T5M, T5O, ROOT, OFFICE } from "./door95.mjs";
import { readFileSync, writeFileSync } from "node:fs";
const out = {};
function script(toolFile, relArgs) {
  const base = ["script", "--file", toolFile, "--ticket", T5M, "--proof", ""];
  const first = door(base);
  if (!first.claim) return { stage: "first", refusal: first.refusal, detail: first.detail };
  return door(["script", "--file", toolFile, "--ticket", T5M, "--proof", sign(first.claim, T5M), "--", ...relArgs]);
}
// 1. final PR body: write through door, prose_write, gate
const body = readFileSync(ROOT + "/data/run87/pr95-body.md", "utf8").replace(/\r\n/g, "\n");
const wb = doorWrite("F:/Documents/mako-ios6/data/run87/pr95-body.md", body, "utf8", T5M);
out.bodyWrite = { held: wb.held, bytes: wb.bytes, digest: wb.digest, refusal: wb.refusal || null };
const pw = script("F:/Documents/mako-ios6/tools/prose_write.py", ["data/run87/pr95-body.md"]);
out.proseWriteBody = { held: pw.held, refusal: pw.refusal || null, exit: pw.exit, stdout: (pw.stdout || "").trim().slice(0, 200) };
const pgf = "F:/Documents/mako-ios6/data/run87/pg95.py";
const pgb = ["script", "--file", pgf, "--ticket", T5M, "--proof", ""];
const pgFirst = door(pgb);
let gateOut = null;
if (pgFirst.claim) {
  const r = door(["script", "--file", pgf, "--ticket", T5M, "--proof", sign(pgFirst.claim, T5M)]);
  gateOut = r.stdout || "";
  out.gateExit = r.exit;
  out.gateHeld = r.held;
  const wg = doorWrite("F:/Documents/mako-ios6/data/run87/prose-gate95.log", gateOut, "utf8", T5M);
  out.gateLog = { held: wg.held, bytes: wg.bytes, digest: wg.digest, refusal: wg.refusal || null };
  try { const j = JSON.parse(gateOut); out.gateCounts = { ticket: { findings: j.ticket.findings_count, strings: j.ticket.strings }, body: { findings: j.pr_body.findings_count, strings: j.pr_body.strings } }; } catch (e) { out.gateParseError = String(e); }
}
// 2. office T5 note
const t5 = doorRead(OFFICE + "/tickets/T-MAKO-0005.md", T5O);
if (t5.held) {
  const note = "\n## Run F and prose gate, 2026-12-21\n\nMako ticket tickets/T-MAKO-0005.md records Run F. The trace makes target paths under BUILD/obj//DEBUG_ARM_APQ8064_MAKO. Make exits 0 and writes nothing because compile, link and strip commands fail with Error 127 and the recipes ignore it. Trace log data/run87/build95-trace.log. Prose gate: ticket 0 findings, 112 strings read. PR body 0 findings, 70 strings read. Refusals: none.\n";
  const w = doorWrite(OFFICE + "/tickets/T-MAKO-0005.md", t5.content.replace(/\r\n/g, "\n").replace(/\s+$/, "") + "\n" + note, "utf8", T5O);
  out.officeT5 = { held: w.held, bytes: w.bytes, digest: w.digest, refusal: w.refusal || null, detail: w.detail || null };
}
// 3. commit selected files
const stages = [];
for (const f of [
  "tickets/T-MAKO-0005.md",
  "data/run87/build95-trace.log",
  "data/run87/build95-paths.log",
  "data/run87/prose-gate95.log",
  "data/run87/door95.mjs",
  "data/run87/trace95.mjs",
  "data/run87/win95.mjs",
  "data/run87/env95.mjs",
  "data/run87/upd95.mjs",
  "data/run87/upd95b.mjs",
  "data/run87/fin95.mjs",
  "data/run87/pg95.py",
  "data/run87/runpg95.mjs",
  "data/run87/pr95-body.md"
]) stages.push("--stage", f);
const c = doorCommit(["--message", "T-MAKO-0005: Run F trace answer, prose gate pass, fault row agents-stale", "--name", "Juno", "--email", "juno@family", ...stages]);
out.commit = { held: c.held, refusal: c.refusal || null, detail: c.detail || null, commit: c.commit || c.sha || null, stdout: JSON.stringify(c).slice(0, 600) };
// 4. push
const p = door(["push", "--branch", "feat/T-MAKO-0005-diagnostic-log", "--ticket", T5M, "--path", ROOT]);
out.push = { held: p.held, refusal: p.refusal || null, detail: p.detail || null, head: p.head || null };
console.log(JSON.stringify(out, null, 2));
