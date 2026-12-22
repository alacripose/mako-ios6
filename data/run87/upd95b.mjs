import { door, sign, doorWrite, T5M, ROOT } from "./door95.mjs";
import { readFileSync } from "node:fs";
const out = {};
const ticketNew = readFileSync(ROOT + "/data/run87/ticket95-new.md", "utf8").replace(/\r\n/g, "\n");
const w1 = doorWrite("F:/Documents/mako-ios6/tickets/T-MAKO-0005.md", ticketNew, "utf8", T5M);
out.ticket = { held: w1.held, bytes: w1.bytes, digest: w1.digest, refusal: w1.refusal || null };
const bodyNew = readFileSync(ROOT + "/data/run87/pr95-body.md", "utf8").replace(/\r\n/g, "\n");
const w2 = doorWrite("F:/Documents/mako-ios6/data/run87/pr95-body.md", bodyNew, "utf8", T5M);
out.body = { held: w2.held, bytes: w2.bytes, digest: w2.digest, refusal: w2.refusal || null };
// prose_write through door script on ticket and PR body
for (const rel of ["tickets/T-MAKO-0005.md", "data/run87/pr95-body.md"]) {
  const file = "F:/Documents/mako-ios6/tools/prose_write.py";
  const base = ["script", "--file", file, "--ticket", T5M, "--proof", ""];
  const first = door(base);
  if (!first.claim) { out["pw_" + rel] = { stage: "first", refusal: first.refusal, detail: first.detail }; continue; }
  const r = door(["script", "--file", file, "--ticket", T5M, "--proof", sign(first.claim, T5M), "--", rel]);
  out["pw_" + rel] = { held: r.held, refusal: r.refusal || null, exit: r.exit, stdout: (r.stdout || "").slice(0, 300), stderr: (r.stderr || "").slice(0, 200) };
}
console.log(JSON.stringify(out, null, 2));
