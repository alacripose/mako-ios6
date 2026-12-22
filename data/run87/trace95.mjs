import { door, doorWrite, drun, T5M } from "./door95.mjs";
const out = {};
const dir = "/home/alacrity/mako-toolchain/src/xnu-hd2/xnu";
const obj = dir + "/BUILD/obj/DEBUG_ARM_APQ8064_MAKO";
const log = dir + "/trace95.log";
const script = [
  "cd " + dir + " || exit 9",
  "echo \"TARGET_CONFIGS=[debug arm apq8064_mako] DEFAULT_TARGET=[build]\"",
  "make -C " + dir + " TARGET_CONFIGS=\"debug arm apq8064_mako\" DEFAULT_TARGET=build --trace > " + log + " 2>&1 && echo MAKE_EXIT=0 || echo MAKE_EXIT=nonzero",
  "echo \"=== MAKE_OUTPUT ===\"",
  "cat " + log,
  "echo \"=== TRACE_NAMED_LINES ===\"",
  "grep -nE \"update target|built kernel at\" " + log + " || echo \"(none)\"",
  "echo \"=== LS_NAMED_PATHS ===\"",
  "grep -oE \"built kernel at [^ ]+\" " + log + " | sed -E \"s/built kernel at //\" | sort -u | while IFS= read -r p; do echo \"--- built \\$p\"; ls -l \"\\$p\" 2>&1; done",
  "grep -oE \"update target '[^']*'\" " + log + " | sed -E \"s/update target '([^']*)'/\\1/\" | sort -u | while IFS= read -r t; do echo \"--- target \\$t\"; find " + obj + " -name \"\\$t\" 2>/dev/null | while IFS= read -r f; do ls -l \"\\$f\" 2>&1; done; done",
  "echo \"=== OBJDIR ===\"",
  "ls -ld " + obj + "/ 2>&1",
  "ls -l " + obj + "/ 2>&1",
  "echo \"=== EXPECTED ===\"",
  "ls -l " + obj + "/mach_kernel.sys " + obj + "/pexpert/DEBUG/pe_apq8064_mako.o " + obj + "/mach_kernel 2>&1"
].join("; ");
const r = drun("/bin/bash", ["-c", script], T5M);
out.held = r.held; out.refusal = r.refusal || null; out.detail = r.detail || null; out.exit = r.exit;
const combined = "=== STDOUT ===\n" + (r.stdout || "") + "\n=== STDERR ===\n" + (r.stderr || "") + "\n";
if (r.held) {
  const w = doorWrite("F:/Documents/mako-ios6/data/run87/build95-trace.log", combined, "utf8", T5M);
  out.logWrite = { held: w.held, bytes: w.bytes, digest: w.digest, refusal: w.refusal || null, detail: w.detail || null };
  const lines = (r.stdout || "").split("\n");
  out.makeExit = lines.find((l) => l.startsWith("MAKE_EXIT=")) || "";
  const iNamed = lines.indexOf("=== TRACE_NAMED_LINES ===");
  const iLs = lines.indexOf("=== LS_NAMED_PATHS ===");
  const iObj = lines.indexOf("=== OBJDIR ===");
  out.namedTotal = iNamed >= 0 ? (iLs - iNamed - 1) : 0;
  out.namedHead = iNamed >= 0 ? lines.slice(iNamed + 1, iLs).slice(0, 25) : [];
  out.namedTail = iNamed >= 0 ? lines.slice(iNamed + 1, iLs).slice(-25) : [];
  out.lsNamed = iLs >= 0 ? lines.slice(iLs + 1, iObj).slice(0, 80) : [];
  out.tail = lines.slice(iObj >= 0 ? iObj : -30).slice(0, 40);
  out.stdoutBytes = (r.stdout || "").length;
}
const c = drun("/bin/rm", ["-f", log], T5M);
out.cleanup = { held: c.held, exit: c.exit, refusal: c.refusal || null };
console.log(JSON.stringify(out, null, 2));
