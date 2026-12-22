import { door, sign, doorRead, doorWrite, drun } from "./door95.mjs";
import { blake3Hex } from "../../tools/b3.mjs";
export const ROOT = "F:/Documents/mako-ios6";
export const T6M = "T-MAKO-0006 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6";
export const REMOTE = "/home/alacrity/mako-toolchain/src/xnu-hd2/xnu";
export function remoteWrite(remotePath, content) {
  const buf = Buffer.isBuffer(content) ? content : Buffer.from(content, "utf8");
  const claim = "debian-write|192.168.0.15|" + remotePath + "|blake3:" + blake3Hex(buf) + "|" + buf.length + "|" + T6M;
  return door(["debian-write", "--path", remotePath, "--ticket", T6M, "--proof", sign(claim, T6M)], buf);
}
export function rread(path) { return doorRead(path, T6M); }
export function rwrite(path, content) { return doorWrite(path, content, "utf8", T6M); }
export function rrun(program, args) { return drun(program, args, T6M); }
export { door, sign };
