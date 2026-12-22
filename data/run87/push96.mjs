import { readFileSync } from "node:fs";
import { remoteWrite, rrun, rwrite, REMOTE, ROOT } from "./run96.mjs";
const local = readFileSync(ROOT + "/data/run87/proof96.sh", "utf8");
const rp = REMOTE + "/run87tools/proof96.sh";
const w = remoteWrite(rp, local);
console.log("write", JSON.stringify({ held: w.held, refusal: w.refusal || null, detail: w.detail || null, bytes: w.bytes, digest: w.digest }));
if (!w.held) { console.log(JSON.stringify(w)); process.exit(0); }
const r = rrun("/bin/bash", [rp]);
const combined = "=== STDOUT ===\n" + (r.stdout || "") + "\n=== STDERR ===\n" + (r.stderr || "") + "\n";
const lw = rwrite(ROOT + "/data/run87/recon96g.log", combined);
console.log(JSON.stringify({ held: r.held, refusal: r.refusal || null, detail: r.detail || null, exit: r.exit, log: { held: lw.held, bytes: lw.bytes, digest: lw.digest, refusal: lw.refusal || null } }, null, 2));
console.log(combined.slice(0, 2000));
process.exit(0);
