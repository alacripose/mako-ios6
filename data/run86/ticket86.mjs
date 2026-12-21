import { door, sign, doorRead, doorWrite, TICKET } from "./door.mjs";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TP = "F:/Documents/systems_orchestration_manager/tickets/T-MAKO-0002.md";
const T_OFF = "T-MAKO-0002 agents=blake3:aeeb227e55b7c176f390ce7f633ecce20f660154c77f2c2a1dba16ead996a059@mako-ios6";
const DRIFT = new Set(["drift-source-changed", "drift-parent-changed", "drift-door-changed"]);
async function rd(p, ticket) {
  for (let i = 0; i < 40; i++) {
    const r = doorRead(p, ticket);
    if (!DRIFT.has(r.refusal)) return r;
    await sleep(4000);
  }
  return { held: false, refusal: "drift-timeout" };
}
async function rep(find, repl) {
  for (let i = 0; i < 40; i++) {
    let r = door(["replace", "--path", TP, "--ticket", T_OFF, "--find", find, "--replace", repl, "--proof", ""]);
    if (DRIFT.has(r.refusal)) { await sleep(4000); continue; }
    if (!r.claim) return r;
    r = door(["replace", "--path", TP, "--ticket", T_OFF, "--find", find, "--replace", repl, "--proof", sign(r.claim)]);
    if (DRIFT.has(r.refusal)) { await sleep(4000); continue; }
    return r;
  }
  return { held: false, refusal: "drift-timeout" };
}
const out = {};
const t = await rd(TP, T_OFF);
out.ticket_before = { held: t.held, bytes: t.bytes, digest: t.digest, refusal: t.refusal || null };
if (t.held && !t.content.includes("2026-12-21 run 86 addendum")) {
  const add = await rd("F:/Documents/mako-ios6/data/run86/ticket_addendum86.md");
  const line = "- Never report \"no carrier\" or \"not reachable\" about Debian as a success. If a step is blocked, say what failed and why.";
  const crlf = t.content.includes("\r\n");
  const addText = add.content.replace(/\r\n/g, "\n").replace(/\n/g, crlf ? "\r\n" : "\n");
  const r = await rep(line, line + (crlf ? "\r\n" : "\n") + addText);
  out.ticket_replace = { held: r.held, refusal: r.refusal || null, bytes: r.bytes || null, digest: r.digest || null };
} else { out.ticket_replace = { skipped: "already present or read failed" }; }
const t2 = await rd(TP, T_OFF);
out.ticket_after = { held: t2.held, bytes: t2.bytes, digest: t2.digest, lines: t2.lines, has_addendum: t2.held ? t2.content.includes("2026-12-21 run 86 addendum") : false, refusal: t2.refusal || null };
const wr = doorWrite("F:/Documents/mako-ios6/data/run86/ticket87-result.json", JSON.stringify(out, null, 2) + "\n");
out.result_file = { held: wr.held, bytes: wr.bytes, digest: wr.digest, refusal: wr.refusal || null };
const ev = await rd("F:/Documents/mako-ios6/logs/evidence/2026-12-21-run86-T-MAKO-0002.jsonl");
if (ev.held && t2.held && !ev.content.includes("addendum")) {
  const row = { at: "2026-12-21", ticket: TICKET, claim: "ticket file carries the 2026-12-21 run 86 addendum", run: "door replace on office ticket with office AGENTS digest agents=blake3:aeeb227e55b7c176f390ce7f633ecce20f660154c77f2c2a1dba16ead996a059", artifact: "F:/Documents/systems_orchestration_manager/tickets/T-MAKO-0002.md", bytes: t2.bytes, digest: t2.digest, observed: "addendum present " + (t2.held && t2.content.includes("2026-12-21 run 86 addendum")) };
  const w2 = doorWrite("F:/Documents/mako-ios6/logs/evidence/2026-12-21-run86-T-MAKO-0002.jsonl", ev.content.replace(/\n+$/, "\n") + JSON.stringify(row) + "\n");
  out.evidence_after = { held: w2.held, bytes: w2.bytes, digest: w2.digest, refusal: w2.refusal || null };
}
console.log(JSON.stringify(out, null, 2));
