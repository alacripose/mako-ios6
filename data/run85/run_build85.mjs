import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { sign, doorWrite, debianRun, debianPull, TICKET } from "../../tools/door_act.mjs";
import { blake3Hex } from "../../tools/b3.mjs";

const ROOT = "F:/Documents/mako-ios6";
const DOOR = "F:/Documents/systems_orchestration_manager/orchestration-devkit/target/release/devkit-example.exe";
const REMOTE_ROOT = "/home/alacrity/mako-toolchain/src/xnu-hd2/xnu";
const REMOTE_KERNEL = REMOTE_ROOT + "/BUILD/obj/DEBUG_ARM_APQ8064_MAKO/mach_kernel.sys";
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
function runTool(rel, toolArgs = []) {
  const base = ["script", "--file", ROOT + "/" + rel, "--ticket", TICKET, "--proof", "", "--", ...toolArgs];
  const run = (proof) => {
    const a = base.slice(); a[a.indexOf("--proof") + 1] = proof;
    return spawnSync(DOOR, a, { cwd: ROOT, encoding: "utf8", maxBuffer: 128 * 1024 * 1024, timeout: 300000 }).stdout || "";
  };
  let j0;
  try { j0 = JSON.parse(run("")); } catch (e) { return { raw: "bad json" }; }
  if (!j0.claim) return j0;
  const out = run(sign(j0.claim));
  try { return JSON.parse(out); } catch (e) { return { raw: out.slice(0, 4000) }; }
}

const syncRun = must("door script sync_sources85.py", runTool("data/run85/sync_sources85.py", []));
const sync = JSON.parse(syncRun.stdout);
console.log(JSON.stringify({ step: "source-sync", host: sync.host, files: sync.files }));

const make = must("debian make", debianRun("/usr/bin/make", [
  "-C", REMOTE_ROOT,
  "-j8",
  "TARGET_CONFIGS=debug arm apq8064_mako",
  "XCRUN=/home/alacrity/mako-toolchain/bin/xcrun",
  "LD=/home/alacrity/mako-toolchain/bin/ld64-driver"
]));
const makeLog = (make.stdout || "") + (make.stderr || "");
const logWr = must("doorWrite build log", doorWrite(ROOT + "/data/run85/build-run85.log", makeLog));
console.log(JSON.stringify({ step: "make", exit: make.exit, millis: make.millis, log_bytes: Buffer.byteLength(makeLog, "utf8"), log_blake3: blake3Hex(Buffer.from(makeLog, "utf8")), log_sha256: sha256(Buffer.from(makeLog, "utf8")), log_written: logWr.held }));
if (make.exit !== 0) throw new Error("make failed exit " + make.exit);

const kstat = must("debian stat kernel", debianRun("/usr/bin/stat", ["-c", "%s", REMOTE_KERNEL]));
const ksum = must("debian sha256 kernel", debianRun("/usr/bin/sha256sum", [REMOTE_KERNEL]));
const kernelBytes = Number((kstat.stdout || "").trim());
const kernelSha = (ksum.stdout || "").trim().split(/\s+/)[0];
console.log(JSON.stringify({ step: "kernel", bytes: kernelBytes, sha256: kernelSha }));

const boot = must("debian build_boot_image", debianRun("/usr/bin/python3", [
  "/home/alacrity/mako-toolchain/mako-ios6/tools/build_boot_image.py",
  "--kernel", REMOTE_KERNEL,
  "--asm", "/home/alacrity/mako-toolchain/mako-ios6/shim/mako_boot.S",
  "--out", REMOTE_IMAGE
]));
console.log(JSON.stringify({ step: "boot-image-build", exit: boot.exit, stdout: (boot.stdout || "").slice(0, 1200), stderr: (boot.stderr || "").slice(0, 400) }));
if (boot.exit !== 0) throw new Error("boot image build failed");
if (boot.stderr) must("doorWrite boot log", doorWrite(ROOT + "/data/run85/boot-image-build85.log", boot.stdout + boot.stderr));

const isum = must("debian sha256 image", debianRun("/usr/bin/sha256sum", [REMOTE_IMAGE]));
const remoteImageSha = (isum.stdout || "").trim().split(/\s+/)[0];
const pulled = debianPull(REMOTE_IMAGE, LOCAL_IMAGE);
const localBuf = await readFile(LOCAL_IMAGE);
const localImageSha = sha256(localBuf);
console.log(JSON.stringify({ step: "image-local", remote_sha256: remoteImageSha, local_sha256: localImageSha, bytes: localBuf.length, blake3: blake3Hex(localBuf), match: remoteImageSha === localImageSha }));
if (remoteImageSha !== localImageSha) throw new Error("local image sha256 mismatch");

const receipt = {
  schema: "mako.boot-image-run85/1",
  at: new Date().toISOString(),
  ticket: TICKET,
  boot_attempted: false,
  source_sync: sync,
  build: { command: "debian-run /usr/bin/make -C /home/alacrity/mako-toolchain/src/xnu-hd2/xnu -j8 TARGET_CONFIGS=debug arm apq8064_mako XCRUN=... LD=...", exit: make.exit, millis: make.millis },
  build_log: { path: "data/run85/build-run85.log", bytes: Buffer.byteLength(makeLog, "utf8"), sha256: sha256(Buffer.from(makeLog, "utf8")), blake3: blake3Hex(Buffer.from(makeLog, "utf8")) },
  kernel: { path: REMOTE_KERNEL, bytes: kernelBytes, sha256: kernelSha },
  image: { remote_path: REMOTE_IMAGE, local_path: "build/mako-boot-test.img", bytes: localBuf.length, sha256: localImageSha, remote_sha256: remoteImageSha, blake3: blake3Hex(localBuf) }
};
const rw = must("doorWrite receipt", doorWrite(ROOT + "/artifacts/receipts/boot-image-run85.json", JSON.stringify(receipt, null, 2) + "\n"));
console.log(JSON.stringify({ step: "receipt", held: rw.held, digest: rw.digest, bytes: rw.bytes }));
