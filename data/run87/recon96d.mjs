import { doorWrite, drun } from "./door95.mjs";
const T6M = "T-MAKO-0006 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6";
const dir = "/home/alacrity/mako-toolchain/src/xnu-hd2/xnu";
const script = [
  "echo \"=== KCC_DEFS ===\"",
  "grep -rnE \"\\bKCC\\b|\\bKC\\b|\\bKC\\+\\+|nostdlib|^STRIP|^LD[[:space:]]*[:?+]?=|STRIP[[:space:]]*[:?+]=\" " + dir + "/makedefs/ " + dir + "/Makefile " + dir + "/config/Makefile 2>/dev/null | head -100",
  "echo \"=== MAKEINC_DEF_230_280 ===\"",
  "sed -n '230,280p' " + dir + "/makedefs/MakeInc.def",
  "echo \"=== MAKEINC_DEF_440_475 ===\"",
  "sed -n '440,475p' " + dir + "/makedefs/MakeInc.def",
  "echo \"=== MAKEINC_RULE_440_470 ===\"",
  "sed -n '440,470p' " + dir + "/makedefs/MakeInc.rule",
  "echo \"=== MAKEINC_RULE_595_625 ===\"",
  "sed -n '595,625p' " + dir + "/makedefs/MakeInc.rule",
  "echo \"=== MAKEINC_RULE_515_550 ===\"",
  "sed -n '515,550p' " + dir + "/makedefs/MakeInc.rule",
  "echo \"=== MAKEINC_DEF_TRACE_WHY ===\"",
  "grep -rnE \"^export |^override \" " + dir + "/makedefs/MakeInc.cmd | head -40",
  "echo \"=== LOCATE_XCRUN_AND_TOOLCHAIN_REF ===\"",
  "grep -rnE \"mako-toolchain|/usr/bin/xcrun|crossxnu|toolchain\" " + dir + "/makedefs/*.cmd " + dir + "/makedefs/*.def " + dir + "/makedefs/*.rule " + dir + "/makedefs/*.dir 2>/dev/null | head -40",
  "echo \"=== XCRUN_TEST ===\"",
  "/home/alacrity/mako-toolchain/bin/xcrun -sdk / -find clang 2>&1; /home/alacrity/mako-toolchain/bin/xcrun -sdk / -find ld 2>&1; /home/alacrity/mako-toolchain/bin/xcrun -sdk / -find strip 2>&1; /home/alacrity/mako-toolchain/bin/xcrun --show-sdk-path 2>&1",
  "echo \"=== LATEST_MAKE_LOG_TAIL ===\"",
  "ls -t /home/alacrity/mako-toolchain/xnu-make-run*.log 2>/dev/null | head -3",
  "tail -25 /home/alacrity/mako-toolchain/xnu-make-run38b.log 2>/dev/null"
].join("; ");
const r = drun("/bin/bash", ["-c", script], T6M);
const combined = "=== STDOUT ===\n" + (r.stdout || "") + "\n=== STDERR ===\n" + (r.stderr || "") + "\n";
const w = doorWrite("F:/Documents/mako-ios6/data/run87/recon96d.log", combined, "utf8", T6M);
console.log(JSON.stringify({ held: r.held, refusal: r.refusal || null, exit: r.exit, log: { held: w.held, bytes: w.bytes, digest: w.digest, refusal: w.refusal || null, detail: w.detail || null }, stderr: (r.stderr || "").slice(0, 800) }, null, 2));
process.exit(0);
