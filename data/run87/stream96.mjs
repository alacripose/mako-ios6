import { readFileSync } from "node:fs";
import { door, sign, rread, rwrite, T6M, ROOT } from "./run96.mjs";
const out = {};
function script(toolFile, relArgs) {
  const base = ["script", "--file", toolFile, "--ticket", T6M, "--proof", ""];
  const first = door(base);
  if (!first.claim) return { stage: "first", refusal: first.refusal, detail: first.detail };
  return door(["script", "--file", toolFile, "--ticket", T6M, "--proof", sign(first.claim, T6M), "--", ...relArgs]);
}
const sl = rread(ROOT + "/data/run87/stream96.log", T6M);
out.streamLog = { held: sl.held, refusal: sl.refusal || null, content: sl.content || null };
if (sl.held) out.streamLog = { held: true, content: sl.content };
const text = readFileSync(ROOT + "/data/run87/handback96.md", "utf8").replace(/\r\n/g, "\n");
const wh = rwrite(ROOT + "/data/run87/handback96.md", text, "utf8", T6M);
out.handbackWrite = { held: wh.held, bytes: wh.bytes, digest: wh.digest, refusal: wh.refusal || null };
const pw = script("F:/Documents/mako-ios6/tools/prose_write.py", ["data/run87/handback96.md"]);
out.proseWrite = { held: pw.held, refusal: pw.refusal || null, exit: pw.exit, stdout: (pw.stdout || "").trim().slice(0, 300), stderr: (pw.stderr || "").slice(0, 200) };
const hb = rread(ROOT + "/data/run87/handback96.md", T6M);
out.handbackRead = { held: hb.held, refusal: hb.refusal || null, bytes: hb.bytes, digest: hb.digest, content: (hb.content || "").trim() };
const say = (hb.content || text).trim();
const r = door(["lifestream", "--say", say, "--as", "juno", "--ticket", "T-MAKO-0006@mako-ios6"]);
out.lifestream = { held: r.held, refusal: r.refusal || null, detail: r.detail || null, member: r.member || null, frame_verified: r.frame_verified || null, message_digest: r.message_digest || null, keys: Object.keys(r).slice(0, 25) };
console.log(JSON.stringify(out, null, 2));
process.exit(0);
