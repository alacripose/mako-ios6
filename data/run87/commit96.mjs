import { door, doorCommit, ROOT } from "./door95.mjs";
import { T6M } from "./run96.mjs";
const out = {};
const files = [
  "tickets/T-MAKO-0006.md",
  "logs/evidence/2026-12-22-run96-T-MAKO-0006.jsonl",
  "data/run87/recon96b.log",
  "data/run87/recon96c.log",
  "data/run87/recon96c.mjs",
  "data/run87/recon96d.log",
  "data/run87/recon96d.mjs",
  "data/run87/recon96e.log",
  "data/run87/recon96e.mjs",
  "data/run87/recon96f.log",
  "data/run87/recon96f.mjs",
  "data/run87/recon96g.log",
  "data/run87/recon96g.mjs",
  "data/run87/recon96h.sh",
  "data/run87/run96.mjs",
  "data/run87/proof96.sh",
  "data/run87/push96.mjs",
  "data/run87/build96.sh",
  "data/run87/old96.mjs",
  "data/run87/build96-old-broken.log",
  "data/run87/build96-old-proof.txt",
  "data/run87/real96.sh",
  "data/run87/real96.mjs",
  "data/run87/build96.log",
  "data/run87/build96-attempt1.log",
  "data/run87/stat96.sh",
  "data/run87/stat96.mjs",
  "data/run87/stream96.mjs",
  "data/run87/stream96.log",
  "data/run87/handback96.md",
  "data/run87/pg96.py",
  "data/run87/writegate96.mjs",
  "data/run87/prose-gate96.log",
  "data/run87/ticket96-new.md",
  "data/run87/pr96-body.md",
  "data/run87/evidence96.jsonl",
  "data/run87/finals96.mjs",
  "data/run87/commit96.mjs"
];
const stages = [];
for (const f of files) stages.push("--stage", f);
const c = doorCommit(["--message", "T-MAKO-0006: inject tool variables, add fail-loud wrapper, rebuild kernel", "--name", "Juno", "--email", "juno@family", ...stages], T6M);
out.commit = { held: c.held, refusal: c.refusal || null, detail: c.detail || null, commit: c.commit || c.sha || null, keys: Object.keys(c), raw: JSON.stringify(c).slice(0, 800) };
console.log(JSON.stringify(out, null, 2));
if (c.held) {
  const p = door(["push", "--branch", "feat/T-MAKO-0006-tool-vars-and-fail-loud", "--ticket", T6M, "--path", ROOT]);
  console.log(JSON.stringify({ push: { held: p.held, refusal: p.refusal || null, detail: p.detail || null, head: p.head || p.commit || null, raw: JSON.stringify(p).slice(0, 800) } }, null, 2));
}
process.exit(0);
