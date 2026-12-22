import { readFileSync, writeFileSync } from "node:fs";
import { door, sign, rread, rwrite, T6M, ROOT } from "./run96.mjs";
import { doorRead, doorWrite, T5O as T6O } from "./door95.mjs";
const out = {};
function script(toolFile, relArgs) {
  const base = ["script", "--file", toolFile, "--ticket", T6M, "--proof", ""];
  const first = door(base);
  if (!first.claim) return { stage: "first", refusal: first.refusal, detail: first.detail };
  return door(["script", "--file", toolFile, "--ticket", T6M, "--proof", sign(first.claim, T6M), "--", ...relArgs]);
}
// write evidence jsonl through the door
const ev = readFileSync(ROOT + "/data/run87/evidence96.jsonl", "utf8").replace(/\r\n/g, "\n");
const we = rwrite(ROOT + "/logs/evidence/2026-12-22-run96-T-MAKO-0006.jsonl", ev);
out.evidenceWrite = { held: we.held, bytes: we.bytes, digest: we.digest, refusal: we.refusal || null, detail: we.detail || null };
// office ticket note rewritten by family prose writer --string
const noteRaw = "Run 96 T-MAKO-0006 result: missing /usr/bin/xcrun left the tool variables empty, so make ran c, nostdlib and S with Error 127 ignored and exited 0. Tools were injected from /home/alacrity/mako-toolchain and /usr, with XCRUN and LD on the make command line. The new wrapper exits 97 on the old broken command. The real build made mach_kernel.sys sha256 5cb01f9ea80713ced74190759da81d40d9e9581772d352ea3be517729dca9fca at 9671080 bytes and pe_apq8064_mako.o sha256 8edae09e7f66195765f4f69130117a38ea291d4caa8a158d61b8c30c6afea5e5 at 63620 bytes. Lifestream post held true. Prose gate: ticket 0 findings and 257 strings, PR body 0 findings and 133 strings. No boot ran.";
const b64 = Buffer.from(noteRaw, "utf8").toString("base64");
const pwNote = script("F:/Documents/mako-ios6/tools/prose_write.py", ["--string", b64]);
out.noteProse = { held: pwNote.held, refusal: pwNote.refusal || null, exit: pwNote.exit, stdout: (pwNote.stdout || "").slice(0, 2000), stderr: (pwNote.stderr || "").slice(0, 300) };
let note = noteRaw;
try { const j = JSON.parse((pwNote.stdout || "").replace(/\r\n/g, "\n")); if (j.text) note = j.text; } catch (e) { out.noteProseParse = String(e); }
const t6 = doorRead("F:/Documents/systems_orchestration_manager/tickets/T-MAKO-0006.md", T6O);
if (t6.held) {
  const add = "\n## Run 96 result, 2026-12-22\n\n" + note + "\n";
  const w = doorWrite("F:/Documents/systems_orchestration_manager/tickets/T-MAKO-0006.md", t6.content.replace(/\r\n/g, "\n").replace(/\s+$/, "") + "\n" + add, "utf8", T6O);
  out.officeTicket = { held: w.held, bytes: w.bytes, digest: w.digest, refusal: w.refusal || null, detail: w.detail || null };
} else {
  out.officeTicket = { readRefusal: t6.refusal, detail: t6.detail };
}
writeFileSync(ROOT + "/data/run87/finals96.out.json", JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2).slice(0, 5000));
process.exit(0);
