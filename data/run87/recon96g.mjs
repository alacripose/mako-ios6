import { doorWrite, drun } from "./door95.mjs";
const T6M = "T-MAKO-0006 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6";
const dir = "/home/alacrity/mako-toolchain/src/xnu-hd2/xnu";
const tc = "/home/alacrity/mako-toolchain";
const pairs = [
  ["CC", tc + "/bin/clang-armv7"],
  ["CXX", tc + "/bin/clang++-armv7"],
  ["LD", tc + "/prefix/bin/arm-apple-darwin11-ld"],
  ["STRIP", tc + "/prefix/bin/arm-apple-darwin11-strip"],
  ["NM", tc + "/prefix/bin/arm-apple-darwin11-nm"],
  ["AR", tc + "/prefix/bin/arm-apple-darwin11-ar"],
  ["RANLIB", tc + "/prefix/bin/arm-apple-darwin11-ranlib"],
  ["LIBTOOL", tc + "/prefix/bin/arm-apple-darwin11-libtool"],
  ["LIPO", tc + "/prefix/bin/arm-apple-darwin11-lipo"],
  ["OTOOL", tc + "/prefix/bin/arm-apple-darwin11-otool"],
  ["MIG", tc + "/prefix/bin/mig"],
  ["MIGCOM", tc + "/prefix/libexec/migcom"],
  ["UNIFDEF", "/usr/bin/unifdef"],
  ["HOST_CC", "/usr/bin/clang-19"],
  ["HOST_FLEX", "/usr/bin/flex"],
  ["HOST_BISON", "/usr/bin/bison"],
  ["HOST_GM4", "/usr/bin/m4"]
];
const lines = [];
lines.push("echo \"=== TOOL_PROOF ===\"");
for (const [n, p] of pairs) {
  lines.push("echo \"--- " + n + "=" + p + "\"");
  lines.push("command -v " + p + "; echo \"cv_rc=\\$?\"");
  lines.push("echo \"--version =>\"; " + p + " --version 2>&1 | head -4; echo \"ver_rc=\\${PIPESTATUS[0]}\"");
}
lines.push("echo \"=== XCRUN ===\"");
lines.push("command -v " + tc + "/bin/xcrun; echo cv_rc=\\$?");
lines.push(tc + "/bin/xcrun --version 2>&1 | head -5; echo ver_rc=\\${PIPESTATUS[0]}");
lines.push("echo \"=== WHICH_GM4 ===\"");
lines.push("command -v gm4; echo gm4_rc=\\$?; command -v m4; echo m4_rc=\\$?");
lines.push("echo \"=== WRAPPERS ===\"");
for (const f of ["clang-armv7", "clang++-armv7", "hostcc"]) {
  lines.push("echo \"--- " + f + "\"; cat " + tc + "/bin/" + f);
}
lines.push("echo \"=== STRIP_RECIPE_GREP ===\"");
lines.push("grep -rnE \"STRIP|-S[[:space:]]\" " + dir + "/makedefs/MakeInc.rule " + dir + "/makedefs/MakeInc.def " + dir + "/makedefs/MakeInc.dir " + dir + "/makedefs/MakeInc.cmd " + dir + "/Makefile " + dir + "/config/Makefile 2>/dev/null | grep -iE \"strip|\\\\\\$\\(STRIP\\)\" | head -30");
lines.push("grep -rnE \"^[^#]*\\\\\\$\\(STRIP\\)\" " + dir + "/makedefs/ " + dir + "/Makefile 2>/dev/null | head -20");
lines.push("echo \"=== STRIP_IN_MAKEFILES ===\"");
lines.push("grep -rn \"STRIP\" " + dir + "/makedefs/ 2>/dev/null | head -30");
const script = lines.join("; ");
const r = drun("/bin/bash", ["-c", script], T6M);
const combined = "=== STDOUT ===\n" + (r.stdout || "") + "\n=== STDERR ===\n" + (r.stderr || "") + "\n";
const w = doorWrite("F:/Documents/mako-ios6/data/run87/recon96g.log", combined, "utf8", T6M);
console.log(JSON.stringify({ held: r.held, refusal: r.refusal || null, exit: r.exit, log: { held: w.held, bytes: w.bytes, digest: w.digest, refusal: w.refusal || null, detail: w.detail || null }, stdout: (r.stdout || "").slice(0, 12000), stderr: (r.stderr || "").slice(0, 600) }, null, 2));
process.exit(0);
