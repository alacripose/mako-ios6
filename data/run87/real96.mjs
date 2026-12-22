import { readFileSync } from "node:fs";
import { remoteWrite, rrun, rwrite, REMOTE, ROOT } from "./run96.mjs";
const rs = readFileSync(ROOT + "/data/run87/real96.sh", "utf8");
const rp = REMOTE + "/run87tools/real96.sh";
let w = remoteWrite(rp, rs);
console.log("write_real_script", JSON.stringify({ held: w.held, refusal: w.refusal || null, detail: w.detail || null, bytes: w.bytes, digest: w.digest }));
if (!w.held) { console.log(JSON.stringify(w)); process.exit(0); }
const r = rrun("/bin/bash", [rp]);
console.log("real_run", JSON.stringify({ held: r.held, refusal: r.refusal || null, detail: r.detail || null, exit: r.exit, stdout: (r.stdout || "").slice(-4000), stderr: (r.stderr || "").slice(0, 2000) }, null, 2));
if (r.held) {
  const cat = rrun("/bin/cat", [REMOTE + "/run87tools/build96.log"]);
  if (cat.held) {
    const lw = rwrite(ROOT + "/data/run87/build96.log", cat.stdout || "");
    console.log("saved_build_log", JSON.stringify({ held: lw.held, bytes: lw.bytes, digest: lw.digest, refusal: lw.refusal || null }));
  } else {
    console.log("cat_refused", JSON.stringify(cat));
  }
}
process.exit(0);
