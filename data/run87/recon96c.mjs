import { doorWrite, drun } from "./door95.mjs";
const T6M = "T-MAKO-0006 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6";
const dir = "/home/alacrity/mako-toolchain/src/xnu-hd2/xnu";
const script = [
  "echo \"=== CMD_HEAD ===\"",
  "sed -n '1,39p' " + dir + "/makedefs/MakeInc.cmd",
  "echo \"=== TOOL_DEFS_MAKEDEFS ===\"",
  "grep -rnE \"(^|[^A-Za-z_])(C_RULE_1A|C_RULE_1B|C_RULE_2|C_RULE_3|C_RULE_4|KC\\+\\+|KC|CC|CXX|LD|STRIP|NM|AR|RANLIB|LIPO|OTOOL|LIBTOOL|MIG|MIGCOM|UNIFDEF|HOST_CC|HOST_CXX|HOST_FLEX|HOST_BISON|HOST_GM4|XCRUN)[[:space:]]*[:?+]?=\" " + dir + "/makedefs/ | head -150",
  "echo \"=== PEXPERT_MAKEFILE_TOP ===\"",
  "sed -n '1,80p' " + dir + "/BUILD/obj/DEBUG_ARM_APQ8064_MAKO/pexpert/DEBUG/Makefile",
  "echo \"=== PEXPERT_MAKEFILE_260_290 ===\"",
  "sed -n '260,290p' " + dir + "/BUILD/obj/DEBUG_ARM_APQ8064_MAKO/pexpert/DEBUG/Makefile",
  "echo \"=== RULE_STRIP ===\"",
  "grep -nE \"STRIP|\\$\\(LD\\)|S |strip\" " + dir + "/makedefs/MakeInc.rule | head -40",
  "echo \"=== MAKEFILE_CONFIG_VARS2 ===\"",
  "grep -nE \"^(CC|CXX|LD|STRIP|NM|AR|RANLIB|LIPO|OTOOL|LIBTOOL|MIG|MIGCOM|UNIFDEF|HOST_CC|HOST_CXX|HOST_FLEX|HOST_BISON|HOST_GM4|XCRUN)[[:space:]]*[:?+]?=\" " + dir + "/Makefile " + dir + "/makedefs/MakeInc.def " + dir + "/makedefs/MakeInc.rule 2>/dev/null | head -100",
  "echo \"=== WHICH_XCRUN_ENV ===\"",
  "ls -la /usr/bin/xcrun /home/alacrity/mako-toolchain/bin/xcrun 2>&1",
  "echo \"=== TOOLCHAIN_WRAPPERS ===\"",
  "for f in clang++-armv7 clang-armv7 hostcc ld64-driver; do echo \"--- $f\"; cat /home/alacrity/mako-toolchain/bin/\\$f; done",
  "echo \"=== PREFIX_MIG ===\"",
  "cat /home/alacrity/mako-toolchain/prefix/bin/mig",
  "echo \"=== HOST_TOOLS ===\"",
  "ls -la /home/alacrity/mako-toolchain/xnu-deps-linux/bootstrap_cmds-60/migcom.tproj/migcom /home/alacrity/mako-toolchain/prefix/bin/setsegname 2>&1",
  "echo \"=== GIT_STATUS_TREE ===\"",
  "cd " + dir + " && git status --short 2>&1 | head -20 && git log --oneline -3 2>&1"
].join("; ");
const r = drun("/bin/bash", ["-c", script], T6M);
const combined = "=== STDOUT ===\n" + (r.stdout || "") + "\n=== STDERR ===\n" + (r.stderr || "") + "\n";
const w = doorWrite("F:/Documents/mako-ios6/data/run87/recon96c.log", combined, "utf8", T6M);
console.log(JSON.stringify({ held: r.held, refusal: r.refusal || null, exit: r.exit, log: { held: w.held, bytes: w.bytes, digest: w.digest, refusal: w.refusal || null, detail: w.detail || null }, stderr: (r.stderr || "").slice(0, 800) }, null, 2));
process.exit(0);
