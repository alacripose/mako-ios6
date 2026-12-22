import { doorRead, doorWrite, T5M, T5O, ROOT, OFFICE } from "./door95.mjs";
const out = {};
const t = doorRead(ROOT + "/tickets/T-MAKO-0005.md", T5M);
out.read = { held: t.held, bytes: t.bytes, digest: t.digest };
const runF = [
  "",
  "## Run F, 2026-12-21 (correct-config trace)",
  "",
  "- One door bash -c run on Debian with `TARGET_CONFIGS=\"debug arm apq8064_mako\" DEFAULT_TARGET=build --trace`. GNU Make 4.4.1. Make exit 0.",
  "- Log: data/run87/build95-trace.log, 962398 bytes, blake3:ed16bd867a12b0fdccf1660841ea280a16ef31e1d2b6526a7b2993fa9c318e31. Path listing: data/run87/build95-paths.log, 2934 bytes, blake3:89e112b4d34071358ae3541f90a0b0324b17fc234603a308d16cd1bec9c66486.",
  "- The trace has 366 update target lines and 0 built kernel at lines. Every absolute target path make names uses the `BUILD/obj//DEBUG_ARM_APQ8064_MAKO` spelling and `./`. That resolves to the same directory as `BUILD/obj/DEBUG_ARM_APQ8064_MAKO`. readlink -f gives `BUILD/obj/DEBUG_ARM_APQ8064_MAKO/mach_kernel`.",
  "- Key lines quoted: `Makefile:284: update target 'pe_apq8064_mako.o' due to: target does not exist` and `makedefs/MakeInc.rule:603: update target '/home/alacrity/mako-toolchain/src/xnu-hd2/xnu/BUILD/obj//DEBUG_ARM_APQ8064_MAKO/./mach_kernel' due to: /home/alacrity/mako-toolchain/src/xnu-hd2/xnu/BUILD/obj//DEBUG_ARM_APQ8064_MAKO/./pexpert/DEBUG/pexpert.filelist`.",
  "- Cause found: the compile rule runs `c -nostdinc ...` and make says `make[6]: c: No such file or directory`, `Error 127 (ignored)`. The link rule runs `nostdlib -nostdlib ...` and `/bin/sh: 1: nostdlib: not found`, `Error 127 (ignored)`. The strip rule runs `S ...` and make says `S: No such file or directory`, `Error 127 (ignored)`. The `LD mach_kernel.sys`, `STRIP mach_kernel` and CC lines are echo lines only. The same trace has 3628 lines saying `/usr/bin/xcrun: No such file or directory`.",
  "- Same-call ls: `BUILD/obj/DEBUG_ARM_APQ8064_MAKO/mach_kernel.sys` absent, `pexpert/DEBUG/pe_apq8064_mako.o` absent, `mach_kernel` stays Dec 20 19:44, 7882660 bytes. Generated version.c, link.filelist and kernel-kpi.exp changed at 17:16.",
  "- Answer: make exits 0 and writes nothing because its compile, link and strip commands fail with Error 127 and the recipes ignore that error. The `obj//` target path alias is not the cause.",
  "",
  "## Door ticket window fix",
  "",
  "- The mako ticket lost its clause 17 table, so door writes to mako paths were refused ticket-window-absent. The ticket was removed through the door and written back through the door bootstrap with the clause 17 table and the same facts. Office T-MAKO-0004.md fault row gained the agents-stale fact: the mako tree needs the mako AGENTS digest blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da, and the office tree needs the office AGENTS digest blake3:aeeb227e55b7c176f390ce7f633ecce20f660154c77f2c2a1dba16ead996a059.",
  ""
].join("\n");
let text = t.content.replace(/\r\n/g, "\n").replace(/\s+$/, "") + "\n" + runF;
const w = doorWrite("F:/Documents/mako-ios6/tickets/T-MAKO-0005.md", text, "utf8", T5M);
out.writeTicket = { held: w.held, bytes: w.bytes, digest: w.digest, refusal: w.refusal || null, detail: w.detail || null };
console.log(JSON.stringify(out, null, 2));
