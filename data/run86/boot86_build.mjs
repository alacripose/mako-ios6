import { doorRead, doorWrite } from "./door.mjs";
import { debianRun, debianWrite, debianPull } from "./act86.mjs";
import { blake3Hex } from "../../tools/b3.mjs";
const TOOL_REMOTE = "/home/alacrity/mako-toolchain/mako-ios6/tools/build_boot_image.py";
const KERNEL = "/home/alacrity/mako-toolchain/src/xnu-hd2/xnu/BUILD/obj/DEBUG_ARM_APQ8064_MAKO/mach_kernel.sys";
const ASM = "/home/alacrity/mako-toolchain/mako-ios6/shim/mako_boot.S";
const OUT = "/home/alacrity/mako-toolchain/mako-ios6/build/mako-boot-test.img";
const log = {};
let src = null;
for (let i = 0; i < 30; i++) {
  const r = doorRead("F:/Documents/mako-ios6/tools/build_boot_image.py");
  if (r.held) { src = r; break; }
  await new Promise((res) => setTimeout(res, 5000));
}
if (!src) throw new Error("door read refused");
log.read = { bytes: src.bytes, digest: src.digest, lines: src.lines };
const w = debianWrite(TOOL_REMOTE, src.content, "utf8");
log.debianWrite = { held: w.held, refusal: w.refusal || null, detail: w.detail || null, bytes: w.bytes || null, digest: w.digest || null, stderr: w.stderr || "" };
if (!w.held) { console.log(JSON.stringify(log, null, 2)); process.exit(1); }
const sh1 = debianRun("/usr/bin/sha256sum", [TOOL_REMOTE, KERNEL, ASM]);
log.debianShaBefore = { held: sh1.held, stdout: sh1.stdout || "", refusal: sh1.refusal || null };
const b = debianRun("/usr/bin/python3", [TOOL_REMOTE, "--kernel", KERNEL, "--asm", ASM, "--out", OUT]);
log.build = { held: b.held, exit: b.exit, refusal: b.refusal || null, stdout: b.stdout || "", stderr: b.stderr || "", stdout_bytes: (b.stdout || "").length, stdout_digest: "blake3:" + blake3Hex(Buffer.from(b.stdout || "", "utf8")) };
const wr1 = doorWrite("F:/Documents/mako-ios6/data/run86/boot86-build.json", JSON.stringify(log, null, 2) + "\n");
log.receiptWrite = { held: wr1.held, digest: wr1.digest, bytes: wr1.bytes, refusal: wr1.refusal || null };
console.log(JSON.stringify(log, null, 2));
