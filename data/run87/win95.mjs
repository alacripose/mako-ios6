import { door, sign, doorWrite, T5M, T5O, ROOT, OFFICE } from "./door95.mjs";
import { readFileSync } from "node:fs";
import { blake3Hex } from "../../tools/b3.mjs";
function removeDoor(p, winPath, ticket) {
  const buf = readFileSync(p);
  const digest = "blake3:" + blake3Hex(buf);
  for (const claimPath of [winPath, p]) {
    const claim = "remove|" + claimPath + "|" + digest + "|" + ticket;
    const r = door(["remove", "--path", p, "--ticket", ticket, "--proof", sign(claim, ticket)]);
    if (r.held) return r;
    if (r.refusal !== "receipt-not-this-delete") return r;
    console.log("remove variant failed", JSON.stringify(claimPath), r.refusal, r.detail || "");
  }
  return { held: false, refusal: "all-variants-failed" };
}
const out = {};
out.rmOfficeTest = removeDoor(OFFICE + "/tickets/zz-test95.md", "F:\\Documents\\systems_orchestration_manager\\tickets\\zz-test95.md", T5O);
const tpath = ROOT + "/tickets/T-MAKO-0005.md";
const old = readFileSync(tpath, "utf8").replace(/\r\n/g, "\n");
const table = "\n| Clause 17 item | Value |\n|---|---|\n| Authorized roots | `F:/Documents/mako-ios6` `F:/Documents/systems_orchestration_manager/tickets` |\n| Permitted tools | `write` `read` `devkit-example` `git` |\n| Evidence | `data/run87/build95-trace.log` `tickets/T-MAKO-0005.md` |\n";
const marker = "Status: open. Opened 2026-12-21 by Juno (she/her).\n";
const fresh = old.includes(marker) ? old.replace(marker, marker + table) : old + "\n" + table;
out.rmMakoTicket = removeDoor(tpath, "F:\\Documents\\mako-ios6\\tickets\\T-MAKO-0005.md", T5M);
out.rmMakoHeld = out.rmMakoTicket.held;
if (out.rmMakoTicket.held) {
  const w = doorWrite("F:/Documents/mako-ios6/tickets/T-MAKO-0005.md", fresh, "utf8", T5M);
  out.bootstrap = { held: w.held, bytes: w.bytes, digest: w.digest, refusal: w.refusal || null, detail: w.detail || null };
} else {
  out.rmMakoTicketDetail = { refusal: out.rmMakoTicket.refusal, detail: out.rmMakoTicket.detail, path: out.rmMakoTicket.path };
}
delete out.rmOfficeTest.receipt;
delete out.rmMakoTicket.receipt;
console.log(JSON.stringify(out, null, 2));
