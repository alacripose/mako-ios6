import { door, sign, rread, rwrite, T6M, ROOT } from "./run96.mjs";
const out = {};
const repl = (s) => {
  let t = s;
  // restore exact source spacing inside quoted MakeInc lines and definitions
  const lines = t.split("\n").map((line) => {
    if (!line.startsWith("| `Make")) return line;
    return line
      .replace(/`export ([A-Z_]+):= /g, "`export $1 := ")
      .replace(/`(SEG_HACK|KEXT_CREATE_SYMBOL_SET):= /g, "`$1 := ")
      .replace(/`KCC:= /g, "`KCC  := ")
      .replace(/`KC\+\+:= /g, "`KC++ := ")
      .replace(/`C_RULE_1A=\$\(_v\)\$\{KCC\} -c \$\{filter-out\.\.\.\}`/g, "`C_RULE_1A=$(_v)${KCC} -c ${filter-out ${$@_CFLAGS_RM}, ${CFLAGS} ${CWARNFLAGS}} -MD ${$@_CFLAGS_ADD} ${$@_CWARNFLAGS_ADD} ${INCFLAGS} ${$@_INCFLAGS}`");
  });
  t = lines.join("\n");
  t = t.replace(/`tee exited Some\(1\) for\.\.\.\/run87tools\/proof96\.sh`/g, "`tee exited Some(1) for /home/alacrity/mako-toolchain/src/xnu-hd2/xnu/run87tools/proof96.sh`");
  t = t.replace(/Makefile:100:\.\.\.\/BSDKernel\.symbolset/g, "Makefile:100: .../BSDKernel.symbolset");
  return t;
};
for (const rel of ["tickets/T-MAKO-0006.md", "data/run87/pr96-body.md"]) {
  const r = rread(ROOT + "/" + rel, T6M);
  if (!r.held) { out[rel] = { readRefusal: r.refusal, detail: r.detail }; continue; }
  const before = r.content.replace(/\r\n/g, "\n");
  const after = repl(before);
  const w = rwrite(ROOT + "/" + rel, after, T6M);
  out[rel] = { changed: before !== after, held: w.held, bytes: w.bytes, digest: w.digest, refusal: w.refusal || null };
}
function script(toolFile, relArgs) {
  const base = ["script", "--file", toolFile, "--ticket", T6M, "--proof", ""];
  const first = door(base);
  if (!first.claim) return { stage: "first", refusal: first.refusal, detail: first.detail };
  return door(["script", "--file", toolFile, "--ticket", T6M, "--proof", sign(first.claim, T6M), "--", ...relArgs]);
}
const pg = script("F:/Documents/mako-ios6/data/run87/pg96.py", []);
out.gate = { held: pg.held, refusal: pg.refusal || null, exit: pg.exit, stdout: pg.stdout || "", stderr: (pg.stderr || "").slice(0, 800) };
if (pg.held) {
  const wg = rwrite(ROOT + "/data/run87/prose-gate96.log", pg.stdout || "", T6M);
  out.gateLog = { held: wg.held, bytes: wg.bytes, digest: wg.digest, refusal: wg.refusal || null };
  try { const j = JSON.parse(pg.stdout); out.gateCounts = { ticket: { findings: j.ticket.findings_count, strings: j.ticket.strings }, body: { findings: j.pr_body.findings_count, strings: j.pr_body.strings } }; } catch (e) { out.gateParseError = String(e); }
}
console.log(JSON.stringify(out, null, 2));
process.exit(0);
