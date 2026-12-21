import { doorRead, TICKET } from "../../tools/door_act.mjs";
const P = "F:/Documents/mako-ios6/data/probes/2026-12-21-mako-run85-push-juno-readback-issue3-closed-fsr-0x0a-search-sctlr-and-gcc-descriptor.md";
const r = doorRead(P, TICKET);
if (!r.held) { console.log(JSON.stringify(r)); process.exit(1); }
const lines = r.content.split(/\r?\n/);
console.log("LINES", lines.length, "DIGEST", r.digest);
lines.forEach((x, i) => console.log(String(i + 1).padStart(3, "0") + ": " + x));
