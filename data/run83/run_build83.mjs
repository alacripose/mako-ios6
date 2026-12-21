import { createHash } from "node:crypto";
import { doorRead, doorWrite, debianWrite, debianRun, debianPull, TICKET } from "../../tools/door_act.mjs";
import { blake3Hex } from "../../tools/b3.mjs";

const ROOT = "F:/Documents/mako-ios6";
const SRC_REL = "sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c";
const REMOTE_SRC = "/home/alacrity/mako-toolchain/src/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c";
const REMOTE_KERNEL = "/home/alacrity/mako-toolchain/src/xnu-hd2/xnu/BUILD/obj/DEBUG_ARM_APQ8064_MAKO/mach_kernel.sys";
const REMOTE_IMAGE = "/home/alacrity/mako-toolchain/mako-ios6/build/mako-boot-test.img";
const LOCAL_IMAGE = ROOT + "/build/mako-boot-test.img";

function sha256(buf) {
  return createHash("sha256").update(buf).digest("hex");
}
function must(label, r) {
  if (!r || !r.held) {
    throw new Error(label + " refused: " + JSON.stringify(r).slice(0, 2000));
  }
  return r;
}

const src = must("doorRead source", doorRead(ROOT + "/" + SRC_REL));
const localSrcSha = sha256(Buffer.from(src.content, "utf8"));
console.log(JSON.stringify({ step: "source-read", held: src.held, bytes: src.bytes, digest: src.digest, sha256: localSrcSha }));

const synced = must("debianWrite source", debianWrite(REMOTE_SRC, src.content));
console.log(JSON.stringify({ step: "source-sync", held: synced.held, digest: synced.digest, bytes: synced.bytes }));

const remoteHash = must("debian sha256 source", debianRun("/usr/bin/sha256sum", [REMOTE_SRC]));
const remoteSrcSha = (remoteHash.stdout || "").trim().split(/\s+/)[0];
console.log(JSON.stringify({ step: "source-hash", remote_sha256: remoteSrcSha, local_sha256: localSrcSha, match: remoteSrcSha === localSrcSha }));
if (remoteSrcSha !== localSrcSha) throw new Error("synced source sha256 mismatch");

const make = must("debian make", debianRun("/usr/bin/make", [
  "-C", "/home/alacrity/mako-toolchain/src/xnu-hd2/xnu",
  "-j8",
  "TARGET_CONFIGS=debug arm apq8064_mako",
  "XCRUN=/home/alacrity/mako-toolchain/bin/xcrun",
  "LD=/home/alacrity/mako-toolchain/bin/ld64-driver"
]));
const makeLog = (make.stdout || "") + (make.stderr || "");
const logWr = must("doorWrite build log", doorWrite(ROOT + "/data/run83/build-run83.log", makeLog));
console.log(JSON.stringify({ step: "make", exit: make.exit, millis: make.millis, log_bytes: Buffer.byteLength(makeLog, "utf8"), log_blake3: blake3Hex(Buffer.from(makeLog, "utf8")), log_sha256: sha256(Buffer.from(makeLog, "utf8")), log_written: logWr.held }));
if (make.exit !== 0) throw new Error("make failed exit " + make.exit);

const kstat = must("debian stat kernel", debianRun("/usr/bin/stat", ["-c", "%s", REMOTE_KERNEL]));
const ksum = must("debian sha256 kernel", debianRun("/usr/bin/sha256sum", [REMOTE_KERNEL]));
console.log(JSON.stringify({ step: "kernel", bytes: Number((kstat.stdout || "").trim()), sha256: (ksum.stdout || "").trim().split(/\s+/)[0] }));

const boot = must("debian build_boot_image", debianRun("/usr/bin/python3", [
  "/home/alacrity/mako-toolchain/mako-ios6/tools/build_boot_image.py",
  "--kernel", REMOTE_KERNEL,
  "--asm", "/home/alacrity/mako-toolchain/mako-ios6/shim/mako_boot.S",
  "--out", REMOTE_IMAGE
]));
console.log(JSON.stringify({ step: "boot-image-build", exit: boot.exit, stdout: (boot.stdout || "").slice(0, 1200), stderr: (boot.stderr || "").slice(0, 400) }));
if (boot.exit !== 0) throw new Error("boot image build failed");
if (boot.stderr) must("doorWrite boot log", doorWrite(ROOT + "/data/run83/boot-image-run83.log", boot.stdout + boot.stderr));

const isum = must("debian sha256 image", debianRun("/usr/bin/sha256sum", [REMOTE_IMAGE]));
const remoteImageSha = (isum.stdout || "").trim().split(/\s+/)[0];
const pulled = debianPull(REMOTE_IMAGE, LOCAL_IMAGE);
const localBuf = Buffer.from(await (await import("node:fs/promises")).readFile(LOCAL_IMAGE));
const localImageSha = sha256(localBuf);
console.log(JSON.stringify({ step: "image-local", remote_sha256: remoteImageSha, local_sha256: localImageSha, bytes: localBuf.length, blake3: blake3Hex(localBuf), match: remoteImageSha === localImageSha }));
if (remoteImageSha !== localImageSha) throw new Error("local image sha256 mismatch");

const receipt = {
  schema: "mako.boot-image-run83/1",
  at: new Date().toISOString(),
  ticket: TICKET,
  source: { path: SRC_REL, bytes: src.bytes, digest: src.digest, sha256: localSrcSha, remote_sha256: remoteSrcSha },
  build: { command: "debian-run /usr/bin/make -C /home/alacrity/mako-toolchain/src/xnu-hd2/xnu -j8 TARGET_CONFIGS=debug arm apq8064_mako XCRUN=... LD=...", exit: make.exit, millis: make.millis },
  build_log: { path: "data/run83/build-run83.log", bytes: Buffer.byteLength(makeLog, "utf8"), sha256: sha256(Buffer.from(makeLog, "utf8")), blake3: blake3Hex(Buffer.from(makeLog, "utf8")) },
  kernel: { path: REMOTE_KERNEL, bytes: Number((kstat.stdout || "").trim()), sha256: (ksum.stdout || "").trim().split(/\s+/)[0] },
  image: { remote_path: REMOTE_IMAGE, local_path: "build/mako-boot-test.img", bytes: localBuf.length, sha256: localImageSha, remote_sha256: remoteImageSha, blake3: blake3Hex(localBuf) }
};
const rw = must("doorWrite receipt", doorWrite(ROOT + "/artifacts/receipts/boot-image-run83.json", JSON.stringify(receipt, null, 2) + "\n"));
console.log(JSON.stringify({ step: "receipt", held: rw.held, digest: rw.digest, bytes: rw.bytes }));
