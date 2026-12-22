import { readFileSync, writeFileSync } from "node:fs";
import { door, sign, rread, rwrite, T6M, ROOT } from "./run96.mjs";
const out = {};
function script(toolFile, relArgs) {
  const base = ["script", "--file", toolFile, "--ticket", T6M, "--proof", ""];
  const first = door(base);
  if (!first.claim) return { stage: "first", refusal: first.refusal, detail: first.detail };
  return door(["script", "--file", toolFile, "--ticket", T6M, "--proof", sign(first.claim, T6M), "--", ...relArgs]);
}
// write ticket and PR body through the door
const tk = readFileSync(ROOT + "/data/run87/ticket96-new.md", "utf8").replace(/\r\n/g, "\n");
const w1 = rwrite(ROOT + "/tickets/T-MAKO-0006.md", tk);
out.ticketWrite = { held: w1.held, bytes: w1.bytes, digest: w1.digest, refusal: w1.refusal || null, detail: w1.detail || null };
const pb = readFileSync(ROOT + "/data/run87/pr96-body.md", "utf8").replace(/\r\n/g, "\n");
const w2 = rwrite(ROOT + "/data/run87/pr96-body.md", pb);
out.bodyWrite = { held: w2.held, bytes: w2.bytes, digest: w2.digest, refusal: w2.refusal || null, detail: w2.detail || null };
// prose_write on both through the door
for (const rel of ["tickets/T-MAKO-0006.md", "data/run87/pr96-body.md"]) {
  const pw = script("F:/Documents/mako-ios6/tools/prose_write.py", [rel]);
  out["pw_" + rel] = { held: pw.held, refusal: pw.refusal || null, exit: pw.exit, stdout: (pw.stdout || "").trim().slice(0, 300), stderr: (pw.stderr || "").slice(0, 200) };
}
// pinned prose gate
const pg = script("F:/Documents/mako-ios6/data/run87/pg96.py", []);
out.gate = { held: pg.held, refusal: pg.refusal || null, exit: pg.exit, stdout: pg.stdout || "", stderr: (pg.stderr || "").slice(0, 1000) };
if (pg.held) {
  const wg = rwrite(ROOT + "/data/run87/prose-gate96.log", pg.stdout || "");
  out.gateLog = { held: wg.held, bytes: wg.bytes, digest: wg.digest, refusal: wg.refusal || null };
  try { const j = JSON.parse(pg.stdout); out.gateCounts = { ticket: { findings: j.ticket.findings_count, strings: j.ticket.strings, copy: j.ticket.copy_strings }, body: { findings: j.pr_body.findings_count, strings: j.pr_body.strings, copy: j.pr_body.copy_strings } }; } catch (e) { out.gateParseError = String(e); }
}
writeFileSync(ROOT + "/data/run87/writegate96.out.json", JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2).slice(0, 6000));
process.exit(0);
