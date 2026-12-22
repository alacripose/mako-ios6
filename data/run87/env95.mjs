import { doorRead, doorWrite, drun, T5M, T5O, ROOT, OFFICE } from "./door95.mjs";
const dir = "/home/alacrity/mako-toolchain/src/xnu-hd2/xnu";
const obj = dir + "/BUILD/obj/DEBUG_ARM_APQ8064_MAKO";
const paths = [
  dir + "/BUILD/obj//DEBUG_ARM_APQ8064_MAKO/./mach_kernel",
  dir + "/BUILD/obj//DEBUG_ARM_APQ8064_MAKO/osfmk/DEBUG/platforms.h",
  dir + "/BUILD/obj//DEBUG_ARM_APQ8064_MAKO/version.c",
  dir + "/BUILD/obj//DEBUG_ARM_APQ8064_MAKO/System6.0.symbolset",
  dir + "/BUILD/obj//DEBUG_ARM_APQ8064_MAKO/BSDKernel.symbolset"
];
const script = [
  "echo \"=== LS_ABS_TRACE_PATHS ===\"",
  "ls -l " + paths.join(" ") + " 2>&1",
  "echo \"=== LS_OBJ_ALIASES ===\"",
  "ls -ld " + dir + "/BUILD/obj//DEBUG_ARM_APQ8064_MAKO " + obj + " 2>&1",
  "readlink -f " + dir + "/BUILD/obj//DEBUG_ARM_APQ8064_MAKO/./mach_kernel 2>&1",
  "echo \"=== RULE_595_615 ===\"",
  "sed -n '595,615p' " + dir + "/makedefs/MakeInc.rule 2>&1",
  "echo \"=== PEXPERT_MAKEFILE_278_290 ===\"",
  "sed -n '278,290p' " + obj + "/pexpert/DEBUG/Makefile 2>&1"
].join("; ");
const r = drun("/bin/bash", ["-c", script], T5M);
const out = { held: r.held, refusal: r.refusal || null, exit: r.exit };
const combined = "=== STDOUT ===\n" + (r.stdout || "") + "\n=== STDERR ===\n" + (r.stderr || "") + "\n";
const w = doorWrite(ROOT + "/data/run87/build95-paths.log", combined, "utf8", T5M);
out.pathsLog = { held: w.held, bytes: w.bytes, digest: w.digest, refusal: w.refusal || null };
out.stdout = (r.stdout || "").slice(0, 6000);
// Fault row addition in office T-MAKO-0004.md
const t4 = doorRead(OFFICE + "/tickets/T-MAKO-0004.md", T5O);
out.t4read = { held: t4.held, bytes: t4.bytes, digest: t4.digest };
if (t4.held) {
  const sentence = " Agents-stale fact: the mako tree needs the mako AGENTS digest blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da, and the office tree needs the office AGENTS digest blake3:aeeb227e55b7c176f390ce7f633ecce20f660154c77f2c2a1dba16ead996a059; a write signed with the other tree's digest is refused agents-stale.";
  let text = t4.content.replace(/\r\n/g, "\n").replace(/\s+$/, "");
  if (!text.includes("Agents-stale fact:")) text = text + sentence;
  const w2 = doorWrite(OFFICE + "/tickets/T-MAKO-0004.md", text + "\n", "utf8", T5O);
  out.t4write = { held: w2.held, bytes: w2.bytes, digest: w2.digest, refusal: w2.refusal || null, detail: w2.detail || null };
}
console.log(JSON.stringify(out, null, 2));
