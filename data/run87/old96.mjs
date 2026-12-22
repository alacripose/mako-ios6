import { readFileSync } from "node:fs";
import { remoteWrite, rrun, rwrite, REMOTE, ROOT } from "./run96.mjs";
const wrapper = readFileSync(ROOT + "/data/run87/build96.sh", "utf8");
const wp = REMOTE + "/run87tools/build96.sh";
let w = remoteWrite(wp, wrapper);
console.log("write_wrapper", JSON.stringify({ held: w.held, refusal: w.refusal || null, detail: w.detail || null, bytes: w.bytes, digest: w.digest }));
if (!w.held) { console.log(JSON.stringify(w)); process.exit(0); }
const runner = "#!/bin/bash\nD=/home/alacrity/mako-toolchain/src/xnu-hd2/xnu\n/bin/bash \"$D/run87tools/build96.sh\" \"$D/run87tools/old-broken.log\" \"TARGET_CONFIGS=debug arm apq8064_mako\" DEFAULT_TARGET=build\nrc=$?\necho \"WRAPPER_EXIT=$rc\"\nexit 0\n";
const rp = REMOTE + "/run87tools/old96run.sh";
let wr = remoteWrite(rp, runner);
console.log("write_runner", JSON.stringify({ held: wr.held, refusal: wr.refusal || null, detail: wr.detail || null, bytes: wr.bytes, digest: wr.digest }));
if (!wr.held) { console.log(JSON.stringify(wr)); process.exit(0); }
const r = rrun("/bin/bash", [rp]);
console.log("old_broken_run", JSON.stringify({ held: r.held, refusal: r.refusal || null, detail: r.detail || null, stdout: r.stdout, stderr: (r.stderr || "").slice(0, 1000) }, null, 2));
if (r.held) rwrite(ROOT + "/data/run87/build96-old-proof.txt", r.stdout || "");
const cat = rrun("/bin/cat", [REMOTE + "/run87tools/old-broken.log"]);
if (cat.held) {
  const lw = rwrite(ROOT + "/data/run87/build96-old-broken.log", cat.stdout || "");
  console.log("saved_log", JSON.stringify({ held: lw.held, bytes: lw.bytes, digest: lw.digest, refusal: lw.refusal || null }));
}
process.exit(0);
