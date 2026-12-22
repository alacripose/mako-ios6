import { doorWrite, drun } from "./door95.mjs";
const T6M = "T-MAKO-0006 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6";
const dir = "/home/alacrity/mako-toolchain/src/xnu-hd2/xnu";
const script = [
  "echo \"=== DRYRUN_DEFAULT ===\"",
  "make -C " + dir + " TARGET_CONFIGS=\"debug arm apq8064_mako\" DEFAULT_TARGET=build -n > " + dir + "/n96.log 2>&1; echo RC=\\$?",
  "grep -n \"nostdinc\" " + dir + "/n96.log | head -3",
  "grep -n \"^cc\\|^c \\|pe_apq8064_mako.o\" " + dir + "/n96.log | head -6",
  "grep -n \"mach_kernel.sys\" " + dir + "/n96.log | head -6",
  "grep -nE \"STRIP|strip\" " + dir + "/n96.log | head -6",
  "echo \"=== DRYRUN_ENV_TOOLS ===\"",
  "CC=/home/alacrity/mako-toolchain/bin/clang-armv7 CXX=/home/alacrity/mako-toolchain/bin/clang++-armv7 LD=/home/alacrity/mako-toolchain/prefix/bin/arm-apple-darwin11-ld STRIP=/home/alacrity/mako-toolchain/prefix/bin/arm-apple-darwin11-strip make -C " + dir + " TARGET_CONFIGS=\"debug arm apq8064_mako\" DEFAULT_TARGET=build -n > " + dir + "/n96b.log 2>&1; echo RC=\\$?",
  "grep -n \"clang-armv7\\|nostdinc\" " + dir + "/n96b.log | head -4",
  "grep -n \"arm-apple-darwin11-ld\\|arm-apple-darwin11-strip\" " + dir + "/n96b.log | head -4",
  "echo \"=== DRYRUN_XCRUN_CLI ===\"",
  "XCRUN=/home/alacrity/mako-toolchain/bin/xcrun make -C " + dir + " TARGET_CONFIGS=\"debug arm apq8064_mako\" DEFAULT_TARGET=build -n > " + dir + "/n96c.log 2>&1; echo RC=\\$?",
  "grep -n \"clang-armv7\\|arm-apple-darwin11-ld\\|arm-apple-darwin11-strip\" " + dir + "/n96c.log | head -5",
  "grep -c \"xcrun: No such file\" " + dir + "/n96c.log",
  "echo \"=== MAKEFILE_TEMPLATE_VARS ===\"",
  "grep -nE \"CLANG_WARN|CC_VER|CC :=|XCRUN\" " + dir + "/config/Makefile.version " + dir + "/makedefs/MakeInc.def 2>/dev/null | head -20",
  "rm -f " + dir + "/n96.log " + dir + "/n96b.log " + dir + "/n96c.log"
].join("; ");
const r = drun("/bin/bash", ["-c", script], T6M);
const combined = "=== STDOUT ===\n" + (r.stdout || "") + "\n=== STDERR ===\n" + (r.stderr || "") + "\n";
const w = doorWrite("F:/Documents/mako-ios6/data/run87/recon96f.log", combined, "utf8", T6M);
console.log(JSON.stringify({ held: r.held, refusal: r.refusal || null, exit: r.exit, log: { held: w.held, bytes: w.bytes, digest: w.digest, refusal: w.refusal || null, detail: w.detail || null }, stdout: (r.stdout || "").slice(0, 8000), stderr: (r.stderr || "").slice(0, 800) }, null, 2));
process.exit(0);
